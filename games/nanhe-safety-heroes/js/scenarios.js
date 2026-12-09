/**
 * js/scenarios.js
 * Official Nanhe Elementary School Earthquake Drill Scenarios, Routes & Random Events
 *
 * Strictly aligned with:
 * - 南和國小校園平面圖V2.png
 * - 新竹縣關西鎮南和國小─校園防災地圖(地震災害).pdf
 *   * Final Assembly Point (最終集合地點): 下操場中央 (x: 0, z: -6)
 *   * Command Center (指揮中心): 下操場東中央 (x: 11, z: -6)
 *   * First Aid Station (急救站): 下操場西側 (x: -18, z: -6)
 */
(function () {
  const ASSEMBLY_POINT = { x: 0, y: 0, z: -6 };
  const COMMAND_CENTER = { x: 11, y: 0, z: -6 };

  /**
   * 8 Campus Starting Scenarios matching the user's specification
   * Coordinate System:
   *   North = -Z (上操場 z=-27, 下操場 z=-6, 教學大樓 z=+14, 校門口 z=+32)
   *   West  = -X (行政樓/自然教室 x=-30, 一甲 x=-12, 二甲 x=-5, 中廊 x=0, 三甲 x=+6, 四甲 x=+12, 五甲 x=+18, 六甲 x=+24)
   *   East  = +X (遊戲區 x=+31, 和童農場 x=+41, 蝴蝶館 x=+41)
   *   Floors: 1F y = 0, 2F y = 4.5
   */
  const SCENARIOS = [
    {
      id: "classroom_1f",
      icon: "🏫",
      name: "一至六年級教室",
      floorLabel: "1F 教學大樓（三甲教室）",
      situation: "正在上課時發生地震",
      skill: "就地避難與掩護",
      startPos: { x: 7.5, y: 0, z: 14.5 },
      startYaw: Math.PI,
      shelterSpot: {
        x: 6.2, y: 0, z: 13.6, radius: 2.8,
        label: "堅固課桌下（遠離窗戶）",
        tip: "地震發生！快遠離窗戶，躲到堅固課桌下，按 C 保持「趴下、掩護、穩住」！"
      },
      evacWaypoints: [
        { x: 6.0, y: 0, z: 9.2, note: "從三甲教室北門穩健走出，不推不跑" },
        { x: 4.5, y: 0, z: 2.0, note: "經過中廊東側走向下操場" },
        { x: 0.0, y: 0, z: -6.0, note: "抵達下操場最終集合地點！" }
      ],
      alternateWaypoints: [
        { x: 12.0, y: 0, z: 9.2, note: "依師長指示改由四甲前方安全通道撤離" },
        { x: 9.5, y: 0, z: 1.5, note: "繞開障礙物，穩健走向下操場" },
        { x: 0.0, y: 0, z: -6.0, note: "抵達下操場最終集合地點！" }
      ],
      blockedSpot: { x: 5.5, y: 0, z: 7.2 },
      guideTeacherPos: { x: 8.6, y: 0, z: 8.5 },
      hazards: [
        { x: 7.5, y: 0, z: 17.5, radius: 1.8, name: "教室玻璃窗邊" }
      ],
      introBroadcast: "地震！地震！目前正在三甲教室上課，請立即停止活動，遠離窗戶，躲到課桌下「趴下、掩護、穩住」！",
      evacBroadcast: "搖晃已經停止，請大家書包護頭，遵守「不推、不跑、不語」，從教室北門依官方疏散路線前往下操場集合！"
    },
    {
      id: "library_2f",
      icon: "📚",
      name: "二樓圖書室",
      floorLabel: "2F 教學大樓西側",
      situation: "書架搖晃、物品掉落",
      skill: "環境風險辨識",
      startPos: { x: -6.8, y: 4.5, z: 14.5 },
      startYaw: Math.PI,
      shelterSpot: {
        x: -4.8, y: 4.5, z: 13.0, radius: 2.6,
        label: "閱讀桌下（遠離高書架）",
        tip: "書架正在搖晃！快離開書架區，到中央閱讀桌下按 C「趴下、掩護、穩住」！"
      },
      evacWaypoints: [
        { x: -2.2, y: 4.5, z: 11.4, note: "離開圖書室，前往西側樓梯口" },
        { x: -2.2, y: 0.0, z: 8.4, note: "手扶扶手、靠右慢行下樓梯（不推不跑）", isStair: true },
        { x: -1.5, y: 0.0, z: 1.5, note: "經過中廊北側走向下操場" },
        { x: 0.0, y: 0.0, z: -6.0, note: "抵達下操場最終集合地點！" }
      ],
      alternateWaypoints: [
        { x: -2.2, y: 4.5, z: 11.4, note: "前往西側樓梯口" },
        { x: -2.2, y: 0.0, z: 8.4, note: "穩健下樓至一樓", isStair: true },
        { x: -7.5, y: 0.0, z: 5.0, note: "依師長引導繞行二甲前安全路線" },
        { x: 0.0, y: 0.0, z: -6.0, note: "抵達下操場最終集合地點！" }
      ],
      blockedSpot: { x: -2.0, y: 0, z: 4.2 },
      guideTeacherPos: { x: -4.6, y: 0, z: 7.2 },
      hazards: [
        { x: -8.6, y: 4.5, z: 15.0, radius: 2.0, name: "搖晃的高書架旁" }
      ],
      introBroadcast: "地震！地震！二樓圖書室書架正在搖晃，請立刻遠離書架與窗戶，躲到中央閱讀桌下保護頭頸部！",
      evacBroadcast: "主震已停！請護頭走出圖書室，由西側樓梯靠右慢行下樓，前往下操場集合！"
    },
    {
      id: "hallway_1f",
      icon: "🚶",
      name: "中廊穿堂",
      floorLabel: "1F 中央穿堂",
      situation: "正在下課移動時發生地震",
      skill: "判斷適當掩護位置",
      startPos: { x: 0.0, y: 0, z: 15.5 },
      startYaw: Math.PI,
      shelterSpot: {
        x: 1.4, y: 0, z: 12.2, radius: 2.5,
        label: "結構樑柱旁（避開懸掛燈具）",
        tip: "穿堂沒有課桌！請遠離頭頂燈具與門口玻璃，蹲靠在堅固樑柱旁按 C 護頭穩住！"
      },
      evacWaypoints: [
        { x: 0.0, y: 0, z: 8.5, note: "走出中廊北口，避開司令台牆面" },
        { x: 4.5, y: 0, z: 3.0, note: "繞過司令台走入開闊的下操場" },
        { x: 0.0, y: 0, z: -6.0, note: "抵達下操場最終集合地點！" }
      ],
      alternateWaypoints: [
        { x: -4.5, y: 0, z: 8.5, note: "依師長指示改由中廊西側繞過司令台" },
        { x: -5.5, y: 0, z: 1.5, note: "沿安全動線前往下操場中央" },
        { x: 0.0, y: 0, z: -6.0, note: "抵達下操場最終集合地點！" }
      ],
      blockedSpot: { x: 2.5, y: 0, z: 6.2 },
      guideTeacherPos: { x: -1.8, y: 0, z: 8.8 },
      hazards: [
        { x: 0.0, y: 0, z: 18.2, radius: 1.8, name: "穿堂入口玻璃與牌匾下方" }
      ],
      introBroadcast: "地震！地震！下課在中廊移動的同學請立即停步，遠離玻璃與懸掛物，就近蹲靠堅固柱子保護頭頸！",
      evacBroadcast: "搖晃停止，請從中廊往北繞過司令台，不推不跑，前往下操場最終集合地點！"
    },
    {
      id: "science_2f",
      icon: "🧪",
      name: "自然教室",
      floorLabel: "2F 行政大樓南側",
      situation: "正在進行實驗",
      skill: "遠離危險物品與自我保護",
      startPos: { x: -30.0, y: 4.5, z: 4.5 },
      startYaw: 0,
      shelterSpot: {
        x: -29.2, y: 4.5, z: 1.5, radius: 2.6,
        label: "安全實驗桌下（遠離藥品櫃）",
        tip: "快遠離實驗器材與玻璃燒杯！移動到安全桌下按 C「趴下、掩護、穩住」！"
      },
      evacWaypoints: [
        { x: -29.5, y: 4.5, z: -8.0, note: "依官方防災地圖向北前往行政樓北側樓梯" },
        { x: -27.2, y: 0.0, z: -10.5, note: "扶好扶手由北側樓梯下至一樓校長室旁", isStair: true },
        { x: -18.0, y: 0.0, z: -6.0, note: "經過下操場西側急救站旁，走向中央集合點" },
        { x: 0.0, y: 0.0, z: -6.0, note: "抵達下操場最終集合地點！" }
      ],
      alternateWaypoints: [
        { x: -29.5, y: 4.5, z: -8.0, note: "前往行政樓北側樓梯" },
        { x: -27.2, y: 0.0, z: -10.5, note: "穩健下樓至一樓", isStair: true },
        { x: -16.0, y: 0.0, z: -1.0, note: "依師長指示繞過急救站南側進入下操場" },
        { x: 0.0, y: 0.0, z: -6.0, note: "抵達下操場最終集合地點！" }
      ],
      blockedSpot: { x: -21.0, y: 0, z: -7.0 },
      guideTeacherPos: { x: -23.5, y: 0, z: -9.0 },
      hazards: [
        { x: -31.8, y: 4.5, z: 6.2, radius: 2.0, name: "自然實驗器材與玻璃器皿區" }
      ],
      introBroadcast: "地震！地震！自然教室請立即停止實驗、遠離實驗器材與藥品櫃，就地掩護保護頭頸部！",
      evacBroadcast: "搖晃已停！自然教室師生請依防災地圖路線，向北由行政樓北側樓梯下樓，經急救站旁前往下操場集合！"
    },
    {
      id: "playground_lower",
      icon: "⚽",
      name: "下操場",
      floorLabel: "戶外球場（最終集合區）",
      situation: "戶外活動時發生地震",
      skill: "遠離建築及掉落物危險區",
      startPos: { x: -12.0, y: 0, z: -13.2 },
      startYaw: 0,
      shelterSpot: {
        x: -2.0, y: 0, z: -6.0, radius: 4.2,
        label: "操場中央空曠處（遠離擋土牆）",
        tip: "你靠近北側護坡擋土牆了！快移動到下操場中央空曠處，按 C 蹲低保護頭頸！"
      },
      evacWaypoints: [
        { x: 0.0, y: 0, z: -6.0, note: "保持冷靜，前往下操場中央班級集合標誌排隊" }
      ],
      alternateWaypoints: [
        { x: 0.0, y: 0, z: -6.0, note: "前往下操場中央班級集合標誌排隊" }
      ],
      blockedSpot: null,
      guideTeacherPos: { x: 8.5, y: 0, z: -6.0 },
      hazards: [
        { x: -12.0, y: 0, z: -16.5, radius: 2.6, name: "北側護坡擋土牆邊緣" },
        { x: 12.0, y: 0, z: -16.5, radius: 2.6, name: "北側護坡擋土牆邊緣" }
      ],
      introBroadcast: "地震！地震！在戶外下操場活動的同學請遠離建築物、司令台與北側護坡擋土牆，至操場中央空曠處蹲下護頭！",
      evacBroadcast: "搖晃已停！請下操場的同學直接向中央最終集合地點靠攏，依班級整隊清點人數！"
    },
    {
      id: "hetong_farm",
      icon: "🌱",
      name: "和童農場",
      floorLabel: "東側戶外農園",
      situation: "戶外課程時收到災害警報",
      skill: "聽從指示與辨識安全區域",
      startPos: { x: 40.5, y: 0, z: 5.5 },
      startYaw: -Math.PI / 2,
      shelterSpot: {
        x: 36.2, y: 0, z: 4.0, radius: 3.0,
        label: "農場開闊空地（遠離棚架與廚房外牆）",
        tip: "請遠離農場棚架、圍牆與廚房建築，在開闊空地按 C 蹲低護頭！"
      },
      evacWaypoints: [
        { x: 35.0, y: 0, z: -3.5, note: "依官方防災地圖沿廚房前安全動線往西移動" },
        { x: 25.5, y: 0, z: -6.0, note: "經過遊戲器材區旁進入下操場（不推不跑）" },
        { x: 0.0, y: 0, z: -6.0, note: "抵達下操場最終集合地點！" }
      ],
      alternateWaypoints: [
        { x: 34.0, y: 0, z: 1.5, note: "依師長引導改走遊戲器材區南側開闊路徑" },
        { x: 22.0, y: 0, z: -2.0, note: "避開掉落物，穩健進入下操場" },
        { x: 0.0, y: 0, z: -6.0, note: "抵達下操場最終集合地點！" }
      ],
      blockedSpot: { x: 30.0, y: 0, z: -5.5 },
      guideTeacherPos: { x: 34.5, y: 0, z: -1.2 },
      hazards: [
        { x: 42.5, y: 0, z: -3.5, radius: 2.2, name: "廚房建築外牆旁" }
      ],
      introBroadcast: "地震！地震！在和童農場與蝴蝶館上課的師生請遠離棚架與廚房建築，就地於空曠處蹲低保護頭頸！",
      evacBroadcast: "搖晃已停！請和童農場的同學聽從師長指示，沿安全動線經過遊戲器材區旁，前往下操場集合！"
    },
    {
      id: "classroom_2f_stairs",
      icon: "🪜",
      name: "二樓教室／活動中心",
      floorLabel: "2F 教學大樓東側",
      situation: "地震後準備疏散",
      skill: "階梯安全與疏散動線",
      startPos: { x: 10.5, y: 4.5, z: 14.5 },
      startYaw: -Math.PI / 2,
      shelterSpot: {
        x: 7.5, y: 4.5, z: 13.5, radius: 2.8,
        label: "堅固桌下（遠離窗戶與吊燈）",
        tip: "先做好就地避難！按 C 在桌下保持「趴下、掩護、穩住」，等搖晃完全停止再下樓！"
      },
      evacWaypoints: [
        { x: 2.4, y: 4.5, z: 11.4, note: "離開二樓活動中心，前往東側樓梯口" },
        { x: 2.4, y: 0.0, z: 8.4, note: "靠右慢行、手扶扶手下樓，嚴禁奔跑推擠！", isStair: true },
        { x: 4.0, y: 0.0, z: 1.5, note: "安全抵達一樓，走向下操場" },
        { x: 0.0, y: 0.0, z: -6.0, note: "抵達下操場最終集合地點！" }
      ],
      alternateWaypoints: [
        { x: 2.4, y: 4.5, z: 11.4, note: "前往東側樓梯口" },
        { x: 2.4, y: 0.0, z: 8.4, note: "穩健下樓至一樓", isStair: true },
        { x: 9.5, y: 0.0, z: 5.5, note: "依師長引導改由三甲、四甲前方安全路線進入下操場" },
        { x: 0.0, y: 0.0, z: -6.0, note: "抵達下操場最終集合地點！" }
      ],
      blockedSpot: { x: 3.5, y: 0, z: 4.5 },
      guideTeacherPos: { x: 5.5, y: 0, z: 7.8 },
      hazards: [
        { x: 12.0, y: 4.5, z: 17.5, radius: 2.0, name: "二樓窗戶邊緣" }
      ],
      introBroadcast: "地震！地震！二樓活動中心與教室師生請先就地掩護，切勿在搖晃時衝向樓梯！",
      evacBroadcast: "搖晃已經停止！請護頭走出教室，由東側樓梯靠右慢行下樓，遵守「不推、不跑、不語」，前往下操場集合！"
    },
    {
      id: "assembly_area",
      icon: "🚩",
      name: "避難集合區",
      floorLabel: "下操場最終集合地點",
      situation: "已完成疏散",
      skill: "人數清點與狀況回報",
      startPos: { x: -4.5, y: 0, z: -2.0 },
      startYaw: Math.PI,
      skipToAssembly: true,
      shelterSpot: {
        x: 0.0, y: 0, z: -6.0, radius: 3.5,
        label: "班級集合定位點",
        tip: "請前往下操場中央的班級集合牌排隊整隊！"
      },
      evacWaypoints: [
        { x: 0.0, y: 0, z: -6.0, note: "前往班級集合點就位並配合人數清點" }
      ],
      alternateWaypoints: [
        { x: 0.0, y: 0, z: -6.0, note: "前往班級集合點就位並配合人數清點" }
      ],
      blockedSpot: null,
      guideTeacherPos: { x: 10.2, y: 0, z: -6.0 },
      hazards: [],
      introBroadcast: "各班同學陸續抵達下操場最終集合地點！請立刻前往班級集合位置蹲坐整隊，配合人數清點與狀況回報！",
      evacBroadcast: "請安靜等待清點，若發現同學未到齊或有受傷，請立刻向指揮中心師長回報！"
    }
  ];

  /**
   * 4 Random Events specified by the user:
   * 1. blocked_path: 通道受阻
   * 2. aftershock: 餘震發生
   * 3. forgotten_item: 物品遺留
   * 4. missing_classmate: 同學未到齊
   */
  const RANDOM_EVENTS = {
    blocked_path: {
      id: "blocked_path",
      badge: "🚧 隨機事件｜通道受阻",
      title: "前方疏散通道出現掉落物！",
      desc: "原本的疏散路線上掉落了花盆與圍欄雜物。你看到旁邊的導護老師正揮手引導大家，這時候應該怎麼做？",
      choices: [
        {
          text: "✅ 立即停下腳步，聽從旁邊師長的引導改走已確認的安全替代路線",
          correct: true,
          metric: "route",
          feedback: "非常正確！遇到通道受阻時，停止前進並聽從師長引導改道是最安全的做法。",
          log: "通道受阻時冷靜停下，依師長指示改走安全路線。"
        },
        {
          text: "⚠️ 自己跨過掉落物和雜物硬闖過去，比較快抵達操場",
          correct: false,
          metric: "route",
          penalty: 20,
          feedback: "這樣很危險喔！跨越掉落物容易跌倒或被餘震掉落物砸傷，請改聽從師長引導的安全路線！",
          advice: "遇到疏散通道受阻時，應停止前進並聽從師長指示改道，切勿跨越障礙物。",
          log: "通道受阻時嘗試跨越雜物（已修正為聽從師長改道）。"
        }
      ]
    },
    forgotten_item: {
      id: "forgotten_item",
      badge: "🎒 隨機事件｜物品遺留",
      title: "哎呀！心愛的鉛筆盒和水壺忘在教室了！",
      desc: "疏散到一半時，你突然想起最喜歡的物品還留在教室桌上。現在應該怎麼辦？",
      choices: [
        {
          text: "✅ 生命安全最重要！不返回教室拿取，繼續穩健前往下操場集合",
          correct: true,
          metric: "route",
          feedback: "太棒了！記住防災原則：疏散時絕不為了拿東西而返回建築物，安全抵達集合點最重要！",
          log: "面對物品遺留，堅守原則不返回建築物。"
        },
        {
          text: "⚠️ 趁現在沒有搖晃，趕快跑回教室拿了再出來",
          correct: false,
          metric: "route",
          penalty: 20,
          feedback: "千萬不要返回教室喔！隨時可能發生餘震，生命安全比任何物品都重要，請直接前往下操場！",
          advice: "疏散過程中若發現物品遺留在教室，絕對不可返回拿取，應以自身安全為優先。",
          log: "曾考慮返回教室拿遺留物品（已修正為優先疏散）。"
        }
      ]
    },
    missing_classmate: {
      id: "missing_classmate",
      badge: "🙋 隨機事件｜同學未到齊",
      title: "人數清點時，發現同學小宇還沒到達集合區！",
      desc: "班長正在清點人數，你發現平常坐你旁邊的小宇不在隊伍裡。你應該怎麼做？",
      choices: [
        {
          text: "✅ 留在安全集合區，立刻向指揮中心的師長清楚回報小宇未到齊",
          correct: true,
          metric: "assembly",
          feedback: "滿分應變！發現同學未到齊時，應立即向師長回報，由專業搜救與老師協助確認，絕不自行折返！",
          log: "集合清點發現同學未到齊，立即向指揮中心師長回報。"
        },
        {
          text: "⚠️ 自己偷偷跑回教學大樓幫小宇找看看他在哪裡",
          correct: false,
          metric: "assembly",
          penalty: 20,
          feedback: "這樣非常危險！自行返回建築物可能遭遇餘震，也會讓老師更擔心。請立刻向指揮中心師長回報！",
          advice: "集合清點若發現同學未到齊，應留在安全區向師長回報，切勿自行返回危險區域搜尋。",
          log: "同學未到齊時意圖自行折返搜尋（已修正為向師長回報）。"
        }
      ]
    }
  };

  window.NANHE_DATA = {
    ASSEMBLY_POINT,
    COMMAND_CENTER,
    SCENARIOS,
    RANDOM_EVENTS
  };
})();
