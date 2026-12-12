'use strict';
const $=q=>document.querySelector(q), $$=q=>[...document.querySelectorAll(q)];
const icons={
 go:'M5 12h14m-7-7 7 7-7 7',up:'M5 15l7-7 7 7',down:'M5 9l7 7 7-7',x:'M6 6l12 12M6 18 18 6',
 sound:'M3 9v6h4l5 4V5L7 9zM16 8q4 4 0 8m3-11q6 7 0 14',mute:'M3 9v6h4l5 4V5L7 9zM16 9l6 6m0-6-6 6',
 book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14M6 9l2 .4M6 13l2 .4',
 gear:'M10 2h4l.6 2.9 2 .9L19 4l2.6 3-1.6 2.4.6 1.5L23 12l-1 3.4-2.7.1-1.1 1.7.7 2.8-3.5 1.6-1.8-2h-3l-1.8 2L5 20l.8-2.8-1.1-1.7-2.7-.1L1 12l2.4-1.1.6-1.5L2.4 7 5 4l2.4 1.8 2-.9zM15.35 12a3.35 3.35 0 1 1-6.7 0 3.35 3.35 0 0 1 6.7 0',
 time:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2',
 flower:'M12 6C8-4 1 4 6 9c-9-1-4 11 2 6-5 9 10 9 8 0 7 6 12-7 2-6 6-6-4-11-6-3M14.4 11a2.4 2.4 0 1 1-4.8 0 2.4 2.4 0 1 1 4.8 0',
 camera:'M2 7h5l2-3h6l2 3h5v13H2zM16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
 key:'M14 10a6 6 0 1 0-3.8 3.8L18.5 22l4-4-2-2-1.8 1.8-2-2 1.8-1.8zM9.1 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 fly:'M2 10 22 2l-8 20-3-9zM11 13 22 2',pause:'M8 5v14M16 5v14',
 map:'M2 6l7-3 6 3 7-3v15l-7 3-6-3-7 3zM9 3v15m6-12v15',
 dice:'M4 3h16q1 0 1 2v14q0 2-2 2H5q-2 0-2-2V5Q3 3 4 3M7 8h.8M12 12h.4M16 16h.8'};
