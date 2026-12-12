/**
 * js/data_framework.js
 * Core Educational & Multi-Structure RPG Quest Architecture for 《南和友善校園大冒險》
 *
 * 4 Diverse Quest Structures (NOT all A→B→C!):
 *   1. abc_chain        — 連鎖尋寶任務（A 獲訊 → B 尋找道具 → C 解決事件）
 *   2. direct_encounter — 現場即時事件（直接探索到目標地點處理現場狀況）
 *   3. clue_search      — 校園多點線索蒐集（尋找校園各處 3 顆散落線索後解鎖挑戰）
 *   4. choose_helper    — 推理找對協助者（不直接告訴找誰，需依情境判斷找哪位師長！）
 */
(function () {
  const TOPICS = [
    { id: "gender_equality",        num: 1,  name: "性別平等教育",           icon: "⚖️", short: "性別平等" },
    { id: "human_rights",           num: 2,  name: "人權教育",               icon: "🕊️", short: "人權教育" },
    { id: "crc_rights",             num: 3,  name: "CRC兒童權利公約",        icon: "📜", short: "兒童權利" },
    { id: "anti_bullying",          num: 4,  name: "校園霸凌防制",           icon: "🛡️", short: "友善反霸凌" },
    { id: "anti_drug_safety",       num: 5,  name: "反毒與拒絕危險物品",     icon: "🚫", short: "拒絕危險" },
    { id: "life_education",         num: 6,  name: "生命教育",               icon: "🌱", short: "生命教育" },
    { id: "traffic_safety",         num: 7,  name: "交通安全教育",           icon: "🚦", short: "交通安全" },
    { id: "sel_core",               num: 8,  name: "SEL社會情緒學習",        icon: "💛", short: "情緒學習" },
    { id: "body_autonomy",          num: 9,  name: "身體自主及人身安全",     icon: "✋", short: "身體自主" },
    { id: "diversity_inclusion",    num: 10, name: "尊重差異、多元文化與包容", icon: "🌈", short: "多元包容" },
    { id: "interpersonal_conflict", num: 11, name: "人際互動及衝突處理",     icon: "🤝", short: "衝突處理" },
    { id: "help_seeking",           num: 12, name: "求助能力及生活安全",     icon: "📣", short: "求助安全" }
  ];

  const SEL_SKILLS = [
    { id: "self_awareness",       name: "自我覺察",   icon: "🪞", desc: "能辨識自己的感受、想法與優勢" },
    { id: "self_management",      name: "自我管理",   icon: "🧘", desc: "能調節情緒、冷靜面對挑戰與壓力" },
    { id: "social_awareness",     name: "社會覺察",   icon: "💞", desc: "能理解他人感受，尊重多元與差異" },
    { id: "relationship",         name: "人際技巧",   icon: "🤝", desc: "能友善溝通、合作並和平處理分歧" },
    { id: "responsible_decision", name: "負責任的決策", icon: "🧭", desc: "能評估安全與後果，做出保護自己與他人的選擇" }
  ];

  const BADGES = [
    { id: "equality", name: "平等徽章", icon: "⚖️", desc: "打破刻板印象，重視每個人的公平機會" },
    { id: "respect",  name: "尊重徽章", icon: "🤝", desc: "尊重多元文化、身體界線與每個人的意見" },
    { id: "courage",  name: "勇氣徽章", icon: "🦁", desc: "勇敢說不、拒絕危險物品並挺身守護友善" },
    { id: "wisdom",   name: "智慧徽章", icon: "🦉", desc: "冷靜觀察線索、理性判斷並找出雙贏對策" },
    { id: "life",     name: "生命徽章", icon: "🌱", desc: "珍惜自己與萬物生命，溫柔面對失落與挫折" },
    { id: "empathy",  name: "同理徽章", icon: "💗", desc: "用心傾聽、理解他人心情並給予溫暖陪伴" },
    { id: "safety",   name: "安全徽章", icon: "🛡️", desc: "遵守交通與生活安全，懂得向信任的大人求助" }
  ];

  const ITEMS_AND_CARDS = [
    {id:"card_peace",name:"陪伴卡",icon:"💌",desc:"我不加入嘲笑，我陪你找人幫忙。"},
    {id:"item_cape",name:"公平披風",icon:"🦸",desc:"先聽聽每個人想做什麼。"},
    {id:"item_earphones",name:"傾聽耳機",icon:"🎧",desc:"安靜陪伴，也是一種支持。"},
    {id:"item_whistle",name:"安全哨",icon:"📯",desc:"停下來，看看周圍。"},
    { id: "item_stage_kit",  name: "星空舞台工具組", icon: "🎨", desc: "幫助晚會夥伴依專長公平分工的好幫手！" },
    { id: "item_vest",       name: "導護反光背心",   icon: "🦺", desc: "過馬路增加能見度，提醒大家停、看、聽！" },
    { id: "item_sprout",     name: "希望小花苗",     icon: "🌱", desc: "帶來生命希望與溫暖陪伴的祝福盆栽。" },
    { id: "item_hourglass",  name: "冷靜沙漏",       icon: "⏳", desc: "深呼吸三秒，幫助情緒穩定下來再說話。" },
    { id: "item_lens",       name: "校園放大鏡",     icon: "🔍", desc: "看清楚可疑物品、標示與交通死角。" },
    { id: "card_evidence",   name: "安全留證卡",     icon: "📸", desc: "遇到網路嘲笑或不友善訊息時，可以馬上找信任的大人一起處理。" },
    { id: "item_scroll",     name: "夢想設計卷軸",   icon: "📜", desc: "記錄小朋友對共融遊戲場的創意提案（CRC 表意權）。" },
    { id: "card_boundary",   name: "身體界線守護卡", icon: "✋", desc: "提醒自己：身體是自己的，不舒服可以勇敢說不！" },
    { id: "item_recipe",     name: "世界香料食譜盒", icon: "🍛", desc: "認識多元文化美食與不同家庭故事的寶盒！" },
    { id: "card_adult",      name: "信任大人求助卡", icon: "🪪", desc: "隨時可找校長、主任、老師、護理師或家人協助！" }
  ];

  const CAMPUS_NPCS = [
    {
      id: "teacher",
      isAdult: true,
      title: "老師",
      label: "📚 老師",
      x: 5.5, y: 0, z: 9.2,
      shirtColor: 0x8b5cf6,
      accentColor: 0xffe5ec,
      location: "教學大樓中廊旁",
      roleHint: "負責班級學習、同儕相處與友善活動引導",
      greeting: "嗨，南和友善小尖兵！仔細讀讀任務線索，自己探索校園找出答案會更有成就感喔！"
    },
    {
      id: "director_general",
      isAdult: true,
      title: "總務主任",
      label: "🔧 總務主任",
      x: -23.5, y: 0, z: -2.0,
      shirtColor: 0xe76f51,
      accentColor: 0xffd166,
      location: "行政樓前",
      roleHint: "負責校園環境設施、無障礙空間與校門口交通動線",
      greeting: "校園裡的無障礙通道、設施安全與交通動線都是總務主任最關心的事喔！"
    },
    {
      id: "director_academic",
      isAdult: true,
      title: "教導主任",
      label: "📘 教導主任",
      x: 11.0, y: 0, z: -6.0,
      shirtColor: 0x2a9d8f,
      accentColor: 0xffffff,
      location: "下操場東側",
      roleHint: "負責學生事務、友善反霸凌宣導與校外安全守則",
      greeting: "遇到同儕排擠、網路嘲笑或校外安全疑問，教導主任隨時都在這裡協助大家！"
    },
    {
      id: "nurse",
      isAdult: true,
      title: "護理師",
      label: "🏥 護理師",
      x: -26, y: 0, z: 20.8,
      shirtColor: 0xf4a261,
      accentColor: 0xe63946,
      location: "健康中心",
      roleHint: "負責身心健康照護、急救傷口處理與身體自主保護",
      greeting: "不管是身體受傷、心裡難過，還是身體界線的困擾，都可以來健康中心找護理師喔！"
    },
    {
      id: "principal",
      isAdult: true,
      title: "校長",
      label: "🌟 校長",
      x: 4.8, y: 0, z: 24.9,
      shirtColor: 0x2563eb,
      accentColor: 0xffd166,
      location: "校門口圓環旁",
      roleHint: "傾聽全校小朋友的心聲、重視兒童表意權與校園共融發展",
      greeting: "歡迎來到南和國小！小朋友的每一個想法都很珍貴，記得用心探索校園喔！"
    },
    {
      id: "buddy_stage",
      isAdult: false,
      title: "劇團夥伴・小星",
      label: "🎭 小星",
      x: 0, y: 0, z: 3.03,
      shirtColor: 0xec4899,
      location: "友善小舞台前",
      roleHint: "正在籌備嘉年華舞台與多元文化派對",
      greeting: "我們的友善嘉年華正在熱鬧籌備中，有空歡迎來友善小舞台找我！"
    },
    {
      id: "buddy_garden",
      isAdult: false,
      title: "愛花夥伴・小豆",
      label: "🌸 小豆",
      x: -11.0, y: 0, z: 5.5,
      shirtColor: 0x38bdf8,
      location: "校園小花園旁",
      roleHint: "最喜歡照顧植物與分享心情",
      greeting: "小花園今天開了好多漂亮的花，歡迎來散散步聊聊心事！"
    },
    {
      id: "buddy_play",
      isAdult: false,
      title: "遊戲夥伴・阿布",
      label: "🎡 阿布",
      x: 26.5, y: 0, z: -6.0,
      shirtColor: 0x10b981,
      location: "遊戲器材區旁",
      roleHint: "喜歡設計遊戲場和大家一起玩飛盤與積木",
      greeting: "遊戲器材區超好玩的！快來一起想辦法讓每個人都玩得開心！"
    }
  ];

  const QUEST_TYPE_LABELS = {
    abc_chain: "🔗 連鎖尋寶",
    direct_encounter: "⚡ 現場突發事件",
    clue_search: "🔍 校園多點搜查",
    choose_helper: "🧠 推理找對幫手"
  };

  /**
   * 10 DIVERSE CAMPUS MISSIONS (4 Distinct Gameplay Structures!)
   */
  const RPG_QUESTS = [
    // --- TYPE 1: abc_chain (連鎖尋寶委託) ---
    {
      id: "q_stage_abc",
      questType: "abc_chain",
      grades: ["low", "mid", "high"],
      title: "友善晚會的公平分工",
      topicId: "gender_equality",
      badgeId: "equality",
      eventId: "ev_01",
      stepA: {
        npcId: "teacher",
        locName: "教學大樓中廊旁",
        clue: "到中廊旁找【老師】，聽聽晚會需要什麼幫忙。",
        dialogueTitle: "📚 老師的委託",
        dialogueText: "晚會快開始了！請先去校園東邊的【🦋 蝴蝶館前】找到「🎨 星空舞台工具組」，再送去操場南側的【🎭 友善小舞台】給小星完成公平分工！"
      },
      stepB: {
        x: 35.5, y: 0, z: 14.5,
        locName: "蝴蝶館前",
        itemId: "item_stage_kit",
        clue: "到校園東邊的【🦋 蝴蝶館前】尋找「🎨 星空舞台工具組」寶物箱！",
        pickupText: "你找到了「🎨 星空舞台工具組」！快帶去【🎭 友善小舞台】交給小星吧！"
      },
      stepC: {
        npcId: "buddy_stage",
        locName: "友善小舞台",
        clue: "帶著工具組前往【🎭 友善小舞台】找小星，打破刻板印象公平分工！"
      }
    },
    {
      id: "q_diversity_abc",
      questType: "abc_chain",
      grades: ["low", "mid", "high"],
      title: "世界美食與多元包容派對",
      topicId: "diversity_inclusion",
      badgeId: "respect",
      eventId: "ev_26",
      stepA: {
        npcId: "buddy_stage",
        locName: "友善小舞台",
        clue: "友善小舞台前的【🎭 小星】好像在籌備一場特別的派對，去找他聊聊吧！",
        dialogueTitle: "🎭 小星的邀請",
        dialogueText: "我們要辦「世界美食多元文化派對」！請先到校園東北側的【🍳 營養午餐廚房前】領取「🍛 世界香料食譜盒」，再帶回小舞台一起舉辦派對！"
      },
      stepB: {
        x: 36.5, y: 0, z: -8.0,
        locName: "營養午餐廚房前",
        itemId: "item_recipe",
        clue: "前往校園東北側的【🍳 營養午餐廚房前】取得「🍛 世界香料食譜盒」！",
        pickupText: "好香的香料盒！快帶回【🎭 友善小舞台】找小星開啟世界美食故事吧！"
      },
      stepC: {
        npcId: "buddy_stage",
        locName: "友善小舞台",
        clue: "回到【🎭 友善小舞台】把食譜盒交給小星，一起化解文化誤解！"
      }
    },

    // --- TYPE 2: direct_encounter (現場即時事件 — 直接去現場解決！) ---
    {
      id: "q_traffic_direct",
      questType: "direct_encounter",
      grades: ["low", "mid", "high"],
      title: "校門口安全過馬路實境挑戰",
      topicId: "traffic_safety",
      badgeId: "safety",
      eventId: "ev_18",
      npcId: "principal",
      locName: "校門口圓環",
      clue: "放學時間快到了！到【🏫 校門口圓環】，找【🌟 校長】直接展開安全過馬路實境挑戰！",
      introText: "校長微笑說：「校門口常有轉彎車輛，準備好實際演練『停、看、聽與避開大車死角』了嗎？」"
    },
    {
      id: "q_garden_direct",
      questType: "direct_encounter",
      grades: ["low", "mid", "high"],
      title: "花園裡的溫暖傾聽",
      topicId: "life_education",
      badgeId: "empathy",
      eventId: "ev_15",
      npcId: "buddy_garden",
      locName: "校園小花園",
      clue: "聽說【🌸 校園小花園】旁的夥伴【小豆】今天心情有點低落，快走去花園陪陪他、練習同理心吧！",
      introText: "小豆低頭看著花盆說：「我好難過……」來用情緒溫度計與溫暖的話語陪伴他吧！"
    },
    {
      id: "q_conflict_direct",
      questType: "direct_encounter",
      grades: ["low", "mid", "high"],
      title: "遊戲器材區的雙贏溝通",
      topicId: "interpersonal_conflict",
      badgeId: "empathy",
      eventId: "ev_28",
      npcId: "buddy_play",
      locName: "遊戲器材區",
      clue: "東邊的【🎡 遊戲器材區】傳來討論聲！去找夥伴【阿布】，幫忙和平化解橋樑設計的意見分歧吧！",
      introText: "阿布急著說：「我和莉亞一個想做直橋、一個想做彎橋，怎麼辦才好呢？」"
    },
    {
      id: "q_emotion_direct",
      questType: "direct_encounter",
      grades: ["low", "mid", "high"],
      title: "幫快爆發的情緒火山降溫",
      topicId: "sel_core",
      badgeId: "wisdom",
      eventId: "ev_21",
      npcId: "buddy_play",
      locName: "遊戲器材區",
      clue: "【🎡 遊戲器材區】的積木高塔不小心倒了！快過去找夥伴【阿布】，一起練習 SEL 情緒調節降溫術！",
      introText: "遇到好生氣、快要爆發的瞬間，該怎麼先讓情緒降溫再用說的表達呢？"
    },

    // --- TYPE 3: clue_search (校園多點線索搜查 — 找齊 3 顆線索球！) ---
    {
      id: "q_antidrug_clues",
      questType: "clue_search",
      grades: ["low", "mid", "high"],
      title: "校園安全放大鏡：反毒線索大搜查",
      topicId: "anti_drug_safety",
      badgeId: "safety",
      eventId: "ev_12",
      clue: "到和童農場、中廊和校門圓環，各找一顆安全線索球。",
      clues: [
        { x: 35.5, y: 0, z: 4.5,  label: "線索1：不收無標示糖果" },
        { x: 0,    y: 0, z: 14.5, label: "線索2：不喝已拆封飲料" },
        { x: 0,    y: 0, z: 26.5, label: "線索3：遇異狀快找大人" }
      ],
      unlockText: "3 條安全線索全數集齊！現在立刻進入「辨識來路不明危險物品」實戰挑戰！"
    },
    {
      id: "q_crc_clues",
      questType: "clue_search",
      grades: ["low", "mid", "high"],
      title: "CRC 兒童權利校園大尋寶",
      topicId: "crc_rights",
      badgeId: "respect",
      eventId: "ev_06",
      clue: "到上操場跑道、蝴蝶館前和花園各找一顆線索球。走中央樓梯上操場。",
      clues: [
        { x: 0,     y: 2.4, z: -24.5, label: "線索1：我有表意權" },
        { x: 35.5,  y: 0,   z: 14.5,  label: "線索2：我有遊戲休息權" },
        { x: -15.0, y: 0,   z: 2.5,   label: "線索3：我有隱私受保護權" }
      ],
      unlockText: "太厲害了！你走遍校園集齊了 3 顆 CRC 權利線索！馬上開啟「我們的遊戲場我們一起說」挑戰！"
    },

    // --- TYPE 4: choose_helper (推理找對協助者 — 不告訴你找誰，自己判斷！) ---
    {
      id: "q_body_helper",
      questType: "choose_helper",
      grades: ["low", "mid", "high"],
      title: "推理任務：身體界線困擾該找誰？",
      topicId: "body_autonomy",
      badgeId: "safety",
      eventId: "ev_23",
      targetNpcId: "nurse",
      clue: "同伴擦傷了，還有人一直碰他，讓他不舒服。先陪他離開、找信任的大人。可以請誰幫忙照顧傷口？",
      wrongHints: {
        default: "謝謝你來找我，我也會幫忙！不過如果涉及身體健康照護與身體界線守護，【教學樓西端・健康中心】那位專業大人最了解喔，去問問看吧！"
      },
      rightText: "答對了！遇到身體受傷或不舒服的觸碰，找【🏥 護理師】或信任的師長聊聊最安心！現在一起練習保護身體界線的步驟吧！"
    },
    {
      id: "q_cyber_helper",
      questType: "choose_helper",
      grades: ["mid", "high"],
      title: "推理任務：網路嘲笑與排擠該找誰？",
      topicId: "anti_bullying",
      badgeId: "courage",
      eventId: "ev_09",
      targetNpcId: "director_academic",
      clue: "夥伴在群組裡被嘲笑。不要跟著笑，也別轉傳。哪位主任負責協助處理霸凌？",
      wrongHints: {
        default: "謝謝你告訴我，我陪你一起求助。這次去下操場東側，找負責教導和學務的主任。"
      },
      rightText: "推理成功！【📘 教導主任】與學校師長都是反霸凌的堅強後盾！現在一起排列遇到網路嘲笑時最安全的處理順序吧！"
    },
    {
      id: "q_access_helper",
      questType: "choose_helper",
      grades: ["mid", "high"],
      title: "推理任務：無障礙通道被擋住該找誰？",
      topicId: "human_rights",
      badgeId: "respect",
      eventId: "ev_04",
      targetNpcId: "director_general",
      clue: "箱子擋住了輪椅通道。先問夥伴需要什麼幫忙，再找負責維護設施的主任。",
      wrongHints: {
        default: "很熱心喔！不過校園設施管理與清空通道是【西側行政樓前】負責總務的大人最拿手的，去行政樓前找找他吧！"
      },
      rightText: "找對人了！【🔧 總務主任】立刻前來維護無障礙空間！現在一起進入「圖書塔無障礙通道」情境吧！"
    }
  ];

  const api = {
    TOPICS,
    SEL_SKILLS,
    BADGES,
    ITEMS_AND_CARDS,
    CAMPUS_NPCS,
    QUEST_TYPE_LABELS,
    RPG_QUESTS,
    getTopic: (id) => TOPICS.find((t) => t.id === id) || TOPICS[0],
    getBadge: (id) => BADGES.find((b) => b.id === id) || BADGES[0],
    getSel:   (id) => SEL_SKILLS.find((s) => s.id === id) || SEL_SKILLS[0],
    getItem:  (id) => ITEMS_AND_CARDS.find((i) => i.id === id)
  };

  window.CAMPUS_FRAMEWORK = api;
  window.HERO_FRAMEWORK = api;
})();
