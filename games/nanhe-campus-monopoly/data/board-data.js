/**
 * data/board-data.js
 * 《南和探險趣：校園大富翁》棋盤場地、五力徽章、五位南和旅行社角色與校園機會卡資料
 *
 * 編輯說明：
 * - 修改場地名稱、顏色或座標：直接編輯 NanheMonopolyData.SPACES
 * - 修改機會卡內容：直接編輯 NanheMonopolyData.CHANCE_CARDS
 * - 所有圖片皆為本機相對路徑，雙擊 index.html 即可直接離線執行
 */
(function (global) {
  'use strict';

  var Data = (global.NanheMonopolyData = global.NanheMonopolyData || {});

  Data.META = {
    title: '南和探險趣：校園大富翁',
    subtitle: '走進南和國小真實校園，收集五力徽章、體驗四季精彩活動！',
    boardImage: 'assets/board/nanhe-campus-plan.png',
    routeNote: '遊戲探索路線（依南和國小真實校舍平面圖配置，動線為桌遊順時針探索設計）',
    version: '1.0.0'
  };

  // 南和國小正式「五力」徽章設定（對應校本課程「蝶舞南和・五力共學」）
  Data.POWERS = {
    thinking: { id: 'thinking', name: '思考力', icon: '💡', color: '#2B6CB0', bg: '#EBF4FF' },
    health:   { id: 'health',   name: '健康力', icon: '🏃', color: '#2F855A', bg: '#E6F7EE' },
    character:{ id: 'character',name: '品德力', icon: '🌱', color: '#B7791F', bg: '#FEF5E4' },
    teamwork: { id: 'teamwork', name: '合作力', icon: '🤝', color: '#C05621', bg: '#FFF0E6' },
    aesthetic:{ id: 'aesthetic',name: '美感力', icon: '🎨', color: '#B83280', bg: '#FCEBF5' }
  };

  Data.POWER_LIST = [
    Data.POWERS.thinking,
    Data.POWERS.health,
    Data.POWERS.character,
    Data.POWERS.teamwork,
    Data.POWERS.aesthetic
  ];

  // 6 面立體感骰子 PNG（點數已核對，不使用 Unicode 骰子字元）
  Data.DICE_IMAGES = [
    'assets/dot-generated/dice-1.png',
    'assets/dot-generated/dice-2.png',
    'assets/dot-generated/dice-3.png',
    'assets/dot-generated/dice-4.png',
    'assets/dot-generated/dice-5.png',
    'assets/dot-generated/dice-6.png'
  ];

  // 6 名透明背景 Q 版立體公仔棋子（玩家可任選，同局不重複）
  Data.CHARACTERS = [
    {
      id: 'tongtong',
      name: '桐桐活力大使',
      shortName: '桐桐',
      title: '藍色蝴蝶衣・烏克麗麗小領隊',
      avatar: 'assets/dot-generated/pawn-tongtong.png',
      color: '#D64F7B',
      softBg: '#FDECF2'
    },
    {
      id: 'diedie',
      name: '蝶蝶生態探長',
      shortName: '蝶蝶',
      title: '蝴蝶與自然生態觀察家',
      avatar: 'assets/dot-generated/pawn-diedie.png',
      color: '#1F8A70',
      softBg: '#E6F7F2'
    },
    {
      id: 'caocao',
      name: '草草料理長',
      shortName: '草草',
      title: '和童農場仙草料理達人',
      avatar: 'assets/dot-generated/pawn-caocao.png',
      color: '#4E8B3B',
      softBg: '#EDF7E8'
    },
    {
      id: 'jiu',
      name: '啾博士',
      shortName: '啾博士',
      title: '科技平板數位探究夥伴',
      avatar: 'assets/dot-generated/pawn-jiu.png',
      color: '#2B6CB0',
      softBg: '#E8F2FC'
    },
    {
      id: 'ashi',
      name: '阿柿領航員',
      shortName: '阿柿',
      title: '運動服相機校園走讀嚮導',
      avatar: 'assets/dot-generated/pawn-ashi.png',
      color: '#D97228',
      softBg: '#FDF0E4'
    },
    {
      id: 'athlete',
      name: '活力跳繩女孩',
      shortName: '跳繩女孩',
      title: '南和操場健康活力之星',
      avatar: 'assets/dot-generated/pawn-athlete.png',
      color: '#7C3AED',
      softBg: '#F3E8FF'
    }
  ];

  // 14 格南和校園探索路線（x, y 為對應校舍平面圖之百分比位置）
  Data.SPACES = [
    {
      id: 'gate',
      index: 0,
      name: '校門口・圓環',
      shortName: '起點圓環',
      tag: '起點／終點',
      type: 'start',
      icon: '🏫',
      color: '#E05A47',
      x: 50.0,
      y: 83.5,
      coverPhoto: 'assets/photos/campus_main.webp',
      description: '從充滿朝氣的南和校門口與圓環出發！每次繞回起點皆可獲得「探險圈數獎勵 +20 分」。'
    },
    {
      id: 'eco_garden',
      index: 1,
      name: '蝴蝶生態園',
      shortName: '蝴蝶生態園',
      tag: '生態觀察',
      type: 'venue',
      icon: '🦋',
      color: '#2B9348',
      x: 5.8,
      y: 80.5,
      coverPhoto: 'assets/photos/butterfly_green.jpg',
      description: '校門口左側的蝴蝶生態園，種滿蜜源與食草植物，是觀察毛毛蟲與蝴蝶飛舞的秘密基地。'
    },
    {
      id: 'computer_lab',
      index: 2,
      name: '電腦教室',
      shortName: '電腦教室',
      tag: '資訊與VR',
      type: 'venue',
      icon: '💻',
      color: '#2B6CB0',
      x: 26.0,
      y: 64.5,
      coverPhoto: 'assets/photos/it_vr_class.jpg',
      description: '在這裡學習數位工具整理蝴蝶圖鑑，還能戴上 VR 頭盔體驗防災與科技探索課程！'
    },
    {
      id: 'language_room',
      index: 3,
      name: '語文與視聽教室',
      shortName: '語文教室',
      tag: '雙語・客語・書法',
      type: 'venue',
      icon: '🗣️',
      color: '#D97706',
      x: 26.8,
      y: 55.8,
      coverPhoto: 'assets/photos/hakka_soap_done.jpg',
      description: '客語手工皂、英語繪本分享與提筆寫書法，在多元語文世界裡感受文化的溫度。'
    },
    {
      id: 'art_room',
      index: 4,
      name: '美術教室',
      shortName: '美術教室',
      tag: '藝術深耕',
      type: 'venue',
      icon: '🎨',
      color: '#C026D3',
      x: 37.2,
      y: 55.8,
      coverPhoto: 'assets/photos/art_print_wall.jpg',
      description: '南和藝術深耕基地！從版畫滾墨、洗版到布展成牆，把靈感變成獨一無二的作品。'
    },
    {
      id: 'library',
      index: 5,
      name: '南和圖書室',
      shortName: '圖書室',
      tag: '閱讀幸福',
      type: 'venue',
      icon: '📚',
      color: '#0D9488',
      x: 45.2,
      y: 55.8,
      coverPhoto: 'assets/photos/lib_discuss.jpg',
      description: '圍坐在「閱讀幸福」牆下聽故事、玩立體道具與思辨討論，打開通往世界的窗口。'
    },
    {
      id: 'corridor',
      index: 6,
      name: '中廊探索站',
      shortName: '中廊機會站',
      tag: '機會卡＆護眼',
      type: 'chance_venue',
      icon: '🎴',
      color: '#F59E0B',
      x: 50.8,
      y: 63.2,
      coverPhoto: 'assets/photos/corridor_eyes.jpg',
      description: '連結教室與操場的南和中廊！下課望遠凝視護眼、欣賞藝文海報，還能抽一張校園機會卡！'
    },
    {
      id: 'lower_field',
      index: 7,
      name: '下操場',
      shortName: '下操場',
      tag: '活力健康',
      type: 'venue',
      icon: '🏀',
      color: '#0284C7',
      x: 50.0,
      y: 38.5,
      coverPhoto: 'assets/photos/sports_jumprope.jpg',
      description: '藍綠相間的下操場是晨間運動、跳繩練習與團隊遊戲的歡樂主場！'
    },
    {
      id: 'upper_field',
      index: 8,
      name: '上操場',
      shortName: '上操場',
      tag: '田徑衝刺',
      type: 'venue',
      icon: '🏃',
      color: '#DC2626',
      x: 50.0,
      y: 20.5,
      coverPhoto: 'assets/photos/track_sunny.webp',
      description: '晴空下的紅藍跑道！練習蹲踞式起跑、接力奔跑與立定跳遠，展現南和運動家精神。'
    },
    {
      id: 'pond',
      index: 9,
      name: '水生池與生態角',
      shortName: '水生池',
      tag: '機會卡＆自然',
      type: 'chance_venue',
      icon: '🌿',
      color: '#059669',
      x: 86.8,
      y: 22.5,
      coverPhoto: 'assets/photos/campus_hills.webp',
      description: '綠意盎然的水生池畔與遠山晴空，適合靜心觀察水生植物，也有機會遇見驚喜事件！'
    },
    {
      id: 'playground_club',
      index: 10,
      name: '遊戲器材與社團區',
      shortName: '社團遊戲區',
      tag: '多元社團',
      type: 'venue',
      icon: '🔍',
      color: '#7C3AED',
      x: 83.2,
      y: 41.5,
      coverPhoto: 'assets/photos/club_insect.jpg',
      description: '課間歡笑的遊戲器材區與週四多元社團基地，昆蟲觀察與同儕合作都在這裡發生。'
    },
    {
      id: 'hetong_farm',
      index: 11,
      name: '和童農場',
      shortName: '和童農場',
      tag: '食農教育',
      type: 'venue',
      icon: '🌻',
      color: '#65A30D',
      x: 94.2,
      y: 54.5,
      coverPhoto: 'assets/photos/farm_sunflower.webp',
      description: '從翻土、種下向日葵與青菜到澆水照護，雙手沾滿泥土的幸福食農課就在和童農場！'
    },
    {
      id: 'butterfly_house',
      index: 12,
      name: '蝴蝶館',
      shortName: '蝴蝶館',
      tag: '南和蝶蝶樂',
      type: 'venue',
      icon: '✨',
      color: '#16A34A',
      x: 94.2,
      y: 67.5,
      coverPhoto: 'assets/photos/butterfly_leaf.jpg',
      description: '南和校訂課程「南和蝶蝶樂」的核心場館！用葉片拓印、紀錄本與導覽認識蝴蝶一生。'
    },
    {
      id: 'activity_center',
      index: 13,
      name: '活動中心',
      shortName: '活動中心',
      tag: '小廚師・展演',
      type: 'venue',
      icon: '🎭',
      color: '#E11D48',
      x: 68.5,
      y: 56.5,
      coverPhoto: 'assets/photos/hall_stage.jpg',
      description: '南和最熱鬧的大舞台！健康小廚師料理賽、廣達游於藝展覽與藝術季客家舞蹈都在此登場。'
    }
  ];

  // 10 張校園機會卡（不重複優先抽出）
  Data.CHANCE_CARDS = [
    {
      id: 'ch_butterfly_wind',
      title: '蝶翼順風車',
      badgeText: '前進 2 格',
      photo: 'assets/photos/butterfly_green.jpg',
      description: '一隻青斑蝶在前方優雅領路，帶你穿過花叢捷徑！前進 2 格並獲得美感力與加分。',
      effect: { move: 2, score: 15, power: 'aesthetic' }
    },
    {
      id: 'ch_eye_rest',
      title: '下課望遠凝視 10 分鐘',
      badgeText: '健康力 +1',
      photo: 'assets/photos/corridor_eyes.jpg',
      description: '跟著老師走到走廊望向遠方翠綠山景，眼睛瞬間亮晶晶！獲得健康力徽章與 +25 分。',
      effect: { move: 0, score: 25, power: 'health' }
    },
    {
      id: 'ch_farm_harvest',
      title: '和童農場大豐收！',
      badgeText: '全員同樂',
      photo: 'assets/photos/extra-20261212/campus-farm-plants.jpg',
      description: '大家一起照顧的蔬菜長得又大又脆！你自己獲得 +25 分與合作力，其他夥伴也同享 +10 分！',
      effect: { move: 0, score: 25, allOthersScore: 10, power: 'teamwork' }
    },
    {
      id: 'ch_extra_roll',
      title: '活力接力神隊友',
      badgeText: '再擲一次骰子',
      photo: 'assets/photos/track_sunny.webp',
      description: '你在操場熱情幫同學加油，獲得滿滿元氣！獲得 +15 分，還能立刻再擲一次骰子！',
      effect: { move: 0, score: 15, extraTurn: true, power: 'health' }
    },
    {
      id: 'ch_clean_hands',
      title: '洗手五步驟小達人',
      badgeText: '品德力 +1',
      photo: 'assets/photos/health_wash.jpg',
      description: '濕、搓、沖、捧、擦！確實做好手部清潔並提醒同學節約用水，獲得品德力與 +25 分。',
      effect: { move: 0, score: 25, power: 'character' }
    },
    {
      id: 'ch_story_spark',
      title: '圖書館的靈感紙條',
      badgeText: '思考力 +1',
      photo: 'assets/photos/lib_props.jpg',
      description: '你在書架角落發現一張讀書心得小卡，寫下自己的提問後獲得思考力徽章與 +25 分！',
      effect: { move: 0, score: 25, power: 'thinking' }
    },
    {
      id: 'ch_art_postcard',
      title: '藝術季限量明信片',
      badgeText: '美感力 +1',
      photo: 'assets/photos/art_exhibit.jpg',
      description: '廣達游於藝小小導覽員送你一張展覽紀念卡！獲得美感力徽章與 +30 分。',
      effect: { move: 0, score: 30, power: 'aesthetic' }
    },
    {
      id: 'ch_banyan_breeze',
      title: '校庭老樹下的微風',
      badgeText: '前進 1 格',
      photo: 'assets/photos/campus_banyan.webp',
      description: '在老樹濃蔭下深呼吸休息片刻，心情舒暢！前進 1 格並獲得品德力與 +20 分。',
      effect: { move: 1, score: 20, power: 'character' }
    },
    {
      id: 'ch_hakka_greeting',
      title: '客語問候暖心時刻',
      badgeText: '合作力 +1',
      photo: 'assets/photos/hakka_soap_done.jpg',
      description: '向校園裡的志工與老師微笑說聲「恁仔細（謝謝）」，獲得合作力徽章與 +25 分！',
      effect: { move: 0, score: 25, power: 'teamwork' }
    },
    {
      id: 'ch_vr_discovery',
      title: '數位探險加速卡',
      badgeText: '前進 2 格',
      photo: 'assets/photos/it_vr_safety.jpg',
      description: '你用平板快速完成校園觀察紀錄，獲得科技助力！前進 2 格並獲得思考力與 +20 分。',
      effect: { move: 2, score: 20, power: 'thinking' }
    },
    {
      id: 'ch_sunflower_bloom',
      title: '和童農場向日葵綻放！',
      badgeText: '美感力 +1',
      photo: 'assets/photos/farm_sunflower.webp',
      description: '三年級細心照料的向日葵迎著太陽綻放笑臉！獲得美感力徽章與 +25 分。',
      effect: { move: 0, score: 25, power: 'aesthetic' }
    },
    {
      id: 'ch_jumprope_combo',
      title: '課間跳繩連跳王',
      badgeText: '再擲一次骰子',
      photo: 'assets/photos/sports_jumprope.jpg',
      description: '你在下操場和夥伴默契甩繩連跳成功，元氣大爆發！獲得 +20 分並再擲一次骰子！',
      effect: { move: 0, score: 20, extraTurn: true, power: 'health' }
    },
    {
      id: 'ch_chef_share',
      title: '健康小廚師美味分享',
      badgeText: '全員同樂',
      photo: 'assets/photos/chef_dishes.jpg',
      description: '活動中心剛出爐的健康蔬果料理香氣四溢！你獲得 +25 分與健康力，其他旅伴也各得 +10 分！',
      effect: { move: 0, score: 25, allOthersScore: 10, power: 'health' }
    },
    {
      id: 'ch_print_master',
      title: '版畫展牆最佳人氣獎',
      badgeText: '美感力 +1',
      photo: 'assets/photos/art_print_wall.jpg',
      description: '你的彩色向日葵版畫被選上教室展牆 C 位！獲得美感力徽章與 +30 分。',
      effect: { move: 0, score: 30, power: 'aesthetic' }
    },
    {
      id: 'ch_butterfly_emerge',
      title: '見證蝴蝶破蛹羽化！',
      badgeText: '前進 1 格',
      photo: 'assets/photos/butterfly_larva.jpg',
      description: '你在蝴蝶館遇見生命最動人的一刻！靜靜祝福牠展翅飛翔，前進 1 格並獲得品德力與 +25 分。',
      effect: { move: 1, score: 25, power: 'character' }
    },
    {
      id: 'ch_library_helper',
      title: '圖書室小小志工感謝卡',
      badgeText: '思考力 +1',
      photo: 'assets/photos/lib_discuss.jpg',
      description: '你幫忙把繪本整齊歸位並推薦好書給學弟妹，獲得思考力徽章與 +25 分！',
      effect: { move: 0, score: 25, power: 'thinking' }
    }
  ];

  // 五力專屬結局資料（依每位玩家實際收集的五力組合動態判定）
  Data.ENDINGS = {
    all_rounder: {
      id: 'all_rounder',
      title: '🌟 南和五力大滿貫・全能領航員',
      tagline: '五力均衡・全校最閃亮的探險典範',
      story: '你在南和校園裡動腦思考、熱情奔跑、溫柔助人、分工合作又懂得欣賞美，集滿多元五力徽章！大家一致推選你擔任下一屆南和校園探險總領隊！',
      accent: '#D97706',
      bg: '#FFFBEB'
    },
    combos: {
      'thinking+aesthetic': {
        title: '🎨💡 校園策展小專家',
        tagline: '思考力 × 美感力 雙重閃耀',
        story: '你不只點子豐富、邏輯清楚，還很會把靈感化成漂亮展牆與立體故事，下一次廣達游於藝特展就等你來當策展主筆！',
        accent: '#9333EA',
        bg: '#FAF5FF'
      },
      'health+teamwork': {
        title: '🏃🤝 操場熱血神隊友',
        tagline: '健康力 × 合作力 雙重閃耀',
        story: '無論是紅藍跑道起跑、跳繩還是團體接力，有你在就能瞬間點燃全場士氣，是南和最可靠的陽光活力隊長！',
        accent: '#059669',
        bg: '#ECFDF5'
      },
      'character+teamwork': {
        title: '🌱🤝 暖心校園守護者',
        tagline: '品德力 × 合作力 雙重閃耀',
        story: '你總是記得禮讓、分享與愛護動植物，讓和童農場、蝴蝶館和每間教室都充滿溫暖的笑聲，是大家最喜歡的貼心夥伴！',
        accent: '#B45309',
        bg: '#FFFBEB'
      },
      'thinking+health': {
        title: '💡🏃 科技與健康生活家',
        tagline: '思考力 × 健康力 雙重閃耀',
        story: '你懂得善用電腦與 VR 探索世界，也記得下課望遠護眼與均衡飲食，是自律又聰明的南和未來小達人！',
        accent: '#0284C7',
        bg: '#F0F9FF'
      },
      'character+aesthetic': {
        title: '🎨🌱 蝴蝶生態美學詩人',
        tagline: '美感力 × 品德力 雙重閃耀',
        story: '你用最溫柔的目光觀察蝴蝶、花草與山景，把愛護自然的心意化作一幅幅動人的畫作與文字！',
        accent: '#BE185D',
        bg: '#FDF2F8'
      },
      'thinking+character': {
        title: '💡🌱 生態探究小智者',
        tagline: '思考力 × 品德力 雙重閃耀',
        story: '你對自然與書本充滿好奇，更懂得尊重每一個小小生命，總能提出讓老師和同學眼睛一亮的溫暖好點子！',
        accent: '#15803D',
        bg: '#F0FDF4'
      },
      'thinking+teamwork': {
        title: '💡🤝 共學思辨小軍師',
        tagline: '思考力 × 合作力 雙重閃耀',
        story: '你喜歡和同學圍坐討論繪本、一起查資料解謎，總能把大家的想法串成最棒的團隊解答！',
        accent: '#1D4ED8',
        bg: '#EFF6FF'
      },
      'health+character': {
        title: '🏃🌱 食農健康小尖兵',
        tagline: '健康力 × 品德力 雙重閃耀',
        story: '從和童農場細心照料菜苗，到運動場上遵守規則、愛惜器材，你用行動展現最棒的南和健康品格！',
        accent: '#16A34A',
        bg: '#F0FDF4'
      },
      'health+aesthetic': {
        title: '🏃🎨 舞台活力藝術星',
        tagline: '健康力 × 美感力 雙重閃耀',
        story: '你在操場活力滿滿，走上活動中心藝術季舞台更能自信舞動、展現風采，是全校注目的動感之星！',
        accent: '#E11D48',
        bg: '#FFF1F2'
      },
      'teamwork+aesthetic': {
        title: '🤝🎨 藝文共創好夥伴',
        tagline: '合作力 × 美感力 雙重閃耀',
        story: '無論是版畫佈展、客語手作還是藝術季展演，你都樂於和大家一起把美好的創作分享給整個校園！',
        accent: '#C026D3',
        bg: '#FDF4FF'
      }
    },
    singles: {
      thinking: {
        title: '💡 南和閱讀與數位思辨家',
        tagline: '思考力最突出',
        story: '你在圖書室與電腦教室大放異彩！敏銳的觀察力與查證精神，讓你成為南和最厲害的知識小偵探！',
        accent: '#2B6CB0',
        bg: '#EBF4FF'
      },
      health: {
        title: '🏃 南和陽光活力之星',
        tagline: '健康力最突出',
        story: '上下操場的跑道、健康小廚師與走廊護眼行動都難不倒你！滿滿元氣感染了身邊每一位夥伴！',
        accent: '#2F855A',
        bg: '#E6F7EE'
      },
      character: {
        title: '🌱 南和友善生態小天使',
        tagline: '品德力最突出',
        story: '你溫柔對待校園裡的蝴蝶、小苗與同學，每一個貼心的舉動都讓南和變得更溫暖美好！',
        accent: '#B7791F',
        bg: '#FEF5E4'
      },
      teamwork: {
        title: '🤝 南和人氣合作好夥伴',
        tagline: '合作力最突出',
        story: '無論備料料理、整地種菜還是分組遊戲，有你一起分工合作，大家總是特別安心又開心！',
        accent: '#C05621',
        bg: '#FFF0E6'
      },
      aesthetic: {
        title: '🎨 南和藝術深耕小創作者',
        tagline: '美感力最突出',
        story: '版畫、客家舞蹈、立體故事與策展牆都展現了你獨特的眼光，你把南和的每一處角落都變得如畫般精彩！',
        accent: '#B83280',
        bg: '#FCEBF5'
      }
    },
    starter: {
      title: '🦋 南和好奇探險新星',
      tagline: '快樂啟程・未來無限可能',
      story: '你已經踏出認識南和校園的精彩第一步！再多走訪幾個場地，就能解鎖更多不同的五力專屬結局喔！',
      accent: '#0D9488',
      bg: '#F0FDFA'
    }
  };
})(window);
