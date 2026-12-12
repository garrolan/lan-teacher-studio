/**
 * js/game.js
 * 《從南和出發——世界旅行家》
 * 三層世界主控引擎：
 * - Layer 1: 南和國小旅行基地（起點、任務中心、臺灣文化站、世界旅行展示館、3D 地球儀傳送台）
 * - Layer 2: 可自由旋轉與縮放的 3D 互動地球（6 國精準經緯度定位與 10 大知識入口）
 * - Layer 3: 五個海外微縮場景
 */
(function () {
  const STORAGE_KEY = "nanhe_world_traveler_v1";

  // -------------------------------------------------------------------------
  // Persistent Progress State (LocalStorage only, zero PII / no login)
  // -------------------------------------------------------------------------
  const defaultState = () => ({

    mode: "quest", // "free" | "quest"
    stamps: [], // country ids
    souvenirs: [], // souvenir ids
    completedTasks: [], // task ids
    completedCompares: [], // compare challenge ids
    activeMissionId: "rm_1"
  });

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const saved=JSON.parse(raw),data=defaultState();
      data.mode=saved.mode==="free"?"free":"quest";
      const valid={
        stamps:WORLD_DATA.COUNTRIES.map(c=>c.id),
        souvenirs:WORLD_DATA.COUNTRIES.map(c=>c.souvenir.id),
        completedTasks:Object.keys(QUEST_DATA.COUNTRY_TASKS),
        completedCompares:QUEST_DATA.COMPARE_CHALLENGES.map(t=>t.id)
      };
      for(const key of Object.keys(valid))data[key]=valid[key].filter(x=>Array.isArray(saved[key])&&saved[key].includes(x));
      data.activeMissionId=saved.activeMissionId;
      return data;
    } catch (_) {
      return defaultState();
    }
  }

  let storageFailed=false;
  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {if(!storageFailed)showToast("本機儲存已停用，進度只保留到關閉遊戲。");storageFailed=true;}
  }

  let state = loadState();

  // -------------------------------------------------------------------------
  // Runtime Engine State
  // -------------------------------------------------------------------------
  let currentLayer = "campus"; // "campus" | "globe" | "country"
  let currentCountryId = "taiwan";
  let gameStarted = false;
  let modalOpen = false;
  let nearestInteract = null;

  // Player Physics & Camera (for Layer 1 & Layer 3)
  const playerPos = new THREE.Vector3(0, 0, 12);
  let playerVelY = 0;
  let playerYaw = Math.PI; // facing north toward lower playground globe
  let camYaw = 0;
  let camPitch = 0.42;
  let camDist = 14.5;

  // Globe Orbit & Zoom State (for Layer 2)
  let globeZoom = 1;
  let globeTargetRot = null;
  let globeDragging = false;
  let globePointerMoved = false;
  let camDragging = false;
  let pinchStartDist = 0;

  // Input State
  const keys = {};
  const joy = { active: false, dx: 0, dy: 0, id: null };

  // DOM References
  const $ = (id) => document.getElementById(id);
  const container = $("game-container");
  const minimapCanvas = $("minimap-canvas");
  const minimapCtx = minimapCanvas.getContext("2d");

  // -------------------------------------------------------------------------
  // Three.js Scene Setup
  // -------------------------------------------------------------------------
  const renderer = new THREE.WebGLRenderer({ alpha:true,antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5, Math.sqrt(2400000/(innerWidth*innerHeight))));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xbfe7ff);

  const camera = new THREE.PerspectiveCamera(52, window.innerWidth / window.innerHeight, 0.2, 260);

  // Lighting
  const hemiLight = new THREE.HemisphereLight(0xffffff, 0xb4c5e1, 0.63);
  scene.add(hemiLight);
  const sunLight = new THREE.DirectionalLight(0xfff8e1, 0.57);
  sunLight.position.set(-29, 46, 25);
  sunLight.castShadow = true;
  sunLight.shadow.bias=-.0006;sunLight.shadow.normalBias=.045;
  sunLight.shadow.mapSize.width = 1024;
  sunLight.shadow.mapSize.height = 1024;
  sunLight.shadow.camera.near = 5;
  sunLight.shadow.camera.far = 120;
  const d = 46;
  sunLight.shadow.camera.left = -d;
  sunLight.shadow.camera.right = d;
  sunLight.shadow.camera.top = d;
  sunLight.shadow.camera.bottom = -d;
  scene.add(sunLight);

  // World Layer Groups
  const campusGroup = new THREE.Group();
  const globeGroup = new THREE.Group();
  const countryGroup = new THREE.Group();
  scene.add(campusGroup, globeGroup, countryGroup);

  // Build Layer 1 (Nanhe Campus) & Layer 2 (Interactive 3D Globe) once
  const campusWorld = window.TravelCampus.buildCampusScene(campusGroup);
  const globeWorld = window.TravelGlobe.buildGlobeScene(globeGroup);
  let activeCountryWorld = null;

  // Player Character Mesh
  const playerChar = window.TravelCampus.createCharacter({
    isPlayer: true,
    shirtColor: 0x2563eb,
    pantsColor: 0x1e293b
  });
  scene.add(playerChar.root);

  globeGroup.visible = false;
  countryGroup.visible = false;

  // -------------------------------------------------------------------------
  // Confetti & Banner Celebration FX
  // -------------------------------------------------------------------------
  const confettiCanvas = $("fx-confetti");
  const confettiCtx = confettiCanvas.getContext("2d");
  let confettiList = [];
  function resizeConfetti() {
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
  }
  resizeConfetti();

  function launchConfetti() {
    const colors = ["#ef4444", "#f59e0b", "#22c55e", "#3b82f6", "#a855f7", "#ec4899"];
    for (let i = 0; i < 75; i++) {
      confettiList.push({
        x: window.innerWidth * 0.5 + (Math.random() - 0.5) * 180,
        y: window.innerHeight * 0.42,
        vx: (Math.random() - 0.5) * 10,
        vy: -5 - Math.random() * 8,
        size: 6 + Math.random() * 6,
        color: colors[i % colors.length],
        rot: Math.random() * Math.PI * 2,
        life: 1.0
      });
    }
  }

  function updateConfetti(dt) {
    if (!confettiList.length) return;
    confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    for (let i = confettiList.length - 1; i >= 0; i--) {
      const c = confettiList[i];
      c.vy += 18 * dt;
      c.x += c.vx;
      c.y += c.vy;
      c.rot += 0.14;
      c.life -= dt * 0.65;
      if (c.life <= 0) {
        confettiList.splice(i, 1);
      } else {
        confettiCtx.save();
        confettiCtx.globalAlpha = Math.max(0, c.life);
        confettiCtx.translate(c.x, c.y);
        confettiCtx.rotate(c.rot);
        confettiCtx.fillStyle = c.color;
        confettiCtx.fillRect(-c.size / 2, -c.size / 2, c.size, c.size * 0.65);
        confettiCtx.restore();
      }
    }
    if (!confettiList.length) confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
  }

  let toastTimer = null;
  function showToast(text, icon) {
    $("feedback-icon").textContent = icon || "✨";
    $("feedback-text").textContent = text;
    $("feedback-toast").classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => $("feedback-toast").classList.add("hidden"), 1750);
  }

  let bannerTimer = null;
  function showBigBanner(icon, title, sub) {
    $("big-banner-icon").textContent = icon;
    $("big-banner-title").textContent = title;
    $("big-banner-sub").textContent = sub;
    $("big-banner").classList.remove("hidden");
    launchConfetti();
    clearTimeout(bannerTimer);
    bannerTimer = setTimeout(() => $("big-banner").classList.add("hidden"), 1250);
  }

  function runTravelTransition(message, callback) {
    if(switching)return;
    switching=true;closeAllModals();clearInput();
    window.TravelAudio.playTravelPortal();
    $("travel-transition-text").textContent = message;
    $("travel-transition").classList.remove("hidden");
    setTimeout(() => {
      if (callback) callback();
      setTimeout(() => { $("travel-transition").classList.add("hidden");switching=false; }, 165);
    }, 260);
  }

  // -------------------------------------------------------------------------
  // Layer Switching (Layer 1 Campus <-> Layer 2 Globe <-> Layer 3 Countries)
  // -------------------------------------------------------------------------
  function enterCampus(skipTransition) {
    const apply = () => {
      returnToGround();
      currentLayer = "campus";
      currentCountryId = "taiwan";
      campusGroup.visible = true;
      globeGroup.visible = false;
      countryGroup.visible = false;
      playerChar.root.visible = true;
      scene.background = new THREE.Color(0xbfe7ff);

      playerPos.set(0, 0, 8);
      playerVelY = 0;
      playerYaw = Math.PI;
      camYaw = 0;
      camPitch = currentLayer==="campus"?.31:.258;

      $("globe-hud").classList.add("hidden");
      $("touch-move").classList.remove("hidden");
      $("hud-bottom-center").classList.remove("hidden");
      $("minimap-wrapper").classList.remove("hidden");
      updateHUD();
      if(!skipTransition)showToast("回到新竹關西・南和國小", "🏫");
    };
    if (skipTransition) apply();
    else runTravelTransition("🏫 正在返回南和國小旅行基地...", apply);
  }

  function enterGlobe(prefer) {
    closeAllModals();
    runTravelTransition("🌍 正在啟動神祕 3D 地球儀...", () => {
      currentLayer = "globe";
      campusGroup.visible = false;
      globeGroup.visible = true;
      countryGroup.visible = false;
      playerChar.root.visible = false;
      scene.background = null;scene.fog=null;
      lights.forEach(m=>m.visible=false);butterfly.visible=false;

      globeZoom = 1;
      $("globe-hud").classList.remove("hidden");
      $("touch-move").classList.add("hidden");
      $("hud-bottom-center").classList.add("hidden");
      $("minimap-wrapper").classList.add("hidden");
      $("interact-prompt").classList.add("hidden");

      renderGlobeCountryBar();
      plan(prefer||currentCountryId,true);
      updateHUD();
    });
  }

  function enterCountry(countryId) {
    const country = window.WORLD_DATA.getCountry(countryId);
    if (!country) return;
    if (country.sceneStatus === "home") {
      closeAllModals();
      enterCampus(false);
      return;
    }
    if (country.sceneStatus !== "playable") {
      showToast(`${country.name} 的 3D 場景建置中，請先體驗知識預覽挑戰！`, "🚧");
      return;
    }

    closeAllModals();
    runTravelTransition(`✈️ 從 ${JOURNEYS[currentCountryId][0]} 飛往 ${JOURNEYS[country.id][0]}...`, () => {
      returnToGround();
      disposeWorld();
      activeCountryWorld = window.TravelCountries.buildCountryScene(countryId, countryGroup);
      prepareWorld(countryGroup);
      currentLayer = "country";
      currentCountryId = countryId;

      campusGroup.visible = false;
      globeGroup.visible = false;
      countryGroup.visible = true;
      playerChar.root.visible = true;
      scene.background = new THREE.Color(country.theme.sky);

      playerPos.set(0, 0, 10);
      playerVelY = 0;
      playerYaw = Math.PI;
      camYaw = 0;
      camPitch = currentLayer==="campus"?.31:.258;

      $("globe-hud").classList.add("hidden");
      $("touch-move").classList.remove("hidden");
      $("hud-bottom-center").classList.remove("hidden");
      $("minimap-wrapper").classList.remove("hidden");

      updateHUD();
      showToast(`抵達 ${country.flag} ${country.name}！走向發光黃圈與居民互動探索`, "✈️");
    });
  }

  // -------------------------------------------------------------------------
  // HUD & Mission Display
  // -------------------------------------------------------------------------
  function pickNextRandomMission() {
    const pool = window.QUEST_DATA.RANDOM_MISSIONS;
    const unfinished = pool.filter((m) => !state.completedTasks.includes(m.taskId));
    const fresh=unfinished.filter(m=>!state.stamps.includes(m.countryId));
    const list = fresh.length ? fresh : unfinished.length ? unfinished : pool;
    const chosen = list[Math.floor(Math.random() * list.length)];
    state.activeMissionId = chosen.id;
    saveState();
    return chosen;
  }

  function getActiveMission() {
    const found = window.QUEST_DATA.RANDOM_MISSIONS.find((m) => m.id === state.activeMissionId);
    if (found && !state.completedTasks.includes(found.taskId)) return found;
    return pickNextRandomMission();
  }

  const countries=WORLD_DATA.COUNTRIES, getCountry=id=>WORLD_DATA.getCountry(id);
  const compares=QUEST_DATA.COMPARE_CHALLENGES;
  const doneAll=()=>state.stamps.length===countries.length && state.completedCompares.length===compares.length;
  const active=()=>currentLayer==="campus"?campusWorld:activeCountryWorld;
  const list=()=>active().interactiveList;
  let routeId="",target=null,journey=null,guideAction=()=>{},switching=false;
  function clearInput(){
    for(let key in keys)keys[key]=false;
    pointers.clear();resetJoy();globeDragging=false;camDragging=false;
    journey=null;$("place-list").hidden=true;$("places").setAttribute("aria-expanded","false");
  }
  const butterfly=new THREE.Group(),wings=[];
  for(let d of [-1,1]){
    const wing=new THREE.Group();butterfly.add(wing);wings.push(wing);
    for(let [y,r,color] of [[.135,.24,0x154372],[-.115,.174,0x154372],[.135,.202,0x00c5d7],[-.115,.143,0xffbf27]]){
      const patch=new THREE.Mesh(new THREE.SphereGeometry(1,12,8),new THREE.MeshLambertMaterial({color}));
      patch.scale.set(r,r*.84,.048);patch.rotation.z=d*.72;
      patch.position.set(d*(y>0?.207:.15),y,color===0x154372?0:.023);
      wing.add(patch);
    }
  }
  const core=new THREE.Mesh(new THREE.SphereGeometry(.135,12,9),new THREE.MeshLambertMaterial({color:0xffb329}));core.position.z=.094;
  butterfly.add(core);scene.add(butterfly);
  for(let k of [-1,1]){
    const eye=new THREE.Mesh(new THREE.SphereGeometry(.022,6,5),new THREE.MeshBasicMaterial({color:0x16253c}));
    eye.position.set(k*.052,.015,.218);butterfly.add(eye);
  }

  // Reuse a single path of navigation lights for all destinations.
  const lights=[];
  for(let i=0;i<12;i++){
    const dot=new THREE.Mesh(new THREE.CircleGeometry(.155,12),new THREE.MeshBasicMaterial({color:i%2?0xffca2d:0xffffff}));
    dot.rotation.x=-Math.PI/2;scene.add(dot);lights.push(dot);
  }
  function resetView(){
    camDist=innerWidth<620?12.8:15.5;camPitch=.275;camYaw=0;
  }
  function stepName(it){
    return it.npc?({teacher:"老師・臺灣啟航章",academic_dir:"教導主任・跨國挑戰",general_dir:"總務主任・收藏",buddy:"小旅伴",principal:"校長"})[it.npc.id]:it.label;
  }
  function guideTo(it){
    if(!it || modalOpen || switching)return;
    clearInput();target=it;
    const dx=it.x-playerPos.x,dz=it.z-playerPos.z,dist=Math.hypot(dx,dz);
    const stop=Math.min(2.65,it.radius*.74);
    journey={it,from:playerPos.clone(),end:new THREE.Vector3(it.x,0,it.z+stop),start:performance.now(),duration:Math.max(460,Math.min(1700,dist*66))};
    if(it.type==="globe")journey.end.z=it.z+4.2;
    if(it.type==="gallery")journey.end.z=it.z+4.6;
    resetView();camDist=11.8;camPitch=.24;
  }
  function goNext(){
    const c=countries.find(c=>!state.stamps.includes(c.id));
    if(c?.id==="taiwan")enterCampus(false);
    else if(c)enterGlobe(c.id);
    else if(!doneAll())openCompareSelector();
    else if(currentLayer==="campus")guideTo(list().find(it=>it.type==="gallery"));
    else enterCampus(false);
  }
  function updateHUD(){
    const count=state.stamps.length+"/"+countries.length;
    $("hud-stamp-count").textContent=$("ticket-count").textContent=count;
    const free=state.mode==="free",c=getCountry(currentCountryId);
    $("btn-toggle-mode").textContent=free?"自由旅行":"任務旅行";
    document.body.dataset.layer=currentLayer;
    $("hud-layer-badge").textContent=currentLayer==="globe"?"世界航線":currentLayer==="campus"?"南和國小・關西":c.name+"・"+JOURNEYS[c.id][0];
    $("hud-mission-desc").textContent="";
    $("place-list").hidden=true;$("places").setAttribute("aria-expanded","false");$("waypoint").hidden=true;
    const title=$("hud-mission-title"),hint=$("hud-mission-desc");
    if(currentLayer==="globe"){
      title.textContent="想去哪裡？";hint.textContent="選擇地圖標記或下方目的地。";return;
    }
    const sites=list(),first=id=>sites.find(it=>it.npc?.id===id),globe=sites.find(it=>it.type==="globe");
    if(currentLayer==="campus"){
      target=free?globe:!state.stamps.includes("taiwan")?first("teacher"):state.stamps.length<6?globe:!doneAll()?first("academic_dir"):sites.find(it=>it.type==="gallery");
    }else{
      const remaining=sites.filter(it=>it.spot&&!state.completedTasks.includes(it.spot.taskId));
      const task=getActiveMission();
      target=remaining.find(it=>it.spot.taskId===task.taskId)||remaining[0]||null;
    }
    title.textContent=free?"自由探索・點地圖選景點":target?stepName(target):"這一站的任務全完成了！";
    hint.textContent=doneAll()?"全程通關！回南和展示館看收藏。":currentLayer==="campus"?"點「帶路」找小蝶幫忙，或用搖桿自由走。":"微縮景點示意・答對任一題就能蓋章。";
    $("guide").textContent=target?"小蝶帶路":"下一站";
    guideAction=target?()=>guideTo(target):goNext;
    const panel=$("place-list");panel.replaceChildren();
    const heading=document.createElement("strong");heading.textContent=currentLayer==="campus"?"南和校園地圖":"景點地圖・選一站出發";panel.append(heading);
    sites.forEach((it,i)=>{
      const b=document.createElement("button");b.dataset.site=it.npc?.id||it.spot?.taskId||it.type;
      b.textContent=(i+1)+"　"+stepName(it)+(state.completedTasks.includes(it.spot?.taskId|| (it.npc?.id==="teacher"?"tw_home":""))?"　✓":"");
      b.onclick=()=>guideTo(it);panel.append(b);
    });
  }
  function voiceButton(className, file, heading, detail) {
    const card = document.createElement(file ? "button" : "div");
    card.className = className;
    const title = document.createElement("b");
    title.textContent = (file ? "🔊 " : "") + heading;
    const caption = document.createElement("small");
    caption.textContent = detail;
    card.append(title, caption);
    if (file) {
      card.type = "button";
      card.dataset.voice = file;
      card.addEventListener("click", () => TravelAudio.playClip(file));
    } else {
      card.classList.add("text-greeting");
    }
    return card;
  }

  function english(country) {
    const [, , phrase, translation] = JOURNEYS[country.id];
    return voiceButton("english", "voice/en-" + country.id + ".wav", phrase, translation + " · 英式英語合成");
  }

  function greetingCard(country, index) {
    const greeting = country.greetings[index];
    const file = WORLD_VOICES[country.id][index];
    return voiceButton("greeting-btn", file && "voice/" + file,
      greeting.native, greeting.phonetic + " · " + greeting.meaning + (file ? "" : " · 文字練習"));
  }

  function renderGlobeCountryBar(){
    const bar=$("globe-country-bar");bar.replaceChildren();
    for(const c of countries){
      const b=document.createElement("button");
      b.className="globe-country-pill"+(state.stamps.includes(c.id)?" stamped":"");
      b.dataset.country=c.id;
      b.innerHTML=`${state.stamps.includes(c.id)?"✓ ":""}${c.name}<small>${JOURNEYS[c.id][1]}</small>`;
      b.onclick=()=>choose(c);bar.append(b);
    }
  }
  function choose(c){
    TravelAudio.playTap();
    if(routeId===c.id)openCountryModal(c.id);else plan(c.id);
  }
  function plan(id,immediate=false){
    routeId=id;
    const c=getCountry(id),origin=getCountry(currentCountryId),[city,en]=JOURNEYS[id];
    const km=globeWorld.route(origin,c);
    $("route-title").textContent=km?JOURNEYS[origin.id][0]+" ✈ "+city+"　約 "+km.toLocaleString("en-US")+" 公里":"目前位置　·　"+city;
    $("route-info").textContent=c.name+"　"+en;
    $("open-route").textContent=km?"看文化・出發 ➜":"看文化・返回 ➜";
    for(const b of document.querySelectorAll("[data-country]"))b.classList.toggle("selected",b.dataset.country===id);
    globeTargetRot=globeWorld.getTargetRotationFor(c.lat,c.lon);
    if(immediate){
      globeWorld.globePivot.rotation.set(globeTargetRot.rotX,globeTargetRot.rotY,0);globeTargetRot=null;
    }
  }
  function resetGlobe(){globeZoom=1;plan("taiwan")}
  for(const pin of globeWorld.pins){
    const b=document.createElement("button");pin.label=b;b.className="pin";
    b.textContent=pin.c.id==="taiwan"?"南和":JOURNEYS[pin.c.id][0];b.dataset.country=pin.c.id;
    b.onclick=e=>{if(!globePointerMoved||!e.detail)choose(pin.c)};$("map-pins").append(b);
  }
  const projected=new THREE.Vector3();
  function positionPins(){
    const used=[],small=innerWidth<=760,limit=small&&innerHeight>=510?146:50;
    for(const p of [...globeWorld.pins].sort((a,b)=>Number(b.c.id===routeId)-Number(a.c.id===routeId))){
      const v=p.dot.getWorldPosition(projected),front=v.z>25/camera.position.z;
      v.project(camera);
      let x=(v.x+1)*innerWidth/2,y=(1-v.y)*innerHeight/2;
      const left=["taiwan","egypt","uk"].includes(p.c.id),sign=left?-1:1;
      const size=p.c.id==="philippines"?39:31;
      let cx=x+sign*(size+12);
      if(cx<size+6||cx>innerWidth-size-6)cx=x-sign*(size+12);
      let cy=y;
      let conflict=()=>used.some(([a,b])=>Math.abs(cx-a)<76&&Math.abs(cy-b)<39);
      if(conflict())cy+=40;
      const hide=!front||conflict()||cx<size||cx>innerWidth-size||cy<limit||cy>innerHeight-(innerHeight<510?70:small?190:148);
      p.label.hidden=hide;p.anchor.visible=front;
      if(hide)continue;
      used.push([cx,cy]);
      p.label.style.transform=`translate(${Math.round(cx)}px,${Math.round(cy)}px) translate(-50%,-50%)`;
      p.label.style.setProperty("--angle",Math.atan2(y-cy,x-cx)+"rad");
      p.label.style.setProperty("--dist",Math.hypot(x-cx,y-cy)+"px");
    }
  }
  function displayGlobe(dt,elapsed,cover){
    const w=innerWidth,h=innerHeight,small=w<=760,short=h<510;
    const rotation=globeWorld.globePivot.rotation;
    if(cover){
      rotation.x=.34;rotation.y=-3.6+Math.sin(elapsed*.23)*.27;
    }else if(globeTargetRot){
      const d=globeTargetRot.rotY-rotation.y,s=1-Math.exp(-dt*7);
      rotation.x+=(globeTargetRot.rotX-rotation.x)*s;
      rotation.y+=Math.atan2(Math.sin(d),Math.cos(d))*s;
    }
    const radius=cover?(small&&!short?Math.min(w*.34,h*.164):Math.min(w*.206,h*.354)):Math.min(w*(small?.416:.35),h*(short?.308:small?.274:.363))*globeZoom;
    const cx=cover?(small&&!short?.5:.714):w>990?.56:.5;
    const cy=cover?(small&&!short?.215:.50):short?.47:small?.456:.455;
    camera.position.set(0,0,5*Math.sqrt(1+Math.pow(.5*h/(Math.tan(camera.fov*Math.PI/360)*radius),2)));
    camera.lookAt(0,0,0);
    camera.setViewOffset(w,h,(.5-cx)*w,(.5-cy)*h,w,h);
    globeWorld.update(dt,elapsed,cover);
    if(!cover){camera.updateMatrixWorld();positionPins()}
    renderer.render(scene,camera);
  }
  // Subtle paving, grass and water detail, baked once per surface.
  function surfaceMap(o){
    const {width:w,height:h}=o.geometry.parameters;
    const canvas=document.createElement("canvas");canvas.width=canvas.height=256;
    const brush=canvas.getContext("2d"),c=o.material.color;
    brush.fillStyle="white";brush.fillRect(0,0,256,256);
    const field=c.g>c.r*1.05&&c.g>c.b,water=c.b>c.r*1.28&&!field;
    if(field||water||(w>100&&h>100)){
      for(let i=0;i<112;i++){
        brush.fillStyle=i%2?"#396e7526":"#22677018";
        brush.fillRect(i*73%256,i*i*119%256,water?20:3,water?1.8:4);
      }
    }else{
      for(let i=0;i<4;i++)for(let j=-1;j<4;j++){
        const x=j*64+(i%2)*32,y=i*64;
        brush.fillStyle=["#fff","#fff9f1","#f6f8f7"][(5+i+j*2)%3];brush.fillRect(x,y,64,64);
        brush.strokeStyle="#764b2926";brush.lineWidth=1.2;brush.strokeRect(x,y,64,64);
      }
    }
    const map=new THREE.CanvasTexture(canvas);map.wrapS=map.wrapT=THREE.RepeatWrapping;
    map.repeat.set(w/6,h/6);map.anisotropy=2;o.material.map=map;
  }
  function prepareWorld(group){
    const signs=[];
    group.traverse(o=>{
      if(o.userData.sign||o.userData.portal)signs.push(o);
      if(o.isMesh&&o.material.isMeshLambertMaterial){
        o.receiveShadow=true;
        if(o.geometry.type==="PlaneGeometry"&&o.geometry.parameters.width>9&&!o.material.map)surfaceMap(o);
        if(!o.geometry.isBufferGeometry||o.geometry.type!=="PlaneGeometry")o.castShadow=true;
      }
    });
    group.userData.signs=signs;
  }
  function disposeWorld(){
    const disposed=new Set();
    countryGroup.traverse(o=>{
      if(o.isSprite||o.isMesh)o.material.map?.dispose();
      if(o.geometry&&!o.isSprite&&!disposed.has(o.geometry)){o.geometry.dispose();disposed.add(o.geometry)}
      if(o.material&&!disposed.has(o.material)){o.material.dispose();disposed.add(o.material)}
    });
    countryGroup.clear();activeCountryWorld=null;
  }
  function decorate(time){
    const group=currentLayer==="campus"?campusGroup:countryGroup;
    const forward=new THREE.Vector3(-Math.sin(camYaw),0,-Math.cos(camYaw));
    for(const obj of group.userData.signs){
      const v=obj.getWorldPosition(projected).sub(playerPos);
      obj.visible=v.dot(forward)>(obj.userData.portal?-1:-2.4)&&v.length()<35;
    }
    butterfly.position.copy(playerPos);butterfly.position.x+=1.03*Math.cos(camYaw);butterfly.position.z-=1.03*Math.sin(camYaw);butterfly.position.y+=2.06+Math.sin(time*3)*.16;
    butterfly.rotation.y=camYaw;wings.forEach((g,i)=>g.rotation.y=(i?1:-1)*(.25+.65*Math.sin(time*11)));
    const dx=target?target.x-playerPos.x:0,dz=target?target.z-playerPos.z:0;
    const dist=Math.hypot(dx,dz);
    const show=target&&dist>target.radius&&state.mode==="quest"&&!journey;
    lights.forEach((m,i)=>{
      m.visible=!!show;
      if(show){
        const f=(i+time*1.5)%12/12;
        const x=playerPos.x+dx*f,z=playerPos.z+dz*f;
        m.position.set(x,.19+active().getGroundY(x,z),z);
      }
    });
    const tag=$("waypoint");tag.hidden=!show;
    if(show){
      const angle=Math.atan2(dx*Math.cos(camYaw)-dz*Math.sin(camYaw),-dx*Math.sin(camYaw)-dz*Math.cos(camYaw));
      if(tag.dataset.id!==target.id){
        tag.dataset.id=target.id;
        tag.innerHTML=`<b>↑</b> ${stepName(target)}`;
      }
      tag.firstElementChild.style.transform=`rotate(${angle.toFixed(2)}rad)`;
    }
  }

  // -------------------------------------------------------------------------
  // Award Stamps & Souvenirs
  // -------------------------------------------------------------------------
  function awardCountryReward(countryId) {
    const c = window.WORLD_DATA.getCountry(countryId);
    if (!c) return;
    let newlyEarned = false;
    if (!state.stamps.includes(c.id)) {
      state.stamps.push(c.id);
      newlyEarned = true;
    }
    if (!state.souvenirs.includes(c.souvenir.id)) {
      state.souvenirs.push(c.souvenir.id);
      newlyEarned = true;
    }
    saveState();
    updateHUD();
    if (currentLayer === "globe") renderGlobeCountryBar();

    if (newlyEarned) {
      window.TravelAudio.playStampSuccess();
      showBigBanner(c.souvenir.icon, `獲得 ${c.name} 護照印章與紀念品！`, `${c.stamp.title}・已收藏至南和展示館`);
    } else {
      window.TravelAudio.playStampSuccess();
      showToast(`太棒了！你更深入了解 ${c.flag} ${c.name} 的文化囉！`, "🌟");
    }
  }

  // -------------------------------------------------------------------------
  // Modals: Country Info (10 Domains + Voice Greetings + Launch)
  // -------------------------------------------------------------------------
  function closeAllModals() {
    TravelAudio.stop();
    clearInput();
    $("hud").inert=false;$("title-screen").inert=false;$("map-pins").inert=false;
    $("country-modal").classList.add("hidden");
    $("task-modal").classList.add("hidden");
    $("atlas-modal").classList.add("hidden");
    $("qr-modal").classList.add("hidden");
    modalOpen = false;
  }

  let activeModalCountry = null;
  let activeDomainIdx = 0;

  function setCountryModalView(viewName) {
    document.querySelectorAll(".cm-view-tab").forEach((t) => {
      t.classList.toggle("active", t.dataset.view === viewName);
    });
    TravelAudio.stop();
    $("cm-view-overview").classList.toggle("hidden", viewName !== "overview");
    $("cm-view-greetings").classList.toggle("hidden", viewName !== "greetings");
    $("cm-view-culture").classList.toggle("hidden", viewName !== "culture");
  }

  function renderCultureDomainCard(c, idx) {
    const domains = window.WORLD_DATA.CULTURE_DOMAINS;
    activeDomainIdx = (idx + domains.length) % domains.length;
    const dom = domains[activeDomainIdx];
    $("cm-domain-counter").textContent = `${activeDomainIdx + 1} / ${domains.length}`;
    $("cm-domain-body").innerHTML = `
      <div style="font-weight:900;color:#92400e;margin-bottom:8px;font-size:21px;">${dom.icon} ${dom.label}</div>
      <div>${c.facts[dom.id] || "持續擴充中！"}</div>
    `;
    const tabsWrap = $("cm-domain-tabs");
    tabsWrap.querySelectorAll(".domain-tab").forEach((t, i) => {
      t.classList.toggle("active", i === activeDomainIdx);
    });
  }

  function openCountryModal(countryId) {
    const c = window.WORLD_DATA.getCountry(countryId);
    if (!c) return;
    activeModalCountry = c;
    modalOpen = true;clearInput();
    $("hud").inert=true;$("title-screen").inert=true;$("map-pins").inert=true;
    for(const card of document.querySelectorAll(".modal-card"))card.scrollTop=0;
    $("cm-flag").textContent = c.flag;
    $("cm-name").textContent = `${c.name}（${c.enName}）`;

    const statusEl = $("cm-status-badge");
    statusEl.textContent = c.statusLabel;
    statusEl.className = `status-pill ${c.sceneStatus}`;

    const latStr = `${Math.abs(c.lat).toFixed(2)}°${c.lat >= 0 ? "N" : "S"}`;
    const lonStr = `${Math.abs(c.lon).toFixed(2)}°${c.lon >= 0 ? "E" : "W"}`;
    $("cm-meta-grid").innerHTML = `
      <div class="meta-chip"><strong>${JOURNEYS[c.id][0]}・地圖定位</strong>${c.continent}（${latStr}, ${lonStr}）</div>
      <div class="meta-chip"><strong>首都</strong>${c.capital}</div>
      <div class="meta-chip"><strong>語言</strong>${c.language}</div>
      <div class="meta-chip"><strong>貨幣</strong>${c.currency.name}（${c.currency.code} / ${c.currency.symbol}）</div>
      <div class="meta-chip"><strong>時區</strong>${c.timezone}</div>
    `;
    $("cm-summary").textContent = c.summary+"　"+JOURNEYS[c.id][4];
    const voices = document.createElement("div");
    voices.className = "overview-voices";
    const firstRecording = WORLD_VOICES[c.id].findIndex(Boolean);
    voices.append(english(c), greetingCard(c, firstRecording < 0 ? 0 : firstRecording));
    $("cm-summary").append(voices);

    const gWrap = $("cm-greetings");
    gWrap.replaceChildren(...c.greetings.map((_, index) => greetingCard(c, index)));

    const practice=document.createElement("div");practice.className="practice";
    practice.innerHTML='<strong>美式英語・真人重播</strong><button data-audio="hello">▷ Hello　你好</button><button data-audio="thanks">▷ Thank you　謝謝</button>';
    practice.querySelectorAll("button").forEach(b=>b.onclick=()=>TravelAudio.playClip(b.dataset.audio + ".wav"));
    gWrap.append(english(c),practice);
    // 10-Domain Single-Card Culture Viewer
    const tabsWrap = $("cm-domain-tabs");
    tabsWrap.innerHTML = "";
    window.WORLD_DATA.CULTURE_DOMAINS.forEach((dom, idx) => {
      const tab = document.createElement("button");
      tab.className = `domain-tab ${idx === 0 ? "active" : ""}`;
      tab.textContent = `${dom.icon} ${dom.label}`;
      tab.addEventListener("click", () => {
        window.TravelAudio.playTap();
        renderCultureDomainCard(c, idx);
      });
      tabsWrap.appendChild(tab);
    });
    renderCultureDomainCard(c, 0);
    setCountryModalView("overview");

    // Bottom Actions
    const actionsWrap = $("cm-actions");
    actionsWrap.innerHTML = "";

    const closeBtn = document.createElement("button");
    closeBtn.className = "btn-ghost";
    closeBtn.textContent = "繼續旋轉地球";
    closeBtn.addEventListener("click", closeAllModals);
    actionsWrap.appendChild(closeBtn);

    if (c.sceneStatus === "playable") {
      const goBtn = document.createElement("button");
      goBtn.className = "btn-primary btn-lg";
      goBtn.textContent = `✈️ 進入 ${c.name} 3D 探索場景`;
      goBtn.addEventListener("click", () => enterCountry(c.id));
      actionsWrap.appendChild(goBtn);
    } else if (c.sceneStatus === "home") {
      const homeBtn = document.createElement("button");
      homeBtn.className = "btn-success btn-lg";
      homeBtn.textContent = "🏫 返回南和國小・臺灣文化站";
      homeBtn.addEventListener("click", () => enterCampus(false));
      actionsWrap.appendChild(homeBtn);
    }

    $("country-modal").classList.remove("hidden");
  }

  // -------------------------------------------------------------------------
  // Modals: Interactive NPCs, Cultural Tasks & Cross-Country Comparisons
  // -------------------------------------------------------------------------
  function openCampusNPCModal(npc) {
    modalOpen = true;clearInput();
    $("hud").inert=true;$("title-screen").inert=true;$("map-pins").inert=true;
    for(const card of document.querySelectorAll(".modal-card"))card.scrollTop=0;
    $("tm-badge").textContent = `🏫 南和基地・${npc.role}`;
    $("tm-title").textContent = `與【${npc.label}】對話`;
    $("tm-body").innerHTML = `<div class="npc-speech-box">「${npc.dialog}」</div>`;
    const act = $("tm-actions");
    act.innerHTML = "";

    const btnClose = document.createElement("button");
    btnClose.className = "btn-ghost";
    btnClose.textContent = "謝謝，我繼續探索";
    btnClose.addEventListener("click", closeAllModals);
    act.appendChild(btnClose);

    if (npc.id === "teacher") {
      const taiwan = getCountry("taiwan");
      const practice = document.createElement("div");
      practice.className = "spot-voice";
      practice.append(english(taiwan), greetingCard(taiwan, taiwan.greetings.length - 1));
      $("tm-body").append(practice);
      const btnTw = document.createElement("button");
      btnTw.className = "btn-success";
      btnTw.textContent = "🇹🇼 挑戰臺灣家鄉文化任務（領取啟航章）";
      btnTw.addEventListener("click", () => {
        const tw = window.WORLD_DATA.getCountry("taiwan");
        openQuizTask(window.QUEST_DATA.COUNTRY_TASKS.tw_home, tw);
      });
      act.appendChild(btnTw);
    } else if (npc.id === "academic_dir") {
      const btnCmp = document.createElement("button");
      btnCmp.className = "btn-primary";
      btnCmp.textContent = "🌐 開始跨國比較挑戰！";
      btnCmp.addEventListener("click", () => openCompareSelector());
      act.appendChild(btnCmp);
    } else if (npc.id === "general_dir") {
      const btnGal = document.createElement("button");
      btnGal.className = "btn-secondary";
      btnGal.textContent = "🏛️ 打開世界旅行展示館與圖鑑";
      btnGal.addEventListener("click", () => {
        closeAllModals();
        openAtlasModal("souvenirs");
      });
      act.appendChild(btnGal);
    } else if (npc.id === "buddy" || npc.id === "principal") {
      const btnGlobe = document.createElement("button");
      btnGlobe.className = "btn-primary";
      btnGlobe.textContent = "🌍 立刻前往 3D 地球儀出發！";
      btnGlobe.addEventListener("click", () => enterGlobe());
      act.appendChild(btnGlobe);
    }

    $("task-modal").classList.remove("hidden");
  }

  function openCountrySpotModal(countryId, spot) {
    const country = window.WORLD_DATA.getCountry(countryId);
    const task = window.QUEST_DATA.COUNTRY_TASKS[spot.taskId];
    const greetingIndex = spot.greetingIdx || 0;
    const domainObj = window.WORLD_DATA.CULTURE_DOMAINS.find((d) => d.id === spot.domain);
    const factText = country.facts[spot.domain] || "";

    modalOpen = true;clearInput();
    $("hud").inert=true;$("title-screen").inert=true;$("map-pins").inert=true;
    for(const card of document.querySelectorAll(".modal-card"))card.scrollTop=0;
    $("tm-badge").textContent = `${country.flag} ${country.name}・${spot.name}`;
    $("tm-title").textContent = `${spot.icon} ${spot.npcTitle}的分享`;

    const body = $("tm-body");
    body.innerHTML = `
      <div class="npc-speech-box">
        <strong>${spot.npcTitle}：</strong>「${spot.intro}」
      </div>
      <div class="spot-voice"></div>
      <div class="cm-domain-body">
        <strong>${domainObj ? domainObj.icon + " " + domainObj.label : "文化小百科"}：</strong><br/>
        ${factText}
      </div>
    `;
    const spotVoice = body.querySelector(".spot-voice");
    spotVoice.append(english(country), greetingCard(country, greetingIndex));
    if (!WORLD_VOICES[country.id][greetingIndex]) {
      const recordedGreeting = WORLD_VOICES[country.id].findIndex(Boolean);
      if (recordedGreeting >= 0) spotVoice.append(greetingCard(country, recordedGreeting));
    }

    const act = $("tm-actions");
    act.innerHTML = "";
    const closeBtn = document.createElement("button");
    closeBtn.className = "btn-ghost";
    closeBtn.textContent = "繼續逛逛";
    closeBtn.addEventListener("click", closeAllModals);
    act.appendChild(closeBtn);

    if (task) {
      const done = state.completedTasks.includes(task.id);
      const taskBtn = document.createElement("button");
      taskBtn.className = "btn-primary";
      taskBtn.textContent = done ? "🔄 再次複習文化小任務" : `🎯 接受【${task.type}】拿印章！`;
      taskBtn.addEventListener("click", () => openQuizTask(task, country));
      act.appendChild(taskBtn);
    }

    $("task-modal").classList.remove("hidden");
  }

  function openQuizTask(task, country, isCompare, compareIdx) {
    modalOpen = true;clearInput();
    $("hud").inert=true;$("title-screen").inert=true;$("map-pins").inert=true;
    for(const card of document.querySelectorAll(".modal-card"))card.scrollTop=0;
    const totalCmp = window.QUEST_DATA.COMPARE_CHALLENGES.length;
    const cIdx = typeof compareIdx === "number" ? compareIdx : 0;
    $("tm-badge").textContent = isCompare
      ? `🌐 跨國比較任務・第 ${cIdx + 1} / ${totalCmp} 題`
      : `${country.flag} ${country.name}・${task.type}`;
    $("tm-title").textContent = `${task.icon} ${task.title}`;

    const body = $("tm-body");
    body.innerHTML = `<div class="quiz-prompt-box">${task.prompt}</div><div id="quiz-opts" class="quiz-options"></div><div id="quiz-fb"></div>`;
    const optsWrap = $("quiz-opts");
    const fbWrap = $("quiz-fb");

    // Shuffle options so memorizing position doesn't work
    const shuffled = task.options.slice().sort(() => Math.random() - 0.5);
    let solved = false;

    shuffled.forEach((opt) => {
      const btn = document.createElement("button");
      btn.className = "quiz-opt-btn";
      btn.textContent = opt.text;
      btn.addEventListener("click", () => {
        if (solved) return;
        if (opt.correct) {
          solved = true;
          btn.classList.add("correct");
          fbWrap.innerHTML = `<div class="quiz-feedback">🎉 ${opt.feedback}</div>`;
          if (isCompare) {
            if (!state.completedCompares.includes(task.id)) {
              state.completedCompares.push(task.id);
              saveState();
            }
            window.TravelAudio.playStampSuccess();
            updateHUD();
            showBigBanner(task.icon, doneAll()?"世界旅行家・全程通關！":"完成跨國比較挑戰！", `獲得稱號：${task.badge}`);
          } else {
            if (!state.completedTasks.includes(task.id)) {
              state.completedTasks.push(task.id);
              saveState();
            }
            awardCountryReward(country.id);
          }
          renderSolvedActions();
          if(doneAll())fbWrap.insertAdjacentHTML("beforeend","<strong>🏆 六站集章和跨國挑戰都完成了！回南和分享旅程吧。</strong>");
          fbWrap.scrollIntoView({block:"nearest"});
        } else {
          btn.classList.add("wrong");
          window.TravelAudio.playGentleTip();
          fbWrap.innerHTML = `<div class="quiz-feedback tip">💡 ${opt.feedback} 再試一次！</div>`;
          fbWrap.scrollIntoView({block:"nearest"});
        }
      });
      optsWrap.appendChild(btn);
    });

    const act = $("tm-actions");
    act.innerHTML = "";
    const cancelBtn = document.createElement("button");
    cancelBtn.className = "btn-ghost";
    cancelBtn.textContent = "先關閉";
    cancelBtn.addEventListener("click", closeAllModals);
    act.appendChild(cancelBtn);

    function renderSolvedActions() {
      act.innerHTML = "";
      if (isCompare && cIdx + 1 < totalCmp) {
        const nextBtn = document.createElement("button");
        nextBtn.className = "btn-primary btn-lg";
        nextBtn.textContent = `➡️ 挑戰下一題（第 ${cIdx + 2} / ${totalCmp} 題）`;
        nextBtn.addEventListener("click", () => {
          openQuizTask(window.QUEST_DATA.COMPARE_CHALLENGES[cIdx + 1], null, true, cIdx + 1);
        });
        act.appendChild(nextBtn);
      }
      if(!isCompare || doneAll()){
        const onward=document.createElement("button");
        onward.className="btn-primary";
        onward.textContent=doneAll()?"回南和看收藏":state.stamps.length===6?"跨國比較挑戰":"前往下一站";
        onward.onclick=()=>{closeAllModals();goNext()};
        act.append(onward);
      }
      const doneBtn = document.createElement("button");
      doneBtn.className = "btn-success btn-lg";
      doneBtn.textContent = "✅ 完成！繼續旅程";
      doneBtn.addEventListener("click", () => {
        closeAllModals();
        if (state.mode === "quest") pickNextRandomMission();
        updateHUD();
      });
      act.appendChild(doneBtn);
    }

    $("task-modal").classList.remove("hidden");
  }

  function openCompareSelector() {
    const list = window.QUEST_DATA.COMPARE_CHALLENGES;
    let nextIdx = list.findIndex((ch) => !state.completedCompares.includes(ch.id));
    if (nextIdx < 0) nextIdx = 0;
    openQuizTask(list[nextIdx], null, true, nextIdx);
  }

  // -------------------------------------------------------------------------
  // Modals: World Travel Atlas & Passport
  // -------------------------------------------------------------------------
  function openAtlasModal(initialTab) {
    modalOpen = true;clearInput();
    $("hud").inert=true;$("title-screen").inert=true;$("map-pins").inert=true;
    for(const card of document.querySelectorAll(".modal-card"))card.scrollTop=0;
    const tabName = initialTab || "passport";
    document.querySelectorAll(".atlas-tab").forEach((t) => {
      t.classList.toggle("active", t.dataset.tab === tabName);
    });
    renderAtlasTab(tabName);
    $("atlas-modal").classList.remove("hidden");
  }

  function renderAtlasTab(tabName) {
    const content = $("atlas-content");
    const countries = window.WORLD_DATA.COUNTRIES;

    if (tabName === "passport") {
      content.innerHTML = `
        <p style="margin-top:0;font-weight:800;color:#334155;">
          ${doneAll()?"🏆 世界旅行家・全程通關！":"每站答對一題集章，再完成跨國挑戰。"}<br>護照印章　<strong>${state.stamps.length} / ${countries.length}</strong>　文化任務 ${state.completedTasks.length}/21　跨國挑戰 ${state.completedCompares.length}/${compares.length}
        </p>
        <div class="atlas-grid">
          ${countries
            .map((c) => {
              const earned = state.stamps.includes(c.id);
              return `
                <div class="passport-card ${earned ? "earned" : ""}">
                  <div style="font-size:32px;">${c.flag} <strong>${c.name}</strong></div>
                  <div style="font-size:13px;color:#475569;margin-top:4px;">${c.statusLabel}</div>
                  ${
                    earned
                      ? `<div class="stamp-circle" style="border-color:${c.stamp.color};color:${c.stamp.color};">✓ ${c.stamp.title}</div>
                         <div style="font-size:13px;margin-top:6px;color:#166534;">「${c.stamp.motto}」</div>`
                      : `<div style="font-size:13px;margin-top:10px;color:#94a3b8;">尚未蓋章・前往 3D 地球探索解鎖！</div>`
                  }
                </div>
              `;
            })
            .join("")}
        </div>
      `;
    } else if (tabName === "souvenirs") {
      content.innerHTML = `
        <p style="margin-top:0;font-weight:800;color:#334155;">
          🏛️ 已陳列於南和世界旅行展示館：<strong>${state.souvenirs.length} / ${countries.length}</strong>　文化任務 ${state.completedTasks.length}/21　跨國挑戰 ${state.completedCompares.length}/${compares.length}
        </p>
        <div class="atlas-grid">
          ${countries
            .map((c) => {
              const owned = state.souvenirs.includes(c.souvenir.id);
              return `
                <div class="passport-card ${owned ? "earned" : ""}">
                  <div style="font-size:36px;">${owned ? c.souvenir.icon : "❔"}</div>
                  <div style="font-weight:900;font-size:16px;margin-top:4px;">${owned ? c.souvenir.name : `${c.name} 神秘紀念品`}</div>
                  <div style="font-size:13px;color:#475569;margin-top:4px;">${owned ? c.souvenir.desc : "完成該國文化任務即可收藏並在南和展示館 3D 展出！"}</div>
                </div>
              `;
            })
            .join("")}
        </div>
      `;
    } else if (tabName === "compare") {
      content.innerHTML = `
        <p style="margin-top:0;font-weight:800;color:#334155;">
          🌐 跨國比較任務（已完成 ${state.completedCompares.length} / ${window.QUEST_DATA.COMPARE_CHALLENGES.length}）
        </p>
        <div class="atlas-grid" id="compare-grid"></div>
      `;
      const grid = $("compare-grid");
      window.QUEST_DATA.COMPARE_CHALLENGES.forEach((ch, idx) => {
        const done = state.completedCompares.includes(ch.id);
        const card = document.createElement("div");
        card.className = `passport-card ${done ? "earned" : ""}`;
        card.innerHTML = `
          <div style="font-size:32px;">${ch.icon}</div>
          <div style="font-weight:900;font-size:18px;margin:4px 0;">${ch.title}</div>
          <div style="font-size:15px;color:#475569;margin-bottom:10px;">稱號：${ch.badge} ${done ? "✅ 已完成" : ""}</div>
        `;
        const btn = document.createElement("button");
        btn.className = done ? "btn-secondary" : "btn-primary";
        btn.textContent = done ? "🔄 重新挑戰" : "🎯 開始比較挑戰";
        btn.style.width = "100%";
        btn.addEventListener("click", () => {
          closeAllModals();
          openQuizTask(ch, null, true, idx);
        });
        card.appendChild(btn);
        grid.appendChild(card);
      });
    } else if (tabName === "future") {
      content.innerHTML = `
        <p style="margin-top:0;font-weight:800;color:#334155;">
          🗺️ 本遊戲採用模組化國家資料架構（<code>data/countries.js</code>），未來可持續擴充更多國家與 3D 場景：
        </p>
        <div class="atlas-grid">
          ${window.WORLD_DATA.FUTURE_COUNTRIES.map(
            (fc) => `
              <div class="passport-card">
                <div style="font-size:30px;">${fc.flag} <strong>${fc.name}</strong></div>
                <div style="font-size:12px;color:#64748b;font-weight:800;">${fc.region}・規劃擴充中</div>
                <div style="font-size:13px;color:#334155;margin-top:6px;">${fc.hint}</div>
              </div>
            `
          ).join("")}
        </div>
      `;
    }
  }

  // -------------------------------------------------------------------------
  // QR Code Modal
  // -------------------------------------------------------------------------
  function openQRModal() {
    modalOpen = true;clearInput();
    $("hud").inert=true;$("title-screen").inert=true;$("map-pins").inert=true;
    for(const card of document.querySelectorAll(".modal-card"))card.scrollTop=0;
    $("qr-url-input").value="https://garrolan.github.io/lan-teacher-studio/games/nanhe-world-traveler/";
    $("qr-img").src="qr.svg";
    $("qr-modal").classList.remove("hidden");
  }

  // -------------------------------------------------------------------------
  // Interaction Trigger (E Key or Big Action Button)
  // -------------------------------------------------------------------------
  function triggerInteract() {
    if(modalOpen||currentLayer==="globe"||switching||journey)return;
    if(!nearestInteract){$("places").click();return}
    window.TravelAudio.playTap();
    const item = nearestInteract;
    if (item.type === "globe" || item.type === "return_globe") {
      enterGlobe();
    } else if (item.type === "gallery") {
      openAtlasModal("souvenirs");
    } else if (item.type === "campus_npc") {
      openCampusNPCModal(item.npc);
    } else if (item.type === "country_spot") {
      openCountrySpotModal(item.countryId, item.spot);
    }
  }

  // -------------------------------------------------------------------------
  // Controls: Keyboard, Virtual Joystick, Touch Camera & 3D Globe Drag/Zoom
  // -------------------------------------------------------------------------
  window.addEventListener("keydown", (e) => {
    const code = e.code;
    if(code==="Escape"&&modalOpen){closeAllModals();return}
    if (!gameStarted||modalOpen||switching||e.repeat) return;
    if(code==="Escape")clearInput();
    if(code==="Space")e.preventDefault();
    keys[code]=true;
    if (code === "KeyE" && !modalOpen) triggerInteract();
    if (code === "KeyM" && !modalOpen) {
      if (currentLayer === "globe") enterCampus(false);
      else enterGlobe();
    }
    if (code === "Escape" && modalOpen) closeAllModals();
  });
  window.addEventListener("keyup", (e) => {
    keys[e.code] = false;
  });

  // Virtual Joystick
  const joyWrap = $("touch-move");
  const joyStick = $("touch-stick");
  function updateJoy(clientX, clientY) {
    const rect = joyWrap.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = rect.width * 0.36;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const len = Math.hypot(dx, dy);
    if (len > maxR) {
      dx = (dx / len) * maxR;
      dy = (dy / len) * maxR;
    }
    joy.dx = dx / maxR;
    joy.dy = dy / maxR;
    joyStick.style.transform = `translate(${dx}px, ${dy}px)`;
  }

  joyWrap.addEventListener("pointerdown", (e) => {
    e.stopPropagation();
    joy.active = true;
    joy.id = e.pointerId;
    joyWrap.setPointerCapture(e.pointerId);
    updateJoy(e.clientX, e.clientY);
  });
  joyWrap.addEventListener("pointermove", (e) => {
    if (!joy.active || e.pointerId !== joy.id) return;
    updateJoy(e.clientX, e.clientY);
  });
  function resetJoy() {
    joy.active = false;
    joy.dx = 0;
    joy.dy = 0;
    joy.id = null;
    joyStick.style.transform = "translate(0px, 0px)";
  }
  joyWrap.addEventListener("pointerup", resetJoy);
  joyWrap.addEventListener("pointercancel", resetJoy);

  const domEl=renderer.domElement,pointers=new Map(),clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
  function zoom(factor){
    if(currentLayer==="globe")globeZoom=clamp(globeZoom*factor,.7,2.18);
    else camDist=clamp(camDist/factor,7.8,22);
  }
  const pinDistance=()=>{const [a,b]=pointers.values();return Math.hypot(a.x-b.x,a.y-b.y)};
  // Keep a continuous gesture even if one finger lands on a city name.
  const surface=(type,handler)=>{
    domEl.addEventListener(type,handler);
    $("map-pins").addEventListener(type,handler);
  };
  surface("pointerdown",e=>{
    if(!gameStarted||modalOpen||switching)return;
    e.target.setPointerCapture(e.pointerId);$("place-list").hidden=true;
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY});
    globePointerMoved=pointers.size>1;
    if(pointers.size===2)pinchStartDist=pinDistance();
  });
  surface("pointermove",e=>{
    const p=pointers.get(e.pointerId);if(!p||modalOpen)return;
    const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;
    if(pointers.size>=2){
      globePointerMoved=true;const d=pinDistance();if(pinchStartDist>4&&d>4)zoom(d/pinchStartDist);pinchStartDist=d;return;
    }
    if(Math.hypot(p.x-p.startX,p.y-p.startY)>5)globePointerMoved=true;
    if(!globePointerMoved)return;
    if(currentLayer==="globe"){
      globeTargetRot=null;
      const rot=globeWorld.globePivot.rotation,sensitivity=3.45/(Math.min(innerWidth,innerHeight)*globeZoom);
      rot.y+=dx*sensitivity;rot.x=clamp(rot.x+dy*sensitivity,-Math.PI/2,Math.PI/2);
    }else{
      camYaw-=dx*.007;camPitch=clamp(camPitch+dy*.005,.105,1.02);
    }
  });
  surface("pointerup",e=>{
    if(!pointers.delete(e.pointerId)||globePointerMoved||modalOpen||switching||pointers.size)return;
    if(e.target.closest(".pin"))return;
    const hit=(v)=>{
      v.project(camera);if(v.z>1||v.z<0)return Infinity;
      return Math.hypot(e.clientX-(v.x+1)*innerWidth/2,e.clientY-(1-v.y)*innerHeight/2);
    };
    if(currentLayer==="globe"){
      const pin=globeWorld.pins.filter(p=>p.anchor.visible).map(p=>[p.c,hit(p.dot.getWorldPosition(projected))]).sort((a,b)=>a[1]-b[1])[0];
      if(pin&&pin[1]<25)choose(pin[0]);
    }else{
      const nearest=list().map(it=>[it,Math.min(...[1,2.7,4].map(y=>hit(projected.set(it.x,y,it.z))))]).sort((a,b)=>a[1]-b[1])[0];
      if(nearest&&nearest[1]<40)guideTo(nearest[0]);
    }
  });
  for(const type of ["pointercancel","lostpointercapture"])surface(type,e=>pointers.delete(e.pointerId));
  surface("wheel",e=>{
    if(gameStarted&&!modalOpen){e.preventDefault();zoom(Math.exp(-e.deltaY*.0011))}
  },{passive:false});
  window.addEventListener("blur",clearInput);
  $("open-route").onclick=()=>openCountryModal(routeId);
  $("orient").onclick=resetView;
  $("places").onclick=()=>{
    $("place-list").hidden=!$("place-list").hidden;
    $("places").setAttribute("aria-expanded",!$("place-list").hidden);
  };
  $("guide").onclick=$("waypoint").onclick=()=>guideAction();
  $("minimap-canvas").onclick=e=>{
    const b=active().bounds,r=e.target.getBoundingClientRect();
    const dist=it=>Math.hypot((10+176*(it.x-b.minX)/(b.maxX-b.minX))/196*r.width-e.offsetX,
      (10+136*(it.z-b.minZ)/(b.maxZ-b.minZ))/156*r.height-e.offsetY);
    const it=list().slice().sort((a,b)=>dist(a)-dist(b))[0];
    if(dist(it)<22)guideTo(it);else $("places").click();
  };
  function showCover(){
    clearInput();closeAllModals();
    $("title-screen").classList.remove("hidden");$("hud").classList.add("hidden");
    $("ticket-count").textContent=state.stamps.length+"/6";gameStarted=false;
    document.body.dataset.layer="cover";scene.background=null;
    campusGroup.visible=countryGroup.visible=playerChar.root.visible=butterfly.visible=false;
    for(const m of lights)m.visible=false;
    globeGroup.visible=true;scene.fog=null;
  }
  function returnToGround(){
    camera.clearViewOffset();clearInput();resetView();nearestInteract=null;butterfly.visible=true;
    scene.fog=new THREE.Fog(0xd3f4ff,38,96);
    $("interact-prompt").classList.add("hidden");
  }

  // -------------------------------------------------------------------------
  // UI Button Bindings
  // -------------------------------------------------------------------------
  function syncModeButtons() {
    $("mode-free-btn").classList.toggle("active", state.mode === "free");
    $("mode-quest-btn").classList.toggle("active", state.mode === "quest");
  }
  syncModeButtons();


  $("mode-free-btn").addEventListener("click", () => {
    state.mode = "free";
    saveState();
    syncModeButtons();
    window.TravelAudio.playTap();
  });
  $("mode-quest-btn").addEventListener("click", () => {
    state.mode = "quest";
    saveState();
    syncModeButtons();
    window.TravelAudio.playTap();
  });

  $("btn-start-game").addEventListener("click", () => {

    saveState();
    gameStarted = true;
    $("title-screen").classList.add("hidden");
    $("hud").classList.remove("hidden");
    window.TravelAudio.playTravelPortal();
    enterCampus(true);
  });

  $("btn-open-atlas-title").addEventListener("click", () => openAtlasModal("passport"));
  $("btn-open-qr-title").addEventListener("click", openQRModal);
  $("btn-voice-sample").addEventListener("click", () => TravelAudio.playClip("hello.wav"));

  $("btn-toggle-mode").addEventListener("click", () => {
    state.mode = state.mode === "quest" ? "free" : "quest";
    saveState();
    syncModeButtons();
    updateHUD();
    window.TravelAudio.playTap();
    showToast(state.mode === "quest" ? "已切換為🎯任務旅行模式！" : "已切換為🧭自由旅行模式！", "✨");
  });

  $("btn-hud-globe").addEventListener("click", () => {
    if (currentLayer !== "globe") enterGlobe();else resetGlobe();
  });
  $("act-open-globe").addEventListener("click", () => enterGlobe());
  $("btn-hud-home").addEventListener("click", () => {
    if (currentLayer !== "campus") enterCampus(false);
    else {
      clearInput();resetView();
      playerPos.set(0, 0, 8);
      showToast("已回到南和下操場起點！", "🏫");
    }
  });
  $("btn-hud-atlas").addEventListener("click", () => openAtlasModal("passport"));
  $("btn-hud-sound").addEventListener("click", () => {
    const on = window.TravelAudio.toggle();
    $("btn-hud-sound").textContent = on ? "🔊" : "🔇";
    $("btn-hud-sound").setAttribute("aria-pressed", String(on));
  });
  $("btn-hud-menu").onclick=showCover;

  $("act-interact").addEventListener("click", triggerInteract);
  $("act-jump").addEventListener("click", () => {
    if (currentLayer !== "globe" && !modalOpen && Math.abs(playerVelY) < 0.05) {
      playerVelY = 7.6;
      window.TravelAudio.playTap();
    }
  });

  $("btn-globe-zoom-in").addEventListener("click", () => {
    zoom(1.24);
    window.TravelAudio.playTap();
  });
  $("btn-globe-zoom-out").addEventListener("click", () => {
    zoom(1/1.24);
    window.TravelAudio.playTap();
  });
  $("btn-globe-reset").addEventListener("click", () => {
    resetGlobe();
    window.TravelAudio.playTap();
  });

  $("btn-close-country").addEventListener("click", closeAllModals);
  $("btn-close-task").addEventListener("click", closeAllModals);
  $("btn-close-atlas").addEventListener("click", closeAllModals);
  $("btn-close-qr").addEventListener("click", closeAllModals);

  // Country Modal 3-View Switcher & Culture Card Prev/Next
  document.querySelectorAll(".cm-view-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      window.TravelAudio.playTap();
      setCountryModalView(btn.dataset.view);
    });
  });
  $("btn-domain-prev").addEventListener("click", () => {
    if (!activeModalCountry) return;
    window.TravelAudio.playTap();
    renderCultureDomainCard(activeModalCountry, activeDomainIdx - 1);
  });
  $("btn-domain-next").addEventListener("click", () => {
    if (!activeModalCountry) return;
    window.TravelAudio.playTap();
    renderCultureDomainCard(activeModalCountry, activeDomainIdx + 1);
  });

  document.querySelectorAll(".atlas-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      window.TravelAudio.playTap();
      document.querySelectorAll(".atlas-tab").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      renderAtlasTab(btn.dataset.tab);
    });
  });

  $("btn-reset-progress").addEventListener("click", () => {
    if (confirm("確定要清除本機護照印章與紀念品紀錄重新開始嗎？")) {
      state = defaultState();
      saveState();
      syncModeButtons();closeAllModals();
      if(gameStarted)enterCampus(true);else showCover();
      openAtlasModal("passport");
      showToast("已重新開始旅行紀錄！", "🔄");
    }
  });

  $("btn-copy-url").addEventListener("click", () => {
    const val = $("qr-url-input").value;
    if(!navigator.clipboard)$("qr-url-input").select();else {
      navigator.clipboard.writeText(val).then(() => showToast("已複製遊戲網址！", "📋")).catch(()=>$("qr-url-input").select());
    }
  });

  // -------------------------------------------------------------------------
  // Minimap Renderer (Layer 1 Campus & Layer 3 Countries)
  // -------------------------------------------------------------------------
  function drawMinimap(world) {
    const w = minimapCanvas.width;
    const h = minimapCanvas.height;
    minimapCtx.clearRect(0, 0, w, h);

    minimapCtx.fillStyle = currentLayer === "campus" ? "#dcfce7" : "#f1f5f9";
    minimapCtx.fillRect(0, 0, w, h);

    const b = world.bounds;
    const mapX = (x) => ((x - b.minX) / (b.maxX - b.minX)) * (w - 20) + 10;
    const mapZ = (z) => ((z - b.minZ) / (b.maxZ - b.minZ)) * (h - 20) + 10;

    // Interactive spots
    world.interactiveList.forEach((it) => {
      minimapCtx.beginPath();
      minimapCtx.arc(mapX(it.x),mapZ(it.z),8,0,2*Math.PI);
      minimapCtx.fillStyle=it===target?"#bd451c":it.type==="globe"||it.type==="return_globe"?"#ad7206":"#157d7c";
      minimapCtx.fill();
      minimapCtx.fillStyle="white";minimapCtx.font="bold 11px sans-serif";minimapCtx.textAlign="center";
      minimapCtx.fillText(world.interactiveList.indexOf(it)+1,mapX(it.x),mapZ(it.z)+4);
    });

    // Player dot
    minimapCtx.beginPath();
    minimapCtx.arc(mapX(playerPos.x), mapZ(playerPos.z), 5.5, 0, Math.PI * 2);
    minimapCtx.fillStyle = "#2563eb";
    minimapCtx.fill();
    minimapCtx.strokeStyle = "#ffffff";
    minimapCtx.lineWidth = 2;
    minimapCtx.stroke();
  }

  // -------------------------------------------------------------------------
  // Main Animation Loop
  // -------------------------------------------------------------------------
  let lastPaint=-1,lastMap=-1;
  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(0.05, clock.getDelta());
    const elapsed = clock.elapsedTime;

    updateConfetti(dt);

    if(document.hidden)return;
    if(modalOpen&&!confettiList.length&&elapsed-lastPaint<.18)return;
    if(!gameStarted&&elapsed-lastPaint<.032)return;
    lastPaint=elapsed;
    if (!gameStarted||currentLayer==="globe") {
      displayGlobe(dt,elapsed,!gameStarted);return;
    }

    // Layer 1 (Campus) or Layer 3 (Country)
    const activeWorld = currentLayer === "campus" ? campusWorld : activeCountryWorld;
    if (!activeWorld) {
      renderer.render(scene, camera);
      return;
    }

    // Player Movement
    let moveX = 0;
    let moveZ = 0;
    if (gameStarted && !modalOpen) {
      if (keys["KeyW"] || keys["ArrowUp"]) moveZ -= 1;
      if (keys["KeyS"] || keys["ArrowDown"]) moveZ += 1;
      if (keys["KeyA"] || keys["ArrowLeft"]) moveX -= 1;
      if (keys["KeyD"] || keys["ArrowRight"]) moveX += 1;
      if (joy.active) {
        moveX += joy.dx;
        moveZ += joy.dy;
      }
      if (keys["Space"] && Math.abs(playerVelY) < 0.05) {
        playerVelY = 7.6;
      }
    }

    const moving = Math.hypot(moveX, moveZ) > 0.08;
    if(moving)journey=null;
    let arrive=null;
    if(journey){
      const u=Math.min(1,(performance.now()-journey.start)/journey.duration);
      playerPos.lerpVectors(journey.from,journey.end,u*u*(3-2*u));
      playerPos.y+=Math.sin(u*Math.PI)*2;
      playerVelY=0;playerYaw=Math.PI;
      if(u===1){arrive=journey.it;journey=null}
    }
    if (moving) {
      const len = Math.hypot(moveX, moveZ);
      const nx = moveX / Math.max(1, len);
      const nz = moveZ / Math.max(1, len);

      const sinY = Math.sin(camYaw);
      const cosY = Math.cos(camYaw);
      const wx = nx * cosY + nz * sinY;
      const wz = -nx * sinY + nz * cosY;

      const speed = 10.5;
      playerPos.x += wx * speed * dt;
      playerPos.z += wz * speed * dt;

      // Clamp to world bounds
      const b = activeWorld.bounds;
      playerPos.x = Math.max(b.minX, Math.min(b.maxX, playerPos.x));
      playerPos.z = Math.max(b.minZ, Math.min(b.maxZ, playerPos.z));

      playerYaw = Math.atan2(wx, wz);
    }

    // Gravity & Ground Height
    const groundY = activeWorld.getGroundY(playerPos.x, playerPos.z);
    playerVelY -= 21 * dt;
    playerPos.y += playerVelY * dt;
    if (playerPos.y <= groundY) {
      playerPos.y = groundY;
      playerVelY = 0;
    }

    // Update Player Character Animation
    playerChar.root.position.copy(playerPos);
    playerChar.root.rotation.y = playerYaw;
    const walkSwing = moving ? Math.sin(elapsed * 12) * 0.55 : 0;
    playerChar.leftLeg.rotation.x = walkSwing;
    playerChar.rightLeg.rotation.x = -walkSwing;
    playerChar.leftArmPivot.rotation.x = -walkSwing * 0.7;
    playerChar.rightArmPivot.rotation.x = walkSwing * 0.7;

    // Third-person Follow Camera
    const camX = playerPos.x + Math.sin(camYaw) * Math.cos(camPitch) * camDist;
    const camY = playerPos.y + 2.2 + Math.sin(camPitch) * camDist;
    const camZ = playerPos.z + Math.cos(camYaw) * Math.cos(camPitch) * camDist;
    camera.position.lerp(new THREE.Vector3(camX, camY, camZ), Math.min(1, dt * 8));
    camera.lookAt(playerPos.x, playerPos.y + 1.5, playerPos.z);

    // Update World Animations
    if (currentLayer === "campus") {
      campusWorld.update(dt, elapsed, state.souvenirs);
    } else if (activeCountryWorld) {
      activeCountryWorld.update(dt, elapsed);
    }

    // Find Nearest Interactive Target
    let best = null;
    let bestDist = Infinity;
    activeWorld.interactiveList.forEach((it) => {
      const dist = Math.hypot(playerPos.x - it.x, playerPos.z - it.z);
      if (dist <= it.radius && dist < bestDist) {
        best = it;
        bestDist = dist;
      }
    });
    nearestInteract = best;
    const promptEl = $("interact-prompt");
    if (best && gameStarted && !modalOpen) {
      if($("interact-prompt-text").textContent!==best.prompt)$("interact-prompt-text").textContent=best.prompt;
      promptEl.classList.remove("hidden");
    } else {
      promptEl.classList.add("hidden");
    }

    if(arrive){nearestInteract=arrive;triggerInteract()}
    if(elapsed-lastMap>.075){drawMinimap(activeWorld);lastMap=elapsed}
    decorate(elapsed);
    renderer.render(scene, camera);
  }

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    resizeConfetti();
  });

  prepareWorld(campusGroup);showCover();
  animate();
})();
