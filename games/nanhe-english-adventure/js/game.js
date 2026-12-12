/* =========================================================
   js/game.js — Main 3D RPG Engine, Quest Logic, Inventory,
   Listening Mission, Playground Action Mission & Passport
   ========================================================= */

(function () {
  const SAVE_KEY = 'nanhe_english_adventure_save_v1';

  const state = {
    started: false,
    playerName: '南和小導遊',
    avatarStyle: 'boy',
    difficulty: 'low', // 'low' | 'mid' | 'high'
    completedQuests: [],
    acceptedQuests: [],
    inventory: {}, // { itemId: count }
    activeListeningMission: null, // { questId, targetPos, targetLabel, audioText }
    activeActionMission: null, // { questId, steps, currentIdx, runTimer }
    currentZoneId: 'gate',
    floor: 1,
    collected: [],
    modalOpen: false
  };

  // Three.js core objects
  let scene, camera, renderer, world;
  let clock = new THREE.Clock();
  const keys = {};
  let cameraYaw = 0;
  let cameraPitch = 0.42;
  let cameraDist = 13.5;
  let orbit = null;
  let stickId = null;
  let runId = null;
  const touchMove = { x: 0, z: 0 };
  const coarsePointer = window.matchMedia('(pointer: coarse)');
  if (coarsePointer.matches) document.documentElement.classList.add('touch-input');

  // Player physics
  let playerVelY = 0;
  let isGrounded = true;

  let stepCooldown = 0;
  let nearestInteractable = null;

  // Raycaster for clicking NPCs / items / basketball
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();

  // DOM helpers
  const $ = id => document.getElementById(id);

  // ---------- Save & Load ----------
  function saveProgress() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify({
        playerName: state.playerName,
        avatarStyle: state.avatarStyle,
        difficulty: state.difficulty,
        completedQuests: state.completedQuests,
        acceptedQuests: state.acceptedQuests,
        inventory: state.inventory,
          collected: state.collected
      }));
    } catch (e) {}
  }

  function loadProgress() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch (e) {
      return null;
    }
  }

  function clearProgress() {
    try { localStorage.removeItem(SAVE_KEY); } catch (e) {}
  }

  // ---------- Toast ----------
  function showToast(msg, isWarn = false) {
    const container = $('toast-container');
    const div = document.createElement('div');
    div.className = 'toast' + (isWarn ? ' warn' : '');
    div.textContent = msg;
    container.appendChild(div);
    setTimeout(() => {
      div.style.opacity = '0';
      div.style.transition = 'opacity 0.3s';
      setTimeout(() => div.remove(), 320);
    }, 3200);
  }

  // ---------- Init 3D Scene ----------
  function initThree() {
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(54, window.innerWidth / window.innerHeight, 0.1, 300);

    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, coarsePointer.matches ? 1.25 : 1.5));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    $('game-container').appendChild(renderer.domElement);

    world = window.NanheWorld.buildCampus(scene, renderer);

    window.addEventListener('resize', () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    });

    // One touch/pen/mouse pointer owns the camera, independently of the joystick.
    const dom = renderer.domElement;
    dom.addEventListener('pointerdown', e => {
      if (!state.started || state.modalOpen || orbit || (e.button !== 0 && e.button !== 2)) return;
      orbit = { id: e.pointerId, x: e.clientX, y: e.clientY, distance: 0, canClick: e.button === 0 };
      dom.setPointerCapture(e.pointerId);
    });
    dom.addEventListener('pointermove', e => {
      if (orbit?.id !== e.pointerId || state.modalOpen) return;
      const dx = e.clientX - orbit.x;
      const dy = e.clientY - orbit.y;
      orbit.x = e.clientX;
      orbit.y = e.clientY;
      orbit.distance += Math.hypot(dx, dy);
      cameraYaw -= dx * (e.pointerType === 'touch' ? 0.008 : 0.006);
      cameraPitch = Math.max(0.18, Math.min(1.15, cameraPitch + dy * 0.005));
    });
    dom.addEventListener('pointerup', e => {
      if (orbit?.id !== e.pointerId) return;
      const click = orbit.canClick && orbit.distance < (e.pointerType === 'touch' ? 12 : 6);
      orbit = null;
      if (click && state.started && !state.modalOpen) handleCanvasClick(e);
    });
    ['pointercancel','lostpointercapture'].forEach(type => dom.addEventListener(type, e => {
      if (orbit?.id === e.pointerId) orbit = null;
    }));

    dom.addEventListener('wheel', (e) => {
      if (!state.started || state.modalOpen) return;
      cameraDist = Math.max(7, Math.min(28, cameraDist + e.deltaY * 0.01));
    }, { passive: true });

    dom.addEventListener('contextmenu', e => e.preventDefault());
  }

  function clearHeldControls() {
    Object.keys(keys).forEach(key => { keys[key] = false; });
    orbit = null;
    stickId = null;
    runId = null;
    touchMove.x = 0;
    touchMove.z = 0;
    $('touch-stick').style.transform = '';
    $('btn-action-run').classList.remove('held');
  }

  // ---------- Keyboard & Controls ----------
  function initControls() {
    ['pointerdown', 'pointerover'].forEach(type => window.addEventListener(type, e => {
      if (e.pointerType === 'touch') document.documentElement.classList.add('touch-input');
    }, {passive:true}));
    window.addEventListener('blur', clearHeldControls);
    window.addEventListener('resize', clearHeldControls);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) clearHeldControls();
    });
    window.addEventListener('keydown', (e) => {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT')) return;
      const code = e.code;
      keys[code] = true;

      if (!state.started) return;

      if (code === 'Escape') {
        closeAllModals();
        return;
      }

      if (state.modalOpen || e.repeat && ['KeyE','KeyP','KeyI','KeyM'].includes(code)) return;
      if(code.startsWith('Arrow'))e.preventDefault();

      if (code === 'Space') {
        e.preventDefault();
        triggerJump();
      } else if (code === 'KeyE') {
        triggerInteract();
      } else if (code === 'KeyI') {
        openInventoryModal();
      } else if (code === 'KeyP') {
        openPassportModal();
      } else if (code === 'KeyM') {
        openMapModal();
      }
    });

    window.addEventListener('keyup', (e) => {
      keys[e.code] = false;
    });

    // On-screen action buttons
    $('btn-action-jump').addEventListener('click', () => triggerJump());
    $('btn-action-interact').addEventListener('click', () => triggerInteract());
    const runBtn = $('btn-action-run');
    runBtn.addEventListener('pointerdown', event => {
      if (event.button !== 0 || runId !== null || !state.started || state.modalOpen) return;
      runId = event.pointerId;
      runBtn.setPointerCapture(event.pointerId);
      runBtn.classList.add('held');
      event.preventDefault();
    });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(type => {
      runBtn.addEventListener(type, event => {
        if (runId !== event.pointerId) return;
        runId = null;
        runBtn.classList.remove('held');
      });
    });
    const pad = $('touch-joystick');
    const knob = $('touch-stick');
    function updateStick(event) {
      const rect = pad.getBoundingClientRect();
      const radius = rect.width * 0.38;
      const dx = event.clientX - (rect.left + rect.width / 2);
      const dz = event.clientY - (rect.top + rect.height / 2);
      const dist = Math.hypot(dx, dz);
      const visualScale = Math.min(1, radius / Math.max(dist, 1));
      knob.style.transform = 'translate(' + (dx * visualScale) + 'px,' + (dz * visualScale) + 'px)';
      const strength = Math.max(0, Math.min(1, (dist / radius - 0.16) / 0.84));
      touchMove.x = dist ? (dx / dist) * strength : 0;
      touchMove.z = dist ? (dz / dist) * strength : 0;
    }
    pad.addEventListener('pointerdown', event => {
      if (event.button !== 0 || stickId !== null || !state.started || state.modalOpen) return;
      stickId = event.pointerId;
      pad.setPointerCapture(event.pointerId);
      updateStick(event);
      event.preventDefault();
    });
    pad.addEventListener('pointermove', event => {
      if (event.pointerId === stickId && !state.modalOpen) updateStick(event);
    });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(type => {
      pad.addEventListener(type, event => {
        if (event.pointerId !== stickId) return;
        stickId = null;
        touchMove.x = 0;
        touchMove.z = 0;
        knob.style.transform = '';
      });
    });
  }

  function onCourt(){const p=world.player.position;return state.floor===1 && Math.abs(p.x)<26 && p.z<-8.4 && p.z>-20.8;}

  function triggerJump() {
    if (!isGrounded || state.modalOpen) return;
    playerVelY = 9.2;
    isGrounded = false;
    window.NanheAudio.playJump();

    // Check Playground Action Mission: Jump!
    if (state.activeActionMission && onCourt()) {
      const step = state.activeActionMission.steps[state.activeActionMission.currentIdx];
      if (step === 'jump') {
        advanceActionMissionStep('太棒了！完成跳躍 Jump！');
      }
    }
  }

  function handleCanvasClick(e) {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);

    // Check basketball first if action mission is on 'catch'
    if (state.activeActionMission) {
      const step = state.activeActionMission.steps[state.activeActionMission.currentIdx];
      if (step === 'catch') {
        const hitBall = raycaster.intersectObject(world.basketball, true);
        if (hitBall.length > 0 && world.player.position.distanceTo(world.basketball.position) < 12) {
          advanceActionMissionStep('漂亮接球！Catch the ball 完成！');
          return;
        }
      }
    }

    // Check collectibles
    const activeItems = world.collectibles.filter(c => !c.userData.collected && c.visible && c.userData.floor===state.floor);
    const hitItems = raycaster.intersectObjects(activeItems, true);
    if (hitItems.length > 0) {
      let obj = hitItems[0].object;
      while (obj && !obj.userData.isCollectible) obj = obj.parent;
      if (obj && obj.userData.isCollectible) {
        if (world.player.position.distanceTo(obj.position) < 6) {
          collectItem(obj);
        } else {
          showToast('請再走近一點才能拾取物品喔！', true);
        }
        return;
      }
    }

    // Check NPCs
    const hitNpcs = raycaster.intersectObjects(world.npcs.filter(n=>n.visible && n.userData.floor===state.floor), true);
    if (hitNpcs.length > 0) {
      let obj = hitNpcs[0].object;
      while (obj && !obj.userData.isNPC) obj = obj.parent;
      if (obj && obj.userData.isNPC) {
        if (world.player.position.distanceTo(obj.position) < 6) {
          interactWithNpc(obj);
        } else {
          showToast('請走近 NPC 再點擊交談喔！', true);
        }
      }
    }
  }

  function interactWithNpc(npc) {
    openNpcDialogue(npc.userData.questId);
  }

  function snapTo(x,z,floor,yaw=0) {
    state.floor=floor;
    const y=floor===2?4.15:world.ground(x,z);
    world.player.position.set(x,y,z);
    world.player.rotation.y=Math.PI+yaw;
    if(world.leoCompanion.visible) world.leoCompanion.position.set(x-.7,y,z-.7);
    isGrounded=true;playerVelY=0;
    cameraYaw=yaw;
    cameraPitch=.46;
    camera.position.set(x+Math.sin(yaw)*7,y+6.8,z+Math.cos(yaw)*7);
    $('floor-label').textContent=floor+'F';
  }

  function triggerInteract() {
    if (!nearestInteractable || state.modalOpen) return;
    if(nearestInteractable.type==='stairs'){
      if(state.floor===1) {
        snapTo(0,13.3,2);
        hear(extra.stairsUp);
      }else{
        snapTo(0,9.5,1);
        hear(extra.stairsDown);
      }
      return;
    }
    if (nearestInteractable.type === 'npc') {
      interactWithNpc(nearestInteractable.obj);
    } else if (nearestInteractable.type === 'item') {
      collectItem(nearestInteractable.obj);
    } else if (nearestInteractable.type === 'ball') {
      advanceActionMissionStep('漂亮接球！Catch the ball 完成！');
    }
  }

  // ---------- Inventory ----------
  function addItemToInventory(itemId, qty = 1) {
    state.inventory[itemId] = (state.inventory[itemId] || 0) + qty;
    updateHUD();
    saveProgress();
  }

  function hasRequiredItems(reqObj) {
    return Object.entries(reqObj).every(([id, qty]) => (state.inventory[id] || 0) >= qty);
  }

  function consumeRequiredItems(reqObj) {
    Object.entries(reqObj).forEach(([id, qty]) => {
      state.inventory[id] = Math.max(0, (state.inventory[id] || 0) - qty);
      if (state.inventory[id] === 0) delete state.inventory[id];
    });
    updateHUD();
    saveProgress();
  }

  function collectItem(itemMesh) {
    if (itemMesh.userData.collected) return;
    const itemId = itemMesh.userData.itemId;
    const def = window.NanheData.ITEMS[itemId];
    itemMesh.userData.collected = true;
    itemMesh.visible = false;
    state.collected.push(world.collectibles.indexOf(itemMesh));
    addItemToInventory(itemId, 1);
    window.NanheAudio.playPickup();
    hear({en:def.en, zh:def.zh},state.difficulty==='low'?'slow':'normal');
    showToast(`🎒 拾取：${def.icon} ${def.zh} (${def.en})`);
    updateQuestTracker();
  }

  // ---------- Quest Progression & Completion ----------
  function getNextQuestId() {
    return window.NanheData.QUEST_ORDER.find(id => !state.completedQuests.includes(id)) || null;
  }

  function completeQuest(questId,reply=null) {
    const q = window.NanheData.QUESTS[questId];
    if (!state.completedQuests.includes(questId)) {
      state.completedQuests.push(questId);
      if (q.grantItemOnComplete) {
        addItemToInventory(q.grantItemOnComplete, 1);
      }
      if (questId === 'gate') {
        // Leo joins as companion!
        world.leoCompanion.visible = true;
        world.leoCompanion.position.copy(world.player.position).add(new THREE.Vector3(2, 0, -1));
        const gateNpc = world.npcs.find(n => n.userData.questId === 'gate');
        if (gateNpc) gateNpc.visible = false;
      }
    }

    window.NanheAudio.playSuccess();
    showToast(`🎉 任務完成：${q.titleZh}！${q.rewardMsg}`);

    // Update NPC marker to green check
    const npc = world.npcs.find(n => n.userData.questId === questId);
    if (npc && npc.userData.marker) {
      npc.remove(npc.userData.marker);
      const doneSprite = world.makeSignSprite('✅ 完成', '#dcfce7', '#166534', '#22c55e', 2.4, 0.9);
      doneSprite.position.y = 4.35;
      npc.add(doneSprite);
      npc.userData.marker = doneSprite;
    }

    updateHUD();
    updateQuestTracker();
    saveProgress();

    const finished=()=>hear(stations[questId].finish,state.difficulty==='low'?'slow':'normal');
    if(reply)hear(reply).then(ok=>{if(ok) finished();});else finished();
    if(state.completedQuests.length===window.NanheData.QUEST_ORDER.length){
      $('btn-finish').classList.remove('hidden');
    }
  }

  const {stations, nav, travel, extra, clean} = window.NanheLines;
  let dialogueRevision = 0;
  let playingArrival;
  let lastHeard;
  const heardZones = new Set();

  function hear(line, rate='normal') {
    lastHeard=line;
    $('caption-en').textContent=line.en;
    $('caption-zh').textContent=line.zh;
    $('field-captions').classList.remove('hidden');
    return window.NanheAudio.speak(line.en,rate);
  }

  function openNpcDialogue(questId) {
    const q = window.NanheData.QUESTS[questId];
    const tier = q?.tiers[state.difficulty];
    const station = stations[questId];
    clearHeldControls();
    state.modalOpen = true;
    $('dialogue-modal').classList.remove('hidden');
    $('dlg-avatar').textContent = q?.npcAvatar || '👨‍🏫';
    $('dlg-name').textContent = q?.npcName || '陳主任 Director Chen';
    $('dlg-role').textContent = q?.npcRole || '校園導覽';
    const enEl = $('dlg-en'), zhEl = $('dlg-zh'), choices = $('dlg-options');
    const speakers = {leo:'Leo',staff:q?.npcName || '陳主任 Director Chen',guide:'小導遊 · Your guide'};
    const display = (value, englishOnly=false) => {
      enEl.textContent=value.en;
      zhEl.textContent=value.zh;
      $('scene-speaker').textContent=speakers[value.voice];
      $('dlg-text').classList.toggle('hidden',englishOnly);
      $('btn-show-hint').textContent=englishOnly?'顯示中英字幕':'隱藏字幕，練習聽力';
      $('btn-show-hint').setAttribute('aria-expanded',String(!englishOnly));
    };
    let currentLines=[], hideFirst=false, index=0;
    function page(lines, listenFirst=false, autoplay=true) {
      ++dialogueRevision;
      window.NanheAudio.stop();
      currentLines=lines;
      hideFirst=listenFirst;
      index=0;
      display(lines[0],hideFirst);
      $('line-count').textContent=lines.length>1?'1 / '+lines.length:'';
      $('btn-next-line').classList.toggle('hidden',lines.length<2);
      if(autoplay) play(state.difficulty==='low'?'slow':'normal');
    }
    async function play(rate,all=true) {
      const own=++dialogueRevision;
      for(let i=index;i<currentLines.length;i++){
        index=i;
        display(currentLines[i], $('dlg-text').classList.contains('hidden'));
        $('line-count').textContent=currentLines.length>1?(i+1)+' / '+currentLines.length:'';
        const success=await window.NanheAudio.speak(currentLines[i].en,rate);
        if(own!==dialogueRevision) return;
        if(!success){
          display(currentLines[i],false);
          return;
        }
        if(!all)break;
      }
    }
    $('btn-dlg-speak').onclick=()=>{index=0;play('normal');};
    $('btn-dlg-slow').onclick=()=>{index=0;play('slow');};
    $('btn-dlg-stop').onclick=()=>{++dialogueRevision;window.NanheAudio.stop();$('dlg-audio-status').textContent='已停止';};
    $('btn-next-line').onclick=()=>{index=(index+1)%currentLines.length;play(state.difficulty==='low'?'slow':'normal',false);};
    $('btn-show-hint').onclick=()=>display(currentLines[index],!$('dlg-text').classList.contains('hidden'));
    choices.replaceChildren();
    const message = document.createElement('p');
    message.className='dialogue-feedback';
    message.setAttribute('role','status');
    choices.append(message);
    function button(label, action, primary=false) {
      const btn=document.createElement('button');
      btn.className='dlg-opt-btn'+(primary?' primary-opt':'');
      btn.textContent=label;
      btn.onclick=action;
      choices.append(btn);
    }
    function line(en,zh,voice='staff'){return {en,zh,voice};}
    function wrong(){
      window.NanheAudio.playWrong();
      message.textContent='再聽一次，換一個答案試試看。 Listen again and try another answer.';
    }
    function finish(reply=null) {
      closeAllModals();
      completeQuest(questId,reply);
    }
    if(!q || state.completedQuests.includes(questId)){
      page([q ? station.finish : extra.office]);
      button('繼續探索　Continue',closeAllModals,true);
      return;
    }
    if((questId==='activity_center' && getNextQuestId()!==questId) ||
      (questId==='library' && !state.completedQuests.includes('corridor'))) {
      message.textContent=questId==='library'?'請先到中廊接藍主任的聽力導航。':'先完成其他九項任務，再回來向葉校長發表。';
      page(station.intro,false,false);
      button('返回校園　Back to campus',closeAllModals,true);
      return;
    }
    if(questId==='corridor' && state.activeListeningMission){
      page([nav[state.difficulty]],state.difficulty!=='low');
      button('繼續聽力導航　Continue walking',closeAllModals,true);
      return;
    }
    const taskLine = questId==='corridor' ? nav[state.difficulty] : line(tier.enPlain,tier.zh,questId==='gate'?'leo':'staff');
    function task(){
      choices.replaceChildren(message);
      message.textContent='';
      if(q.type==='dialogue' || q.type==='presentation') {
        page([taskLine],state.difficulty!=='low');
        for(const opt of tier.options)button([opt.text,opt.zh].filter(Boolean).join(' · '),
          ()=>opt.correct?finish(line(clean(opt.text),opt.zh || (q.id==='gate'?'你好，Leo！歡迎來到南和國小。':'這是我的學校。歡迎來參觀南和國小！'),'guide')):wrong());
      } else if(q.type==='listening_nav') {
        page([taskLine],state.difficulty!=='low');
        button('出發，走到目的地　Start walking',()=>{
          state.activeListeningMission={questId,targetPos: {x:-6.9,z:13.6}, audioText: taskLine.en, zhHint:taskLine.zh};
          closeAllModals();
          showListeningBanner();
          hear(taskLine,state.difficulty==='low'?'slow':'normal');
          updateQuestTracker();
        },true);
      } else if(q.type==='item_quest') {
        page([taskLine],state.difficulty!=='low' && !state.acceptedQuests.includes(questId));
        const req=tier.requiredItems;
        if (state.acceptedQuests.includes(questId)) {
          message.textContent=Object.entries(req).map(([id,n])=>{
            const item=window.NanheData.ITEMS[id];
            return item.icon+' '+item.en+' '+(state.inventory[id]||0)+'/'+n;
          }).join('　');
        }
        if(hasRequiredItems(req)){
          button('交付物品　Deliver items',()=>{consumeRequiredItems(req);finish();},true);
        } else {
          button('開始找物品　Find the items',()=>{
            if(!state.acceptedQuests.includes(questId))state.acceptedQuests.push(questId);
            saveProgress();
            closeAllModals();
            updateQuestTracker();
            hear(taskLine,state.difficulty==='low'?'slow':'normal');
          },true);
        }
      } else if(q.type==='anatomy_quiz'){
        let question=0;
        function quiz(){
          choices.replaceChildren(message);
          const item=tier.questions[question];
          message.textContent='第 '+(question+1)+' / '+tier.questions.length+' 題';
          page([line(item.en,item.zh)],state.difficulty!=='low');
          const opts=item.options.slice();
          opts.push(...opts.splice(0,(question+1)%opts.length));
          for(const opt of opts)button(opt.text,()=>{
            if(!opt.correct){wrong();return;}
            window.NanheAudio.playPickup();
            question+=1;
            if(question>=tier.questions.length) finish();else quiz();
          });
        }
        page([taskLine]);
        button('開始辨認　Start the quiz',quiz,true);
      } else if(q.type==='action_mission') {
        page([taskLine]);
        button('開始動作挑戰　Start action challenge',()=>{
          state.activeActionMission={questId,steps:tier.steps.slice(),currentIdx:0,runTimer:0};
          closeAllModals();
          showActionMissionBanner();
          updateQuestTracker();
        },true);
      }
    }
    if(state.acceptedQuests.includes(questId) && q.type==='item_quest'){
      task();
    }else{
      page(station.intro);
      button('前往任務　Start mission',task,true);
    }
  }


  // ---------- Listening Navigation Mission ----------
  function showListeningBanner() {
    const m = state.activeListeningMission;
    if (!m) {
      $('mission-banner').classList.add('hidden');
      $('tracker-audio-bar').classList.add('hidden');
      return;
    }
    $('mission-banner').classList.remove('hidden');
    $('tracker-audio-bar').classList.remove('hidden');
    $('mission-banner-en').textContent =
      state.difficulty === 'high' ? '🔊 Listen & Walk to the Target!' : `🔊 "${m.audioText}"`;
    $('mission-banner-zh').textContent =
      state.difficulty==='low'?m.zhHint:'依英文語音指令步行。可按「顯示中英字幕」查看提示。';
    $('mission-banner-progress').textContent = '💡 可點左側「重聽英語指令」再次播放';
  }

  // ---------- Playground Action Mission ----------
  const ACTION_PROMPTS = {
    jump: { en: 'Jump!', zh: '跳起來！(按 Space 鍵或點擊下方跳躍按鈕)' },
    run: { en: 'Run!', zh: '在操場跑步！(按住 Shift + WASD 移動 1.5 秒)' },
    catch: { en: 'Catch the ball!', zh: '接住橘色籃球！(靠近操場上的籃球按 E 或直接點擊)' }
  };

  function showActionMissionBanner() {
    const m = state.activeActionMission;
    if (!m) {
      $('mission-banner').classList.add('hidden');
      $('tracker-audio-bar').classList.add('hidden');
      return;
    }
    const step = m.steps[m.currentIdx];
    const p = ACTION_PROMPTS[step];
    $('mission-banner').classList.remove('hidden');
    $('tracker-audio-bar').classList.remove('hidden');
    $('mission-banner-en').textContent = `⚽ Command: ${p.en}`;
    $('mission-banner-zh').textContent = state.difficulty === 'high' ? 'Perform the action on the playground!' : p.zh;
    $('mission-banner-progress').textContent = `進度 Step ${m.currentIdx + 1} / ${m.steps.length}`;
    hear(extra[step],state.difficulty==='low'?'slow':'normal');
  }

  function advanceActionMissionStep(msg) {
    const m = state.activeActionMission;
    if (!m) return;
    window.NanheAudio.playPickup();
    showToast(msg);
    m.currentIdx++;
    m.runTimer = 0;
    if (m.currentIdx >= m.steps.length) {
      const qid = m.questId;
      state.activeActionMission = null;
      $('mission-banner').classList.add('hidden');
      $('tracker-audio-bar').classList.add('hidden');
      completeQuest(qid);
    } else {
      showActionMissionBanner();
    }
  }

  // ---------- Modals ----------
  function closeAllModals() {
    ++dialogueRevision;
    clearHeldControls();
    ['dialogue-modal', 'inventory-modal', 'passport-modal', 'map-modal', 'settings-modal', 'certificate-modal'].forEach(id => {
      $(id).classList.add('hidden');
    });
    state.modalOpen = false;
  }

  function openInventoryModal() {
    closeAllModals();
    state.modalOpen = true;
    $('inventory-modal').classList.remove('hidden');
    const grid = $('inventory-grid');
    grid.innerHTML = '';

    const entries = Object.entries(state.inventory);
    if (!entries.length) {
      grid.innerHTML = '<div style="grid-column:1/-1;text-align:center;color:#64748b;padding:24px;">背包目前是空的！去圖書室、蝴蝶生態園、和童農場或教室找找物品吧！</div>';
      return;
    }
    entries.forEach(([id, qty]) => {
      const def = window.NanheData.ITEMS[id];
      if (!def) return;
      const card = document.createElement('div');
      card.className = 'inv-item';
      card.innerHTML = `
        <span class="inv-qty">x${qty}</span>
        <div class="inv-icon">${def.icon}</div>
        <div class="inv-name">${def.zh}</div>
        <div class="inv-en">${def.en}</div>
      `;
      card.onclick = () => window.NanheAudio.speak(def.en, state.difficulty);
      grid.appendChild(card);
    });
  }

  function getUnlockedBadges() {
    return window.NanheData.BADGES.filter(b =>
      b.reqQuests.every(qid => state.completedQuests.includes(qid))
    );
  }

  function openPassportModal() {
    closeAllModals();
    state.modalOpen = true;
    $('passport-modal').classList.remove('hidden');

    $('passport-player-name').textContent = state.playerName;
    $('passport-diff-label').textContent = window.NanheData.DIFFICULTY_LABELS[state.difficulty];
    $('passport-quest-count').textContent = `${state.completedQuests.length} / ${window.NanheData.QUEST_ORDER.length}`;

    const badgesGrid = $('badges-grid');
    badgesGrid.innerHTML = '';
    const unlockedIds = getUnlockedBadges().map(b => b.id);
    window.NanheData.BADGES.forEach(b => {
      const unlocked = unlockedIds.includes(b.id);
      const card = document.createElement('div');
      card.className = 'badge-card' + (unlocked ? ' unlocked' : '');
      card.innerHTML = `
        <div class="badge-icon">${unlocked ? b.icon : '🔒'}</div>
        <div class="badge-title">${b.zh}</div>
        <div class="badge-en">${b.en}</div>
      `;
      badgesGrid.appendChild(card);
    });

    const qGrid = $('quest-list-grid');
    qGrid.innerHTML = '';
    window.NanheData.QUEST_ORDER.forEach((qid, idx) => {
      const q = window.NanheData.QUESTS[qid];
      const done = state.completedQuests.includes(qid);
      const row = document.createElement('div');
      row.className = 'quest-row' + (done ? ' done' : '');
      row.innerHTML = `
        <div class="q-status">${done ? '✅' : '⬜'}</div>
        <div>
          <div class="q-title">${idx + 1}. ${q.titleZh}</div>
          <div class="q-en">${window.NanheData.ZONES[qid].learning}</div>
        </div>
      `;
      qGrid.appendChild(row);
    });

    const certBtn = $('btn-view-certificate');
    if (state.completedQuests.includes('activity_center') || state.completedQuests.length >= 10) {
      certBtn.classList.remove('hidden');
    } else {
      certBtn.classList.add('hidden');
    }
  }

  function openMapModal() {
    closeAllModals();
    state.modalOpen = true;
    $('map-modal').classList.remove('hidden');

    drawMap($('large-map'));
    const grid = $('campus-map-grid');
    grid.innerHTML = '';
    window.NanheData.QUEST_ORDER.forEach(qid => {
      const z = window.NanheData.ZONES[qid];
      const done = state.completedQuests.includes(qid);
      const card = document.createElement('div');
      card.className = 'map-loc-card' + (done ? ' done' : '');
      card.innerHTML = `
        <div class="map-loc-top">
          <span>${z.icon} ${z.zh} · ${z.floor}F</span>
          <span>${done ? '✅' : '📍'}</span>
        </div>
        <div class="map-loc-en">${z.en}</div>
        <div class="map-loc-phrase">📖 ${z.learning}</div>
      `;
      const tpBtn = document.createElement('button');
      tpBtn.className = 'btn-secondary';
      tpBtn.style.padding = '6px 10px';
      tpBtn.style.fontSize = '0.82rem';
      tpBtn.textContent = '🚶 前往此地點 Go Here';
      tpBtn.onclick = () => {
        if (state.activeListeningMission || state.activeActionMission) {
          showToast('聽力任務進行中，請在場景內走路完成。', true);
          return;
        }
        snapTo(z.spawnPos.x,z.spawnPos.z,z.floor,z.id==='farm'?Math.PI:0);
        closeAllModals();
        heardZones.add(z.id);
        hear(travel[z.id],state.difficulty==='low'?'slow':'normal');
        showToast(`已抵達：${z.icon} ${z.zh} (${z.en})`);
      };
      card.appendChild(tpBtn);
      grid.appendChild(card);
    });
  }

  function openSettingsModal() {
    closeAllModals();
    state.modalOpen = true;
    $('settings-modal').classList.remove('hidden');
    $('setting-diff-select').value = state.difficulty;
    $('setting-name-input').value = state.playerName;
  }

  function openCertificateModal() {
    closeAllModals();
    state.modalOpen = true;
    $('certificate-modal').classList.remove('hidden');
    $('cert-player-name').textContent = state.playerName;
    $('cert-diff').textContent = window.NanheData.DIFFICULTY_LABELS[state.difficulty];
    $('cert-date').textContent = new Date().toLocaleDateString('zh-TW');
    const row = $('cert-badges-row');
    row.innerHTML = '';
    window.NanheData.BADGES.forEach(b => {
      const span = document.createElement('span');
      span.title = b.zh;
      span.textContent = b.icon;
      row.appendChild(span);
    });
    window.NanheAudio.playSuccess();
    window.NanheAudio.speak('Well done! You’re now a Nanhe English tour guide.', state.difficulty);
  }

  // ---------- HUD & Quest Tracker ----------
  function updateHUD() {
    const totalItems = Object.values(state.inventory).reduce((a, b) => a + b, 0);
    $('inv-badge-count').textContent = totalItems;
    const unlocked = getUnlockedBadges().length;
    $('badge-count').textContent = `${unlocked}/${window.NanheData.BADGES.length}`;
    $('quest-progress-count').textContent = `${state.completedQuests.length} / ${window.NanheData.QUEST_ORDER.length}`;
  }

  function updateQuestTracker() {
    if (state.activeListeningMission) {
      $('tracker-title').textContent = '🧭 聽力導航進行中';
      $('tracker-objective').textContent = '仔細聽英語方向指令，親自走到目標地點！';
      world.beaconGroup.visible = state.difficulty === 'low';
      world.beaconGroup.position.set(
        state.activeListeningMission.targetPos.x,
        4.15,
        state.activeListeningMission.targetPos.z
      );
      return;
    }

    if (state.activeActionMission) {
      $('tracker-title').textContent = '⚽ 下操場動作挑戰';
      $('tracker-objective').textContent = '依照上方英語指令做出動作：Jump / Run / Catch the ball';
      world.beaconGroup.visible = false;
      return;
    }

    const nextId = getNextQuestId();
    if (!nextId) {
      $('tracker-title').textContent = '🏆 全部 10 項任務完成！';
      $('tracker-objective').textContent = '可隨時打開「英語成就護照」查看徽章與證書，或自由探索南和校園！';
      world.beaconGroup.visible = false;
      return;
    }

    const q = window.NanheData.QUESTS[nextId];
    const z = window.NanheData.ZONES[nextId];
    $('tracker-title').textContent = q.titleZh;
    $('tracker-objective').textContent = q.objectiveZh;

    // Show golden beacon for low/mid grade (subtle/off in high grade)
    world.beaconGroup.visible = state.difficulty !== 'high';
    world.beaconGroup.position.set(z.pos.x, z.floor===2?4.15:0, z.pos.z);
  }

  // ---------- Minimap (Matching 南和國小校園平面圖V2.png) ----------
  function drawMap(canvas) {
    window.NanheMap.draw(canvas,{
      player:world.player.position,heading:cameraYaw,floor:state.floor,next:getNextQuestId(),
      done:state.completedQuests,showTarget:!(state.activeListeningMission && state.difficulty!=='low')
    });
  }

  function collidesAt(nx,nz) {
    return !world.walkable(nx,nz,state.floor,world.player.position);
  }

  function animateCharacterLimbs(char, isMoving, speedMult, dt) {
    const p=char.userData.parts;
    if(!p)return;
    const elapsed=clock.elapsedTime;
    p.phase+=dt*(isMoving ? 8*speedMult : 3);
    const swing=isMoving?Math.sin(p.phase)*.56:0;
    const blend=1-Math.exp(-12*dt);
    p.leftLeg.rotation.x=THREE.MathUtils.lerp(p.leftLeg.rotation.x,swing,blend);
    p.rightLeg.rotation.x=THREE.MathUtils.lerp(p.rightLeg.rotation.x,-swing,blend);
    p.leftArm.rotation.x=THREE.MathUtils.lerp(p.leftArm.rotation.x,-swing*.72,blend);
    p.rightArm.rotation.x=THREE.MathUtils.lerp(p.rightArm.rotation.x,swing*.72,blend);
    p.body.position.y=isMoving?Math.abs(Math.sin(p.phase))*.089:Math.sin(elapsed*2+char.position.x)*.025;
    p.head.rotation.z=Math.sin(elapsed*1.7+char.position.x)*.042;
    p.eyes.scale.y=(elapsed+char.position.x*.23+17)%4.5<.115 ? .10 : 1;
  }

  function update(dt) {
    const elapsed = clock.elapsedTime;
    world.campus.animate(elapsed,camera);
    for(const npc of world.npcs) if(npc.visible) animateCharacterLimbs(npc,false,1,dt);

    // Animate butterflies
    world.butterflies.forEach(b => {
      const flap = Math.sin(elapsed * 14 + b.mesh.userData.phase) * 0.7;
      b.mesh.userData.leftWing.rotation.y = flap;
      b.mesh.userData.rightWing.rotation.y = -flap;
      if (!b.giant) {
        const t = elapsed * b.speed + b.mesh.userData.phase;
        b.mesh.position.x = b.basePos.x + Math.cos(t) * b.radius;
        b.mesh.position.z = b.basePos.z + Math.sin(t * 1.2) * b.radius;
        b.mesh.position.y = b.basePos.y + Math.sin(t * 2.5) * 0.35;
        b.mesh.rotation.y = -t;
      }
    });

    // Animate clouds
    world.clouds.forEach(c => {
      c.position.x += dt * 0.5;
      if (c.position.x > 95) c.position.x = -95;
    });

    // Animate collectibles bobbing
    world.collectibles.forEach(item => {
      if (!item.visible) return;
      item.position.y = item.userData.baseY + Math.sin(elapsed * 3 + item.userData.phase) * 0.12;
      item.rotation.y += dt * 0.9;
    });

    // Animate bouncing basketball on Lower Playground
    world.basketball.position.y = 0.55 + Math.abs(Math.sin(elapsed * 3.8)) * 1.5;
    world.basketball.rotation.x += dt * 2.2;

    // Beacon pulse
    if (world.beaconGroup.visible) {
      world.beaconGroup.rotation.y += dt * 1.2;
    }

    if (!state.started) {
      // Gentle cinematic title-screen orbit over Nanhe campus
      const a = elapsed * .033 + .17;
      camera.position.set(Math.sin(a) * 39, 32, 18 + Math.cos(a) * 46);
      camera.lookAt(0, 5, 6);
      return;
    }

    // Player movement
    let moveX = 0;
    let moveZ = 0;
    if (!state.modalOpen) {
      moveX = touchMove.x;
      moveZ = touchMove.z;
      if (keys['KeyW'] || keys['ArrowUp']) moveZ -= 1;
      if (keys['KeyS'] || keys['ArrowDown']) moveZ += 1;
      if (keys['KeyA'] || keys['ArrowLeft']) moveX -= 1;
      if (keys['KeyD'] || keys['ArrowRight']) moveX += 1;
    }

    const isMoving = moveX !== 0 || moveZ !== 0;
    const isRunning = !state.modalOpen && (runId !== null || !!(keys['ShiftLeft'] || keys['ShiftRight']));
    const speed = isRunning ? 15.5 : 9.8;

    const before=world.player.position.clone();
    if (isMoving) {
      const len = Math.max(1, Math.hypot(moveX, moveZ));
      moveX /= len;
      moveZ /= len;

      // Rotate movement by cameraYaw
      const sinY = Math.sin(cameraYaw);
      const cosY = Math.cos(cameraYaw);
      const worldDX = moveX * cosY + moveZ * sinY;
      const worldDZ = -moveX * sinY + moveZ * cosY;

      const nx = world.player.position.x + worldDX * speed * dt;
      const nz = world.player.position.z + worldDZ * speed * dt;

      if (!collidesAt(nx, world.player.position.z)) world.player.position.x = nx;
      if (!collidesAt(world.player.position.x, nz)) world.player.position.z = nz;

      const targetRot = Math.atan2(worldDX, worldDZ);
      world.player.rotation.y += Math.atan2(Math.sin(targetRot-world.player.rotation.y),Math.cos(targetRot-world.player.rotation.y))*(1-Math.exp(-16*dt));

      stepCooldown -= dt;
      if (isGrounded && stepCooldown <= 0) {
        window.NanheAudio.playStep();
        stepCooldown = isRunning ? 0.24 : 0.36;
      }

      // Check Playground Action Mission: Run!
      if (state.activeActionMission && isRunning && onCourt() && before.distanceTo(world.player.position)>dt) {
        const step = state.activeActionMission.steps[state.activeActionMission.currentIdx];
        if (step === 'run') {
          state.activeActionMission.runTimer += dt;
          if (state.activeActionMission.runTimer >= 1.2) {
            advanceActionMissionStep('超棒！完成跑步 Run！');
          }
        }
      }
    }

    // Gravity, jumps and the two terrain levels.
    const player=world.player.position;
    const floorY=state.floor===2?4.15:world.ground(player.x,player.z);
    if(isGrounded) player.y=floorY;
    if (!isGrounded) {
      playerVelY -= 24 * dt;
      world.player.position.y += playerVelY * dt;
      if (world.player.position.y <= floorY) {
        world.player.position.y = floorY;
        playerVelY = 0;
        isGrounded = true;
      }
    }

    animateCharacterLimbs(world.player, before.distanceTo(player)>dt && isGrounded, isRunning ? 1.5 : 1, dt);

    // Companion Leo follows player smoothly!
    if (world.leoCompanion.visible) {
      const toPlayer = new THREE.Vector3().subVectors(world.player.position, world.leoCompanion.position);
      toPlayer.y = 0;
      const dist = toPlayer.length();
      world.leoCompanion.position.y=state.floor===2?4.15:world.ground(world.leoCompanion.position.x,world.leoCompanion.position.z);
      if (dist > 2.6) {
        toPlayer.normalize();
        const leoSpeed = Math.min(13, (dist - 1.5) * 4.2);
        const leo=world.leoCompanion.position;
        const nx=leo.x+toPlayer.x*leoSpeed*dt, nz=leo.z+toPlayer.z*leoSpeed*dt;
        if(world.walkable(nx,leo.z,state.floor,leo))leo.x=nx;
        if(world.walkable(leo.x,nz,state.floor,leo))leo.z=nz;
        if(dist>13)leo.copy(player);
        world.leoCompanion.rotation.y = Math.atan2(toPlayer.x, toPlayer.z);
        animateCharacterLimbs(world.leoCompanion, true, 1.0, dt);
      } else {
        animateCharacterLimbs(world.leoCompanion, false, 1.0, dt);
      }
    }

    // Check Listening Navigation Mission arrival!
    if (state.activeListeningMission) {
      const tp = state.activeListeningMission.targetPos;
      const dist = Math.hypot(world.player.position.x - tp.x, world.player.position.z - tp.z);
      if (state.floor===2 && dist < 2.25) {
        const qid = state.activeListeningMission.questId;
        state.activeListeningMission = null;
        $('mission-banner').classList.add('hidden');
        $('tracker-audio-bar').classList.add('hidden');
        completeQuest(qid);
      }
    }

    // Detect Current Zone
    let closestZone = window.NanheData.ZONES.gate;
    let minZoneDist = Infinity;
    Object.values(window.NanheData.ZONES).forEach(z => {
      if(z.floor!==state.floor)return;
      const d = Math.hypot(world.player.position.x - z.pos.x, world.player.position.z - z.pos.z);
      if (d < minZoneDist) {
        minZoneDist = d;
        closestZone = z;
      }
    });
    if (minZoneDist < 22 && state.currentZoneId !== closestZone.id) {
      state.currentZoneId = closestZone.id;
      $('zone-icon').textContent = closestZone.icon;
      $('zone-name-zh').textContent = closestZone.zh;
      $('zone-name-en').textContent = closestZone.en;
    }
    if(minZoneDist<6 && !state.modalOpen && !state.activeListeningMission && !state.activeActionMission &&
      !heardZones.has(closestZone.id) && performance.now()>(playingArrival||0)){
      heardZones.add(closestZone.id);
      playingArrival=performance.now()+5900;
      hear(travel[closestZone.id],state.difficulty==='low'?'slow':'normal');
    }

    // Find nearest interactable (NPC, Collectible, or Basketball)
    nearestInteractable = null;
    let bestDist = 3.5;

    if (state.activeActionMission && state.activeActionMission.steps[state.activeActionMission.currentIdx] === 'catch') {
      const bd = world.player.position.distanceTo(world.basketball.position);
      if (bd < 3.5) {
        nearestInteractable = { type: 'ball', obj: world.basketball, label: '接住籃球 Catch the ball!' };
        bestDist = bd;
      }
    }

    world.collectibles.forEach(item => {
      if (!item.visible || item.userData.collected || item.userData.floor!==state.floor) return;
      const d = Math.hypot(world.player.position.x - item.position.x, world.player.position.z - item.position.z);
      if (d < bestDist) {
        bestDist = d;
        const def = window.NanheData.ITEMS[item.userData.itemId];
        nearestInteractable = { type: 'item', obj: item, label: `拾取 ${def.icon} ${def.zh} (${def.en})` };
      }
    });

    world.npcs.forEach(npc => {
      if (!npc.visible || npc.userData.floor!==state.floor) return;
      const d = Math.hypot(world.player.position.x - npc.position.x, world.player.position.z - npc.position.z);
      if (d < bestDist) {
        bestDist = d;
        const q = window.NanheData.QUESTS[npc.userData.questId];
        nearestInteractable = { type: 'npc', obj: npc, label: `與 ${q?.npcName || npc.userData.surnameLabel} 交談` };
      }
    });

    const stairDistance=Math.hypot(player.x,player.z-(state.floor===1?7.8:13.35));
    if(stairDistance<2.55 && stairDistance<bestDist){
      nearestInteractable={type:'stairs',label:state.floor===1?'上二樓　Go upstairs':'下一樓　Go downstairs'};
    }
    const promptEl = $('interaction-prompt');
    if (nearestInteractable && !state.modalOpen) {
      promptEl.classList.remove('hidden');
      $('interaction-text').textContent = nearestInteractable.label;
    } else {
      promptEl.classList.add('hidden');
    }

    // Update Third-Person Camera smoothly
    const target=new THREE.Vector3(player.x,player.y+1.97,player.z);
    const offset=new THREE.Vector3(Math.sin(cameraYaw)*Math.cos(cameraPitch),Math.sin(cameraPitch),Math.cos(cameraYaw)*Math.cos(cameraPitch));
    let distance=cameraDist;
    for(let step=1;step<=cameraDist;step+=.55){
      const x=target.x+offset.x*step,z=target.z+offset.z*step,y=target.y+offset.y*step;
      if(world.colliders.some(c=>x>c.minX&&x<c.maxX&&z>c.minZ&&z<c.maxZ) &&
        world.campus.altitude(x,z,1)>y+.3){
        distance=Math.max(2,step-.55);
        break;
      }
    }
    const goal=target.clone().addScaledVector(offset,distance);
    camera.position.lerp(goal,1-Math.exp(-14*dt));
    camera.lookAt(target);
    if(elapsed-lastMapDraw>.085){drawMap($('minimap-canvas'));lastMapDraw=elapsed;}
  }

  let lastMapDraw=0;
  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    update(dt);
    renderer.render(scene, camera);
  }

  // ---------- UI Wireup ----------
  function initUI() {
    // Difficulty selector cards
    document.querySelectorAll('.diff-card').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.diff-card').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.difficulty = btn.dataset.diff;
        window.NanheAudio.playClick();
      });
    });

    // Check existing save
    const saved = loadProgress();
    if (saved && saved.completedQuests && saved.completedQuests.length > 0) {
      $('btn-continue-game').classList.remove('hidden');
      $('btn-continue-game').addEventListener('click', () => {
        Object.assign(state, {
          playerName: saved.playerName || '南和小導遊',
          avatarStyle: saved.avatarStyle === 'girl' ? 'girl' : 'boy',
          difficulty: saved.difficulty || 'low',
          completedQuests: saved.completedQuests || [],
          acceptedQuests: saved.acceptedQuests || [],
          inventory: saved.inventory || {},
          collected: Array.isArray(saved.collected)?saved.collected:[]
        });
        startGame(true);
      });
    }

    $('btn-start-game').addEventListener('click', () => {
      const nameVal = $('player-name-input').value.trim();
      state.playerName = nameVal || '南和小導遊';
      state.avatarStyle = document.querySelector('input[name="avatar-style"]:checked')?.value === 'girl' ? 'girl' : 'boy';
      state.completedQuests = [];
      state.acceptedQuests = [];
      state.inventory = {};
      saveProgress();
      startGame(false);
    });

    document.addEventListener('nanhe-audio',e=>{
      $('dlg-audio-status').textContent=e.detail.message;
      $('field-audio-status').textContent=e.detail.problem?e.detail.message:'';
      if(e.detail.problem && lastHeard) $('caption-content').classList.remove('hidden');
    });
    $('btn-caption-close').onclick=()=>$('field-captions').classList.add('hidden');
    $('btn-caption-normal').onclick=()=>lastHeard&&hear(lastHeard);
    $('btn-caption-slow').onclick=()=>lastHeard&&hear(lastHeard,'slow');
    $('btn-caption-text').onclick=()=>$('caption-content').classList.toggle('hidden');
    $('btn-camera-center').onclick=()=>{cameraYaw=0;cameraPitch=.46;cameraDist=11.8;};
    $('btn-finish').onclick=openCertificateModal;
    $('sound-volume').value=Math.round(window.NanheAudio.getVolume()*100);
    $('sound-volume').oninput=e=>window.NanheAudio.setVolume(e.target.value/100);
    $('quality-mode').onchange=e=>{
      const eco=e.target.value==='eco';
      renderer.setPixelRatio(eco?1:Math.min(window.devicePixelRatio,1.5));
      renderer.shadowMap.enabled=!eco;
      renderer.shadowMap.needsUpdate=true;
    };
    $('btn-toggle-sound').textContent=window.NanheAudio.isEnabled()?'🔊':'🔇';
    // HUD buttons
    $('btn-open-inventory').addEventListener('click', openInventoryModal);
    $('btn-open-passport').addEventListener('click', openPassportModal);
    $('btn-open-map').addEventListener('click', openMapModal);
    $('btn-open-settings').addEventListener('click', openSettingsModal);
    $('btn-view-certificate').addEventListener('click', openCertificateModal);
    $('btn-print-cert').addEventListener('click', () => window.print());

    $('btn-toggle-sound').addEventListener('click', () => {
      const next = !window.NanheAudio.isEnabled();
      window.NanheAudio.setEnabled(next);
      $('btn-toggle-sound').textContent = next ? '🔊' : '🔇';
    });

    $('btn-replay-mission-audio').addEventListener('click', () => {
      if (state.activeListeningMission) {
        window.NanheAudio.speak(state.activeListeningMission.audioText, state.difficulty);
      } else if (state.activeActionMission) {
        const step = state.activeActionMission.steps[state.activeActionMission.currentIdx];
        window.NanheAudio.speak(ACTION_PROMPTS[step].en, state.difficulty);
      }
    });

    $('btn-dlg-close').addEventListener('click', closeAllModals);
    document.querySelectorAll('[data-close]').forEach(btn => {
      btn.addEventListener('click', closeAllModals);
    });

    $('btn-save-settings').addEventListener('click', () => {
      state.difficulty = $('setting-diff-select').value;
      const n = $('setting-name-input').value.trim();
      if (n) state.playerName = n;
      saveProgress();
      updateQuestTracker();
      closeAllModals();
      showToast(`已切換至：${window.NanheData.DIFFICULTY_LABELS[state.difficulty]}`);
    });

    $('btn-reset-progress').addEventListener('click', () => {
      if (confirm('確定要清除所有進度並重新開始嗎？')) {
        clearProgress();
        location.reload();
      }
    });
  }

  function startGame(isContinue) {
    world = { ...world, player: window.NanheWorld.setPlayerAvatar(scene, world.player, state.avatarStyle) };
    state.started = true;
    snapTo(0,37.2,1);
    world.collectibles.forEach((item,i)=>{
      item.userData.collected=state.collected.includes(i);
      item.visible=!item.userData.collected;
    });
    if(state.completedQuests.length===window.NanheData.QUEST_ORDER.length)$('btn-finish').classList.remove('hidden');
    $('title-screen').classList.add('hidden');
    $('hud').classList.remove('hidden');

    if (isContinue && state.completedQuests.includes('gate')) {
      world.leoCompanion.visible = true;
      const gateNpc = world.npcs.find(n => n.userData.questId === 'gate');
      if (gateNpc) gateNpc.visible = false;
    }

    // Refresh completed markers if continuing
    state.completedQuests.forEach(qid => {
      const npc = world.npcs.find(n => n.userData.questId === qid);
      if (npc && npc.userData.marker) {
        npc.remove(npc.userData.marker);
        const doneSprite = world.makeSignSprite('✅ 完成', '#dcfce7', '#166534', '#22c55e', 2.4, 0.9);
        doneSprite.position.y = 4.35;
        npc.add(doneSprite);
        npc.userData.marker = doneSprite;
      }
    });

    updateHUD();
    updateQuestTracker();
    window.NanheAudio.playSuccess();
    heardZones.add('gate');
    hear(extra.welcome,state.difficulty==='low'?'slow':'normal');
  }

  // Boot
  window.addEventListener('DOMContentLoaded', () => {
    try { initThree(); } catch(error) {
      $('webgl-error').classList.remove('hidden');
      $('btn-start-game').disabled=true;
      console.error(error);
      return;
    }
    initControls();
    initUI();
    animate();
  });
})();

