/**
 * data/quests.js
 * 《從南和出發——世界旅行家》
 * 獨立任務與跨國比較題庫結構：
 * - 嚴格使用通用稱謂（校長、教導主任、總務主任、老師、小旅伴），不杜撰真實教職員姓名。
 * - 包含各國文化任務（交通、飲食、節慶、建築、地理、語言、貨幣、現代科技）與跨國比較挑戰。
 */
(function () {
  const CAMPUS_NPCS = [
    {
      id: "principal",
      label: "校長",
      role: "南和旅行基地總領隊",
      isAdult: true,
      shirtColor: 0x1e3a8a,
      accentColor: 0xfbbf24,
      x: -25.5, y: 0, z: -2.0,
      dialog: "歡迎各位南和世界旅行家！透過下操場中央的神祕 3D 地球儀，我們可以從家鄉出發，認識世界各地的文化與生活。記得保持尊重與好奇心，收集各國護照印章回到南和展示館分享喔！"
    },
    {
      id: "academic_dir",
      label: "教導主任",
      role: "國際教育任務官（跨國比較）",
      isAdult: true,
      shirtColor: 0x0f766e,
      accentColor: 0x99f6e4,
      x: -10.5, y: 0, z: 9.5,
      dialog: "想挑戰『跨國比較任務』嗎？比較不同國家的交通工具、建築智慧、飲食與問候語，能幫助我們發現世界的多樣性與共同點！"
    },
    {
      id: "teacher",
      label: "老師",
      role: "臺灣家鄉文化探索站指導",
      isAdult: true,
      shirtColor: 0x7c3aed,
      accentColor: 0xfde68a,
      x: 11.5, y: 0, z: 9.5,
      dialog: "出發看世界之前，先來『臺灣家鄉文化站』解鎖第一枚臺灣啟航章吧！了解自己的家鄉，就能更有自信地向世界介紹南和與臺灣。"
    },
    {
      id: "general_dir",
      label: "總務主任",
      role: "世界旅行展示館館長",
      isAdult: true,
      shirtColor: 0xb45309,
      accentColor: 0xfef3c7,
      x: 20.5, y: 0, z: -1.5,
      dialog: "這裡是南和的『世界旅行展示館』！你在各國收集到的紀念品，都會陳列在這裡的 3D 展台上，隨時回來欣賞你的旅行圖鑑吧！"
    },
    {
      id: "buddy",
      label: "小旅伴",
      role: "旅行模式嚮導",
      isAdult: false,
      shirtColor: 0xef4444,
      accentColor: 0xffffff,
      x: 6.5, y: 0, z: -2.5,
      dialog: "走到下操場中央那顆發亮的 3D 地球儀，就能旋轉地球飛向世界各國！你可以隨時切換『自由旅行』或『任務旅行』模式喔！"
    }
  ];

  // 各國文化互動任務池（每個地點可對應多個題目，增加重複遊玩多樣性）
  const COUNTRY_TASKS = {
    // --- 臺灣（南和基地內） ---
    tw_home: {
      id: "tw_home",
      countryId: "taiwan",
      type: "文化起點任務",
      icon: "🇹🇼",
      title: "從南和出發：認識家鄉臺灣",
      prompt: "出發環遊世界前，如果有外國朋友問你『臺灣有什麼特色？』，哪一個介紹最能展現臺灣多元又真實的面貌？",
      options: [
        { text: "臺灣有高山與海洋、多元族群與語言（華語、客語、台語、原住民族語），還有高鐵與半導體科技！", correct: true, feedback: "太棒了！兼顧自然、多元文化與現代科技，是最棒的家鄉介紹！" },
        { text: "臺灣全島都是平地，沒有高山也沒有客語文化。", correct: false, feedback: "再想想看喔！臺灣有中央山脈與玉山，我們南和國小所在的新竹關西也有豐富的客家文化呢。" },
        { text: "臺灣一年四季都在下大雪。", correct: false, feedback: "臺灣平地屬於副熱帶與熱帶季風氣候，只有冬天高海拔山區才有機會降雪喔！" }
      ]
    },

    // --- 日本 ---
    jp_transport: {
      id: "jp_transport",
      countryId: "japan",
      type: "交通搭乘任務",
      icon: "🚅",
      title: "搭上日本新幹線與都會電車",
      prompt: "準備從東京車站搭車出發！下列哪一項最符合日本現代鐵道交通的日常特色？",
      options: [
        { text: "列車非常準時，乘客常使用 Suica 或 ICOCA 等感應卡快速進站，並在月台排隊候車。", correct: true, feedback: "答對了！準時、排隊禮儀與便利的交通感應卡是日本鐵道日常的重要特色。" },
        { text: "日本沒有火車，出門全部都要騎馬。", correct: false, feedback: "哈哈，日本的鐵道與新幹線網絡可是世界最發達之一喔！" },
        { text: "搭電車時可以在車廂裡大聲講電話吵鬧。", correct: false, feedback: "在日本搭乘電車時，大家通常會把手機調成靜音、輕聲細語，保持安靜的乘車禮儀。" }
      ]
    },
    jp_food: {
      id: "jp_food",
      countryId: "japan",
      type: "飲食辨識任務",
      icon: "🍱",
      title: "走進日本便利商店與日常餐桌",
      prompt: "日本便利商店裡琳瑯滿目，除了觀光客愛吃的拉麵與壽司，日本人日常生活中也常吃哪些餐點？",
      options: [
        { text: "御飯糰（Onigiri）、營養均衡的便當、味噌湯與隨季節更換的當季點心。", correct: true, feedback: "完全正確！御飯糰、便當與當季食材是日本日常生活最貼近的飲食文化。" },
        { text: "每天三餐只能吃炸魚薯條配英式奶茶。", correct: false, feedback: "炸魚薯條與英式下午茶是英國的代表飲食喔！再找找看日本的日常美食吧。" },
        { text: "日本完全不吃米飯，只吃麵包。", correct: false, feedback: "米飯（白飯、飯糰、壽司、丼飯）是日本非常重要的主食喔！" }
      ]
    },
    jp_festival: {
      id: "jp_festival",
      countryId: "japan",
      type: "節慶參與任務",
      icon: "🏮",
      title: "夏祭燈籠與七夕許願",
      prompt: "參加日本夏季祭典時，人們會穿著輕便涼爽的傳統服飾，並在七夕時把願望寫在哪裡？",
      options: [
        { text: "穿著浴衣（Yukata），把願望寫在彩色紙條（短冊）上掛在竹枝上。", correct: true, feedback: "答對了！夏祭穿浴衣、七夕掛許願短冊，是充滿生活美感的節慶傳統！" },
        { text: "穿著厚重冬大衣在冰天雪地裡點燈。", correct: false, feedback: "夏祭是在炎熱的夏天舉辦的，大家會穿透氣涼爽的浴衣喔！" },
        { text: "把願望刻在金字塔的石塊上。", correct: false, feedback: "金字塔在埃及喔！日本的七夕是用彩色短冊掛在竹枝上祈福。" }
      ]
    },
    jp_language: {
      id: "jp_language",
      countryId: "japan",
      type: "語言與貨幣解謎",
      icon: "💴",
      title: "日語禮貌問候與日圓小挑戰",
      prompt: "白天在日本街頭遇到新朋友，想有禮貌地說『你好』，並且知道當地使用什麼貨幣，下列哪一組正確？",
      options: [
        { text: "問候語是『こんにちは（Konnichiwa）』，使用貨幣是『日圓（JPY / ¥）』。", correct: true, feedback: "太厲害了！按一下語音按鈕再聽一次親切的 Konnichiwa 吧！" },
        { text: "問候語是『Marhaba』，使用貨幣是『英鎊』。", correct: false, feedback: "Marhaba 是阿拉伯語的你好，英鎊是英國的貨幣喔！" },
        { text: "問候語是『Kamusta』，使用貨幣是『澳幣』。", correct: false, feedback: "Kamusta 是菲律賓語，澳幣是澳洲貨幣喔！再試一次！" }
      ]
    },

    // --- 英國 ---
    uk_transport: {
      id: "uk_transport",
      countryId: "uk",
      type: "交通搭乘任務",
      icon: "🚌",
      title: "倫敦雙層巴士與世界最古老地鐵",
      prompt: "來到倫敦街頭搭車，你看到鮮紅色的雙層巴士，也聽見地鐵月台廣播『Mind the gap!』。關於倫敦交通，哪一項是正確的？",
      options: [
        { text: "倫敦地鐵（The Underground）於 1863 年通車，是世界最古老的地鐵系統，『Mind the gap』提醒乘客小心月台間隙。", correct: true, feedback: "答對了！倫敦地鐵與雙層巴士共同構成了便利又經典的城市交通網！" },
        { text: "紅色雙層巴士只能在河裡當船開。", correct: false, feedback: "紅色雙層巴士行駛在倫敦馬路上，泰晤士河上則是觀光船與交通渡輪喔！" },
        { text: "英國沒有地鐵，全部靠三角帆船通勤。", correct: false, feedback: "三角帆船（Felucca）是埃及尼羅河上的特色船隻喔！" }
      ]
    },
    uk_architecture: {
      id: "uk_architecture",
      countryId: "uk",
      type: "建築遺產解謎",
      icon: "🕰️",
      title: "泰晤士河畔的大笨鐘之謎",
      prompt: "站在泰晤士河畔仰望著名的鐘樓，導覽員出了一題小測驗：大家常說的『大笨鐘（Big Ben）』其實原本是指什麼？",
      options: [
        { text: "原本是指鐘樓裡那口重達 13 噸的大鐘，鐘樓本身正式名稱為『伊莉莎白塔』。", correct: true, feedback: "知識達人就是你！伊莉莎白塔與泰晤士河都是倫敦具代表性的歷史地標。" },
        { text: "是指一隻住在海德公園裡的巨大松鼠。", correct: false, feedback: "哈哈，海德公園真的有松鼠，但 Big Ben 是國會大廈鐘樓裡的大鐘喔！" },
        { text: "是指一座建在沙漠裡的古代金字塔。", correct: false, feedback: "金字塔在埃及！伊莉莎白塔位於英國倫敦的泰晤士河畔。" }
      ]
    },
    uk_food: {
      id: "uk_food",
      countryId: "uk",
      type: "飲食辨識任務",
      icon: "🫖",
      title: "倫敦多元美食市集大探索",
      prompt: "走進現代倫敦的市集，為什麼除了炸魚薯條與司康下午茶，還能看到許多香料咖哩與各國料理？",
      options: [
        { text: "因為倫敦是多元族群共居的國際城市，世界各地的飲食文化都融入了英國日常生活。", correct: true, feedback: "非常棒的觀察！了解多元共融，就能打破『英國只有炸魚薯條』的單一刻板印象！" },
        { text: "因為英國法律規定大家只能吃咖哩。", correct: false, feedback: "當然沒有這樣的規定，這是因為多元文化交流讓飲食變得更豐富喔！" },
        { text: "因為英國完全找不到任何馬鈴薯或茶葉。", correct: false, feedback: "馬鈴薯和茶文化在英國都非常常見呢！" }
      ]
    },
    uk_currency: {
      id: "uk_currency",
      countryId: "uk",
      type: "貨幣與現代文化",
      icon: "💷",
      title: "英鎊、免費博物館與綠能科技",
      prompt: "在倫敦博物館紀念品店買一本兒童科學書時，應該使用哪種貨幣？又為什麼英國學生常去公立博物館？",
      options: [
        { text: "使用『英鎊（GBP / £）』，而且英國許多國立博物館免費開放參觀，鼓勵全民學習科學與藝術。", correct: true, feedback: "太棒了！英國使用英鎊，且公共博物館免費開放是很值得學習的文化政策！" },
        { text: "使用『日圓（¥）』，而且兒童不可以進入博物館。", correct: false, feedback: "日圓是日本貨幣，英國使用英鎊，而且非常歡迎兒童參觀博物館喔！" },
        { text: "使用『埃及鎊（E£）』，博物館只展示食物。", correct: false, feedback: "再想想看喔，英國的貨幣是英鎊（£）！" }
      ]
    },

    // --- 埃及 ---
    eg_architecture: {
      id: "eg_architecture",
      countryId: "egypt",
      type: "建築遺產解謎",
      icon: "🔺",
      title: "古埃及金字塔與紙莎草智慧",
      prompt: "面對四千五百年前建造的吉薩金字塔，考古研究員問：古埃及人除了會建金字塔，還對人類文明有哪一項重要貢獻？",
      options: [
        { text: "運用精準數學測量工程，並利用尼羅河岸的紙莎草製作早期書寫材料，發展象形文字。", correct: true, feedback: "答對了！紙莎草與象形文字讓古埃及的科學、歷史與故事得以流傳千年！" },
        { text: "發明了新幹線高速鐵路。", correct: false, feedback: "新幹線是日本在 1964 年啟用的高速鐵路喔！" },
        { text: "在沙漠裡建造了倫敦塔橋。", correct: false, feedback: "倫敦塔橋橫跨英國泰晤士河，不是在埃及沙漠喔！" }
      ]
    },
    eg_geography: {
      id: "eg_geography",
      countryId: "egypt",
      type: "地理生態任務",
      icon: "⛵",
      title: "尼羅河如何孕育綠洲與生命",
      prompt: "從空中看埃及，大部分是金黃色沙漠，但有一條翠綠的長條綠洲貫穿南北。這條守護埃及的母親河是？",
      options: [
        { text: "尼羅河（Nile River），它提供灌溉水源與肥沃土壤，也是傳統三角帆船行駛的航道。", correct: true, feedback: "完全正確！尼羅河滋養了埃及數千年來的農業、城市與日常生活。" },
        { text: "泰晤士河（River Thames）。", correct: false, feedback: "泰晤士河流經英國倫敦，埃及的母親河是尼羅河喔！" },
        { text: "淡水河。", correct: false, feedback: "淡水河在臺灣北部，埃及的大河是世界最長河流之一的尼羅河！" }
      ]
    },
    eg_food: {
      id: "eg_food",
      countryId: "egypt",
      type: "飲食辨識任務",
      icon: "🍲",
      title: "認識埃及國民美食：庫沙里",
      prompt: "在開羅熱鬧的街頭，哪一道由米飯、扁豆、通心粉與微酸番茄醬拌在一起的料理，是埃及人日常最喜愛的國民美食？",
      options: [
        { text: "庫沙里（Koshari），既營養又充滿香料風味，還常搭配大餅與椰棗！", correct: true, feedback: "答對了！認識 Koshari 讓你更貼近現代埃及人的真實餐桌生活！" },
        { text: "關西仙草冰。", correct: false, feedback: "關西仙草是我們新竹關西家鄉的名產喔！" },
        { text: "御飯糰配味噌湯。", correct: false, feedback: "那是日本的日常美食，埃及的國民美食是庫沙里（Koshari）喔！" }
      ]
    },
    eg_modern: {
      id: "eg_modern",
      countryId: "egypt",
      type: "當代科技解謎",
      icon: "☀️",
      title: "打破刻板印象：現代埃及的綠能與交通",
      prompt: "除了古代金字塔，今日的現代埃及也善用自身地理條件發展科技。下列哪一項是現代埃及的真實建設？",
      options: [
        { text: "擁有非洲歷史最悠久的開羅地鐵系統，並利用沙漠充沛日照興建大型太陽能發電廠。", correct: true, feedback: "太棒了！每個國家都有傳統歷史，也都有持續前進的現代科技與生活！" },
        { text: "現代埃及沒有城市、沒有電，大家全住在金字塔裡面。", correct: false, feedback: "這是常見的刻板印象喔！開羅是超過千萬人口的現代大都市，有地鐵、大學與太陽能園區。" },
        { text: "埃及因為都在下雪，所以發展冰雪滑梯通勤。", correct: false, feedback: "埃及陽光非常充足，幾乎終年少雨，正適合發展太陽能綠能！" }
      ]
    },

    // --- 澳洲（完整 4 項文化互動任務） ---
    au_architecture: {
      id: "au_architecture",
      countryId: "australia",
      type: "建築與地理任務",
      icon: "🎭",
      title: "雪梨歌劇院與澳洲首都之謎",
      prompt: "站在港灣欣賞白帆造型的雪梨歌劇院時，渡輪船長問你：關於澳洲的首都與代表建築，哪一個答案是正確的？",
      options: [
        { text: "雪梨歌劇院是世界文化遺產，但澳洲的首都其實是『坎培拉（Canberra）』，不是雪梨喔！", correct: true, feedback: "太厲害了！好多大人都會答錯，你記住澳洲首都是坎培拉囉！" },
        { text: "澳洲的首都是雪梨，而且歌劇院建在沙漠中央。", correct: false, feedback: "雪梨歌劇院位於雪梨港灣水畔，而澳洲真正的首都是坎培拉喔！" },
        { text: "澳洲的首都是倫敦。", correct: false, feedback: "倫敦是英國的首都，澳洲的首都是坎培拉喔！" }
      ]
    },
    au_ecology: {
      id: "au_ecology",
      countryId: "australia",
      type: "海洋生態任務",
      icon: "🐠",
      title: "守護世界最大珊瑚礁：大堡礁",
      prompt: "在澳洲東北方海域，有一片從外太空都看得見的壯麗生態奇景，同時也是無數海龜與熱帶魚的家。它是？",
      options: [
        { text: "大堡礁（Great Barrier Reef），我們需要減少汙染與減碳，共同守護海洋生態！", correct: true, feedback: "答對了！你成為大堡礁海洋保育小尖兵！" },
        { text: "尼羅河三角洲。", correct: false, feedback: "尼羅河在埃及喔！澳洲東北海岸的海洋奇景是大堡礁。" },
        { text: "富士山火山口。", correct: false, feedback: "富士山在日本喔！再找找澳洲著名的珊瑚礁系統吧。" }
      ]
    },
    au_geography: {
      id: "au_geography",
      countryId: "australia",
      type: "生活與季節任務",
      icon: "🐨",
      title: "南半球反轉季節與校園防曬",
      prompt: "12 月聖誕節時臺灣正在穿厚外套，為什麼澳洲小學生卻穿著短袖、戴寬邊帽去海邊或公園玩？",
      options: [
        { text: "因為澳洲位於南半球，季節和北半球的臺灣相反，12 月正是陽光強烈的夏天！", correct: true, feedback: "完全正確！南北半球季節相反，是認識世界地理超有趣的一課！" },
        { text: "因為澳洲一年四季都在下雪，大家不怕冷。", correct: false, feedback: "澳洲位於南半球，12 月其實是溫暖炎熱的夏天喔！" },
        { text: "因為澳洲沒有太陽。", correct: false, feedback: "澳洲陽光非常充足，所以學校特別重視『戴寬邊帽、塗防曬』的保護習慣！" }
      ]
    },
    au_modern: {
      id: "au_modern",
      countryId: "australia",
      type: "貨幣與現代科技",
      icon: "💡",
      title: "澳幣防偽鈔與現代科技創新",
      prompt: "澳洲不只是袋鼠與無尾熊的故鄉，在現代生活與科技上也有亮眼成就。下列哪一項是真實的澳洲創新？",
      options: [
        { text: "全球最早全面採用塑膠聚合物防偽鈔票（澳幣 AUD），並在屋頂太陽能與 Wi-Fi 技術發展有重要貢獻！", correct: true, feedback: "答對了！我們用更全面、現代的眼光認識澳洲囉！" },
        { text: "澳洲不使用鈔票，全部用貝殼交易。", correct: false, feedback: "澳洲使用澳幣（AUD / A$），而且塑膠防偽鈔技術領先世界喔！" },
        { text: "澳洲沒有網路也沒有電。", correct: false, feedback: "現代澳洲城市與研究機構在無線網路（Wi-Fi）與綠能科技都有重要貢獻呢！" }
      ]
    },

    // --- 菲律賓（完整 4 項文化互動任務） ---
    ph_transport: {
      id: "ph_transport",
      countryId: "philippines",
      type: "交通搭乘任務",
      icon: "🚐",
      title: "認識菲律賓彩繪吉普尼與現代通勤",
      prompt: "走在馬尼拉街頭，你看到車身彩繪華麗的特色公車，也看到更安靜環保的新車款。這是菲律賓哪一種代表交通工具？",
      options: [
        { text: "吉普尼（Jeepney），是菲律賓極具代表性的街頭公車文化，近年也逐步推動電動現代化吉普尼與捷運！", correct: true, feedback: "答對了！彩繪吉普尼展現了菲律賓人的藝術創意與生活活力！" },
        { text: "紅色雙層巴士。", correct: false, feedback: "紅色雙層巴士是英國倫敦的經典街景喔！" },
        { text: "新幹線子彈列車。", correct: false, feedback: "新幹線是日本的高速鐵路，菲律賓的街頭代表交通工具是吉普尼喔！" }
      ]
    },
    ph_festival: {
      id: "ph_festival",
      countryId: "philippines",
      type: "節慶與地理任務",
      icon: "⭐",
      title: "星形竹燈與零時差的千島鄰居",
      prompt: "關於臺灣南方親近的鄰居菲律賓，下列哪一個描述是正確的？",
      options: [
        { text: "由超過 7,600 座島嶼組成、與臺灣完全沒有時差，節慶時會掛起星形竹燈（Parol）展現團結互助精神！", correct: true, feedback: "太棒了！認識鄰國菲律賓，讓我們和東南亞朋友更親近！" },
        { text: "菲律賓與臺灣相差 12 小時時差，且全境都是沙漠。", correct: false, feedback: "菲律賓就在臺灣南方，與臺灣同樣是 UTC+8 零時差，而且是熱帶海洋群島喔！" },
        { text: "菲律賓只有一座島嶼。", correct: false, feedback: "菲律賓擁有超過 7,600 座大大小小的美麗島嶼喔！" }
      ]
    },
    ph_food: {
      id: "ph_food",
      countryId: "philippines",
      type: "飲食辨識任務",
      icon: "🍧",
      title: "夏日消暑甜點：Halo-Halo",
      prompt: "在菲律賓熱帶美食攤位上，把碎冰、紫薯冰淇淋、椰果、豆類與煉乳全部『混在一起』的招牌消暑甜點叫做什麼？",
      options: [
        { text: "Halo-Halo（哈囉哈囉），在菲律賓語裡就是『混在一起』的意思，香甜又繽紛！", correct: true, feedback: "答對了！下次遇到菲律賓朋友，可以聊聊美味的 Halo-Halo 喔！" },
        { text: "庫沙里（Koshari）。", correct: false, feedback: "庫沙里是埃及的國民熱食料理，菲律賓的繽紛刨冰叫做 Halo-Halo 喔！" },
        { text: "英式司康下午茶。", correct: false, feedback: "司康是英國的經典點心，菲律賓的招牌刨冰是 Halo-Halo！" }
      ]
    },
    ph_ecology: {
      id: "ph_ecology",
      countryId: "philippines",
      type: "生態與禮貌語言",
      icon: "🐒",
      title: "菲律賓眼鏡猴與『po』的禮貌魔法",
      prompt: "在菲律賓雨林裡住著大眼睛、體型迷你可愛的保育動物，而且當地人對長輩說謝謝時會加上一個禮貌字。下列哪一組正確？",
      options: [
        { text: "保育動物是『菲律賓眼鏡猴（Tarsier）』；說『Salamat po』加上『po』字代表對長輩的敬意！", correct: true, feedback: "滿分過關！學會 Salamat po 與愛護眼鏡猴，你是最有禮貌的小旅行家！" },
        { text: "保育動物是企鵝；問候語是『こんにちは』。", correct: false, feedback: "こんにちは是日語喔！菲律賓的禮貌謝謝是 Salamat po！" },
        { text: "保育動物是無尾熊；問候語是『Marhaba』。", correct: false, feedback: "無尾熊在澳洲、Marhaba 是阿拉伯語喔！再試一次吧！" }
      ]
    }
  };

  // 跨國比較任務（在南和基地由教導主任發佈，整合多國知識！）
  const COMPARE_CHALLENGES = [
    {
      id: "cmp_transport",
      title: "跨國比較一：世界交通大集合",
      icon: "🚆",
      badge: "交通比較達人",
      prompt: "你在旅行中認識了不同國家的特色交通工具，請問哪一個『國家 ↔ 交通工具』配對是完全正確的？",
      options: [
        { text: "日本新幹線 / 英國紅色雙層巴士與地鐵 / 菲律賓彩繪吉普尼 / 埃及尼羅河三角帆船", correct: true, feedback: "完全正確！每個地方的交通工具都和當地的地形、歷史與生活需求息息相關！" },
        { text: "日本雙層巴士 / 英國吉普尼 / 埃及新幹線 / 臺灣沒有高鐵", correct: false, feedback: "配對弄混囉！再回想一下各國的代表交通工具吧。" },
        { text: "所有國家都只能用同一種船出門", correct: false, feedback: "不同地理環境發展出鐵道、巴士、地鐵、渡輪等多元交通方式喔！" }
      ]
    },
    {
      id: "cmp_greetings",
      title: "跨國比較二：世界你好大挑戰",
      icon: "💬",
      badge: "多語問候大使",
      prompt: "當你用當地語言向世界各地的新朋友說『你好』，哪一組配對全部正確？",
      options: [
        { text: "日本：Konnichiwa｜英國：Hello｜埃及：Marhaba｜菲律賓：Kamusta", correct: true, feedback: "太棒了！學會用對方的語言打招呼，是國際友誼最溫暖的第一步！" },
        { text: "日本：Marhaba｜埃及：Konnichiwa｜澳洲：Salamat", correct: false, feedback: "語言配對跑錯國家囉！Konnichiwa 是日語、Marhaba 是阿拉伯語。" },
        { text: "全世界只有一種語言，不需要學習不同問候語", correct: false, feedback: "世界上有數千種語言，尊重並傾聽不同語言能讓彼此更靠近喔！" }
      ]
    },
    {
      id: "cmp_landmarks",
      title: "跨國比較三：建築智慧與自然環境",
      icon: "🏛️",
      badge: "建築文化偵探",
      prompt: "比較不同國家的代表建築與自然環境，哪一個配對是正確的？",
      options: [
        { text: "臺灣玉山與關西東安橋｜日本富士山與抗震建築｜英國泰晤士河伊莉莎白塔｜澳洲雪梨歌劇院與大堡礁", correct: true, feedback: "滿分過關！你已經能把自然環境、歷史遺產與當代生活連結在一起思考了！" },
        { text: "日本吉薩金字塔｜埃及大堡礁｜英國富士山", correct: false, feedback: "地標搬家啦！富士山在日本、金字塔在埃及、大堡礁在澳洲喔！" },
        { text: "澳洲台北101｜臺灣大笨鐘", correct: false, feedback: "台北 101 在臺灣，大笨鐘（伊莉莎白塔）在英國倫敦喔！" }
      ]
    },
    {
      id: "cmp_currency",
      title: "跨國比較四：小小旅行家的貨幣課",
      icon: "💱",
      badge: "國際理財小專家",
      prompt: "出發旅行前要認識各國貨幣，下列哪一組『國家 ↔ 貨幣』配對完全正確？",
      options: [
        { text: "臺灣：新臺幣（NT$）｜日本：日圓（¥）｜英國：英鎊（£）｜澳洲：澳幣（A$）｜菲律賓：披索（₱）", correct: true, feedback: "太精準了！認識各國貨幣與行動支付方式，能讓旅行更有概念喔！" },
        { text: "英國使用日圓｜日本使用英鎊｜澳洲使用新臺幣", correct: false, feedback: "各國貨幣記錯囉！日本是日圓、英國是英鎊、澳洲是澳幣。" },
        { text: "全世界所有國家都使用同一種鈔票", correct: false, feedback: "不同國家或區域（例如歐元區）有不同的法定貨幣喔！" }
      ]
    }
  ];

  // 隨機每日/每次旅行推薦任務（涵蓋全部 5 個海外可探索國家！）
  const RANDOM_MISSIONS = [
    { id: "rm_1", countryId: "japan", taskId: "jp_transport", title: "任務推薦：前往日本體驗新幹線車站" },
    { id: "rm_2", countryId: "japan", taskId: "jp_food", title: "任務推薦：探索日本便利商店的日常飲食" },
    { id: "rm_3", countryId: "uk", taskId: "uk_transport", title: "任務推薦：搭乘英國倫敦雙層巴士與地鐵" },
    { id: "rm_4", countryId: "uk", taskId: "uk_architecture", title: "任務推薦：解開泰晤士河畔大笨鐘之謎" },
    { id: "rm_5", countryId: "egypt", taskId: "eg_geography", title: "任務推薦：航行埃及尼羅河認識綠洲生態" },
    { id: "rm_6", countryId: "egypt", taskId: "eg_modern", title: "任務推薦：探索現代埃及太陽能與開羅地鐵" },
    { id: "rm_7", countryId: "australia", taskId: "au_architecture", title: "任務推薦：飛往澳洲欣賞雪梨歌劇院" },
    { id: "rm_8", countryId: "australia", taskId: "au_ecology", title: "任務推薦：造訪澳洲大堡礁珊瑚保育灣" },
    { id: "rm_9", countryId: "philippines", taskId: "ph_transport", title: "任務推薦：前往菲律賓搭乘彩繪吉普尼" },
    { id: "rm_10", countryId: "philippines", taskId: "ph_food", title: "任務推薦：品嚐菲律賓夏日甜點 Halo-Halo" }
  ];

  window.QUEST_DATA = {
    CAMPUS_NPCS,
    COUNTRY_TASKS,
    COMPARE_CHALLENGES,
    RANDOM_MISSIONS
  };
})();
