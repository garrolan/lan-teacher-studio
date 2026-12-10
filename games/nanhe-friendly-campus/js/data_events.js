/**
 * js/data_events.js
 * 30 Educational Event Cards & Playable Scenarios for 《南和勇者傳說——時空之門》
 *
 * Covers all 12 Educational Topics + 5 SEL Competencies + 7 Interactive Mechanics:
 *   1. fair_assign      (公平任務分配板)
 *   2. traffic_cross    (互動交通過馬路模擬)
 *   3. hazard_spotter   (危險辨識與求助找找看)
 *   4. sequence_order   (行動順序排列任務)
 *   5. emotion_workshop (情緒溫度計與同理回應工坊)
 *   6. campus_clue_hunt (3D 校園實地尋人與線索任務)
 *   7. branching_story  (多階段故事分支與角色對話)
 *
 * All conflict scenarios take place in FICTIONAL portal worlds with FICTIONAL characters.
 */
(function () {
  const EVENT_CARDS = [
    // =========================================================================
    // TOPIC 1: 性別平等教育 (gender_equality) — 3 Cards
    // =========================================================================
    {
      id: "ev_01",
      topicId: "gender_equality",
      cardType: "quest",
      grades: ["low", "mid", "high"],
      difficulty: 1,
      realm: "彩蝶星光谷・冒險劇團",
      title: "星光舞台的公平分工",
      summary: "劇團要辦晚會，有人說「搬道具只能男生做、縫戲服只能女生做」。請依照每個夥伴的興趣與專長公平分配工作！",
      selSkills: ["social_awareness", "responsible_decision"],
      badgeId: "equality",
      rewardItemId: "item_cape",
      interactiveType: "fair_assign",
      data: {
        prompt: "點擊每個任務，配對給「最想做也最適合」的劇團夥伴（不看性別刻板印象，看興趣與專長！）：",
        characters: [
          { id: "lia", name: "莉亞（女生）", trait: "力氣很大、喜歡木工與搬運舞台道具", avatar: "👧" },
          { id: "abu", name: "阿布（男生）", trait: "手很巧、最愛設計與縫製奇幻披風", avatar: "👦" },
          { id: "milo", name: "米樂（夥伴）", trait: "聲音響亮、擅長主持與照顧觀眾", avatar: "🌟" }
        ],
        tasks: [
          { id: "t1", label: "🔨 搬運並組裝星空木架", idealChar: "lia" },
          { id: "t2", label: "🧵 縫製與彩繪勇者披風", idealChar: "abu" },
          { id: "t3", label: "🎤 擔任晚會主持人與接待", idealChar: "milo" }
        ],
        successFeedback: "太棒了！你打破了「男生只能搬重物、女生只能做手工」的刻板印象。分工應該看每個人的興趣、能力與意願，大家都開心又有效率！",
        gentleHint: "試著先讀讀每位夥伴的興趣與專長，不要被性別刻板印象限制喔！"
      }
    },
    {
      id: "ev_02",
      topicId: "gender_equality",
      cardType: "event",
      grades: ["low", "mid"],
      difficulty: 1,
      realm: "彩虹玩具市集",
      title: "誰說機器人只能男生玩？",
      summary: "小星想在市集體驗組裝機器人，旁邊的小精靈卻笑說「那不是女生玩的」。",
      selSkills: ["social_awareness", "relationship"],
      badgeId: "equality",
      interactiveType: "branching_story",
      data: {
        sceneEmoji: "🤖✨",
        steps: [
          {
            speaker: "市集小精靈",
            text: "「咦？小星，機器人區都是男生在玩的耶，妳要不要去旁邊玩洋娃娃比較適合？」小星聽了有點猶豫，低頭看著手上的零件。",
            choices: [
              {
                label: "溫和但堅定地說：「玩具和興趣不分性別，每個人都可以玩自己喜歡的！」",
                quality: "great",
                nextStep: 1,
                reply: "小星眼睛亮了起來：「對呀！我也超喜歡研究齒輪怎麼轉動！」小精靈不好意思地抓抓頭：「好像也是耶，那我們一起組！」"
              },
              {
                label: "邀請小星和小精靈一起組隊：「我們三人分工合作，每個人都能試試看！」",
                quality: "great",
                nextStep: 1,
                reply: "這是一個很棒的合作方式！小星負責組裝核心，小精靈也發現原來大家一起玩比互相貼標籤有趣多了。"
              },
              {
                label: "叫小星先離開，免得被笑。",
                quality: "reflect",
                nextStep: 1,
                reply: "雖然你是想保護小星不被取笑，但如果因為刻板印象就放棄喜歡的興趣，小星會覺得很可惜。我們可以溫和地支持每個人自由探索興趣！"
              }
            ]
          },
          {
            speaker: "小星",
            text: "「謝謝你陪我！剛才我差點以為自己真的不適合玩機器人了。你覺得下次如果遇到類似的話，我可以怎麼回應？」",
            choices: [
              {
                label: "「可以自信地說：我很喜歡這個活動，興趣不分男生女生！」",
                quality: "great",
                ending: "小星充滿自信地完成了發光機器人，並學會用溫和堅定的態度面對刻板印象！"
              },
              {
                label: "「如果覺得不舒服，也可以找信任的大人或好朋友一起聊聊！」",
                quality: "great",
                ending: "小星點點頭：「有朋友和大人的支持，我就更有勇氣做自己喜歡的決定了！」"
              }
            ]
          }
        ],
        wisdomSummary: "興趣、夢想與職業都不受性別限制！尊重每個人自由探索的權利，世界會變得更精彩。"
      }
    },
    {
      id: "ev_03",
      topicId: "gender_equality",
      cardType: "event",
      grades: ["mid", "high"],
      difficulty: 2,
      realm: "雲端球賽廣場",
      title: "飛盤大賽的組隊規則",
      summary: "雲端廣場要辦友誼飛盤賽，隊長說「女生跑比較慢，當啦啦隊就好」，引發隊員討論。",
      selSkills: ["self_awareness", "responsible_decision"],
      badgeId: "equality",
      interactiveType: "branching_story",
      data: {
        sceneEmoji: "🥏☁️",
        steps: [
          {
            speaker: "飛盤隊長・阿風",
            text: "「我們為了贏球，是不是讓男生上場比賽，女生在場邊加油就好？」隊上的小晴其實是全村傳接飛盤最準的人。",
            choices: [
              {
                label: "提議用「實際練習與輪流上場」決定位置，而不是用性別決定。",
                quality: "great",
                nextStep: 1,
                reply: "阿風聽完覺得有道理：「對喔！看準度、默契跟每個人的意願才公平！」練習時小晴一記漂亮長傳讓大家驚呼連連。"
              },
              {
                label: "先問問小晴和所有隊員的想法，讓每個人都能說出自己想擔任的角色。",
                quality: "great",
                nextStep: 1,
                reply: "傾聽每個人的聲音是尊重的起點！隊員們熱烈討論後，決定組成混合隊伍，每個人都能上場發光。"
              },
              {
                label: "直接順著隊長的話，反正當啦啦隊也很輕鬆。",
                quality: "reflect",
                nextStep: 1,
                reply: "有些夥伴可能喜歡加油，但不能因為性別就剝奪大家上場比賽的機會喔！公平的機會能讓每個人展現潛力。"
              }
            ]
          },
          {
            speaker: "隊員・小晴",
            text: "「比賽開始前，我們要怎麼讓整支隊伍更有默契？」",
            choices: [
              {
                label: "互相鼓勵、肯定彼此不同的優點，不管輸贏都享受合作！",
                quality: "great",
                ending: "雲端飛盤隊展現了最棒的團隊精神，獲得了全場觀眾的掌聲！"
              },
              {
                label: "一起訂下「互相傳球、每個人都有參與機會」的友善公約。",
                quality: "great",
                ending: "大家遵守友善公約，每個人都在場上接到了屬於自己的關鍵飛盤！"
              }
            ]
          }
        ],
        wisdomSummary: "運動與團隊合作不該用性別貼標籤。給每個人公平參與的機會，團隊反而更強大！"
      }
    },

    // =========================================================================
    // TOPIC 2: 人權教育 (human_rights) — 2 Cards
    // =========================================================================
    {
      id: "ev_04",
      topicId: "human_rights",
      cardType: "event",
      grades: ["mid", "high"],
      difficulty: 2,
      realm: "晨光圖書塔",
      title: "圖書塔的無障礙通道",
      summary: "坐輪椅的新旅人小諾想參觀晨光圖書塔二樓，卻發現唯一通往電梯的走道被堆滿了道具箱。",
      selSkills: ["social_awareness", "responsible_decision"],
      badgeId: "respect",
      interactiveType: "branching_story",
      data: {
        sceneEmoji: "📚♿",
        steps: [
          {
            speaker: "旅人・小諾",
            text: "「好想看二樓的星空繪本喔，可是通往電梯的路被箱子擋住了，我是不是不要上去了……」",
            choices: [
              {
                label: "立刻找圖書塔管理員（大人）協助清空無障礙走道，並提醒大家以後不堆放雜物。",
                quality: "great",
                nextStep: 1,
                reply: "管理員馬上過來一起把箱子移到儲藏室，還貼上「無障礙通道請保持暢通」的標示！小諾開心地坐電梯上樓了。"
              },
              {
                label: "先陪小諾在旁邊稍等，同時請夥伴去通知管理員來協助整理通道。",
                quality: "great",
                nextStep: 1,
                reply: "既照顧到小諾的心情，又找了有權責的大人安全處理重物，非常體貼又周全！"
              },
              {
                label: "覺得箱子太重算了，改叫小諾在一樓看就好。",
                quality: "reflect",
                nextStep: 1,
                reply: "每個人都有平等使用公共空間的權利喔！如果箱子太重，孩子不需要自己硬搬，請管理員或大人幫忙清空是最好的做法。"
              }
            ]
          },
          {
            speaker: "圖書塔管理員",
            text: "「謝謝勇者提醒我們！你覺得怎樣的空間才算真正友善的環境？」",
            choices: [
              {
                label: "「考量不同身體需求，讓每個人都能安心、平等地參與活動！」",
                quality: "great",
                ending: "圖書塔從此成為最受歡迎的無障礙閱讀樂園，小諾也成了故事分享會的小講師！"
              }
            ]
          }
        ],
        wisdomSummary: "人權包含「平等參與」與「無障礙友善」。保持無障礙通道暢通，就是守護每個人的基本權利！"
      }
    },
    {
      id: "ev_05",
      topicId: "human_rights",
      cardType: "quest",
      grades: ["low", "mid", "high"],
      difficulty: 2,
      realm: "星雲權利殿",
      title: "不貼標籤的秘密花園",
      summary: "花園裡有位新同學口音跟大家不太一樣，有人學他說話覺得好玩。請找出尊重人權的友善順序！",
      selSkills: ["social_awareness", "relationship"],
      badgeId: "respect",
      interactiveType: "sequence_order",
      data: {
        prompt: "遇到有人因為口音、外貌或背景不同而被模仿取笑時，請依序排列最友善的做法：",
        steps: [
          { id: "s1", text: "🛑 不跟著笑、也不一起模仿，拒絕附和取笑行為" },
          { id: "s2", text: "💛 主動關心對方、表達友善，讓他知道自己被歡迎" },
          { id: "s3", text: "🗣️ 溫和提醒同學：「每個人都有自己的特色，這樣模仿會讓人難過喔」" },
          { id: "s4", text: "📣 若取笑持續發生，請信任的老師或大人一起協助處理" }
        ],
        successFeedback: "做得好！拒絕附和、給予支持、溫和提醒並適時求助大人，就是守護每個人尊嚴的人權小勇者！"
      }
    },

    // =========================================================================
    // TOPIC 3: CRC兒童權利公約 (crc_rights) — 3 Cards
    // =========================================================================
    {
      id: "ev_06",
      topicId: "crc_rights",
      cardType: "event",
      grades: ["low", "mid", "high"],
      difficulty: 1,
      realm: "星雲權利殿・兒童議會",
      title: "我們的遊戲場我們一起說（表意權）",
      summary: "彩虹鎮要改建兒童遊戲場，鎮長邀請小朋友提出想法，但有人擔心「小孩說話大人會聽嗎？」",
      selSkills: ["self_awareness", "relationship"],
      badgeId: "respect",
      interactiveType: "branching_story",
      data: {
        sceneEmoji: "📜🎡",
        steps: [
          {
            speaker: "小鎮夥伴・朵朵",
            text: "「遊戲場要改建了！我想建議多設一個共融鞦韆和遮陽棚，可是我只是小朋友，可以發表意見嗎？」",
            choices: [
              {
                label: "鼓勵朵朵：「當然可以！CRC兒童權利公約保障兒童的『表意權』，跟我們有關的事都可以表達想法！」",
                quality: "great",
                nextStep: 1,
                reply: "朵朵勇敢舉手說出建議，鎮長微笑記下：「太棒的點子了！小朋友才是每天使用遊戲場的主角！」"
              },
              {
                label: "陪朵朵一起畫出設計草圖，有禮貌地交給鎮長參考。",
                quality: "great",
                nextStep: 1,
                reply: "用畫圖和具體理由表達想法，讓大人更容易了解孩子的需要，這是非常成熟的參與方式！"
              },
              {
                label: "叫朵朵不用說了，全部交給大人決定就好。",
                quality: "reflect",
                nextStep: 1,
                reply: "大人會負責安全把關，但兒童也有「表意權」喔！只要理性有禮貌地說出想法，大人的決定會更貼近孩子的需要。"
              }
            ]
          },
          {
            speaker: "彩虹鎮長",
            text: "「除了表意權，CRC兒童權利公約還保護小朋友的哪些權利呢？」",
            choices: [
              {
                label: "「遊戲與休息權、受保護不受傷害的權利，以及隱私權！」",
                quality: "great",
                ending: "星雲權利殿點亮了金色的 CRC 徽章！彩虹鎮建成了全島最友善的共融遊戲場。"
              }
            ]
          }
        ],
        wisdomSummary: "CRC 兒童權利公約告訴我們：每個孩子都有「表意權」、「遊戲權」、「隱私權」與「受保護權」，你的聲音很重要！"
      }
    },
    {
      id: "ev_07",
      topicId: "crc_rights",
      cardType: "event",
      grades: ["mid", "high"],
      difficulty: 2,
      realm: "雲朵日記屋",
      title: "日記與照片的小秘密（隱私權）",
      summary: "奇奇在雲朵屋拍到朋友阿布跌倒的搞笑照片，正打算發到公開群組讓大家看。",
      selSkills: ["social_awareness", "responsible_decision"],
      badgeId: "respect",
      interactiveType: "branching_story",
      data: {
        sceneEmoji: "📷🔒",
        steps: [
          {
            speaker: "奇奇",
            text: "「你看這張阿布剛剛滑倒的鬼臉，超好笑的！我要傳到大家的聊天群組！」",
            choices: [
              {
                label: "提醒奇奇：「每個人都有隱私權，沒經過阿布同意不能亂傳讓人尷尬的照片喔！」",
                quality: "great",
                nextStep: 1,
                reply: "奇奇停下手指：「對喔，如果是我被拍到出糗，我一定也會很不開心……我馬上刪掉！」"
              },
              {
                label: "問奇奇：「我們先去關心阿布有沒有受傷，也問問他願不願意留這張照片吧。」",
                quality: "great",
                nextStep: 1,
                reply: "換位思考加上關心朋友，奇奇立刻收起手機，一起去關心阿布，阿布也安心地笑了。"
              },
              {
                label: "覺得只是開玩笑沒關係，讓奇奇傳出去。",
                quality: "reflect",
                nextStep: 1,
                reply: "就算本意是開玩笑，未經同意公開別人的尷尬照片會傷害對方的感受與隱私權喔！尊重別人的意願才是真朋友。"
              }
            ]
          },
          {
            speaker: "阿布",
            text: "「謝謝你們幫我保護隱私！如果以後我在網路上看到別人未經同意發我的照片，可以怎麼辦？」",
            choices: [
              {
                label: "「先溫和請對方撤下，如果對方不理會，就截圖並請信任的大人協助處理！」",
                quality: "great",
                ending: "雲朵日記屋學會了「發文前先問同意」的數位禮儀，大家相處更安心了！"
              }
            ]
          }
        ],
        wisdomSummary: "CRC 保障兒童的「隱私權」。拍照、分享照片或看別人日記前，都要先徵得對方同意喔！"
      }
    },
    {
      id: "ev_08",
      topicId: "crc_rights",
      cardType: "quest",
      grades: ["low", "mid"],
      difficulty: 1,
      realm: "星雲權利殿",
      title: "尋找校園權利守護者",
      summary: "星雲殿的卷軸不見了！請在南和 3D 校園中尋找 2 個發光線索，並向「校長」請教兒童受保護的權利。",
      selSkills: ["self_awareness", "responsible_decision"],
      badgeId: "safety",
      rewardItemId: "card_adult",
      interactiveType: "campus_clue_hunt",
      data: {
        targetNpcId: "principal",
        clueLocations: [
          { x: 0, y: 0, z: 14.2, label: "表意權線索" },
          { x: -12, y: 0, z: 5.5, label: "遊戲權線索" }
        ],
        brief: "走出時空之門回到南和校園，蒐集 2 顆金色「權利線索球」，再去找校門口圓環旁的【校長】互動回報！",
        completeText: "太棒了！校長稱讚你完成了 CRC 線索任務：「在南和國小，每位師長都是守護你們安心學習與成長的夥伴！」"
      }
    },

    // =========================================================================
    // TOPIC 4: 校園霸凌防制 (anti_bullying) — 3 Cards
    // =========================================================================
    {
      id: "ev_09",
      topicId: "anti_bullying",
      cardType: "quest",
      grades: ["mid", "high"],
      difficulty: 2,
      realm: "星光聊天室（虛構網路世界）",
      title: "網路嘲笑的安全應變步驟",
      summary: "虛構角色小楓在線上繪圖社團被陌生帳號留言嘲笑，他很緊張不知怎麼辦。請幫他排列最安全的處理順序！",
      selSkills: ["self_management", "responsible_decision"],
      badgeId: "courage",
      rewardItemId: "card_evidence",
      interactiveType: "sequence_order",
      data: {
        prompt: "遇到網路嘲笑或不友善留言時，請依序排列最能保護自己的行動步驟：",
        steps: [
          { id: "b1", text: "🧘 先深呼吸冷靜下來，不回罵、也不轉傳嘲笑訊息" },
          { id: "b2", text: "📸 截圖保留對話與帳號證據，不要急著把紀錄全刪掉" },
          { id: "b3", text: "🚫 封鎖並檢舉不友善的帳號，停止繼續接觸負面訊息" },
          { id: "b4", text: "📣 主動告訴信任的大人（家長、老師或輔導人員）尋求協助" }
        ],
        successFeedback: "完全正確！面對網路霸凌，記住「冷靜不回罵 → 截圖留證 → 封鎖檢舉 → 告訴信任的大人」，你不用一個人面對！"
      }
    },
    {
      id: "ev_10",
      topicId: "anti_bullying",
      cardType: "event",
      grades: ["low", "mid", "high"],
      difficulty: 2,
      realm: "微風樹屋村",
      title: "溫暖的旁觀者力量",
      summary: "樹屋村的午餐時間，有幾個小精靈故意不讓新來的阿奇坐到旁邊，還偷偷笑他的便當盒。",
      selSkills: ["social_awareness", "relationship"],
      badgeId: "courage",
      interactiveType: "branching_story",
      data: {
        sceneEmoji: "🍱🌳",
        steps: [
          {
            speaker: "新夥伴・阿奇",
            text: "阿奇端著餐盤站在角落，看起來很孤單。旁邊幾個人小聲說：「不要讓他坐我們這邊啦。」你是路過的勇者，你會怎麼做？",
            choices: [
              {
                label: "主動微笑揮手：「阿奇！我這邊有空位，我們一起吃飯聊天吧！」",
                quality: "great",
                nextStep: 1,
                reply: "阿奇臉上立刻露出安心的笑容：「真的嗎？謝謝你！」一個友善的邀請，就能打破孤立的圍牆。"
              },
              {
                label: "先陪阿奇一起找位子，如果發現那些人一直故意排擠，就找樹屋老師一起幫忙處理。",
                quality: "great",
                nextStep: 1,
                reply: "既保護了阿奇不被孤立，又懂得在持續排擠時找大人協助，是非常有智慧的旁觀者行動！"
              },
              {
                label: "跑過去大聲罵那些小精靈，跟他們吵起來。",
                quality: "reflect",
                nextStep: 1,
                reply: "你很有正義感！不過用大聲罵人或吵架容易讓衝突變大，甚至讓自己受傷。用溫暖陪伴受排擠的夥伴，並找大人協助，效果更好也更安全喔！"
              }
            ]
          },
          {
            speaker: "樹屋老師",
            text: "「謝謝你成為『友善挺身者』！你覺得為什麼旁觀者的態度這麼重要？」",
            choices: [
              {
                label: "「因為只要有人願意釋出善意、不跟著排擠，就能讓孤單的夥伴覺得不再孤單！」",
                quality: "great",
                ending: "微風樹屋村吹起了友善的微風，越來越多夥伴主動邀請阿奇一起玩遊戲！"
              }
            ]
          }
        ],
        wisdomSummary: "面對排擠或嘲笑，不附和、不沉默，用安全的方式陪伴對方或通知大人，就是最有力的反霸凌行動！"
      }
    },
    {
      id: "ev_11",
      topicId: "anti_bullying",
      cardType: "quest",
      grades: ["low", "mid", "high"],
      difficulty: 1,
      realm: "晴空冒險鎮",
      title: "校園友善防線小調查",
      summary: "晴空鎮的勇者想知道：如果遇到有人長期被捉弄或排擠，可以找誰幫忙？請到校園裡找 2 顆線索並請教【教導主任】！",
      selSkills: ["social_awareness", "responsible_decision"],
      badgeId: "courage",
      rewardItemId: "card_peace",
      interactiveType: "campus_clue_hunt",
      data: {
        targetNpcId: "director_academic",
        clueLocations: [
          { x: 14, y: 0, z: -6, label: "友善陪伴線索" },
          { x: -6, y: 0, z: -2, label: "勇敢求助線索" }
        ],
        brief: "在南和校園收集 2 顆藍色線索球，再前往下操場東側向【教導主任】回報！",
        completeText: "教導主任豎起大拇指：「遇見不友善對待時，『告訴大人』不是打小報告，而是保護自己和朋友的勇敢行動！」"
      }
    },

    // =========================================================================
    // TOPIC 5: 反毒與拒絕危險物品 (anti_drug_safety) — 3 Cards
    // =========================================================================
    {
      id: "ev_12",
      topicId: "anti_drug_safety",
      cardType: "quest",
      grades: ["low", "mid", "high"],
      difficulty: 1,
      realm: "奇幻夜市・糖果攤（虛構世界）",
      title: "辨識來路不明的危險物品",
      summary: "在熱鬧的奇幻夜市裡，桌上擺著各種零食與飲料，其中藏著「來路不明、包裝可疑」的危險物品！請用勇者放大鏡找出所有該拒絕的危險物品！",
      selSkills: ["self_management", "responsible_decision"],
      badgeId: "safety",
      rewardItemId: "item_lens",
      interactiveType: "hazard_spotter",
      data: {
        prompt: "點擊選出所有「不可隨意收下或食用」的危險／可疑物品（共 3 項）：",
        items: [
          { id: "h1", emoji: "🍬", name: "陌生人給的無標示彩虹糖包", isHazard: true, reason: "沒有成分標示、又是陌生人給的糖果，可能混有危害健康的危險物質，一定要拒絕！" },
          { id: "h2", emoji: "🧃", name: "自己從家裡帶來的密封開水壺", isHazard: false, reason: "這是自己準備的乾淨開水，安全沒問題！" },
          { id: "h3", emoji: "☕", name: "包裝被拆開過的神祕能量即溶包", isHazard: true, reason: "已拆封、來路不明的即溶粉包非常危險，絕對不喝！" },
          { id: "h4", emoji: "🍎", name: "家人剛洗好切好的新鮮蘋果", isHazard: false, reason: "家人準備的天然水果，安全又健康！" },
          { id: "h5", emoji: "🧪", name: "寫著「吃了會變超厲害」的怪怪果凍", isHazard: true, reason: "宣稱神奇效果又來源不明的果凍或零食，可能暗藏成癮或有害物質，應立刻拒絕並告訴大人！" },
          { id: "h6", emoji: "👮", name: "夜市服務台的巡守員大人", isHazard: false, reason: "服務台的安全人員是可以尋求協助的可信任大人喔！" }
        ],
        successFeedback: "火眼金睛！記住防毒與拒毒小口訣：「來路不明不收、包裝怪異不吃、陌生邀請快走、立刻告訴大人！」"
      }
    },
    {
      id: "ev_13",
      topicId: "anti_drug_safety",
      cardType: "event",
      grades: ["mid", "high"],
      difficulty: 2,
      realm: "霓虹遊戲巷（虛構世界）",
      title: "帥氣的拒絕三招",
      summary: "在虛構的遊戲巷口，一位不認識的大哥哥拿出一包花俏的泡泡糖說：「試試看啦，這個吃下去超酷的，別跟大人說喔！」",
      selSkills: ["self_management", "responsible_decision"],
      badgeId: "courage",
      interactiveType: "branching_story",
      data: {
        sceneEmoji: "🚫🛡️",
        steps: [
          {
            speaker: "陌生路人",
            text: "「小朋友，這包限量版神奇泡泡糖免費送你，只要保密不告訴爸媽就好，要不要？」",
            choices: [
              {
                label: "堅定說「不用了，謝謝！」，立刻轉身走到人多明亮的地方找信任的大人。",
                quality: "great",
                nextStep: 1,
                reply: "你果斷拒絕並迅速拉開距離！對方見你不收而且走向人多的地方，就自己離開了。"
              },
              {
                label: "藉口「我家人正在前面等我，我必須馬上過去！」，立刻快步離開並告訴大人。",
                quality: "great",
                nextStep: 1,
                reply: "聰明的「找藉口離開法」！保護自己的安全永遠排第一，不需要覺得不好意思。"
              },
              {
                label: "不好意思拒絕，先收下來放口袋，想說不吃就好。",
                quality: "reflect",
                nextStep: 1,
                reply: "收下來還是有風險喔（例如不小心誤食或被對方糾纏）。遇到說「不要告訴大人」的陌生物品，直接拒絕並離開才是最安全的！"
              }
            ]
          },
          {
            speaker: "安心守護精靈",
            text: "「離開現場後，你接下來要做什麼最重要？」",
            choices: [
              {
                label: "「馬上把剛才發生的事告訴家人、老師或附近可信任的大人！」",
                quality: "great",
                ending: "大人很快提醒大家注意這個區域的安全，你的機警保護了自己也保護了其他小朋友！"
              }
            ]
          }
        ],
        wisdomSummary: "凡是要你「保密、別告訴大人」的陌生食物或物品，都是危險警訊！勇敢拒絕、快速離開、告訴大人！"
      }
    },
    {
      id: "ev_14",
      topicId: "anti_drug_safety",
      cardType: "quest",
      grades: ["low", "mid", "high"],
      difficulty: 2,
      realm: "微風公園（虛構世界）",
      title: "遇到陌生危險物品的行動順序",
      summary: "在公園長椅上看到一包奇怪的彩色粉末和針筒狀玩具，請排出最安全的處理順序！",
      selSkills: ["responsible_decision"],
      badgeId: "safety",
      interactiveType: "sequence_order",
      data: {
        prompt: "在外面發現來路不明的奇怪粉末或危險物品時，請依序排列安全步驟：",
        steps: [
          { id: "d1", text: "✋ 停下腳步，絕對不用手觸碰、不聞、也不放進包包" },
          { id: "d2", text: "🚶 帶著身邊的小朋友一起退後，保持安全距離" },
          { id: "d3", text: "📣 立刻通知附近可信任的大人（老師、家長或管理員）" },
          { id: "d4", text: "🛡️ 交由專業大人處理，自己不單獨冒險清理" }
        ],
        successFeedback: "超棒的安全判斷！遇到危險物品千萬不要好奇觸碰，退後並交給大人處理才是最有智慧的做法！"
      }
    },

    // =========================================================================
    // TOPIC 6: 生命教育 (life_education) — 3 Cards
    // =========================================================================
    {
      id: "ev_15",
      topicId: "life_education",
      cardType: "event",
      grades: ["low", "mid", "high"],
      difficulty: 1,
      realm: "雲朵傾聽園",
      title: "陪朋友度過失落的雨天",
      summary: "好朋友小豆照顧很久的盆栽枯萎了（或是陪伴多年的小寵物離開了），他坐在長椅上紅著眼眶。",
      selSkills: ["self_awareness", "social_awareness", "relationship"],
      badgeId: "empathy",
      rewardItemId: "item_earphones",
      interactiveType: "emotion_workshop",
      data: {
        character: "小豆",
        avatar: "🌧️🪴",
        story: "小豆低頭看著空花盆，小聲說：「我每天都很認真澆水，可是它還是枯掉了……我好難過，覺得自己什麼都做不好。」",
        emotionPrompt: "第一步：先覺察小豆現在的心情溫度，移動滑桿感受他的情緒：",
        idealEmotionRange: [15, 45],
        emotionLabels: ["😢 非常悲傷失落", "😔 有點難過沮喪", "😌 平靜", "😊 開心"],
        breatheText: "第二步：按下「陪他深呼吸」按鈕，給小豆一點安靜溫暖的陪伴時間。",
        responses: [
          {
            label: "「你一定很捨不得吧，我可以坐在這裡陪你，想哭或想說說它的故事都可以。」",
            quality: "great",
            outcome: "小豆輕輕點頭，分享了好多這盆小花發芽時的故事，眼淚慢慢變成溫柔的回憶。"
          },
          {
            label: "「你已經很用心照顧它了，不是你的錯。等你好一點，我們可以一起為它畫一張紀念卡片。」",
            quality: "great",
            outcome: "小豆覺得被理解了！你們一起畫了張可愛的紀念卡，把美好的回憶留在心裡。"
          },
          {
            label: "「哎呀這沒什麼好哭的啦，再買一盆新的就好了！」",
            quality: "reflect",
            outcome: "雖然你是想讓小豆快點開心起來，但急著說「不要哭」可能會讓他覺得自己的難過不被理解。先接住情緒、安靜陪伴，會更有力量喔！"
          }
        ],
        wisdomSummary: "面對失落與悲傷，不需要急著給大道理。專心傾聽、接納眼淚與溫暖陪伴，就是最珍貴的生命禮物。"
      }
    },
    {
      id: "ev_16",
      topicId: "life_education",
      cardType: "event",
      grades: ["low", "mid"],
      difficulty: 1,
      realm: "微風綠芽島",
      title: "蝴蝶羽化的溫柔等待",
      summary: "綠芽島的小探險家看到蝴蝶正在破蛹而出，想伸手把蛹殼剝開「幫牠快一點飛出來」。",
      selSkills: ["social_awareness", "responsible_decision"],
      badgeId: "life",
      interactiveType: "branching_story",
      data: {
        sceneEmoji: "🦋🌿",
        steps: [
          {
            speaker: "小探險家・奇奇",
            text: "「你看這隻蝴蝶掙扎好久喔！我要不要拿樹枝把蛹殼撥開，幫牠快一點出來？」",
            choices: [
              {
                label: "溫柔阻止：「不要動牠喔！蝴蝶靠自己的力量掙脫蛹殼，翅膀才會充滿力量飛起來！」",
                quality: "great",
                nextStep: 1,
                reply: "奇奇趕緊收回手，屏住呼吸靜靜觀察。幾分鐘後，美麗的蝴蝶順利展翅了！"
              },
              {
                label: "建議大家退後一步安靜觀察，不打擾大自然的生命節奏。",
                quality: "great",
                nextStep: 1,
                reply: "大家保持距離靜靜守護，見證了蝴蝶羽化最動人的一刻。"
              },
              {
                label: "幫忙剝開一小角，讓蝴蝶省點力氣。",
                quality: "reflect",
                nextStep: 1,
                reply: "原來外力剝開蛹殼反而會讓蝴蝶翅膀無法正常展開喔！尊重每個生命的成長節奏，靜靜守護才是最好的愛護。"
              }
            ]
          },
          {
            speaker: "自然守護者",
            text: "「尊重小生命，就像尊重每個人不同的成長速度一樣。你學到了什麼？」",
            choices: [
              {
                label: "「每個生命都很獨特，我們要用心觀察、溫柔守護，不隨意傷害！」",
                quality: "great",
                ending: "微風綠芽島綻放出滿山花朵，生命徽章在你手中閃閃發亮！"
              }
            ]
          }
        ],
        wisdomSummary: "愛護自然與珍惜生命，包含尊重萬物的節奏，也包含肯定自己獨一無二的價值！"
      }
    },
    {
      id: "ev_17",
      topicId: "life_education",
      cardType: "event",
      grades: ["mid", "high"],
      difficulty: 2,
      realm: "星光試煉場",
      title: "比賽失誤後的自我鼓勵",
      summary: "小星在朗讀比賽時忘詞了，下台後難過地說「我真是個沒用的人」。",
      selSkills: ["self_awareness", "self_management"],
      badgeId: "life",
      interactiveType: "branching_story",
      data: {
        sceneEmoji: "🎤🌟",
        steps: [
          {
            speaker: "小星",
            text: "「剛剛在台上忘詞停了三秒，好丟臉……我是不是很失敗？」",
            choices: [
              {
                label: "「一次失誤不代表你不好！你敢站上台就已經超勇敢了，剛剛前半段唸得很有感情呢！」",
                quality: "great",
                nextStep: 1,
                reply: "小星慢慢抬起頭：「對喔，其實我之前練了好久，今天至少勇敢站上台了！」"
              },
              {
                label: "「我們先喝口水休息一下，每個人都會緊張忘詞，這只是成長過程的小插曲喔。」",
                quality: "great",
                nextStep: 1,
                reply: "溫柔地接納自己的不完美，小星的心情放鬆了許多。"
              },
              {
                label: "「誰叫你剛剛太緊張，下次背熟一點就不會這樣了。」",
                quality: "reflect",
                nextStep: 1,
                reply: "在對方很挫折的時候先責備，會讓他更否定自己喔！先肯定努力與勇氣，心情平復後再一起想方法會更有幫助。"
              }
            ]
          },
          {
            speaker: "小星",
            text: "「以後當我自己也覺得挫折時，我可以對自己說什麼呢？」",
            choices: [
              {
                label: "「對自己說：『我已經很努力了，失誤可以幫我學習，我依然很珍貴！』」",
                quality: "great",
                ending: "小星微笑著把這句話寫進勇者日記，學會了溫柔對待自己！"
              }
            ]
          }
        ],
        wisdomSummary: "一次表現不代表一個人的全部價值。接納不完美、溫柔鼓勵自己，是生命教育很重要的力量！"
      }
    },

    // =========================================================================
    // TOPIC 7: 交通安全教育 (traffic_safety) — 3 Cards
    // =========================================================================
    {
      id: "ev_18",
      topicId: "traffic_safety",
      cardType: "quest",
      grades: ["low", "mid", "high"],
      difficulty: 1,
      realm: "彩虹路口城",
      title: "安全過馬路大挑戰",
      summary: "彩虹路口車來車往，還有一台大卡車準備右轉！請一步步完成「停、看、聽」並安全通過斑馬線！",
      selSkills: ["self_management", "responsible_decision"],
      badgeId: "safety",
      interactiveType: "traffic_cross",
      data: {
        scenarioTitle: "彩虹路口斑馬線模擬",
        steps: [
          {
            id: "tr1",
            situation: "🚦 你走到路口，行人號誌目前是「紅燈」，但路上暫時沒看到車。現在該怎麼做？",
            visual: "red_light",
            options: [
              { label: "🛑 停在人行道內側退後一步，耐心等綠燈亮起", correct: true, feedback: "太棒了！就算沒車也要等綠燈，而且不要站太靠近馬路邊緣喔！" },
              { label: "🏃 趁現在沒車快點跑過去", correct: false, feedback: "危險！轉角隨時可能有高速轉彎的車輛，千萬不能闖紅燈喔！" }
            ]
          },
          {
            id: "tr2",
            situation: "🟢 綠燈亮了！但路邊有一台大公車正閃著方向燈準備右轉，你該怎麼做？",
            visual: "bus_turning",
            options: [
              { label: "👀 停下來確認「左看、右看、再左看」，避開大車內輪差並等它完全停讓再走", correct: true, feedback: "超專業！大型車有「視線死角」與「內輪差」，一定要保持距離並確認司機看到你！" },
              { label: "🚶 既然是綠燈，不用看車直接低頭走過去", correct: false, feedback: "綠燈也要保持警覺喔！確認左右來車都停下來禮讓再通過才最安全。" }
            ]
          },
          {
            id: "tr3",
            situation: "🚸 確認左右來車都安全停讓了！通過斑馬線時應該保持什麼姿勢？",
            visual: "crossing",
            options: [
              { label: "✋ 舉手增加可見度、專心走斑馬線、不滑手機也不奔跑嬉鬧", correct: true, feedback: "滿分過關！舉手讓駕駛更容易看見身材較小的小朋友，專心快步穩走最安全！" },
              { label: "📱 邊走邊看手上的卡片或跟朋友追逐", correct: false, feedback: "過馬路時分心或嬉鬧很危險，專心看路才能隨時注意安全喔！" }
            ]
          }
        ],
        successFeedback: "恭喜安全通過彩虹路口！你完整落實了「停、看、聽、避開大車死角、專心過馬路」五大守則！"
      }
    },
    {
      id: "ev_19",
      topicId: "traffic_safety",
      cardType: "event",
      grades: ["low", "mid"],
      difficulty: 1,
      realm: "陽光腳踏車道",
      title: "騎單車的安全裝備",
      summary: "阿布興奮地想騎腳踏車去探險，卻忘了戴安全帽，還想把同學載在後座。",
      selSkills: ["responsible_decision"],
      badgeId: "safety",
      interactiveType: "branching_story",
      data: {
        sceneEmoji: "🚲⛑️",
        steps: [
          {
            speaker: "阿布",
            text: "「走吧！我們騎很快一下就到了，安全帽戴起來好熱，而且你坐我後座比較省力！」",
            choices: [
              {
                label: "提醒阿布：「戴好安全帽並扣緊扣帶才能保護頭部，而且腳踏車雙載容易失去平衡喔！」",
                quality: "great",
                nextStep: 1,
                reply: "阿布點點頭：「說得對！安全到了才能玩得開心，我們一人騎一台，安全帽扣好再出發！」"
              },
              {
                label: "先幫阿布檢查剎車和胎壓，並約定兩個人都戴好安全帽、遵守慢行。",
                quality: "great",
                nextStep: 1,
                reply: "出發前檢查車況加上安全裝備，這才是真正的單車小達人！"
              },
              {
                label: "覺得路很近沒關係，先坐上後座試試看。",
                quality: "reflect",
                nextStep: 1,
                reply: "就算路程很短，雙載和沒戴安全帽都容易在緊急煞車時發生危險喔！安全習慣要從每一次出發做起。"
              }
            ]
          },
          {
            speaker: "單車巡守員",
            text: "「騎車經過巷口或轉彎處時，還要特別注意什麼？」",
            choices: [
              {
                label: "「放慢速度、先停看左右來車，不突然衝出巷口！」",
                quality: "great",
                ending: "陽光單車隊平安抵達野餐草地，收穫了滿滿的笑聲與安全徽章！"
              }
            ]
          }
        ],
        wisdomSummary: "騎乘自行車要「戴安全帽、不雙載、檢查煞車、巷口減速停看」，安全探險才快樂！"
      }
    },
    {
      id: "ev_20",
      topicId: "traffic_safety",
      cardType: "quest",
      grades: ["mid", "high"],
      difficulty: 2,
      realm: "彩虹路口城",
      title: "尋找校門口交通安全顧問",
      summary: "想知道校園周邊道路要注意哪些死角嗎？請在南和校園收集 2 顆交通線索，並請教【總務主任】！",
      selSkills: ["responsible_decision"],
      badgeId: "safety",
      rewardItemId: "item_whistle",
      interactiveType: "campus_clue_hunt",
      data: {
        targetNpcId: "director_general",
        clueLocations: [
          { x: 0, y: 0, z: 24.5, label: "校門圓環安全線索" },
          { x: -16, y: 0, z: 12.0, label: "人車分道線索" }
        ],
        brief: "回到南和校園收集 2 顆橘色交通線索球，再前往行政樓前向【總務主任】回報！",
        completeText: "總務主任開心點頭：「上下學走人行道、不從車輛縫隙衝出、過馬路停看聽，你就是最棒的交通安全小勇者！」"
      }
    },

    // =========================================================================
    // TOPIC 8: SEL社會情緒學習 (sel_core) — 2 Cards
    // =========================================================================
    {
      id: "ev_21",
      topicId: "sel_core",
      cardType: "quest",
      grades: ["low", "mid", "high"],
      difficulty: 1,
      realm: "火山冷靜谷",
      title: "幫快爆發的情緒火山降溫",
      summary: "米樂辛辛苦苦疊好的高塔被不小心碰倒了，他氣得臉紅通通，差點想推人！快用情緒溫度計與冷靜沙漏幫他調節情緒！",
      selSkills: ["self_awareness", "self_management"],
      badgeId: "wisdom",
      rewardItemId: "item_hourglass",
      interactiveType: "emotion_workshop",
      data: {
        character: "米樂",
        avatar: "🌋🧱",
        story: "米樂握緊拳頭大喊：「我疊了二十分鐘耶！怎麼這樣就倒了！我氣死了！」",
        emotionPrompt: "第一步：幫米樂覺察此刻的情緒強度（生氣火山很高溫喔）：",
        idealEmotionRange: [70, 100],
        emotionLabels: ["😌 平靜", "😕 有點煩躁", "😠 很生氣", "🌋 快爆發了"],
        breatheText: "第二步：點擊「啟動冷靜沙漏深呼吸」，陪米樂慢慢吸氣、吐氣三秒鐘！",
        responses: [
          {
            label: "「我真的很生氣也很可惜，因為我花了很多時間疊它。我想先冷靜一分鐘，再一起重疊。」",
            quality: "great",
            outcome: "米樂用「說出感受」代替動手推人，對方也誠懇道歉並主動幫忙一起重建更高的城堡！"
          },
          {
            label: "「我現在很激動，先去旁邊喝口水數到十，等不生氣再回來聊聊。」",
            quality: "great",
            outcome: "先暫停離開高壓現場，是超厲害的情緒管理技巧！回來後米樂已經能平靜溝通了。"
          },
          {
            label: "「直接把對方的積木也推倒，這樣才公平！」",
            quality: "reflect",
            outcome: "生氣是很正常的感覺，但「以牙還牙」會讓兩個人都受傷，積木也不會自己站起來喔！先深呼吸再說出感受，更能解決問題。"
          }
        ],
        wisdomSummary: "所有情緒都可以被感受，但行為可以選擇！先「覺察情緒 → 深呼吸降溫 → 用說的表達感受」，就能當情緒的主人！"
      }
    },
    {
      id: "ev_22",
      topicId: "sel_core",
      cardType: "event",
      grades: ["low", "mid"],
      difficulty: 1,
      realm: "星空帳篷營",
      title: "緊張的小蝴蝶在肚子裡飛",
      summary: "第一次要上台自我介紹，樂樂覺得心跳好快、手心冒汗，擔心自己會出糗。",
      selSkills: ["self_awareness", "self_management"],
      badgeId: "wisdom",
      interactiveType: "branching_story",
      data: {
        sceneEmoji: "🦋💓",
        steps: [
          {
            speaker: "樂樂",
            text: "「我的肚子好像有好多蝴蝶在飛，心跳好快，等一下我會不會講不出話來？」",
            choices: [
              {
                label: "陪樂樂做「4秒吸氣、4秒吐氣」的放鬆呼吸，告訴他：「緊張代表你在乎，很正常喔！」",
                quality: "great",
                nextStep: 1,
                reply: "深呼吸三次後，樂樂覺得肩膀鬆了下來：「真的耶，心跳沒那麼快了！」"
              },
              {
                label: "先在台下陪樂樂小聲練習第一句話，幫他建立信心。",
                quality: "great",
                nextStep: 1,
                reply: "練習完第一句「大家好，我是樂樂！」之後，樂樂露出微笑：「只要開頭講出來就沒那麼可怕了！」"
              },
              {
                label: "跟樂樂說：「不要緊張啦，這有什麼好怕的！」",
                quality: "reflect",
                nextStep: 1,
                reply: "直接說「不要緊張」通常反而會讓人更緊張喔！先接納緊張的感覺，再用呼吸或小練習陪他，效果會好很多！"
              }
            ]
          },
          {
            speaker: "樂樂",
            text: "「我準備好了！謝謝你的情緒小妙招！」",
            choices: [
              {
                label: "「加油！不管講得快或慢，我都會在台下給你拍手！」",
                quality: "great",
                ending: "樂樂順利完成了自我介紹，收穫了全場溫暖的掌聲與滿滿的成就感！"
              }
            ]
          }
        ],
        wisdomSummary: "辨識身體的緊張訊號、接納它並透過深呼吸與練習調節，就是 SEL 自我覺察與自我管理的好表現！"
      }
    },

    // =========================================================================
    // TOPIC 9: 身體自主及人身安全 (body_autonomy) — 3 Cards
    // =========================================================================
    {
      id: "ev_23",
      topicId: "body_autonomy",
      cardType: "quest",
      grades: ["low", "mid", "high"],
      difficulty: 1,
      realm: "泡泡守護園",
      title: "身體界線守護三步驟",
      summary: "在虛構的派對上，有人一直想捏小星的臉或拉他的手，讓小星覺得很不舒服。請排出保護身體自主權的安全步驟！",
      selSkills: ["self_awareness", "responsible_decision"],
      badgeId: "safety",
      rewardItemId: "card_boundary",
      interactiveType: "sequence_order",
      data: {
        prompt: "當任何人的碰觸（即使是認識的人）讓你覺得不舒服時，請依序排列保護自己的步驟：",
        steps: [
          { id: "ba1", text: "✋ 相信自己的感覺：只要覺得不舒服，我就有權利拒絕" },
          { id: "ba2", text: "🗣️ 清楚且堅定地說「不要！我不喜歡這樣碰我」" },
          { id: "ba3", text: "🚶 立刻拉開距離，離開現場到明亮或人多的安全地方" },
          { id: "ba4", text: "📣 告訴信任的大人（家長、老師或護理師），不替對方保守壞秘密" }
        ],
        successFeedback: "做得太好了！你的身體你做主！記住「說不 → 離開 → 告訴信任的大人」，任何讓你不安的秘密都不需要幫別人守！"
      }
    },
    {
      id: "ev_24",
      topicId: "body_autonomy",
      cardType: "event",
      grades: ["low", "mid", "high"],
      difficulty: 1,
      realm: "陽光遊樂園（虛構世界）",
      title: "好秘密與壞秘密的分辨",
      summary: "在遊樂園裡，一位大人說要帶小豆去沒人的倉庫看「只屬於兩人的秘密驚喜」，還要求小豆不能告訴爸媽。",
      selSkills: ["responsible_decision"],
      badgeId: "safety",
      interactiveType: "branching_story",
      data: {
        sceneEmoji: "🎡✋",
        steps: [
          {
            speaker: "神祕路人",
            text: "「小豆，跟我去後面安靜的倉庫拿大禮物吧，這是我們兩個人的秘密，千萬不要告訴爸媽喔！」",
            choices: [
              {
                label: "大聲拒絕「不要！」，立刻跑回明亮的人群中找爸媽或服務台人員！",
                quality: "great",
                nextStep: 1,
                reply: "非常機警！真正的好秘密（像生日派對）會讓人開心且最後會公開；會讓你不安、還要你遠離人群瞞著大人的「壞秘密」一定要立刻拒絕！"
              },
              {
                label: "先往出口與人多的方向快走，馬上告訴爸媽剛剛有人想帶自己去偏僻地方。",
                quality: "great",
                nextStep: 1,
                reply: "快速離開並馬上告知信任的大人，這是最保護自己的勇者行動！"
              },
              {
                label: "好奇是什麼禮物，跟過去看一下下應該沒關係吧。",
                quality: "reflect",
                nextStep: 1,
                reply: "千萬不要跟陌生人或讓人不安的人前往偏僻無人的地方喔！再吸引人的禮物都比不上你的安全重要。"
              }
            ]
          },
          {
            speaker: "守護精靈",
            text: "「你分辨得超清楚！什麼樣的秘密一定要告訴信任的大人？」",
            choices: [
              {
                label: "「只要讓我感到害怕、困惑、不舒服，或要求我隱瞞爸媽老師的秘密，都要立刻說出來！」",
                quality: "great",
                ending: "陽光遊樂園亮起了安全守護光環，你的機警獲得了安全徽章！"
              }
            ]
          }
        ],
        wisdomSummary: "身體自主權與人身安全最重要：不跟人去偏僻處、不保守讓人不安的「壞秘密」，立刻向信任的大人求助！"
      }
    },
    {
      id: "ev_25",
      topicId: "body_autonomy",
      cardType: "quest",
      grades: ["low", "mid"],
      difficulty: 1,
      realm: "健康守護站",
      title: "拜訪校園健康守護者",
      summary: "想知道身體不舒服或遇到界線困擾時可以找誰聊聊嗎？請在南和校園收集 2 顆粉紅愛心線索，並拜訪【護理師】！",
      selSkills: ["self_awareness", "responsible_decision"],
      badgeId: "safety",
      rewardItemId: "card_boundary",
      interactiveType: "campus_clue_hunt",
      data: {
        targetNpcId: "nurse",
        clueLocations: [
          { x: -12, y: 0, z: -6, label: "身體界線線索" },
          { x: -18, y: 0, z: 2, label: "安心求助線索" }
        ],
        brief: "在南和校園收集 2 顆愛心線索球，再前往下操場西側健康守護站與【護理師】對話！",
        completeText: "護理師溫暖地說：「不論是身體擦傷，還是心裡覺得不安心、遇到界線問題，健康中心永遠歡迎你來聊聊！」"
      }
    },

    // =========================================================================
    // TOPIC 10: 尊重差異、多元文化與包容 (diversity_inclusion) — 2 Cards
    // =========================================================================
    {
      id: "ev_26",
      topicId: "diversity_inclusion",
      cardType: "event",
      grades: ["low", "mid", "high"],
      difficulty: 1,
      realm: "世界美食嘉年華",
      title: "異國便當的奇妙香氣",
      summary: "嘉年華上，來自遠方島嶼的新朋友妮娜帶來家鄉特製的香料點心，有人皺眉說「這個味道好怪喔」。",
      selSkills: ["social_awareness", "relationship"],
      badgeId: "respect",
      interactiveType: "branching_story",
      data: {
        sceneEmoji: "🍛🌈",
        steps: [
          {
            speaker: "新朋友・妮娜",
            text: "妮娜開心地打開媽媽做的家鄉點心，旁邊卻有人捏著鼻子說：「好怪的味道，看起來黑黑的。」妮娜有點不好意思地想把盒子蓋上。",
            choices: [
              {
                label: "好奇又友善地問：「好特別喔！這是你們家鄉的點心嗎？可以介紹裡面有哪些食材嗎？」",
                quality: "great",
                nextStep: 1,
                reply: "妮娜眼睛一亮，開心地介紹起家鄉的節慶故事與香料，原本覺得奇怪的夥伴也忍不住說「聽起來好酷喔！」"
              },
              {
                label: "溫和提醒大家：「不同文化的食物風味本來就不同，就算不習慣也可以保持禮貌喔！」",
                quality: "great",
                nextStep: 1,
                reply: "大家意識到不該用「好怪」來批評別人的文化，紛紛向妮娜道歉並一起交換品嚐點心！"
              },
              {
                label: "跟著說看起來真的不太習慣，叫妮娜收起來。",
                quality: "reflect",
                nextStep: 1,
                reply: "我們不需要強迫自己喜歡每一種味道，但用禮貌和好奇心尊重不同文化，能讓新朋友感受到被接納的溫暖喔！"
              }
            ]
          },
          {
            speaker: "妮娜",
            text: "「謝謝你們願意認識我的家鄉文化！你覺得多元文化最棒的地方是什麼？」",
            choices: [
              {
                label: "「就像彩虹有不同顏色一樣，互相尊重與交流會讓世界更豐富有趣！」",
                quality: "great",
                ending: "世界美食嘉年華成了大家最難忘的派對，尊重徽章閃耀著七彩光芒！"
              }
            ]
          }
        ],
        wisdomSummary: "不同族群、語言、飲食與家庭背景都是珍貴的文化寶藏！用好奇與禮貌取代嘲笑，世界更溫暖！"
      }
    },
    {
      id: "ev_27",
      topicId: "diversity_inclusion",
      cardType: "quest",
      grades: ["mid", "high"],
      difficulty: 2,
      realm: "星光合作工坊",
      title: "多元優勢合作板",
      summary: "工坊要製作一本有聲故事書，三位夥伴各有不同的特質與需求（包含不擅長快速朗讀、但超會畫插畫的夥伴）。請幫大家發揮所長！",
      selSkills: ["social_awareness", "relationship"],
      badgeId: "empathy",
      interactiveType: "fair_assign",
      data: {
        prompt: "尊重每個人的差異與優勢，幫三位夥伴配對最適合他們的創作角色：",
        characters: [
          { id: "c_art", name: "小繪（閱讀較慢但想像力豐富）", trait: "看字需要多一點時間，但畫出的奇幻場景令人驚嘆", avatar: "🎨" },
          { id: "c_voice", name: "小音（聲音溫暖有表情）", trait: "最喜歡幫不同角色配音、說生動的故事", avatar: "🎙️" },
          { id: "c_plan", name: "小序（細心愛整理）", trait: "擅長規劃頁數順序、幫忙校對與鼓勵大家", avatar: "📋" }
        ],
        tasks: [
          { id: "dt1", label: "🖌️ 繪製奇幻故事插畫", idealChar: "c_art" },
          { id: "dt2", label: "🎧 錄製有聲故事旁白", idealChar: "c_voice" },
          { id: "dt3", label: "📑 整理章節順序與排版", idealChar: "c_plan" }
        ],
        successFeedback: "完美包容與合作！每個人都有學習步調不同的地方，也都有發光的強項，互相補位就是最棒的團隊！"
      }
    },

    // =========================================================================
    // TOPIC 11: 人際互動及衝突處理 (interpersonal_conflict) — 2 Cards
    // =========================================================================
    {
      id: "ev_28",
      topicId: "interpersonal_conflict",
      cardType: "event",
      grades: ["low", "mid", "high"],
      difficulty: 2,
      realm: "積木合作村",
      title: "橋樑設計的意見分歧",
      summary: "兩位好友阿布和莉亞為了「彩虹橋要做成彎的還是直的」爭執不下，氣氛越來越僵！",
      selSkills: ["self_management", "relationship", "responsible_decision"],
      badgeId: "empathy",
      interactiveType: "branching_story",
      data: {
        sceneEmoji: "🌉🤝",
        steps: [
          {
            speaker: "積木夥伴們",
            text: "阿布說：「直橋最堅固！」莉亞說：「彎橋才漂亮！」兩個人越講越大聲，都快不想合作了。",
            choices: [
              {
                label: "先請兩人深呼吸輪流說出理由，再一起想想「能不能把直橋的堅固和彎橋的拱門結合起來？」",
                quality: "great",
                nextStep: 1,
                reply: "太有創意了！兩人靜下來聽懂彼此都在乎「讓橋更好」，最後設計出超酷的「堅固直路＋彩虹拱門橋」！"
              },
              {
                label: "提議先做兩個迷你模型測試看看，或者分工：前段做直橋、觀景台做彎橋，兩邊的點子都能實現！",
                quality: "great",
                nextStep: 1,
                reply: "這也是很棒的雙贏做法！沒有人被迫全部放棄，兩個人都開心地動手開工了！"
              },
              {
                label: "用剪刀石頭布決定，輸的人就完全不能出意見。",
                quality: "reflect",
                nextStep: 1,
                reply: "猜拳雖然很快，但如果沒有先聽懂對方的理由，輸的人可能會覺得委屈。先互相傾聽再找折衷或結合點子，友誼會更長久喔！"
              }
            ]
          },
          {
            speaker: "阿布與莉亞",
            text: "「原來意見不同不代表感情不好！只要好好溝通，反而能想出比原本更棒的點子！」",
            choices: [
              {
                label: "「用『我聽見你的想法是…我覺得…』來溝通，就能把衝突變成合作的機會！」",
                quality: "great",
                ending: "積木合作村的彩虹橋正式通車，成為全島最美麗的友誼地標！"
              }
            ]
          }
        ],
        wisdomSummary: "人際衝突沒有唯一標準答案！先冷靜傾聽彼此的需要，尋找「你贏我也贏」的創意折衷，就能化解分歧。"
      }
    },
    {
      id: "ev_29",
      topicId: "interpersonal_conflict",
      cardType: "quest",
      grades: ["mid", "high"],
      difficulty: 2,
      realm: "友誼溝通坊",
      title: "真誠道歉與修復友誼",
      summary: "小楓因為急著玩球，不小心撞掉米樂的畫還脫口說了一句氣話，現在很後悔想和好。請排出修復友誼的好步驟！",
      selSkills: ["self_awareness", "relationship"],
      badgeId: "empathy",
      interactiveType: "sequence_order",
      data: {
        prompt: "不小心傷害了朋友想真誠修復關係時，請排出最溫暖有效的順序：",
        steps: [
          { id: "ic1", text: "🪞 先靜下來反思自己哪裡做得不妥，不找藉口推卸責任" },
          { id: "ic2", text: "💗 主動走向朋友，看著對方真誠說「對不起，我剛才太急了」" },
          { id: "ic3", text: "👂 專心聽朋友說出他的感受，接納他可能還需要一點時間" },
          { id: "ic4", text: "🤝 一起討論怎麼補救（例如幫忙整理畫紙）並約定下次更小心" }
        ],
        successFeedback: "真誠的道歉需要勇氣，也能讓友誼變得更堅固！你已經掌握了人際修復的魔法！"
      }
    },

    // =========================================================================
    // TOPIC 12: 求助能力及生活安全 (help_seeking) — 1 Mega Card + Linked Helpers
    // =========================================================================
    {
      id: "ev_30",
      topicId: "help_seeking",
      cardType: "quest",
      grades: ["low", "mid", "high"],
      difficulty: 1,
      realm: "迷霧廣場（虛構世界）",
      title: "迷路與求助的勇者智慧",
      summary: "在虛構的迷霧市集裡，小豆跟家人走散了！現場有各種人物與設施，請辨識出「安全求助對象」與「該避開的危險做法」！",
      selSkills: ["self_management", "responsible_decision"],
      badgeId: "wisdom",
      rewardItemId: "card_adult",
      interactiveType: "hazard_spotter",
      data: {
        prompt: "走散時想求助，請點擊找出所有「不安全、應該避開的做法或陷阱」（共 3 項）：",
        items: [
          { id: "hs1", emoji: "🚗", name: "答應陌生人上他的車說要載你去找爸媽", isHazard: true, reason: "絕對不能上陌生人的車！就算對方說認識你爸媽也不行！" },
          { id: "hs2", emoji: "🏪", name: "走進明亮的便利商店或服務台請店員協助聯絡家人", isHazard: false, reason: "商店櫃檯與服務台人員是很安全、可靠的求助對象！" },
          { id: "hs3", emoji: "🌑", name: "自己一個人跑到昏暗無人的小巷子裡亂找", isHazard: true, reason: "跑到偏僻暗巷會更難被家人找到，也更容易遇到危險！" },
          { id: "hs4", emoji: "👮", name: "向穿著制服的警察或巡守人員求助", isHazard: false, reason: "警察與現場工作人員能安全協助聯絡家人！" },
          { id: "hs5", emoji: "🤫", name: "不敢告訴任何人，怕被罵所以躲在貨車後面哭", isHazard: true, reason: "躲在車子後面非常危險（駕駛看不到你），遇到困難勇敢找可信任的大人求助才是對的！" },
          { id: "hs6", emoji: "📞", name: "記住家人聯絡電話或請服務台廣播協尋", isHazard: false, reason: "冷靜留在明亮公共場所並請服務台廣播，非常聰明安全！" }
        ],
        successFeedback: "滿分安全求助！記住：遇到高風險或緊急狀況，永遠不需要小朋友獨自硬撐，留在明亮處向可信任的大人求助最有智慧！"
      }
    }
  ];

  window.HERO_EVENTS = {
    EVENT_CARDS,
    getById: (id) => EVENT_CARDS.find((e) => e.id === id),
    filter: ({ grade, topicId, difficulty }) => {
      return EVENT_CARDS.filter((ev) => {
        if (grade && grade !== "all" && !ev.grades.includes(grade)) return false;
        if (topicId && topicId !== "all" && ev.topicId !== topicId) return false;
        if (difficulty && difficulty !== "all" && String(ev.difficulty) !== String(difficulty)) return false;
        return true;
      });
    }
  };
})();