const icon=name=>'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[name]+'"/></svg>';
$$('[data-i]').forEach(el=>el.innerHTML=icon(el.dataset.i));
const shuffled=arr=>{arr=[...arr];for(let i=arr.length-1;i>0;i--){let j=~~(Math.random()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]]}return arr};
const fmt=s=>[~~(s/60),~~s%60].map(x=>String(x).padStart(2,'0')).join(':');
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const touch=navigator.maxTouchPoints>0||matchMedia('(pointer: coarse)').matches;
if(touch)document.body.classList.add('touch');
const scene=new T.Scene(),cam=new T.PerspectiveCamera(48,1,.13,430);
scene.add(cam);
let renderer;
try{renderer=new T.WebGLRenderer({canvas:$('#world'),antialias:true,powerPreference:'high-performance'})}catch(e){
  $('#loading').innerHTML='<b>這台裝置無法開啟 3D 畫面</b>請使用支援 WebGL 的瀏覽器，開啟硬體加速後重新整理。';throw e
}
const campus=makeCampus(scene,renderer),air=audioEngine;
let quality='auto',lite=!!(navigator.deviceMemory<=4||navigator.hardwareConcurrency<=4),labels=true,phase='home',dialog='',hero=0,route=[],leg=1,taken=0,errors=0,seconds=0,records=[],auto=null,bloom=null,view=0,look=0,pitch=.29,distance=10,heading=0,flap=0,toastTimer;
let selected=0,lanes=[0,2,...shuffled([1,3,4,5,7,8,9,10,11]).slice(0,2),6],custom=false,hints=[],visits=[];
const pos=new V(),vel=new V(),avatars=BUTTERFLIES.map((b,i)=>butterfly(i)),mini=$('#mini'),panel=$('#panel');
const keys=new Set(),pad={x:0,z:0,y:0},tmp=new V();
const target=()=>LOCATIONS[route[leg]], navGoal=()=>auto||(phase==='win'?null:target());
const dist=(a,b=pos)=>hypot(a.x-b.x,a.z-b.z);
const floor=(x,z)=>max(2.5,campus.altitude(x,z)+1.62);
const homeY=a=>max(3.8+a.y,floor(a.x,a.z)+.48);
const big=()=>view===1;
const globe=$('#world');
function resize(){
  cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();
  renderer.setPixelRatio(min(devicePixelRatio,lite?1:1.65,sqrt((lite?800000:2400000)/(innerWidth*innerHeight))));
  renderer.setSize(innerWidth,innerHeight,false);
  renderer.shadowMap.enabled=!lite;renderer.shadowMap.needsUpdate=!lite;
}
resize();window.addEventListener('resize',resize);
function toast(text,time=2300){
  clearTimeout(toastTimer);$('#toast').textContent=text;$('#toast').hidden=false;
  toastTimer=setTimeout(()=>$('#toast').hidden=true,time)
}
function setAvatar(i,parent){
  avatars.forEach(a=>a.removeFromParent?a.removeFromParent():a.parent?.remove(a));hero=i;parent.add(avatars[i]);avatars[i].scale.setScalar(1)
}
function refreshSound(){
  let off=air.values.silent;$('#audio').innerHTML=icon(off?'mute':'sound');$('#audio').setAttribute('aria-label',off?'開啟聲音':'靜音')
}
function stopInputs(){
  keys.clear();pad.x=pad.z=pad.y=0;$('#joy b').style.transform='';vel.set(0,0,0);drag=null;stickId=null
}
function sheet(id,html,close=true,wide=false){
  stopInputs();$('#toast').hidden=true;dialog=id;$('#page').innerHTML=html;panel.className=wide?'wide':'';
  $('#close').hidden=!close;if(!panel.open)panel.showModal();panel.scrollTop=0;
}
function hide(){panel.close();dialog='';stopInputs()}
function back(){
  if($('#close').hidden)return;
  if(dialog==='help'&&phase!=='home')settings();
  else if(dialog==='setup'&&phase==='win')victoryPanel();
  else hide()
}
panel.oncancel=e=>{e.preventDefault();back()};$('#close').onclick=back;
function title(line,heading,type='key'){
  return '<header><small>'+icon(type)+line+'</small><h2>'+heading+'</h2></header>'
}
function tools(h){$('#book').hidden=$('#cam').hidden=h;$('#tools').hidden=false}
function home(){
  hide();phase='home';setAvatar(0,cam);$('#home').hidden=false;$('#hud').hidden=true;tools(true);beacon.visible=sweet.visible=false;fire.visible=false;
}
function guide(){
  sheet('help',title('南和國小 · 飛行指南','怎麼逃出校園密室？','book')+
  '<p>從起點起飛，跟著金色鑰匙前往下一站。飛進光圈答題，答對就能拿到一把鑰匙。答錯可看提示再試。</p>'+
  '<div class="note">每段路都有一朵粉紅蜜花。按「尋花」繞個小彎採蜜，就能提早讀到該站線索。全程採滿有額外的花蜜獎章！</div>'+
  '<p>電腦用 WASD 或方向鍵飛行，空白鍵或 E 升高，Shift 或 Q 降低。平板用左搖桿和右邊升降鍵。拖曳轉向，按相機切換鳥瞰或遠景。</p>'+
  '<p>點地圖可選地點飛行，只有目前目標能開鎖。按「導航」直飛目標，手動移動會接手。集齊鑰匙後，依蝴蝶成長過程轉動最後一道鎖。</p><footer><button class="lead" id="ok">知道了</button></footer>');
  $('#ok').onclick=back
}
$('#guide').onclick=guide;$('#prepare').onclick=()=>{air.play('tap');selected=0;setup()};
$('#audio').onclick=()=>{air.set('silent',!air.values.silent);refreshSound();if(!air.values.silent)air.play('tap')};
function settings(){
  const v=air.values;
  sheet('settings',title('飛行選項','設定','gear')+
    '<div class="settings"><label>音量 <output id="loudness">'+round(v.volume*100)+'%</output><input type="range" aria-label="音量" id="volume" value="'+round(v.volume*100)+'"></label>'+
    [['bgm','背景音樂',v.bgm],['ambience','風聲與鳥鳴',v.ambience],['labels','鄰近地標',labels]].map(([id,text,on])=>'<label>'+text+'<input type="checkbox" id="'+id+'" '+(on?'checked':'')+'></label>').join('')+
    '<label>畫質 <select id="quality"><option value="auto">自動調整</option><option value="full">精緻光影</option><option value="lite">省電模式</option></select></label></div>'+
    '<div class="row"><button id="how">飛行指南</button>'+(phase!=='home'?'<button id="restart">重新選角與路線</button><button id="reset">回到標題</button>':'')+'</div><footer><button id="ok" class="lead">返回'+(phase==='home'?'標題':'飛行')+'</button></footer>');
  $('#quality').value=quality;$('#quality').onchange=e=>{quality=e.target.value;lite=quality==='lite'||(quality==='auto'&&navigator.deviceMemory<=4);resize()};
  $('#volume').oninput=e=>{air.set('volume',e.target.value/100);air.set('silent',false);refreshSound();$('#loudness').value=e.target.value+'%'};$('#volume').onchange=()=>air.play('tap');
  $('#labels').onchange=e=>labels=e.target.checked;
  for(let name of ['bgm','ambience'])$('#'+name).onchange=e=>air.set(name,e.target.checked);
  $('#ok').onclick=hide;$('#how').onclick=guide;
  if($('#restart')){
    $('#restart').onclick=()=>{selected=hero;lanes=route.slice();setup()};
    $('#reset').onclick=()=>{sheet('exit',title('結束這次冒險','回到標題會清除本次進度')+'<footer><button id="ok">繼續</button><button id="leave" class="lead">回到標題</button></footer>');$('#ok').onclick=hide;$('#leave').onclick=home}
  }
}
$('#config').onclick=settings;
function setup(){
  sheet('setup',title('起飛準備','選一位飛行夥伴','fly')+
    '<div class="choices"></div><p id="bio"></p><div class="modes"><button id="random">'+icon('dice')+' 隨機路線</button><button id="custom">'+icon('map')+' 自訂</button>'+
    '<select id="count" aria-label="中間關卡數">'+[1,2,3,4,5,6,7,8,9,10].map(i=>'<option value="'+i+'">'+i+' 個中途站'+(i===10?' · 全校':'')+'</option>').join('')+'</select>'+
    '<button id="reroll" aria-label="重抽路線">'+icon('dice')+' 重抽</button></div><div id="route"></div><div id="alert" role="alert"></div>'+
    '<footer><button class="lead" id="start">出發 '+icon('go')+'</button></footer>',true,true);
  function choose(i){
    selected=i;$$('.choices button').forEach((el,k)=>{el.classList.toggle('selected',i===k);el.setAttribute('aria-pressed',i===k)});
    $('#bio').textContent=BUTTERFLIES[i].desc;
    if(phase==='home')setAvatar(i,cam)
  }
  BUTTERFLIES.forEach((b,i)=>{
    let btn=document.createElement('button');btn.append(portrait(i),b.name);btn.title=b.sci;btn.onclick=()=>{choose(i);air.play('tap')};$('.choices').append(btn)
  });choose(selected);
  const count=$('#count');count.value=lanes.length-2;
  function check(){
    let dup=new Set(lanes).size!==lanes.length;
    $('#alert').textContent=dup?'每個地點只能選一次，請換掉重複的站。':'';
    $('#start').disabled=dup;$('#start').style.opacity=dup?.55:1
  }
  function plot(){
    $('#custom').classList.toggle('active',custom);$('#random').classList.toggle('active',!custom);
    $('#route').innerHTML=lanes.map((n,j)=>{
      if(!custom)return '<span>'+LOCATIONS[n].name+'</span>';
      let label=!j?'起點':j===lanes.length-1?'終點':'第 '+j+' 站';
      return '<label>'+label+'<select aria-label="'+label+'">'+LOCATIONS.map((l,k)=>'<option value="'+k+'" '+(n===k?'selected':'')+'>'+l.name+'</option>').join('')+'</select></label>'
    }).join(custom?'':' → ');
    $$('#route select').forEach((s,i)=>s.onchange=()=>{lanes[i]=+s.value;check()});check()
  }
  function randomize(){lanes=shuffled(LOCATIONS.map((l,i)=>i)).slice(0,+count.value+2);plot();air.play('tap')}
  $('#random').onclick=()=>{custom=false;randomize()};$('#custom').onclick=()=>{custom=true;plot()};
  $('#reroll').onclick=randomize;
  count.onchange=()=>{
    if(!custom)return randomize();
    let last=lanes.pop();lanes=lanes.slice(0,+count.value+1);
    for(let i=0;lanes.length<+count.value+1;i++)if(!lanes.includes(i)&&i!==last)lanes.push(i);
    lanes.push(last);plot()
  };
  $('#start').onclick=()=>start(lanes,selected);plot();
}
function start(path,id){
  route=path.slice();lanes=route.slice();leg=1;errors=taken=seconds=0;records=[];visits=[route[0]];seen.clear();hints=[];view=0;look=0;pitch=.295;distance=10;
  phase='play';hide();setAvatar(id,scene);$('#badge').replaceChildren(portrait(id));$('#badge').title=BUTTERFLIES[id].name;
  $('#hud').hidden=false;$('#home').hidden=true;tools(false);fire.visible=false;
  const origin=LOCATIONS[route[0]];pos.set(origin.x,homeY(origin),origin.z);heading=Math.atan2(pos.x-target().x,pos.z-target().z);
  look=heading;nextLeg();air.play('go');
  toast('從'+origin.name+'出發！跟著金色鑰匙，或先尋花找線索。',2900)
}
function nextLeg(){
  const l=target();auto=null;const dx=l.x-pos.x,dz=l.z-pos.z,len=hypot(dx,dz);
  const spots=[1,-1].map(side=>({x:(pos.x+l.x)/2+side*dz/len*min(10,len*.55),z:(pos.z+l.z)/2-side*dx/len*min(10,len*.55),name:'蜜花'}));
  bloom=spots.filter(v=>abs(v.x)<59&&abs(v.z)<38).sort((a,b)=>floor(a.x,a.z)-floor(b.x,b.z))[0]||{x:(pos.x+l.x)/2,z:(pos.z+l.z)/2,name:'蜜花'};
  sweet.visible=beacon.visible=true;beacon.position.set(l.x,homeY(l),l.z);sweet.position.set(bloom.x,floor(bloom.x,bloom.z)+1.3,bloom.z);
  let list=l.puzzles.filter(q=>!lastQuestions.has(q.q));if(!list.length)list=l.puzzles;
  question=shuffled(list)[0];$('#sip').hidden=false;
  updateBar()
}
function updateBar(){
  $('#keys').textContent=records.length+' / '+(route.length-1);$('#nectar').textContent=taken+' / '+(route.length-1);
  $('#goal').textContent=navGoal()?.name||'校園巡遊';$('#stage').textContent=phase==='win'?'觀蝶巡遊 · '+seen.size+' / 5':auto&&auto!==target()?'探索中 · 第 '+leg+' 站':leg===route.length-1?'最後一把鑰匙':'第 '+leg+' 站 · 蝶翼鑰匙';
  $('#fly').innerHTML=phase==='win'&&!auto?icon('key')+'成績單':auto?icon('pause')+'停止':icon('fly')+'導航';
}
function navigate(loc){
  auto=loc;updateBar();
  if(loc){air.play('tap');toast('飛往'+loc.name+'　·　手動移動可取消',1450)}
}
$('#fly').onclick=()=>phase==='win'&&!auto?victoryPanel():navigate(auto?null:target());$('#sip').onclick=()=>navigate(bloom);
function journal(){
  sheet('journal',title(BUTTERFLIES[hero].name+' · '+records.length+' 把鑰匙','觀察手帳','book')+
    fieldNotes()+'<div class="stamps">'+visits.map(n=>'<span>'+LOCATIONS[n].name+'</span>').join('')+'</div>'+
    '<div class="note">路線　'+route.map((n,i)=>i===leg&&phase==='play'?'<b>【'+LOCATIONS[n].name+'】</b>':LOCATIONS[n].name).join(' → ')+'</div>'+
    (hints[leg]?'<p>蜜花線索　'+hints[leg]+'</p>':'')+
    (records.map(rec=>'<p><strong>'+rec.loc+'　·　'+rec.answer+'</strong><br>'+rec.hint+'</p>').join('')||'<p>每拿到一把鑰匙，就會在這裡留下觀察紀錄。</p>')+
    '<footer><button id="ok">繼續飛行</button></footer>');$('#ok').onclick=hide
}
$('#book').onclick=journal;
let question;const lastQuestions=new Set();
function puzzle(){
  const l=target();auto=null;phase='quiz';air.play('lock');lastQuestions.add(question.q);
  sheet('quiz',title(leg===route.length-1?'最後一站 · 蝶翼鑰匙':'第 '+leg+' 站 · 蝶翼鑰匙',l.name)+
    '<p>'+question.story+'</p><h3>'+question.q+'</h3><div id="answers"></div><div class="feedback" role="status">'+(hints[leg]?'蜜花線索　'+question.hint:'')+'</div><footer hidden><button class="lead" id="next"></button></footer>',false);
  shuffled(question.options.map((text,j)=>({text,j}))).forEach(({text,j},i)=>{
    const btn=document.createElement('button');btn.className='option';btn.innerHTML='<b>'+'ABCD'[i]+'</b><span>'+text+'</span>';
    btn.onclick=()=>{
      if(j!==question.ans){
        btn.disabled=true;btn.classList.add('miss');air.play('miss');errors++;$('.feedback').textContent='再試一次！'+question.hint;$('.feedback').scrollIntoView({block:'nearest'});return
      }
      for(let option of $$('.option'))option.disabled=true;
      btn.classList.add('correct');air.play('right');
      const final=leg===route.length-1;records.push({loc:l.name,answer:text,hint:question.hint});updateBar();
      $('.feedback').classList.add('note');$('.feedback').innerHTML='<b>拿到「'+l.name+'」的鑰匙！</b><br>'+question.hint;
      $('#next').textContent=final?'開啟最後一道鎖':'下一站 · '+LOCATIONS[route[leg+1]].name;
      $('footer').hidden=false;$('#next').onclick=()=>{
        if(final)return lock();
        hide();leg++;phase='play';nextLeg();launch();toast('下一把鑰匙在'+target().name)
      };$('#next').scrollIntoView({block:'nearest'})
    };$('#answers').append(btn)
  })
}


