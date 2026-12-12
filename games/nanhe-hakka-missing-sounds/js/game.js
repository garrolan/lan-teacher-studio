'use strict';
(()=>{
const $=q=>document.querySelector(q),$$=q=>Array.from(document.querySelectorAll(q));
const paths={
 sound:'M3 9v6h4l5 4V5L7 9zM16 8q4 4 0 8m3-11q6 7 0 14',
 book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14M6 9l2 .4M6 13l2 .4',
 map:'M2 6l7-3 6 3 7-3v15l-7 3-6-3-7 3zM9 3v15m6-12v15',
 go:'M4 12h15m-6-6 6 6-6 6',x:'M6 6l12 12M6 18 18 6',
 pin:'M12 22S4 14 4 9a8 8 0 0 1 16 0c0 5-8 13-8 13M15 9a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 gear:'M9 3H5m14 0h-4M3 12h10m6 0h2M3 21h4m6 0h8M12 6a3 3 0 1 1 0-6 3 3 0 0 1 0 6M16 15a3 3 0 1 1 0-6 3 3 0 0 1 0 6M10 24a3 3 0 1 1 0-6 3 3 0 0 1 0 6',
 listen:'M3 15v-4a9 9 0 0 1 18 0v4M3 12h4v8H5q-2 0-2-2zM21 12h-4v8h2q2 0 2-2z',
 check:'M4 13l5 5L20 6',play:'M7 4l12 8L7 20z',dice:'M3 3h18v18H3zM7 7h.5M16 7h.5M11.7 12h.5M7 17h.5M16 17h.5',
 person:'M8 7a4 4 0 1 0 8 0 4 4 0 1 0-8 0M4 21a8 7 0 0 1 16 0Z',
};
const ic=(s)=>`<svg aria-hidden="true" viewBox="-1 -1 26 26"><path d="${paths[s]}"/></svg>`;
const fl='<img src="flower.svg" alt="">';
const btn=(a,l,c='',tag='')=>`<button data-act="${a}" class="${c}" ${tag}>${l}</button>`;
const closeBtn=btn('close',ic('x'),'close','aria-label="關閉"');
const esc=s=>String(s).replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
const sample=a=>a[Math.floor(Math.random()*a.length)],shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){let j=~~(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const data=window.HakkaDataBundle.quests,zones=data.zones,entries=window.HakkaDataBundle.vocab.entries;
const vocab=Object.fromEntries(entries.map(e=>[e.id,e])),friends=data.dialogueNpcs;
const titles=['校門口','中廊','一甲・二甲','三甲・四甲','健康中心','蝴蝶館','和童農場','下操場','圖書室','活動中心'];
const themes=['迎接來訪的朋友','中廊遇見老師','早自習到放學','整理美勞用具','探望同學','蝴蝶與花的顏色','採收三種蔬菜','方向與跳躍','聽故事找詞語','節慶的聲音'];
const modes={beginner:'初學',explore:'自由探索',listening:'聽力挑戰'};
const stories={beginner:'跟著花燈走訪十站，慢慢聽客語，讓校園再度響起熟悉的聲音。',explore:'想先去哪裡？打開地圖，和老師、同學說話，點花燈聽客語。',listening:'挑戰只聽聲音找答案。聽不清楚就重播，隨時能看文字提示。'};
const scenes=['校長正在迎接來訪的朋友。聽一聽，猜猜校長說了什麼。','中廊人來人往。先聽老師說的詞，再想想下一句可以用什麼詞。','早上走進教室，聽聽導師的提示，一起過一天的校園生活。','教導主任正在準備美勞課。聽原音，找出桌上的三件文具。','同學來到健康中心。聽護理師說的詞，認識身體和生活習慣。','花叢裡有一雙翅膀！聽解說員介紹蝴蝶和牠身上的顏色。','小農夫正在盤點收成。聽聽今天菜籃裡要放哪三種蔬菜。','面向上操場，左邊是西，右邊是東。聽方向打開兩個寶箱，再做一個動作。','閱讀小志工從故事裡挑了幾個詞，聽出它們的意思吧。','音樂老師帶來節慶的聲音。聽聽這些詞，想想你會在哪裡遇到。'];
// The recorded prompt and the word the pupil needs are separate learning targets.
const prompts={
 corridor:['老師問路後，你想稱讚同學帶路帶得「非常好」。','老師提醒你小心走。你想說「可以」。','重聽老師的話，找出表示「沒關係」的詞。'],
 classroom_west:['坐好以後，要用耳朵專心做什麼？找出「聽」。','扮家家酒要結帳了。找出數字「五」。','一天的課結束了，找出「放學」。'],
 health_center:['你想告訴同學飲水機在哪裡。找出「喝水」。','找出剛才聽到的「休息」。','大家養成洗手的習慣。找出「健康」。'],
 activity_center:['舞台上除了敲鑼，還有人在唱歌。找出「唱」。','換到新年場景，找出貼在門邊的「春聯」。','找出能形容心情舒暢快樂的詞。']
};
const friendLines=[['同學說早餐很好吃。你也想說「非常好」。','約好隔天一起來，找出「明天」。'],['同學想借一把剪刀。找出「剪刀」。','你願意借給同學。找出「可以」。'],['受邀去玩，你覺得「相當高興」。'],['同學不小心碰倒了你的水壺。你想說「沒關係」。'],['雨後吹來一陣風，找出「涼爽」。','水池裡還有什麼？找找「小魚」。'],['澆完水去吃點心。你想說「真好吃」。'],['比賽結束了。找出「獲勝」。','你想稱讚隊友很厲害。'],['故事裡還有一個妹妹。找出「妹妹」。']];
const notes={son_sii:'結帳、算帳／認定有效',tag_er:'嗩吶一類的吹管樂器',ha_ma:'蛤蟆',hag_ga_rhim:'客家話的口音或發音',a_gung_po:'祖先',zeu:'跑',rhiu:'右邊',ziab:'接、承接',ted:'踢',tiab:'蝴蝶',han_ho_shid:'真好吃'};
const zh=id=>notes[id]||vocab[id].zh.split('（')[0];
const modeBtn=()=>Object.entries(modes).map(([id,l],i)=>btn('mode:'+id,ic(['book','map','listen'][i])+l,mode===id?'selected':'',`aria-pressed="${mode===id}"`)).join('');
const link=new URLSearchParams(location.search),deep=zones.findIndex(z=>z.id===link.get('scene'));
const key='nanhe_hakka_lost_voices_v1',newKey='nanhe_sound_walk_v3';
let saved,blockedSave=false;
try{saved=JSON.parse(localStorage.getItem(newKey)||localStorage.getItem(key)||'null')}catch{blockedSave=true}
let mode=Object.hasOwn(modes,link.get('mode'))?link.get('mode'):'beginner',speed=mode==='beginner'?.85:1,avatar=0;
let game,active=false,panel='',task=null,idx=0,hearing=null,visible=[true,true,true],timer,progress,prevFocus,lastZone=-1,prevTarget,customURL,bookTab='all',filter='all',search='',joy=null;
const msg=(s,ms=2800)=>{let t=$('#toast');t.hidden=false;t.textContent=s;clearTimeout(timer);timer=setTimeout(()=>t.hidden=true,ms)};
const audio=makeSound((m,w)=>{msg(m,4200);if(w&&panel==='quiz'){reveal(w.id);$('#answer').textContent='原音暫時無法播放，請先看文字。'}});
const play=(id,rate=speed,cb)=>{hearing=id;audio.say(vocab[id],rate,cb)};
const load=a=>({
 words:new Set((a?.unlockedIds||[]).filter(id=>vocab[id])),
 wins:new Set((a?.completedZones||[]).filter(id=>zones.some(z=>z.id===id))),
 chats:new Set((a?.completedDialogues||[]).filter(id=>friends.some(z=>z.id===id))),
 review:new Set((a?.review||[]).filter(id=>vocab[id])),final:!!a?.final
});
function save(){
 if(!active)return;
 saved={avatarStyle:avatar?'girl':'boy',mode,unlockedIds:[...progress.words],completedZones:[...progress.wins],completedDialogues:[...progress.chats],review:[...progress.review],final:progress.final,zone:idx,speed,visible};
 try{localStorage.setItem(newKey,JSON.stringify(saved))}catch{if(!blockedSave)msg('這個瀏覽器無法儲存，進度只留在本頁。');blockedSave=true}
}
function title(){
 active=false;task=null;panel='';audio.stop();game.title();game.choose(avatar);
 $('#title').hidden=false;$('#hud').hidden=$('#curtain').hidden=true;
 $('#modes').innerHTML=modeBtn();$('#story').textContent=stories[mode];
 $('#go').innerHTML=(saved?btn('continue','繼續 '+load(saved).wins.size+' / 10 '+ic('go'),'primary'):'')+btn(saved?'confirm':'start',(saved?'重新開始':(deep>=0?'前往'+titles[deep]:'開始探險'))+ic('go'),saved?'':'primary');
 $('.bubble').innerHTML=ic('sound')+'來尞！<small>來玩吧</small>';
 $('#change').innerHTML=ic('person')+'換小隊員';
 $('#note').textContent=link.get('dialect')==='sixian'?'四縣腔還沒有音檔，本次使用海陸腔。':blockedSave?'無法使用本機儲存，請在同一分頁遊玩。':'教育部《臺灣客語辭典》原音　·　進度只存在這台裝置';
}
function start(resume){
 dismiss();active=true;task=null;audio.enable();
 progress=load(resume?saved:null);
 if(resume){
   if(!link.has('mode')&&Object.hasOwn(modes,saved.mode))mode=saved.mode;
   if(!link.has('mode')&&saved.visible?.length===3)visible=saved.visible.map(Boolean);
   avatar=+(saved.avatarStyle==='girl')
 }else visible=[true,true,true];
 speed=resume&&!link.has('mode')&&[.85,1].includes(saved.speed)?saved.speed:mode==='beginner'?.85:1;
 idx=deep>=0?deep:resume&&Number.isInteger(saved.zone)&&zones[saved.zone]?saved.zone:0;
 game.choose(avatar);game.light(progress.wins);$('#title').hidden=true;$('#hud').hidden=false;$('#caption').hidden=true;
 game.run=false;$('#run').classList.remove('selected');game.visit(idx);target(game.main(idx));save();
 if(idx===0){play('loi_liau');caption('loi_liau')}else audio.cue('start');
 if(deep<0&&mode==='explore'&&!resume)map();
}
function show(type,name,html,classes=''){
 if(!panel)prevFocus=document.activeElement;$('#hud').inert=true;$('#title').inert=true;
 panel=type;game.paused=true;game.cancel();releaseJoy();audio.stop();
 const p=$('#panel');$('#toast').hidden=true;$('#curtain').hidden=false;p.className=classes;
 p.innerHTML=`<header>${fl}<h2 id="heading">${name}</h2>${closeBtn}</header><div id="page">${html}</div>`;
 p.focus({preventScroll:true});p.scrollTop=0
}
function dismiss(){
 panel='';$('#hud').inert=false;$('#title').inert=false;$('#curtain').hidden=true;$('#panel').innerHTML='';game.paused=false;audio.stop();
 if(customURL){URL.revokeObjectURL(customURL);customURL=null}
 if(prevFocus?.isConnected)prevFocus.focus({preventScroll:true});
 if(active)refresh()
}
function confirmNew(){
 show('confirm','重新開始？',`<p>這會清空這次的花燈、詞卡和複習紀錄。</p><div class="row">${btn('close','保留進度')}${btn('start','重新開始','primary')}</div>`)
}
function target(t){game.aim=t;idx=t.zone;refresh()}
function nextZone(){for(let i=1;i<=10;i++){const n=(idx+i)%10;if(!progress.wins.has(zones[n].id))return n}return -1}
function refresh(){
 const t=game.aim;if(!active||!t)return;
 $('#mission').innerHTML=`<span class="medal">${fl}<b>${progress.wins.size}/10</b></span><span><strong>${progress.wins.size===10&&!progress.final?'最後的合奏':titles[idx]+'　'+t.label}</strong><small>${progress.wins.size===10&&!progress.final?'點這裡，完成最後挑戰':game.routing?'正在帶路，移動可接手':ic('pin')+'點這裡帶路'}</small></span>`;
 $('#tools').innerHTML=btn('random',ic('dice')+'<small>抽題</small>','','aria-label="隨機練習"')+btn('book',ic('book')+'<small>詞卡</small>','','aria-label="聲音圖鑑"')+btn('settings',ic('gear')+'<small>設定</small>','','aria-label="設定"');
 prevTarget=null;frame()
}
function interactive(){
 let n=game.near(),t=game.aim;
 if(n?.kind==='prop'&&game.dist(n)<1.82)return n;
 if(t&&game.dist(t)<5.28&&(!n||game.dist(n)>2.65||game.dist(t)-game.dist(n)<1.35))return t;
 return n
}
function frame(){
 if(!active||!game.aim)return;
 let t=game.aim,n=interactive(),p=$('#point');
 const [x,y,front]=game.project(t),d=game.dist(t);
 const ready=game.routing?'stop':n?n.id:'route';
 if(ready!==prevTarget){
   prevTarget=ready;
   $('#use').innerHTML=ic(game.routing||!n?'pin':'listen')+(game.routing?'停下':task?.collect==='tiau'?'跳起來':task?.collect?'領取道具':n?n.kind==='prop'?'聽原音':n.kind==='stand'?'點花燈':'找'+n.label:'帶路')+'<kbd>E</kbd>';
   if(progress.wins.size!==10||progress.final)$('#mission small').innerHTML=game.routing?'正在帶路，移動可接手':ic('pin')+'點這裡帶路'
 }
 p.hidden=!front||d>52||x<55||x>innerWidth-55||y<85||y>innerHeight-70;
 if(!p.hidden){p.style.left=clamp(x,80,innerWidth-80)+'px';p.style.top=y+'px';p.textContent=t.label}
 draw($('#radar canvas'),false)
}
function route(){
 if(progress.wins.size===10&&!progress.final)return finale();
 if(game.routing){game.cancel();refresh();return}
 if(game.dist(game.aim)<5.28)return use(game.aim);
 game.walk(game.aim);refresh()
}
function use(t){
 if(panel||!active)return;
 game.cancel();
 if(t.kind==='prop')return detail(t.id,false);
 if(t.kind==='stand'){filter=zones[t.zone].id;search='';bookTab='lantern';return book()}
 target(t);save();const side=t.kind==='friend',z=zones[idx],d=side?friends.find(a=>a.id===t.id):z.npc;
 const title=side?d.role:themes[idx];
 const text=side?['聊聊早餐和明天的約定。','美勞課，兩人一起借文具。','收到同學的邀請了！','在健康中心關心同學。','到西南角的生態園，和志工一起觀察雨後的變化。','聊聊澆水和收成後的點心。','球賽結束了，和隊長聊一聊。','聽故事，認識家人的稱呼。'][friends.indexOf(d)]:scenes[idx];
 show('intro',titles[idx]+'・'+d.title,`<p class="eyebrow">${side?'同伴對話':'花燈任務'}　${idx>=8?'・樓梯口':''}</p><h3>${title}</h3><p>${text}</p>
 <div class="row">${btn('begin:'+t.id,ic('listen')+'開始聆聽','primary')}${btn('close','先走走')}</div>`)
}
function questions(t){
 const z=zones[t.zone],side=t.kind==='friend',def=side?friends.find(a=>a.id===t.id):z.quest;
 if(def.turns)return def.turns.map((turn,i)=>({id:turn.correctVocabId,heard:turn.npcVocabId,options:shuffle(turn.options),ask:(side?friendLines[friends.indexOf(def)]:prompts[z.id])[i]}));
 if(def.requiredItems||def.treasureSteps){
  const ids=def.requiredItems||def.treasureSteps.map(x=>x.vocabId);
  return ids.map(id=>({id,heard:id,options:def.requiredItems?shuffle(ids):ids,action:true,ask:t.zone===7?'面向上操場，聽指令選寶箱或跳躍。':t.zone===6?'聽一聽，把蔬菜放進菜籃。':'聽一聽，把桌上的文具放進書包。'}))
 }
 return def.targetVocabIds.map(id=>listenItem(id))
}
const pools={loi_liau:['dong_fon_hi','shin_mung'],shin_mung:['ciang','dong_ho'],dong_fon_hi:['loi_liau','shin_mung'],tiab:['diau_er','pung_er'],vong:['liug','kio_sed'],liug:['vong','pag'],kio_sed:['fun_fung','vong'],ngied_gong:['siang_er','rhun'],hag_ga_rhim:['hag_ga_zong','go'],hag_ga_zong:['hag_ga_rhim','vug_ha'],se_ngin_er:['lo_moi','a_ba']};
function listenItem(id){
 const others=pools[id]||shuffle(entries.filter(v=>v.zone===vocab[id].zone&&v.id!==id&&zh(v.id)!==zh(id)).map(v=>v.id)).slice(0,2);
 return {id,heard:id,options:shuffle([...others,id]),ask:'哪一張卡片和你聽到的意思相同？'}
}
function begin(t){
 task={type:t.kind,t,items:questions(t),step:0,errors:0};quiz()
}
function random(ids){
 if(task?.collect)target(task.source);
 const chosen=ids?.length?shuffle(ids).slice(0,5):shuffle(entries.map(e=>e.id)).slice(0,3);
 task={type:'random',items:chosen.map(listenItem),step:0,errors:0};quiz()
}
function pair(id,all=true){
 const w=vocab[id];
 return `<span class="pair">${all||visible[0]?'<b>'+w.hakka+'</b>':''}${all||visible[1]?'<em>'+w.pinyin.hailu+'</em>':''}${all||visible[2]?'<span>華語　'+zh(id)+'</span>':''}</span>`
}
function soundTools(id){
 return `<div class="row sounds">${btn('play:'+id,ic('sound')+'重聽','replay')}${btn('slow:'+id,'慢聽 0.8×')}${btn('hint','看提示')}</div>`
}
function reveal(id){const x=$('#clue');if(x)x.innerHTML=pair(id)}
const art={bid:'✏️',chag:'📏',pu_er:'📒',coi_teu:'<span class="radish"></span>',go_li_coi:'🥬',kio_er:'🍆',zo_pien:'←',rhiu:'→',tiau:'↑'};
function quiz(){
 const q=task.items[task.step];task.correct=false;task.mistake=null;
 const conversation=!!task.t&&q.ask&&!q.action&&!!(zones[idx].quest.turns||task.type==='friend');
 const label=task.type==='random'?'隨機練習':task.type==='friend'?task.t.label:titles[idx];
 const clue=mode==='beginner'?pair(q.heard,false):'<span class="equalizer"><i></i><i></i><i></i><i></i><i></i></span><small>海陸腔原音</small>';
 let choices=q.options.map((id,i)=>{
   const label=conversation?vocab[id].hakka:q.action&&id!=='tiau'&&idx===7?(id==='zo_pien'?'左邊寶箱':'右邊寶箱'):zh(id);
   const graph=art[id]||vocab[id].icon;
   return btn('pick:'+id,`<span class="glyph">${graph}</span><strong>${label}</strong>${conversation&&mode!=='listening'?'<small>'+vocab[id].pinyin.hailu+'</small>':''}`,'choice',`aria-label="${label}"`)
 }).join('');
 show('quiz',label+'　'+(task.step+1)+' / '+task.items.length,`<div class="track"><div style="width:${100*(task.step+1)/task.items.length}%"></div></div>
 <div class="soundbox"><div><small>${conversation?'先聽對方的詞':'聽海陸腔'}</small><div id="clue">${clue}</div></div>${soundTools(q.heard)}</div>
 <h3>${q.ask}</h3><div class="choices">${choices}</div>
 <div id="answer" aria-live="polite"></div>`,'quiz')
 play(q.heard)
}
function pick(id){
 if(task.correct)return;
 const q=task.items[task.step],ans=$('#answer');
 const b=$('[data-act="pick:'+id+'"]');
 if(id!==q.id){
   task.errors++;task.mistake=id;progress.review.add(q.id);save();b.classList.add('miss');
   ans.innerHTML=`<p>你選了「${vocab[id].hakka}」＝${zh(id)}。聽聽差別，再試一次。</p><div class="row">${btn('play:'+id,'聽我的選擇')}${btn('slow:'+q.id,'慢聽要找的詞','replay')}${btn('compare','依序比較')}</div>`;
   play(id)
 }else{
   task.correct=true;progress.words.add(id);progress.words.add(q.heard);
   if(!task.mistake)progress.review.delete(id);
   save();b.classList.add('hit');$$('.choice').forEach(x=>x.disabled=true);
   let text=q.action?(idx===7?id==='tiau'?'跳起來了！':'打開了寶箱':idx===6?'放進菜籃了！':'收進書包了！'):'聽對了！';
   const insight={
    loi_liau:'朋友來作客，可以用這個詞歡迎他。',shin_mung:'受到幫忙時，可以用這個詞道謝。',dong_fon_hi:'說的是心情，想想你收到邀請時的感覺。',
    dong_ho:'稱讚做得很好時可以用。',zo_ded:'聽到同學問能不能借東西時，可以這樣回應。',m_pa:'這裡用來安慰對方，表示沒關係。',
    tang:'先聽，再跟著念一遍。',num_5:'「算數」在這裡是結帳。伸出五根手指跟讀吧。',san_hog:'指一天課程結束，和下課休息不一樣。',
    pu_er:'「仔」也出現在桌仔、樹仔裡。',rhim_shui:'「飲水」是喝水，農場會用「淋水」表示澆水。',kio_sed:'想想茄子的顏色。客語用「茄仔色」說紫色。',
    coi_teu:'蘿蔔也可以做成「菜頭粄」。',kio_er:'「茄仔」是蔬菜，「茄仔色」是顏色。',tiau:'按下一步，再讓小隊員跳起來。',ngied_gong:'故事中的「月光」指天上的月亮。',
    hag_ga_rhim:'留意最後一個音。客家音指客家話的口音或發音。',hag_ga_zong:'客家莊指客家人居住的村落。',chun_lien:'春聯是過年貼的。補天穿則和農曆正月二十的天穿日有關。',chong:'唱歌時用自己的聲音，打銅鑼時用樂器發聲。'
   }[id];
   ans.innerHTML=`<section class="success">${ic('check')}<span>${text}${pair(id)}</span>${btn('play:'+id,ic('sound'),'','aria-label="再聽正解"')}${btn('next',(task.step+1<task.items.length?'下一題':q.action?'去完成動作':task.type==='random'?'完成練習':'完成任務')+ic('go'),'primary')}</section>`+(insight?'<div class="insight">'+insight+'</div>':'');
   play(id)
 }
 ans.scrollIntoView({block:'nearest'})
}
function next(){
 if(!task?.correct)return;
 const q=task.items[task.step++];
 if(q.action){
   dismiss();
   const item=game.things.find(t=>t.kind==='prop'&&t.id===q.id);
   if(item){item.label=zh(item.id)+(idx===7?'寶箱':'');target(item);game.face(item)}
   if(q.id==='tiau'){msg('按「跳」或空白鍵，跟著聲音跳起來！')}
   else msg('點發光的物品，或按「領取道具」走過去。',2600);
   task.collect=q.id;task.source=task.t;refresh();
   if(!item)play('tiau');
   return
 }
 advance()
}
function finishPickup(){
 const id=task.collect;task.collect=null;
 if(id!=='tiau')audio.cue('find');
 target(task.source);
 if(task.step===task.items.length)return finish();
 quiz()
}
function advance(){if(task.step>=task.items.length)finish();else quiz()}
function finish(){
 const t=task.t,side=task.type==='friend',bonus=task.type==='random';
 if(!bonus){
  const d=side?friends.find(x=>x.id===t.id):zones[t.zone].quest;
  (side?progress.chats:progress.wins).add(side?t.id:zones[t.zone].id);
  d.rewardFragmentIds.forEach(id=>progress.words.add(id));
  target(t);game.light(progress.wins)
 }
 save();
 const n=nextZone(),extra=game.things.find(a=>a.kind==='friend'&&a.zone===idx&&!progress.chats.has(a.id));
 const cards=task.items.map(q=>btn('play:'+q.id,ic('sound')+vocab[q.id].hakka+' · '+zh(q.id),'mini')).join('');
 show('done',bonus?'練習完成':side?'對話完成':titles[idx]+'的聲音回來了',`<div class="crown">${fl}<b>${progress.wins.size} / 10</b></div>
 <p>${task.mistake||task.errors?'再聽一次剛才的詞，容易混淆的已放進複習區。':'每一題都一次答對！試著跟著原音說一遍。'}</p>
 <div class="row">${cards}</div><div class="row actions">${bonus?btn('random','再抽三題','primary'):n>=0?btn('walk:'+n,'走到'+titles[n]+ic('go'),'primary'):btn('final','最後的合奏','primary')}${extra&&!bonus?btn('friend:'+extra.zone,'找'+extra.label):''}${btn('map','地圖')}</div>`);
 task=null;audio.cue('good')
}
// Three short recordings, individually replayable, never stitched into a synthetic sentence.
function finale(){
 const ids=shuffle([sample(['loi_liau','dong_fon_hi','shin_mung']),sample(['bid','pu_er','chag']),sample(['kio_er','coi_teu','go_li_coi'])]);
 task={type:'final',ids,step:0,errors:0};
 show('final','最後的合奏',`<p>校園裡的花燈全亮了！依照聽到的順序，點三張詞卡。</p>
 <div class="row">${btn('sequence',ic('sound')+'重聽全部','replay')}${btn('one','聽下一個')}${btn('hint','文字提示')}</div>
 <div id="clue" class="row"></div>
 <div class="choices">${shuffle(ids).map(id=>btn('order:'+id,'<span class="glyph">'+(art[id]||vocab[id].icon)+'</span>'+zh(id),'choice')).join('')}</div><p id="answer" aria-live="polite">已找回 0 / 3 個聲音</p>`);
 sequence(ids)
}
function sequence(ids,i=0){if(i<ids.length)play(ids[i],1,()=>sequence(ids,i+1))}
function order(id,b){
 if(task.ids[task.step]!==id){task.errors++;$('#answer').textContent='順序不一樣。再聽下一個聲音，前面答對的都保留。';play(task.ids[task.step],.8);return}
 b.disabled=true;b.classList.add('hit');b.innerHTML+='<b>第 '+(++task.step)+' 個</b>';
 $('#answer').textContent='已找回 '+task.step+' / 3 個聲音';
 play(id);
 if(task.step===3){
   progress.final=true;save();show('win','校園的聲音回來了！',`<div class="burst">${fl}</div>
   <h3>南和聲音小隊員</h3><p>你點亮了十盞花燈，還記住了三個聲音的順序。</p>
   <div class="score"><b>10 / 10<small>花燈</small></b><b>${progress.words.size} / 117<small>詞卡</small></b><b>${progress.chats.size} / 8<small>同伴對話</small></b></div>
   <p>${progress.review.size?'還有 '+progress.review.size+' 個詞可以再練一次。':'選一個最喜歡的詞，教身邊的人說說看。'}</p>
   <div class="row">${btn('review','聽音複習','primary')}${btn('map','繼續探索')}${btn('confirm','再玩一次')}</div>`,'win');
   audio.cue('end');task=null
 }
}
function draw(canvas,full){
 const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
 c.save();c.scale(w/124,h/90);c.translate(62,44);
 const rect=(x,z,w,h,color,r=0)=>{c.beginPath();c.roundRect(x-w/2,z-h/2,w,h,r);c.fillStyle=color;c.fill()};
 const circle=(x,z,r,color)=>{c.fillStyle=color;c.beginPath();c.arc(x,z,r,0,TAU);c.fill()};
 rect(0,1,124,90,'#c0dd90');rect(0,0,118,80,'#f8e6b7',3);
 rect(0,-31,70,17,'#da6954',9);rect(0,-31,63,11,'#92c878',7);
 rect(0,-14.7,54,14,'#68bacc',1);
 for(let s of [-1,1]){
   rect(s*20.5,6,35.6,11,'#d08052',1);rect(s*20.5,5.3,34.2,9,'#ffce7b',1);
   rect(s*23,24,30,17,'#92c563',8);
   for(let i=0;i<7;i++)circle(s*(10+i*4.8),36,1.87,'#48885d')
 }
 rect(-33,-10,10,21,'#e29b5d');rect(-47,-7,15,29,'#9ba9a8');
 rect(50,-31,16,15,'#54b8b4',3);rect(37,-14,13,11,'#66c6c8',3);rect(54,-14,9,11,'#da9b54');
 rect(-43,26,8,12,'#eb9963');rect(-53,25,9,18,'#63ac5f');circle(46,26,5.3,'#428d55');
 rect(53,9,10,7.5,'#64a4ae');rect(52,-2,12,10,'#69ab57');circle(0,22,5.6,'#6da152');circle(0,22,2.7,'#fff2c4');
 rect(0,42,124,4,'#91a0a1');
 if(full){
  c.fillStyle='#15404b';c.textAlign='center';c.font='bold 2.4px sans-serif';
  for(let [s,x,z] of [['上操場',0,-30],['水生池',50,-30],['廚房',54,-13],['前庭',-22,25],['大榕樹',46,34],['生態園',-53,30],['行政',-33,-9],['校門',0,43],['圓環',0,23],['北 ↑',-53,-34]])c.fillText(s,x,z)
 }
 for(let i=0;i<10;i++){
   const a=game.main(i);circle(a.x,a.z,full?2.96:2.58,'#fff8da');circle(a.x,a.z,full?2.59:1.96,progress.wins.has(zones[i].id)?'#217361':'#ce4134');
   if(full){c.fillStyle='#fff';c.font='bold 3.4px sans-serif';c.fillText(String(i+1),a.x,a.z+1.1)}
 }
 const p=game.loc;c.translate(p.x,p.z);c.rotate(-game.yaw);
 c.beginPath();c.moveTo(0,-4.85);c.lineTo(2.9,2.69);c.lineTo(0,1.47);c.lineTo(-2.9,2.69);c.closePath();c.strokeStyle='white';c.lineWidth=1.55;c.stroke();c.fillStyle='#1855df';c.fill();c.restore()
}
function map(){
 const spots=titles.map((s,i)=>btn('spot:'+i,`<b>${i+1}</b>${s}${progress.wins.has(zones[i].id)?ic('check'):''}`,i===idx?'selected':'')).join('');
 show('map','校園地圖',`<div class="atlas"><div><canvas id="big" width="992" height="720"></canvas><small>藍色箭頭是你　・　綠燈代表完成<br>依校園平面圖 V2 示意，圖書室和活動中心在樓梯口集合。</small></div><div class="places">${spots}</div></div>
 <div class="row actions">${btn('copy:'+idx,'複製本站連結')}${btn('side','找同伴 '+progress.chats.size+'/8')}${progress.wins.size===10?btn('final','最後的合奏','primary'):''}</div>`,'wide');
 draw($('#big'),true)
}
function spot(i){
 const t=game.main(i),side=game.things.find(a=>a.kind==='friend'&&a.zone===i);
 show('spot',titles[i],`<p>${t.label}　・　${themes[i]}</p><div class="row">${btn('walk:'+i,'走過去','primary')}${btn('visit:'+i,'直接到站')}${side?btn('friend:'+i,'找'+side.label):''}</div><div class="row actions">${btn('map','返回地圖')}${btn('copy:'+i,'複製本站連結')}</div>`)
}
function navigate(i,walk,side=false){
 task=null;idx=i;dismiss();
 const t=side?game.things.find(a=>a.kind==='friend'&&a.zone===idx):game.main(idx);
 if(!walk)game.visit(idx);
 target(t);save();if(walk){game.walk(t);refresh()}else msg(titles[i]+'到了！用右下角按鈕和'+t.label+'說話。')
}
function sideMenu(){
 show('side','找同伴說說話',`<div class="places">${friends.map(d=>{const i=zones.findIndex(z=>z.id===d.zoneId);return btn('friend:'+i,(i===5?'蝴蝶生態園':titles[i])+'<br>'+d.title+(progress.chats.has(d.id)?' ✓':''))}).join('')}</div><div class="row actions">${btn('map','返回地圖')}</div>`)
}
function caption(id){
 const a=$('#caption');a.hidden=false;
 a.innerHTML=btn('play:'+id,ic('sound')+(mode==='listening'?'聽原音':pair(id,false)))+btn('hide',ic('x'),'','aria-label="關閉詞卡"');
 clearTimeout(caption.timer);caption.timer=setTimeout(()=>a.hidden=true,4400)
}
function book(){
 const tabs=[['all','全部 '+progress.words.size+'/117'],['review','再練 '+progress.review.size],['lantern','花燈詞卡'],['about','來源與待校對']];
 show('book','好客聲音圖鑑',`<div class="row tabs">${tabs.map(([id,l])=>btn('tab:'+id,l,bookTab===id?'selected':'')).join('')}</div>${bookTab==='about'?`<p>${window.HakkaDataBundle.vocab.attribution}</p><p>本遊戲使用海陸腔詞目原音。情境說明和華語提示是教學引導，沒有整句客語配音。數字是辭典所列的調值。</p><p>${data.pendingReviewItems.map(v=>'・'+esc(v.proposedZh)).join('<br>')}<br>以上尚待校對或錄製，沒有替代語音。</p><p>選一張詞卡可在本機試聽教師錄音。離開詞卡即清除，不會上傳或更改題目。</p><p>校園依南和國小平面圖 V2 示意。使用 Three.js r128（MIT）。</p>`:`<div class="row tools"><select aria-label="詞卡地點" id="filter"><option value="all">全校</option>${zones.map((z,i)=>`<option value="${z.id}">${titles[i]}</option>`).join('')}</select><input id="search" type="search" placeholder="找客語、華語或拼音" aria-label="搜尋詞卡">${bookTab==='review'?btn('review','開始複習','primary'):''}</div><div id="cards"></div>`}`,'wide');
 if($('#cards')){
  $('#filter').value=filter;$('#search').value=search;
  $('#filter').onchange=e=>{filter=e.target.value;cards()};$('#search').oninput=e=>{search=e.target.value;cards()};cards()
 }
}
function cards(){
 const lantern=new Set(data.worldObjects.filter(v=>filter==='all'||v.zone===filter).map(v=>v.vocabId));
 const west=new Set(['co','son_sii','san_hog','num_4','num_5','num_10','chong_den','tang']);
 const list=entries.filter(e=>(bookTab==='lantern'?lantern.has(e.id):(filter==='all'||(west.has(e.id)?'classroom_west':e.zone)===filter)&&(bookTab!=='review'||progress.review.has(e.id)))&&[e.zh,e.hakka,e.pinyin.hailu,zh(e.id)].some(s=>s.includes(search.trim().toLowerCase())));
 $('#cards').innerHTML=list.map(e=>btn('card:'+e.id,'<span>'+e.icon+'</span><span><b>'+e.hakka+'</b><small>'+zh(e.id)+'</small></span>'+(progress.words.has(e.id)?ic('check'):'') )).join('')||'<p>這裡還沒有詞卡。試試其他地點或關鍵字。</p>'
}
function detail(id,back=true){
 const w=vocab[id];progress.words.add(id);save();
 show('detail',w.category,`<div class="detail"><span class="glyph">${w.icon}</span>${pair(id)}</div><div class="row">${btn('play:'+id,ic('sound')+'原音 1×','replay')}${btn('slow:'+id,'慢聽 0.8×')}${btn('star:'+id,progress.review.has(id)?'移出複習':'加入複習')}</div>
 <p>${esc(w.moeDef||'華語提示依原遊戲提供。')}</p><small>教育部《臺灣客語辭典》海陸腔　#${w.source.moeId}</small>
 <div class="row actions">${btn(back?'back':'close',back?'返回圖鑑':'回校園','primary')}<label class="file">試聽教師錄音<input type="file" accept="audio/mpeg,audio/wav" id="clip"></label></div><small id="preview">僅在這張卡試聽，離開即清除。</small>`);
 $('#clip').onchange=e=>{const file=e.target.files[0];if(!file)return;if(customURL)URL.revokeObjectURL(customURL);customURL=URL.createObjectURL(file);$('#preview').textContent='試聽本機檔案中。點「原音」切回教育部錄音。';audio.say(w,1,null,customURL)};
 play(id,1)
}
function settings(){
 show('settings','設定與操作',`<div class="row">${modeBtn()}</div>
 <p>${stories[mode]}</p><div class="row">${[.85,1].map(v=>btn('rate:'+v,v+'×',speed===v?'selected':'')).join('')}${btn('fx','音效 '+(audio.fx?'開':'關'))}
 <label>音量 <input type="range" id="vol" min="0" max="100" value="${Math.round(audio.volume*100)}"></label></div>
 <p>初學提示和詞卡字幕</p><div class="row">${['客語','拼音','華語'].map((t,i)=>btn('subtitle:'+i,t,visible[i]?'selected':'')).join('')}${btn('joy','搖桿 '+($('#joy').hidden?'關':'開'))}${btn('eco','省電 '+(game.eco?'開':'關'))}</div>
 <p class="small">點地面走路，拖曳轉向。左上任務可帶路，地圖可直接到站。點角色、花燈和道具都能聽客語。<br>方向鍵或 WASD 移動，Shift 跑，空白鍵跳，E 互動，F 帶路，M 地圖，C 詞卡，Esc 返回。</p>
 <div class="row">${btn('home','回首頁')}${btn('confirm','重新開始')}${btn('close','繼續探索','primary')}</div>`)
 $('#vol').oninput=e=>{audio.volume=+e.target.value/100};
 $('#vol').onchange=()=>audio.cue('good')
}
function releaseJoy(){
 joy=null;$('#joy div').style.transform='';game.stick(0,0)
}
function interact(t){
 if(task?.collect){
   if(task.collect==='tiau')return game.leap();
   if(t?.id===task.collect){if(game.dist(t)>(idx===6?4.35:3.2))return game.walk(t);return finishPickup()}
   if(t?.kind==='prop'){play(t.id);msg('聽聽這件物品。發光的是剛才選對的那一件。');return}
   msg('先收下剛才選對的物品。按右下角可以帶路。');return
 }
 use(t)
}
function action(){
 if(game.routing){game.cancel();refresh();return}
 if(task?.collect==='tiau'){game.leap();return}
 if(task?.collect){const t=game.aim;if(game.dist(t)<(idx===6?4.35:3.2))return finishPickup();game.walk(t);refresh();return}
 const n=interactive();if(n)use(n);else route()
}
function click(a,b){
 const [k,s]=a.split(':'),i=Number(s);audio.enable();
 switch(k){
  case 'sample':play('loi_liau',1);break;
  case 'avatar':avatar=1-avatar;game.choose(avatar);audio.cue('good');break;
  case 'mode':mode=s;speed=s==='beginner'?.85:1;if(active){save();settings()}else title();break;
  case 'start':case 'continue':start(k==='continue');break;
  case 'close':dismiss();break;
  case 'hide':$('#caption').hidden=true;audio.stop();break;
  case 'use':action();break;
  case 'route':if(task?.collect)action();else route();break;
  case 'run':game.run=!game.run;b.classList.toggle('selected',game.run);break;
  case 'jump':game.leap();break;
  case 'random':random();break;
  case 'map':map();break;
  case 'side':sideMenu();break;
  case 'spot':spot(i);break;
  case 'walk':case 'visit':case 'friend':navigate(i,k!=='visit',k==='friend');break;
  case 'copy':{
   const url='https://garrolan.github.io/lan-teacher-studio/games/nanhe-hakka-missing-sounds/?scene='+zones[i].id+'&mode='+mode+'&dialect=hailu';
   const showURL=()=>show('share','本站連結','<input readonly id="url" value="'+esc(url)+'"><p>複製這個網址即可前往本站。</p>'+btn('map','返回地圖'));
   if(navigator.clipboard)navigator.clipboard.writeText(url).then(()=>msg('已複製'+titles[i]+'的連結'),showURL);else showURL();break
  }
  case 'begin':begin(game.things.find(t=>t.id===s));break;
  case 'play':case 'slow':play(s,k==='slow'?.8:panel==='detail'?1:speed);break;
  case 'compare':sequence([task.mistake,task.items[task.step].id]);break;
  case 'hint':reveal(task.type==='final'?task.ids[min(2,task.step)]:task.items[task.step].heard);break;
  case 'pick':pick(s);break;
  case 'next':next();break;
  case 'final':finale();break;
  case 'sequence':sequence(task.ids);break;
  case 'one':play(task.ids[task.step]);break;
  case 'order':order(s,b);break;
  case 'review':random([...progress.review]);break;
  case 'book':bookTab='all';filter='all';search='';book();break;
  case 'tab':bookTab=s;filter='all';search='';book();break;
  case 'back':book();break;
  case 'card':detail(s);break;
  case 'star':if(progress.review.has(s))progress.review.delete(s);else progress.review.add(s);save();b.textContent=progress.review.has(s)?'移出複習':'加入複習';break;
  case 'settings':settings();break;
  case 'rate':speed=i;save();settings();break;
  case 'fx':audio.fx=!audio.fx;settings();audio.cue('good');break;
  case 'joy':$('#joy').hidden=!$('#joy').hidden;settings();break;
  case 'subtitle':visible[i]=!visible[i];save();settings();break;
  case 'eco':game.quality(!game.eco);settings();break;
  case 'home':save();dismiss();title();break;
  case 'confirm':confirmNew();break
 }
}
function init(){
 try{
 game=buildWalk($('#world'),data,{message:msg,zone:i=>{idx=i},frame,use:interact,jump:()=>{audio.cue('jump');if(task?.collect==='tiau'){const q=task;setTimeout(()=>{if(task===q&&task?.collect==='tiau'&&!panel)finishPickup()},780)}},step:()=>audio.cue('step'),blur:()=>{releaseJoy();audio.stop()}});
 }catch(e){$('#load').textContent='無法開啟 3D 校園，請使用支援 WebGL 的瀏覽器。';throw e}
 $('#load').hidden=true;title();
 const stick=$('#joy');stick.hidden=!matchMedia('(pointer:coarse)').matches;
 stick.onpointerdown=e=>{if(joy!==null)return;joy=e.pointerId;stick.setPointerCapture(joy);stick.onpointermove(e)};
 stick.onpointermove=e=>{if(e.pointerId!==joy)return;
   const r=stick.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2,v=max(1,hypot(x,y)/(r.width*.34));
   $('#joy div').style.transform=`translate(${x/v}px,${y/v}px)`;game.stick(x/v/(r.width*.34),y/v/(r.width*.34))
 };
 stick.onpointerup=stick.onpointercancel=stick.onlostpointercapture=e=>{if(e.pointerId===joy)releaseJoy()};
 document.addEventListener('click',e=>{const b=e.target.closest('button[data-act]');if(b&&!b.disabled)click(b.dataset.act,b)});
 addEventListener('keydown',e=>{
   if(e.key==='Escape'){if(panel)dismiss();else if(active)settings();return}
   if(panel){
     if(e.key==='Tab'){const list=$$('#panel button:not(:disabled),#panel input,#panel select');if(!list.length)return;
       if(e.shiftKey&&(document.activeElement===list[0]||document.activeElement===$('#panel'))){e.preventDefault();list.at(-1).focus()}
       else if(!e.shiftKey&&document.activeElement===list.at(-1)){e.preventDefault();list[0].focus()}}
     return
   }
   if(!active)return;
   if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault();
   if(e.repeat)return;game.keys.add(e.code);
   const op={KeyE:'use',KeyF:'route',KeyM:'map',KeyC:'book',Space:'jump'}[e.code];if(op)click(op)
 });
 document.addEventListener('visibilitychange',()=>{if(document.hidden){audio.stop();game.reset();releaseJoy()}});
 setInterval(()=>{if(active&&!panel&&!document.hidden)audio.chime()},15500)
}
init()
})();