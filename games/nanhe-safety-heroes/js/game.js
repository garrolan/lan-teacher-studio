
'use strict'
const $=s=>document.getElementById(s)
const iconPaths={
 desk:`<path fill="#83cbff" d="M14 48V21h14v27zM23 45h28v5H23z"/><path d="M10 20h46v10H10z" fill="#ffb04e"/><path d="M16 31v21m33-21v21" stroke-width="5"/><path fill="#fff" d="M22 19l4-10h13l4 10z"/><path d="M32 11v7"/>`,
 books:`<path fill="#f88777" d="M11 11h11v42H11z"/><path fill="#7cd6af" d="M23 16h10v37H23z"/><path fill="#ffc047" d="M34 15l10-3 11 38-10 3z"/><path d="M12 21h9m-9 23h9m3-21h8m-8 22h8m7-19 8-2m-4 18 8-2"/>`,
 hall:`<path fill="#fffcde" d="M9 11h46v42H9z"/><path fill="#87ccf3" d="M22 20h20v32H22z"/><path d="M22 20l-12-8m32 8 12-8M22 52 10 53m32-1 12 1M27 15h10"/><path fill="#f79a57" d="M13 23l5 3v19l-5 2zm38 0-5 3v19l5 2z"/>`,
 flask:`<path d="M23 9h18v7h-3v11l15 21q3 7-5 7H16q-8 0-5-7l15-21V16h-3z" fill="#fff"/><path fill="#68dcba" d="M20 36q7-5 14-1t10 1l9 13q2 6-5 6H16q-8 0-5-6z"/><circle cx="28" cy="44" r="2" fill="#fff"/><path d="M31 22h6m-6 5h6"/>`,
 ball:`<circle cx="32" cy="32" r="24" fill="#ff9145"/><path d="M10 23l44 18M41 10 23 54M23 10q9 20-12 29m41-16q-20 6-12 31" fill="none"/>`,
 plant:`<path d="M32 42V27" stroke-width="4"/><path fill="#57bd70" d="M33 34Q8 34 9 14q25 0 24 20z"/><path fill="#89d747" d="M32 30Q32 7 56 8q-1 20-24 22z"/><path fill="#f5774f" d="M17 39h30l-4 16H21z"/><path d="M15 37h34v7H15z" fill="#ffb869"/>`,
 music:`<path fill="#f17990" d="M24 42V16l28-7v33a8 7 0 1 1-6-7V21l-16 4v22a9 8 0 1 1-6-5z"/><path d="M9 22h8m-4-4v8"/>`,
 flag:`<path fill="#fe6f59" d="M18 12q9-5 19 0t17 0v23q-9 5-18 0t-18 0z"/><path d="M17 9v44m-7 0h17" stroke-width="4"/><path d="M36 18v10m-5-5h10" stroke="#fff" stroke-width="4"/>`,
 map:`<path d="M5 16l18-8 18 8 18-8v40l-18 8-18-8-18 8zM23 8v40m18-32v40"/>`,
 home:`<path d="M5 29 32 6l27 23M12 24v31h14V39h12v16h14V24"/>`,
 close:`<path d="M13 13l38 38M13 51l38-38"/>`,
 sound:`<path d="M8 24h11l15-12v40L19 40H8zM43 24q8 8 0 16m8-25q16 17 0 34"/>`,
 mute:`<path d="M8 24h11l15-12v40L19 40H8zM43 23l15 18m0-18L43 41"/>`,
 arrow:`<path d="M9 32h44M37 14l18 18-18 18"/>`,
 play:`<path fill="currentColor" d="M17 8l37 24-37 24z"/>`,
 dice:`<rect x="9" y="9" width="46" height="46" rx="10"/><path stroke-width="8" d="M21 21h.2M43 21h.2M32 32h.2M21 43h.2M43 43h.2"/>`,
 check:`<path stroke-width="9" d="M11 34l14 14 29-33"/>`,
 reset:`<path d="M11 28a22 22 0 1 1 4 20M10 10v19h19"/>`,
 shield:`<path fill="#00ac96" d="M32 4 56 13v17Q56 48 32 60 8 48 8 30V13Z"/><path d="M19 32l9 8 16-17" stroke-width="6" stroke="white"/>`,
 star:`<path fill="#ffd040" d="M32 5 41 22l19 3-14 14 3 19-17-9-17 9 3-19L4 25l19-3z"/>`,
 bird:`<path fill="#fff0c7" d="M10 35Q7 11 31 10q25 0 23 25l5 8-8-1q-5 12-21 12T9 43l-6 1Z"/><path fill="#d18948" d="M10 28Q12 8 32 10t22 18l-11-7-11 7-10-7z"/><path d="M21 33v2m22-2v2" stroke-width="5"/><path fill="#ff961c" d="M26 38l6-3 6 3-6 5z"/>`
}
function ico(name){
 const art=['desk','books','hall','flask','ball','plant','music','flag','shield','bird','star'].includes(name)
 return `<svg class="ic" aria-hidden="true" viewBox="0 0 64 64" fill="none" stroke="${art?'#263f56':'currentColor'}" stroke-width="${art?3:5}" stroke-linecap="round" stroke-linejoin="round">${iconPaths[name]}</svg>`
}
let idx=0, l=lessons[0], events=true, completed=[], stage=0, mistakes=[], practiced=[], phase='', speak=[], stepNo=0, extra='', validCount=0
const key='nanhe-drill-stamps-v1'
try{const d=JSON.parse(localStorage.getItem(key));if(Array.isArray(d))completed=[...new Set(d.filter(n=>Number.isInteger(n)&&lessons[n]))]}catch{}
const app=$('app'), panel=$('panel'), pop=$('pop')
const world=makeCampus($('scene'))
const set=(id,html,show=true)=>{let el=$(id);el.innerHTML=html;el.hidden=!show}
const btn=(name,txt,style='secondary')=>`<button id="${name}" class="${style}">${txt}</button>`
const on=(id,f)=>$(id).onclick=f
const shuffle=arr=>{const a=arr.slice();for(let j=a.length-1;j>0;j--){let k=Math.floor(Math.random()*(j+1));[a[j],a[k]]=[a[k],a[j]]}return a}
const soundUI=()=>{set('audio',ico(voices.enabled?'sound':'mute'));$('audio').setAttribute('aria-label',voices.enabled?'關閉音效與語音':'開啟音效與語音');$('audio').title=$('audio').ariaLabel}
set('home',ico('home')+'<span>選單</span>',false);$('home').ariaLabel='回選單'
set('mapBtn',ico('map')+'<span>校園地圖</span>');$('mapBtn').ariaLabel='校園地圖'
set('angle',ico('reset'),false);on('angle',world.reset)
soundUI()
on('audio',()=>{voices.toggle();soundUI();if(voices.enabled)voices.say(...speak)})
function mode(name){
 app.className=name
 $('home').hidden=name==='menu'
 $('angle').hidden=name!=='play'||!world.ok
 $('brand').hidden=name!=='menu'
 for(const id of ['spot','success','minimap','place'])$(id).hidden=true
 world.resize()
}
function menu(){
 phase='menu';app.dataset.phase=phase;stage=0;speak=[];voices.stop();mode('menu')
 world.show('intro')
 panel.innerHTML=`<div class="head">${ico('shield')}<h2>今天在哪裡演練？</h2><span class="count">${ico('star')}${completed.length} / 8</span></div>
 <p class="lead">陪小禾練習地震避難，集滿八枚安全章！</p>
 <div id="tiles">${lessons.map((a,i)=>`<button class="tile" data-idx="${i}" aria-pressed="${i===idx}" style="--accent:${a.color}"><span>${ico(a.icon)}</span>${a.name}${completed.includes(i)?`<i aria-label="已完成">${ico('check')}</i>`:''}</button>`).join('')}</div>
 <div class="opts"><label><input type="checkbox" id="events" ${events?'checked':''}>隨機事件</label>${btn('draw',ico('dice')+'隨機選一關','plain')}</div>
 ${btn('start',ico('play')+'開始演練','main')}<p class="foot">先避難，再疏散。實際行動請聽現場師長指揮。</p>`
 const select=i=>{
  idx=i;l=lessons[i];voices.ding('tap')
  panel.querySelectorAll('.tile').forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
  $('start').innerHTML=ico('play')+'開始演練 · '+l.name
 }
 panel.querySelectorAll('.tile').forEach((b,i)=>b.onclick=()=>select(i))
 on('draw',()=>select((idx+1+Math.floor(Math.random()*7))%8))
 $('events').onchange=e=>events=e.target.checked
 on('start',start)
}
function showPop(html){
 if(phase==='walk')move(false)
 world.pause(true);voices.stop();pop.innerHTML=html;pop.showModal()
 pop.onclose=()=>{world.pause(false)}
 on('close',()=>pop.close())
}
function openMap(){
 showPop(`<div class="head"><h2 id="popTitle">${l.name} · 校園示意圖</h2><button id="close" aria-label="關閉">${ico('close')}</button></div>
 <div id="diagram">${campusDiagram(l,phase==='walk'?stepNo:-1)}</div>
 <div class="keys"><b>● 起點</b><b>┄ 建築內</b><b>━ 建築外</b>${btn('zoom','放大圖面','plain')}</div>
 <p>${l.note?l.note+'，請跟隨現場師長。':l.assembly?'到班級隊伍報到，留在集合區。':l.legs.map(x=>x[0]).join('。')+'。'}</p>
 <p class="note">依南和國小總務處 109 年 9 月地震圖及校園平面圖 V2 繪製。樓層分開示意，箭頭只畫校圖所示路段，空白處由師長引導。請以現場最新標示及指示為準。</p>`)
 on('zoom',()=>{let big=$('diagram').classList.toggle('zoom');$('zoom').textContent=big?'縮回全圖':'放大圖面';$('diagram').scrollLeft=big?Math.max(0,($('diagram').scrollWidth-$('diagram').clientWidth)/2):0})
}
on('mapBtn',openMap)
on('home',()=>{
 if(phase==='result')return menu()
 showPop(`<div class="head"><h2 id="popTitle">先休息一下？</h2><button id="close" aria-label="繼續">${ico('close')}</button></div>
 <p>回到選單會結束這次練習。已拿到的安全章會保留。</p>
 ${btn('resume','繼續演練','main')}${btn('leave','結束本次練習，回選單')}`)
 on('resume',()=>pop.close());on('leave',()=>{pop.close();menu()})
})
function render(tag,title,body,en,html){
 const names=l.assembly?['整隊','點名','回報']:['觀察','掩護','疏散','集合']
 const here=stage===3||l.assembly?lessons[7]:l
 set('place',ico(here.icon)+`<span>${here.name}<small>${here.floor} · ${here.en}</small></span>`)
 panel.innerHTML=`<div class="track">${names.map((a,i)=>`<span class="${i===stage?'now':i<stage?'done':''}">${i<stage?'✓ ':''}${a}</span>`).join('')}</div>
 <div class="guide"><div class="speaker">${ico('bird')} ${tag}</div><button id="repeat" aria-label="再聽一次" title="重播語音，需裝置支援">${ico('sound')}</button></div>
 <div class="question" aria-live="polite"><h2>${title}</h2><p>${body}</p>${en?`<b lang="en">${en}</b>`:''}</div>
 <div id="actions">${html}</div><div id="feedback" role="status"></div>`
 panel.scrollTop=0
 speak=[body+' '+title,en]
 on('repeat',()=>{if(!voices.enabled){voices.toggle();soundUI()}voices.ding('tap');voices.say(...speak);if(!voices.hasChinese&&!$('voiceNote'))$('actions').insertAdjacentHTML('afterend','<small id="voiceNote" class="hint">裝置目前沒有可用的中文語音，請看文字提示。</small>')})
 voices.say(...speak)
}
function ask(id,tag,title,story,en,right,wrong,why,yes,next,metric){
 phase=id;app.dataset.phase=id
 const choices=shuffle([right,...(Array.isArray(wrong)?wrong:[wrong])])
 const html=choices.map((text,i)=>`<button class="choice"><b>${'ABC'[i]}</b>${text}</button>`).join('')
 render(tag,title,story,en,html)
 const nodes=panel.querySelectorAll('.choice')
 nodes.forEach((b,i)=>b.onclick=()=>{
   if(phase!==id)return
   const good=choices[i]===right
   if(!good){
    mistakes.push({metric,text:why});voices.ding('again');world.react(false)
    nodes.forEach(c=>c.classList.remove('no'));b.classList.add('no')
    $('feedback').className='try';$('feedback').textContent='再想想！'+why
    speak=['再想想。'+why,''];voices.say(...speak)
    panel.scrollTop=panel.scrollHeight;return
   }
   practiced.push(metric);phase='ok';app.dataset.phase=phase
   world.react(true);voices.ding();yes?.()
   if(!next)return
   const msg=typeof next==='function'?why:next[0], proceed=typeof next==='function'?next:next[1]
   const show=typeof next==='function'?'繼續':next[2]||'繼續'
   $('actions').innerHTML=`<div class="correct">${ico('check')}<div><strong>${right}</strong><p>${msg}</p></div></div>${btn('go',show+ico('arrow'),'main')}`
   $('feedback').textContent='';speak=[msg,''];voices.say(...speak);on('go',proceed)
   panel.scrollTop=panel.scrollHeight
 })
}
function start(){
 l=lessons[idx];mistakes=[];practiced=[];stage=0;stepNo=0;validCount=0
 extra=events?shuffle(['block','lost','shake','absent'])[0]:''
 mode('play');voices.ding('start')
 world.show(l.scene)
 ask('observe',l.assembly?'班級集合':'演練前 · 拖曳看四周',l.risk,l.story,l.assembly?'Stay with your class.':'Look around.',l.safe,l.other,l.why,null,l.assembly?count:[l.why,drop,'開始地震演練'],l.assembly?'集合秩序':'環境辨識')
}
function drop(){
 stage=1;world.pose('alert');voices.ding('quake')
 ask('drop','地震演練','開始搖晃了，第一個動作是？','腳下在晃！小禾身旁有安全的空間。','Drop.', '立刻趴下，降低身體','站著等搖晃停下','站著容易跌倒。立刻趴下，用手和膝蓋支撐身體。',()=>{world.pose('drop');cover()},null,'就地避難')
}
function cover(){
 ask('cover','掩護','怎麼保護頭和脖子？',l.desk?'堅固的'+l.desk+'就在手邊。':'身旁沒有桌子，這裡已避開'+l.avoid+'。','Cover.',l.desk?'護住頭頸，就近躲到桌下':'就地用雙臂護住頭頸',l.desk?'站起來，跑向門口':'站起來找遠處的桌子',l.desk?'搖晃時別往外衝。護住頭頸，利用身旁堅固的桌子。':'不要在搖晃時奔跑。留在安全位置，用雙臂護好頭頸。',()=>{world.pose('cover');hold()},null,'自我保護')
}
function hold(){
 ask('hold','穩住','還在搖晃，要怎麼做？',l.desk?'桌子也可能跟著震動。':'保持低姿勢，不要急著起身。','Hold on.',l.desk?'抓穩桌腳，保護頭頸':'雙臂繼續護住頭頸','搖得小一點就站起來',l.desk?'抓住桌腳，跟著桌子穩住，直到搖晃停止。':'繼續保護頭頸，等搖晃完全停止。',shelter,null,'自我保護')
}
function shelter(){
 phase='holding';app.dataset.phase=phase
 world.pose(l.desk?'hold':'cover')
 render('穩住','保持姿勢，等搖晃停止',l.desk?'抓緊桌腳，讓身體留在桌下。':'雙臂護住頭頸，繼續穩住。','Stay low.','<progress id="holdBar" aria-label="模擬搖晃" max="1" value="0"></progress>')
 world.wait(3.3,v=>{$('holdBar').value=v},route)
}
function route(){
 stage=2;world.pose('idle')
 ask('route','搖晃已停 · 可看校園地圖',l.routeQ,'小禾聽見老師說：「先聽指示，跟好班級。」','Follow your teacher.',l.routeA,l.routeB,l.routeWhy,null,pinpoint,'校圖判讀')
}

