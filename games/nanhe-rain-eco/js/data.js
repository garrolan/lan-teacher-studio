/* =========================================================
   js/data.js — 《南和校園永續生態經營》戰術挑戰版
   12 Campus Zones (模擬配置), 8 Eco Cards + 3 Trap/Bad Cards,
   12 Seasonal Events, Real Counters & Backfires (扣分反效果),
   Escalating Difficulty & Per-Plant Farm Resource Allocation
   ========================================================= */

window.NanheEcoData = (function () {
  const MAX_ROUNDS = 3;
  const ENERGY_PER_ROUND = 3;
  const HAND_SIZE = 5;

  // Escalating threat targets per round (random spam will LOSE!)
  const ROUND_THREATS = [95, 115, 135];

  const INITIAL_STATS = {
    walk: 40,
    water: 15,
    eco: 35,
    community: 25,
    maturedCompost: 1,
    fermentingBatches: 0
  };

  // 8 Genuine Eco Cards + 3 Trap / Bad Cards (爛牌：打出會反效果扣分！)
  const CARDS = {
    drain: {
      id: "drain",
      name: "疏通排水格柵",
      shortName: "清排水",
      cost: 1,
      icon: "🧹",
      img: "assets/card_drain.jpg",
      type: "防洪通行",
      isTrap: false,
      color: "#0284c7",
      bg: "#e0f2fe",
      bestHint: "絕配：中廊/東側｜忌：水生池/旱季"
    },
    barrel: {
      id: "barrel",
      name: "有蓋雨水桶",
      shortName: "雨水桶",
      cost: 1,
      icon: "🛢️",
      img: "assets/card_barrel.jpg",
      type: "水資源",
      isTrap: false,
      color: "#0369a1",
      bg: "#dbeafe",
      bestHint: "絕配：東側/中廊屋簷｜忌：無屋簷操場"
    },
    compost: {
      id: "compost",
      name: "落葉集中堆肥",
      shortName: "落葉堆肥",
      cost: 1,
      icon: "🍂",
      img: "assets/card_compost.jpg",
      type: "循環減廢",
      isTrap: false,
      color: "#b45309",
      bg: "#fef3c7",
      bestHint: "絕配：大榕樹/上操場左｜忌：水生池"
    },
    butterfly: {
      id: "butterfly",
      name: "蜜源與寄主植物",
      shortName: "蜜源寄主",
      cost: 1,
      icon: "🌺",
      img: "assets/card_butterfly.jpg",
      type: "棲地保育",
      isTrap: false,
      color: "#9333ea",
      bg: "#f3e8ff",
      bestHint: "絕配：蝴蝶館/花園/上操場右"
    },
    tree: {
      id: "tree",
      name: "原生遮蔭喬木",
      shortName: "遮蔭喬木",
      cost: 1,
      icon: "🌳",
      img: "assets/card_tree.jpg",
      type: "降溫綠蔭",
      isTrap: false,
      color: "#15803d",
      bg: "#dcfce7",
      bestHint: "絕配：上操場左中右｜忌：中廊走道"
    },
    aquatic: {
      id: "aquatic",
      name: "水生淨化浮島",
      shortName: "水生淨化",
      cost: 1,
      icon: "🪷",
      img: "assets/card_aquatic.jpg",
      type: "水域生態",
      isTrap: false,
      color: "#0f766e",
      bg: "#ccfbf1",
      bestHint: "絕配：水生池/上操場右側"
    },
    swale: {
      id: "swale",
      name: "透水生態草溝",
      shortName: "透水草溝",
      cost: 1,
      icon: "🌿",
      img: "assets/card_swale.jpg",
      type: "海綿校園",
      isTrap: false,
      color: "#059669",
      bg: "#d1fae5",
      bestHint: "絕配：上操場中央/中廊/圓環"
    },
    community: {
      id: "community",
      name: "社區生態共學站",
      shortName: "社區共學",
      cost: 1,
      icon: "🤝",
      img: "assets/card_community.jpg",
      type: "社區共好",
      isTrap: false,
      color: "#be123c",
      bg: "#ffe4e6",
      bestHint: "絕配：社區活動中心/圓環/蝴蝶館"
    },

    // --- 3 TRAP / BAD CARDS (爛牌・陷阱牌：看似方便實則致命反效果！) ---
    open_bucket: {
      id: "open_bucket",
      name: "露天無蓋水桶",
      shortName: "無蓋水桶",
      cost: 1,
      icon: "🪣",
      img: "assets/card_open_bucket.jpg",
      type: "⚠️ 風險牌",
      isTrap: true,
      color: "#991b1b",
      bg: "#fee2e2",
      bestHint: "⚠️ 沒加蓋會養病媒蚊！打出恐大扣分"
    },
    chemical: {
      id: "chemical",
      name: "強效化學除草劑",
      shortName: "化學藥劑",
      cost: 1,
      icon: "🧪",
      img: "assets/card_chemical.jpg",
      type: "⚠️ 風險牌",
      isTrap: true,
      color: "#7e22ce",
      bg: "#fae8ff",
      bestHint: "⚠️ 毒害蝴蝶幼蟲與水生池！生態重傷"
    },
    concrete: {
      id: "concrete",
      name: "全區水泥封平",
      shortName: "水泥封平",
      cost: 1,
      icon: "🧱",
      img: "assets/card_concrete.jpg",
      type: "⚠️ 風險牌",
      isTrap: true,
      color: "#475569",
      bg: "#e2e8f0",
      bestHint: "⚠️ 阻斷透水又加劇熱浪！積水亂竄"
    }
  };

  const ECO_CARD_IDS = Object.keys(CARDS).filter((id) => !CARDS[id].isTrap);
  const TRAP_CARD_IDS = Object.keys(CARDS).filter((id) => CARDS[id].isTrap);

  // 12 Playable Campus Zones (模擬配置) — aligned with assets/campus_nanhe_map.jpg
  const SPOTS = [
    {
      id: "S1", name: "上操場左側", tag: "模擬配置", x: 32, y: 15,
      clue: "上操場西側邊坡與大樹旁，西曬強且落葉多（無校舍屋簷）。",
      idealCards: ["tree", "compost", "swale"],
      basePower: { tree: 34, compost: 28, swale: 26, butterfly: 18, drain: 14, community: 12, aquatic: 6 }
    },
    {
      id: "S2", name: "上操場中央", tag: "模擬配置", x: 50, y: 15,
      clue: "開闊紅土跑道與草地，熱浪升溫最快，大雨逕流集中（無屋簷）。",
      idealCards: ["swale", "tree"],
      basePower: { swale: 34, tree: 32, drain: 18, butterfly: 15, community: 15, compost: 12, aquatic: 6 }
    },
    {
      id: "S3", name: "上操場右側", tag: "模擬配置", x: 68, y: 15,
      clue: "介於上操場與水生池間的生態草坡，適合水陸棲地跳島（無屋簷）。",
      idealCards: ["butterfly", "tree", "aquatic"],
      basePower: { butterfly: 32, tree: 30, aquatic: 28, swale: 22, compost: 16, community: 15, drain: 12 }
    },
    {
      id: "S4", name: "水生池", tag: "模擬配置", x: 85, y: 19,
      clue: "東北側水生池，需要原生水生植物淨化；切忌排乾或倒入落葉！",
      idealCards: ["aquatic", "butterfly"],
      basePower: { aquatic: 44, butterfly: 24, tree: 20, swale: 16, community: 18, barrel: 8 }
    },
    {
      id: "S5", name: "行政樓花園", tag: "模擬配置", x: 18, y: 58,
      clue: "行政樓屋簷與向陽花園間，連接中庭與西南蝴蝶生態園。",
      idealCards: ["butterfly", "barrel", "tree"],
      basePower: { butterfly: 35, barrel: 28, tree: 24, swale: 20, drain: 18, compost: 16, community: 18, aquatic: 8 }
    },
    {
      id: "S6", name: "中廊北側走道", tag: "模擬配置", x: 50, y: 50,
      clue: "師生主動線與教學大樓屋簷口，大雨怕積水；不可種大樹擋道！",
      idealCards: ["drain", "swale", "barrel"],
      basePower: { drain: 38, swale: 28, barrel: 26, compost: 18, community: 18, butterfly: 10, aquatic: 6 }
    },
    {
      id: "S7", name: "東側教室屋簷", tag: "模擬配置", x: 70, y: 58,
      clue: "東側校舍大屋簷且緊鄰和童農場，集水與排水效益最高！",
      idealCards: ["barrel", "drain"],
      basePower: { barrel: 40, drain: 34, swale: 22, butterfly: 18, compost: 16, community: 14, tree: 12, aquatic: 8 }
    },
    {
      id: "S8", name: "蝴蝶館前花帶", tag: "模擬配置", x: 77, y: 73,
      clue: "蝴蝶館前向陽花帶，最適合蜜源與幼蟲食草及社區共學。",
      idealCards: ["butterfly", "community"],
      basePower: { butterfly: 40, community: 30, barrel: 22, swale: 18, tree: 18, compost: 16, drain: 12, aquatic: 10 }
    },
    {
      id: "S9", name: "大榕樹落葉區", tag: "模擬配置", x: 87, y: 85,
      clue: "東南角大榕樹落葉量全校最大（無屋簷），是堆肥的黃金點位！",
      idealCards: ["compost"],
      basePower: { compost: 44, drain: 18, butterfly: 18, swale: 16, community: 16, tree: 14, aquatic: 6 }
    },
    {
      id: "S10", name: "健康中心西側", tag: "模擬配置", x: 33, y: 69,
      clue: "教學大樓西側走廊與屋簷，落葉易堵格柵，也適合接屋簷雨水。",
      idealCards: ["drain", "barrel", "compost"],
      basePower: { drain: 34, barrel: 30, compost: 28, swale: 20, butterfly: 18, tree: 16, community: 14, aquatic: 6 }
    },
    {
      id: "S11", name: "社區活動中心旁", tag: "模擬配置", x: 22, y: 82,
      clue: "緊鄰西南側蝴蝶生態園與社區活動中心，社區共好核心點！",
      idealCards: ["community", "butterfly", "barrel"],
      basePower: { community: 42, butterfly: 34, barrel: 26, tree: 22, swale: 18, compost: 16, drain: 14, aquatic: 8 }
    },
    {
      id: "S12", name: "校門口圓環前庭", tag: "模擬配置", x: 50, y: 77,
      clue: "南和國小迎賓門面，適合綠蔭降溫、透水海綿與社區共學。",
      idealCards: ["tree", "community", "swale"],
      basePower: { tree: 34, community: 34, swale: 30, butterfly: 22, drain: 18, compost: 16, barrel: 12, aquatic: 8 }
    }
  ];

  // 12 Seasonal / Campus Challenge Events
  const EVENTS = [
    {
      id: "heavy_rain", title: "午後強陣雨突襲", season: "夏季對流雨", icon: "🌧️", fx: "rain",
      summary: "瞬間大雨灌進教學區屋簷與走道，落葉也跟著沖往排水口！",
      tip: "強效反制：🧹清排水、🛢️有蓋雨水桶、🌿透水草溝、🍂落葉堆肥",
      favoredCards: ["drain", "barrel", "swale", "compost"],
      targetSpots: ["S6", "S7", "S9", "S10", "S2"],
      failPenalty: { walk: -12, water: 0, eco: -5, community: 0, text: "未擋住強陣雨！教學區嚴重積水（通行 -12、生態 -5）。" }
    },
    {
      id: "heatwave", title: "酷暑熱浪與乾旱", season: "盛夏高溫", icon: "☀️", fx: "heat",
      summary: "烈日直曬上操場與前庭，體感溫度飆升，菜圃與水生池水分快速蒸發！",
      tip: "強效反制：🌳遮蔭喬木、🛢️雨水桶、🪷水生淨化、🌿透水草溝（忌：清排水）",
      favoredCards: ["tree", "barrel", "aquatic", "swale"],
      targetSpots: ["S1", "S2", "S3", "S4", "S12"],
      failPenalty: { walk: -10, water: -15, eco: -8, community: 0, text: "熱浪肆虐！操場炙熱且水分蒸發（通行 -10、雨水 -15L、生態 -8）。" }
    },
    {
      id: "monsoon_leaves", title: "季風落葉大爆發", season: "秋冬強風", icon: "🍂", fx: "wind",
      summary: "強風捲起大榕樹與操場邊坡大量枯葉，容易堵溝並讓水生池優養化！",
      tip: "強效反制：🍂落葉堆肥、🪷水生淨化、🧹清排水、🌳原生喬木",
      favoredCards: ["compost", "aquatic", "drain", "tree"],
      targetSpots: ["S9", "S1", "S4", "S10", "S6"],
      failPenalty: { walk: -10, water: 0, eco: -10, community: 0, text: "落葉堵住水溝與池面！（通行 -10、水陸生態 -10）。" }
    },
    {
      id: "butterfly_season", title: "蝴蝶繁殖與訪花季", season: "春季生態潮", icon: "🦋", fx: "butterfly",
      summary: "大批蝴蝶造訪南和！但西南生態園與東側蝴蝶館間還缺食草與蜜源跳島。",
      tip: "強效反制：🌺蜜源寄主、🪷水生淨化、🤝社區共學、🌳原生喬木",
      favoredCards: ["butterfly", "aquatic", "community", "tree"],
      targetSpots: ["S8", "S5", "S11", "S3", "S4"],
      failPenalty: { walk: 0, water: 0, eco: -12, community: -5, text: "食草與蜜源不足，許多蝴蝶飛離校園（水陸生態 -12、共好 -5）。" }
    },
    {
      id: "community_day", title: "南和社區生態開放日", season: "親師生共好", icon: "🏘️", fx: "festive",
      summary: "社區活動中心與家長志工齊聚校園！考驗南和的生態棲地與友善步道。",
      tip: "強效反制：🤝社區共學、🌺蜜源寄主、🌳遮蔭喬木、🌿透水草溝",
      favoredCards: ["community", "butterfly", "tree", "swale"],
      targetSpots: ["S11", "S12", "S8", "S5", "S6"],
      failPenalty: { walk: -5, water: 0, eco: 0, community: -12, text: "動線與生態示範不足，社區交流留下遺憾（共好 -12、通行 -5）。" }
    },
    {
      id: "dry_spell", title: "春旱省水大作戰", season: "枯水期考驗", icon: "💧", fx: "heat",
      summary: "連續兩週少雨，水生池水位略降、菜圃土壤偏乾，考驗蓄水與保水功夫！",
      tip: "強效反制：🛢️有蓋雨水桶、🪷水生淨化、🍂落葉堆肥、🌿透水草溝（忌：清排水）",
      favoredCards: ["barrel", "aquatic", "compost", "swale"],
      targetSpots: ["S4", "S7", "S2", "S9", "S10"],
      failPenalty: { walk: 0, water: -18, eco: -8, community: 0, text: "乾旱重創蓄水！（非飲用雨水 -18L、水陸生態 -8）。" }
    },
    {
      id: "typhoon_prep", title: "颱風外圍強風豪雨", season: "夏秋防颱", icon: "🌀", fx: "rain",
      summary: "強風豪雨夾擊，大榕樹落葉亂飛、教學區排水口與操場邊坡雙重承壓！",
      tip: "強效反制：🧹清排水、🍂落葉堆肥、🌿透水草溝、🛢️有蓋雨水桶",
      favoredCards: ["drain", "compost", "swale", "barrel"],
      targetSpots: ["S6", "S9", "S1", "S7", "S10"],
      failPenalty: { walk: -15, water: 0, eco: -8, community: 0, text: "強風豪雨沖刷校園！（通行 -15、水陸生態 -8）。" }
    },
    {
      id: "mosquito_alert", title: "雨後積水防蚊巡檢", season: "校園衛生守護", icon: "🦟", fx: "rain",
      summary: "雨後最怕積水與無蓋容器孳生病媒蚊！需要暢通排水、有蓋接水與巡檢。",
      tip: "強效反制：🧹清排水、🛢️有蓋雨水桶、🪷水生淨化、🤝社區共學（切忌無蓋桶！）",
      favoredCards: ["drain", "barrel", "aquatic", "community"],
      targetSpots: ["S6", "S10", "S4", "S7", "S11"],
      failPenalty: { walk: -8, water: 0, eco: 0, community: -14, text: "積水孳生蚊蟲警報！（社區共好 -14、通行 -8）。" }
    },
    {
      id: "pond_bloom", title: "水生池優養化警報", season: "水域生態守護", icon: "🪷", fx: "heat",
      summary: "高溫加落葉掉入水生池導致藻類滋長！快幫水生池淨化並源頭攔截落葉。",
      tip: "強效反制：🪷水生淨化、🍂落葉堆肥（放樹下非池中）、🌳遮蔭喬木、🤝社區共學",
      favoredCards: ["aquatic", "compost", "tree", "community"],
      targetSpots: ["S4", "S3", "S9", "S1", "S11"],
      failPenalty: { walk: 0, water: -10, eco: -15, community: 0, text: "水生池水質惡化！（水陸生態 -15、蓄水 -10L）。" }
    },
    {
      id: "sports_day", title: "校慶運動會大考驗", season: "全校盛事", icon: "🏃", fx: "festive",
      summary: "全校師生與社區親友齊聚操場與校門口！需要涼爽綠蔭與透水草地。",
      tip: "強效反制：🌳遮蔭喬木、🌿透水草溝、🤝社區共學、🧹清排水",
      favoredCards: ["tree", "swale", "community", "drain"],
      targetSpots: ["S1", "S2", "S3", "S12", "S11"],
      failPenalty: { walk: -12, water: 0, eco: 0, community: -10, text: "操場悶熱泥濘影響運動會！（通行 -12、社區共好 -10）。" }
    },
    {
      id: "plum_rain", title: "梅雨季連日綿雨", season: "初夏梅雨", icon: "☔", fx: "rain",
      summary: "連下五天細雨，走道濕滑卻也是用有蓋雨水桶蓄滿灌溉水的黃金時機！",
      tip: "強效反制：🛢️有蓋雨水桶、🌿透水草溝、🧹清排水、🍂落葉堆肥",
      favoredCards: ["barrel", "swale", "drain", "compost"],
      targetSpots: ["S7", "S6", "S2", "S10", "S9"],
      failPenalty: { walk: -12, water: 0, eco: -5, community: 0, text: "連日濕滑泥濘！（通行 -12、生態 -5）。" }
    },
    {
      id: "pollinator_camp", title: "小小生態觀察營", season: "自然探究課", icon: "🐝", fx: "butterfly",
      summary: "自然課與社區志工帶著孩子觀察蝴蝶、蜜蜂與水生生物，考驗棲地豐富度！",
      tip: "強效反制：🌺蜜源寄主、🪷水生淨化、🤝社區共學、🌳遮蔭喬木",
      favoredCards: ["butterfly", "aquatic", "community", "tree"],
      targetSpots: ["S8", "S4", "S5", "S11", "S3"],
      failPenalty: { walk: 0, water: 0, eco: -12, community: -10, text: "觀察到的生物太少！（水陸生態 -12、社區共好 -10）。" }
    }
  ];

  // 6-Color Rainbow Crops — EACH plant requires individual Water + Matured Compost allocation!
  const CROPS = [
    {
      id: "bokchoy", name: "小白菜", colorName: "綠", category: "葉菜類",
      icon: "🥬", color: "#16a34a", bg: "#dcfce7",
      waterNeed: 15, compostNeed: 1,
      needsText: "基礎葉菜，不依賴昆蟲授粉，給足水分與 1 份熟成堆肥即可採收。",
      dishName: "翠綠清炒小白菜", dishIcon: "🥗",
      checkEnv: () => ({ ok: true, reqText: "無額外環境門檻", missing: "" })
    },
    {
      id: "tomato", name: "小番茄", colorName: "紅", category: "果菜類",
      icon: "🍅", color: "#dc2626", bg: "#fee2e2",
      waterNeed: 25, compostNeed: 1,
      needsText: "需穩定灌溉，並由蝴蝶、蜜蜂、食蚜蠅與風力共同訪花授粉。",
      dishName: "陽光小番茄沙拉", dishIcon: "🍅",
      checkEnv: (s) => ({
        ok: s.eco >= 55,
        reqText: "水陸生態 ≥ 55",
        missing: s.eco < 55 ? `水陸生態不足（需 ≥ 55，目前 ${s.eco}）` : ""
      })
    },
    {
      id: "carrot", name: "紅蘿蔔", colorName: "橘", category: "根莖類",
      icon: "🥕", color: "#ea580c", bg: "#ffedd5",
      waterNeed: 20, compostNeed: 2,
      needsText: "塊根作物極度仰賴鬆軟有機土，需要耗費 2 份熟成落葉堆肥！",
      dishName: "甜脆紅蘿蔔濃湯", dishIcon: "🍲",
      checkEnv: () => ({ ok: true, reqText: "重肥作物（需 2 份熟成堆肥）", missing: "" })
    },
    {
      id: "corn", name: "甜玉米", colorName: "黃", category: "禾穀果穗",
      icon: "🌽", color: "#ca8a04", bg: "#fef9c3",
      waterNeed: 25, compostNeed: 1,
      needsText: "風力授粉，需良好校園微氣候與排水避免熱浪或強風倒伏。",
      dishName: "金黃奶油甜玉米", dishIcon: "🌽",
      checkEnv: (s) => ({
        ok: s.walk >= 65,
        reqText: "舒適通行／微氣候 ≥ 65",
        missing: s.walk < 65 ? `校園微氣候不足（需 ≥ 65，目前 ${s.walk}）` : ""
      })
    },
    {
      id: "eggplant", name: "紫茄子", colorName: "紫", category: "果菜類",
      icon: "🍆", color: "#7e22ce", bg: "#f3e8ff",
      waterNeed: 30, compostNeed: 1,
      needsText: "需水量高且喜豐富生物多樣性，是高階彩虹蔬菜！",
      dishName: "醬燒紫茄鮮蔬盤", dishIcon: "🍆",
      checkEnv: (s) => ({
        ok: s.eco >= 65,
        reqText: "水陸生態 ≥ 65",
        missing: s.eco < 65 ? `水陸生態不足（需 ≥ 65，目前 ${s.eco}）` : ""
      })
    },
    {
      id: "radish", name: "白蘿蔔", colorName: "白", category: "根莖類",
      icon: "🤍", color: "#475569", bg: "#f1f5f9",
      waterNeed: 20, compostNeed: 1,
      needsText: "需社區志工與親師生細心巡田疏苗，才能長出潔白大蘿蔔。",
      dishName: "甘甜白蘿蔔豆腐湯", dishIcon: "🥣",
      checkEnv: (s) => ({
        ok: s.community >= 50,
        reqText: "社區共好 ≥ 50",
        missing: s.community < 50 ? `社區共好不足（需 ≥ 50，目前 ${s.community}）` : ""
      })
    }
  ];

  // Check for fatal backfires / counter-productive placements!
  function checkBackfire(cardId, spotId, eventObj) {
    // 1. Trap / Bad cards ALWAYS backfire!
    if (cardId === "open_bucket") {
      const extra = eventObj.id === "mosquito_alert" ? -15 : 0;
      return {
        isBackfire: true,
        power: -25 + extra,
        deltas: { walk: -10, water: 10, eco: -5, community: -15 },
        reason: "露天無蓋水桶積水滋生病媒蚊！引發校園衛生危機（防禦大扣、社區共好 -15）！"
      };
    }
    if (cardId === "chemical") {
      return {
        isBackfire: true,
        power: -30,
        deltas: { walk: 4, water: 0, eco: -25, community: -10 },
        reason: "強效化學除草劑毒害蝴蝶幼蟲與水生生物！造成嚴重生態浩劫（水陸生態 -25）！"
      };
    }
    if (cardId === "concrete") {
      return {
        isBackfire: true,
        power: -22,
        deltas: { walk: -12, water: 0, eco: -12, community: -5 },
        reason: "全區水泥封平阻斷雨水入滲、加劇熱島效應，積水反而四處亂竄（通行 -12、生態 -12）！"
      };
    }

    // 2. Severe Location / Event Mismatches (生剋相剋！)
    if (cardId === "drain" && spotId === "S4") {
      return {
        isBackfire: true,
        power: -22,
        deltas: { walk: 0, water: -10, eco: -15, community: 0 },
        reason: "致命失誤！在水生池設排水口把珍貴池水排乾，水域生態受創（防禦 -22、生態 -15）！"
      };
    }
    if (cardId === "compost" && spotId === "S4") {
      return {
        isBackfire: true,
        power: -25,
        deltas: { walk: 0, water: 0, eco: -20, community: 0 },
        reason: "致命失誤！把落葉堆在水生池邊泡水腐爛，引發水質優養化（防禦 -25、生態 -20）！"
      };
    }
    if (cardId === "barrel" && ["S1", "S2", "S3", "S9"].includes(spotId)) {
      return {
        isBackfire: true,
        power: -10,
        deltas: { walk: -6, water: 5, eco: 0, community: 0 },
        reason: "選址失誤！空曠操場與大榕樹下沒有屋簷導管，雨水桶接不到水還佔動線（防禦 -10）！"
      };
    }
    if (cardId === "tree" && spotId === "S6") {
      return {
        isBackfire: true,
        power: -15,
        deltas: { walk: -10, water: 0, eco: 4, community: 0 },
        reason: "選址失誤！在中廊主要穿堂硬種大樹，嚴重阻擋師生通行與逃生動線（防禦 -15、通行 -10）！"
      };
    }
    if (cardId === "drain" && ["heatwave", "dry_spell"].includes(eventObj.id)) {
      return {
        isBackfire: true,
        power: -12,
        deltas: { walk: -4, water: -8, eco: -4, community: 0 },
        reason: "事件相剋！酷暑乾旱期還強排地表水，反而加速校園乾燥失水（防禦 -12）！"
      };
    }

    return null;
  }

  function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function drawEventDeck() {
    return shuffle(EVENTS).slice(0, MAX_ROUNDS);
  }

  // Draw 5-card hand: 2-3 favored counters + 1-2 other eco cards + 1 TRAP card (must spot & avoid!)
  function drawHand(eventObj) {
    const favored = shuffle(eventObj.favoredCards);
    const otherEco = shuffle(ECO_CARD_IDS.filter((id) => !eventObj.favoredCards.includes(id)));
    const traps = shuffle(TRAP_CARD_IDS);
    return shuffle([...favored.slice(0, 3), otherEco[0], traps[0]]);
  }

  function getRoundThreat(roundNum, eventObj) {
    const base = ROUND_THREATS[Math.min(ROUND_THREATS.length - 1, Math.max(0, roundNum - 1))];
    return eventObj.id === "typhoon_prep" ? base + 10 : base;
  }

  function evaluateRoundBattle(placements, eventObj, currentRound) {
    const threat = getRoundThreat(currentRound, eventObj);
    let totalDefense = 0;
    let deltaWalk = 0;
    let deltaWater = 0;
    let deltaEco = 0;
    let deltaCommunity = 0;
    let newFermenting = 0;
    let backfireCount = 0;
    const logs = [];

    const entries = Object.entries(placements);

    entries.forEach(([spotId, info]) => {
      const spot = SPOTS.find((s) => s.id === spotId);
      const card = CARDS[info.cardId];
      if (!spot || !card) return;

      const isNew = info.placedRound === currentRound;
      const backfire = checkBackfire(card.id, spotId, eventObj);

      if (backfire) {
        backfireCount += 1;
        const pwr = isNew ? backfire.power : Math.round(backfire.power * 0.5);
        totalDefense += pwr;
        if (isNew) {
          deltaWalk += backfire.deltas.walk;
          deltaWater += backfire.deltas.water;
          deltaEco += backfire.deltas.eco;
          deltaCommunity += backfire.deltas.community;
        }
        logs.push({
          icon: "💥",
          title: `反效果！${spot.name} × ${card.name}`,
          power: pwr,
          isNegative: true,
          detail: backfire.reason
        });
        return;
      }

      const isIdealSpot = spot.idealCards.includes(card.id);
      const isEventFavored = eventObj.favoredCards.includes(card.id);
      const isTargetZone = eventObj.targetSpots.includes(spotId);

      let power = spot.basePower[card.id] || 12;
      if (!isNew) power = Math.round(power * 0.4);

      if (isEventFavored && isIdealSpot) power = Math.round(power * 1.32);
      else if (isEventFavored) power = Math.round(power * 1.15);
      else if (isIdealSpot) power = Math.round(power * 1.08);
      else if (isNew) power = Math.round(power * 0.72); // Non-ideal + non-counter is noticeably weaker!

      if (isTargetZone && isNew) power += 6;
      totalDefense += power;

      if (isNew) {
        if (card.id === "drain") deltaWalk += isIdealSpot ? 20 : 10;
        if (card.id === "barrel") {
          deltaWater += spotId === "S7" ? 45 : isIdealSpot ? 32 : 16;
          deltaWalk += 6;
        }
        if (card.id === "compost") {
          newFermenting += spotId === "S9" ? 2 : 1;
          deltaWalk += isIdealSpot ? 12 : 6;
          deltaEco += 5;
        }
        if (card.id === "butterfly") {
          deltaEco += isIdealSpot ? 22 : 12;
          deltaCommunity += 5;
        }
        if (card.id === "tree") {
          deltaWalk += isIdealSpot ? 16 : 8;
          deltaEco += 10;
        }
        if (card.id === "aquatic") {
          deltaEco += isIdealSpot ? 24 : 10;
          deltaWalk += 6;
          deltaWater += spotId === "S4" ? 12 : 4;
        }
        if (card.id === "swale") {
          deltaWalk += isIdealSpot ? 18 : 10;
          deltaEco += 8;
        }
        if (card.id === "community") {
          deltaCommunity += isIdealSpot ? 26 : 14;
          deltaEco += 6;
        }

        logs.push({
          icon: card.icon,
          title: `${spot.name} × ${card.name}`,
          power,
          isNegative: false,
          detail: `${isTargetZone ? "命中熱區！" : ""}${isIdealSpot && isEventFavored ? "地形＋事件雙重絕配！" : isIdealSpot ? "地形契合" : "一般部署"}，防禦 +${power}。`
        });
      } else {
        if (card.id === "barrel" && ["heavy_rain", "plum_rain", "typhoon_prep"].includes(eventObj.id)) {
          deltaWater += 20;
        }
        logs.push({
          icon: "🔄",
          title: `常駐支援：${spot.name}（${card.shortName}）`,
          power,
          isNegative: false,
          detail: `先前回合設施持續運作，提供防禦 +${power}。`
        });
      }
    });

    // Cross-Zone Combos (only count non-trap cards!)
    const goodAt = (id) => {
      const c = placements[id]?.cardId;
      return c && !CARDS[c].isTrap ? c : null;
    };
    const combos = [];

    if ([goodAt("S5"), goodAt("S11")].includes("butterfly") && [goodAt("S8"), goodAt("S3")].includes("butterfly")) {
      totalDefense += 20; deltaEco += 12;
      combos.push({ icon: "✨", title: "全校蝶道串聯 COMBO", power: 20, isNegative: false, detail: "東西蜜源與寄主串成生態廊道，防禦 +20、生態 +12！" });
    }
    if (goodAt("S9") === "compost" && (["barrel", "drain"].includes(goodAt("S7")) || ["drain", "swale"].includes(goodAt("S6")))) {
      totalDefense += 18; deltaWalk += 10;
      combos.push({ icon: "✨", title: "源頭減葉連鎖 COMBO", power: 18, isNegative: false, detail: "大榕樹落葉先入堆肥箱，教學區排水更順暢，防禦 +18！" });
    }
    if (["S1", "S2", "S3"].filter((id) => Boolean(goodAt(id))).length >= 2) {
      totalDefense += 16; deltaWalk += 10;
      combos.push({ icon: "✨", title: "上操場微氣候護盾 COMBO", power: 16, isNegative: false, detail: "上操場多點串聯降溫透水，防禦 +16！" });
    }
    if (goodAt("S11") === "community" && entries.some(([sid]) => ["butterfly", "aquatic", "compost"].includes(goodAt(sid)))) {
      totalDefense += 18; deltaCommunity += 12;
      combos.push({ icon: "✨", title: "社區共學志工 COMBO", power: 18, isNegative: false, detail: "社區活動中心志工加入巡護，防禦 +18、共好 +12！" });
    }
    if (goodAt("S4") === "aquatic" && ["tree", "butterfly", "swale"].includes(goodAt("S3"))) {
      totalDefense += 18; deltaEco += 10;
      combos.push({ icon: "✨", title: "水陸生態池鏈 COMBO", power: 18, isNegative: false, detail: "水生池與上操場右側草坡形成水陸緩衝帶，防禦 +18！" });
    }

    const won = totalDefense >= threat;
    const allLogs = [...logs, ...combos];

    // If FAILED to defend, apply real Event Failure Penalty!
    if (!won && eventObj.failPenalty) {
      deltaWalk += eventObj.failPenalty.walk;
      deltaWater += eventObj.failPenalty.water;
      deltaEco += eventObj.failPenalty.eco;
      deltaCommunity += eventObj.failPenalty.community;
      allLogs.push({
        icon: "🚨",
        title: `防禦不足！遭受「${eventObj.title}」衝擊`,
        power: 0,
        isNegative: true,
        detail: eventObj.failPenalty.text
      });
    }

    return {
      totalDefense,
      threat,
      won,
      backfireCount,
      deltas: { walk: deltaWalk, water: deltaWater, eco: deltaEco, community: deltaCommunity, newFermenting },
      logs: allLogs
    };
  }

  function evaluateFinalTitle(stats, winsCount, harvestedCount) {
    let badge = "🧭 南和校園永續探索家";
    let strength = "";
    let tradeoff = "";
    let nextTip = "";

    if (winsCount === 3 && harvestedCount >= 4) {
      badge = "🏆 南和傳奇永續建築師";
      strength = "三回合高難度挑戰全勝，完全避開陷阱牌與地形相剋，並把雨水與跨回合熟成堆肥精準分配給和童農場！";
      tradeoff = harvestedCount === 6 ? "達成夢幻六色彩虹滿漢全席，堪稱最高難度完美通關！" : "已收穫豐富彩虹蔬菜，若想湊齊全部 6 色，可在資源分配時更精準兼顧社區共好與雙倍堆肥！";
      nextTip = "再開一局挑戰全新 3 張季節事件，試試用完全不同的核心流派再拿三連勝！";
    } else if (winsCount >= 2 && harvestedCount >= 2) {
      badge = "🌿 南和校園生態策略師";
      strength = `你在三回合中成功擊退 ${winsCount} 場季節挑戰，並在有限水肥下精挑細選收成了 ${harvestedCount} 色蔬菜！`;
      tradeoff = "在資源有限與陷阱牌干擾下，你已掌握地形絕配與基本取捨，只差臨門一腳就能達成大滿貫。";
      nextTip = "下次記得善用「🔄 重抽」換掉風險陷阱牌，並在 R1/R2 提早於大榕樹放落葉堆肥存下多份熟成肥！";
    } else if (harvestedCount === 0) {
      badge = "🌧️ 苦戰中的校園見習生";
      strength = "這局雖然遇到了不少相剋扣分或資源吃緊，讓和童農場沒能收成，但這正是策略遊戲最棒的學習起點！";
      tradeoff = "小心「露天無蓋水桶」「化學除草劑」「水泥封平」三張陷阱牌，也別把清排水或落葉堆肥放到水生池喔！";
      nextTip = "立刻再開一局：看準每回合對手的「強效反制」提示＋地圖紅色「熱區」，你一定能逆轉勝！";
    } else {
      badge = "🌱 南和校園生態實踐家";
      strength = `雖然遭遇部分環境衝擊（勝場 ${winsCount} / 3），你仍妥善分配僅有的雨水與堆肥，為健康小廚師端出 ${harvestedCount} 色料理！`;
      tradeoff = "這版刻意提高了生剋難度與資源門檻，隨意出牌很容易防禦不足或踩中反效果扣分。";
      nextTip = "下局試著湊出「源頭減葉連鎖」「全校蝶道串聯」或「社區共學志工」COMBO，防禦力會瞬間暴漲！";
    }

    return { badge, strength, tradeoff, nextTip };
  }

  return {
    MAX_ROUNDS,
    ENERGY_PER_ROUND,
    HAND_SIZE,
    INITIAL_STATS,
    CARDS,
    SPOTS,
    EVENTS,
    CROPS,
    checkBackfire,
    drawEventDeck,
    drawHand,
    getRoundThreat,
    evaluateRoundBattle,
    evaluateFinalTitle
  };
})();
