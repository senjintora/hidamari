// マスタデータ定義：猫・グッズ・ごはん・背景テーマ・課金プラン
(function (global) {
  const CATS = [
    {
      id: "mike",
      defaultName: "みけまる",
      breed: "三毛ねこ",
      personality: "のんびり屋",
      rarity: "common",
      baseColor: "#FFF8EE",
      secondaryColor: "#E88D4F",
      tertiaryColor: "#3D3530",
      eyeColor: "#4B3B2B",
      pattern: "calico",
      accessory: null,
      favoriteGoodies: ["cardboard", "cushion", "kotatsu"],
      baseReward: 12,
      description: "ひなたぼっこが大好きな三毛ねこ。段ボールのにおいに弱い。",
      hint: "どのグッズでも遊びに来やすい"
    },
    {
      id: "chatora",
      defaultName: "きなこ",
      breed: "茶トラ",
      personality: "甘えん坊",
      rarity: "common",
      baseColor: "#F4B46A",
      secondaryColor: "#D58337",
      tertiaryColor: "#FFF5E4",
      eyeColor: "#5C3D1E",
      pattern: "tabby",
      accessory: null,
      favoriteGoodies: ["yarn", "cushion", "fishbowl"],
      baseReward: 14,
      description: "ころころした体型で、ごはんの気配を誰よりも早く察知する。",
      hint: "カリカリでもよく遊びに来る"
    },
    {
      id: "hachiware",
      defaultName: "はちべえ",
      breed: "ハチワレ",
      personality: "好奇心旺盛",
      rarity: "common",
      baseColor: "#FFFFFF",
      secondaryColor: "#3A3E48",
      tertiaryColor: "#3A3E48",
      eyeColor: "#4E7A5B",
      pattern: "tuxedo",
      accessory: null,
      favoriteGoodies: ["cardboard", "yarn", "tunnel"],
      baseReward: 13,
      description: "新しいおもちゃを見るとすぐ前足でちょいちょい突っつく。",
      hint: "遊ぶ系のおもちゃ（毛糸玉など）が好き"
    },
    {
      id: "sabatora",
      defaultName: "さばお",
      breed: "サバトラ",
      personality: "マイペース",
      rarity: "common",
      baseColor: "#BCC4CE",
      secondaryColor: "#727D8C",
      tertiaryColor: "#F3F6F9",
      eyeColor: "#D6A13C",
      pattern: "tabby",
      accessory: null,
      favoriteGoodies: ["tunnel", "fishbowl", "tower"],
      baseReward: 15,
      description: "高いところや狭いトンネルの中で静かに外を眺めるのが趣味。",
      hint: "トンネルやキャットタワーが好き"
    },
    {
      id: "kuro",
      defaultName: "くろすけ",
      breed: "黒ねこ",
      personality: "クールだけど優しい",
      rarity: "uncommon",
      baseColor: "#32333B",
      secondaryColor: "#23242B",
      tertiaryColor: "#4A4C58",
      eyeColor: "#F6C945",
      pattern: "solid",
      accessory: "ribbon",
      favoriteGoodies: ["cushion", "kotatsu", "moonlamp"],
      baseReward: 20,
      description: "夜になると目がまん丸に輝く。実はなでられると一番喉を鳴らす。",
      hint: "クッションやこたつでくつろぐのが好き"
    },
    {
      id: "shiro",
      defaultName: "ゆきみ",
      breed: "白ねこ",
      personality: "お嬢さま気質",
      rarity: "uncommon",
      baseColor: "#FFFFFF",
      secondaryColor: "#F3EFEA",
      tertiaryColor: "#F9D6DE",
      eyeColor: "#63A4FF",
      pattern: "solid",
      accessory: "bell",
      favoriteGoodies: ["cushion", "tower", "flowerbed"],
      baseReward: 22,
      description: "ふかふかの場所しか座らないこだわり派。青い瞳がチャームポイント。",
      hint: "ふかふかのクッションや高級ごはんが好き"
    },
    {
      id: "siamese",
      defaultName: "カフェモカ",
      breed: "シャム風",
      personality: "おしゃべり",
      rarity: "uncommon",
      baseColor: "#F4EAD8",
      secondaryColor: "#6A5143",
      tertiaryColor: "#6A5143",
      eyeColor: "#5498DF",
      pattern: "point",
      accessory: null,
      favoriteGoodies: ["tower", "fishbowl", "kotatsu"],
      baseReward: 24,
      description: "「にゃー」とよく鳴いてお庭のニュースを報告してくれる。",
      hint: "キャットタワーや金魚鉢に惹かれやすい"
    },
    {
      id: "matcha",
      defaultName: "まっちゃ",
      breed: "抹茶いろの精霊ねこ",
      personality: "癒やし系",
      rarity: "rare",
      baseColor: "#A6C48A",
      secondaryColor: "#6E9454",
      tertiaryColor: "#F5F2DC",
      eyeColor: "#4C5E39",
      pattern: "tabby",
      accessory: "leaf",
      favoriteGoodies: ["kotatsu", "flowerbed", "moonlamp"],
      baseReward: 38,
      description: "頭の葉っぱがチャームポイント。来るとお庭の空気がほんのりお茶の香りに。",
      hint: "まぐろ缶以上＋花壇やこたつで出現しやすい"
    },
    {
      id: "royal",
      defaultName: "ろいやる卿",
      breed: "おうさまねこ",
      personality: "気品たっぷり",
      rarity: "rare",
      baseColor: "#F9F1DF",
      secondaryColor: "#E0C48D",
      tertiaryColor: "#FFFFFF",
      eyeColor: "#B4535A",
      pattern: "point",
      accessory: "crown",
      favoriteGoodies: ["throne", "cushion", "tower"],
      baseReward: 55,
      description: "小さな黄金の王冠をかぶったお庭のVIP。豪華なおみやげを残していく。",
      hint: "極上サーモンや「王様の玉座」・キャットタワーが大好き"
    },
    {
      id: "star",
      defaultName: "ほしぞら",
      breed: "夜空のねこ",
      personality: "ロマンチスト",
      rarity: "rare",
      baseColor: "#3D4775",
      secondaryColor: "#252B4D",
      tertiaryColor: "#FCE38A",
      eyeColor: "#FFE270",
      pattern: "starry",
      accessory: "star",
      favoriteGoodies: ["moonlamp", "tower", "fishbowl"],
      baseReward: 50,
      description: "毛並みに小さな星がきらめく不思議な猫。お月見ランプに誘われてやってくる。",
      hint: "お月見ランプ＋まぐろ缶以上で遊びに来やすい"
    }
  ];

  const FOODS = [
    {
      id: "karikari",
      name: "いつものカリカリ",
      emoji: "🥣",
      price: 0,
      durationMins: 180,
      attraction: 1.0,
      rareBonus: 0,
      description: "いつでも無料でおける基本のごはん。3時間もちます。"
    },
    {
      id: "maguro",
      name: "とくせん まぐろ缶",
      emoji: "🥫",
      price: 35,
      durationMins: 180,
      attraction: 1.5,
      rareBonus: 0.25,
      description: "いい匂いに誘われて猫がたくさん集まる。レア猫率もアップ！"
    },
    {
      id: "salmon",
      name: "極上サーモンお刺身",
      emoji: "🍣",
      price: 90,
      durationMins: 240,
      attraction: 2.0,
      rareBonus: 0.55,
      description: "レア猫がやって来やすくなる最高級のごちそう。4時間もちます。"
    }
  ];

  const GOODIES = [
    {
      id: "cardboard",
      name: "ほっこり段ボール",
      emoji: "📦",
      price: 0,
      capacityScore: 1,
      description: "最初はこれ。どんな猫でも思わず入りたくなる魔法の箱。",
      premiumOnly: false
    },
    {
      id: "yarn",
      name: "ふわふわ毛糸玉",
      emoji: "🧶",
      price: 40,
      capacityScore: 1.15,
      description: "転がして遊ぶとストレス発散になる定番おもちゃ。",
      premiumOnly: false
    },
    {
      id: "cushion",
      name: "日向ぼっこクッション",
      emoji: "🛋️",
      price: 70,
      capacityScore: 1.25,
      description: "ふかふかで寝心地抜群。お礼のコインも少し弾んでくれるかも。",
      premiumOnly: false
    },
    {
      id: "tunnel",
      name: "しましまトンネル",
      emoji: "⛺",
      price: 95,
      capacityScore: 1.3,
      description: "隠れ家気分のトンネル。サバトラやハチワレに大人気。",
      premiumOnly: false
    },
    {
      id: "fishbowl",
      name: "ガラスの金魚鉢",
      emoji: "🐠",
      price: 130,
      capacityScore: 1.4,
      description: "ゆらゆら泳ぐお魚をじっと見つめる姿が見られます。",
      premiumOnly: false
    },
    {
      id: "flowerbed",
      name: "ちいさな花壇",
      emoji: "🌼",
      price: 160,
      capacityScore: 1.45,
      description: "やさしいお花の香り。精霊みたいなレア猫も惹かれます。",
      premiumOnly: false
    },
    {
      id: "kotatsu",
      name: "ぽかぽかミニこたつ",
      emoji: "🍊",
      price: 210,
      capacityScore: 1.6,
      description: "一度入ると出てこない。居心地最高で長居してくれる。",
      premiumOnly: false
    },
    {
      id: "tower",
      name: "3段キャットタワー",
      emoji: "🗼",
      price: 280,
      capacityScore: 1.75,
      description: "見晴らし抜群の高級タワー。お礼のコインもたっぷり！",
      premiumOnly: false
    },
    {
      id: "moonlamp",
      name: "お月見ランプ",
      emoji: "🏮",
      price: 240,
      capacityScore: 1.65,
      description: "ぼんやり光る幻想的なランプ。夜のレア猫を誘います。",
      premiumOnly: false
    },
    {
      id: "throne",
      name: "王様の玉座",
      emoji: "👑",
      price: 0,
      capacityScore: 2.0,
      description: "月額プレミアム会員限定の豪華な玉座。おうさま猫のお気に入り！",
      premiumOnly: true
    }
  ];

  const THEMES = [
    {
      id: "engawa",
      name: "ひだまり縁側",
      className: "theme-engawa",
      unlockedByDefault: true,
      requiredOffer: null
    },
    {
      id: "moonlight",
      name: "月夜のテラス",
      className: "theme-moonlight",
      unlockedByDefault: false,
      requiredOffer: "expansion"
    },
    {
      id: "sakura",
      name: "さくら和室",
      className: "theme-sakura",
      unlockedByDefault: false,
      requiredOffer: "subscription"
    }
  ];

  const PREMIUM_OFFERS = [
    {
      id: "expansion",
      type: "買い切り",
      title: "お庭拡張パック",
      priceLabel: "¥480",
      badge: "人気No.1",
      description: "グッズの設置枠が 3枠 → 5枠 に増え、新背景「月夜のテラス」も解放されます！",
      perks: [
        "グッズ設置スポット +2枠（合計5枠）",
        "背景テーマ「月夜のテラス」解放",
        "お庭に同時に最大5匹の猫が集まる"
      ]
    },
    {
      id: "double_pass",
      type: "買い切り",
      title: "ずっと2倍＆広告オフパス",
      priceLabel: "¥680",
      badge: "快適化",
      description: "広告なしで快適に遊べ、猫が残してくれるお礼のにぼしコインがずっと2倍になります。",
      perks: [
        "全お礼コインが常時 2.0倍",
        "広告なしでおまけボーナスを毎日受取",
        "買い切りでずっと有効"
      ]
    },
    {
      id: "royal_snack",
      type: "都度購入",
      title: "極上サーモン×3個セット",
      priceLabel: "¥240",
      badge: "レア猫狙い",
      description: "レア猫が来やすくなる「極上サーモンお刺身」をすぐに3個手に入れます。",
      perks: [
        "極上サーモンお刺身 ×3 追加",
        "すぐにお庭にセット可能",
        "何度でも購入可能"
      ]
    },
    {
      id: "subscription",
      type: "月額サブスク",
      title: "ひだまりVIPクラブ",
      priceLabel: "¥380 / 月",
      badge: "ぜんぶ入り",
      description: "限定グッズ「王様の玉座」と「さくら和室」に加え、拡張・2倍特典もまとめて解放！",
      perks: [
        "限定グッズ「王様の玉座」プレゼント",
        "限定背景「さくら和室」解放",
        "設置枠5枠＆お礼コイン2倍を同時適用"
      ]
    }
  ];

  global.CatGameData = {
    CATS,
    FOODS,
    GOODIES,
    THEMES,
    PREMIUM_OFFERS
  };
})(window);
