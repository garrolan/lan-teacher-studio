# 從南和出發——世界旅行家

以新竹縣關西鎮南和國小為起點的國際教育 3D 遊戲。直接打開 index.html 或將本目錄原樣放到 HTTPS 靜態網站即可使用。需要支援 WebGL 的瀏覽器，無須登入。首頁的 QR 和複製按鈕固定指向[藍老師工作室公開入口](https://garrolan.github.io/lan-teacher-studio/games/nanhe-world-traveler/)。

## 帶班玩法

1. 選「任務旅行」或「自由旅行」。到下操場，按「小蝶帶路」找老師，答對家鄉題拿啟航章。也可先自由參觀和童農場、蝴蝶館和展示館。
2. 按「地球」或 M。拖曳旋轉，滾輪、雙指或加減鍵縮放。點城市或下方目的地看航線，再點同一站或黃色按鈕開啟速覽、問候語與文化小卡。按「南和」重新對準起點。
3. 抵達後用搖桿、方向鍵或 WASD 移動，拖曳調整鏡頭，空白鍵跳躍，靠近後按 E 互動。可直接點角色或在地圖選景點讓小蝶帶路。答錯能看提示重試。每站答對一題即可獲得一章和一件紀念品，還能探索同一站其他任務。
4. 六站集章後，在護照或找教導主任完成七題跨國挑戰即通關。全收集另有 21 題文化任務可完成。回南和展示館選一件紀念品，分享你發現的相同和不同之處。

## 內容維護與隱私

- data/countries.js 含六站、60 張主題卡和 18 則問候語。data/quests.js 含校園角色、21 題文化任務、隨機推薦和原有四題比較。data/journeys.js 增加英語短句與三題跨國交流情境。更改題目時保留既有 id，確保舊進度有效。
- js/scene_campus.js、scene_globe.js、scene_countries.js 分別建立校園、地球和微縮場景，js/game.js 處理鏡頭、導航和獎勵。城市點依經緯度定位，南和位於新埔與關西交界。弧線以半徑 6,371 公里的球面估算兩標記間距離，僅供教學。微縮場景將不同地區的主題並置，景點相對位置和大小均為示意。
- 進度只寫入目前瀏覽器的 nanhe_world_traveler_v1，不要求姓名、學號、定位、相機或麥克風。讀取舊進度時忽略暱稱。共用平板請於交接前從護照重設本機紀錄。封鎖儲存時只保留當次進度。程式無分析追蹤、外部 QR 請求或成績上傳。網站主機仍處理一般頁面請求。
- js/audio.js 用 Web Audio 播放遊戲音效，從 data/voice 播放各站的靜態語音。首頁可試聽，各站速覽、問候語和景點對話可直接重播。語音不依賴裝置的語音合成，也可在關閉遊戲音效後手動播放。帶喇叭的句子可聽，標示文字練習的句子沒有對應音檔。語音署名與授權見 [audio-credits.md](audio-credits.md)。
- 只發布本 build 目錄中的網站檔案。網址如有變更，須同時重製 qr.svg 及更新 js/game.js 的公開網址。網址不變時，現有紙本 QR 可繼續使用。

## 素材與查核連結

- Three.js r128，MIT 授權見 vendor/three-LICENSE.txt。角色、地標與場景以幾何模型和 Canvas 繪製。
- data/land.js 來自 [Natural Earth 1:50m Land](https://www.naturalearthdata.com/downloads/50m-physical-vectors/)，採 [公有領域資料](https://www.naturalearthdata.com/about/terms-of-use/)，經緯度取至 0.1 度。此為海岸線示意，省略細小島嶼和行政邊界。
- hello.wav 為 Dvortygirl 的 [Hello](https://commons.wikimedia.org/wiki/File:En-us-hello.ogg)，公有領域。thanks.wav 為 Mx. Granger 的 [Thank you](https://commons.wikimedia.org/wiki/File:En-us-thank_you_1.ogg)，[CC0](https://creativecommons.org/publicdomain/zero/1.0/)。兩段皆由 Ogg 轉為單聲道 24 kHz WAV 並調整音量。
- [南和國小地理沿革](https://nhes.hcc.edu.tw/p/412-1067-25.php?Lang=zh-tw) · [校園定位參考](https://mapcarta.com/W362685871) · [JR 東日本乘車規定](https://www.jreast.co.jp/en/touchdego/) · [英國國會鐘塔](https://www.parliament.uk/about/living-heritage/building/palace/architecture/palacestructure/towers-of-parliament/) · [開羅時區](https://www.timeanddate.com/time/zone/egypt/cairo) · [雪梨歌劇院屋頂](https://www.sydneyoperahouse.com/our-story/utzon-departs-the-house) · [伊富高梯田](https://whc.unesco.org/en/list/722/) · [菲律賓語言](https://ncca.gov.ph/about-culture-and-arts/culture-profile/philippine-fast-facts/)。
