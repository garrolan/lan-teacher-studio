/**
 * data/campus-data.js
 * 南和閱讀旅行社：校園故事委託所 — 10 大場景、五位正式領航角色與圖片路徑設定
 *
 * 五位正式角色各負責兩個場景（共 10 個場景）：
 * - 桐桐活力大使：南和圖書室、活動中心舞臺
 * - 蝶蝶生態探長：蝴蝶館、蝴蝶生態園與水生池
 * - 草草料理長：和童農場、校園廚房窗口
 * - 啾博士：中廊公布欄、電腦教室
 * - 阿柿領航員：客庄故事站・東安古橋、客庄故事站・關西老街（皆為遊戲節點，非校舍）
 */
(function (global) {
  'use strict';

  var Agency = (global.NanheAgency = global.NanheAgency || {});

  Agency.META = {
    title: '南和閱讀旅行社：校園故事委託所',
    subtitle: '與五位領航夥伴走訪十處故事場景，完成專屬閱讀手帳',
    version: '2.0.0',
    storageKey: 'nanhe_reading_agency_v1',
    assets: {
      cover: 'assets/cover.webp',
      campusMap: 'assets/campus-map.jpg',
      library: 'assets/library.webp',
      stage: 'assets/stage.jpg',
      butterfly: 'assets/butterfly.webp',
      pond: 'assets/pond.jpg',
      farm: 'assets/farm.webp',
      kitchen: 'assets/kitchen.jpg',
      hall: 'assets/hall.webp',
      computer: 'assets/computer.jpg',
      hakka: 'assets/hakka.webp',
      oldstreet: 'assets/oldstreet.jpg'
    }
  };

  Agency.AGENCY_VOICE = {
    teamName: '南和閱讀旅行社・五位領航夥伴',
    teamRole: '桐桐・蝶蝶・草草・啾博士・阿柿 聯合主持',
    introGreeting:
      '歡迎來到南和閱讀旅行社！填上你的旅人名字，帶上空白閱讀手帳，一起進入校園地圖，展開十處故事場景的現場調查吧。',
    mapGreeting:
      '{player}，歡迎來到南和校園地圖！點選地圖上任何一座地標木牌，就能立刻前往現場與領航夥伴會合。',
    allDoneGreeting:
      '恭喜 {player}！十頁「南和故事展」閱讀手帳全部蓋章完成！五位夥伴一起為你的細心閱讀與調查喝采！',
    collectiveSignoff: '南和閱讀旅行社全體夥伴：桐桐・蝶蝶・草草・啾博士・阿柿 共同祝賀'
  };

  Agency.GUIDES = {
    tongtong: {
      id: 'tongtong',
      name: '桐桐活力大使',
      shortName: '桐桐',
      role: '故事朗讀與閱讀策展夥伴',
      portrait: 'assets/guides/tongtong.webp',
      color: '#C96A88',
      softBg: '#FBEFF3',
      hintButtonLabel: '桐桐的提示',
      hintHeader: '桐桐活力大使的閱讀提示：',
      stampSignature: '桐桐活力大使',
      stampSealText: '桐桐\n認證'
    },
    diedie: {
      id: 'diedie',
      name: '蝶蝶生態探長',
      shortName: '蝶蝶',
      role: '校園生態與觀察紀錄夥伴',
      portrait: 'assets/guides/diedie.webp',
      color: '#2B7D6E',
      softBg: '#E6F4F1',
      hintButtonLabel: '蝶蝶的提示',
      hintHeader: '蝶蝶生態探長的觀察提示：',
      stampSignature: '蝶蝶生態探長',
      stampSealText: '蝶蝶\n認證'
    },
    caocao: {
      id: 'caocao',
      name: '草草料理長',
      shortName: '草草',
      role: '農場食育與安心料理夥伴',
      portrait: 'assets/guides/caocao.webp',
      color: '#3F6F4E',
      softBg: '#E9F2EC',
      hintButtonLabel: '草草的提示',
      hintHeader: '草草料理長的比對提示：',
      stampSignature: '草草料理長',
      stampSealText: '草草\n認證'
    },
    jiu: {
      id: 'jiu',
      name: '啾博士',
      shortName: '啾博士',
      role: '資訊核對與數位素養夥伴',
      portrait: 'assets/guides/jiu.webp',
      color: '#2C6BA0',
      softBg: '#E8F1FA',
      hintButtonLabel: '啾博士的提示',
      hintHeader: '啾博士的查證提示：',
      stampSignature: '啾博士',
      stampSealText: '啾博士\n認證'
    },
    ashi: {
      id: 'ashi',
      name: '阿柿領航員',
      shortName: '阿柿',
      role: '關西客庄走讀與導覽夥伴',
      portrait: 'assets/guides/ashi.webp',
      color: '#CC7032',
      softBg: '#FBECE1',
      hintButtonLabel: '阿柿的提示',
      hintHeader: '阿柿領航員的走讀提示：',
      stampSignature: '阿柿領航員',
      stampSealText: '阿柿\n認證'
    }
  };

  Agency.GUIDE_LIST = [
    Agency.GUIDES.tongtong,
    Agency.GUIDES.diedie,
    Agency.GUIDES.caocao,
    Agency.GUIDES.jiu,
    Agency.GUIDES.ashi
  ];

  /**
   * 十個故事委託站點（mapX / mapY 為百分比座標 0~100，精準定位於校園地圖插畫上）
   */
  Agency.STATIONS = [
    {
      id: 'library',
      guideId: 'tongtong',
      numeral: '01',
      name: '南和圖書室',
      questTitle: '消失的結局',
      locationTag: '主校舍 2F 西側',
      isCampusBuilding: true,
      journalPageTitle: '第 1 頁：故事結局推論卡',
      mapX: 34,
      mapY: 42,
      dialogues: [
        '嗨，{player}！我是桐桐活力大使，終於等到你來圖書室幫忙了！',
        '下週故事展我要上臺朗讀〈雨季前的銅鈴〉，可是最後一頁手稿不知去向。',
        '我們先一起調查書桌和還書箱上的紙本線索，再一步一步找出最合理的結局吧！'
      ],
      completeLine: '太棒了，{player}！有了你的伏筆證句與推論理由，我上臺朗讀一定超精彩！這枚紅印章送給你。'
    },
    {
      id: 'stage',
      guideId: 'tongtong',
      numeral: '02',
      name: '活動中心舞臺',
      questTitle: '故事展朗讀彩排',
      locationTag: '主校舍 2F 東側',
      isCampusBuilding: true,
      journalPageTitle: '第 2 頁：朗讀彩排筆記卡',
      mapX: 60,
      mapY: 40,
      dialogues: [
        '{player}，歡迎來到活動中心舞臺！聽說這裡就是故事展正式開場的地方。',
        '等一下要進行朗讀彩排，但舞臺流程和聲音表情秘笈都散落在講臺與座位區。',
        '先調查現場的彩排資料，再幫我排好登臺順序、寫一句你的開場白吧！'
      ],
      completeLine: '掌聲鼓勵！{player} 的開場白和彩排筆記超有自信，故事展一定大成功！'
    },
    {
      id: 'butterfly',
      guideId: 'diedie',
      numeral: '03',
      name: '蝴蝶館',
      questTitle: '翩翩觀察誌',
      locationTag: '東側校園（東南）',
      isCampusBuilding: true,
      journalPageTitle: '第 3 頁：蝴蝶解說小卡與心智圖',
      mapX: 84,
      mapY: 64,
      dialogues: [
        '歡迎來到蝴蝶館，{player}！我是蝶蝶生態探長。',
        '有同學把「幼蟲食草」和「成蟲蜜源」混在一起了，我們得幫解說牌校正清楚。',
        '請先點選館內的木牌圖鑑與觀察筆記，對照讀完後我們就一題一題整理！'
      ],
      completeLine: '觀察力一級棒，{player}！這張蝴蝶心智圖與解說小卡讓大家更懂得守護蝴蝶的家。'
    },
    {
      id: 'pond',
      guideId: 'diedie',
      numeral: '04',
      name: '生態園與水生池',
      questTitle: '羽化前的小祕密',
      locationTag: '東側北端・水生池區',
      isCampusBuilding: true,
      journalPageTitle: '第 4 頁：生態池觀察紀錄頁',
      mapX: 84,
      mapY: 26,
      dialogues: [
        '噓——{player}，輕輕走過來！水生池邊的葉背上藏著蝴蝶成長的小祕密喔。',
        '木棧道旁有觀察木牌、變態圖卡和值日紀錄本，先調查看看牠們怎麼從卵長大成蝴蝶吧！'
      ],
      completeLine: '很棒的田野筆記，{player}！你把蝴蝶的一生與友善棲地守則都記牢了！'
    },
    {
      id: 'farm',
      guideId: 'caocao',
      numeral: '05',
      name: '和童農場',
      questTitle: '健康小廚師',
      locationTag: '東側校園（中段）',
      isCampusBuilding: true,
      journalPageTitle: '第 5 頁：無火健康食譜卡',
      mapX: 84,
      mapY: 46,
      dialogues: [
        '哈囉 {player}，我是草草料理長！今天在和童農場要做一道不用開火的夏日冷食。',
        '不過田裡的作物不是每樣都成熟了喔！先調查食譜卡、收成成熟度表和洗手台木牌，再一起挑食材吧！'
      ],
      completeLine: '香甜又安心！{player} 挑對了熟成蔬果，也排好了無火步驟，料理長給你蓋個大紅章！'
    },
    {
      id: 'kitchen',
      guideId: 'caocao',
      numeral: '06',
      name: '校園廚房窗口',
      questTitle: '惜食營養午餐單',
      locationTag: '東側北段・廚房',
      isCampusBuilding: true,
      journalPageTitle: '第 6 頁：惜食均衡餐盤卡',
      mapX: 74,
      mapY: 32,
      dialogues: [
        '{player}，聞到飯菜香了嗎？歡迎來到校園廚房窗口！',
        '今天要幫故事展設計一張「惜食均衡餐盤卡」。先點開窗口的菜單牌、營養小卡和惜食公約，看看怎麼吃最健康又不浪費！'
      ],
      completeLine: '太貼心了，{player}！懂得均衡飲食又珍惜食物的小廚師最棒了！'
    },
    {
      id: 'hall',
      guideId: 'jiu',
      numeral: '07',
      name: '中廊公布欄',
      questTitle: '故事展公告拼圖',
      locationTag: '主校舍 1F 中廊',
      isCampusBuilding: true,
      journalPageTitle: '第 7 頁：故事展活動資訊卡',
      mapX: 48,
      mapY: 56,
      dialogues: [
        '你好，{player}！我是啾博士。中廊公布欄現在出現了「資訊打架」的危機！',
        '這裡同時有上個月的舊海報、手寫便條，還有模擬電子公告螢幕。先調查全部文件，留意版本號和更新時間吧！'
      ],
      completeLine: '查證精準無誤，{player}！能分辨版本與時間戳，就是最厲害的資訊小偵探！'
    },
    {
      id: 'computer',
      guideId: 'jiu',
      numeral: '08',
      name: '電腦教室',
      questTitle: '真假消息實驗室',
      locationTag: '主校舍 1F 西側',
      isCampusBuilding: true,
      journalPageTitle: '第 8 頁：數位查證實驗單',
      mapX: 28,
      mapY: 56,
      dialogues: [
        '歡迎進入電腦教室，{player}！啾博士剛攔截到一則在網路上瘋傳的校園誇張傳聞。',
        '別急著相信，先點開螢幕上的貼文、校網公告和查證海報，用證據拆穿假消息吧！'
      ],
      completeLine: '實驗大成功，{player}！你的查證口號既清楚又有力，啾博士蓋章認證！'
    },
    {
      id: 'hakka',
      guideId: 'ashi',
      numeral: '09',
      name: '客庄故事站・古橋',
      questTitle: '關西水路與古橋導覽',
      locationTag: '遊戲節點・校外延伸',
      isCampusBuilding: false,
      journalPageTitle: '第 9 頁：東安古橋導覽頁',
      mapX: 16,
      mapY: 78,
      dialogues: [
        '歡迎來到校外遊戲節點「客庄故事站」，{player}！我是阿柿領航員。',
        '這裡收藏了關於關西東安古橋與客庄水路的四種媒介資料——訪談、老照圖說、路線圖與模擬網頁。',
        '先調查這些資料，再選出兩個支持證據，寫一句屬於你的古橋導覽語吧！'
      ],
      completeLine: '寫得真有畫面感，{player}！你的導覽一定會讓來賓愛上關西水路與石拱橋。'
    },
    {
      id: 'oldstreet',
      guideId: 'ashi',
      numeral: '10',
      name: '客庄故事站・老街',
      questTitle: '紅磚老街尋味記',
      locationTag: '遊戲節點・校外延伸',
      isCampusBuilding: false,
      journalPageTitle: '第 10 頁：關西老街明信片',
      mapX: 30,
      mapY: 85,
      dialogues: [
        '{player}，順著河岸走進紅磚騎樓，就是最後一站「關西老街」了！',
        '桌上放著餅舖訪談、騎樓建築觀察卡與散步手冊。調查完後，一起完成一張老街故事明信片吧！'
      ],
      completeLine: '真溫暖的推薦句，{player}！阿柿領航員替你蓋上這趟客庄旅程的最後一枚印章！'
    }
  ];

  Agency.getGuideForStation = function (stationId) {
    var st = Agency.STATIONS.find(function (s) {
      return s.id === stationId;
    });
    return st && Agency.GUIDES[st.guideId] ? Agency.GUIDES[st.guideId] : Agency.GUIDES.ashi;
  };
})(window);
