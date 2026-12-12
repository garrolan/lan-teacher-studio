// 校園地震圖 109.09。座標只表示圖面相對位置，分段保留原圖箭頭間的空白。
// 3D 與地圖共用各段。第二樓在示意圖展開，立體模型以樓高和梯段重疊表示。
const lessons = [
 {name:'三甲教室',floor:'1F',en:'Classroom',icon:'desk',color:'#ffde91',scene:'class',
  story:'小禾正在三甲上美術課，桌邊有盒彩色筆。',risk:'哪裡的玻璃可能破掉？',safe:'靠窗的位置',other:'堅固的課桌下',why:'玻璃可能碎裂。先認清窗戶在哪裡，身旁的堅固課桌可以掩護。',desk:'課桌',
  routeQ:'老師確認可以疏散了。三甲要去哪裡集合？',routeA:'跟著老師到下操場',routeB:'自己去校門口等家人',routeWhy:'校圖上的集合標誌在下操場。要跟著班級，老師才能確認大家都到了。',
  legs:[['走出三甲，跟好隊伍','in',[[575,401,0],[575,348,0]]],['跟老師走向下操場集合區','out',[[561,299,0],[508,221,0]]]]},
 {name:'圖書室',floor:'2F',en:'Library',icon:'books',color:'#c8dafd',scene:'library',
  story:'小禾剛借到一本恐龍圖鑑，坐在閱讀桌旁。',risk:'地震時，哪裡的東西容易掉下來？',safe:'高書架旁',other:'堅固的閱讀桌下',why:'書架可能傾倒，書也會掉下來。選離書架和窗戶遠的堅固桌子。',desk:'閱讀桌',
  routeQ:'老師示意下樓。圖書室這側的樓梯靠近哪一班？',routeA:'二甲這側',routeB:'三甲這側',routeWhy:'看校圖，圖書室的箭頭通往中廊旁、二甲這一側的樓梯。',
  legs:[['往二甲這側的樓梯','in',[[375,472,1],[412,472,1],[412,382,1]]],['跟著老師，扶好扶手慢慢下樓','stair',[[412,382,1],[412,337,0]]],['跟班級進入下操場','out',[[402,299,0],[464,221,0]]]]},
 {name:'中廊',floor:'1F',en:'Hallway',icon:'hall',color:'#b8ecdf',scene:'hall',
  story:'下課了，小禾在中廊等朋友。這裡沒有桌子。',risk:'頭頂有吊燈，身旁有玻璃。要避開哪裡？',safe:'玻璃旁和吊燈下',other:'身旁沒有落物的地方',why:'玻璃和吊燈都可能讓人受傷。平常經過走廊時，先看清身旁和頭頂。',avoid:'玻璃、吊燈',
  routeQ:'中廊前方的動線不清楚，先怎麼做？',routeA:'留在安全處，聽老師指揮',routeB:'自己選一邊繞過司令台',routeWhy:'校圖沒單獨標出中廊起步的箭頭。先聽現場師長指揮，不自己找捷徑。',
  note:'中廊起步段未單獨標示',legs:[]},
 {name:'自然教室',floor:'2F',en:'Science room',icon:'flask',color:'#e3d6ff',scene:'science',
  story:'自然課正在觀察種子，小禾的座位旁有一張清空的堅固桌子。',risk:'地震來時，哪裡可能有碎片或藥品灑出？',safe:'玻璃器材和藥品櫃旁',other:'清空的堅固桌子下',why:'玻璃可能破裂，藥品也可能灑出。先保護自己，別伸手接器材。',desk:'空桌',
  routeQ:'老師說可以走了。校圖上的自然教室箭頭往哪裡？',routeA:'往教研室那端的樓梯',routeB:'穿過教學樓去活動中心',routeWhy:'自然教室和教研室在同一側。依校圖往教研室那端下樓，再跟隊到下操場。',
  legs:[['沿教研室這側前進','in',[[127,294,1],[127,177,1]]],['跟隊扶好扶手下樓','stair',[[146,176,1],[253,176,0]]],['聽老師指揮，進入下操場','out',[[276,218,0],[380,218,0]]]]},
 {name:'下操場',floor:'戶外',en:'Lower court',icon:'ball',color:'#ffcfb8',scene:'court',
  story:'球滾走了！小禾正站在下操場空曠處。',risk:'在操場上，哪裡可能有東西倒下來？',safe:'球架或擋土牆旁',other:'遠離建築的空地',why:'避開球架、建築和擋土牆。待在身邊空曠處，先別追球。',avoid:'球架、擋土牆',
  routeQ:'你已經在下操場了。搖晃停止後呢？',routeA:'依老師指示到班級集合處',routeB:'先回教室找同學',routeWhy:'留在安全空地，聽老師指示整隊。不要回到建築裡。',
  legs:[['跟著老師到班級集合區','out',[[680,224,0],[610,224,0]]]]},
 {name:'和童農場',floor:'戶外',en:'School farm',icon:'plant',color:'#daed9d',scene:'farm',
  story:'小禾放下小水壺，在菜畦旁的空地看新芽。',risk:'農場裡哪裡可能有落物？',safe:'棚架下和外牆旁',other:'離棚架遠的空地',why:'棚架可能倒下，外牆也可能有落物。記住身邊安全空地的位置。',avoid:'棚架、外牆',
  routeQ:'農場在平面圖上，但地震圖沒有畫出農場的起步路線。該怎麼辦？',routeA:'留在安全處，跟隨現場師長',routeB:'自己往廚房找捷徑',routeWhy:'不能把鄰近建築的路線當作農場路線。等老師確認後一起走。',
  note:'農場起步段未標示',legs:[]},
 {name:'活動中心',floor:'2F',en:'Activity hall',icon:'music',color:'#ffd1e1',scene:'activity',
  story:'社團時間，小禾在活動中心的堅固桌旁畫海報。',risk:'地震時，哪裡可能有物品掉下來？',safe:'吊掛設備下方',other:'身旁的堅固桌下',why:'避開吊掛設備和窗戶，不要在搖晃時往樓梯跑。',desk:'長桌',
  routeQ:'校圖上，活動中心這一側要往哪裡下樓？',routeA:'往三甲這側的樓梯',routeB:'穿過中廊去圖書室那側',routeWhy:'活動中心箭頭指向中廊旁、三甲這側的樓梯。跟緊老師，保持間距。',
  legs:[['沿活動中心往三甲這側','in',[[747,472,1],[544,472,1],[544,382,1]]],['扶好扶手，依序下樓','stair',[[544,382,1],[544,337,0]]],['跟著老師到下操場','out',[[561,299,0],[508,221,0]]]]},
 {name:'集合區',floor:'下操場',en:'Assembly point',icon:'flag',color:'#b5e1fa',scene:'line',assembly:true,
  story:'小禾已跟老師來到下操場。隊伍裡有同學舉起手。',risk:'老師準備點名，先做什麼？',safe:'留在班級隊伍裡，聽點名',other:'離開隊伍，去找別班朋友',why:'點名時不要離開隊伍，老師才知道你已經安全抵達。',legs:[]}
]
function campusDiagram(l,active=-1,small=false){
 const rect=(x,y,w,h,label,c='#ffe3a8',size=22)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="7" fill="'+c+'" stroke="#739299" stroke-width="1.6"/>'+txt(x+w/2,y+h/2+size*.33,label,size)
 const txt=(x,y,t,s=20,fill='#183e58')=>'<text text-anchor="middle" x="'+x+'" y="'+y+'" font-size="'+s+'" fill="'+fill+'">'+t+'</text>'
 const start=[[575,401],[375,472],[480,402],[127,294],[680,224],[892,358],[747,472],[493,208]][lessons.indexOf(l)]
 let s='<svg role="img" aria-label="'+l.name+'與下操場集合區示意，圖上方為上操場" viewBox="0 0 960 570" xmlns="http://www.w3.org/2000/svg" font-weight="bold"><rect width="960" height="570" rx="24" fill="#e9f5df"/>'
 s+='<rect x="244" y="14" width="490" height="99" rx="50" fill="#81ce8b" stroke="#f08d62" stroke-width="18"/>'+txt(490,71,'上操場',26)
 s+=rect(263,125,155,28,'擋土牆','#c5c8c8',18)+rect(418,125,146,28,'操場階梯','#fdfdfd',18)+rect(564,125,141,28,'擋土牆','#c5c8c8',18)
 s+=rect(267,155,438,152,'','#a5e4d2')+txt(490,273,'下操場',26)+rect(306,237,80,34,'急救站','#fff',20)+rect(544,170,112,34,'指揮中心','#fff',20)
 s+=rect(711,155,92,152,'遊戲區','#fbefb9')+rect(836,155,112,149,'廚房')+rect(841,312,107,65,'和童農場','#c7e794',20)+rect(841,384,107,62,'蝴蝶館','#fad9eb',20)
 s+=rect(64,155,112,44,'樓梯','#fff')+rect(176,155,81,44,'樓梯','#fff')+rect(64,199,112,51,'教研室','#dfdcff')+rect(64,250,112,57,'自然教室','#dfdcff',21)+rect(176,199,81,51,'校長室')+rect(176,250,81,57,'辦公室')+txt(119,143,'2F')+txt(218,143,'1F')
 s+=rect(239,321,105,39,'花園','#cceaa8')+rect(374,323,67,43,'樓梯','#fff')+rect(445,310,70,33,'司令台','#dec8b0',18)+rect(519,323,67,43,'樓梯','#fff')
 s+=rect(119,371,89,57,'健康中心','#ffe0a9',18)+rect(208,371,88,57,'電腦','#ffe0a9',19)
 for(let i=0;i<6;i++)s+=rect([296,371,519,594,669,744][i],371,75,57,'一二三四五六'[i]+'甲')
 s+=rect(446,350,70,150,'中廊','#fff6d7')+rect(119,433,130,67,'視聽教室','#dfdcff')+rect(249,433,85,67,'美勞','#dfdcff')+rect(334,433,107,67,'圖書室','#dfdcff')+rect(519,433,300,67,'活動中心','#dfdcff')
 s+=txt(83,406,'1F',24)+txt(83,471,'2F',24)+txt(479,545,'圓環・校門',22)+txt(265,544,'前庭')+txt(676,544,'前庭')
 for(let [i,[label,kind,ps]] of l.legs.entries()){
  const c=kind==='out'?'#c83b32':'#006d56',p=ps[ps.length-1],q=ps[ps.length-2],angle=Math.atan2(p[1]-q[1],p[0]-q[0])*180/Math.PI
  const d=ps.map(([x,y])=>x+','+y).join(' ')
  s+='<g opacity="'+(active<0||i===active?1:.27)+'"><polyline points="'+d+'" fill="none" stroke="#fff" stroke-width="13"/><polyline points="'+d+'" fill="none" stroke="'+c+'" stroke-width="8" '+(kind==='out'?'':'stroke-dasharray="13 6"')+'/><path transform="translate('+p[0]+' '+p[1]+') rotate('+angle+')" d="M-18 -12L5 0L-18 12Z" fill="'+c+'"/></g>'
 }
 s+=rect(424,166,110,42,'集合區','#ffec62',25)
 s+='<circle cx="'+start[0]+'" cy="'+start[1]+'" r="11" fill="#2462cf" stroke="white" stroke-width="4"/>'
 return s+'</svg>'
}