function pinpoint(){
 phase='pinpoint';app.dataset.phase=phase
 const buttons=['上操場','下操場','校門'].map((place,i)=>`<button class="pin" data-field="${i}">${place}</button>`).join('')
 render('地圖小任務','點出校圖上的最終集合地點','跟著小禾找對操場。','Find the meeting point.',`<div class="practice">${campusDiagram(l).replace(/<g opacity="[^"]+">.*?<\/g>/g,'').replace(/aria-label="[^"]+"/,'aria-label="南和校園練習圖"').replace(/>(集合區|下操場|上操場|圓環・校門)</g,'><')}${buttons}</div>`)
 panel.querySelectorAll('.pin').forEach((b,i)=>b.onclick=()=>{
   if(phase!=='pinpoint')return
   const info='南和地震圖的集合標誌在下操場。實際位置聽從老師指示。'
   if(i!==1){
    mistakes.push({metric:'校圖判讀',text:info})
    $('feedback').textContent=i?'校門有車輛進出。找找兩個操場之中，靠近教室的那一個。':'上操場有跑道。找找靠近教室的那一個。'
    speak=[$('feedback').textContent,''];voices.say(...speak);voices.ding('again');world.react(false)
    panel.scrollTop=panel.scrollHeight;return
   }
   phase='ok';app.dataset.phase=phase;practiced.push('校圖判讀');world.react(true);voices.ding()
   $('feedback').textContent=''
   $('actions').innerHTML=`<div class="correct">${ico('check')}<div><strong>找到了！</strong><p>${info}</p></div></div>${btn('go','準備疏散'+ico('arrow'),'main')}`
   speak=[info,''];voices.say(...speak);on('go',order)
 })
}
function order(){
 ask('order','準備出發','怎麼跟著隊伍走？','老師確認安全，請大家依序疏散。','Walk, don’t run.', '護頭慢走，不推、不跑、不語','跑到朋友身旁，邊走邊聊','保持間距，安靜聽指令。下樓時扶好扶手。發現危險仍要立刻告訴老師。',()=>world.pose('guard'),['護住頭頸，不回去拿東西。下樓時扶好扶手，保持間距。',eventOrWalk,'跟著老師'],'疏散秩序')
}
function eventOrWalk(){
 if(extra==='block'){
  ask('block','想一想 · 假設題','如果通道被落物擋住呢？','這是出發前的練習題。','Stop and listen.', '停下，告訴老師，等安全指示','自己跨過去或找別的路','別自行改道。由現場師長確認安全的通道。',null,['假設題完成。回到這次演練，老師確認原動線暢通。',walk],'突發應變')
 }else if(extra==='lost'){
  ask('lost','臨時狀況','水壺忘了帶！','小禾想起水壺留在原地。','Stay with your class.','留在隊伍，繼續跟老師走','離隊跑回去拿','可能還有餘震，不折返回去拿物品。',null,walk,'突發應變')
 }else walk()
}
function walk(){
 if(!l.legs.length){
  phase='gap';app.dataset.phase=phase
  render('聽老師的指示','跟隨老師到下操場',l.note+'。這段由老師帶隊，遊戲省略走法。','Follow your teacher.',btn('join','隨班集合'+ico('arrow'),'main'))
  on('join',arrive);return
 }
 phase='walk';app.dataset.phase=phase
 const [label,kind,coords]=l.legs[stepNo]
 world.leg(l,stepNo)
 set('minimap',campusDiagram(l,stepNo))
 set('place',ico(l.icon)+`<span>${kind==='stair'?'樓梯':kind==='out'?'下操場':l.name}<small>路段 ${stepNo+1} / ${l.legs.length}</small></span>`)
 const tip=kind==='stair'?'一手扶穩扶手，留出前後距離。':kind==='out'?'跟上班級，遠離擋土牆和球架。':'保持間距，不推、不跑、不語。'
 render('疏散練習 · '+(stepNo+1)+' / '+l.legs.length,label,tip,kind==='stair'?'Hold the handrail.':'Stay in line.',`<progress id="travel" max="1" value="0" aria-label="本段進度"></progress>${btn('move',ico('play')+'跟隊慢走','main')}<small class="hint">點一下前進，再點可停。也可按住 ↑ 或 W。</small>`)
 set('place',ico(l.icon)+`<span>${kind==='stair'?'樓梯':kind==='out'?'下操場':l.name}<small>路段 ${stepNo+1} / ${l.legs.length}</small></span>`)
 on('move',()=>move(!world.moving()))
 const dot=document.createElementNS('http://www.w3.org/2000/svg','circle')
 dot.setAttribute('r','16');dot.setAttribute('fill','#1859ec');dot.setAttribute('stroke','white');dot.setAttribute('stroke-width','6')
 $('minimap').querySelector('svg').append(dot)
 function mark(v){
   $('travel').value=v
   const lengths=coords.slice(1).map((p,i)=>Math.hypot(p[0]-coords[i][0],p[1]-coords[i][1]))
   let dist=v*lengths.reduce((a,b)=>a+b,0)
   for(let [i,n] of lengths.entries()){
    if(dist>n&&i<lengths.length-1){dist-=n;continue}
    for(let k of [0,1])dot.setAttribute(k?'cy':'cx',coords[i][k]+(coords[i+1][k]-coords[i][k])*dist/n)
    break
   }
 }
 mark(0)
 world.journey(coords,mark,()=>{
  stepNo++;voices.ding();$('minimap').hidden=true
  if(stepNo===l.legs.length)arrive()
  else walk()
 })
}
function move(go){
 if(phase!=='walk')return
 world.move(go)
 $('move').innerHTML=go?'停下腳步':ico('play')+'跟隊慢走'
}
function arrive(){
 mode('play');world.show('line');world.pose('idle')
 stage=3
 if(extra==='shake'){
  world.pose('alert')
  ask('shake','突發狀況 · 到達下操場','空地上又搖了！','小禾身旁空曠，沒有落物。','Aftershock!', '停步趴下，雙臂護頭頸，穩住','繼續往前走，先找到朋友','先停止移動。在安全空地就地趴下、掩護、穩住。',()=>world.pose('cover'),['保持低姿勢，直到餘震停止，再聽老師指示。',()=>{world.pose('idle');count()},'餘震已停，聽點名'],'突發應變')
 }else count()
}
function count(){
 if(l.assembly)stage=1
 const absent=extra==='absent'||l.assembly
 validCount=absent?4:5
 world.line(validCount-1)
 const shown=Array.from({length:5},(_,i)=>`<span class="${i<validCount?'present':'empty'}">${i<validCount?ico('bird'):'？'}</span>`).join('')
 ask('count','班級點名 · 模擬小隊','看點名板，還有幾人沒到？','應到 5 人，亮起的頭像代表已到，包含小禾。','Roll call.',absent?'還有 1 人':'全部到齊',absent?'全部到齊':'還有 1 人','每個亮起的頭像算一人。用應到人數減掉已到人數。',null,['應到 5 人，已到 '+validCount+' 人。留在班級隊伍裡。',report,'向老師回報'],'清點人數')
 $('actions').insertAdjacentHTML('beforebegin','<div class="roll" aria-label="已到 '+validCount+' 人">'+shown+'</div>')
}
function report(){
 if(l.assembly)stage=2
 const missing=validCount<5
 ask('report','向帶隊老師回報',missing?'有人還沒到，怎麼做？':'同學說腳很痛，該怎麼做？',missing?'老師就在隊伍旁邊。':'大家都到了，有人需要幫忙。','Tell your teacher.',missing?'留在隊伍，報告有 1 人未到':'告訴老師有人受傷，留在隊伍',missing?'偷偷回去找人':'怕打擾老師，先不說','留在安全集合處，立刻向老師說明狀況，不離隊也不自行折返。',()=>world.pose('wave'),[missing?'「老師，應到五人，到了四人，還有一人沒到。」':'「老師，五人都到齊了，有一位同學腳痛，需要幫忙。」',finish,'完成演練'],'集合回報')
}
function finish(){
 phase='result';app.dataset.phase=phase;mode('result');voices.ding('win')
 if(!completed.includes(idx))completed.push(idx)
 try{localStorage.setItem(key,JSON.stringify(completed))}catch{}
 const rows=[...new Set(practiced)].map(m=>{const n=mistakes.filter(e=>e.metric===m).length;return `<div>${m}<span>${n?'重試 '+n+' 次後完成':'一次完成'}</span></div>`}).join('')
 const focus=mistakes.at(-1)?.text||(l.assembly?'配合點名，有人受傷或未到都要告訴老師。':'趴下、掩護、穩住。搖晃停止，聽從指示再疏散。')
 set('success',`${ico('star')} ${completed.length===8?'八枚安全章都到手了！':'獲得安全章！'}`)
 panel.innerHTML=`<div class="head">${ico('shield')}<h2>${l.name}演練完成</h2><span class="count">${completed.length}/8</span></div>
 <p class="lead">做到了，小禾！ · Well done!</p><div class="stats">${rows}</div>
 <p class="review"><strong>${mistakes.length?'再記一次':'小禾筆記'}</strong>　${focus}</p>
 ${btn('next','下一個情境'+ico('arrow'),'main')}<div class="pair">${btn('retry',ico('reset')+'再玩一次')}${btn('back',ico('home')+'選單')}</div>`
 panel.scrollTop=0;speak=['演練完成！'+focus,'Well done!'];voices.say(...speak)
 on('back',menu);on('retry',start)
 on('next',()=>{let n=(idx+1)%8;while(completed.length<8&&completed.includes(n))n=(n+1)%8;idx=n;start()})
}
window.addEventListener('keydown',e=>{
 if(pop.open||e.repeat||e.altKey||e.ctrlKey||e.metaKey)return
 const k=e.key.toLowerCase()
 if(k==='m')openMap()
 if((k==='w'||k==='arrowup')&&phase==='walk'){e.preventDefault();move(true)}
 if(['1','2','3'].includes(k))panel.querySelectorAll('.choice')[+k-1]?.click()
 if(k==='enter'&&document.activeElement===document.body)panel.querySelector('.main')?.click()
})
window.addEventListener('keyup',e=>{if(['w','arrowup'].includes(e.key.toLowerCase()))move(false)})
window.addEventListener('blur',()=>move(false))
document.addEventListener('visibilitychange',()=>{if(document.hidden){voices.stop();move(false)}world.pause(document.hidden||pop.open)})
menu()