const life=['卵','幼蟲','蛹','成蟲'];
function lifeArt(i){
  let sprig='<path d="M6 70 Q9 16 94 21 Q73 85 6 70" fill="#9acc56"/><path d="M4 74L86 25" stroke="#568844" stroke-width="3"/>';
  const art=[sprig+[0,1,2].map(k=>'<ellipse cx="'+(34+k*12)+'" cy="'+(45-k*6)+'" rx="6" ry="9" fill="#fff8c4" stroke="#dfaa46" stroke-width="2"/>').join(''),
    sprig+[0,1,2,3,4].map(k=>'<circle cx="'+(24+k*11)+'" cy="'+(48-k*5)+'" r="'+(8+k*.68)+'" fill="#def16e" stroke="#428745" stroke-width="2"/>').join('')+'<circle cx="72" cy="26" r="2.9" fill="#27364a"/>',
    '<path d="M10 11L91 14" stroke="#764736" stroke-width="6"/><path d="M52 11L52 27" stroke="#845331" stroke-width="3"/><path d="M52 23Q26 50 42 69L50 67L60 72Q76 44 52 23" fill="#9ad561" stroke="#498354" stroke-width="3"/><path d="M38 49L52 54L66 49" fill="none" stroke="#fcce5f" stroke-width="5"/>',
    '<path d="M50 36C-12 -30 4 54 24 43C4 69 39 86 50 48C61 86 96 69 76 43C96 54 112 -30 50 36" fill="#9a74fd" stroke="#34305a" stroke-width="6"/><path d="M50 30V63" stroke="#2c3259" stroke-width="6"/><g fill="#fff4ad"><circle cx="24" cy="26" r="7"/><circle cx="76" cy="26" r="7"/></g>'];
  return '<svg viewBox="0 0 100 86" aria-hidden="true">'+art[i]+'</svg>'
}
function lock(){
  phase='lock';let order=shuffled([0,1,2,3]);if(order.join('')==='0123')order.reverse();
  sheet('lock',title('蝶翼鑰匙已集齊','羽化之鎖')+'<p>從生命的開始到展翅飛翔，依序點選四個成長階段。</p><div class="tiles">'+
    order.map(n=>'<button class="tile" data-step="'+n+'">'+lifeArt(n)+life[n]+'</button>').join('')+'</div><div class="note" id="sequence">？ → ？ → ？ → ？</div><div class="feedback" role="status"></div>',false);
  let k=0;$$('.tile').forEach(el=>el.onclick=()=>{
    if(+el.dataset.step!==k){
      errors++;air.play('miss');$('.feedback').textContent='先找「'+life[k]+'」。'+['蝴蝶媽媽會把卵產在食草上。','卵孵化後，毛毛蟲會吃葉片長大。','毛毛蟲會化蛹，身體在裡面改變。','羽化後，蝴蝶就能展翅了！'][k];return
    }
    el.disabled=true;el.classList.add('selected');k++;$('#sequence').textContent=life.map((txt,n)=>n<k?txt:'？').join(' → ');$('.feedback').textContent='';air.play('tap');if(k===4)win()
  })
}
function win(){
  phase='win';sweet.visible=beacon.visible=false;$('#sip').hidden=true;updateBar();air.play('win');launch();victoryPanel()
}
function victoryPanel(){
  const stars=errors===0?3:errors<=2?2:1;
  sheet('win',title('南和國小 · '+BUTTERFLIES[hero].name,'成功逃脫！')+
    '<div class="award"><div class="big">'+'★'.repeat(stars)+'☆'.repeat(3-stars)+'</div></div>'+
    '<div class="stamps"><span>蝶翼鑰匙 '+records.length+' 把</span><span>飛行時間 '+fmt(seconds)+'</span><span>採蜜 '+taken+' / '+records.length+'</span></div>'+
    '<p class="note">'+(taken===records.length?'獲得「百花授粉家」獎章！你找到了每一朵蜜花。':'獲得「羽化探險家」獎章！每段旅程都去尋花，還能獲得百花授粉家獎章。')+'<br>答錯 '+errors+' 次　·　全對得三星，錯一至兩次得二星。</p>'+
    '<small>'+route.map(n=>LOCATIONS[n].name).join(' → ')+'</small><p class="bonus">'+(seen.size===5?'獲得「南和觀蝶家」獎章，五種蝴蝶都記進手帳了！':'通關後可自由飛行，依手帳線索找出五種野蝶。')+'</p><footer><button id="watch">煙火與觀蝶</button><button id="again">換蝶與路線</button><button class="lead" id="repeat">隨機再玩</button></footer>',false);
  $('.award').prepend(portrait(hero));$('#again').onclick=()=>{selected=hero;setup()};
  $('#watch').onclick=()=>{hide();launch();toast('自由觀蝶　·　打開手帳看線索，點成績單再玩。',3300)};
  $('#repeat').onclick=()=>{custom=false;start(shuffled(LOCATIONS.map((_,i)=>i)).slice(0,route.length),hero)}
}
// Tap any point on the campus plan. Landmarks are magnetic, missions remain sequential.
function drawMap(canvas){
  const g=canvas.getContext('2d'),scale=canvas.width/128;
  g.setTransform(scale,0,0,scale,64*scale,42*scale);g.fillStyle='#b6db89';g.fillRect(-64,-42,128,85);
  function rect(x,z,w,d,c){g.fillStyle=c;g.fillRect(x-w/2,z-d/2,w,d)}
  function dot(x,z,r,c){g.fillStyle=c;g.beginPath();g.arc(x,z,r,0,TAU);g.fill()}
  rect(0,0,117,77,'#ffe7b6');rect(0,-31,67,15,'#d96e59');rect(0,-31,59,9,'#9ace6f');rect(0,-14.5,54,13,'#76cade');
  rect(49,-31,17,15,'#67c3cd');rect(-33,-10,10,21,'#d88359');rect(0,6,76,11,'#c87856');rect(0,6,6,11,'#fffbdc');rect(53,9,10,8,'#5e9b98');rect(51,-2,12,10,'#8cb04e');rect(53,-15,10,11,'#f7b35d');rect(37,-14,13,10,'#f59798');
  for(let s of [-1,1])rect(s*24,24,28,15,'#94ce72');
  dot(0,22,6,'#86ae5b');dot(45,26,8,'#51a364');rect(-52,25,10,18,'#7fbe65');rect(-42,25,8,12,'#d99962');
  g.strokeStyle='#9f533d';g.lineWidth=.67;g.setLineDash([1.6,1.6]);g.beginPath();
  route.forEach(n=>g.lineTo(LOCATIONS[n].x,LOCATIONS[n].z));g.stroke();g.setLineDash([]);
  LOCATIONS.forEach((l,i)=>{
    if(phase!=='win'&&l===target()){dot(l.x,l.z,3.7,'#a6492e');dot(l.x,l.z,2.9,'#ffd437')}
    else{dot(l.x,l.z,1.91,'#fffdf5');dot(l.x,l.z,1.25,visits.includes(i)?'#008f74':'#244668')}
    if(canvas!==mini){
      g.font='900 3.1px "Noto Sans TC",sans-serif';g.textAlign='center';g.fillStyle='#183750';g.strokeStyle='white';g.lineWidth=.86;
      let textX=l.x+(l.id==='library'?-5:l.id==='corridor'?3:0),textZ=l.z-3.2;
      g.strokeText(l.name,textX,textZ);g.fillText(l.name,textX,textZ)
    }
  });
  if(bloom&&phase==='play'){dot(bloom.x,bloom.z,2.8,'white');dot(bloom.x,bloom.z,2.15,'#f34085')}
  g.textAlign='left';g.fillStyle='#193750';g.font='bold 5px sans-serif';g.fillText('N↑',-60,-33);
  dot(pos.x,pos.z,2.9,'white');dot(pos.x,pos.z,2.2,'#5645df');
  g.save();g.translate(pos.x,pos.z);g.rotate(-heading);g.fillStyle='#5645df';g.beginPath();g.moveTo(0,-5.4);g.lineTo(-2,-1);g.lineTo(2,-1);g.fill();g.restore()
}
function mapPanel(){
  sheet('map',title('金色是目標　·　粉紅是蜜花　·　紫色是你','點地圖，飛到想去的地方','map')+
    '<canvas id="map" width="1024" height="672"></canvas><div class="dest">'+
    LOCATIONS.map((l,i)=>'<button class="'+(l===target()&&phase==='play'?'target':'')+'" data-loc="'+i+'">'+l.name+'</button>').join('')+
    (bloom&&phase==='play'?'<button class="bloom" data-loc="-1">蜜花</button>':'')+'</div>');
  const m=$('#map');drawMap(m);
  function to(l){hide();navigate(l)}
  m.onclick=e=>{
    const r=m.getBoundingClientRect(),point={x:clamp(128*(e.clientX-r.left)/r.width-64,-59,59),z:clamp(84*(e.clientY-r.top)/r.height-42,-38,38),name:'地圖選點'};
    const options=[...LOCATIONS];if(bloom&&phase==='play')options.push(bloom);
    const nearest=options.sort((a,b)=>dist(a,point)-dist(b,point))[0];to(dist(nearest,point)<5.7?nearest:point)
  };
  $$('.dest button').forEach(btn=>btn.onclick=()=>to(LOCATIONS[+btn.dataset.loc]||bloom))
}
$('#radar').onclick=mapPanel;
function cameraMode(){
  view=(view+1)%3;look=0;pitch=.295;distance=10;
  toast(['跟隨視角','全校鳥瞰','遠景視角'][view],1100);
  $('#cam').setAttribute('aria-label',['切換鳥瞰','切換遠景','切換跟隨'][view])
}
$('#cam').onclick=cameraMode;
let drag=null,stickId=null;
globe.onpointerdown=e=>{
  if(dialog||phase==='home')return;
  if(view!==0){view=0;look=0}
  globe.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY}
};
globe.onpointermove=e=>{
  if(drag?.id!==e.pointerId)return;
  look-=(e.clientX-drag.x)*.007;pitch=clamp(pitch+(e.clientY-drag.y)*.004,.08,1.12);
  drag.x=e.clientX;drag.y=e.clientY
};
globe.onlostpointercapture=()=>drag=null;
globe.onwheel=e=>{if(!dialog&&phase!=='home'){view=0;distance=clamp(distance+e.deltaY*.011,6,21)}};
const joy=$('#joy');
function joyMove(e){
  if(e.pointerId!==stickId)return;
  const rect=joy.getBoundingClientRect(),x=(e.clientX-rect.left-rect.width/2)/(.38*rect.width),z=(e.clientY-rect.top-rect.height/2)/(.38*rect.height),f=max(1,hypot(x,z));
  pad.x=x/f;pad.z=z/f;$('#joy b').style.transform='translate('+round(74*pad.x)+'%,'+round(74*pad.z)+'%)'
}
joy.onpointerdown=e=>{stickId=e.pointerId;joy.setPointerCapture(stickId);joyMove(e)};joy.onpointermove=joyMove;
joy.onlostpointercapture=e=>{if(stickId===e.pointerId){stickId=null;pad.x=pad.z=0;$('#joy b').style.transform=''}};
$$('#vertical button').forEach(b=>{b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);pad.y=+b.dataset.dir};b.onlostpointercapture=()=>pad.y=0});
window.addEventListener('keydown',e=>{
  if(dialog||phase==='home'||e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.code.startsWith('Arrow')||e.code==='Space')e.preventDefault();
  keys.add(e.code);if(e.repeat)return;
  const shortcut={KeyV:'#cam',KeyJ:'#book',KeyM:'#radar',KeyF:'#fly',Escape:'#config'}[e.code];if(shortcut)$(shortcut).click()
});
window.addEventListener('keyup',e=>keys.delete(e.code));window.addEventListener('blur',stopInputs);document.addEventListener('visibilitychange',stopInputs);


