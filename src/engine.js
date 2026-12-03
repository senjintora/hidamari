// ゲーム状態管理・放置シミュレーション・課金要素デモロジック
(function (global) {
  const STORAGE_KEY = "hidamari_nekoniwa_save_v1";
  const TICK_MINS = 15; // 15分単位で来訪・帰宅を精算

  function createInitialState() {
    const now = Date.now();
    const customNames = {};
    const stats = {};
    global.CatGameData.CATS.forEach((cat) => {
      customNames[cat.id] = cat.defaultName;
      stats[cat.id] = {
        discovered: false,
        namedByUser: false,
        visits: 0,
        petCount: 0,
        lastVisitedAt: null
      };
    });

    // 初期状態：カリカリを少し＆段ボールを1つ置いて、最初から1匹遊びに来ている状態にする
    const initialSpot0 = {
      id: 0,
      goodieId: "cardboard",
      catId: "mike",
      arrivedAt: now,
      leaveAt: now + 45 * 60 * 1000,
      pettedThisVisit: false
    };

    stats.mike.discovered = true;
    stats.mike.visits = 1;
    stats.mike.lastVisitedAt = now;

    return {
      coins: 60,
      pendingReward: 0,
      ownedGoodies: ["cardboard"],
      foodInventory: {
        karikari: 999, // 無限扱い
        maguro: 1,     // 初回お試しプレゼント
        salmon: 0
      },
      activeFood: {
        id: "karikari",
        expiresAt: now + 180 * 60 * 1000
      },
      spots: [
        initialSpot0,
        { id: 1, goodieId: null, catId: null, arrivedAt: null, leaveAt: null, pettedThisVisit: false },
        { id: 2, goodieId: null, catId: null, arrivedAt: null, leaveAt: null, pettedThisVisit: false }
      ],
      customNames,
      catStats: stats,
      premium: {
        expansion: false,
        doublePass: false,
        subscription: false
      },
      activeTheme: "engawa",
      lastSimulatedAt: now,
      logs: [
        {
          id: "init-1",
          time: now,
          text: "「ほっこり段ボール」に みけまる が遊びに来ました！タップして名前をつけてみましょう。"
        }
      ]
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const fresh = createInitialState();
        saveState(fresh);
        return fresh;
      }
      const parsed = JSON.parse(raw);
      return normalizeState(parsed);
    } catch (e) {
      const fresh = createInitialState();
      saveState(fresh);
      return fresh;
    }
  }

  function normalizeState(state) {
    const base = createInitialState();
    const merged = Object.assign({}, base, state);
    merged.customNames = Object.assign({}, base.customNames, state.customNames || {});
    merged.catStats = Object.assign({}, base.catStats, state.catStats || {});
    merged.foodInventory = Object.assign({}, base.foodInventory, state.foodInventory || {});
    merged.premium = Object.assign({}, base.premium, state.premium || {});
    merged.foodInventory.karikari = 999;

    // 拡張状態に応じてスポット数を調整（3枠 or 5枠）
    const targetSpots = getMaxSpots(merged);
    while (merged.spots.length < targetSpots) {
      merged.spots.push({
        id: merged.spots.length,
        goodieId: null,
        catId: null,
        arrivedAt: null,
        leaveAt: null,
        pettedThisVisit: false
      });
    }
    if (merged.spots.length > targetSpots) {
      merged.spots = merged.spots.slice(0, targetSpots);
    }
    return merged;
  }

  function saveState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // ignore quota errors
    }
  }

  function getMaxSpots(state) {
    return state.premium.expansion || state.premium.subscription ? 5 : 3;
  }

  function getRewardMultiplier(state) {
    return state.premium.doublePass || state.premium.subscription ? 2 : 1;
  }

  function isThemeUnlocked(state, themeId) {
    const theme = global.CatGameData.THEMES.find((t) => t.id === themeId);
    if (!theme) return false;
    if (theme.unlockedByDefault) return true;
    if (theme.requiredOffer === "expansion") {
      return state.premium.expansion || state.premium.subscription;
    }
    if (theme.requiredOffer === "subscription") {
      return state.premium.subscription;
    }
    return false;
  }

  function addLog(state, text, timestamp) {
    state.logs.unshift({
      id: "log-" + timestamp + "-" + Math.random().toString(36).slice(2, 6),
      time: timestamp,
      text
    });
    if (state.logs.length > 25) {
      state.logs = state.logs.slice(0, 25);
    }
  }

  function getCatDisplayName(state, catId) {
    const cat = global.CatGameData.CATS.find((c) => c.id === catId);
    if (!cat) return "ねこ";
    return state.customNames[catId] || cat.defaultName;
  }

  function pickCatForSpot(state, goodie, food) {
    const presentIds = new Set(state.spots.map((s) => s.catId).filter(Boolean));
    const candidates = global.CatGameData.CATS.filter((cat) => !presentIds.has(cat.id));
    if (candidates.length === 0) return null;

    const weights = candidates.map((cat) => {
      let w = 10;
      if (cat.rarity === "uncommon") w = 5 + food.rareBonus * 14;
      if (cat.rarity === "rare") w = 1.2 + food.rareBonus * 12;

      if (cat.favoriteGoodies.includes(goodie.id)) {
        w *= 2.6;
      }
      if (goodie.id === "throne" && cat.id === "royal") {
        w *= 3.5;
      }
      return Math.max(0.2, w);
    });

    const total = weights.reduce((a, b) => a + b, 0);
    let r = Math.random() * total;
    for (let i = 0; i < candidates.length; i++) {
      r -= weights[i];
      if (r <= 0) return candidates[i];
    }
    return candidates[0];
  }

  // 指定時刻まで15分ステップで経過を進める
  function simulateUntil(state, targetTime) {
    const stepMs = TICK_MINS * 60 * 1000;
    let cursor = state.lastSimulatedAt || targetTime;
    if (targetTime <= cursor) {
      state.lastSimulatedAt = targetTime;
      return { arrived: [], left: [], earned: 0 };
    }

    // 放置しすぎても重くならないよう最大96ステップ（24時間分）に制限
    const steps = Math.min(96, Math.floor((targetTime - cursor) / stepMs));
    const summary = { arrived: [], left: [], earned: 0 };

    if (steps <= 0) {
      return summary;
    }

    for (let s = 1; s <= steps; s++) {
      const tickTime = cursor + s * stepMs;

      // 1. 帰宅チェック
      state.spots.forEach((spot) => {
        if (spot.catId && spot.leaveAt && tickTime >= spot.leaveAt) {
          const cat = global.CatGameData.CATS.find((c) => c.id === spot.catId);
          const goodie = global.CatGameData.GOODIES.find((g) => g.id === spot.goodieId);
          if (cat) {
            const mult = getRewardMultiplier(state);
            const goodieBonus = goodie ? goodie.capacityScore : 1;
            const petBonus = spot.pettedThisVisit ? 1.25 : 1;
            const reward = Math.round(cat.baseReward * goodieBonus * petBonus * mult);
            state.pendingReward += reward;
            summary.earned += reward;
            summary.left.push(getCatDisplayName(state, cat.id));
            addLog(
              state,
              `${getCatDisplayName(state, cat.id)} が満足して帰り、お礼に 🐟${reward} 置いていきました。`,
              tickTime
            );
          }
          spot.catId = null;
          spot.arrivedAt = null;
          spot.leaveAt = null;
          spot.pettedThisVisit = false;
        }
      });

      // 2. ごはんが残っていれば来訪抽選
      const foodActive =
        state.activeFood &&
        state.activeFood.id &&
        state.activeFood.expiresAt &&
        tickTime < state.activeFood.expiresAt;

      if (foodActive) {
        const food = global.CatGameData.FOODS.find((f) => f.id === state.activeFood.id);
        if (food) {
          state.spots.forEach((spot) => {
            if (spot.goodieId && !spot.catId) {
              const goodie = global.CatGameData.GOODIES.find((g) => g.id === spot.goodieId);
              if (!goodie) return;
              const visitChance = Math.min(0.85, 0.34 * food.attraction * goodie.capacityScore);
              if (Math.random() < visitChance) {
                const picked = pickCatForSpot(state, goodie, food);
                if (picked) {
                  const stayMins = 30 + Math.floor(Math.random() * 45);
                  spot.catId = picked.id;
                  spot.arrivedAt = tickTime;
                  spot.leaveAt = tickTime + stayMins * 60 * 1000;
                  spot.pettedThisVisit = false;

                  const st = state.catStats[picked.id];
                  const isFirst = !st.discovered;
                  st.discovered = true;
                  st.visits += 1;
                  st.lastVisitedAt = tickTime;

                  const name = getCatDisplayName(state, picked.id);
                  summary.arrived.push({ id: picked.id, name, isFirst });
                  addLog(
                    state,
                    isFirst
                      ? `✨ はじめまして！ ${name}（${picked.breed}）が「${goodie.name}」に来ました！`
                      : `🐾 ${name} が「${goodie.name}」でくつろいでいます。`,
                    tickTime
                  );
                }
              }
            }
          });
        }
      } else if (state.activeFood && state.activeFood.id && tickTime >= state.activeFood.expiresAt) {
        addLog(state, "🥣 お庭のごはんが空になりました。おかわりを置きましょう。", state.activeFood.expiresAt);
        state.activeFood = null;
      }
    }

    state.lastSimulatedAt = cursor + steps * stepMs;
    saveState(state);
    return summary;
  }

  // デモ用：時間を指定分だけ進める（滞在期限・ごはん期限も巻き戻して自然に時間経過を再現）
  function advanceTimeByMinutes(state, mins) {
    const deltaMs = mins * 60 * 1000;
    const now = Date.now();
    state.lastSimulatedAt = now - deltaMs;

    if (state.activeFood && state.activeFood.expiresAt) {
      state.activeFood.expiresAt -= deltaMs;
    }
    state.spots.forEach((spot) => {
      if (spot.arrivedAt) spot.arrivedAt -= deltaMs;
      if (spot.leaveAt) spot.leaveAt -= deltaMs;
    });

    const result = simulateUntil(state, now);
    state.lastSimulatedAt = now;
    saveState(state);
    return result;
  }

  function placeGoodie(state, spotIndex, goodieId) {
    const spot = state.spots[spotIndex];
    if (!spot) return false;
    spot.goodieId = goodieId || null;
    // グッズを外した/変えたときは、今いた猫はそっと帰る
    if (spot.catId) {
      spot.catId = null;
      spot.arrivedAt = null;
      spot.leaveAt = null;
      spot.pettedThisVisit = false;
    }
    saveState(state);
    return true;
  }

  function placeFood(state, foodId) {
    const food = global.CatGameData.FOODS.find((f) => f.id === foodId);
    if (!food) return { ok: false, reason: "ごはんが見つかりません" };
    if (food.id !== "karikari") {
      if ((state.foodInventory[food.id] || 0) <= 0) {
        return { ok: false, reason: "在庫がありません" };
      }
      state.foodInventory[food.id] -= 1;
    }
    const now = Date.now();
    state.activeFood = {
      id: food.id,
      expiresAt: now + food.durationMins * 60 * 1000
    };
    addLog(state, `${food.emoji} 「${food.name}」をお庭に置きました！`, now);
    saveState(state);
    return { ok: true };
  }

  function buyFood(state, foodId) {
    const food = global.CatGameData.FOODS.find((f) => f.id === foodId);
    if (!food || food.price <= 0) return { ok: false, reason: "購入できない商品です" };
    if (state.coins < food.price) return { ok: false, reason: "にぼしコインが足りません" };
    state.coins -= food.price;
    state.foodInventory[food.id] = (state.foodInventory[food.id] || 0) + 1;
    saveState(state);
    return { ok: true };
  }

  function buyGoodie(state, goodieId) {
    const goodie = global.CatGameData.GOODIES.find((g) => g.id === goodieId);
    if (!goodie) return { ok: false, reason: "グッズが見つかりません" };
    if (goodie.premiumOnly) return { ok: false, reason: "プレミアム特典限定です" };
    if (state.ownedGoodies.includes(goodie.id)) return { ok: false, reason: "すでに持っています" };
    if (state.coins < goodie.price) return { ok: false, reason: "にぼしコインが足りません" };
    state.coins -= goodie.price;
    state.ownedGoodies.push(goodie.id);
    saveState(state);
    return { ok: true };
  }

  function renameCat(state, catId, newName) {
    const trimmed = (newName || "").trim().slice(0, 14);
    if (!trimmed) return false;
    state.customNames[catId] = trimmed;
    if (state.catStats[catId]) {
      state.catStats[catId].namedByUser = true;
    }
    addLog(state, `✏️ ねこの名前を「${trimmed}」にしました！`, Date.now());
    saveState(state);
    return true;
  }

  function petCat(state, spotIndex) {
    const spot = state.spots[spotIndex];
    if (!spot || !spot.catId) return { ok: false };
    const st = state.catStats[spot.catId];
    if (st) {
      st.petCount += 1;
    }
    let bonus = 0;
    if (!spot.pettedThisVisit) {
      spot.pettedThisVisit = true;
      bonus = 3 * getRewardMultiplier(state);
      state.coins += bonus;
    }
    saveState(state);
    return { ok: true, bonus };
  }

  function collectRewards(state) {
    const amount = state.pendingReward;
    if (amount <= 0) return 0;
    state.coins += amount;
    state.pendingReward = 0;
    saveState(state);
    return amount;
  }

  function purchasePremiumOffer(state, offerId) {
    const now = Date.now();
    if (offerId === "expansion") {
      state.premium.expansion = true;
      addLog(state, "👑 お庭拡張パックを購入！設置枠が5つになり「月夜のテラス」が解放されました。", now);
    } else if (offerId === "double_pass") {
      state.premium.doublePass = true;
      addLog(state, "👑 ずっと2倍＆広告オフパスを購入！お礼コインがずっと2倍になります。", now);
    } else if (offerId === "royal_snack") {
      state.foodInventory.salmon = (state.foodInventory.salmon || 0) + 3;
      addLog(state, "👑 極上サーモンお刺身×3個を受け取りました！", now);
    } else if (offerId === "subscription") {
      state.premium.subscription = true;
      if (!state.ownedGoodies.includes("throne")) {
        state.ownedGoodies.push("throne");
      }
      addLog(state, "👑 ひだまりVIPクラブに加入！「王様の玉座」と「さくら和室」が解放されました。", now);
    } else {
      return false;
    }
    const normalized = normalizeState(state);
    Object.assign(state, normalized);
    saveState(state);
    return true;
  }

  function resetPremium(state) {
    state.premium = { expansion: false, doublePass: false, subscription: false };
    state.ownedGoodies = state.ownedGoodies.filter((id) => id !== "throne");
    state.spots.forEach((spot, idx) => {
      if (spot.goodieId === "throne" || idx >= 3) {
        spot.goodieId = null;
        spot.catId = null;
      }
    });
    state.spots = state.spots.slice(0, 3);
    if (!isThemeUnlocked(state, state.activeTheme)) {
      state.activeTheme = "engawa";
    }
    addLog(state, "🔄 課金ステータス（デモ）を初期状態に戻しました。", Date.now());
    saveState(state);
  }

  function resetAllSave() {
    const fresh = createInitialState();
    saveState(fresh);
    return fresh;
  }

  global.CatEngine = {
    loadState,
    saveState,
    simulateUntil,
    advanceTimeByMinutes,
    placeGoodie,
    placeFood,
    buyFood,
    buyGoodie,
    renameCat,
    petCat,
    collectRewards,
    purchasePremiumOffer,
    resetPremium,
    resetAllSave,
    getMaxSpots,
    getRewardMultiplier,
    isThemeUnlocked,
    getCatDisplayName
  };
})(window);
