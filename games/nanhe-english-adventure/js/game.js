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
  let walkCycle = 0;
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
        inventory: state.inventory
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
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, coarsePointer.matches ? 1.4 : 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    $('game-container').appendChild(renderer.domElement);

    world = window.NanheWorld.buildCampus(scene);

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

      if (state.modalOpen) return;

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

  function triggerJump() {
    if (!isGrounded || state.modalOpen) return;
    playerVelY = 9.2;
    isGrounded = false;
    window.NanheAudio.playJump();

    // Check Playground Action Mission: Jump!
    if (state.activeActionMission) {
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
    const activeItems = world.collectibles.filter(c => !c.userData.collected && c.visible);
    const hitItems = raycaster.intersectObjects(activeItems, true);
    if (hitItems.length > 0) {
      let obj = hitItems[0].object;
      while (obj && !obj.userData.isCollectible) obj = obj.parent;
      if (obj && obj.userData.isCollectible) {
        if (world.player.position.distanceTo(obj.position) < 10) {
          collectItem(obj);
        } else {
          showToast('請再走近一點才能拾取物品喔！', true);
        }
        return;
      }
    }

    // Check NPCs
    const hitNpcs = raycaster.intersectObjects(world.npcs, true);
    if (hitNpcs.length > 0) {
      let obj = hitNpcs[0].object;
      while (obj && !obj.userData.isNPC) obj = obj.parent;
      if (obj && obj.userData.isNPC) {
        if (world.player.position.distanceTo(obj.position) < 12) {
          interactWithNpc(obj);
        } else {
          showToast('請走近 NPC 再點擊交談喔！', true);
        }
      }
    }
  }

  function interactWithNpc(npc) {
    if (npc.userData.greeting) {
      showToast(npc.userData.greeting);
      return;
    }
    openNpcDialogue(npc.userData.questId);
  }

  function triggerInteract() {
    if (!nearestInteractable || state.modalOpen) return;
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
    addItemToInventory(itemId, 1);
    window.NanheAudio.playPickup();
    window.NanheAudio.speak(def.en, state.difficulty);
    showToast(`🎒 拾取：${def.icon} ${def.zh} (${def.en})`);
    updateQuestTracker();
  }

  // ---------- Quest Progression & Completion ----------
  function getNextQuestId() {
    return window.NanheData.QUEST_ORDER.find(id => !state.completedQuests.includes(id)) || null;
  }

  function completeQuest(questId) {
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

    // If Activity Center completed (or all 10 completed), offer Certificate!
    if (questId === 'activity_center' || state.completedQuests.length === window.NanheData.QUEST_ORDER.length) {
      setTimeout(() => openCertificateModal(), 900);
    }
  }

  // ---------- NPC Dialogue System ----------
  function openNpcDialogue(questId) {
    const q = window.NanheData.QUESTS[questId];
    const tier = q.tiers[state.difficulty];
    const isDone = state.completedQuests.includes(questId);

    clearHeldControls();
    state.modalOpen = true;
    $('dialogue-modal').classList.remove('hidden');
    $('dlg-avatar').textContent = q.npcAvatar;
    $('dlg-name').textContent = q.npcName;
    $('dlg-role').textContent = q.npcRole;

    const enEl = $('dlg-en');
    const zhEl = $('dlg-zh');
    const visEl = $('dlg-visual-hint');
    const hintBtn = $('btn-show-hint');
    const speakBox = $('speaking-practice-box');
    const optsEl = $('dlg-options');

    optsEl.innerHTML = '';
    visEl.classList.add('hidden');
    hintBtn.classList.add('hidden');
    speakBox.classList.add('hidden');

    // Replay TTS button
    let currentSpeakText = tier.enPlain || q.titleEn;
    $('btn-dlg-speak').onclick = () => window.NanheAudio.speak(currentSpeakText, state.difficulty);

    // Helper for difficulty-based Chinese display
    function applyTierHint(zhText, visualText) {
      if (state.difficulty === 'low') {
        zhEl.textContent = zhText || '';
        zhEl.classList.remove('hidden');
        if (visualText) {
          visEl.textContent = visualText;
          visEl.classList.remove('hidden');
        }
      } else if (state.difficulty === 'mid') {
        zhEl.textContent = zhText || '';
        zhEl.classList.add('hidden');
        if (zhText) {
          hintBtn.classList.remove('hidden');
          hintBtn.onclick = () => {
            zhEl.classList.toggle('hidden');
          };
        }
      } else {
        // High grade: pure English, emergency hint toggle + optional speaking practice
        zhEl.textContent = zhText || '';
        zhEl.classList.add('hidden');
        if (zhText) {
          hintBtn.classList.remove('hidden');
          hintBtn.onclick = () => zhEl.classList.toggle('hidden');
        }
        if (q.speakPractice && !isDone) {
          speakBox.classList.remove('hidden');
          $('speaking-target-text').textContent = `"${q.speakPractice}"`;
          $('speaking-status').textContent = '點擊麥克風挑戰唸出句子，或直接點下方選項繼續';
          const micBtn = $('btn-start-mic');
          micBtn.classList.remove('listening');
          micBtn.onclick = () => {
            micBtn.classList.add('listening');
            window.NanheAudio.startListening(
              q.speakPractice,
              (transcript, passed) => {
                micBtn.classList.remove('listening');
                if (passed) {
                  window.NanheAudio.playSuccess();
                  $('speaking-status').textContent = `🌟 太棒了！辨識結果：「${transcript}」發音很清楚！`;
                } else {
                  $('speaking-status').textContent = `聽到：「${transcript}」— 可以再試一次，或直接點下方選項！`;
                }
              },
              (statusMsg) => {
                $('speaking-status').textContent = statusMsg;
              }
            );
          };
        }
      }
    }

    if (isDone) {
      enEl.innerHTML = `Great job! You already completed <strong>${q.titleEn}</strong>!`;
      currentSpeakText = `Great job! You already completed ${q.titleEn}!`;
      zhEl.textContent = `你已經完成「${q.titleZh}」任務囉！可以繼續探索其他南和校園地點！`;
      zhEl.classList.remove('hidden');
      window.NanheAudio.speak(currentSpeakText, state.difficulty);

      const closeBtn = document.createElement('button');
      closeBtn.className = 'dlg-opt-btn primary-opt';
      closeBtn.textContent = '繼續探索校園 Continue Exploring';
      closeBtn.onclick = closeAllModals;
      optsEl.appendChild(closeBtn);
      return;
    }

    // Quest type handlers
    if (q.type === 'dialogue' || q.type === 'presentation') {
      enEl.innerHTML = tier.en;
      currentSpeakText = tier.enPlain;
      applyTierHint(tier.zh, tier.visualHint);
      window.NanheAudio.speak(currentSpeakText, state.difficulty);

      tier.options.forEach(opt => {
        const btn = document.createElement('button');
        btn.className = 'dlg-opt-btn';
        btn.innerHTML = `<span>${opt.text}${state.difficulty === 'low' && opt.zh ? `<br><small style="color:#64748b">${opt.zh}</small>` : ''}</span><span>💬</span>`;
        btn.onclick = () => {
          if (opt.correct) {
            window.NanheAudio.speak(opt.text.replace(/[^\w\s!.,?']/g, ''), state.difficulty);
            closeAllModals();
            completeQuest(questId);
          } else {
            window.NanheAudio.playWrong();
            showToast('再想想看喔！聽聽看對方的英語說什麼 😊', true);
          }
        };
        optsEl.appendChild(btn);
      });
    } else if (q.type === 'listening_nav') {
      enEl.innerHTML = tier.en;
      currentSpeakText = tier.enPlain;
      applyTierHint(tier.zh, tier.visualHint);
      window.NanheAudio.speak(currentSpeakText, state.difficulty);

      const startBtn = document.createElement('button');
      startBtn.className = 'dlg-opt-btn primary-opt';
      startBtn.textContent = '🧭 開始聽力導航！親自走去目的地 Start Listening Mission';
      startBtn.onclick = () => {
        if (!state.acceptedQuests.includes(questId)) state.acceptedQuests.push(questId);
        state.activeListeningMission = {
          questId,
          targetPos: tier.targetPos,
          targetLabel: tier.targetLabel,
          audioText: tier.enPlain,
          zhHint: tier.zh
        };
        closeAllModals();
        showListeningBanner();
        window.NanheAudio.speak(tier.enPlain, state.difficulty);
        updateQuestTracker();
      };
      optsEl.appendChild(startBtn);
    } else if (q.type === 'item_quest') {
      enEl.innerHTML = tier.en;
      currentSpeakText = tier.enPlain;
      applyTierHint(tier.zh, tier.visualHint);
      window.NanheAudio.speak(currentSpeakText, state.difficulty);

      const req = tier.requiredItems;
      const reqSummary = Object.entries(req).map(([id, qty]) => {
        const def = window.NanheData.ITEMS[id];
        const have = state.inventory[id] || 0;
        return `${def.icon} ${def.en} (${have}/${qty})`;
      }).join(' ｜ ');

      const statusDiv = document.createElement('div');
      statusDiv.style.cssText = 'font-size:0.9rem;font-weight:800;color:#1e3a8a;margin-bottom:4px;';
      statusDiv.textContent = '目前背包進度：' + reqSummary;
      optsEl.appendChild(statusDiv);

      if (hasRequiredItems(req)) {
        const deliverBtn = document.createElement('button');
        deliverBtn.className = 'dlg-opt-btn primary-opt';
        deliverBtn.textContent = '🎁 交付物品完成任務！Deliver Items';
        deliverBtn.onclick = () => {
          consumeRequiredItems(req);
          closeAllModals();
          completeQuest(questId);
        };
        optsEl.appendChild(deliverBtn);
      } else {
        const goBtn = document.createElement('button');
        goBtn.className = 'dlg-opt-btn primary-opt';
        goBtn.textContent = '🔍 好的！我這就去尋找物品 Find Items Now';
        goBtn.onclick = () => {
          if (!state.acceptedQuests.includes(questId)) state.acceptedQuests.push(questId);
          closeAllModals();
          updateQuestTracker();
          showToast('請在附近尋找發光的 3D 物品，靠近按 E 或直接點擊拾取！');
        };
        optsEl.appendChild(goBtn);
      }
    } else if (q.type === 'anatomy_quiz') {
      let qIdx = 0;
      function renderQuizStep() {
        const item = tier.questions[qIdx];
        optsEl.innerHTML = '';
        enEl.innerHTML = `<strong>Q${qIdx + 1}/${tier.questions.length}:</strong> ${item.en}`;
        currentSpeakText = item.en;
        applyTierHint(item.zh, tier.visualHint);
        window.NanheAudio.speak(currentSpeakText, state.difficulty);

        item.options.forEach(opt => {
          const btn = document.createElement('button');
          btn.className = 'dlg-opt-btn';
          btn.textContent = opt.text;
          btn.onclick = () => {
            if (opt.correct) {
              window.NanheAudio.playPickup();
              qIdx++;
              if (qIdx >= tier.questions.length) {
                closeAllModals();
                completeQuest(questId);
              } else {
                renderQuizStep();
              }
            } else {
              window.NanheAudio.playWrong();
              showToast('不太對喔！觀察一下旁邊的大蝴蝶模型再選一次 🦋', true);
            }
          };
          optsEl.appendChild(btn);
        });
      }
      renderQuizStep();
    } else if (q.type === 'action_mission') {
      enEl.innerHTML = tier.en;
      currentSpeakText = tier.enPlain;
      applyTierHint(tier.zh, tier.visualHint);
      window.NanheAudio.speak(currentSpeakText, state.difficulty);

      const goBtn = document.createElement('button');
      goBtn.className = 'dlg-opt-btn primary-opt';
      goBtn.textContent = '⚽ 開始動作挑戰！Start Action Mission';
      goBtn.onclick = () => {
        state.activeActionMission = {
          questId,
          steps: tier.steps.slice(),
          currentIdx: 0,
          runTimer: 0
        };
        closeAllModals();
        showActionMissionBanner();
        updateQuestTracker();
      };
      optsEl.appendChild(goBtn);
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
      state.difficulty === 'low' ? '直走穿過中廊，再左轉走到圖書室門口！' : '依照聽到的英語方向指令實際移動到目的地';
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
    window.NanheAudio.speak(p.en, state.difficulty);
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

    const grid = $('campus-map-grid');
    grid.innerHTML = '';
    window.NanheData.QUEST_ORDER.forEach(qid => {
      const z = window.NanheData.ZONES[qid];
      const done = state.completedQuests.includes(qid);
      const card = document.createElement('div');
      card.className = 'map-loc-card' + (done ? ' done' : '');
      card.innerHTML = `
        <div class="map-loc-top">
          <span>${z.icon} ${z.zh}</span>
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
        if (state.activeListeningMission) {
          showToast('聽力導航任務進行中，請親自走路前往目的地喔！', true);
          return;
        }
        world.player.position.set(z.spawnPos.x, 0, z.spawnPos.z);
        if (world.leoCompanion.visible) {
          world.leoCompanion.position.set(z.spawnPos.x + 1.8, 0, z.spawnPos.z + 1.2);
        }
        closeAllModals();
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
    window.NanheAudio.speak('Congratulations! You are now a Nanhe Elementary School English Tour Guide!', state.difficulty);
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
        0,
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
    world.beaconGroup.position.set(z.pos.x, 0, z.pos.z);
  }

  // ---------- Minimap (Matching 南和國小校園平面圖V2.png) ----------
  function drawMinimap() {
    const canvas = $('minimap-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;

    // Map world [-74..74] x [-48..58] -> [0..W] x [0..H]
    const toMX = x => ((x + 74) / 148) * W;
    const toMZ = z => ((z + 48) / 106) * H;

    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#d8f3dc';
    ctx.fillRect(0, 0, W, H);

    // Upper Track (Red)
    ctx.fillStyle = '#e06666';
    ctx.fillRect(toMX(-38), toMZ(-42), toMX(38) - toMX(-38), toMZ(-28) - toMZ(-42));
    // Lower Playground (Green)
    ctx.fillStyle = '#2f9e6b';
    ctx.fillRect(toMX(-33), toMZ(-22), toMX(33) - toMX(-33), toMZ(-4) - toMZ(-22));
    // Main Building (Warm Yellow)
    ctx.fillStyle = '#f6c26b';
    ctx.fillRect(toMX(-47), toMZ(2), toMX(47) - toMX(-47), toMZ(22) - toMZ(2));
    // Central Corridor
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(toMX(-4), toMZ(2), toMX(4) - toMX(-4), toMZ(22) - toMZ(2));
    // Roundabout
    ctx.fillStyle = '#5cb85c';
    ctx.beginPath();
    ctx.arc(toMX(0), toMZ(33), 8, 0, Math.PI * 2);
    ctx.fill();
    // Butterfly Garden (SW)
    ctx.fillStyle = '#4ade80';
    ctx.fillRect(toMX(-69), toMZ(27), 18, 28);
    // Farm & Butterfly Pavilion (E)
    ctx.fillStyle = '#a3e635';
    ctx.fillRect(toMX(51), toMZ(-2), 18, 20);
    ctx.fillStyle = '#c084fc';
    ctx.fillRect(toMX(51), toMZ(12), 18, 18);

    // Quest dots
    const nextId = getNextQuestId();
    window.NanheData.QUEST_ORDER.forEach(qid => {
      const z = window.NanheData.ZONES[qid];
      const done = state.completedQuests.includes(qid);
      ctx.beginPath();
      ctx.arc(toMX(z.pos.x), toMZ(z.pos.z), qid === nextId ? 5 : 3.2, 0, Math.PI * 2);
      ctx.fillStyle = done ? '#22c55e' : qid === nextId ? '#facc15' : '#94a3b8';
      ctx.fill();
      if (qid === nextId) {
        ctx.strokeStyle = '#92400e';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    });

    // Player dot (Blue)
    ctx.beginPath();
    ctx.arc(toMX(world.player.position.x), toMZ(world.player.position.z), 4.5, 0, Math.PI * 2);
    ctx.fillStyle = '#2563eb';
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.8;
    ctx.stroke();
  }

  // ---------- Movement, Collision & World Update ----------
  function collidesAt(nx, nz) {
    if (nx < -71 || nx > 71 || nz < -45 || nz > 52) return true;
    const r = 0.65;
    for (let i = 0; i < world.colliders.length; i++) {
      const c = world.colliders[i];
      if (nx + r > c.minX && nx - r < c.maxX && nz + r > c.minZ && nz - r < c.maxZ) {
        return true;
      }
    }
    return false;
  }

  function animateCharacterLimbs(char, isMoving, speedMult, dt) {
    const p = char.userData.parts;
    if (!p) return;
    if (isMoving) {
      walkCycle += dt * 8 * speedMult;
      const swing = Math.sin(walkCycle) * 0.65;
      p.leftLeg.rotation.x = swing;
      p.rightLeg.rotation.x = -swing;
      p.leftArm.rotation.x = -swing * 0.8;
      p.rightArm.rotation.x = swing * 0.8;
    } else {
      p.leftLeg.rotation.x *= 0.8;
      p.rightLeg.rotation.x *= 0.8;
      p.leftArm.rotation.x *= 0.8;
      p.rightArm.rotation.x *= 0.8;
    }
  }

  function update(dt) {
    const elapsed = clock.elapsedTime;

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
      const a = elapsed * 0.12;
      camera.position.set(Math.sin(a) * 52, 34, 15 + Math.cos(a) * 48);
      camera.lookAt(0, 2, 12);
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
      world.player.rotation.y = targetRot;

      stepCooldown -= dt;
      if (isGrounded && stepCooldown <= 0) {
        window.NanheAudio.playStep();
        stepCooldown = isRunning ? 0.24 : 0.36;
      }

      // Check Playground Action Mission: Run!
      if (state.activeActionMission && isRunning) {
        const step = state.activeActionMission.steps[state.activeActionMission.currentIdx];
        if (step === 'run') {
          state.activeActionMission.runTimer += dt;
          if (state.activeActionMission.runTimer >= 1.2) {
            advanceActionMissionStep('超棒！完成跑步 Run！');
          }
        }
      }
    }

    // Gravity & Jump
    if (!isGrounded) {
      playerVelY -= 24 * dt;
      world.player.position.y += playerVelY * dt;
      if (world.player.position.y <= 0) {
        world.player.position.y = 0;
        playerVelY = 0;
        isGrounded = true;
      }
    }

    animateCharacterLimbs(world.player, isMoving && isGrounded, isRunning ? 1.5 : 1, dt);

    // Companion Leo follows player smoothly!
    if (world.leoCompanion.visible) {
      const toPlayer = new THREE.Vector3().subVectors(world.player.position, world.leoCompanion.position);
      toPlayer.y = 0;
      const dist = toPlayer.length();
      if (dist > 2.6) {
        toPlayer.normalize();
        const leoSpeed = Math.min(13, (dist - 1.5) * 4.2);
        world.leoCompanion.position.x += toPlayer.x * leoSpeed * dt;
        world.leoCompanion.position.z += toPlayer.z * leoSpeed * dt;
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
      if (dist < 4.5) {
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

    // Find nearest interactable (NPC, Collectible, or Basketball)
    nearestInteractable = null;
    let bestDist = 4.6;

    if (state.activeActionMission && state.activeActionMission.steps[state.activeActionMission.currentIdx] === 'catch') {
      const bd = world.player.position.distanceTo(world.basketball.position);
      if (bd < 3.5) {
        nearestInteractable = { type: 'ball', obj: world.basketball, label: '接住籃球 Catch the ball!' };
        bestDist = bd;
      }
    }

    world.collectibles.forEach(item => {
      if (!item.visible || item.userData.collected) return;
      const d = Math.hypot(world.player.position.x - item.position.x, world.player.position.z - item.position.z);
      if (d < bestDist) {
        bestDist = d;
        const def = window.NanheData.ITEMS[item.userData.itemId];
        nearestInteractable = { type: 'item', obj: item, label: `拾取 ${def.icon} ${def.zh} (${def.en})` };
      }
    });

    world.npcs.forEach(npc => {
      if (!npc.visible) return;
      const d = Math.hypot(world.player.position.x - npc.position.x, world.player.position.z - npc.position.z);
      if (d < bestDist + 0.8) {
        bestDist = d;
        const q = window.NanheData.QUESTS[npc.userData.questId];
        nearestInteractable = { type: 'npc', obj: npc, label: `與 ${q?.npcName || npc.userData.surnameLabel} 交談` };
      }
    });

    const promptEl = $('interaction-prompt');
    if (nearestInteractable && !state.modalOpen) {
      promptEl.classList.remove('hidden');
      $('interaction-text').textContent = nearestInteractable.label;
    } else {
      promptEl.classList.add('hidden');
    }

    // Update Third-Person Camera smoothly
    const camX = world.player.position.x + Math.sin(cameraYaw) * Math.cos(cameraPitch) * cameraDist;
    const camY = world.player.position.y + 2.2 + Math.sin(cameraPitch) * cameraDist;
    const camZ = world.player.position.z + Math.cos(cameraYaw) * Math.cos(cameraPitch) * cameraDist;
    camera.position.lerp(new THREE.Vector3(camX, camY, camZ), 0.14);
    camera.lookAt(world.player.position.x, world.player.position.y + 1.8, world.player.position.z);

    drawMinimap();
  }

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
          inventory: saved.inventory || {}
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
    showToast('🏫 歡迎來到南和國小！前往校門口迎接新朋友 Leo 吧！');
  }

  // Boot
  window.addEventListener('DOMContentLoaded', () => {
    initThree();
    initControls();
    initUI();
    animate();
  });
})();