// The gate is a real 3-D hoop. A screen-facing gilded key remains legible from either side.
const beacon=new T.Group(),sweet=new T.Group();
scene.add(beacon,sweet);
function hoop(parent,rad,color){
  let tor=new T.Mesh(new T.TorusGeometry(rad,.085,8,56),new T.MeshBasicMaterial({color}));parent.add(tor);
  const c=paint(256,256,g=>{
    const f=g.createRadialGradient(128,128,17,128,128,128);f.addColorStop(0,color+'00');f.addColorStop(.68,color+'18');f.addColorStop(.8,color+'99');f.addColorStop(1,color+'00');
    g.fillStyle=f;g.fillRect(0,0,256,256)
  });
  const glow=new T.Mesh(new T.PlaneGeometry(rad*2.49,rad*2.49),new T.MeshBasicMaterial({map:ink(c),transparent:true,depthWrite:false,side:T.DoubleSide}));parent.add(glow);
  const stamp=paint(256,256,g=>{
    g.translate(128,128);g.scale(8,8);g.translate(-12,-12);
    const path=new Path2D(parent===beacon?icons.key:icons.flower);g.lineCap=g.lineJoin='round';
    for(let [stroke,width] of [['#fffde4',5.1],['#87411c',3.95],[color,2.51]]){g.strokeStyle=stroke;g.lineWidth=width;g.stroke(path)}
  });
  const art=new T.Mesh(new T.PlaneGeometry(rad*1.55,rad*1.55),new T.MeshBasicMaterial({map:ink(stamp),transparent:true,depthWrite:false}));art.position.z=.08;parent.add(art);parent.userData.art=art;
}
hoop(beacon,2.13,'#ffba18');hoop(sweet,1.54,'#ff649d');
function dust(size,count,pattern=false){
  const tex=ink(paint(64,64,g=>{
    if(pattern){g.beginPath();for(let i=0;i<8;i++){let r=i%2?8:31;g.lineTo(32+r*cos(i*PI/4),32+r*sin(i*PI/4))}g.fillStyle='white';g.fill()}
    else{let grad=g.createRadialGradient(32,32,0,32,32,32);grad.addColorStop(0,'white');grad.addColorStop(.29,'#ffffefff');grad.addColorStop(1,'#fff09800');g.fillStyle=grad;g.fillRect(0,0,64,64)}
  }));
  let geom=new T.BufferGeometry(),xyz=new T.BufferAttribute(new Float32Array(count*3),3),c=new T.BufferAttribute(new Float32Array(count*3),3);
  for(let i=0;i<count;i++){const tint=new T.Color([0xfffdd6,0xffdc5c,0xffb1c3,0xffffff][i%4]);c.setXYZ(i,tint.r,tint.g,tint.b)}
  geom.setAttribute('position',xyz);geom.setAttribute('color',c);
  let points=new T.Points(geom,new T.PointsMaterial({size,transparent:true,map:tex,vertexColors:true,depthWrite:false}));scene.add(points);points.frustumCulled=false;points.userData.arr=xyz;return points
}
const pollen=dust(.25,440),fire=dust(.48,192,true),trail=dust(.29,32,true);
const fireCenter=new V();let fireAt=-9,travel=0;
function launch(){fireAt=travel;fireCenter.copy(pos);fire.visible=!reduced}
function sparkle(t,dt){
  const dots=pollen.userData.arr;
  pollen.visible=!reduced;
  if(!reduced)for(let j=0;j<(lite?106:440);j++){
    let k=j*1.72;
    dots.setXYZ(j,sin(k*57)*46+sin(t*.63+k)*2,4.2+sin(k*17+t*.49)*3.82+abs(cos(k*71))*6,cos(k*21)*35+2*sin(t*.41+k))
  }
  pollen.geometry.setDrawRange(0,lite?106:440);dots.needsUpdate=true;
  fire.visible=!reduced&&t-fireAt<1.55&&phase!=='home';
  if(fire.visible){
    const d=t-fireAt,p=fire.userData.arr;
    for(let j=0;j<p.count;j++){
      const a=j*2.4,l=sin(j*48)*4+5;
      p.setXYZ(j,fireCenter.x+d*l*sin(a),fireCenter.y+d*(6+7*cos(j))-d*d*5,fireCenter.z+d*max(0,l*cos(a))*.64);
    }
    fire.material.opacity=clamp(1.55-d,0,1);p.needsUpdate=true
  }
  if(phase==='win'&&!dialog&&t-fireAt>1.88&&vel.lengthSq()<1)launch();
  const buf=trail.userData.arr;
  if(!dialog&&phase!=='home'){
    for(let i=buf.count-1;i>0;i--)buf.setXYZ(i,buf.getX(i-1),buf.getY(i-1)-dt*.6,buf.getZ(i-1));
    buf.setXYZ(0,pos.x+.42*sin(t*43),pos.y-.13,pos.z+.43*cos(t*36));buf.needsUpdate=true
  }
  trail.visible=!reduced&&phase==='play'&&vel.lengthSq()>4
}
const labelNodes=LOCATIONS.map(l=>{let el=document.createElement('div');el.className='label';el.textContent=l.name;$('#marks').append(el);return el});
function project(v){
  tmp.copy(v).project(cam);const back=tmp.z>1||tmp.z< -1;
  let x=tmp.x*innerWidth/2,y=-tmp.y*innerHeight/2;
  if(back){x=-x;y=innerHeight}
  return {x:x+innerWidth/2,y:y+innerHeight/2,back}
}
function indicators(){
  const dest=navGoal(),point=$('#pointer'),width=innerWidth,height=innerHeight;
  const win=phase==='win';point.hidden=!dest||win;
  let xx=0,yy=0;
  if(!point.hidden){
    const focus=dest===target()?beacon.position:dest===bloom?sweet.position:new V(dest.x,floor(dest.x,dest.z)+1,dest.z);
    const {x,y,back}=project(focus),dx=x-width/2,dy=y-height/2;
    const outside=back||x<60||x>width-60||y<75||y>height-60;
    xx=clamp(x,76,width-76);yy=clamp(y-(big()?28:clamp(height*2.6/max(1,cam.position.distanceTo(focus)),49,115)),min(147,height*.3),height-(touch&&width<570?204:95));
    if(xx<width*.26&&yy<148)yy=min(162,height*.44);
    if(touch&&xx>width-160&&yy<213)xx=width-180;
    if(!touch&&yy>height-190&&(xx<332||xx>width-260))yy=height-199;
    if(touch&&height<=490&&yy>height-137&&(xx<146||xx>width-146))yy=height-145;
    point.style.left=xx+'px';point.style.top=yy+'px';
    point.innerHTML=outside?'<b style="transform:rotate('+Math.atan2(dy,dx)+'rad)">➜</b>'+dest.name:'◆ '+dest.name;
  }
  let used=[[xx,yy]];
  labelNodes.forEach((el,i)=>{
    let l=LOCATIONS[i];el.hidden=true;
    if(!labels||l===dest||(!big()&&(dist(l)>43||dist(l)<5||width<560)))return;
    const {x,y,back}=project(new V(l.x,homeY(l)+.8,l.z));
    if(back||x<72||y<85||x>width-72||y>height-91||(x<320&&y<165)||(x>width-235&&(y<155||y>height-172))||used.some(([a,b])=>abs(x-a)<132&&abs(y-b)<42))return;
    el.hidden=false;el.style.left=x+'px';el.style.top=y+'px';used.push([x,y])
  })
}

