// Each route uses the city marker, not a national centroid. Dioramas combine several sites.
window.JOURNEYS = {
  taiwan:["南和","Nanhe","Welcome to our school!","歡迎來到我們的學校！","新埔和關西交界的校園裡，你想帶新朋友先去哪裡？"],
  japan:["東京","Tokyo","Which train goes to Tokyo?","哪一班車到東京？","從東京車站出發，找一找列車和月台。富士山在東京西南方。"],
  uk:["倫敦","London","Can we take the bus?","我們可以搭公車嗎？","找出伊莉莎白塔的鐘面。大笨鐘藏在塔裡！"],
  egypt:["開羅","Cairo","What is in this dish?","這道菜裡有什麼？","看看尼羅河畔的新舊生活。金字塔在鄰近開羅的吉薩。"],
  australia:["雪梨","Sydney","Where is the ferry?","渡輪在哪裡？","看看歌劇院的屋頂。大堡礁遠在澳洲東北外海，和雪梨港相隔很遠。"],
  philippines:["馬尼拉","Manila","What languages do you speak?","你會說哪些語言？","在馬尼拉找彩繪吉普尼。伊富高梯田在呂宋島北部山區。"]
};
[
  ["meet","跨國連線・約好見面時間","南和小時鐘","南和班上約馬尼拉和東京的夥伴視訊。南和上午 9 點開始，各地的時鐘會顯示幾點？","馬尼拉 9 點，東京 10 點。","馬尼拉 10 點，東京 9 點。","馬尼拉和東京都是 9 點。","臺灣和菲律賓同為 UTC+8，日本是 UTC+9，快 1 小時。"],
  ["market","國際市集・先聽再決定","友善小主人","倫敦和開羅的夥伴要到南和野餐。你負責選點心，怎麼讓每個人都有機會參加？","先詢問每個人的飲食需求，準備有材料說明的選擇。","按照夥伴住的城市替他們選好，不需要再問。","只準備自己最喜歡的一種，請大家都吃一口。","住在同一座城市，飲食需求也會不同。先問「What can you eat?」再一起選。"],
  ["photo","兩地交換・照片裡的故事","小小策展人","你和菲律賓同學要一起展出南和農場與伊富高梯田的照片。哪種做法能讓觀眾更認識兩地？","先確認分享許可，邀請兩地的耕作者各自介紹照料作物的方法。","只選最漂亮的照片，把兩地都標成同一座農場。","直接貼出同學的私人相簿連結，讓大家自己猜。","尊重分享意願，標清楚地點，讓在地的人說自己的故事。"]
].forEach(([id,title,badge,prompt,a,b,c,why],i)=>{
  QUEST_DATA.COMPARE_CHALLENGES.push({id:"exchange_"+id,title,badge,prompt,icon:["🕘","🥗","📷"][i],
    options:[a,b,c].map((text,n)=>({text,correct:n===0,feedback:n===0?why:["對照臺灣、菲律賓與日本的時區再算一次。","想一想，住在哪裡能告訴你對方喜歡吃什麼嗎？","誰有權決定照片能不能分享？哪個方法可以聽見在地的聲音？"][i]}))});
});
