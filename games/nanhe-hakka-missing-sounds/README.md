# 南和好客庄——消失的聲音

[開始遊戲](https://garrolan.github.io/lan-teacher-studio/games/nanhe-hakka-missing-sounds/)

校園裡的客語聲音消失了。跟著花燈拜訪十個地點，和校長、老師、同學一起把聲音找回來。可單機開啟 index.html，檔案和子目錄須完整保留，瀏覽器需支援 WebGL。

## 帶著孩子玩

- 初學模式預設慢放 0.85 倍，對照漢字、拼音和華語。第一次去校門口，試著聽出「來尞」和「承蒙」用在什麼時候。
- 自由探索可從地圖選站，點花燈、角色或物品聽原音。地圖的「找同伴」另有八位角色，蝴蝶生態園在西南角，蝴蝶館在東側。
- 聽力挑戰先隱藏發音提示，可重聽、慢聽或看提示。對話中先聽對方的詞，再選下一句會用的詞。答錯不扣分，可依序比較兩段錄音。
- 三甲、四甲的文具和農場的蔬菜要在校園裡領取。下操場面向上操場時，西側為左、東側為右。選對後前往對應的寶箱，再依提示跳起來。
- 十站都完成後，依順序選出三段原音對應的詞卡。回地圖還能繼續收集。圖鑑的勾代表已收到詞卡，包括任務獎勵，不能視為熟練程度。答錯的詞會加入「再練」，重新練習答對即可移除。

## 操作

| 功能 | 電腦 | 平板或手機 |
|---|---|---|
| 移動及加速 | 方向鍵或 WASD，Shift 跑 | 左搖桿，跑步按鈕 |
| 轉向及移動 | 拖曳轉向、滾輪調距、點地面行走 | 拖曳轉向、點地面行走 |
| 帶路 | F 或點左上任務，移動可接手 | 點左上任務 |
| 互動、領取 | E 或點畫面 | 點角色、物品、右下按鈕 |
| 跳躍 | 空白鍵 | 跳 |
| 地圖、圖鑑、設定 | M、C、Esc | 右側地圖或右上按鈕 |

無須登入。進度只存本機瀏覽器，包含已完成任務、同伴對話、詞卡和複習清單，未完成的小題不會接續。舊版存檔可匯入，舊版資料不會被刪除。無上傳、外部分析或網路合成語音。

## 原有場景連結

支援 ?scene=gate、corridor、classroom_west、classroom、health_center、butterfly、farm、playground、library、activity_center。可加 &mode=beginner、explore 或 listening 及 &dialect=hailu。舊的 sixian 參數會明示四縣腔尚未提供。課堂可從地圖複製各站網址，例 [農場聽力練習](https://garrolan.github.io/lan-teacher-studio/games/nanhe-hakka-missing-sounds/?scene=farm&mode=listening&dialect=hailu)。

## 詞音和來源

客語詞目、海陸腔拼音及 117 個發音音檔沿用遊戲既有的教育部[《臺灣客語辭典》](https://hakkadict.moe.edu.tw/)資料。姓名標示－禁止改作 3.0 臺灣（CC BY-ND 3.0 TW）。原音檔內容不變，播放速度由瀏覽器調整。各詞的辭典序號、檔名及授權說明在 data/hakka_vocab.json，可依[海陸腔下載表](https://hakkadict.moe.edu.tw/resource_download/)核對。情境題、華語提示與遊戲回饋由遊戲提供。校名、和童農場專名及校本整句沒有另配客語音檔，四縣腔尚未提供。教師可在詞卡本機試聽自己的錄音，離開詞卡即清除，不會取代題庫原音。

## 維護

- data/hakka_bundle.js 供線上和離線共用，與既有 JSON 詞條、任務資料一致。改動資料時需一併更新 bundle。原任務設定中的舊座標與長句保留作來源記錄，實際路線和引導分別由 js/world.js 和 js/game.js 管理。
- js/campus.js 依南和國小校園平面圖 V2 相對位置建模，改編自工作室蝴蝶遊戲，兩間教室可進入。樓上的圖書室及活動中心於樓梯口集合。地圖和通行範圍是遊戲示意，沒有提供測量級尺寸或正式導覽。
- js/world.js 管理角色、物品、步行、鏡頭、地面碰撞與格點尋路。js/audio.js 管理原音及本機音效。js/game.js 管理情境、圖鑑、地圖、選項、答題與存檔。
- vendor/three.min.js 使用 Three.js r128，MIT 授權文見 vendor/three-LICENSE.txt。
