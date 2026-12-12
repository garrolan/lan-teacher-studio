/**
 * data/events-data.js
 * 《南和探險趣：校園大富翁》14 個真實校園場地 × 5~8 種真實活動事件（共 77 件）
 *
 * 編輯說明：
 * - 每個場地皆嚴格配對真實現場與活動照片（不以校景充當活動證據，不混用教室／圖書室或上下操場）。
 * - 重複抵達同一場地時，系統會優先抽出尚未體驗過的事件。
 * - 事件類型（kind）：choice（情境選擇）、timing（三段精準時機任務）、pick（好習慣挑選）、quiz（生活知識）、chance（校園機會卡）。
 */
(function (global) {
  'use strict';

  var Data = (global.NanheMonopolyData = global.NanheMonopolyData || {});

  Data.EVENTS = {
    // 0. 校門口・圓環（5 事件）
    gate: [
      {
        id: 'gate_1',
        kind: 'choice',
        title: '晨光迎賓・校門口打招呼',
        photo: 'assets/photos/extra-20261212/campus-butterfly-entrance.jpg',
        photoCaption: '陽光灑落的南和國小校舍正門入口',
        story: '早晨走進南和校門口，導護老師與自治會小幹部正笑著向大家道早安！今天你想用哪種方式開啟探險？',
        options: [
          { label: '大聲用國語＋客語「恁早」問好', score: 25, power: 'character', feedback: '親切的問候讓整個早晨都亮了起來！獲得品德力徽章。' },
          { label: '先檢查裝備，並幫身邊夥伴整理背包', score: 25, power: 'teamwork', feedback: '互相照應是最棒的探險隊精神！獲得合作力徽章。' },
          { label: '停下來欣賞校門口的藍天與綠意植栽', score: 20, power: 'aesthetic', feedback: '你發現了校門口充滿生機的校園景致！獲得美感力徽章。' }
        ]
      },
      {
        id: 'gate_2',
        kind: 'choice',
        title: '校庭老樹下的探險約定',
        photo: 'assets/photos/campus_banyan.webp',
        photoCaption: '守護南和世代學子的校庭大樹',
        story: '來到枝葉茂密的校庭老樹下，微風吹過樹梢。出發前，你想為這趟校園探索訂下什麼小目標？',
        options: [
          { label: '把每個場地的發現記在心裡，回家分享', score: 25, power: 'thinking', feedback: '帶著好奇心觀察，每一步都會有驚喜！獲得思考力徽章。' },
          { label: '保持滿滿元氣，挑戰每個體能小任務', score: 25, power: 'health', feedback: '活力滿滿出發！獲得健康力徽章。' }
        ]
      },
      {
        id: 'gate_3',
        kind: 'chance',
        title: '林蔭步道・遇見驚喜信封',
        photo: 'assets/photos/campus_walkway.webp',
        photoCaption: '綠樹成蔭的南和校園步道',
        story: '走在林蔭步道時，微風吹來一張「南和校園機會卡」！快翻開看看帶來什麼好運吧！'
      },
      {
        id: 'gate_4',
        kind: 'pick',
        title: '上學安全小尖兵・校門口禮儀',
        photo: 'assets/photos/campus_main.webp',
        photoCaption: '晴空下的南和國小校舍與彩虹意象前庭',
        story: '早上走進校園圓環時，車流與同學都很多！請選出「2 個」最棒的進校好習慣：',
        targetCount: 2,
        items: [
          { id: 'a', label: '🚶 沿著人行步道慢慢走，不在圓環追逐奔跑', correct: true },
          { id: 'b', label: '👋 向導護志工與警衛伯伯點頭說早安', correct: true },
          { id: 'c', label: '🎒 一邊低頭翻書包一邊穿越車道', correct: false },
          { id: 'd', label: '🏃 急著搶第一個進教室而推開同學', correct: false }
        ],
        successReward: { score: 35, power: 'character', feedback: '安全又有禮貌！你是南和最棒的晨光小模範！' },
        partialReward: { score: 20, power: 'character', feedback: '記得走人行步道並向導護志工問好，每天都能安心上學！' }
      },
      {
        id: 'gate_5',
        kind: 'choice',
        title: '彩繪校舍前庭・放學前的回望',
        photo: 'assets/photos/extra-20261212/campus-classroom-exterior.jpg',
        photoCaption: '色彩活潑的南和國小校舍外牆與走廊',
        story: '經過明亮繽紛的校舍前庭，微風輕輕吹過。結束一天的學習前，你想怎麼為今天畫下句點？',
        options: [
          { label: '記下今天最開心的三個校園瞬間，準備回家分享', score: 30, power: 'thinking', feedback: '懂得回顧與分享，讓每一天都閃閃發亮！獲得思考力徽章。' },
          { label: '順手撿起花圃旁的小紙屑，守護校園整潔', score: 30, power: 'character', feedback: '愛護校園從小動作開始！獲得品德力徽章。' }
        ]
      }
    ],

    // 1. 蝴蝶生態園（5 事件）
    eco_garden: [
      {
        id: 'eco_1',
        kind: 'choice',
        title: '校園綠地・尋蝶大作戰',
        photo: 'assets/photos/butterfly_green.jpg',
        photoCaption: '在南和校園綠地旁觀察蝴蝶棲息環境',
        story: '走進蝴蝶生態園，陽光灑在蜜源植物上，幾隻斑蝶正在花間停歇。你決定怎麼觀察牠們？',
        options: [
          { label: '放輕腳步保持距離，靜靜數蝴蝶停在哪種花上', score: 30, power: 'character', feedback: '不打擾生態是最溫柔的尊重！獲得品德力徽章。' },
          { label: '拿觀察筆記畫下蝴蝶翅膀的花紋與顏色', score: 30, power: 'aesthetic', feedback: '你記下了細緻的翅脈與色彩！獲得美感力徽章。' },
          { label: '和夥伴分工，一人看花叢、一人查圖鑑名稱', score: 30, power: 'teamwork', feedback: '分工合作很快就能辨認出蝴蝶品種！獲得合作力徽章。' }
        ]
      },
      {
        id: 'eco_2',
        kind: 'quiz',
        title: '葉片上的小小生命：幼蟲觀察',
        photo: 'assets/photos/butterfly_larva.jpg',
        photoCaption: '靠近食草葉片觀察蝴蝶幼蟲的模樣',
        story: '你在生態園的葉片上發現兩隻正在大口吃葉子的蝴蝶幼蟲！為什麼蝴蝶媽媽會把卵產在特定的植物上呢？',
        options: [
          { label: '因為不同蝴蝶的幼蟲只吃特定的「食草植物」', correct: true, score: 35, power: 'thinking', feedback: '答對了！每種蝴蝶都有專屬的食草植物，種對植物才能留住蝴蝶喔！' },
          { label: '因為那片葉子剛好離操場比較近', correct: false, score: 15, power: 'thinking', feedback: '原來是有原因的：蝴蝶幼蟲很挑食，只吃專屬的「食草植物」喔！依然給你鼓勵分。' },
          { label: '因為那棵樹最高，風景最好看', correct: false, score: 15, power: 'thinking', feedback: '其實是因為幼蟲只吃特定的「食草植物」，蝴蝶媽媽才會精準產卵喔！' }
        ]
      },
      {
        id: 'eco_3',
        kind: 'pick',
        title: '荒野巡迴展・認識食蟲植物',
        photo: 'assets/photos/eco_carnivorous.jpg',
        photoCaption: '跟著解說近距離觀察食蟲植物的構造',
        story: '生態園旁舉辦了食蟲植物體驗桌！請從下方選出「2 個」正確的「自然觀察好習慣」：',
        targetCount: 2,
        items: [
          { id: 'a', label: '👀 用眼睛仔細觀察捕蟲葉構造', correct: true },
          { id: 'b', label: '✋ 一直用手戳捕蠅草讓它閉合', correct: false },
          { id: 'c', label: '📝 記下植物生長需要的濕潤環境', correct: true },
          { id: 'd', label: '🌿 隨手把展示葉片摘回家收藏', correct: false }
        ],
        successReward: { score: 35, power: 'thinking', feedback: '太棒了！用眼睛細看、不亂碰植物，才是專業的小小生態觀察家！' },
        partialReward: { score: 20, power: 'character', feedback: '小提醒：食蟲植物反覆被戳會消耗大量能量喔！用眼睛觀察最安全。' }
      },
      {
        id: 'eco_4',
        kind: 'chance',
        title: '生態花圃的金色蝶影',
        photo: 'assets/photos/extra-20261212/campus-garden-plant.jpg',
        photoCaption: '木樁圍起的校園生態花圃與植栽名牌',
        story: '一陣清風吹過生態園花圃，葉影間飄落一張「校園機會卡」！快來看看發生了什麼好事！'
      },
      {
        id: 'eco_5',
        kind: 'timing',
        title: '自然觀察板・捕捉蝴蝶停棲瞬間！',
        photo: 'assets/photos/extra-20261212/v4-02-06.jpg',
        photoCaption: '拿著觀察板沿著校園花叢找尋蝴蝶與植物',
        story: '蝴蝶停在花蕊上只停留短短幾秒！請在游標滑入「正中央黃金區」或「綠色對焦區」時按下【精準記錄】！',
        actionLabel: '🦋 精準記錄蝶影！',
        speed: 1.05,
        successReward: { score: 35, power: 'aesthetic', feedback: '完美捕捉！你記下了超清晰的蝴蝶停棲畫面，獲得美感力徽章！' },
        normalReward: { score: 20, power: 'thinking', feedback: '雖然稍微慢了一步，但靜心等待的觀察力很棒喔！' }
      }
    ],

    // 2. 電腦教室（5 事件）
    computer_lab: [
      {
        id: 'it_1',
        kind: 'choice',
        title: '數位工具整理南和蝴蝶圖鑑',
        photo: 'assets/photos/it_butterfly_digital.jpg',
        photoCaption: '用電腦與數位工具整理南和蝴蝶圖鑑',
        story: '來到電腦教室，老師請大家把在生態園拍到的蝴蝶照片整理成數位圖鑑！你最想負責哪一部分？',
        options: [
          { label: '核對蝴蝶名稱與食草資料，確保資訊正確', score: 30, power: 'thinking', feedback: '查證資料最可靠！啾博士為你按讚，獲得思考力徽章。' },
          { label: '設計清楚又漂亮的圖鑑排版與配色', score: 30, power: 'aesthetic', feedback: '賞心悅目的圖鑑讓全校都愛看！獲得美感力徽章。' },
          { label: '幫不熟悉鍵盤操作的小夥伴一起完成', score: 30, power: 'teamwork', feedback: '樂於助人讓全班進度大躍進！獲得合作力徽章。' }
        ]
      },
      {
        id: 'it_2',
        kind: 'timing',
        title: 'VR 科技體驗・沉浸式探索挑戰',
        photo: 'assets/photos/it_vr_class.jpg',
        photoCaption: '戴上 VR 頭盔進行沉浸式數位學習',
        story: '戴上 VR 頭盔進入虛擬場景！請抓準感測游標進入正中央黃金區或綠色穩定區時按下【鎖定視角】！',
        actionLabel: '🎯 鎖定 VR 視角！',
        speed: 1.0,
        successReward: { score: 35, power: 'thinking', feedback: '精準鎖定！你在 VR 場景中順利找到關鍵線索，獲得思考力徽章！' },
        normalReward: { score: 20, power: 'thinking', feedback: '成功體驗 VR 科技課程！多練習一次會更穩喔，獲得鼓勵分。' }
      },
      {
        id: 'it_3',
        kind: 'pick',
        title: 'VR 防災體驗・安全小尖兵',
        photo: 'assets/photos/it_vr_safety.jpg',
        photoCaption: '分組進行 VR 防災與數位操作延續課程',
        story: '透過 VR 模擬居家與校園防災情境！請選出「2 個」最重要的「數位與安全好習慣」：',
        targetCount: 2,
        items: [
          { id: 'a', label: '🪑 使用 VR 前先確認周圍空間安全、坐穩再體驗', correct: true },
          { id: 'b', label: '👀 用眼 30 分鐘就休息 10 分鐘保護視力', correct: true },
          { id: 'c', label: '🏃 戴著 VR 頭盔在教室裡快速奔跑', correct: false },
          { id: 'd', label: '🥤 把飲料杯放在電腦鍵盤正上方', correct: false }
        ],
        successReward: { score: 35, power: 'health', feedback: '完全正確！懂得保護自己與愛惜設備，是最棒的科技小尖兵！' },
        partialReward: { score: 20, power: 'character', feedback: '記住喔：體驗 VR 要留意安全空間，並定時讓眼睛休息！' }
      },
      {
        id: 'it_4',
        kind: 'choice',
        title: '雙人同步 VR 任務・科技探索搭檔',
        photo: 'assets/photos/extra-20261212/campus-vr-headset.jpg',
        photoCaption: '同學雙人同步戴上 VR 頭盔與控制器進行互動探索',
        story: '兩位夥伴戴上 VR 頭盔同步進入虛擬任務！完成後，你會怎麼跟大家交流心得？',
        options: [
          { label: '互相分享剛剛在虛擬畫面裡看到的關鍵細節', score: 35, power: 'teamwork', feedback: '雙人交流讓觀察更全面！獲得合作力徽章。' },
          { label: '整理出「虛擬情境與真實校園的異同」，寫進數位筆記', score: 30, power: 'thinking', feedback: '會比較又會歸納，思考力大升級！' }
        ]
      },
      {
        id: 'it_5',
        kind: 'quiz',
        title: '數位公民小考驗・網路資訊查證',
        photo: 'assets/photos/it_butterfly_digital.jpg',
        photoCaption: '在電腦前專注查閱與整理學習資料',
        story: '在網路上查資料準備做簡報時，看到一篇標題很誇張的文章，你應該先怎麼做？',
        options: [
          { label: '先比對兩個以上可靠的官方或百科來源，再請教老師確認', correct: true, score: 35, power: 'thinking', feedback: '太聰明了！懂得查證來源不被假訊息騙倒，是最棒的數位小公民！' },
          { label: '覺得標題很有趣，看都沒看就直接複製貼上', correct: false, score: 15, power: 'thinking', feedback: '網路文章不一定正確喔，多方查證才是最安心的做法！' }
        ]
      }
    ],

    // 3. 語文與視聽教室（5 事件）
    language_room: [
      {
        id: 'lang_1',
        kind: 'pick',
        title: '客語小教室・彩色蝴蝶手工皂',
        photo: 'assets/photos/hakka_soap_done.jpg',
        photoCaption: '客語小教室做出一盤盤蝴蝶與愛心造型彩色手工皂',
        story: '在客語小教室聽完客語解說後，要親手製作蝴蝶造型手工皂！請選出「2 個」必備的手作步驟：',
        targetCount: 2,
        items: [
          { id: 'a', label: '🧼 小心倒入溫熱皂基並調出喜歡的自然色彩', correct: true },
          { id: 'b', label: '⏳ 耐心等待手工皂冷卻定型再脫模', correct: true },
          { id: 'c', label: '💦 剛倒進去還沒凝固就急著拿起來揉', correct: false },
          { id: 'd', label: '🎨 把所有顏料全部倒成一團不看比例', correct: false }
        ],
        successReward: { score: 35, power: 'aesthetic', feedback: '哇！脫模後的蝴蝶手工皂色彩好繽紛！邊做邊說客語「靚喔（好漂亮）」！' },
        partialReward: { score: 20, power: 'aesthetic', feedback: '手工皂需要調色與耐心等待定型，完成品依然超有成就感！' }
      },
      {
        id: 'lang_2',
        kind: 'choice',
        title: '英語繪本課・雙語故事交流',
        photo: 'assets/photos/class_english.jpg',
        photoCaption: '在英語繪本課與同學翻讀卡片與交流',
        story: '英語繪本課上，大家圍著桌子用單字卡與繪本練習說故事！輪到你時，你會怎麼展現自己？',
        options: [
          { label: '勇敢唸出英語句子，加上生動的手勢表情', score: 30, power: 'thinking', feedback: '大聲開口說英語超有自信！Good job! 獲得思考力徽章。' },
          { label: '幫同組卡詞的同學小聲提示單字，一起完成', score: 30, power: 'teamwork', feedback: '最棒的雙語神隊友！獲得合作力徽章。' },
          { label: '用彩色圖卡替故事加上自己的創意結局', score: 30, power: 'aesthetic', feedback: '你的創意讓英語故事更精采了！獲得美感力徽章。' }
        ]
      },
      {
        id: 'lang_3',
        kind: 'timing',
        title: '書法教育・一筆一畫練靜心',
        photo: 'assets/photos/class_calligraphy.jpg',
        photoCaption: '提筆蘸墨，專注練習把字穩穩寫在宣紙上',
        story: '深呼吸、穩住毛筆！請在游標滑過正中央黃金區或綠色運筆區時按下【落筆寫字】，寫出端正有力的一撇一捺！',
        actionLabel: '🖌️ 穩穩落筆！',
        speed: 0.9,
        successReward: { score: 35, power: 'character', feedback: '筆鋒沉穩、字跡工整！書法課讓你練出滿滿靜心與品德力！' },
        normalReward: { score: 20, power: 'aesthetic', feedback: '每一筆都是練習的累積！繼續加油，獲得美感力鼓勵！' }
      },
      {
        id: 'lang_4',
        kind: 'choice',
        title: '教室晨讀時光・坐下來翻讀一本書',
        photo: 'assets/photos/extra-20261212/v4-03-12.jpg',
        photoCaption: '在教室座位上靜下心來自主翻讀課外書',
        story: '早晨的教室安靜又舒服，你翻開自己最喜歡的故事書，讀到一個超精彩的段落！你會怎麼做？',
        options: [
          { label: '把最喜歡的一句話抄進筆記本，細細回味', score: 30, power: 'thinking', feedback: '好詞佳句存進腦袋裡，表達力悄悄變強了！獲得思考力徽章。' },
          { label: '保持良好坐姿與適當閱讀距離，讀書也顧眼睛', score: 30, power: 'health', feedback: '坐姿端正、眼睛距離書本 35 公分最健康！獲得健康力徽章。' }
        ]
      },
      {
        id: 'lang_5',
        kind: 'quiz',
        title: '教室大螢幕健康課・貝氏刷牙法',
        photo: 'assets/photos/extra-20261212/v4-01-12.jpg',
        photoCaption: '在教室透過大螢幕圖示認識正確潔牙位置與方法',
        story: '午餐後在教室看大螢幕複習潔牙步驟！請問刷牙時牙刷應該怎麼握、怎麼刷最乾淨？',
        options: [
          { label: '刷毛朝牙齦斜 45 度，兩顆兩顆輕輕短距離橫刷，面面俱到', correct: true, score: 35, power: 'health', feedback: '答對了！確實照著順序刷乾淨，就能當上南和潔牙之星！' },
          { label: '隨便用力左右大刷三下就漱口收工', correct: false, score: 15, power: 'health', feedback: '太快刷會漏掉齒縫喔！溫柔斜 45 度兩顆兩顆刷最乾淨！' }
        ]
      }
    ],

    // 4. 美術教室（6 事件）
    art_room: [
      {
        id: 'art_1',
        kind: 'timing',
        title: '藝術深耕・版畫滾墨與印製',
        photo: 'assets/photos/art_print_process.jpg',
        photoCaption: '從刷印到水槽清洗整理，完整體驗版畫工序',
        story: '版畫課要開始拓印囉！滾墨力道要剛剛好，印出來的線條才會清晰。抓準時機按下【均勻壓印】！',
        actionLabel: '🎨 均勻壓印版畫！',
        speed: 1.05,
        successReward: { score: 35, power: 'aesthetic', feedback: '太漂亮了！黑白與彩色線條都超清晰，獲得美感力徽章！' },
        normalReward: { score: 20, power: 'aesthetic', feedback: '獨一無二的手工質感！洗淨工具後就能再印一張喔！' }
      },
      {
        id: 'art_2',
        kind: 'choice',
        title: '把彩色版畫排成一面小展牆',
        photo: 'assets/photos/art_print_wall.jpg',
        photoCaption: '學生向日葵與植物主題的彩色版畫作品展牆',
        story: '大家的向日葵版畫都完成了，準備貼上教室展牆！你覺得怎麼策展最吸睛？',
        options: [
          { label: '依亮黃、深藍、暖紅配色交錯排列，讓展牆超有層次', score: 30, power: 'aesthetic', feedback: '小小策展人登場！配色讓整面牆都亮起來了！' },
          { label: '替每幅作品加上作者想說的一句創作小語', score: 30, power: 'thinking', feedback: '作品加上故事說明，觀眾更能讀懂創作巧思！' },
          { label: '和大家一起測量間距、互相遞膠帶完成佈展', score: 30, power: 'teamwork', feedback: '團隊合作讓佈展又快又整齊！獲得合作力徽章。' }
        ]
      },
      {
        id: 'art_3',
        kind: 'choice',
        title: '《遇見大未來》藝術策展共創',
        photo: 'assets/photos/art_exhibit.jpg',
        photoCaption: '把蝴蝶與環境主題的作品布置成展覽主視覺牆',
        story: '美術教室正在為《遇見大未來》特展製作環境主題拼貼牆！你想在牆上留下什麼訊息？',
        options: [
          { label: '畫一隻乘風飛翔的大蝴蝶，寫上「守護家園」', score: 30, power: 'aesthetic', feedback: '美麗又充滿力量！獲得美感力徽章。' },
          { label: '設計一個互動小牌子，邀請看展同學分享環保行動', score: 30, power: 'character', feedback: '把藝術變成愛護地球的行動！獲得品德力徽章。' }
        ]
      },
      {
        id: 'art_4',
        kind: 'pick',
        title: '刷印前處理版面細節・專注工序',
        photo: 'assets/photos/extra-20261212/v4-07-04.jpg',
        photoCaption: '在刷印前仔細檢查並整理版畫版面的每一處細節',
        story: '準備正式刷印前，要先檢查刻好的版面！請選出「2 個」讓版畫線條最清楚的好步驟：',
        targetCount: 2,
        items: [
          { id: 'a', label: '🔍 仔細清理版面細屑，確認線條凹凸分明', correct: true },
          { id: 'b', label: '🧽 印完後把工具與桌面整理乾淨再交給下一組', correct: true },
          { id: 'c', label: '💥 急著把油墨倒一大坨在紙上亂抹', correct: false },
          { id: 'd', label: '🙈 連印紙歪了都沒對齊就直接用力壓', correct: false }
        ],
        successReward: { score: 35, power: 'aesthetic', feedback: '細心又專業！你的版畫作品細節超級銳利漂亮！' },
        partialReward: { score: 20, power: 'character', feedback: '印前清細節、印後收工具，就能做出質感滿分的版畫喔！' }
      },
      {
        id: 'art_5',
        kind: 'choice',
        title: '小小策展助理・細看裝框作品',
        photo: 'assets/photos/extra-20261212/v4-06-07.jpg',
        photoCaption: '拆封近看展覽畫作，細心檢查準備上架展示',
        story: '展覽畫作剛送到學校！大家圍在保護墊旁仔細拆封檢查，你會怎麼協助團隊？',
        options: [
          { label: '雙手輕扶畫框邊緣，提醒大家別摸到畫作表面', score: 35, power: 'character', feedback: '超有美術館專業精神！作品完好無缺，獲得品德力徽章。' },
          { label: '細看畫作構圖與筆觸，先記下等會導覽想介紹的亮點', score: 30, power: 'aesthetic', feedback: '眼光好敏銳！你已經準備好當小小導覽員了！' }
        ]
      },
      {
        id: 'art_6',
        kind: 'choice',
        title: '讀懂名畫與解說牌・《遇見大未來》賞析',
        photo: 'assets/photos/extra-20261212/v4-06-01.jpg',
        photoCaption: '《遇見大未來》展場中並列呈現的畫作與主題解說板',
        story: '畫架上同時展示著畫作與解說文字，探討人類與地球的未來。看展時你最想先做什麼？',
        options: [
          { label: '先看畫作猜猜畫家想說的故事，再對照解說板驗證想法', score: 35, power: 'thinking', feedback: '先觀察再對照思考，是最高階的看展方法！獲得思考力徽章。' },
          { label: '和身邊同學交換彼此從畫裡找到的不同細節', score: 30, power: 'teamwork', feedback: '兩雙眼睛一起看展，發現了更多精彩巧思！獲得合作力徽章。' }
        ]
      }
    ],

    // 5. 南和圖書室（6 事件，全部採用 6 張不同真實圖書室活動照！）
    library: [
      {
        id: 'lib_1',
        kind: 'choice',
        title: '「閱讀幸福」圍坐共讀討論',
        photo: 'assets/photos/lib_discuss.jpg',
        photoCaption: '圍坐在「閱讀幸福」牆下，從一本繪本開始討論',
        story: '大下課來到圖書室，大家正圍坐在一起翻讀繪本、熱烈討論故事結局！你會怎麼參與？',
        options: [
          { label: '仔細傾聽同學的想法，再補充自己發現的書頁細節', score: 30, power: 'thinking', feedback: '會聽也會想，是最棒的思辨讀者！獲得思考力徽章。' },
          { label: '主動把精彩書頁轉向大家，邀請害羞的同學一起看', score: 30, power: 'teamwork', feedback: '溫暖的分享讓每個人都融入故事裡！獲得合作力徽章。' },
          { label: '看完書後主動把繪本照編號排回書架', score: 25, power: 'character', feedback: '愛惜圖書的好習慣讓下一位讀者更方便！獲得品德力徽章。' }
        ]
      },
      {
        id: 'lib_2',
        kind: 'choice',
        title: '把故事場景用立體道具搬上桌！',
        photo: 'assets/photos/lib_props.jpg',
        photoCaption: '在圖書室用精緻立體紙雕道具重現故事場景',
        story: '老師把超精緻的立體故事場景搬上圖書室長桌！你想怎麼用這些道具說一段南和故事？',
        options: [
          { label: '幫角色配音，演一段生動的圖書館小劇場', score: 30, power: 'aesthetic', feedback: '全場掌聲不斷！你的表現力超強，獲得美感力徽章。' },
          { label: '設計三個藏在場景裡的小線索，讓大家找答案', score: 30, power: 'thinking', feedback: '動腦設計謎題讓閱讀變得像尋寶！獲得思考力徽章。' }
        ]
      },
      {
        id: 'lib_3',
        kind: 'choice',
        title: '圍坐圖書室・大下課聽故事時間',
        photo: 'assets/photos/extra-20261212/v4-05-02.jpg',
        photoCaption: '孩子們圍坐在圖書室桌旁，專注地一起聽故事',
        story: '大下課說故事時間開始了，大家圍坐在滿牆繪本前，聽著精彩的故事轉折！你會怎麼回應？',
        options: [
          { label: '專心聽完後舉手提出一個「如果我是主角…」的好問題', score: 35, power: 'thinking', feedback: '換位思考讓故事變得更深刻！獲得思考力徽章。' },
          { label: '把旁邊空出的小椅子讓給剛走進來的低年級同學', score: 30, power: 'character', feedback: '體貼禮讓讓圖書室處處充滿溫暖！獲得品德力徽章。' }
        ]
      },
      {
        id: 'lib_4',
        kind: 'choice',
        title: '小小說書人・把繪本朝向同學分享',
        photo: 'assets/photos/extra-20261212/v4-05-03.jpg',
        photoCaption: '把打開的繪本朝向同學，邊看插畫邊說故事',
        story: '今天輪到你擔任圖書室小小說書人！面對滿懷期待的同學，你打算怎麼說故事？',
        options: [
          { label: '把書頁穩穩面向大家，用生動語氣搭配插畫細節講解', score: 35, power: 'aesthetic', feedback: '大家眼睛都發亮了！你是超有魅力的小小說書人！' },
          { label: '在關鍵情節停下來問大家「猜猜下一頁會發生什麼事？」', score: 30, power: 'teamwork', feedback: '互動滿滿，全桌同學都搶著發表想法！獲得合作力徽章。' }
        ]
      },
      {
        id: 'lib_5',
        kind: 'quiz',
        title: '整理桌上閱讀紀錄・圖書室找書達人',
        photo: 'assets/photos/extra-20261212/v4-05-04.jpg',
        photoCaption: '在圖書室桌上把讀到的內容整理成圖文紀錄',
        story: '讀完繪本、在桌上整理閱讀筆記後，想再找一本「台灣蝴蝶百科」來補充資料，應該怎麼找最快？',
        options: [
          { label: '到自然科學／生物圖鑑區，或查看書背上的分類索書號', correct: true, score: 35, power: 'thinking', feedback: '沒錯！學會看分類號，就能像圖書館達人一樣秒速找到好書！' },
          { label: '只憑運氣從第一排書架一本一本翻到最後', correct: false, score: 15, power: 'thinking', feedback: '雖然也能發現意外好書，但看分類號或自然科學區會快很多喔！' }
        ]
      },
      {
        id: 'lib_6',
        kind: 'pick',
        title: '同桌共讀翻頁・圖書室幸福守則',
        photo: 'assets/photos/extra-20261212/v4-05-07.jpg',
        photoCaption: '同學圍在圖書室桌邊，跟著分享者一起欣賞書頁',
        story: '同桌一起翻看繪本真開心！請選出「2 個」讓大家都舒服的圖書室好禮儀：',
        targetCount: 2,
        items: [
          { id: 'a', label: '🤫 輕聲細語討論，不影響旁邊專心看書的同學', correct: true },
          { id: 'b', label: '📖 輕輕翻頁、不把書頁折角，看完照原位放回', correct: true },
          { id: 'c', label: '🍪 邊看繪本邊在書桌旁吃餅乾掉屑屑', correct: false },
          { id: 'd', label: '🏃 在書架之間玩你追我跑', correct: false }
        ],
        successReward: { score: 35, power: 'character', feedback: '溫柔愛書又體貼他人，圖書室因為有你更幸福！' },
        partialReward: { score: 20, power: 'character', feedback: '記住輕聲細語、愛惜書頁，就能當個優雅的小讀者！' }
      }
    ],

    // 6. 中廊探索站（5 事件，全部採用真實走廊／中廊／展場照）
    corridor: [
      {
        id: 'cor_1',
        kind: 'choice',
        title: '下課走廊望遠凝視・護眼行動',
        photo: 'assets/photos/corridor_eyes.jpg',
        photoCaption: '老師帶著學生走到走廊望向遠方翠綠山巒讓眼睛休息',
        story: '下課鐘響！老師邀請大家走出教室，到走廊望向遠方綠樹和山景。你決定怎麼照顧眼睛？',
        options: [
          { label: '和同學一起指著遠方大樹，看遠放鬆滿 10 分鐘', score: 30, power: 'health', feedback: '雙眼立刻舒緩明亮！獲得健康力徽章。' },
          { label: '順便提醒還在低頭看書的同學「一起出來望遠吧！」', score: 30, power: 'teamwork', feedback: '把健康習慣分享給朋友超貼心！獲得合作力徽章。' }
        ]
      },
      {
        id: 'cor_2',
        kind: 'chance',
        title: '中廊蝴蝶彩繪牆・校園機會卡！',
        photo: 'assets/photos/extra-20261212/campus-corridor-north.jpg',
        photoCaption: '彩繪著可愛蝴蝶與畫架的南和中廊，望出去就是操場',
        story: '穿過彩繪蝴蝶牆的中廊時，你在展示架旁發現一張閃亮亮的「校園機會卡」，快抽出來看看！'
      },
      {
        id: 'cor_3',
        kind: 'pick',
        title: '洗手台健康站・正確洗手五步驟',
        photo: 'assets/photos/health_wash.jpg',
        photoCaption: '在走廊洗手台練習正確洗手步驟',
        story: '運動完與午餐前都要好好洗手！請選出「2 個」正確的「洗手與節水好習慣」：',
        targetCount: 2,
        items: [
          { id: 'a', label: '🫧 用肥皂搓洗掌心、指縫與指尖至少 20 秒', correct: true },
          { id: 'b', label: '💧 搓泡泡時先關小水龍頭，沖洗完再關緊', correct: true },
          { id: 'c', label: '💨 隨便沾一下水甩一甩就算洗好了', correct: false },
          { id: 'd', label: '🌊 離開時讓水龍頭繼續開著流', correct: false }
        ],
        successReward: { score: 35, power: 'health', feedback: '乾淨又節約用水！你是南和健康與品德雙料小達人！' },
        partialReward: { score: 20, power: 'health', feedback: '記得搓洗 20 秒並隨手關水喔，健康又環保！' }
      },
      {
        id: 'cor_4',
        kind: 'quiz',
        title: '中廊特色布告欄・護眼密碼 3010',
        photo: 'assets/photos/extra-20261212/campus-corridor-south.jpg',
        photoCaption: '掛滿特色布告欄與 NH 蝴蝶壁畫的南和中廊',
        story: '中廊的健康布告欄提醒大家「用眼 3010」口訣，請問 30 和 10 分別代表什麼意思？',
        options: [
          { label: '近距離用眼 30 分鐘，就要休息並望遠 10 分鐘', correct: true, score: 35, power: 'health', feedback: '完全答對！每天落實 3010，讓眼睛永遠亮晶晶！' },
          { label: '連續看平板 30 小時，再睡 10 分鐘', correct: false, score: 15, power: 'health', feedback: '哈哈那眼睛會太累囉！是「用眼 30 分鐘、休息望遠 10 分鐘」喔！' }
        ]
      },
      {
        id: 'cor_5',
        kind: 'chance',
        title: '開幕日展場一角・幸運機會卡！',
        photo: 'assets/photos/extra-20261212/v4-06-14.jpg',
        photoCaption: '《遇見大未來》開幕日精心布置的校內展場一角',
        story: '你在校內特展的蘭花與手冊桌旁發現一張「南和校園機會卡」，快打開看看吧！'
      }
    ],

    // 7. 下操場（5 事件，全部為真實下操場活動與場地照）
    lower_field: [
      {
        id: 'lf_1',
        kind: 'timing',
        title: '下操場跳繩・節奏連跳挑戰！',
        photo: 'assets/photos/sports_jumprope.jpg',
        photoCaption: '在陽光下的南和下操場一起練習跳繩',
        story: '甩繩、起跳！跟著節奏在游標進入正中央黃金區或綠色起跳區時按下【漂亮起跳】，挑戰連續跳繩！',
        actionLabel: '🪢 抓準節奏起跳！',
        speed: 1.1,
        successReward: { score: 35, power: 'health', feedback: '咻咻咻連跳成功！節奏感超棒，獲得健康力徽章！' },
        normalReward: { score: 20, power: 'health', feedback: '流點汗好舒暢！持續練習就能越跳越多下喔！' }
      },
      {
        id: 'lf_2',
        kind: 'choice',
        title: '操場團體遊戲・氣球接力不落地',
        photo: 'assets/photos/sports_group.jpg',
        photoCaption: '在南和下操場分組進行歡樂的團體活動',
        story: '下操場上正在進行分組合作遊戲，氣球隨風飄了過來！你會怎麼和隊友配合？',
        options: [
          { label: '大聲喊出「我來接！」避免隊友撞在一起', score: 30, power: 'teamwork', feedback: '默契溝通滿分！安全又順利接住氣球，獲得合作力徽章。' },
          { label: '鼓勵剛漏接的隊友「沒關係，我們再試一次！」', score: 30, power: 'character', feedback: '正向鼓勵讓全隊士氣大增！獲得品德力徽章。' }
        ]
      },
      {
        id: 'lf_3',
        kind: 'choice',
        title: '晨間運動・全校動起來！',
        photo: 'assets/photos/sports_morning.jpg',
        photoCaption: '早晨的南和下操場，一起伸展活動身體',
        story: '清新的早晨陽光灑滿藍綠球場，全校一起做晨間暖身操！你最想加強哪個暖身動作？',
        options: [
          { label: '確實伸展雙手與腿部，預防運動拉傷', score: 25, power: 'health', feedback: '暖身做得確實，整天都精力充沛！獲得健康力徽章。' },
          { label: '跟著節拍幫低年級學弟妹一起帶動作', score: 30, power: 'teamwork', feedback: '熱心帶領讓大家越動越開心！獲得合作力徽章。' }
        ]
      },
      {
        id: 'lf_4',
        kind: 'choice',
        title: '下操場彩繪司令台・朝會與頒獎時刻',
        photo: 'assets/photos/extra-20261212/campus-lower-field-stage.jpg',
        photoCaption: '背倚翠綠山坡、色彩繽紛的下操場司令台',
        story: '全校集合在下操場司令台前參加兒童朝會，表揚潔牙之星與閱讀小達人！站在台下的你會怎麼做？',
        options: [
          { label: '挺胸站好專心聆聽，並熱情替上台領獎的同學鼓掌', score: 30, power: 'character', feedback: '大方替別人喝采是最棒的風度！獲得品德力徽章。' },
          { label: '欣賞司令台上色彩鮮明的手繪壁畫，記下喜歡的圖案', score: 25, power: 'aesthetic', feedback: '司令台上的彩繪讓整個操場更活潑了！獲得美感力徽章。' }
        ]
      },
      {
        id: 'lf_5',
        kind: 'pick',
        title: '下操場球場側畔・團體運動守則',
        photo: 'assets/photos/extra-20261212/campus-court-side.jpg',
        photoCaption: '藍紅相間的下操場球場與校舍雙側階梯',
        story: '體育課要在下操場進行分組競賽！請選出「2 個」讓大家安全又盡興的秘訣：',
        targetCount: 2,
        items: [
          { id: 'a', label: '🗣️ 隊友間互相喊聲提醒，保持默契不碰撞', correct: true },
          { id: 'b', label: '👟 綁緊鞋帶、暖身完再開始全力跑跳', correct: true },
          { id: 'c', label: '⚡ 故意把球踢到樓梯口不撿回來', correct: false },
          { id: 'd', label: '😤 輸了一局就氣呼呼不跟隊友說話', correct: false }
        ],
        successReward: { score: 35, power: 'teamwork', feedback: '安全又有運動家精神！全班玩得超開心！' },
        partialReward: { score: 20, power: 'health', feedback: '綁好鞋帶、互相提醒，球場活動就會又安全又好玩！' }
      }
    ],

    // 8. 上操場（5 事件，全部為真實上操場跑道與籃球場照）
    upper_field: [
      {
        id: 'uf_1',
        kind: 'timing',
        title: '紅藍跑道・蹲踞式起跑衝刺！',
        photo: 'assets/photos/sports_sprint.jpg',
        photoCaption: '在上操場跑道上專注練習蹲踞式起跑姿勢',
        story: '各就各位、預備——請盯緊發令條，在游標進入正中央黃金區或綠色起跑區時按下【全力起跑】！',
        actionLabel: '🏁 鳴槍起跑！',
        speed: 1.2,
        successReward: { score: 40, power: 'health', feedback: '超完美的起跑反應！如風一般衝出起跑線，獲得健康力徽章！' },
        normalReward: { score: 20, power: 'health', feedback: '勇敢邁開腳步衝向終點，運動家精神滿分！' }
      },
      {
        id: 'uf_2',
        kind: 'choice',
        title: '晴日跑道・大隊接力與立定跳遠',
        photo: 'assets/photos/track_sunny.webp',
        photoCaption: '晴空下色彩亮眼的南和上操場紅藍跑道',
        story: '縣運與校內體育競賽即將開跑！今天在上操場練習，你想挑戰哪個項目？',
        options: [
          { label: '練習接力棒傳接，和隊友培養不掉棒默契', score: 30, power: 'teamwork', feedback: '流暢交棒！團隊速度瞬間提升，獲得合作力徽章。' },
          { label: '練習立定跳遠，擺動雙臂跳出個人新紀錄', score: 30, power: 'health', feedback: '跳出漂亮弧線！突破自己超有成就感，獲得健康力徽章。' },
          { label: '練習結束後主動把三角錐與器材收整齊', score: 25, power: 'character', feedback: '負責又貼心！獲得品德力徽章。' }
        ]
      },
      {
        id: 'uf_3',
        kind: 'choice',
        title: '操場林影・賽後緩和與補水',
        photo: 'assets/photos/playground_trees.webp',
        photoCaption: '上操場旁的濃蔭樹影與涼爽微風',
        story: '跑完步滿頭大汗，來到上操場樹蔭下休息！下列哪個恢復步驟最專業？',
        options: [
          { label: '慢慢走一圈緩和心跳，再小口補充溫開水', score: 30, power: 'health', feedback: '超標準的運動保健觀念！獲得健康力徽章。' },
          { label: '幫剛跑完的夥伴遞毛巾、一起分享練習心得', score: 30, power: 'teamwork', feedback: '暖心隊友讓運動更開心！獲得合作力徽章。' }
        ]
      },
      {
        id: 'uf_4',
        kind: 'timing',
        title: '紅藍彎道加速・過彎平衡挑戰！',
        photo: 'assets/photos/extra-20261212/campus-running-track-curve.jpg',
        photoCaption: '綠蔭環繞的上操場紅藍雙色跑道彎道',
        story: '跑到大隊接力最關鍵的紅藍彎道！身體微傾、擺臂加速，抓準黃金完美區按下【順暢過彎】！',
        actionLabel: '💨 順暢加速過彎！',
        speed: 1.15,
        successReward: { score: 35, power: 'health', feedback: '超流暢的彎道加速！順利交棒給下一棒隊友，獲得健康力徽章！' },
        normalReward: { score: 20, power: 'health', feedback: '穩穩跑完彎道不跌倒，也很厲害喔！' }
      },
      {
        id: 'uf_5',
        kind: 'choice',
        title: '上操場籃球場・團隊傳球與投籃',
        photo: 'assets/photos/extra-20261212/campus-upper-field-basketball.jpg',
        photoCaption: '陽光灑落的上操場籃球場與山巒背景',
        story: '來到上操場籃球場分組打三對三！你運球來到籃下，發現空檔的隊友正揮手要球，你會怎麼選？',
        options: [
          { label: '妙傳給空檔隊友投籃，一起擊掌慶祝得分', score: 35, power: 'teamwork', feedback: '絕妙助攻！團隊籃球最熱血，獲得合作力徽章。' },
          { label: '賽後主動把籃球收進球車，並和對手握手說謝謝指教', score: 30, power: 'character', feedback: '勝不驕敗不餒的運動家精神！獲得品德力徽章。' }
        ]
      }
    ],

    // 9. 水生池與生態角（5 事件）
    pond: [
      {
        id: 'pond_1',
        kind: 'choice',
        title: '遠山與校舍・生態角落速寫',
        photo: 'assets/photos/campus_hills.webp',
        photoCaption: '遠山層巒與南和校舍構成的寧靜風景',
        story: '來到上操場旁的水生池生態角，遠方山巒清晰可見，水面映著藍天。你想在這裡做什麼？',
        options: [
          { label: '靜靜觀察水生植物浮葉與小魚游動的模樣', score: 30, power: 'thinking', feedback: '細心觀察發現了池塘裡的小生態系！獲得思考力徽章。' },
          { label: '聽風聲與鳥叫，用三句話寫下一首校園小詩', score: 30, power: 'aesthetic', feedback: '好有詩意的南和風景！獲得美感力徽章。' }
        ]
      },
      {
        id: 'pond_2',
        kind: 'chance',
        title: '水生池畔・樹梢晴空的驚喜卡！',
        photo: 'assets/photos/campus_sky.webp',
        photoCaption: '抬頭望向水生池畔的樹梢晴空與清風',
        story: '站在水生池畔仰望藍天，一隻蜻蜓輕輕飛過！旁邊的木牌上夾著一張「校園機會卡」，快翻開看看吧！'
      },
      {
        id: 'pond_3',
        kind: 'quiz',
        title: '生態池守護小知識',
        photo: 'assets/photos/eco_carnivorous.jpg',
        photoCaption: '用心認識植物與水生棲地的平衡',
        story: '為了讓南和的水生池保持清澈健康、不變成病媒蚊溫床，我們應該怎麼守護它？',
        options: [
          { label: '不亂丟垃圾、不任意放生外來魚種，並定期巡查水質', correct: true, score: 35, power: 'character', feedback: '答對了！維護原生平衡與清潔，水生池才會生機勃勃！' },
          { label: '把吃剩的零食丟進池裡餵魚', correct: false, score: 15, power: 'character', feedback: '零食會汙染水質喔！保持池水乾淨才是最好的照顧。' }
        ]
      },
      {
        id: 'pond_4',
        kind: 'choice',
        title: '走出教室・近看校園大樹與植物',
        photo: 'assets/photos/extra-20261212/v4-02-10.jpg',
        photoCaption: '走出教室仔細觸摸與觀察校園大樹與植物紋理',
        story: '自然課走出教室，老師帶大家近距離觀察校園樹木的樹皮紋路與葉脈！你有什麼新發現？',
        options: [
          { label: '輕輕摸摸樹皮粗糙的質感，猜猜大樹已經幾歲了', score: 30, power: 'thinking', feedback: '用五感認識自然最生動！獲得思考力徽章。' },
          { label: '提醒身邊同學「輕輕看就好，不要剝下樹皮喔！」', score: 30, power: 'character', feedback: '溫柔守護大樹的生命！獲得品德力徽章。' }
        ]
      },
      {
        id: 'pond_5',
        kind: 'pick',
        title: '水岸自然課・安全與保育雙滿分',
        photo: 'assets/photos/extra-20261212/campus-garden-plant.jpg',
        photoCaption: '用心照護的校園生態植栽角落',
        story: '自然課來到水生池與生態角觀察植物！請選出「2 個」最棒的戶外觀察守則：',
        targetCount: 2,
        items: [
          { id: 'a', label: '🦶 站穩在池畔步道上觀察，不攀爬護欄或踩滑石', correct: true },
          { id: 'b', label: '🔍 用放大鏡細看水生植物與小生物，不隨意撈走', correct: true },
          { id: 'c', label: '🪨 把大石頭丟進池裡看水花有多高', correct: false },
          { id: 'd', label: '🏃 在潮濕的池邊互相推擠打鬧', correct: false }
        ],
        successReward: { score: 35, power: 'character', feedback: '安全又尊重自然生命，是最棒的南和生態小守護員！' },
        partialReward: { score: 20, power: 'character', feedback: '池邊觀察要站穩安全位置、溫柔對待水中小生物喔！' }
      }
    ],

    // 10. 遊戲器材與社團區（6 事件，加入烏克麗麗社團＋彩虹廊道！）
    playground_club: [
      {
        id: 'club_1',
        kind: 'choice',
        title: '週四昆蟲社・近距離觀察盒探索',
        photo: 'assets/photos/club_insect.jpg',
        photoCaption: '昆蟲社團圍著觀察盒，從近處細看甲蟲與昆蟲特徵',
        story: '週四社團時間到了！昆蟲社的桌上放著觀察盒，裡頭有神奇的昆蟲朋友！你最想研究什麼？',
        options: [
          { label: '數一數牠有幾隻腳、觸角長什麼樣子，記下特徵', score: 30, power: 'thinking', feedback: '昆蟲都有六隻腳與頭胸腹三部分！觀察超精準，獲得思考力徽章。' },
          { label: '和同桌夥伴輪流看，確保每個人都能看得清楚', score: 30, power: 'teamwork', feedback: '懂得禮讓分享，社團氣氛超融洽！獲得合作力徽章。' },
          { label: '觀察完畢輕輕把牠送回合適棲地，說聲謝謝', score: 30, power: 'character', feedback: '尊重每一個小小生命！獲得品德力徽章。' }
        ]
      },
      {
        id: 'club_2',
        kind: 'choice',
        title: '彩虹遮陽廊道・遊戲器材安全排隊',
        photo: 'assets/photos/extra-20261212/campus-playground-canopy.jpg',
        photoCaption: '七彩透光遮陽廊道與歡樂的遊戲器材區',
        story: '穿過繽紛的彩虹廊道來到遊戲器材區，好多低年級同學也想玩溜滑梯！你會怎麼做？',
        options: [
          { label: '主動排隊禮讓小弟弟小妹妹先玩，幫忙注意安全', score: 30, power: 'character', feedback: '大哥哥大姊姊的風範滿分！獲得品德力徽章。' },
          { label: '約朋友一起設計「不推擠」的創意闖關路線', score: 30, power: 'teamwork', feedback: '安全又好玩的課間遊戲！獲得合作力徽章。' }
        ]
      },
      {
        id: 'club_3',
        kind: 'timing',
        title: '烏克麗麗社團・跟著示範刷出好節奏！',
        photo: 'assets/photos/extra-20261212/v4-07-05.jpg',
        photoCaption: '藝術深耕烏克麗麗課，先看老師示範再練習持琴與節奏',
        story: '叮咚！烏克麗麗課開始囉！看準老師的節拍，在游標滑入正中央黃金區或綠色區時按下【輕快刷弦】！',
        actionLabel: '🎸 刷出清脆和弦！',
        speed: 1.0,
        successReward: { score: 35, power: 'aesthetic', feedback: '琴聲清脆又準確！全班都跟著你的節拍點頭打拍子！' },
        normalReward: { score: 20, power: 'aesthetic', feedback: '抓到持琴感覺了！多練幾次一定越來越順手！' }
      },
      {
        id: 'club_4',
        kind: 'choice',
        title: '高年級分組練琴・互相切磋指法',
        photo: 'assets/photos/extra-20261212/v4-07-06.jpg',
        photoCaption: '分組練習烏克麗麗，老師走到桌邊個別指導指法',
        story: '分組練琴時，有個轉換和弦特別容易按歪！老師走過來指導後，你會怎麼練得更穩？',
        options: [
          { label: '放慢速度反覆練習換指，和同桌夥伴互相聽音準', score: 35, power: 'teamwork', feedback: '同儕一起練琴進步超快！獲得合作力徽章。' },
          { label: '在樂譜上用色筆標出難按的和弦提醒自己', score: 30, power: 'thinking', feedback: '懂得拆解難點找方法，學習超有效率！獲得思考力徽章。' }
        ]
      },
      {
        id: 'club_5',
        kind: 'quiz',
        title: '昆蟲社快問快答・誰是真正的昆蟲？',
        photo: 'assets/photos/club_insect.jpg',
        photoCaption: '在昆蟲社仔細觀察甲蟲的構造特徵',
        story: '昆蟲社老師拿出自然圖片考考大家！請問下列哪一項特徵是所有「昆蟲」都擁有的？',
        options: [
          { label: '身體分為頭、胸、腹三部分，而且有 6 隻腳', correct: true, score: 35, power: 'thinking', feedback: '答對了！像蜘蛛有 8 隻腳就不是昆蟲喔，你太專業了！' },
          { label: '全部都有 8 隻腳而且住在水底', correct: false, score: 15, power: 'thinking', feedback: '8 隻腳的是蜘蛛喔！昆蟲是頭胸腹三部分＋6 隻腳！' }
        ]
      },
      {
        id: 'club_6',
        kind: 'choice',
        title: '彩虹廊道下・邀請新同學一起玩',
        photo: 'assets/photos/extra-20261212/campus-playground-canopy.jpg',
        photoCaption: '陽光透過彩虹遮陽棚灑下斑斕色彩的校園一角',
        story: '下課十分鐘，有位剛轉學來的新同學在彩虹廊道旁看大家玩。你會怎麼做？',
        options: [
          { label: '主動微笑走過去，邀請他一起加入這回合的遊戲', score: 35, power: 'teamwork', feedback: '溫暖的一句邀請，讓他瞬間融入南和大家庭！獲得合作力徽章。' },
          { label: '帶他認識遊戲器材區與旁邊的和童農場，當他的小嚮導', score: 30, power: 'character', feedback: '友善又熱心！獲得品德力徽章。' }
        ]
      }
    ],

    // 11. 和童農場（6 事件，全部為真實和童農場農作與採收清洗照！）
    hetong_farm: [
      {
        id: 'farm_1',
        kind: 'choice',
        title: '三年級向日葵菜圃・陽光下的守護',
        photo: 'assets/photos/farm_sunflower.webp',
        photoCaption: '和童農場裡朝著陽光綻放的三年級向日葵',
        story: '走進和童農場，三年級種下的向日葵正開出金黃花朵！今天輪到你擔任「農場值日生」，你會先做什麼？',
        options: [
          { label: '摸摸土壤乾濕度，適量澆水並幫小苗拔除雜草', score: 30, power: 'character', feedback: '細心照護讓向日葵長得更高更壯！獲得品德力徽章。' },
          { label: '量量看今天又長高幾公分，寫進食農觀察日記', score: 30, power: 'thinking', feedback: '持續紀錄就是最棒的科學探索！獲得思考力徽章。' }
        ]
      },
      {
        id: 'farm_2',
        kind: 'choice',
        title: '戴上斗笠・一起整理和童農場土地',
        photo: 'assets/photos/farm_soil.jpg',
        photoCaption: '戴上斗笠跟著示範一起整理和童農場的土地',
        story: '食農課開工囉！大家戴上防曬斗笠蹲在菜畦旁鬆土、撿石頭。你和夥伴怎麼分工？',
        options: [
          { label: '一人鬆土、一人撿小石塊，合作把菜畦整理得鬆軟整齊', score: 35, power: 'teamwork', feedback: '團結力量大！菜畦一下子就準備好播種了，獲得合作力徽章！' },
          { label: '仔細觀察泥土裡的蚯蚓，認識牠怎麼幫土壤透氣', score: 30, power: 'thinking', feedback: '蚯蚓是農場最棒的天然鬆土師！獲得思考力徽章。' }
        ]
      },
      {
        id: 'farm_3',
        kind: 'pick',
        title: '走進菜畦・認識四季蔬果',
        photo: 'assets/photos/farm_beds.jpg',
        photoCaption: '插滿作物名牌、綠意盎然的和童農場菜畦',
        story: '和童農場種了好多不同作物！請選出「2 個」友善土地的「食農好行動」：',
        targetCount: 2,
        items: [
          { id: 'a', label: '🌱 依照季節種植當季蔬菜，減少農藥使用', correct: true },
          { id: 'b', label: '🥗 珍惜親手種出的食物，午餐不挑食不浪費', correct: true },
          { id: 'c', label: '🥾 直接踩在剛發芽的小菜苗上抄近路', correct: false },
          { id: 'd', label: '🗑️ 把塑膠包裝隨手丟在菜園土裡', correct: false }
        ],
        successReward: { score: 35, power: 'character', feedback: '超棒！從產地到餐桌，懂得感恩土地就是最美的食農素養！' },
        partialReward: { score: 20, power: 'character', feedback: '記住喔：愛護小苗、吃當季、不浪費，都是友善土地的好行動！' }
      },
      {
        id: 'farm_4',
        kind: 'choice',
        title: '幫小樹與菜苗澆水照護',
        photo: 'assets/photos/farm_water.jpg',
        photoCaption: '蹲在樹苗旁小心替剛種下的植物澆水',
        story: '剛種下的小苗需要水分，但澆太多又怕爛根。你會怎麼照顧它？',
        options: [
          { label: '慢慢把水澆在植物根部周圍，讓土壤均勻吸飽水', score: 30, power: 'health', feedback: '溫柔又正確的澆水方式！植物也跟著充滿活力！' },
          { label: '和夥伴輪流提水壺，輪流記錄澆水日期', score: 30, power: 'teamwork', feedback: '分工照顧讓每株小苗都有人關心！獲得合作力徽章。' }
        ]
      },
      {
        id: 'farm_5',
        kind: 'timing',
        title: '走入菜園・溫柔採收長大的作物！',
        photo: 'assets/photos/extra-20261212/v4-04-04.jpg',
        photoCaption: '師生一起走進和童菜園，看看長大成熟的作物',
        story: '菜園裡的蘿蔔成熟囉！收成時力道太猛會把莖葉拉斷，太輕又拔不起來。抓準黃金完美區按下【輕巧採收】！',
        actionLabel: '🥕 穩穩採收新鮮作物！',
        speed: 0.95,
        successReward: { score: 35, power: 'health', feedback: '哇！完整又新鮮的白蘿蔔收成成功，準備帶去水槽清洗囉！' },
        normalReward: { score: 20, power: 'teamwork', feedback: '泥土好紮實！和同學一起幫忙就順利採收起來了！' }
      },
      {
        id: 'farm_6',
        kind: 'choice',
        title: '農場水槽清洗・分工處理新鮮蘿蔔',
        photo: 'assets/photos/extra-20261212/v4-04-05.jpg',
        photoCaption: '把和童農場採收的蘿蔔帶到水槽，大家分工清洗泥土',
        story: '剛拔起來的蘿蔔沾滿了黑黑的泥土，大家圍在水槽旁準備清洗！你會怎麼分工合作？',
        options: [
          { label: '一人沖洗泥土、一人輕輕刷乾淨再排整齊放進菜籃', score: 35, power: 'teamwork', feedback: '分工合作又快又乾淨，蘿蔔白白胖胖好誘人！獲得合作力徽章。' },
          { label: '記得用小水流仔細搓洗，清洗完把泥土清乾淨不堵塞排水孔', score: 30, power: 'character', feedback: '珍惜水資源又愛惜環境！獲得品德力徽章。' }
        ]
      }
    ],

    // 12. 蝴蝶館（5 事件）
    butterfly_house: [
      {
        id: 'bf_1',
        kind: 'choice',
        title: '南和蝶蝶樂・用葉片與圖畫做紀錄',
        photo: 'assets/photos/butterfly_leaf.jpg',
        photoCaption: '用採集的落葉與圖畫記下蝴蝶課的發現',
        story: '走進蝴蝶館，大家正把校園拾獲的落葉貼在筆記本上，彩繪出蝴蝶與食草的故事！你想怎麼創作？',
        options: [
          { label: '把不同形狀的葉片拼成一隻獨一無二的葉脈蝴蝶', score: 30, power: 'aesthetic', feedback: '創意滿點！自然媒材變成超美藝術品，獲得美感力徽章。' },
          { label: '在葉片旁寫下「這是哪種蝴蝶最愛吃的植物」', score: 30, power: 'thinking', feedback: '圖文並茂的觀察筆記超清楚！獲得思考力徽章。' }
        ]
      },
      {
        id: 'bf_2',
        kind: 'quiz',
        title: '蝴蝶的一生・完全變態小挑戰',
        photo: 'assets/photos/butterfly_larva.jpg',
        photoCaption: '觀察蝴蝶成長階段的真實紀錄',
        story: '蝴蝶館的展示牆介紹了蝴蝶神奇的一生！請問蝴蝶成長的四個階段順序是哪一個？',
        options: [
          { label: '卵 → 幼蟲 → 蛹 → 成蟲（蝴蝶）', correct: true, score: 35, power: 'thinking', feedback: '完全答對！蝴蝶屬於完全變態昆蟲，破蛹而出的那一刻最令人感動！' },
          { label: '幼蟲 → 卵 → 成蟲 → 蛹', correct: false, score: 15, power: 'thinking', feedback: '正確順序是「卵 → 幼蟲 → 蛹 → 成蟲」喔！蝶蝶探長送你一張記憶小卡。' }
        ]
      },
      {
        id: 'bf_3',
        kind: 'choice',
        title: '小小蝴蝶導覽員・向外賓介紹南和',
        photo: 'assets/photos/butterfly_green.jpg',
        photoCaption: '在南和蝴蝶棲地旁準備解說導覽',
        story: '有客校小朋友來參觀蝴蝶館！輪到你擔任小小導覽員，你會用什麼方式介紹？',
        options: [
          { label: '微笑開場，帶大家邊看圖鑑邊找戶外真實蝴蝶', score: 35, power: 'teamwork', feedback: '來賓聽得津津有味，直誇南和小朋友好專業！獲得合作力徽章。' },
          { label: '先提醒參觀禮儀「輕聲細語、不捕捉蝴蝶」', score: 30, power: 'character', feedback: '把保育觀念傳遞給更多人，超棒的品德力！' }
        ]
      },
      {
        id: 'bf_4',
        kind: 'pick',
        title: '打造蝴蝶友善家園・該種什麼好？',
        photo: 'assets/photos/extra-20261212/v4-02-06.jpg',
        photoCaption: '在校園裡實際找尋蝴蝶喜愛的蜜源與食草植物',
        story: '想邀請更多蝴蝶來南和蝴蝶館作客！請選出「2 個」最能吸引蝴蝶棲息的友善做法：',
        targetCount: 2,
        items: [
          { id: 'a', label: '🌺 種植豐富的蜜源花朵供成蟲吸蜜', correct: true },
          { id: 'b', label: '🌿 保留食草植物且不噴灑化學農藥', correct: true },
          { id: 'c', label: '🥅 用補蟲網把飛來的蝴蝶全部抓進罐子', correct: false },
          { id: 'd', label: '🧱 把花圃全部鋪成水泥地不留草叢', correct: false }
        ],
        successReward: { score: 35, power: 'character', feedback: '太棒了！有蜜源、有食草又無農藥，蝴蝶自然會天天飛來跳舞！' },
        partialReward: { score: 20, power: 'thinking', feedback: '種蜜源植物、留食草且不噴農藥，就是最棒的蝴蝶友善家園！' }
      },
      {
        id: 'bf_5',
        kind: 'chance',
        title: '蝴蝶館的驚喜觀察卡！',
        photo: 'assets/photos/extra-20261212/v4-02-10.jpg',
        photoCaption: '細心觀察植物與枝幹上的自然生態線索',
        story: '你在蝴蝶館的觀察日誌夾頁裡發現一張「南和校園機會卡」，快打開看看吧！'
      }
    ],

    // 13. 活動中心（8 事件，涵蓋健康小廚師全流程＋客家舞蹈＋藝術季＋廣達游於藝佈展！）
    activity_center: [
      {
        id: 'ac_1',
        kind: 'choice',
        title: '健康小廚師・團隊分工備料趣！',
        photo: 'assets/photos/chef_prep.jpg',
        photoCaption: '戴上口罩與圍裙，健康小廚師分工備料與料理',
        story: '活動中心飄出陣陣香味！「健康小廚師」料理大賽開煮啦，每組要運用新鮮蔬果完成創意健康餐！你負責哪項工作？',
        options: [
          { label: '確實洗手戴口罩，仔細清洗蔬菜與分配食材', score: 30, power: 'health', feedback: '衛生滿分、食材乾淨清爽！獲得健康力徽章。' },
          { label: '和隊友協調炒菜、擺盤與計時，節奏超流暢', score: 35, power: 'teamwork', feedback: '五星級團隊默契！獲得合作力徽章。' }
        ]
      },
      {
        id: 'ac_2',
        kind: 'pick',
        title: '健康小廚師・創意料理擺盤成果桌',
        photo: 'assets/photos/chef_dishes.jpg',
        photoCaption: '用翠綠生菜襯底，把各組完成的健康料理端上成果桌',
        story: '料理完成了，準備端上成果桌分享給全校師生與家長！請選出「2 個」最加分的「健康餐盤秘訣」：',
        targetCount: 2,
        items: [
          { id: 'a', label: '🥬 搭配新鮮生菜與多色蔬果，營養均衡又好看', correct: true },
          { id: 'b', label: '🏷️ 放上菜名與食材介紹小卡，大方分享創作理念', correct: true },
          { id: 'c', label: '🧂 灑進超多鹽巴與含糖醬料蓋掉原味', correct: false },
          { id: 'd', label: '🍟 全部只放炸物，完全不要青菜', correct: false }
        ],
        successReward: { score: 40, power: 'health', feedback: '色香味與營養全滿分！草草料理長頒給你「健康小廚師之星」！' },
        partialReward: { score: 20, power: 'aesthetic', feedback: '多色蔬果配生菜擺盤，不只健康更賞心悅目喔！' }
      },
      {
        id: 'ac_3',
        kind: 'timing',
        title: '藝術季登場・客家舞蹈活力展演！',
        photo: 'assets/photos/hall_hakka_dance.jpg',
        photoCaption: '穿上亮眼表演服，客家舞蹈團隊在活動中心舞台登場',
        story: '音樂響起！換上繽紛表演服走上活動中心大舞台，請跟著節拍抓準黃金區或綠色區按下【整齊舞動】！',
        actionLabel: '💃 跟著節拍登場！',
        speed: 1.1,
        successReward: { score: 40, power: 'aesthetic', feedback: '動作整齊又充滿活力，台下掌聲雷動！獲得美感力徽章！' },
        normalReward: { score: 25, power: 'teamwork', feedback: '勇敢站上舞台和夥伴一起演出就是最棒的表現！' }
      },
      {
        id: 'ac_4',
        kind: 'choice',
        title: '校內藝術季・從觀眾席欣賞展演',
        photo: 'assets/photos/hall_stage.jpg',
        photoCaption: '校內藝術季，師生與來賓在觀眾席欣賞舞台展演與作品',
        story: '活動中心坐滿了師生與家人，舞台上正準備上演精彩節目與感恩演出！坐在觀眾席的你會怎麼參與？',
        options: [
          { label: '專心欣賞演出，在每段表演結束時給予熱烈掌聲', score: 30, power: 'character', feedback: '最棒的觀演禮儀讓台上表演者充滿信心！獲得品德力徽章。' },
          { label: '細細觀察舞台燈光、布景與畫架作品，找出最喜歡的一件', score: 30, power: 'aesthetic', feedback: '你有一雙擅長發現美好的眼睛！獲得美感力徽章。' }
        ]
      },
      {
        id: 'ac_5',
        kind: 'choice',
        title: '惜福健康料理・完成分盤配上小菜',
        photo: 'assets/photos/extra-20261212/v4-04-07.jpg',
        photoCaption: '健康小廚師把完成的蔬果料理細心分盤，搭配清爽小菜與惜福牌',
        story: '熱騰騰的蔬菜料理起鍋囉！桌上擺著「餐餐惜福愛」小立牌，你會怎麼安排最後的分盤？',
        options: [
          { label: '依每人食量平均分盤，把每片青菜都珍惜吃完不浪費', score: 35, power: 'character', feedback: '惜食感恩的心意讓料理更加美味！獲得品德力徽章。' },
          { label: '把紅黃綠三色食材搭配擺放，端上桌就像餐廳名菜', score: 30, power: 'aesthetic', feedback: '色香味俱全，評審老師立刻給滿分！獲得美感力徽章。' }
        ]
      },
      {
        id: 'ac_6',
        kind: 'pick',
        title: '戴上髮帽圍裙・團隊料理衛生守則',
        photo: 'assets/photos/extra-20261212/v4-04-11.jpg',
        photoCaption: '健康小廚師戴上髮帽、口罩與圍裙，專注練習團隊料理',
        story: '開火前的小廚師裝備檢查！請選出「2 個」最專業的團隊烹飪好習慣：',
        targetCount: 2,
        items: [
          { id: 'a', label: '👩‍🍳 戴好髮帽、口罩與圍裙，確保食物乾淨衛生', correct: true },
          { id: 'b', label: '🔥 注意鍋具熱度、拿隔熱手套，大家互相提醒安全', correct: true },
          { id: 'c', label: '🏃 在熱鍋旁邊邊跑邊遞食材', correct: false },
          { id: 'd', label: '🧤 摸完抹布沒洗手就直接抓生菜擺盤', correct: false }
        ],
        successReward: { score: 40, power: 'health', feedback: '超標準的料理衛生與安全觀念！不愧是南和健康小廚師！' },
        partialReward: { score: 20, power: 'teamwork', feedback: '戴齊裝備、小心用火、互相提醒，團隊料理就會既安全又美味！' }
      },
      {
        id: 'ac_7',
        kind: 'choice',
        title: '穿上表演服・排練整齊舞蹈隊形',
        photo: 'assets/photos/extra-20261212/v4-07-10.jpg',
        photoCaption: '穿上亮眼表演服，在活動中心排出整齊的舞蹈隊形',
        story: '上台前最後一次彩排！大家換上繽紛舞衣排成整齊一列，有位夥伴有點緊張怕忘記走位，你會怎麼做？',
        options: [
          { label: '小聲幫他數拍子並給他一個安心的微笑：「跟著我一起轉身！」', score: 35, power: 'teamwork', feedback: '有你在身邊，整個舞團都充滿自信！獲得合作力徽章。' },
          { label: '抬頭挺胸把每個手勢做到最到位，展現練習成果', score: 30, power: 'aesthetic', feedback: '神采飛揚的舞台魅力滿分！獲得美感力徽章。' }
        ]
      },
      {
        id: 'ac_8',
        kind: 'choice',
        title: '師生共同佈展・回看展品陳列動線',
        photo: 'assets/photos/extra-20261212/v4-06-08.jpg',
        photoCaption: '在活動中心沿著走道回看畫架與展品陳列效果',
        story: '《遇見大未來》展場畫架都架好了！退後一步沿著走道回看整體陳列，你發現可以讓觀眾看得更舒服的小地方：',
        options: [
          { label: '把畫架之間的走道拉寬一點，讓輪椅與低年級同學都能輕鬆觀賞', score: 35, power: 'character', feedback: '貼心照顧每一位觀眾的視角，是最溫暖的策展人！獲得品德力徽章。' },
          { label: '調整兩幅畫作的高低與角度，讓燈光不反光、畫面更立體', score: 35, power: 'aesthetic', feedback: '專業策展眼光！展場質感瞬間大升級！獲得美感力徽章。' }
        ]
      }
    ]
  };
})(window);