function move(dt){
  const has=(...codes)=>+codes.some(k=>keys.has(k));
  let x=pad.x+has('KeyD','ArrowRight')-has('KeyA','ArrowLeft'),z=pad.z+has('KeyS','ArrowDown')-has('KeyW','ArrowUp'),up=pad.y+has('Space','KeyE')-has('ShiftLeft','ShiftRight','KeyQ');
  let power=hypot(x,z),speed=BUTTERFLIES[hero].speed;
  if((power>.06||up)&&auto)navigate(null);
  if(auto){
    const length=dist(auto)||.01;
    x=(auto.x-pos.x)/length;z=(auto.z-pos.z)/length;speed=min(speed*1.15,3.5*length);
    const yaw=Math.atan2(-x,-z);
    if(!drag&&!view&&!reduced){const d=yaw-look;look+=Math.atan2(sin(d),cos(d))*(1-Math.exp(-dt*3.6))}
    const h=auto===target()?homeY(auto):floor(auto.x,auto.z)+1;
    up=clamp((h-pos.y)*.66,-1,1)
  }else{
    const a=view?0:look,dx=x;
    x=(dx*cos(a)+z*sin(a))/max(1,power);z=(z*cos(a)-dx*sin(a))/max(1,power)
  }
  if(hypot(x,z)>.04){
    const angle=Math.atan2(-x,-z)-heading;
    heading+=Math.atan2(sin(angle),cos(angle))*(1-Math.exp(-dt*10))
  }
  const blend=1-Math.exp(-dt*10);
  vel.x=mix(vel.x,x*speed,blend);vel.z=mix(vel.z,z*speed,blend);vel.y=mix(vel.y,up*10,blend);
  // Anticipate individual roof and tree profiles, with bounded climb velocity.
  // If a turn exposes an obstacle too late, hover until there is safe clearance.
  const nextX=clamp(pos.x+vel.x*dt,-59.8,59.8),nextZ=clamp(pos.z+vel.z*dt,-38.5,38.5);
  const near=floor(nextX,nextZ),climb=dt*15;
  let safe=near;
  for(let j=1;j<=12;j++){
    const t=j*.0625;
    safe=max(safe,floor(nextX+vel.x*t,nextZ+vel.z*t)-t*9.5)
  }
  if(near<=pos.y+climb){pos.x=nextX;pos.z=nextZ}
  pos.y=clamp(max(pos.y+vel.y*dt,min(safe,pos.y+climb)),2.5,25);
  if(phase==='play'&&bloom&&dist(bloom)<2.65){
    const stop=auto===bloom;if(stop){auto=null;vel.set(0,0,0)}
    hints[leg]=question.hint;taken++;bloom=null;sweet.visible=false;$('#sip').hidden=true;
    updateBar();launch();air.play('bloom');toast('蜜花線索　'+question.hint,4400)
  }
  if(phase==='play'&&(!auto||auto===target())&&dist(target())<3.1){
    visits.push(route[leg]);puzzle();return
  }
  if(auto&&dist(auto)<1.35){
    const idx=LOCATIONS.indexOf(auto);if(idx!==-1&&!visits.includes(idx))visits.push(idx);
    if(phase==='play')toast('抵達'+auto.name+'，鑰匙在'+target().name);
    auto=null;vel.set(0,0,0);updateBar()
  }
}
const focus=new V(),prevCam=new V();let lastView=-1;
function camera(dt,t){
  if(phase==='home'){
    const vertical=cam.aspect<.8;
    cam.position.set(vertical?3.7:13+sin(t*.21)*.9,vertical?4.8:4.4,vertical?35:34);cam.lookAt(vertical?0:1.8,vertical?6.4:5.09,12);
    lastView=-1;return
  }
  if(big()){
    const ratio=max(1,1.67/cam.aspect);cam.position.set(0,74*ratio,58*ratio);cam.lookAt(0,0,0);lastView=1;return
  }
  if(view===2){
    cam.position.set(pos.x,pos.y+15,pos.z+24);cam.lookAt(pos);lastView=2;return
  }
  let d=distance*(cam.aspect<.84?1.28:1),dx=sin(look)*d*cos(pitch),dz=cos(look)*d*cos(pitch);
  let lift=d*sin(pitch);
  for(let j=1;j<=9;j++){
    let f=j/9;
    lift=max(lift,(campus.altitude(pos.x+dx*f,pos.z+dz*f,1.9)+.97-pos.y)/f)
  }
  if(lastView===0)lift=max(lift,prevCam.y-pos.y-dt*14);

  cam.position.set(pos.x+dx,pos.y+lift,pos.z+dz);prevCam.copy(cam.position);
  focus.copy(pos);focus.y+=.105*d;cam.lookAt(focus);lastView=0
}
// Free-flight field guide. Find the five sketched species by site clues, not by a waypoint list.
const seen=new Set();
const wild=[
  [5,'辦公室旁邊，一座橢圓花園。'],
  [1,'西南角有一座專為蝴蝶種植的花園。'],
  [11,'往東北找睡蓮，靠近水邊看看。'],
  [7,'廚房和蝴蝶館之間，蔬菜長得正好。'],
  [2,'校門進來，找兩圈同心的花圃。']
].map(([location,clue],i)=>{
  const model=new T.Group(),l=LOCATIONS[location],m=new T.MeshBasicMaterial({map:ink(plates[i]),side:T.DoubleSide,alphaTest:.4});
  for(let side of [-1,1]){
    let g=new T.PlaneGeometry(1.05,1.24);g.rotateX(-PI/2);g.translate(.525,0,0);
    let w=new T.Mesh(g,m);w.scale.x=side;model.add(w)
  }
  model.visible=false;scene.add(model);return {model,l,clue,h:homeY(l)-.65}
});
function fieldNotes(){
  if(phase!=='win')return '';
  return '<div class="note"><b>自由觀蝶　'+seen.size+' / 5</b><br>根據線索飛到對應的地方，靠近就能留下紀錄。遊戲中的觀察點為任務設計。</div><div class="sightings">'+wild.map(({l,clue},i)=>seen.has(i)?'<p><img alt="" src="'+portrait(i).toDataURL()+'"><b>'+BUTTERFLIES[i].name+' · '+l.name+'</b><br>'+BUTTERFLIES[i].sci+'</p>':'<p>○　'+clue+'</p>').join('')+'</div>'
}
function wildlife(t){
  wild.forEach(({model,l,h},i)=>{
    model.visible=phase!=='home'&&dist(l)<34&&(!lite||dist(l)<22);
    if(!model.visible)return;
    const a=t*1.41+2*i;
    model.position.set(l.x+2.55*cos(a),h+.42*sin(t*3+i),l.z+1.94*sin(a));
    model.rotation.y=PI-a;
    model.children.forEach(w=>w.rotation.z=w.scale.x*(.33+.56*sin(t*12+i)));
    if(phase==='win'&&!dialog&&!seen.has(i)&&dist(l)<4.4){
      seen.add(i);air.play('bloom');launch();updateBar();
      toast(seen.size===5?'五種野蝶都找到了！獲得「南和觀蝶家」獎章。':'觀察到'+BUTTERFLIES[i].name+'！已記入手帳　'+seen.size+' / 5',3800)
    }
  })
}
function actor(dt,t){
  wildlife(t);
  const avatar=avatars[hero],cover=phase==='home';
  const cruise=hypot(vel.x,vel.z);
  flap+=dt*(cover?3.31:7.5+cruise*.36);
  avatar.userData.flap(flap,reduced?.17:cover?.36:.52);
  if(cover){
    const narrow=cam.aspect<.8,u=min(cam.aspect,1.84);
    avatar.position.set(narrow?.03:u*.87+.054*sin(t*1.67),narrow?-.36:.07+.109*sin(t*1.92),-4);
    avatar.rotation.set(narrow?1.19:1.08,.22,-.24,'ZXY');avatar.scale.setScalar(narrow?cam.aspect*.71:.54*clamp(cam.aspect/1.4,.67,1.29))
  }else{
    avatar.position.copy(pos);avatar.position.y+=sin(t*3.8)*.086;
    avatar.rotation.set(cruise*.009,heading,.095*sin(t*3)+.16*(vel.x*cos(heading)-vel.z*sin(heading))/17,'YXZ');
    avatar.scale.setScalar(big()?2.3:view===2?1.08:.85);
    for(let prop of [beacon,sweet]){prop.quaternion.copy(cam.quaternion);prop.userData.art.rotation.z=.14*sin(t*2.75);prop.userData.art.position.y=.14*sin(t*3.71)}
  }
}
let previous=0,stamp=0,fpsWindow=0,frames=0,slow=0;
function frame(ms){
  const elapsed=previous?min(.15,(ms-previous)/1000):0;previous=ms;
  const dt=min(.055,elapsed);travel+=dt;const t=travel;
  if(!document.hidden){
    if(!dialog&&(phase==='play'||phase==='win')){
      seconds+=phase==='play'?elapsed:0;
      move(dt)
    }
    if(['quiz','lock'].includes(phase)&&ms-stamp<75){requestAnimationFrame(frame);return}
    camera(dt,t);actor(dt,t);campus.animate(t,cam);sparkle(t,dt);
    renderer.render(scene,cam);
    if(ms-stamp>50){
      stamp=ms;
      if(!dialog&&phase!=='home'){
        $('#clock').textContent=fmt(seconds);$('#dist').textContent=navGoal()?'約 '+round(dist(navGoal()))+' m':'';
        drawMap(mini);indicators()
      }
    }
    if(!dialog&&!lite&&quality==='auto'){
      frames++;fpsWindow+=elapsed;
      if(fpsWindow>=2.3){slow=frames/fpsWindow<34?slow+1:0;frames=fpsWindow=0;if(slow>=2){lite=true;resize()}}
    }
  }
  requestAnimationFrame(frame)
}
home();$('#loading').hidden=true;requestAnimationFrame(frame);
