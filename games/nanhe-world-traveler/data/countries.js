/**
 * data/countries.js
 * 《從南和出發——世界旅行家》
 * 獨立國家資料結構：支援六國初版（臺灣、日本、英國、埃及、澳洲、菲律賓）與未來擴充。
 * 知識內容參照公開地理與國際教育資料查證，兼顧傳統與當代生活，避免單一刻板印象。
 */
(function () {
  const CULTURE_DOMAINS = [
    { id: "geography", icon: "🗺️", label: "地理與自然景觀" },
    { id: "architecture", icon: "🏛️", label: "建築及文化遺產" },
    { id: "food", icon: "🍜", label: "飲食及特色食材" },
    { id: "transport", icon: "🚆", label: "交通工具與生活" },
    { id: "festival", icon: "🎉", label: "節慶與民俗活動" },
    { id: "clothing", icon: "👘", label: "傳統及現代服飾" },
    { id: "language", icon: "💬", label: "語言、問候與文字" },
    { id: "currency", icon: "💱", label: "貨幣與日常交易" },
    { id: "ecology", icon: "🌿", label: "動植物與生態環境" },
    { id: "modern", icon: "🚀", label: "當代科技與藝術" }
  ];

  const COUNTRIES = [
    {
      id: "taiwan",
      name: "臺灣",
      enName: "Taiwan",
      flag: "🇹🇼",
      continent: "亞洲（東亞）",
      capital: "臺北市",
      lat: 24.80889,
      lon: 121.12061,
      pinColor: 0x16a34a,
      sceneStatus: "home", // 南和國小起點 + 臺灣文化探索站
      statusLabel: "🏠 旅行起點・南和基地",
      timezone: "UTC+8（與南和同步）",
      language: "華語、臺灣台語、臺灣客語、原住民族語",
      speechLang: "zh-TW",
      currency: { code: "TWD", symbol: "NT$", name: "新臺幣" },
      summary: "我們的家鄉！從新竹關西南和國小出發，臺灣是一座兼具高山、海洋、多元族群與高科技產業的寶島。",
      greetings: [
        { native: "你好！歡迎來到南和！", phonetic: "Nǐ hǎo! (華語)", meaning: "你好！", speech: "你好，歡迎來到南和" },
        { native: "恁早！(海陸客語)", phonetic: "海陸腔・請跟老師練習", meaning: "早安！", speech: null },
        { native: "謝謝！", phonetic: "Xièxie", meaning: "謝謝你", speech: "謝謝" },
        { native: "多謝！", phonetic: "海陸客語", meaning: "非常感謝", speech: null }
      ],
      souvenir: {
        id: "suv_taiwan",
        name: "南和蝴蝶與高鐵紀念徽章",
        icon: "🦋",
        desc: "象徵從新竹關西南和出發，帶著家鄉的生態與溫暖走向世界。",
        color: 0x22c55e
      },
      stamp: {
        id: "stamp_taiwan",
        title: "TAIWAN・南和啟航章",
        motto: "從家鄉出發，擁抱世界",
        color: "#16a34a"
      },
      theme: { sky: 0xbfe7ff, ground: 0x99d98c, accent: "#16a34a" },
      facts: {
        geography: "臺灣四面環海，中央山脈貫穿南北，玉山海拔 3,952 公尺是臺灣最高峰；關西鎮則位於新竹縣丘陵地帶。",
        architecture: "從傳統客家三合院、關西東安古橋，到現代綠建築與臺北 101，展現歷史與工程智慧。",
        food: "稻米、地瓜、關西仙草、客家粄食與豐富熱帶水果都是特色，夜市與校園營養午餐都反映多元飲食。",
        transport: "臺灣高鐵串聯西部走廊，都會區有捷運與公共自行車（YouBike），鄉鎮則有客運與台鐵支線。",
        festival: "農曆春節、元宵燈會、端午龍舟、中秋團圓，以及客家義民祭與原住民族歲時祭儀。",
        clothing: "日常生活中穿著現代便服與校服，重要慶典時能看見藍染客家衫與各原住民族精緻織布服飾。",
        language: "臺灣是多元語言社會，除了華語，也積極傳承客語、台語、馬祖語與 16 族原住民族語。",
        currency: "使用新臺幣（TWD / NT$），日常購物除現金外也廣泛使用悠遊卡與行動支付。",
        ecology: "臺灣擁有極高生物多樣性，包括臺灣黑熊、藍腹鷴、櫻花鉤吻鮭與南和校園常見的多種蝴蝶。",
        modern: "臺灣在半導體晶片製造、自行車研發、醫療科技與動畫文創領域都深受國際矚目。"
      },
      spots: [] // 臺灣直接整合在南和基地的「臺灣文化探索站」
    },
    {
      id: "japan",
      name: "日本",
      enName: "Japan",
      flag: "🇯🇵",
      continent: "亞洲（東亞）",
      capital: "東京都",
      lat: 35.68,
      lon: 139.69,
      pinColor: 0xef4444,
      sceneStatus: "playable",
      statusLabel: "✅ 可探索 3D 場景",
      timezone: "UTC+9（比臺灣快 1 小時）",
      language: "日語（日本語）",
      speechLang: "ja-JP",
      currency: { code: "JPY", symbol: "¥", name: "日圓" },
      summary: "由北海道、本州、四國、九州等島嶼組成。除了富士山與櫻花，日本更以準時的鐵道網、便利商店文化、多元地方工藝與日常防災教育聞名。",
      greetings: [
        { native: "こんにちは", phonetic: "Konnichiwa", meaning: "你好（白天問候）", speech: "こんにちは" },
        { native: "ありがとうございます", phonetic: "Arigatō gozaimasu", meaning: "非常謝謝您", speech: "ありがとうございます" },
        { native: "おはようございます", phonetic: "Ohayō gozaimasu", meaning: "早安", speech: "おはようございます" }
      ],
      souvenir: {
        id: "suv_japan",
        name: "新幹線微縮列車模型",
        icon: "🚅",
        desc: "代表日本精密準時的鐵道科技與日常通勤文化。",
        color: 0x3b82f6
      },
      stamp: {
        id: "stamp_japan",
        title: "JAPAN・櫻花鐵道章",
        motto: "從鐵道到夏祭的風景",
        color: "#e11d48"
      },
      theme: { sky: 0xdbeafe, ground: 0xe2e8f0, accent: "#e11d48" },
      facts: {
        geography: "日本位於環太平洋火山帶，多山與溫泉，四季分明；最高峰富士山海拔 3,776 公尺。",
        architecture: "既有千年木造神社與鳥居、傳統町家，也有重視抗震結構的現代摩天大樓與車站共構建築。",
        food: "日常飲食包含米飯、味噌湯、便當、拉麵、飯糰與烏龍麵；講究當季食材與均衡營養。",
        transport: "新幹線高速鐵路與都會電車極為發達，許多乘客使用 Suica 或 ICOCA 等交通感應卡。",
        festival: "春季賞櫻（花見）、夏季煙火與盆舞祭典、七夕許願竹枝，以及冬季雪祭。",
        clothing: "平日以現代服裝為主，夏季祭典或重要典禮有人會穿著輕便浴衣（Yukata）或和服（Kimono）。",
        language: "使用平假名、片假名與漢字三種文字系統，日常對話非常重視禮貌與敬語。",
        currency: "使用日圓（JPY / ¥），自動販賣機、便利商店與交通卡支付十分普及。",
        ecology: "擁有雪猴、丹頂鶴、櫻花與楓樹等自然景觀，同時重視垃圾分類與資源回收。",
        modern: "日本在機器人工程、軌道交通、動漫遊戲、設計美學與防災科技居世界前列。"
      },
      spots: [
        {
          id: "jp_station",
          x: -14, z: -6,
          name: "新幹線車站",
          icon: "🚅",
          npcTitle: "站務員",
          npcColor: 0x1d4ed8,
          domain: "transport",
          greetingIdx: 0,
          intro: "歡迎來到日本鐵道車站！新幹線以安全與準時聞名，一般電車常可刷交通卡。搭新幹線前，記得先確認車票和適用路線。",
          taskId: "jp_transport"
        },
        {
          id: "jp_konbini",
          x: 13, z: -5,
          name: "24小時便利商店",
          icon: "🏪",
          npcTitle: "便利商店店員",
          npcColor: 0x10b981,
          domain: "food",
          greetingIdx: 1,
          intro: "歡迎光臨！日本的便利商店不只賣御飯糰、便當和關東煮，還可以繳費、寄包裹，是日常生活的重要幫手。",
          taskId: "jp_food"
        },
        {
          id: "jp_matsuri",
          x: 0, z: -15,
          name: "夏祭燈籠與鳥居廣場",
          icon: "🏮",
          npcTitle: "在地小學生夥伴",
          npcColor: 0xf43f5e,
          domain: "festival",
          greetingIdx: 2,
          intro: "你看！我們在廣場掛起祈福燈籠與七夕許願紙條，祭典時大家會一起聽太鼓、跳盆舞呢！",
          taskId: "jp_festival"
        },
        {
          id: "jp_yen",
          x: 11, z: 9,
          name: "日圓與語言交流亭",
          icon: "💴",
          npcTitle: "文化導覽員",
          npcColor: 0x8b5cf6,
          domain: "language",
          greetingIdx: 0,
          intro: "來聽聽看日語的親切問候，順便認識日圓硬幣和日本文字的小秘密吧！",
          taskId: "jp_language"
        }
      ]
    },
    {
      id: "uk",
      name: "英國",
      enName: "United Kingdom",
      flag: "🇬🇧",
      continent: "歐洲（西北部）",
      capital: "倫敦（London）",
      lat: 51.51,
      lon: -0.13,
      pinColor: 0x2563eb,
      sceneStatus: "playable",
      statusLabel: "✅ 可探索 3D 場景",
      timezone: "UTC+0 / 夏令 UTC+1（比臺灣慢 7～8 小時）",
      language: "英語、威爾斯語等",
      speechLang: "en-GB",
      currency: { code: "GBP", symbol: "£", name: "英鎊" },
      summary: "全稱大不列顛暨北愛爾蘭聯合王國，由英格蘭、蘇格蘭、威爾斯與北愛爾蘭組成。融合古老建築、世界最古老地鐵、免費公立博物館與多元國際文化。",
      greetings: [
        { native: "Hello! Lovely to meet you!", phonetic: "He-lo! Luv-lee tu meet yoo", meaning: "你好！很高興認識你！", speech: "Hello! Lovely to meet you!" },
        { native: "Thank you very much!", phonetic: "Thank yoo · Cheers 也能表示感謝", meaning: "非常感謝！", speech: "Thank you very much!" },
        { native: "Mind the gap!", phonetic: "Mind the gap", meaning: "請小心月台間隙！（倫敦地鐵名言）", speech: "Mind the gap!" }
      ],
      souvenir: {
        id: "suv_uk",
        name: "倫敦紅色雙層巴士模型",
        icon: "🚌",
        desc: "經典的倫敦街頭風景，提醒我們認識大眾運輸與多元城市生活。",
        color: 0xdc2626
      },
      stamp: {
        id: "stamp_uk",
        title: "UK・泰晤士河探索章",
        motto: "歷史傳承與多元共融",
        color: "#1d4ed8"
      },
      theme: { sky: 0xcbd5e1, ground: 0xd6d3d1, accent: "#1d4ed8" },
      facts: {
        geography: "英國是位於歐洲西北部的島國，氣候溫和濕潤、常有陣雨，泰晤士河流經首都倫敦。",
        architecture: "國會大廈的伊莉莎白塔（暱稱大笨鐘）、倫敦塔橋、紅磚街屋與現代玻璃摩天樓並存。",
        food: "除了炸魚薯條、司康與英式早餐，倫敦也是多元美食之都，咖哩與各國料理融入當地日常。",
        transport: "倫敦地鐵（The Underground / Tube）於 1863 年通車，是世界最古老的地鐵系統，並搭配紅色雙層巴士。",
        festival: "倫敦新年遊行、愛丁堡藝術節、諾丁丘嘉年華與聖誕點燈市集都展現豐富文化。",
        clothing: "雨天可以帶防雨外套；在一些蘇格蘭慶典中，可見不同紋樣的格紋裙（Kilt）。",
        language: "英語為主要語言，英式英語有獨特詞彙，例如地鐵稱 Underground、電梯稱 Lift、餅乾稱 Biscuit。",
        currency: "使用英鎊（GBP / £），並未加入歐元區；交通與商店普遍支援感應式卡片支付。",
        ecology: "英國重視城市公園綠地（如海德公園），常見知更鳥、紅松鼠與鄉間羊群。",
        modern: "英國在科學研究、再生能源（離岸風電）、兒童文學（如哈利波特、帕丁頓熊）與博物館教育影響深遠。"
      },
      spots: [
        {
          id: "uk_bus",
          x: -13, z: -4,
          name: "紅色雙層巴士與地鐵站",
          icon: "🚌",
          npcTitle: "巴士司機",
          npcColor: 0xdc2626,
          domain: "transport",
          greetingIdx: 2,
          intro: "歡迎搭上倫敦雙層巴士！旁邊就是倫敦地鐵站入口，進出車廂時別忘了聽『Mind the gap』喔！",
          taskId: "uk_transport"
        },
        {
          id: "uk_bigben",
          x: 0, z: -15,
          name: "大笨鐘與泰晤士河畔",
          icon: "🕰️",
          npcTitle: "博物館導覽員",
          npcColor: 0x1e40af,
          domain: "architecture",
          greetingIdx: 0,
          intro: "這座高塔的正式名稱是『伊莉莎白塔』，大家習慣叫裡面重達 13 噸的大鐘為『大笨鐘（Big Ben）』！",
          taskId: "uk_architecture"
        },
        {
          id: "uk_market",
          x: 14, z: -4,
          name: "倫敦多元美食市集",
          icon: "🫖",
          npcTitle: "市集老闆",
          npcColor: 0xd97706,
          domain: "food",
          greetingIdx: 1,
          intro: "現代英國餐桌非常多元！這裡有炸魚薯條、司康下午茶，也有深受倫敦居民喜愛的香料咖哩喔。",
          taskId: "uk_food"
        },
        {
          id: "uk_science",
          x: 10, z: 9,
          name: "科學與英鎊探索亭",
          icon: "🔬",
          npcTitle: "英國小學生夥伴",
          npcColor: 0x0d9488,
          domain: "modern",
          greetingIdx: 0,
          intro: "你知道英國有許多國立博物館免費開放給大家參觀嗎？我們還會用英鎊計算離岸風電的知識小挑戰！",
          taskId: "uk_currency"
        }
      ]
    },
    {
      id: "egypt",
      name: "埃及",
      enName: "Egypt",
      flag: "🇪🇬",
      continent: "非洲（北非，橫跨西奈半島至亞洲）",
      capital: "開羅（Cairo）",
      lat: 30.04,
      lon: 31.24,
      pinColor: 0xf59e0b,
      sceneStatus: "playable",
      statusLabel: "✅ 可探索 3D 場景",
      timezone: "開羅 UTC+2，夏令 UTC+3（慢 5～6 小時）",
      language: "阿拉伯語（現代標準與埃及口語）",
      speechLang: "ar-EG",
      currency: { code: "EGP", symbol: "E£", name: "埃及鎊" },
      summary: "尼羅河孕育的古文明與現代北非大國！除了金字塔與紙莎草，今日的埃及也擁有開羅地鐵、大型太陽能發電廠與充滿活力的市集日常。",
      greetings: [
        { native: "مرحبا (Marhaba)", phonetic: "Mar-ha-ba", meaning: "你好！", speech: "مرحبا" },
        { native: "شكرا (Shukran)", phonetic: "Shu-kran", meaning: "謝謝你！", speech: "شكرا" },
        { native: "أهلا وسهلا (Ahlan wa Sahlan)", phonetic: "Ah-lan wa Sah-lan", meaning: "熱烈歡迎！", speech: "أهلا وسهلا" }
      ],
      souvenir: {
        id: "suv_egypt",
        name: "尼羅河紙莎草與太陽能紀念牌",
        icon: "📜",
        desc: "記錄古埃及紙莎草書寫智慧，以及現代埃及運用充沛陽光發展綠能的故事。",
        color: 0xd97706
      },
      stamp: {
        id: "stamp_egypt",
        title: "EGYPT・尼羅河陽光章",
        motto: "古今智慧與綠洲生命力",
        color: "#b45309"
      },
      theme: { sky: 0xfef3c7, ground: 0xfde68a, accent: "#b45309" },
      facts: {
        geography: "埃及約九成以上為沙漠，人口與農田大多集中在世界最長河流之一『尼羅河』兩岸的綠洲與三角洲。",
        architecture: "吉薩大金字塔建於約四千五百年前，展現精準幾何與工程能力；現代開羅則有宏偉的大埃及博物館。",
        food: "國民美食『庫沙里（Koshari）』由米飯、扁豆、通心粉與番茄醬拌成，營養又實惠，搭配大餅與椰棗。",
        transport: "開羅擁有非洲歷史最悠久的城市地鐵系統，尼羅河上仍能見到傳統白色三角帆船（Felucca）。",
        festival: "『聞風節（Sham El-Nessim）』是流傳數千年的迎春節日，家人會到公園野餐；另有開齋節等重要節慶。",
        clothing: "都會區日常多穿著透氣的現代棉質服裝，傳統長袍（Galabeya）因寬鬆涼爽至今仍受歡迎。",
        language: "官方語言為阿拉伯語，書寫方向由右向左；古埃及則發明了著名的聖書體象形文字。",
        currency: "使用埃及鎊（EGP / E£），紙鈔上常印有古老清真寺、法老雕像與現代建設圖案。",
        ecology: "尼羅河岸生長著椰棗樹與紙莎草，沙漠地區有駱駝、沙漠狐（耳廓狐），紅海則有繽紛珊瑚礁。",
        modern: "埃及善用充足日照，在阿斯旺興建了世界級的本班（Benban）太陽能發電園區，推動再生能源。"
      },
      spots: [
        {
          id: "eg_pyramid",
          x: 0, z: -15,
          name: "吉薩金字塔與幾何廣場",
          icon: "🔺",
          npcTitle: "考古研究員",
          npcColor: 0xb45309,
          domain: "architecture",
          greetingIdx: 0,
          intro: "歡迎來到吉薩！古埃及人運用數學與天文測量建造金字塔，旁邊還有象徵智慧的紙莎草故事喔。",
          taskId: "eg_architecture"
        },
        {
          id: "eg_nile",
          x: -14, z: -4,
          name: "尼羅河綠洲與三角帆船",
          icon: "⛵",
          npcTitle: "埃及小學生夥伴",
          npcColor: 0x0284c7,
          domain: "geography",
          greetingIdx: 2,
          intro: "這條大河就是尼羅河！沒有尼羅河的水源與肥沃土壤，沙漠裡就很難種出農作物與椰棗樹呢。",
          taskId: "eg_geography"
        },
        {
          id: "eg_bazaar",
          x: 14, z: -4,
          name: "開羅美食與香料市集",
          icon: "🍲",
          npcTitle: "市集廚師",
          npcColor: 0xd97706,
          domain: "food",
          greetingIdx: 1,
          intro: "聞到香味了嗎？這碗『庫沙里（Koshari）』是開羅常見的平民美食，裡面有扁豆、米飯和番茄醬！",
          taskId: "eg_food"
        },
        {
          id: "eg_solar",
          x: 10, z: 9,
          name: "沙漠太陽能與開羅地鐵站",
          icon: "☀️",
          npcTitle: "綠能工程師",
          npcColor: 0x059669,
          domain: "modern",
          greetingIdx: 0,
          intro: "很多人以為埃及只有沙漠與古蹟，其實我們有非洲最早的開羅地鐵，還用滿滿的陽光建造大型太陽能電廠！",
          taskId: "eg_modern"
        }
      ]
    },
    {
      id: "australia",
      name: "澳洲",
      enName: "Australia",
      flag: "🇦🇺",
      continent: "大洋洲",
      capital: "坎培拉（Canberra）",
      lat: -33.87,
      lon: 151.21,
      pinColor: 0x0891b2,
      sceneStatus: "playable",
      statusLabel: "✅ 可探索 3D 場景",
      timezone: "多個時區。雪梨 UTC+10，夏令 UTC+11（快 2～3 小時）",
      language: "英語、原住民族語及多種社群語言",
      speechLang: "en-AU",
      currency: { code: "AUD", symbol: "A$", name: "澳幣" },
      summary: "位於南半球的獨占大陸國家！季節與臺灣相反，擁有大堡礁、獨特有袋類動物、雪梨歌劇院與屋頂太陽能創新科技。",
      greetings: [
        { native: "G'day!", phonetic: "Guh-day", meaning: "你好！（澳式問候，也可說 G'day, mate!）", speech: "G'day" },
        { native: "No worries!", phonetic: "No wuh-reez", meaning: "沒問題／別客氣！", speech: "No worries!" },
        { native: "How are you going?", phonetic: "How ah yoo go-ing", meaning: "你最近好嗎？（澳式說法）", speech: "How are you going?" }
      ],
      souvenir: {
        id: "suv_australia",
        name: "雪梨歌劇院與大堡礁紀念模型",
        icon: "🐠",
        desc: "象徵南半球壯麗的港灣建築與共同守護海洋珊瑚礁的生態承諾。",
        color: 0x06b6d4
      },
      stamp: {
        id: "stamp_australia",
        title: "AUSTRALIA・南十字星探索章",
        motto: "守護海洋與多元大陸",
        color: "#0e7490"
      },
      theme: { sky: 0xbae6fd, ground: 0xfef3c7, accent: "#0891b2" },
      facts: {
        geography: "澳洲是世界最小的大陸、第六大國，位於南半球，12 月是夏天、7 月是冬天；首都其實是坎培拉，不是雪梨喔！",
        architecture: "雪梨歌劇院以帆船貝殼造型聞名於世，並名列聯合國教科文組織世界文化遺產。",
        food: "融合多元移民特色，常見肉派、早午餐文化、新鮮海鮮與特色抹醬 Vegemite。",
        transport: "城市內有輕軌、渡輪與火車，因為幅員遼闊，跨城旅行常仰賴國內航班與長途公路。",
        festival: "雪梨燈光音樂節（Vivid Sydney）與澳洲原住民文化慶典（NAIDOC Week）。",
        clothing: "因日照強烈，澳洲校園特別強調『防曬五原則』：戴寬邊帽、塗防曬、穿長袖、戴墨鏡、找陰涼處。",
        language: "英語為主，澳式英語愛用親切縮寫，例如早餐 Breakfast 叫 Brekkie、下午 Afternoon 叫 Arvo。",
        currency: "使用澳幣（AUD / A$），澳洲是全球最早全面採用塑膠聚合物防偽鈔票的國家之一。",
        ecology: "孕育袋鼠、無尾熊、鴨嘴獸等特有動物，以及世界最大珊瑚礁系統『大堡礁』。",
        modern: "澳洲在屋頂太陽能普及率、海洋生態研究、Wi-Fi 無線網路技術發展上都有重要貢獻。"
      },
      spots: [
        {
          id: "au_opera",
          x: 0, z: -15,
          name: "港灣白帆歌劇院廣場",
          icon: "🎭",
          npcTitle: "渡輪船長",
          npcColor: 0x0284c7,
          domain: "architecture",
          greetingIdx: 0,
          intro: "G'day! 搭渡輪就能近距離欣賞雪梨歌劇院的白帆造型！不過你知道嗎？澳洲的首都其實不是雪梨，而是坎培拉喔！",
          taskId: "au_architecture"
        },
        {
          id: "au_reef",
          x: -14, z: -4,
          name: "大堡礁珊瑚保育灣",
          icon: "🐠",
          npcTitle: "海洋保育員",
          npcColor: 0x0891b2,
          domain: "ecology",
          greetingIdx: 1,
          intro: "歡迎來到大堡礁保育站！這裡是世界最大的珊瑚礁系統，我們每天監測海水溫度，守護繽紛的海洋生命。",
          taskId: "au_ecology"
        },
        {
          id: "au_park",
          x: 14, z: -4,
          name: "尤加利生態與防曬公園",
          icon: "🐨",
          npcTitle: "澳洲小學生夥伴",
          npcColor: 0x16a34a,
          domain: "clothing",
          greetingIdx: 2,
          intro: "嗨！我們在南半球，12 月剛好是熱情的夏天！在澳洲學校下課去操場玩，大家都會戴上寬邊帽做好防曬喔！",
          taskId: "au_geography"
        },
        {
          id: "au_tech",
          x: 10, z: 9,
          name: "澳幣與太陽能創新站",
          icon: "💡",
          npcTitle: "科技研究員",
          npcColor: 0xd97706,
          domain: "modern",
          greetingIdx: 0,
          intro: "澳洲不只生態豐富，也率先全面使用塑膠鈔票，還在 Wi-Fi 技術與屋頂太陽能上有重要突破！",
          taskId: "au_modern"
        }
      ]
    },
    {
      id: "philippines",
      name: "菲律賓",
      enName: "Philippines",
      flag: "🇵🇭",
      continent: "亞洲（東南亞）",
      capital: "馬尼拉（Manila）",
      lat: 14.60,
      lon: 120.98,
      pinColor: 0x9333ea,
      sceneStatus: "playable",
      statusLabel: "✅ 可探索 3D 場景",
      timezone: "UTC+8（與臺灣零時差！）",
      language: "菲律賓語、英語，也有多種地方語言",
      speechLang: "fil-PH",
      currency: { code: "PHP", symbol: "₱", name: "菲律賓披索" },
      summary: "臺灣南方的親近鄰居！由超過 7,600 座島嶼組成，以社區互助傳統 Bayanihan、多彩吉普尼文化與熱帶海洋生態聞名。",
      greetings: [
        { native: "Kumusta!", phonetic: "Ku-mus-ta", meaning: "你好嗎？", speech: "Kumusta" },
        { native: "Salamat!", phonetic: "Sa-la-mat", meaning: "謝謝！加上 po 可以更有禮貌地說「Salamat po」。", speech: "Salamat" },
        { native: "Mabuhay!", phonetic: "Ma-bu-hay", meaning: "歡迎！祝你平安長壽！", speech: "Mabuhay" }
      ],
      souvenir: {
        id: "suv_philippines",
        name: "彩繪吉普尼與星形竹燈模型",
        icon: "🚐",
        desc: "認識臺灣鄰國菲律賓的街頭彩繪藝術、零時差情誼與溫暖互助文化。",
        color: 0x9333ea
      },
      stamp: {
        id: "stamp_philippines",
        title: "PHILIPPINES・千島微笑章",
        motto: "與南和同時區的群島",
        color: "#7e22ce"
      },
      theme: { sky: 0xe0f2fe, ground: 0xd9f99d, accent: "#7e22ce" },
      facts: {
        geography: "菲律賓由超過 7,600 座島嶼組成，位於臺灣南方巴士海峽對岸，與臺灣完全沒有時差！",
        architecture: "呂宋島山區的伊富高社群世代照料梯田與灌溉水道，馬尼拉古城區則保存了西班牙時期石造建築與現代商辦。",
        food: "經典料理有燉肉 Adobo、酸湯 Sinigang，以及夏天消暑的彩色刨冰甜點 Halo-Halo（意為『混在一起』）。",
        transport: "彩繪吉普尼（Jeepney）是極具代表性的公車文化，近年也逐步推動電動現代化吉普尼與捷運系統。",
        festival: "聖誕節慶祝期是世界最長之一，許多家庭會掛上星形竹燈（Parol）；另有熱鬧的 Sinulog 慶典。",
        clothing: "傳統正式服裝為透氣的鳳梨纖維刺繡襯衫『巴隆他加祿（Barong Tagalog）』，平日穿著輕便夏裝。",
        language: "菲律賓語與英語皆為官方語言；對長輩說話加上『po』字代表敬意與禮貌。",
        currency: "使用菲律賓披索（PHP / ₱），紙鈔上印有菲律賓鷹、眼鏡猴與地下河等自然遺產。",
        ecology: "擁有世界體型最小的靈長類之一『菲律賓眼鏡猴（Tarsier）』與豐富熱帶珊瑚礁。",
        modern: "菲律賓有熱情的音樂表演藝術、蓬勃的數位服務產業，以及重視團結互助的『Bayanihan』精神。"
      },
      spots: [
        {
          id: "ph_jeepney",
          x: -14, z: -4,
          name: "彩繪吉普尼與電動巴士站",
          icon: "🚐",
          npcTitle: "吉普尼司機",
          npcColor: 0x9333ea,
          domain: "transport",
          greetingIdx: 2,
          intro: "Mabuhay！歡迎搭上色彩繽紛的吉普尼！現在馬尼拉街頭也越來越常看到更環保的現代電動吉普尼和捷運喔！",
          taskId: "ph_transport"
        },
        {
          id: "ph_parol",
          x: 0, z: -15,
          name: "星形竹燈與梯田廣場",
          icon: "⭐",
          npcTitle: "菲律賓小學生夥伴",
          npcColor: 0xec4899,
          domain: "festival",
          greetingIdx: 0,
          intro: "Kumusta！我們和臺灣完全沒有時差呢！廣場上掛的是星形竹燈（Parol），是常見的聖誕裝飾。Bayanihan 則是社群互助的精神！",
          taskId: "ph_festival"
        },
        {
          id: "ph_food",
          x: 14, z: -4,
          name: "Halo-Halo 熱帶美食攤",
          icon: "🍧",
          npcTitle: "熱帶甜點師傅",
          npcColor: 0xf59e0b,
          domain: "food",
          greetingIdx: 1,
          intro: "Salamat po！夏天來一碗五彩繽紛的『Halo-Halo』刨冰最消暑了，意思是把各種美味食材『混在一起』享用喔！",
          taskId: "ph_food"
        },
        {
          id: "ph_tarsier",
          x: 10, z: 9,
          name: "眼鏡猴雨林與禮貌語言亭",
          icon: "🐒",
          npcTitle: "生態保育員",
          npcColor: 0x16a34a,
          domain: "ecology",
          greetingIdx: 1,
          intro: "噓～樹梢上有世界體型最小的靈長類之一『菲律賓眼鏡猴』！使用菲律賓語時，有人會加上『po』向長輩表示尊敬。你平常會怎麼表達呢！",
          taskId: "ph_ecology"
        }
      ]
    }
  ];

  // 後續擴充國家清單（供圖鑑與開發擴充參考）
  const FUTURE_COUNTRIES = [
    { id: "france", name: "法國", flag: "🇫🇷", region: "歐洲", hint: "高速鐵路 TGV、羅浮宮藝術、烘焙飲食與環法單車" },
    { id: "india", name: "印度", flag: "🇮🇳", region: "南亞", hint: "香料飲食、排燈節、太空科技與軟體工程" },
    { id: "romania", name: "羅馬尼亞", flag: "🇷🇴", region: "東歐", hint: "喀爾巴阡山自然景觀、彩繪修道院與民謠音樂" },
    { id: "brazil", name: "巴西", flag: "🇧🇷", region: "南美洲", hint: "亞馬遜雨林生態、森巴節慶與足球文化" },
    { id: "kenya", name: "肯亞", flag: "🇰🇪", region: "東非", hint: "草原生態保育、行動支付創新與長跑精神" }
  ];

  window.WORLD_DATA = {
    CULTURE_DOMAINS,
    COUNTRIES,
    FUTURE_COUNTRIES,
    getCountry(id) {
      return COUNTRIES.find((c) => c.id === id) || COUNTRIES[0];
    }
  };
})();
