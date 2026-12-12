/* =========================================================
   js/quests.js — Nanhe Elementary School 10 Quests, Items,
   Badges, Zones (matching real campus floor plan V2), & 3-Tier Content
   ========================================================= */

window.NanheData = (function () {
  const DIFFICULTY_LABELS = {
    low: '低年級模式 (Beginner)',
    mid: '中年級模式 (Intermediate)',
    high: '高年級模式 (Advanced)'
  };

  // All 10 Campus Zones matching 南和國小校園平面圖V2.png
  // Coordinate system: X: West(-) to East(+), Z: North(-) to South(+)
  const ZONES = {
    gate: {
      id: 'gate',
      zh: '校門口',
      en: 'School Gate',
      icon: '🏫',
      floor: 1,
      pos: { x: 1.9, z: 34.5 },
      spawnPos: { x: 0, z: 37.2 },
      radius: 10,
      learning: 'Hello! Welcome to Nanhe.'
    },
    corridor: {
      id: 'corridor',
      zh: '中廊',
      en: 'Central Corridor',
      icon: '🧭',
      floor: 1,
      pos: { x: 0.9, z: 11.7 },
      spawnPos: { x: 0, z: 15.4 },
      radius: 8,
      learning: 'Go straight. Turn left. / Turn right.'
    },
    library: {
      id: 'library',
      zh: '圖書室',
      en: 'Library',
      icon: '📚',
      floor: 2,
      pos: { x: -6.9, z: 13.6 },
      spawnPos: { x: -5.2, z: 14.1 },
      radius: 9,
      learning: 'Find a blue book.'
    },
    butterfly_pavilion: {
      id: 'butterfly_pavilion',
      zh: '蝴蝶館',
      en: 'Butterfly Pavilion',
      icon: '🦋',
      floor: 1,
      pos: { x: 52.3, z: 15.4 },
      spawnPos: { x: 51.9, z: 18.3 },
      radius: 9,
      learning: 'Wings, legs, antennae'
    },
    butterfly_garden: {
      id: 'butterfly_garden',
      zh: '蝴蝶生態園',
      en: 'Butterfly Garden',
      icon: '🌼',
      floor: 1,
      pos: { x: -52.4, z: 17.8 },
      spawnPos: { x: -51.8, z: 16 },
      radius: 10,
      learning: 'Find three yellow flowers.'
    },
    farm: {
      id: 'farm',
      zh: '和童農場',
      en: 'Hetong Farm',
      icon: '🥕',
      floor: 1,
      pos: { x: 51, z: 3.8 },
      spawnPos: { x: 50.7, z: 3.0 },
      radius: 9,
      learning: 'Carrots, tomatoes, vegetables'
    },
    playground: {
      id: 'playground',
      zh: '下操場',
      en: 'Lower Playground',
      icon: '⚽',
      floor: 1,
      pos: { x: -4, z: -14.5 },
      spawnPos: { x: -3, z: -11.7 },
      radius: 18,
      learning: 'Jump. Run. Catch the ball.'
    },
    health_center: {
      id: 'health_center',
      zh: '健康中心',
      en: 'Health Center',
      icon: '🏥',
      floor: 1,
      pos: { x: -34.7, z: 12.5 },
      spawnPos: { x: -34.7, z: 15.6 },
      radius: 8,
      learning: 'I have a headache.'
    },
    classroom: {
      id: 'classroom',
      zh: '教室',
      en: 'Classroom',
      icon: '✏️',
      floor: 1,
      pos: { x: 8.1, z: 12.5 },
      spawnPos: { x: 7.4, z: 15.5 },
      radius: 9,
      learning: 'Pencil, ruler, notebook'
    },
    activity_center: {
      id: 'activity_center',
      zh: '活動中心',
      en: 'Activity Center',
      icon: '🎤',
      floor: 2,
      pos: { x: 20, z: 13.4 },
      spawnPos: { x: 19.5, z: 14.5 },
      radius: 11,
      learning: 'This is my school.'
    }
  };

  // Inventory Item Catalog
  const ITEMS = {
    blue_book: { id: 'blue_book', zh: '藍色故事書', en: 'Blue Book', icon: '📘', color: 0x2563eb },
    red_book: { id: 'red_book', zh: '紅色故事書', en: 'Red Book', icon: '📕', color: 0xdc2626 },
    green_book: { id: 'green_book', zh: '綠色自然書', en: 'Green Book', icon: '📗', color: 0x16a34a },
    animal_book: { id: 'animal_book', zh: '動物百科', en: 'Animal Book', icon: '📙', color: 0xf59e0b },

    butterfly_guide: { id: 'butterfly_guide', zh: '南和蝴蝶圖鑑', en: 'Butterfly Guide', icon: '🦋', color: 0x38bdf8 },

    yellow_flower: { id: 'yellow_flower', zh: '黃色花朵', en: 'Yellow Flower', icon: '🌼', color: 0xfacc15 },
    red_flower: { id: 'red_flower', zh: '紅色花朵', en: 'Red Flower', icon: '🌺', color: 0xef4444 },
    purple_flower: { id: 'purple_flower', zh: '紫色花朵', en: 'Purple Flower', icon: '🪻', color: 0xa855f7 },

    carrot: { id: 'carrot', zh: '紅蘿蔔', en: 'Carrot', icon: '🥕', color: 0xf97316 },
    tomato: { id: 'tomato', zh: '番茄', en: 'Tomato', icon: '🍅', color: 0xef4444 },
    cabbage: { id: 'cabbage', zh: '高麗菜', en: 'Cabbage', icon: '🥬', color: 0x4ade80 },

    ice_pack: { id: 'ice_pack', zh: '冰敷袋', en: 'Ice Pack', icon: '🧊', color: 0x38bdf8 },
    band_aid: { id: 'band_aid', zh: 'OK繃', en: 'Band-Aid', icon: '🩹', color: 0xfbbf24 },
    water_bottle: { id: 'water_bottle', zh: '溫開水', en: 'Warm Water', icon: '💧', color: 0x60a5fa },

    pencil: { id: 'pencil', zh: '鉛筆', en: 'Pencil', icon: '✏️', color: 0xfacc15 },
    ruler: { id: 'ruler', zh: '直尺', en: 'Ruler', icon: '📏', color: 0x38bdf8 },
    notebook: { id: 'notebook', zh: '筆記本', en: 'Notebook', icon: '📓', color: 0xec4899 },
    eraser: { id: 'eraser', zh: '橡皮擦', en: 'Eraser', icon: '🧽', color: 0xf8fafc }
  };

  // 7 English Achievement Badges
  const BADGES = [
    {
      id: 'campus_guide',
      zh: '校園導遊',
      en: 'Campus Guide',
      icon: '🏫',
      reqQuests: ['gate', 'corridor']
    },
    {
      id: 'library_explorer',
      zh: '閱讀小博士',
      en: 'Book & Study Star',
      icon: '📚',
      reqQuests: ['library', 'classroom']
    },
    {
      id: 'butterfly_expert',
      zh: '蝴蝶專家',
      en: 'Butterfly Expert',
      icon: '🦋',
      reqQuests: ['butterfly_pavilion', 'butterfly_garden']
    },
    {
      id: 'farm_helper',
      zh: '農場助手',
      en: 'Farm Helper',
      icon: '🥕',
      reqQuests: ['farm']
    },
    {
      id: 'active_player',
      zh: '活力運動員',
      en: 'Active Player',
      icon: '⚽',
      reqQuests: ['playground']
    },
    {
      id: 'caring_angel',
      zh: '暖心小天使',
      en: 'Caring Helper',
      icon: '🩺',
      reqQuests: ['health_center']
    },
    {
      id: 'english_master',
      zh: '英語溝通達人',
      en: 'English Communicator',
      icon: '🎤',
      reqQuests: ['activity_center']
    }
  ];

  // Ordered 10 Quests
  const QUEST_ORDER = [
    'gate',
    'corridor',
    'library',
    'butterfly_pavilion',
    'butterfly_garden',
    'farm',
    'playground',
    'health_center',
    'classroom',
    'activity_center'
  ];

  const QUESTS = {
    gate: {
      id: 'gate',
      zoneId: 'gate',
      type: 'dialogue',
      npcName: 'Leo',
      npcRole: '新來的外國小朋友',
      npcAvatar: '👦',
      titleZh: '校門口：歡迎新朋友',
      titleEn: 'School Gate: Welcome Leo!',
      objectiveZh: '在校門口與 Leo 打招呼並歡迎他來到南和國小',
      speakPractice: 'Hello! Welcome to Nanhe Elementary School!',
      tiers: {
        low: {
          en: 'Hi! I am <span class="kw">Leo</span>. Is this Nanhe Elementary School?',
          enPlain: 'Hi! I am Leo. Is this Nanhe Elementary School?',
          zh: '嗨！我是 Leo。這裡是南和國小嗎？',
          visualHint: '👋 提示：選擇「Hello! Welcome to Nanhe.」歡迎他！',
          options: [
            { text: 'Hello! Welcome to Nanhe! 👋', zh: '哈囉！歡迎來到南和國小！', correct: true },
            { text: 'Goodbye! See you! 👋', zh: '再見！下次見！', correct: false },
            { text: 'I am hungry. 🍎', zh: '我肚子餓了。', correct: false }
          ]
        },
        mid: {
          en: 'Hello! My name is <span class="kw">Leo</span>. I am new here. Can you show me around?',
          enPlain: 'Hello! My name is Leo. I am new here. Can you show me around?',
          zh: '你好！我叫 Leo，我是新來的。你可以帶我參觀校園嗎？',
          options: [
            { text: 'Hello, Leo! Welcome to Nanhe. Follow me!', correct: true },
            { text: 'Good night, Leo! Go to sleep.', correct: false },
            { text: 'No, I do not like apples.', correct: false }
          ]
        },
        high: {
          en: 'Hi there! I just arrived at <span class="kw">Nanhe Elementary School</span>. I only speak English—could you be my tour guide today?',
          enPlain: 'Hi there! I just arrived at Nanhe Elementary School. I only speak English—could you be my tour guide today?',
          zh: '嗨！我剛到南和國小，我只會說英語——今天你可以當我的校園導遊嗎？',
          options: [
            { text: 'Hello! Welcome to Nanhe! I am happy to be your English tour guide.', correct: true },
            { text: 'Sorry, the library is closed on Sunday morning.', correct: false },
            { text: 'Thank you for giving me three yellow flowers.', correct: false }
          ]
        }
      },
      rewardMsg: 'Leo 成為你的小夥伴了！他會跟著你一起探索南和國小！'
    },

    corridor: {
      id: 'corridor',
      zoneId: 'corridor',
      type: 'listening_nav',
      npcName: '藍主任 Director Lan',
      npcRole: '中廊導覽老師',
      npcAvatar: '👩‍🏫',
      titleZh: '中廊：聽力導航任務',
      titleEn: 'Central Corridor: Listening Mission',
      objectiveZh: '仔細聆聽英語方向指令，親自走到正確的地點！',
      speakPractice: 'Go straight and turn left to the library.',
      tiers: {
        low: {
          en: 'Listen carefully and walk there! <span class="kw">Go straight. Turn left.</span> Where is the Library?',
          enPlain: 'Go straight. Turn left. Go to the library!',
          zh: '仔細聽英語指令並親自走過去！直走，左轉，前往圖書室！',
          visualHint: '⬆️ 直走 (Go straight) ➡️ ⬅️ 左轉 (Turn left) 到圖書室門口的發光圈圈！',
          targetZone: 'library',
          targetPos: { x: -11, z: 11 },
          targetLabel: '圖書室門口 (Library)'
        },
        mid: {
          en: 'Listening Mission! Follow my voice: <span class="kw">Go straight. Turn left</span> to find the Library!',
          enPlain: 'Go straight. Turn left to find the library.',
          zh: '聽力導航！聽語音指令：直走，左轉找到圖書室。',
          targetZone: 'library',
          targetPos: { x: -11, z: 11 },
          targetLabel: '圖書室門口 (Library)'
        },
        high: {
          en: 'Multi-step Listening Challenge! Listen to the audio and walk to the exact destination without hints.',
          enPlain: 'Go straight through the central corridor, then turn left and walk to the library entrance.',
          zh: '多步驟聽力導航：穿過中廊直走，然後左轉走到圖書室門口。',
          targetZone: 'library',
          targetPos: { x: -11, z: 11 },
          targetLabel: '圖書室門口 (Library)'
        }
      },
      rewardMsg: '太棒了！你聽懂了 Go straight & Turn left，成功帶 Leo 找到圖書室！'
    },

    library: {
      id: 'library',
      zoneId: 'library',
      type: 'item_quest',
      npcName: '圖書室阿姨 Ms. Lin',
      npcRole: '圖書管理員',
      npcAvatar: '👩‍💼',
      titleZh: '圖書室：尋找指定書籍',
      titleEn: 'Library: Find the Book',
      objectiveZh: '在圖書室書架附近尋找指定的書籍並交給 Ms. Lin',
      speakPractice: 'Here is the blue book for you.',
      tiers: {
        low: {
          en: 'Welcome to the Library! Please <span class="kw">find a blue book</span> for Leo.',
          enPlain: 'Welcome to the Library! Please find a blue book for Leo.',
          zh: '歡迎來到圖書室！請幫 Leo 找一本「藍色的書 (blue book)」。',
          visualHint: '📘 在圖書室裡點擊拾取 1 本「藍色故事書 (Blue Book)」，再回來交給 Ms. Lin！',
          requiredItems: { blue_book: 1 }
        },
        mid: {
          en: 'Leo loves reading! Can you <span class="kw">find a blue book</span> and bring it to me?',
          enPlain: 'Leo loves reading! Can you find a blue book and bring it to me?',
          zh: 'Leo 喜歡看書！你可以找一本藍色的書拿給我嗎？',
          requiredItems: { blue_book: 1 }
        },
        high: {
          en: 'Leo wants to read about nature and stories. Please find <span class="kw">one blue book</span> and <span class="kw">one animal book</span> from the shelves.',
          enPlain: 'Leo wants to read about nature and stories. Please find one blue book and one animal book from the shelves.',
          zh: 'Leo 想看故事和動物知識，請從書架找到 1 本藍色書與 1 本動物百科。',
          requiredItems: { blue_book: 1, animal_book: 1 }
        }
      },
      rewardMsg: 'Great job! Leo 開心地翻起了書本！'
    },

    butterfly_pavilion: {
      id: 'butterfly_pavilion',
      zoneId: 'butterfly_pavilion',
      type: 'anatomy_quiz',
      npcName: '蝴蝶志工 Uncle Wang',
      npcRole: '南和蝴蝶館解說員',
      npcAvatar: '🧑‍🔬',
      titleZh: '蝴蝶館：認識蝴蝶身體部位',
      titleEn: 'Butterfly Pavilion: Butterfly Parts',
      objectiveZh: '辨認蝴蝶的翅膀、腳與觸角，蒐集南和蝴蝶圖鑑！',
      speakPractice: 'A butterfly has wings, legs, and antennae.',
      grantItemOnComplete: 'butterfly_guide',
      tiers: {
        low: {
          en: 'Look at this giant butterfly! Which part helps a butterfly <span class="kw">fly</span>?',
          enPlain: 'Look at this giant butterfly! Which part helps a butterfly fly?',
          zh: '看看這隻大蝴蝶！哪個部位可以幫助蝴蝶飛翔呢？',
          visualHint: '🦋 提示：Wings = 翅膀、Legs = 腳、Antennae = 觸角',
          questions: [
            {
              en: 'Which part helps a butterfly FLY?',
              zh: '哪個部位幫助蝴蝶「飛翔」？',
              options: [
                { text: 'Wings (翅膀) 🦋', correct: true },
                { text: 'Legs (腳) 🦵', correct: false },
                { text: 'Antennae (觸角) 📡', correct: false }
              ]
            },
            {
              en: 'Which parts are on top of the butterfly\'s HEAD to feel and smell?',
              zh: '蝴蝶頭上用來感受和聞氣味的是什麼？',
              options: [
                { text: 'Antennae (觸角) 📡', correct: true },
                { text: 'Wings (翅膀) 🦋', correct: false },
                { text: 'Legs (腳) 🦵', correct: false }
              ]
            }
          ]
        },
        mid: {
          en: 'Let\'s learn about butterflies! Answer two questions about <span class="kw">wings, legs, and antennae</span> to earn the Butterfly Guide!',
          enPlain: 'Let us learn about butterflies! Answer two questions about wings, legs, and antennae.',
          zh: '一起認識蝴蝶！回答關於翅膀、腳與觸角的問題就能獲得蝴蝶圖鑑！',
          questions: [
            {
              en: 'A butterfly uses its colorful ______ to fly in the sky.',
              zh: '蝴蝶用彩色的 ______ 在天空飛翔。',
              options: [
                { text: 'wings', correct: true },
                { text: 'legs', correct: false },
                { text: 'antennae', correct: false }
              ]
            },
            {
              en: 'How many legs does a butterfly have? It stands on flowers with its six ______.',
              zh: '蝴蝶用六隻 ______ 停在花朵上。',
              options: [
                { text: 'legs', correct: true },
                { text: 'wings', correct: false },
                { text: 'books', correct: false }
              ]
            }
          ]
        },
        high: {
          en: 'Welcome to Nanhe\'s famous Butterfly Pavilion! Identify all three key body parts: <span class="kw">wings, legs, and antennae</span>.',
          enPlain: 'Welcome to Nanhe Butterfly Pavilion! Identify wings, legs, and antennae.',
          zh: '歡迎來到南和特色蝴蝶館！辨認翅膀、腳與觸角三個部位。',
          questions: [
            {
              en: 'Which sensory organs on a butterfly\'s head detect scents and balance?',
              zh: '蝴蝶頭上負責偵測氣味與平衡的感覺器官是？',
              options: [
                { text: 'Antennae', correct: true },
                { text: 'Wings', correct: false },
                { text: 'Legs', correct: false }
              ]
            },
            {
              en: 'Butterflies are insects, so they have six ______ attached to their thorax.',
              zh: '蝴蝶是昆蟲，胸部長有六隻 ______。',
              options: [
                { text: 'legs', correct: true },
                { text: 'antennae', correct: false },
                { text: 'tails', correct: false }
              ]
            },
            {
              en: 'Tiny colorful scales cover a butterfly\'s four ______.',
              zh: '蝴蝶的四片 ______ 覆蓋著細小的彩色鱗片。',
              options: [
                { text: 'wings', correct: true },
                { text: 'ears', correct: false },
                { text: 'eyes', correct: false }
              ]
            }
          ]
        }
      },
      rewardMsg: '獲得【🦋 南和蝴蝶圖鑑 Butterfly Guide】已放入背包！'
    },

    butterfly_garden: {
      id: 'butterfly_garden',
      zoneId: 'butterfly_garden',
      type: 'item_quest',
      npcName: '自然老師 Mr. Chen',
      npcRole: '生態園導覽老師',
      npcAvatar: '🧑‍🌾',
      titleZh: '蝴蝶生態園：尋找黃色花朵',
      titleEn: 'Butterfly Garden: Yellow Flowers',
      objectiveZh: '在蝴蝶生態園找指定花色的觀察卡，交給自然老師',
      speakPractice: 'I found three yellow flowers in the garden.',
      tiers: {
        low: {
          en: 'Butterflies love flowers! Please <span class="kw">find three yellow flowers</span>.',
          enPlain: 'Butterflies love flowers! Please find three yellow flowers.',
          zh: '蝴蝶最喜歡花朵了！請找到「3 朵黃色的花 (three yellow flowers)」。',
          visualHint: '🌼 在蝴蝶生態園中點擊採集 3 朵「黃色花朵」，不要採錯顏色喔！',
          requiredItems: { yellow_flower: 3 }
        },
        mid: {
          en: 'Look at all the colorful flowers! Can you <span class="kw">find three yellow flowers</span> for our butterfly study?',
          enPlain: 'Can you find three yellow flowers for our butterfly study?',
          zh: '這裡有五顏六色的花！你可以找三朵黃色花朵來做蝴蝶觀察嗎？',
          requiredItems: { yellow_flower: 3 }
        },
        high: {
          en: 'We are observing nectar plants! Please collect <span class="kw">three yellow flowers</span> and <span class="kw">one purple flower</span>.',
          enPlain: 'Please collect three yellow flowers and one purple flower.',
          zh: '我們正在觀察蜜源植物！請採集 3 朵黃色花朵與 1 朵紫色花朵。',
          requiredItems: { yellow_flower: 3, purple_flower: 1 }
        }
      },
      rewardMsg: 'Wonderful! 黃色花朵吸引了好多美麗的蝴蝶飛過來！'
    },

    farm: {
      id: 'farm',
      zoneId: 'farm',
      type: 'item_quest',
      npcName: '農場阿公 Grandpa Wu',
      npcRole: '和童農場達人',
      npcAvatar: '👨‍🌾',
      titleZh: '和童農場：採收新鮮蔬菜',
      titleEn: 'Hetong Farm: Harvest Vegetables',
      objectiveZh: '在和童農場的菜圃裡採收指定蔬菜交給阿公',
      speakPractice: 'Here are the fresh carrots and tomatoes.',
      tiers: {
        low: {
          en: 'Welcome to Hetong Farm! Please harvest <span class="kw">two carrots</span> and <span class="kw">two tomatoes</span>.',
          enPlain: 'Welcome to Hetong Farm! Please harvest two carrots and two tomatoes.',
          zh: '歡迎來到和童農場！請幫忙採收「2 根紅蘿蔔 (carrots)」和「2 顆番茄 (tomatoes)」。',
          visualHint: '🥕 紅蘿蔔 x2 ＋ 🍅 番茄 x2，在農場菜圃點擊拾取！',
          requiredItems: { carrot: 2, tomato: 2 }
        },
        mid: {
          en: 'Lunch time is coming! Please pick <span class="kw">two carrots</span> and <span class="kw">two tomatoes</span> from the vegetable beds.',
          enPlain: 'Please pick two carrots and two tomatoes from the vegetable beds.',
          zh: '午餐時間快到了！請從菜圃採收兩根紅蘿蔔和兩顆番茄。',
          requiredItems: { carrot: 2, tomato: 2 }
        },
        high: {
          en: 'Our school kitchen needs fresh vegetables! Harvest <span class="kw">two carrots</span>, <span class="kw">two tomatoes</span>, and <span class="kw">one cabbage</span>.',
          enPlain: 'Our school kitchen needs fresh vegetables! Harvest two carrots, two tomatoes, and one cabbage.',
          zh: '學校廚房需要新鮮蔬菜！請採收 2 根紅蘿蔔、2 顆番茄與 1 顆高麗菜。',
          requiredItems: { carrot: 2, tomato: 2, cabbage: 1 }
        }
      },
      rewardMsg: 'Yummy! 和童農場的有機蔬菜又大又新鮮！'
    },

    playground: {
      id: 'playground',
      zoneId: 'playground',
      type: 'action_mission',
      npcName: '體育老師 Coach Liu',
      npcRole: '下操場體育老師',
      npcAvatar: '🏃',
      titleZh: '下操場：聽英語做動作',
      titleEn: 'Lower Playground: Action Time!',
      objectiveZh: '在下操場聽 Coach Liu 的英語指令，親自完成跳躍、跑步與接球！',
      speakPractice: 'I can jump, run, and catch the ball!',
      tiers: {
        low: {
          en: 'Time to play! Listen and do the actions: <span class="kw">Jump! Run! Catch the ball!</span>',
          enPlain: 'Time to play! Jump! Run! Catch the ball!',
          zh: '運動時間！聽英語做動作：跳躍 (Space)、跑步 (Shift+移動)、接球 (靠近或點擊橘色籃球)！',
          visualHint: '⬆️ 按 Space 跳躍 ➡️ 🏃 按住 Shift 跑步 ➡️ 🏀 靠近/點擊籃球接球！',
          steps: ['jump', 'run', 'catch']
        },
        mid: {
          en: 'Let\'s exercise on the playground! Follow each voice command: <span class="kw">Jump</span>, <span class="kw">Run</span>, and <span class="kw">Catch the ball</span>!',
          enPlain: 'Follow each voice command: Jump, Run, and Catch the ball!',
          zh: '一起在下操場運動！依序完成語音指令：跳躍、跑步、接球！',
          steps: ['jump', 'run', 'catch']
        },
        high: {
          en: 'PE Challenge! Listen to my action commands one by one and perform them on the court!',
          enPlain: 'PE Challenge! Listen to my commands and perform them on the court!',
          zh: '體育聽力挑戰！逐一聽從英語動作指令並在球場上完成。',
          steps: ['jump', 'run', 'catch']
        }
      },
      rewardMsg: 'Awesome! Leo 說南和國小的操場太好玩了！'
    },

    health_center: {
      id: 'health_center',
      zoneId: 'health_center',
      type: 'item_quest',
      npcName: '校護阿姨 Nurse Mei',
      npcRole: '健康中心護理師',
      npcAvatar: '👩‍⚕️',
      titleZh: '健康中心：照顧不舒服的朋友',
      titleEn: 'Health Center: Help a Friend',
      objectiveZh: '聽懂朋友哪裡不舒服，在健康中心找出正確的護理用品幫助他',
      speakPractice: 'I have a headache. Here is an ice pack.',
      tiers: {
        low: {
          en: 'Oh no! Leo says: "<span class="kw">I have a headache.</span>" Please get an <span class="kw">ice pack</span> for him!',
          enPlain: 'Oh no! Leo says: I have a headache. Please get an ice pack for him!',
          zh: '哎呀！Leo 說：「我頭痛 (I have a headache)。」請拿一個「冰敷袋 (ice pack)」給他！',
          visualHint: '🧊 在健康中心找到並點擊「冰敷袋 (Ice Pack)」，再交給校護阿姨！',
          requiredItems: { ice_pack: 1 }
        },
        mid: {
          en: 'Leo played too hard in the sun. He says, "<span class="kw">I have a headache.</span>" What can help him cool down? Bring an <span class="kw">ice pack</span>!',
          enPlain: 'Leo says, I have a headache. Please bring an ice pack!',
          zh: 'Leo 曬太陽太累了，他說頭痛。請幫他拿一個冰敷袋！',
          requiredItems: { ice_pack: 1 }
        },
        high: {
          en: 'Leo says: "<span class="kw">I have a headache</span> and I feel thirsty." Please bring him an <span class="kw">ice pack</span> and <span class="kw">warm water</span>.',
          enPlain: 'Leo says: I have a headache and I feel thirsty. Please bring him an ice pack and warm water.',
          zh: 'Leo 說他頭痛又口渴，請幫他拿 1 個冰敷袋與 1 杯溫開水。',
          requiredItems: { ice_pack: 1, water_bottle: 1 }
        }
      },
      rewardMsg: 'Thank you! 冰敷休息一下後，Leo 恢復元氣了！'
    },

    classroom: {
      id: 'classroom',
      zoneId: 'classroom',
      type: 'item_quest',
      npcName: '班導師 Miss Yang',
      npcRole: '三甲教室老師',
      npcAvatar: '👩‍🏫',
      titleZh: '教室：尋找指定的學用品',
      titleEn: 'Classroom: School Supplies',
      objectiveZh: '在教室課桌附近尋找指定的學用品交給老師',
      speakPractice: 'Here are the pencil, ruler, and notebook.',
      tiers: {
        low: {
          en: 'Class is starting! Please find a <span class="kw">pencil</span> and a <span class="kw">ruler</span> for Leo.',
          enPlain: 'Class is starting! Please find a pencil and a ruler for Leo.',
          zh: '要上課了！請幫 Leo 找到「鉛筆 (pencil)」和「直尺 (ruler)」。',
          visualHint: '✏️ 鉛筆 x1 ＋ 📏 直尺 x1，就在教室的課桌上！',
          requiredItems: { pencil: 1, ruler: 1 }
        },
        mid: {
          en: 'Leo needs school supplies for class. Please find a <span class="kw">pencil</span>, a <span class="kw">ruler</span>, and a <span class="kw">notebook</span>.',
          enPlain: 'Please find a pencil, a ruler, and a notebook.',
          zh: 'Leo 上課需要文具，請幫他找鉛筆、直尺與筆記本。',
          requiredItems: { pencil: 1, ruler: 1, notebook: 1 }
        },
        high: {
          en: 'Before math and English class begin, please collect a <span class="kw">pencil</span>, a <span class="kw">ruler</span>, and a <span class="kw">notebook</span> from the desks.',
          enPlain: 'Before class begins, please collect a pencil, a ruler, and a notebook from the desks.',
          zh: '上課前請從課桌上收集鉛筆、直尺與筆記本交給老師。',
          requiredItems: { pencil: 1, ruler: 1, notebook: 1 }
        }
      },
      rewardMsg: 'Excellent! Leo 準備好一起體驗南和國小的有趣課程了！'
    },

    activity_center: {
      id: 'activity_center',
      zoneId: 'activity_center',
      type: 'presentation',
      npcName: '葉校長 Principal Ye',
      npcRole: '南和國小校長',
      npcAvatar: '🎓',
      titleZh: '活動中心：英語導覽成果發表',
      titleEn: 'Activity Center: School Showcase',
      objectiveZh: '登上活動中心舞台，用英語介紹南和國小，領取英語導遊證書！',
      speakPractice: 'This is my school. Welcome to Nanhe Elementary School!',
      tiers: {
        low: {
          en: 'Welcome to the Activity Center stage! How do you introduce Nanhe Elementary School to everyone?',
          enPlain: 'Welcome to the Activity Center stage! How do you introduce your school?',
          zh: '歡迎登上活動中心舞台！你要怎麼用英語向大家介紹南和國小呢？',
          visualHint: '🎤 提示：選擇「This is my school. I love Nanhe!」完成發表！',
          options: [
            { text: 'This is my school! I love Nanhe! 🏫✨', zh: '這是我的學校！我愛南和國小！', correct: true },
            { text: 'I have a headache. 🤕', zh: '我頭痛。', correct: false },
            { text: 'Turn left at the carrot. 🥕', zh: '在紅蘿蔔那裡左轉。', correct: false }
          ]
        },
        mid: {
          en: 'Great job guiding Leo around campus! Now introduce our school on stage in English.',
          enPlain: 'Great job guiding Leo around campus! Now introduce our school on stage in English.',
          zh: '你把 Leo 照顧得真好！現在請在舞台上用英語介紹我們的學校吧！',
          options: [
            { text: 'This is my school, Nanhe! We have a butterfly pavilion and a farm!', correct: true },
            { text: 'Where is my eraser? I am sleeping.', correct: false },
            { text: 'Do not jump on the blue book.', correct: false }
          ]
        },
        high: {
          en: 'Final Showcase! Present Nanhe Elementary School to Leo and all our guests.',
          enPlain: 'Final Showcase! Present Nanhe Elementary School to Leo and all our guests!',
          zh: '成果發表壓軸！用英語向 Leo 與貴賓介紹南和國小。',
          options: [
            { text: 'This is my school, Nanhe Elementary School! Welcome to visit our library, butterfly pavilion, and Hetong Farm!', correct: true },
            { text: 'I cannot find the school gate because I have a stomachache.', correct: false },
            { text: 'Please give me three pencils and go straight to sleep.', correct: false }
          ]
        }
      },
      rewardMsg: '🎉 恭喜完成成果發表！你已獲得【南和國小英語導遊證書】！'
    }
  };

  return {
    DIFFICULTY_LABELS,
    ZONES,
    ITEMS,
    BADGES,
    QUEST_ORDER,
    QUESTS
  };
})();
