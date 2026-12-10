# 🏫 南和友善校園大冒險（3D 友善校園探索遊戲）

> **南和國小・友善校園 3D 自由探索 × 4 種多元任務 × 12 大教育主題 × SEL 社會情緒學習**

本專案為獨立資料夾專案，**不覆寫**既有《南和校園防災小英雄》或《南和英語校園冒險》遊戲。以溫馨明亮的南和國小 3D 校園為友善探索基地，所有具衝突性或安全挑戰的教育情境皆發生在穿越「友善時空之門」後的虛構奇幻世界，採用虛構角色，不影射真實師生，亦不蒐集任何學生個人資料。

---

## 一、快速啟動與跨裝置遊玩方式

1. **電腦單機直接遊玩**：直接以 Chrome / Edge / Safari 開啟 `index.html` 即可遊玩（已內建 `vendor/three.min.js`，離線可用）。
2. **平板 / 手機 / QR Code 班級共學入口**：
   - 將整個 `南和勇者傳說_時空之門` 資料夾上傳至學校網頁空間、GitHub Pages 或區域網路伺服器。
   - 開啟標題畫面點擊 **「📱 QR Code 入口」**，即可產生掃描連結，並支援透過網址參數指定教學情境：
     - 低年級入口：`index.html?grade=low`
     - 中年級入口：`index.html?grade=mid`
     - 高年級入口：`index.html?grade=high`
     - 指定單一教育主題：`index.html?topic=traffic_safety`（或 `gender_equality`、`anti_bullying`、`anti_drug_safety`、`crc_rights` 等）
3. **隱私與安全設計**：不強制註冊、不連線回傳個資，勇者徽章與故事圖鑑僅保存在使用者裝置的 `localStorage` 中。

---

## 二、專案檔案結構

```text
南和勇者傳說_時空之門/
├── index.html                  # 主介面（標題篩選、3D HUD、互動視窗、勇者圖鑑、事件庫、QR入口）
├── css/
│   └── style.css               # 奇幻冒險風格響應式樣式（支援桌機、平板、手機）
├── js/
│   ├── audio.js                # 溫馨奇幻 Web Audio 音效與中文語音模組
│   ├── data_framework.js       # 12大教育主題、5大SEL能力、7大徽章、道具協助卡、師長NPC、時空門座標
│   ├── data_events.js          # 30張事件卡與7種互動機制題庫（獨立資料結構）
│   ├── campus.js               # 南和國小 3D 校園場景、發光時空之門、師長 NPC、友善寶箱與線索球
│   └── game.js                 # 3D 移動與觸控搖桿、擲骰機制、7種互動引擎、勇者圖鑑與小地圖
├── vendor/
│   ├── three.min.js            # Three.js r128 本機函式庫
│   └── three-LICENSE.txt
└── README_新增事件與使用說明.md  # 本說明文件
```

---

## 三、如何新增事件卡與情境（免改引擎程式碼）

所有事件卡均集中於 `js/data_events.js` 的 `EVENT_CARDS` 陣列中。老師或開發者只需在陣列尾端貼上新的物件，遊戲中的**隨機時空之門、擲骰抽卡、事件卡圖書館、年級／主題篩選與勇者圖鑑**就會自動納入新事件！

### 1. 可用的 12 個教育主題代碼 (`topicId`)
| 代碼 (`topicId`) | 教育主題 |
| --- | --- |
| `gender_equality` | 1. 性別平等教育 |
| `human_rights` | 2. 人權教育 |
| `crc_rights` | 3. CRC兒童權利公約 |
| `anti_bullying` | 4. 校園霸凌防制 |
| `anti_drug_safety` | 5. 反毒與拒絕危險物品 |
| `life_education` | 6. 生命教育 |
| `traffic_safety` | 7. 交通安全教育 |
| `sel_core` | 8. SEL社會情緒學習 |
| `body_autonomy` | 9. 身體自主及人身安全 |
| `diversity_inclusion` | 10. 尊重差異、多元文化與包容 |
| `interpersonal_conflict` | 11. 人際互動及衝突處理 |
| `help_seeking` | 12. 求助能力及生活安全 |

### 2. 可用的 7 種互動玩法 (`interactiveType`)
- `branching_story`：多階段故事分支與角色對話（允許多種合理人際做法）
- `fair_assign`：公平任務分配板（依興趣與專長配對角色與工作）
- `traffic_cross`：互動交通場景過馬路模擬（多關卡視覺化判斷）
- `hazard_spotter`：危險物品與安全辨識找找看（點選辨識安全／危險項目）
- `sequence_order`：行動順序排列任務（依序點選安全處置步驟）
- `emotion_workshop`：情緒溫度計＋深呼吸冷靜＋同理回應工坊
- `campus_clue_hunt`：3D 校園實地蒐集線索球並向校園師長 NPC 回報

### 3. 新增事件卡範本（以故事分支 `branching_story` 為例）

打開 `js/data_events.js`，在 `EVENT_CARDS` 陣列最後一筆加上逗號後，加入以下格式：

```javascript
{
  id: "ev_31",                                // 唯一編號（不可重複）
  topicId: "interpersonal_conflict",          // 12 大主題代碼之一
  cardType: "event",                          // "event" | "quest" | "helper"
  grades: ["low", "mid", "high"],             // 適用年級
  difficulty: 1,                              // 1（基礎）或 2（進階）
  realm: "星光野餐坡（虛構世界）",               // 虛構奇幻場景名稱
  title: "輪流玩盪鞦韆的約定",                   // 事件卡標題
  summary: "兩位小夥伴都想先玩最後一座鞦韆，請幫忙找出和平輪流的方法！",
  selSkills: ["self_management", "relationship"], // 對應 SEL 核心能力
  badgeId: "empathy",                         // equality | respect | courage | wisdom | life | empathy | safety
  interactiveType: "branching_story",
  data: {
    sceneEmoji: "🎠💛",
    steps: [
      {
        speaker: "小夥伴・阿奇",
        text: "「我先跑到的，我想先玩！」另一位夥伴也說「可是我剛剛已經等很久了！」",
        choices: [
          {
            label: "提議大家一起數 20 下就換人，而且先玩的人幫對方推幾下！",
            quality: "great",
            ending: "兩位夥伴開心地約定好輪流規則，還變成了互推鞦韆的好朋友！"
          },
          {
            label: "先聽聽雙方各等了多久，再一起用公平的方法決定先後順序。",
            quality: "great",
            ending: "先傾聽再協調，兩個人都覺得被尊重，玩得超開心！"
          }
        ]
      }
    ],
    wisdomSummary: "輪流與分享能讓大家一起玩得更久更開心，沒有單一標準答案，只要雙方都覺得公平尊重就是好方法！"
  }
}
```

### 4. 撰寫安全與適齡檢核原則
- **虛構世界隔離**：衝突與危險辨識一律設定於時空之門後的虛構世界與虛構角色。
- **不羞辱、不貼標籤**：反思選項請採溫和引導語氣（`quality: "reflect"`），不以答案評斷玩家人格。
- **鼓勵求助大人**：高風險或人身安全情境應明確引導「保護自己、離開現場、告訴可信任的大人」。
