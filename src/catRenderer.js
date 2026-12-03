// 猫のSVGイラスト描画（毛柄・アクセサリー・シルエット対応）
(function (global) {
  let svgCounter = 0;

  function renderCatSVG(cat, options) {
    const opts = options || {};
    const silhouette = Boolean(opts.silhouette);
    const size = opts.size || 96;
    const mood = opts.mood || "happy"; // happy | sleepy

    if (!cat) return "";
    svgCounter += 1;
    const uid = `cat-${cat.id}-${svgCounter}`;

    if (silhouette) {
      return `
        <svg viewBox="0 0 120 110" width="${size}" height="${size}" class="cat-svg cat-silhouette" aria-hidden="true">
          <g fill="#B6AFA6" opacity="0.55">
            <path d="M88 76 C106 72, 110 52, 98 46 C92 43, 90 52, 95 57 C100 62, 94 69, 84 69 Z"/>
            <ellipse cx="60" cy="74" rx="28" ry="22"/>
            <polygon points="35,44 39,17 55,34"/>
            <polygon points="85,44 81,17 65,34"/>
            <ellipse cx="60" cy="48" rx="26" ry="22"/>
          </g>
          <text x="60" y="56" text-anchor="middle" fill="#FFFFFF" font-size="22" font-weight="bold">?</text>
        </svg>
      `;
    }

    const base = cat.baseColor;
    const sec = cat.secondaryColor;
    const ter = cat.tertiaryColor;
    const eye = cat.eyeColor;

    // しっぽの色
    const tailColor = cat.pattern === "point" ? sec : base;

    // 模様レイヤー
    let patternMarkup = "";
    if (cat.pattern === "calico") {
      patternMarkup = `
        <circle cx="43" cy="39" r="11" fill="${sec}" opacity="0.92"/>
        <circle cx="77" cy="43" r="10" fill="${ter}" opacity="0.88"/>
        <ellipse cx="48" cy="74" rx="12" ry="10" fill="${sec}" opacity="0.9"/>
        <ellipse cx="73" cy="78" rx="10" ry="9" fill="${ter}" opacity="0.88"/>
      `;
    } else if (cat.pattern === "tabby") {
      patternMarkup = `
        <path d="M54 27 L55 36 M60 26 L60 37 M66 27 L65 36" stroke="${sec}" stroke-width="3" stroke-linecap="round"/>
        <path d="M36 47 L43 49 M36 53 L43 53 M84 47 L77 49 M84 53 L77 53" stroke="${sec}" stroke-width="2.5" stroke-linecap="round"/>
        <ellipse cx="60" cy="78" rx="14" ry="11" fill="${ter}" opacity="0.7"/>
        <path d="M40 70 Q48 73 43 79 M80 70 Q72 73 77 79" stroke="${sec}" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      `;
    } else if (cat.pattern === "tuxedo") {
      patternMarkup = `
        <path d="M35 45 C35 30, 52 26, 60 36 C68 26, 85 30, 85 45 L85 41 C77 38, 66 44, 60 48 C54 44, 43 38, 35 41 Z" fill="${sec}"/>
        <path d="M36 66 C42 60, 78 60, 84 66 C88 78, 82 91, 70 94 L68 74 C64 70, 56 70, 52 74 L50 94 C38 91, 32 78, 36 66 Z" fill="${sec}"/>
      `;
    } else if (cat.pattern === "point") {
      patternMarkup = `
        <ellipse cx="60" cy="52" rx="12" ry="9" fill="${sec}" opacity="0.88"/>
        <ellipse cx="47" cy="91" rx="7" ry="4" fill="${sec}"/>
        <ellipse cx="73" cy="91" rx="7" ry="4" fill="${sec}"/>
      `;
    } else if (cat.pattern === "starry") {
      patternMarkup = `
        <ellipse cx="60" cy="78" rx="13" ry="10" fill="${sec}" opacity="0.65"/>
        <circle cx="46" cy="72" r="1.8" fill="${ter}"/>
        <circle cx="75" cy="76" r="2.2" fill="${ter}"/>
        <circle cx="67" cy="64" r="1.4" fill="${ter}"/>
        <path d="M45 36 L46.5 39 L49.5 39.5 L47 41.5 L47.5 44.5 L45 43 L42.5 44.5 L43 41.5 L40.5 39.5 L43.5 39 Z" fill="${ter}"/>
      `;
    }

    // 耳の内側
    const innerEarColor = cat.pattern === "point" || cat.pattern === "tuxedo" ? sec : "#F4B4B8";

    // 目（sleepy の場合は閉じ目）
    const eyesMarkup =
      mood === "sleepy"
        ? `
        <path d="M45 48 Q50 52 55 48" stroke="#2D2622" stroke-width="2.3" fill="none" stroke-linecap="round"/>
        <path d="M65 48 Q70 52 75 48" stroke="#2D2622" stroke-width="2.3" fill="none" stroke-linecap="round"/>
      `
        : `
        <circle cx="49" cy="48" r="4" fill="${eye}"/>
        <circle cx="71" cy="48" r="4" fill="${eye}"/>
        <circle cx="50.3" cy="46.7" r="1.4" fill="#FFFFFF"/>
        <circle cx="72.3" cy="46.7" r="1.4" fill="#FFFFFF"/>
      `;

    // アクセサリー
    let accessoryMarkup = "";
    if (cat.accessory === "ribbon") {
      accessoryMarkup = `
        <path d="M46 64 Q60 69 74 64" stroke="#E25D73" stroke-width="4" fill="none" stroke-linecap="round"/>
        <polygon points="60,67 52,63 52,71" fill="#F27289"/>
        <polygon points="60,67 68,63 68,71" fill="#F27289"/>
        <circle cx="60" cy="67" r="2.5" fill="#FFD166"/>
      `;
    } else if (cat.accessory === "bell") {
      accessoryMarkup = `
        <path d="M46 64 Q60 69 74 64" stroke="#5EA9E6" stroke-width="4" fill="none" stroke-linecap="round"/>
        <circle cx="60" cy="69" r="4.5" fill="#F6C945" stroke="#C9971A" stroke-width="1"/>
        <circle cx="60" cy="70.5" r="1.1" fill="#8C640B"/>
      `;
    } else if (cat.accessory === "leaf") {
      accessoryMarkup = `
        <path d="M60 27 C58 18, 66 13, 73 16 C70 23, 64 26, 60 27 Z" fill="#68A347" stroke="#45732B" stroke-width="1.2"/>
        <path d="M60 27 L67 19" stroke="#C2E59C" stroke-width="1.2" stroke-linecap="round"/>
      `;
    } else if (cat.accessory === "crown") {
      accessoryMarkup = `
        <polygon points="48,27 51,14 57,21 60,12 63,21 69,14 72,27" fill="#F7C948" stroke="#C48F14" stroke-width="1.5" stroke-linejoin="round"/>
        <circle cx="60" cy="21" r="2" fill="#E3546A"/>
      `;
    } else if (cat.accessory === "star") {
      accessoryMarkup = `
        <path d="M77 25 L79 29 L83 29.5 L80 32.5 L80.8 36.5 L77 34.5 L73.2 36.5 L74 32.5 L71 29.5 L75 29 Z" fill="#FFE270" stroke="#D1A624" stroke-width="1"/>
      `;
    }

    return `
      <svg viewBox="0 0 120 110" width="${size}" height="${size}" class="cat-svg" aria-label="${cat.breed}">
        <defs>
          <clipPath id="${uid}-shape">
            <ellipse cx="60" cy="76" rx="25" ry="19"/>
            <ellipse cx="60" cy="48" rx="24" ry="20"/>
          </clipPath>
        </defs>
        <!-- 影 -->
        <ellipse cx="60" cy="96" rx="28" ry="6" fill="rgba(68, 52, 38, 0.14)"/>
        <!-- しっぽ -->
        <path class="cat-tail" d="M84 82 C104 80, 109 56, 97 49 C91 46, 89 53, 94 58 C99 63, 94 74, 82 75 Z" fill="${tailColor}" stroke="#44352A" stroke-width="2" stroke-linejoin="round"/>
        <!-- 体 -->
        <ellipse cx="60" cy="76" rx="26" ry="20" fill="${base}" stroke="#44352A" stroke-width="2"/>
        <!-- 左耳・右耳 -->
        <polygon points="36,44 40,18 55,34" fill="${cat.pattern === "point" ? sec : base}" stroke="#44352A" stroke-width="2" stroke-linejoin="round"/>
        <polygon points="84,44 80,18 65,34" fill="${cat.pattern === "point" ? sec : base}" stroke="#44352A" stroke-width="2" stroke-linejoin="round"/>
        <polygon points="40,40 42,24 52,34" fill="${innerEarColor}" opacity="0.85"/>
        <polygon points="80,40 78,24 68,34" fill="${innerEarColor}" opacity="0.85"/>
        <!-- 頭 -->
        <ellipse cx="60" cy="48" rx="25" ry="21" fill="${base}" stroke="#44352A" stroke-width="2"/>
        <!-- 模様 -->
        <g clip-path="url(#${uid}-shape)">${patternMarkup}</g>
        <!-- ほっぺ -->
        <ellipse cx="42" cy="54" rx="4.2" ry="2.4" fill="#F4A0A8" opacity="0.65"/>
        <ellipse cx="78" cy="54" rx="4.2" ry="2.4" fill="#F4A0A8" opacity="0.65"/>
        <!-- 目 -->
        ${eyesMarkup}
        <!-- 鼻・口 -->
        <polygon points="58,53 62,53 60,55.5" fill="#E88A94"/>
        <path d="M55 57 Q57.5 60 60 56.5 Q62.5 60 65 57" stroke="#44352A" stroke-width="1.8" fill="none" stroke-linecap="round"/>
        <!-- ひげ -->
        <path d="M31 49 L40 51 M30 54 L40 54 M89 49 L80 51 M90 54 L80 54" stroke="#6E5B4D" stroke-width="1.4" stroke-linecap="round"/>
        <!-- 前足 -->
        <ellipse cx="48" cy="91" rx="6.5" ry="4.5" fill="${cat.pattern === "point" ? sec : base}" stroke="#44352A" stroke-width="1.8"/>
        <ellipse cx="72" cy="91" rx="6.5" ry="4.5" fill="${cat.pattern === "point" ? sec : base}" stroke="#44352A" stroke-width="1.8"/>
        <!-- アクセサリー -->
        ${accessoryMarkup}
      </svg>
    `;
  }

  global.CatRenderer = {
    renderCatSVG
  };
})(window);
