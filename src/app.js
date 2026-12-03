// UI制御・イベント・アニメーション演出
(function (global) {
  const { CATS, FOODS, GOODIES, THEMES, PREMIUM_OFFERS } = global.CatGameData;
  const Engine = global.CatEngine;
  const Renderer = global.CatRenderer;

  let state = Engine.loadState();
  let currentView = "garden";
  let currentShopTab = "items";
  let currentZukanFilter = "all";
  let toastTimer = null;

  // 起動時に実時間の経過分を反映
  const initialSim = Engine.simulateUntil(state, Date.now());

  // DOM要素キャッシュ
  const els = {
    coinCount: document.getElementById("coin-count"),
    multiplierBadge: document.getElementById("multiplier-badge"),
    discoveredCount: document.getElementById("discovered-count"),
    gardenThemeLabel: document.getElementById("garden-theme-label"),
    gardenStage: document.getElementById("garden-stage"),
    foodBowlBtn: document.getElementById("food-bowl-btn"),
    foodEmoji: document.getElementById("food-emoji"),
    foodName: document.getElementById("food-name"),
    foodTimer: document.getElementById("food-timer"),
    themeSwitchBtn: document.getElementById("theme-switch-btn"),
    collectAllBtn: document.getElementById("collect-all-btn"),
    pendingRewardTotal: document.getElementById("pending-reward-total"),
    spotsGrid: document.getElementById("spots-grid"),
    gardenToast: document.getElementById("garden-toast"),
    eventLogList: document.getElementById("event-log-list"),
    lastVisitText: document.getElementById("last-visit-text"),
    shopFoodList: document.getElementById("shop-food-list"),
    shopGoodiesList: document.getElementById("shop-goodies-list"),
    premiumOffersList: document.getElementById("premium-offers-list"),
    zukanGrid: document.getElementById("zukan-grid")
  };

  function showToast(message) {
    els.gardenToast.textContent = message;
    els.gardenToast.classList.remove("hidden");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      els.gardenToast.classList.add("hidden");
    }, 3400);
  }

  function formatRemaining(ms) {
    if (ms <= 0) return "まもなく";
    const mins = Math.ceil(ms / 60000);
    if (mins < 60) return `あと ${mins}分`;
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return m === 0 ? `あと ${h}時間` : `あと ${h}時間${m}分`;
  }

  function formatTime(ts) {
    const d = new Date(ts);
    const hh = String(d.getHours()).padStart(2, "0");
    const mm = String(d.getMinutes()).padStart(2, "0");
    return `${hh}:${mm}`;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderHeader() {
    els.coinCount.textContent = state.coins;
    const mult = Engine.getRewardMultiplier(state);
    els.multiplierBadge.classList.toggle("hidden", mult <= 1);
    const discovered = Object.values(state.catStats).filter((s) => s.discovered).length;
    els.discoveredCount.textContent = `${discovered}/${CATS.length}`;

    const activeThemeObj = THEMES.find((t) => t.id === state.activeTheme) || THEMES[0];
    els.gardenThemeLabel.textContent = `テーマ：${activeThemeObj.name}`;
  }

  function renderGarden() {
    const now = Date.now();
    // 背景テーマ適用
    THEMES.forEach((t) => els.gardenStage.classList.remove(t.className));
    const activeThemeObj = THEMES.find((t) => t.id === state.activeTheme) || THEMES[0];
    els.gardenStage.classList.add(activeThemeObj.className);

    // ごはん表示
    if (state.activeFood && state.activeFood.id && state.activeFood.expiresAt > now) {
      const food = FOODS.find((f) => f.id === state.activeFood.id);
      els.foodEmoji.textContent = food ? food.emoji : "🥣";
      els.foodName.textContent = food ? food.name : "ごはん";
      els.foodTimer.textContent = formatRemaining(state.activeFood.expiresAt - now);
      els.foodBowlBtn.classList.remove("empty");
    } else {
      els.foodEmoji.textContent = "🥣";
      els.foodName.textContent = "ごはんが空です";
      els.foodTimer.textContent = "タップして補充しよう";
      els.foodBowlBtn.classList.add("empty");
    }

    // 回収ボタン
    if (state.pendingReward > 0) {
      els.collectAllBtn.classList.remove("hidden");
      els.pendingRewardTotal.textContent = state.pendingReward;
    } else {
      els.collectAllBtn.classList.add("hidden");
    }

    // スポット描画
    const maxSpots = Engine.getMaxSpots(state);
    els.spotsGrid.className = `spots-grid spots-${maxSpots}`;
    els.spotsGrid.innerHTML = "";

    state.spots.forEach((spot, idx) => {
      const goodie = spot.goodieId ? GOODIES.find((g) => g.id === spot.goodieId) : null;
      const cat = spot.catId ? CATS.find((c) => c.id === spot.catId) : null;
      const card = document.createElement("div");
      card.className = "spot-slot" + (cat ? " has-cat" : "") + (goodie ? " has-goodie" : "");

      if (cat) {
        const displayName = Engine.getCatDisplayName(state, cat.id);
        const st = state.catStats[cat.id];
        const unnamedBadge = !st.namedByUser ? `<span class="name-prompt-dot">名前をつける</span>` : "";
        card.innerHTML = `
          <button class="spot-cat-trigger" type="button" data-spot-cat="${idx}">
            ${unnamedBadge}
            <div class="cat-float-wrap">
              ${Renderer.renderCatSVG(cat, { size: 96, mood: spot.pettedThisVisit ? "sleepy" : "happy" })}
            </div>
            <div class="cat-name-tag">
              <span>${escapeHtml(displayName)}</span>
            </div>
          </button>
          <div class="spot-footer">
            <button class="spot-goodie-pill" type="button" data-spot-edit="${idx}" title="グッズを変更">
              ${goodie ? `${goodie.emoji} ${escapeHtml(goodie.name)}` : "スポット"}
            </button>
            <button class="pet-mini-btn" type="button" data-pet-spot="${idx}">
              ${spot.pettedThisVisit ? "💕 ごきげん" : "✋ なでる"}
            </button>
          </div>
        `;
      } else if (goodie) {
        card.innerHTML = `
          <button class="spot-empty-cat-area" type="button" data-spot-edit="${idx}">
            <span class="goodie-big-emoji">${goodie.emoji}</span>
            <span class="goodie-title">${escapeHtml(goodie.name)}</span>
            <span class="goodie-sub">タップで変更・片付け</span>
          </button>
        `;
      } else {
        card.innerHTML = `
          <button class="spot-blank-area" type="button" data-spot-edit="${idx}">
            <span class="plus-circle">＋</span>
            <span>グッズを置く</span>
          </button>
        `;
      }

      els.spotsGrid.appendChild(card);
    });

    // ログ表示
    els.lastVisitText.textContent = `最終更新 ${formatTime(state.lastSimulatedAt)}`;
    els.eventLogList.innerHTML = state.logs
      .slice(0, 8)
      .map(
        (item) => `
        <li>
          <span class="log-time">${formatTime(item.time)}</span>
          <span class="log-msg">${escapeHtml(item.text)}</span>
        </li>
      `
      )
      .join("");
  }

  function renderShop() {
    // ごはん一覧
    els.shopFoodList.innerHTML = FOODS.map((food) => {
      const inv = food.id === "karikari" ? "∞" : state.foodInventory[food.id] || 0;
      const buyBtn =
        food.price === 0
          ? `<button class="btn-secondary" type="button" data-use-food="${food.id}">お庭に置く</button>`
          : `<button class="btn-primary" type="button" data-buy-food="${food.id}" ${
              state.coins < food.price ? "disabled" : ""
            }>買う (🐟${food.price})</button>`;
      return `
        <div class="item-card">
          <div class="item-top">
            <span class="item-emoji">${food.emoji}</span>
            <div>
              <strong>${escapeHtml(food.name)}</strong>
              <span class="item-stock">所持: ${inv}</span>
            </div>
          </div>
          <p class="item-desc">${escapeHtml(food.description)}</p>
          <div class="item-actions">${buyBtn}</div>
        </div>
      `;
    }).join("");

    // グッズ一覧
    els.shopGoodiesList.innerHTML = GOODIES.map((g) => {
      const owned = state.ownedGoodies.includes(g.id);
      let actionHtml = "";
      if (owned) {
        actionHtml = `<span class="owned-badge">✔ 所持済み</span>`;
      } else if (g.premiumOnly) {
        actionHtml = `<button class="btn-gold" type="button" data-go-premium="true">VIP特典で解放</button>`;
      } else {
        actionHtml = `<button class="btn-primary" type="button" data-buy-goodie="${g.id}" ${
          state.coins < g.price ? "disabled" : ""
        }>買う (🐟${g.price})</button>`;
      }

      return `
        <div class="item-card ${owned ? "is-owned" : ""}">
          <div class="item-top">
            <span class="item-emoji">${g.emoji}</span>
            <div>
              <strong>${escapeHtml(g.name)}</strong>
              <span class="item-score">魅力 ★${g.capacityScore}</span>
            </div>
          </div>
          <p class="item-desc">${escapeHtml(g.description)}</p>
          <div class="item-actions">${actionHtml}</div>
        </div>
      `;
    }).join("");

    // プレミアム課金一覧
    els.premiumOffersList.innerHTML = PREMIUM_OFFERS.map((offer) => {
      const purchased =
        (offer.id === "expansion" && (state.premium.expansion || state.premium.subscription)) ||
        (offer.id === "double_pass" && (state.premium.doublePass || state.premium.subscription)) ||
        (offer.id === "subscription" && state.premium.subscription);

      const btnHtml = purchased
        ? `<span class="purchased-pill">👑 購入済み・適用中</span>`
        : `<button class="btn-premium" type="button" data-open-checkout="${offer.id}">${offer.priceLabel} で体験する</button>`;

      return `
        <div class="premium-card ${purchased ? "is-purchased" : ""}">
          <div class="premium-card-head">
            <span class="offer-type">${escapeHtml(offer.type)}</span>
            <span class="offer-badge">${escapeHtml(offer.badge)}</span>
          </div>
          <h4>${escapeHtml(offer.title)}</h4>
          <p class="premium-desc">${escapeHtml(offer.description)}</p>
          <ul class="perk-list">
            ${offer.perks.map((p) => `<li>✔ ${escapeHtml(p)}</li>`).join("")}
          </ul>
          <div class="premium-card-foot">
            <span class="price-text">${escapeHtml(offer.priceLabel)}</span>
            ${btnHtml}
          </div>
        </div>
      `;
    }).join("");
  }

  function renderZukan() {
    const filtered = CATS.filter((cat) => {
      const st = state.catStats[cat.id];
      if (currentZukanFilter === "discovered") return st.discovered;
      if (currentZukanFilter === "rare") return cat.rarity === "rare";
      return true;
    });

    els.zukanGrid.innerHTML = filtered
      .map((cat) => {
        const st = state.catStats[cat.id];
        const discovered = st.discovered;
        const customName = Engine.getCatDisplayName(state, cat.id);
        const rarityLabel = cat.rarity === "rare" ? "★ レア" : cat.rarity === "uncommon" ? "少し珍しい" : "なかよし";

        if (!discovered) {
          return `
            <div class="zukan-card undiscovered">
              <div class="zukan-illus">
                ${Renderer.renderCatSVG(cat, { silhouette: true, size: 84 })}
              </div>
              <div class="zukan-info">
                <span class="rarity-tag rarity-${cat.rarity}">${rarityLabel}</span>
                <h4>？？？</h4>
                <p class="zukan-hint">ヒント：${escapeHtml(cat.hint)}</p>
              </div>
            </div>
          `;
        }

        return `
          <button class="zukan-card discovered" type="button" data-open-cat="${cat.id}">
            <div class="zukan-illus">
              ${Renderer.renderCatSVG(cat, { size: 84 })}
            </div>
            <div class="zukan-info">
              <div class="zukan-title-row">
                <span class="rarity-tag rarity-${cat.rarity}">${rarityLabel}</span>
                <span class="visit-badge">${st.visits}回訪問</span>
              </div>
              <h4>${escapeHtml(customName)}</h4>
              <p class="breed-sub">${escapeHtml(cat.breed)} ・ ${escapeHtml(cat.personality)}</p>
              <span class="rename-link">✏️ タップして名前変更</span>
            </div>
          </button>
        `;
      })
      .join("");
  }

  function renderAll() {
    renderHeader();
    renderGarden();
    renderShop();
    renderZukan();
  }

  // モーダル制御
  function openModal(id) {
    document.getElementById(id).classList.remove("hidden");
  }

  function closeModal(id) {
    document.getElementById(id).classList.add("hidden");
  }

  function openSpotModal(spotIndex) {
    const spot = state.spots[spotIndex];
    const currentGoodieId = spot ? spot.goodieId : null;
    document.getElementById("spot-modal-title").textContent = `スポット ${spotIndex + 1} に置くグッズ`;

    const ownedItems = GOODIES.filter((g) => state.ownedGoodies.includes(g.id));
    const listHtml = ownedItems
      .map((g) => {
        const usedAtOther = state.spots.findIndex((s, i) => i !== spotIndex && s.goodieId === g.id);
        const isHere = currentGoodieId === g.id;
        return `
          <button class="modal-list-item ${isHere ? "active" : ""}" type="button" data-assign-spot="${spotIndex}" data-goodie-id="${g.id}" ${
            usedAtOther >= 0 ? "disabled" : ""
          }>
            <span class="item-emoji">${g.emoji}</span>
            <div class="modal-item-text">
              <strong>${escapeHtml(g.name)}</strong>
              <small>${
                isHere
                  ? "ここに設置中"
                  : usedAtOther >= 0
                  ? `スポット${usedAtOther + 1}で使用中`
                  : `魅力 ★${g.capacityScore} ・ ${escapeHtml(g.description)}`
              }</small>
            </div>
          </button>
        `;
      })
      .join("");

    const removeBtn = currentGoodieId
      ? `<button class="modal-remove-btn" type="button" data-assign-spot="${spotIndex}" data-goodie-id="">グッズを片付ける</button>`
      : "";

    document.getElementById("spot-modal-body").innerHTML = `
      <div class="modal-list">${listHtml}</div>
      ${removeBtn}
      <p class="modal-tip">💡 新しいグッズは「ショップ」でにぼしコインと交換できます。</p>
    `;
    openModal("spot-modal");
  }

  function openFoodModal() {
    const listHtml = FOODS.map((food) => {
      const count = food.id === "karikari" ? 999 : state.foodInventory[food.id] || 0;
      const countLabel = food.id === "karikari" ? "無限" : `残り ${count}個`;
      const canPlace = count > 0;
      return `
        <button class="modal-list-item" type="button" data-place-food="${food.id}" ${canPlace ? "" : "disabled"}>
          <span class="item-emoji">${food.emoji}</span>
          <div class="modal-item-text">
            <strong>${escapeHtml(food.name)}（${countLabel}）</strong>
            <small>${escapeHtml(food.description)}</small>
          </div>
        </button>
      `;
    }).join("");

    document.getElementById("food-modal-body").innerHTML = `
      <div class="modal-list">${listHtml}</div>
      <p class="modal-tip">💡 まぐろ缶やサーモンはショップで購入（またはプレミアム特典で獲得）できます。</p>
    `;
    openModal("food-modal");
  }

  function openCatModal(catId, spotIndex) {
    const cat = CATS.find((c) => c.id === catId);
    if (!cat) return;
    const st = state.catStats[catId];
    const currentName = Engine.getCatDisplayName(state, catId);
    const favNames = cat.favoriteGoodies
      .map((gid) => GOODIES.find((g) => g.id === gid))
      .filter(Boolean)
      .map((g) => `${g.emoji}${g.name}`)
      .join("、");

    document.getElementById("cat-modal-title").textContent = `${currentName} のプロフィール`;
    document.getElementById("cat-modal-body").innerHTML = `
      <div class="cat-profile-hero">
        ${Renderer.renderCatSVG(cat, { size: 120 })}
        <div class="cat-profile-badges">
          <span class="badge-chip">${escapeHtml(cat.breed)}</span>
          <span class="badge-chip">${escapeHtml(cat.personality)}</span>
          <span class="badge-chip">訪問 ${st.visits}回 / なでなで ${st.petCount}回</span>
        </div>
      </div>

      <p class="cat-profile-desc">${escapeHtml(cat.description)}</p>
      <p class="cat-fav-line"><strong>お気に入り：</strong>${escapeHtml(favNames)}</p>

      <form id="rename-cat-form" class="rename-form" data-cat-id="${cat.id}">
        <label for="cat-name-input"><strong>この子の名前をつける（14文字まで）</strong></label>
        <div class="rename-input-row">
          <input id="cat-name-input" type="text" maxlength="14" value="${escapeHtml(currentName)}" placeholder="${escapeHtml(cat.defaultName)}" required />
          <button class="btn-primary" type="submit">名前を保存</button>
        </div>
        <small class="muted-text">もとの呼び名：${escapeHtml(cat.defaultName)}</small>
      </form>

      ${
        spotIndex !== undefined && spotIndex !== null
          ? `<div class="modal-inline-actions">
               <button class="btn-secondary" type="button" id="modal-pet-btn" data-pet-spot-modal="${spotIndex}">✋ 今すぐなでる</button>
             </div>`
          : ""
      }
    `;
    openModal("cat-modal");
    const input = document.getElementById("cat-name-input");
    if (input) {
      input.focus();
      input.select();
    }
  }

  function openCheckoutModal(offerId) {
    const offer = PREMIUM_OFFERS.find((o) => o.id === offerId);
    if (!offer) return;
    document.getElementById("checkout-modal-title").textContent = "課金確認（プロトタイプデモ）";
    document.getElementById("checkout-modal-body").innerHTML = `
      <div class="checkout-summary">
        <span class="offer-type">${escapeHtml(offer.type)}</span>
        <h4>${escapeHtml(offer.title)}</h4>
        <p class="checkout-price">${escapeHtml(offer.priceLabel)}</p>
        <p>${escapeHtml(offer.description)}</p>
        <ul class="perk-list">
          ${offer.perks.map((p) => `<li>✔ ${escapeHtml(p)}</li>`).join("")}
        </ul>
      </div>
      <div class="checkout-notice">
        ※ 実際の課金や外部通信は発生しません。「購入を確定（デモ）」を押すと即座に特典が反映されます。
      </div>
      <div class="checkout-actions">
        <button class="btn-secondary" type="button" data-close-modal="checkout-modal">キャンセル</button>
        <button class="btn-premium" type="button" data-confirm-checkout="${offer.id}">購入を確定（デモ）</button>
      </div>
    `;
    openModal("checkout-modal");
  }

  function switchView(viewName) {
    currentView = viewName;
    document.querySelectorAll(".view").forEach((v) => v.classList.remove("active"));
    document.getElementById(`view-${viewName}`).classList.add("active");
    document.querySelectorAll(".nav-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.view === viewName);
    });
    renderAll();
  }

  function switchShopTab(tabName) {
    currentShopTab = tabName;
    document.querySelectorAll(".sub-tab-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.shopTab === tabName);
    });
    document.getElementById("shop-items-panel").classList.toggle("active", tabName === "items");
    document.getElementById("shop-premium-panel").classList.toggle("active", tabName === "premium");
  }

  // イベント委譲
  document.addEventListener("click", (e) => {
    const navBtn = e.target.closest(".nav-btn");
    if (navBtn) {
      switchView(navBtn.dataset.view);
      return;
    }

    const subTabBtn = e.target.closest(".sub-tab-btn");
    if (subTabBtn) {
      switchShopTab(subTabBtn.dataset.shopTab);
      return;
    }

    const filterBtn = e.target.closest(".filter-btn");
    if (filterBtn) {
      currentZukanFilter = filterBtn.dataset.zukanFilter;
      document.querySelectorAll(".filter-btn").forEach((b) => b.classList.toggle("active", b === filterBtn));
      renderZukan();
      return;
    }

    const closeBtn = e.target.closest("[data-close-modal]");
    if (closeBtn) {
      closeModal(closeBtn.dataset.closeModal);
      return;
    }

    if (e.target.classList.contains("modal-backdrop")) {
      e.target.classList.add("hidden");
      return;
    }

    const spotEdit = e.target.closest("[data-spot-edit]");
    if (spotEdit) {
      openSpotModal(Number(spotEdit.dataset.spotEdit));
      return;
    }

    const spotCat = e.target.closest("[data-spot-cat]");
    if (spotCat) {
      const idx = Number(spotCat.dataset.spotCat);
      const spot = state.spots[idx];
      if (spot && spot.catId) {
        openCatModal(spot.catId, idx);
      }
      return;
    }

    const petSpot = e.target.closest("[data-pet-spot]");
    if (petSpot) {
      const idx = Number(petSpot.dataset.petSpot);
      const res = Engine.petCat(state, idx);
      if (res.ok) {
        const catName = Engine.getCatDisplayName(state, state.spots[idx].catId);
        showToast(
          res.bonus > 0
            ? `💕 ${catName} をなでました！うれしそう（+🐟${res.bonus}）`
            : `💕 ${catName} は気持ちよさそうにゴロゴロ言っています`
        );
        renderAll();
      }
      return;
    }

    const modalPetBtn = e.target.closest("[data-pet-spot-modal]");
    if (modalPetBtn) {
      const idx = Number(modalPetBtn.dataset.petSpotModal);
      const res = Engine.petCat(state, idx);
      if (res.ok) {
        const spot = state.spots[idx];
        showToast(res.bonus > 0 ? `💕 ごきげんアップ！（+🐟${res.bonus}）` : "💕 ごきげんです！");
        openCatModal(spot.catId, idx);
        renderAll();
      }
      return;
    }

    const assignSpot = e.target.closest("[data-assign-spot]");
    if (assignSpot) {
      const spotIdx = Number(assignSpot.dataset.assignSpot);
      const goodieId = assignSpot.dataset.goodieId || null;
      Engine.placeGoodie(state, spotIdx, goodieId);
      closeModal("spot-modal");
      showToast(goodieId ? "✨ グッズを設置しました！猫が来るのを待ちましょう" : "グッズを片付けました");
      renderAll();
      return;
    }

    const placeFoodBtn = e.target.closest("[data-place-food]");
    if (placeFoodBtn) {
      const res = Engine.placeFood(state, placeFoodBtn.dataset.placeFood);
      if (res.ok) {
        closeModal("food-modal");
        showToast("🥣 ごはんをセットしました！");
        renderAll();
      } else {
        showToast(res.reason);
      }
      return;
    }

    const buyFoodBtn = e.target.closest("[data-buy-food]");
    if (buyFoodBtn) {
      const res = Engine.buyFood(state, buyFoodBtn.dataset.buyFood);
      if (res.ok) {
        showToast("🛍️ ごはんを購入しました！");
        renderAll();
      } else {
        showToast(res.reason);
      }
      return;
    }

    const useFoodBtn = e.target.closest("[data-use-food]");
    if (useFoodBtn) {
      Engine.placeFood(state, useFoodBtn.dataset.useFood);
      switchView("garden");
      showToast("🥣 カリカリをお庭に置きました！");
      return;
    }

    const buyGoodieBtn = e.target.closest("[data-buy-goodie]");
    if (buyGoodieBtn) {
      const res = Engine.buyGoodie(state, buyGoodieBtn.dataset.buyGoodie);
      if (res.ok) {
        showToast("🎉 新しいグッズを購入！お庭の空きスポットから置けます。");
        renderAll();
      } else {
        showToast(res.reason);
      }
      return;
    }

    const goPremiumBtn = e.target.closest("[data-go-premium]");
    if (goPremiumBtn) {
      switchShopTab("premium");
      return;
    }

    const openCatBtn = e.target.closest("[data-open-cat]");
    if (openCatBtn) {
      openCatModal(openCatBtn.dataset.openCat, null);
      return;
    }

    const checkoutBtn = e.target.closest("[data-open-checkout]");
    if (checkoutBtn) {
      openCheckoutModal(checkoutBtn.dataset.openCheckout);
      return;
    }

    const confirmCheckoutBtn = e.target.closest("[data-confirm-checkout]");
    if (confirmCheckoutBtn) {
      Engine.purchasePremiumOffer(state, confirmCheckoutBtn.dataset.confirmCheckout);
      closeModal("checkout-modal");
      showToast("👑 特典が有効になりました！");
      renderAll();
      return;
    }

    const simAdvanceBtn = e.target.closest("[data-advance-mins]");
    if (simAdvanceBtn) {
      const mins = Number(simAdvanceBtn.dataset.advanceMins);
      const result = Engine.advanceTimeByMinutes(state, mins);
      renderAll();
      if (result.arrived.length > 0) {
        showToast(`🐾 ${result.arrived[0].name} たちが遊びに来ました！`);
      } else if (result.earned > 0) {
        showToast(`🐟 お礼のにぼしコインが ${result.earned} 貯まりました！`);
      } else {
        showToast(`⏱ ${mins}分経過しました（ごはんやグッズを確認してみよう）`);
      }
    }
  });

  // 名前変更フォーム送信
  document.addEventListener("submit", (e) => {
    if (e.target.id === "rename-cat-form") {
      e.preventDefault();
      const catId = e.target.dataset.catId;
      const input = document.getElementById("cat-name-input");
      if (Engine.renameCat(state, catId, input.value)) {
        closeModal("cat-modal");
        showToast(`✏️ 名前を「${Engine.getCatDisplayName(state, catId)}」に変更しました！`);
        renderAll();
      }
    }
  });

  // 単発ボタンイベント
  els.foodBowlBtn.addEventListener("click", openFoodModal);

  els.collectAllBtn.addEventListener("click", () => {
    const got = Engine.collectRewards(state);
    if (got > 0) {
      showToast(`🐟 お礼のにぼしコイン +${got} を回収しました！`);
      renderAll();
    }
  });

  els.themeSwitchBtn.addEventListener("click", () => {
    const unlocked = THEMES.filter((t) => Engine.isThemeUnlocked(state, t.id));
    if (unlocked.length <= 1) {
      showToast("🎨 新しい背景テーマはプレミアムストアで解放できます！");
      return;
    }
    const idx = unlocked.findIndex((t) => t.id === state.activeTheme);
    const next = unlocked[(idx + 1) % unlocked.length];
    state.activeTheme = next.id;
    Engine.saveState(state);
    showToast(`🎨 背景を「${next.name}」に切り替えました`);
    renderAll();
  });

  document.getElementById("sim-ad-bonus-btn").addEventListener("click", () => {
    const isAdFree = state.premium.doublePass || state.premium.subscription;
    const bonus = isAdFree ? 60 : 40;
    state.coins += bonus;
    Engine.saveState(state);
    renderAll();
    showToast(
      isAdFree
        ? `👑 広告オフ特典で即座に +${bonus}🐟 を受け取りました！`
        : `🎬 動画広告視聴デモ：報酬 +${bonus}🐟 を獲得しました！`
    );
  });

  document.getElementById("reset-premium-btn").addEventListener("click", () => {
    Engine.resetPremium(state);
    renderAll();
    showToast("🔄 課金ステータスを未購入状態にリセットしました");
  });

  document.getElementById("reset-save-btn").addEventListener("click", () => {
    if (confirm("セーブデータを最初からやり直しますか？")) {
      state = Engine.resetAllSave();
      renderAll();
      showToast("🌱 お庭を最初からやり直しました");
    }
  });

  // 1分ごとの自動更新（実時間で放置しても進む）
  setInterval(() => {
    const res = Engine.simulateUntil(state, Date.now());
    if (res.arrived.length > 0 || res.left.length > 0) {
      renderAll();
    } else if (currentView === "garden") {
      renderGarden();
    }
  }, 30000);

  renderAll();
  if (initialSim.arrived.length > 0) {
    showToast(`おかえりなさい！ ${initialSim.arrived[0].name} が遊びに来ています`);
  }
})(window);
