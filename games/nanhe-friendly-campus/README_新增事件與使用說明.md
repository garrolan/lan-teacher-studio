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
3. **隱私與安全設計**：使用虛構角色，沒有姓名欄位，徽章和圖鑑儲存在目前瀏覽器的 `localStorage`。無痕或禁止儲存的模式可能無法保留紀錄。

---

### 怎麼玩

- 可隨機出發或自行選擇 11 個任務。年級和玩法適用於隨機及自選任務。老師也可以直接打開「情境卡」，從 12 個主題、30 張卡中選題。
- 電腦用方向鍵或 WASD 移動，拖曳轉向，空白鍵跳躍，E 互動，H 顯示五秒指引，B 開啟圖鑑。平板與手機用左下搖桿、右側動作鍵和拖曳轉向。
- 點小地圖或「地圖」可選地點自動步行，方向鍵或搖桿可以隨時接手。上操場走中央樓梯。教學樓西端是健康中心，東側依序為廚房、和童農場和蝴蝶館。場景以平面圖 V2 為參考，動線及比例為遊戲示意。
- 四張實地搜查卡要找兩顆線索球再向指定師長回報。找其他師長也能得到指引。真實生活遇到困難，先找身邊信任的大人，可以一直求助到有人協助。
- 情境卡上的「聽中文」「聽英文」可播放示範短句，使用裝置合成的華語及英語音檔。首次按鈕點擊才載入對應檔案。若檔案無法播放，會嘗試瀏覽器語音，文字可照常閱讀。教室可先靜音再共讀。
- 由「圖鑑」查看徽章、寶物、SEL 與故事，選「重新開始紀錄」並確認才會清除。可在生命教育情境卡找到生命徽章。

## 二、專案檔案結構

- `index.html`、`css/style.css` 為畫面和觸控樣式。
- `js/game.js` 負責 3D 操作、情境互動、地圖、進度和雙語短句。新增任務時一併檢查地標、角色和線索座標。
- `js/campus.js` 為 3D 校園、角色和物件，`js/audio.js` 為音效與備援語音。
- `js/data_framework.js` 為教育主題、能力、徽章、角色和校園任務，`js/data_events.js` 為情境卡。
- `voices/` 內的 24 組示範短句共 48 個 MP3，由 Microsoft Hanhan、Zira 電腦語音合成。檔名依題號或主題配對，新增自訂短句時同步準備兩種語言音檔。
- `vendor/` 內含本機 Three.js、QR Code Generator 及 MIT 授權文字。QR 圖案在本機產生，網址固定指向工作室正式入口。

## 三、如何新增事件卡與情境（免改引擎程式碼）

所有事件卡均集中於 `js/data_events.js` 的 `EVENT_CARDS` 陣列中。使用不重複的編號在陣列尾端新增物件後，情境卡、年級／主題篩選與圖鑑就會納入新事件。校園任務另外在 RPG_QUESTS 設定。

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
