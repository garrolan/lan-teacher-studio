/* =========================================================
   js/game.js — 《南和好客庄——消失的聲音》 3D Hakka Exploration Engine
   ========================================================= */

(function () {
  const SAVE_KEY = 'nanhe_hakka_lost_voices_v1';

  let VOCAB_DATA = null;
  let QUEST_DATA = null;
  const vocabMap = new Map();
  const zoneMap = new Map();

  const state = {
    started: false,
    avatarStyle: 'boy',
    mode: 'beginner',      // 'beginner' | 'explore' | 'listening'
    dialect: 'hailu',      // 'hailu' | 'sixian'
    showHakka: true,
    showPinyin: true,
    showZh: true,
    showBeacon: true,
    speechRate: 0.85,
    unlockedIds: [],       // unlocked vocab IDs in 好客聲音圖鑑
    completedZones: [],    // completed zone IDs
    completedDialogues: [], // completed everyday dialogue NPC IDs
    activeFetchQuest: null,    // { zoneId, requiredIds, collectedIds }
    activeTreasureQuest: null, // { zoneId, steps, stepIdx }
    activeRandomMission: null, // { vocabId, objectId, zoneId }
    currentZoneId: 'gate',
    modalOpen: false,
    soundCardVocabId: null
  };

  // Three.js & controls
  let scene, camera, renderer, world;
  const clock = new THREE.Clock();
  const keys = {};
  let cameraYaw = 0;
  let cameraPitch = 0.42;
  let cameraDist = 13.5;
  let orbit = null;
  let stickId = null;
  let runActive = false;
  const touchMove = { x: 0, z: 0 };
  const coarsePointer = window.matchMedia('(pointer: coarse)');
  if (coarsePointer.matches) document.documentElement.classList.add('touch-input');

  let playerVelY = 0;
  let isGrounded = true;
  let walkCycle = 0;
  let stepCooldown = 0;
  let nearestTarget = null;
  let lastJumpTriggered = false;

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const $ = id => document.getElementById(id);

  // ---------- Load JSON Data (HTTPS fetch with file:// bundle fallback) ----------
  async function loadGameData() {
    try {
      const [vRes, qRes] = await Promise.all([
        fetch('data/hakka_vocab.json'),
        fetch('data/hakka_quests.json')
      ]);
      if (vRes.ok && qRes.ok) {
        VOCAB_DATA = await vRes.json();
        QUEST_DATA = await qRes.json();
      }
    } catch (e) {
      // Fallback to bundled JS for file:// local opening
    }
    if (!VOCAB_DATA || !QUEST_DATA) {
      if (window.HakkaDataBundle) {
        VOCAB_DATA = window.HakkaDataBundle.vocab;
        QUEST_DATA = window.HakkaDataBundle.quests;
      } else {
        throw new Error('無法載入客語詞庫資料檔。');
      }
    }
    VOCAB_DATA.entries.forEach(e => vocabMap.set(e.id, e));
    QUEST_DATA.zones.forEach(z => zoneMap.set(z.id, z));
  }

  // ---------- Local Storage (Zero Login, Privacy First) ----------
  function saveProgress() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify({
        avatarStyle: state.avatarStyle,
        mode: state.mode,
        dialect: state.dialect,
        showHakka: state.showHakka,
        showPinyin: state.showPinyin,
        showZh: state.showZh,
        unlockedIds: state.unlockedIds,
        completedZones: state.completedZones,
        completedDialogues: state.completedDialogues
      }));
    } catch (e) {}
  }

  function loadProgress() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      return raw ? JSON.parse(raw) : null;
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
    }, 3000);
  }

  // ---------- Display Mode & Toggles ----------
  function applyModePreset(modeId) {
    const preset = QUEST_DATA.modes[modeId] || QUEST_DATA.modes.beginner;
    state.mode = preset.id;
    state.showHakka = preset.showHakka;
    state.showPinyin = preset.showPinyin;
    state.showZh = preset.showZh;
    state.showBeacon = preset.showBeacon;
    state.speechRate = preset.speechRate;
    window.HakkaAudio.setPlaybackRate(state.speechRate);
    syncDisplayToggleUI();
    updateBeacon();
  }

  function syncDisplayToggleUI() {
    $('tog-hakka').classList.toggle('active', state.showHakka);
    $('tog-pinyin').classList.toggle('active', state.showPinyin);
    $('tog-zh').classList.toggle('active', state.showZh);
    if (state.soundCardVocabId) {
      renderSoundCard(vocabMap.get(state.soundCardVocabId));
    }
    document.querySelectorAll('[data-set-mode]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.setMode === state.mode);
    });
    document.querySelectorAll('[data-set-dialect]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.setDialect === state.dialect);
    });
    document.querySelectorAll('[data-set-rate]').forEach(btn => {
      btn.classList.toggle('active', Number(btn.dataset.setRate) === state.speechRate);
    });
  }

  // ---------- Unlock Sound Fragment ----------
  function unlockFragment(vocabId, silent = false) {
    if (!vocabMap.has(vocabId)) return false;
    const isNew = !state.unlockedIds.includes(vocabId);
    if (isNew) {
      state.unlockedIds.push(vocabId);
      saveProgress();
      updateHUDProgress();
      if (!silent) {
        const v = vocabMap.get(vocabId);
        window.HakkaAudio.playFragmentCollect();
        showToast(`✨ 蒐集到聲音碎片：${v.icon} ${v.hakka}（${v.zh}）`);
      }
    }
    return isNew;
  }

  function playVocabWithNotice(vocabEntry, opts) {
    if (!vocabEntry) return;
    window.HakkaAudio.playVocab(vocabEntry, opts).then(res => {
      if (res && res.fallbackNotice) {
        showToast(res.fallbackNotice, true);
      }
    });
  }

  // ---------- Floating Sound Speech Card ----------
  function showSoundCard(vocabEntry) {
    if (!vocabEntry) return;
    state.soundCardVocabId = vocabEntry.id;
    renderSoundCard(vocabEntry);
    $('sound-card').classList.remove('hidden');
  }

  function renderSoundCard(v) {
    if (!v) return;
    $('sc-icon').textContent = v.icon || '🔊';
    $('sc-hakka').textContent = state.showHakka ? v.hakka : '（客語漢字已隱藏）';
    const py = (state.dialect === 'sixian' && v.pinyin.sixian) ? `${v.pinyin.sixian}（四縣腔）` : `${v.pinyin.hailu}（海陸腔）`;
    $('sc-pinyin').textContent = state.showPinyin ? py : '';
    $('sc-pinyin').classList.toggle('hidden', !state.showPinyin);
    $('sc-zh').textContent = state.showZh ? v.zh : '';
    $('sc-zh').classList.toggle('hidden', !state.showZh);
  }

  // ---------- HUD Progress & Waypoint Beacon ----------
  function updateHUDProgress() {
    const total = VOCAB_DATA.entries.length;
    const count = state.unlockedIds.length;
    $('fragment-progress-count').textContent = `${count} / ${total}`;
    $('codex-badge-count').textContent = `${count}/${total}`;
    $('codex-count-label').textContent = `${count}/${total}`;

    // Update NPC markers
    if (world && world.npcs) {
      world.npcs.forEach(npc => {
        if (!npc.userData.marker) return;
        if (npc.userData.isDialogueNpc) {
          npc.userData.marker.visible = !state.completedDialogues.includes(npc.userData.npcId);
        } else if (npc.userData.zoneId) {
          npc.userData.marker.visible = !state.completedZones.includes(npc.userData.zoneId);
        }
      });
    }

    // Update tracker text
    if (state.activeRandomMission) {
      const v = vocabMap.get(state.activeRandomMission.vocabId);
      const z = zoneMap.get(state.activeRandomMission.zoneId);
      $('tracker-title').textContent = `🎲 隨機生活任務（${z ? z.name : '校園'}）`;
      $('tracker-objective').textContent = `聽海陸腔提示，前往「${z ? z.name : ''}」找出對應的發光物品！`;
      $('tracker-audio-bar').classList.remove('hidden');
      $('btn-replay-tracker').onclick = () => playVocabWithNotice(v);
    } else if (state.activeFetchQuest) {
      const fq = state.activeFetchQuest;
      const z = zoneMap.get(fq.zoneId);
      const remain = fq.requiredIds.filter(id => !fq.collectedIds.includes(id));
      $('tracker-title').textContent = `${z.icon} ${z.quest.title}`;
      if (remain.length > 0) {
        const nextV = vocabMap.get(remain[0]);
        $('tracker-objective').textContent = `已找到 ${fq.collectedIds.length}/${fq.requiredIds.length} 件！點擊下方重聽下一個目標並於場景中點選。`;
        $('tracker-audio-bar').classList.remove('hidden');
        $('btn-replay-tracker').onclick = () => playVocabWithNotice(nextV);
      } else {
        $('tracker-objective').textContent = `全部找齊了！回去找「${z.npc.title}」交付完成任務！`;
        $('tracker-audio-bar').classList.add('hidden');
      }
    } else if (state.activeTreasureQuest) {
      const tq = state.activeTreasureQuest;
      const step = tq.steps[tq.stepIdx];
      const v = vocabMap.get(step.vocabId);
      $('tracker-title').textContent = '🏀 操場客語方向尋寶';
      $('tracker-objective').textContent = `步驟 ${tq.stepIdx + 1}/${tq.steps.length}：聽海陸腔提示，找出寶箱或完成動作！`;
      $('tracker-audio-bar').classList.remove('hidden');
      $('btn-replay-tracker').onclick = () => playVocabWithNotice(v);
    } else {
      const nextZone = QUEST_DATA.zones.find(z => !state.completedZones.includes(z.id));
      $('tracker-audio-bar').classList.add('hidden');
      if (nextZone) {
        $('tracker-title').textContent = `${nextZone.icon} 推薦前往：${nextZone.name}`;
        $('tracker-objective').textContent = `找「${nextZone.npc.title}」接取任務，或找藍色「💬 對話」角色練習日常客語！`;
      } else {
        $('tracker-title').textContent = '🎉 10 大場域聲音已全數恢復！';
        $('tracker-objective').textContent = '你可以繼續蒐集 117 片聲音碎片，或按右上角「🎲 隨機任務」重複挑戰！';
      }
    }
    updateBeacon();
  }

  function updateBeacon() {
    if (!world || !world.beaconGroup) return;
    if (!state.showBeacon) {
      world.beaconGroup.visible = false;
      return;
    }
    let pos = null;
    if (state.activeTreasureQuest) {
      const step = state.activeTreasureQuest.steps[state.activeTreasureQuest.stepIdx];
      if (step && step.targetPos) pos = step.targetPos;
    } else if (state.activeFetchQuest) {
      const z = zoneMap.get(state.activeFetchQuest.zoneId);
      pos = z.npc.pos;
    } else if (state.activeRandomMission) {
      const z = zoneMap.get(state.activeRandomMission.zoneId);
      pos = z ? z.pos : null;
    } else {
      const nextZone = QUEST_DATA.zones.find(z => !state.completedZones.includes(z.id));
      if (nextZone) pos = nextZone.npc.pos;
    }
    if (pos) {
      world.beaconGroup.visible = true;
      world.beaconGroup.position.set(pos.x, 0, pos.z);
    } else {
      world.beaconGroup.visible = false;
    }
  }

  // ---------- Interact with 3D Sound Object ----------
  function interactWithSoundObject(mesh) {
    const vocabId = mesh.userData.vocabId;
    const v = vocabMap.get(vocabId);
    if (!v) return;

    playVocabWithNotice(v);
    showSoundCard(v);
    unlockFragment(vocabId);

    // Check Random Mission match
    if (state.activeRandomMission) {
      if (state.activeRandomMission.vocabId === vocabId) {
        window.HakkaAudio.playSuccess();
        showToast(`🎉 隨機任務完成！你聽懂並找到了「${v.hakka}（${v.zh}）」！`);
        state.activeRandomMission = null;
        $('mission-banner').classList.add('hidden');
        updateHUDProgress();
        return;
      }
    }

    // Check Fetch Quest pickup
    if (state.activeFetchQuest) {
      const fq = state.activeFetchQuest;
      if (fq.requiredIds.includes(vocabId)) {
        if (!fq.collectedIds.includes(vocabId)) {
          fq.collectedIds.push(vocabId);
          window.HakkaAudio.playSuccess();
          showToast(`✅ 找到任務物品：${v.icon} ${v.hakka}（${fq.collectedIds.length}/${fq.requiredIds.length}）`);
          const remain = fq.requiredIds.filter(id => !fq.collectedIds.includes(id));
          if (remain.length > 0) {
            setTimeout(() => playVocabWithNotice(vocabMap.get(remain[0])), 900);
          } else {
            const z = zoneMap.get(fq.zoneId);
            showToast(`🎒 全部找齊了！快回去找「${z.npc.title}」吧！`);
          }
          updateHUDProgress();
        } else {
          showToast(`這項物品（${v.hakka}）已經收進籃子囉！`);
        }
      }
    }
  }

  // ---------- Interact with Playground Treasure Chest ----------
  function interactWithTreasureChest(chest) {
    const sideId = chest.userData.sideId;
    const v = vocabMap.get(sideId);
    if (v) {
      playVocabWithNotice(v);
      showSoundCard(v);
      unlockFragment(sideId);
    }
    if (!state.activeTreasureQuest) {
      showToast('🎁 這是下操場的聲音寶箱！先和「體育老師」對話開啟方向尋寶任務吧！');
      return;
    }
    const tq = state.activeTreasureQuest;
    const step = tq.steps[tq.stepIdx];
    if (step && step.vocabId === sideId) {
      window.HakkaAudio.playSuccess();
      showToast(`🎉 打開正確的「${v.hakka}（${v.zh}）」聲音寶箱！`);
      advanceTreasureStep();
    } else {
      window.HakkaAudio.playTryAgain();
      showToast('😊 這個寶箱是另一側喔！再聽一次老師的方向提示，往另一邊找找看～', true);
      if (step) playVocabWithNotice(vocabMap.get(step.vocabId));
    }
  }

  function advanceTreasureStep() {
    const tq = state.activeTreasureQuest;
    if (!tq) return;
    tq.stepIdx++;
    if (tq.stepIdx >= tq.steps.length) {
      const z = zoneMap.get(tq.zoneId);
      state.activeTreasureQuest = null;
      $('mission-banner').classList.add('hidden');
      completeZoneQuest(z);
    } else {
      showTreasureBanner();
    }
    updateHUDProgress();
  }

  function showTreasureBanner() {
    const tq = state.activeTreasureQuest;
    if (!tq) return;
    const step = tq.steps[tq.stepIdx];
    const v = vocabMap.get(step.vocabId);
    $('mission-banner').classList.remove('hidden');
    $('mission-banner-main').textContent = `🧭 方向尋寶 (${tq.stepIdx + 1}/${tq.steps.length})：${state.showHakka ? v.hakka : '🎧 請聽語音'} ${state.showPinyin ? '(' + v.pinyin.hailu + ')' : ''}`;
    $('mission-banner-sub').textContent = state.showZh ? step.hintZh : '仔細聽海陸腔指令，移動到正確的寶箱或做出動作！';
    $('btn-banner-replay').onclick = () => playVocabWithNotice(v);
    playVocabWithNotice(v);
  }

  // ---------- NPC Dialogue & Quest Flows ----------
  function openModal(id) {
    state.modalOpen = true;
    $(id).classList.remove('hidden');
  }

  function closeModal(id) {
    $(id).classList.add('hidden');
    const anyOpen = ['dialogue-modal', 'codex-modal', 'map-modal', 'settings-modal']
      .some(m => !$(m).classList.contains('hidden'));
    state.modalOpen = anyOpen;
  }

  function interactWithNPC(npcMesh) {
    const ud = npcMesh.userData;
    if (ud.isDialogueNpc && ud.dialogueDef) {
      const d = ud.dialogueDef;
      const done = state.completedDialogues.includes(d.id);
      openDialogueBase(d.avatar, d.title, d.role,
        done ? `嗨！我們之前聊過囉，想再練習一次「${d.title}」的日常客語對話嗎？` : d.introZh,
        null
      );
      $('dlg-options').innerHTML = '';
      addDlgOption(done ? '🔄 再練習一次日常對話' : '💬 開始日常客語對話', () => {
        runDialogueRoleplay(
          { avatar: d.avatar, title: d.title, role: d.role },
          d.turns,
          0,
          () => {
            if (!state.completedDialogues.includes(d.id)) state.completedDialogues.push(d.id);
            (d.rewardFragmentIds || []).forEach(id => unlockFragment(id, true));
            saveProgress();
            window.HakkaAudio.playSuccess();
            showToast(`💬 完成與「${d.title}」的日常客語對話！解鎖多片聲音碎片！`);
            updateHUDProgress();
            openDialogueBase(d.avatar, d.title, d.role,
              `太棒了！你用海陸腔自然完成了日常對話，相關詞彙與日常用語已收入「好客聲音圖鑑」！`,
              vocabMap.get((d.rewardFragmentIds || [])[0])
            );
            $('dlg-options').innerHTML = '';
            addDlgOption('📖 打開好客聲音圖鑑', () => { closeModal('dialogue-modal'); openCodexModal(); }, true);
            addDlgOption('繼續探索校園', () => closeModal('dialogue-modal'));
          }
        );
      }, true);
      addDlgOption('待會再聊', () => closeModal('dialogue-modal'));
      return;
    }

    const zone = zoneMap.get(ud.zoneId);
    if (!zone) return;
    const quest = zone.quest;

    // If fetch quest is already active for this zone
    if (state.activeFetchQuest && state.activeFetchQuest.zoneId === zone.id) {
      const fq = state.activeFetchQuest;
      if (fq.collectedIds.length >= fq.requiredIds.length) {
        state.activeFetchQuest = null;
        completeZoneQuest(zone);
        openDialogueBase(zone.npc.avatar, zone.npc.title, zone.npc.role, quest.completeZh, vocabMap.get(quest.rewardFragmentIds[0]));
        $('dlg-options').innerHTML = '';
        addDlgOption('📖 打開好客聲音圖鑑', () => { closeModal('dialogue-modal'); openCodexModal(); }, true);
        addDlgOption('繼續探索校園', () => closeModal('dialogue-modal'));
      } else {
        const remainId = fq.requiredIds.find(id => !fq.collectedIds.includes(id));
        const nextV = vocabMap.get(remainId);
        openDialogueBase(zone.npc.avatar, zone.npc.title, zone.npc.role,
          `目前找到 ${fq.collectedIds.length}/${fq.requiredIds.length} 件物品囉！仔細聽這個客語，在附近找找看並點擊它：`, nextV);
        $('dlg-options').innerHTML = '';
        addDlgOption('好，我去找找看！', () => closeModal('dialogue-modal'), true);
      }
      return;
    }

    // Intro or replay dialogue
    const alreadyDone = state.completedZones.includes(zone.id);
    const msg = alreadyDone
      ? `歡迎再來「${zone.name}」！這裡的客家聲音都已經恢復囉，你想再練習一次任務嗎？`
      : quest.introZh;

    openDialogueBase(zone.npc.avatar, zone.npc.title, zone.npc.role, msg, null);
    $('dlg-options').innerHTML = '';
    addDlgOption(alreadyDone ? '🔄 再玩一次情境任務' : `🎵 開始任務：${quest.title}`, () => {
      startZoneQuest(zone);
    }, true);
    addDlgOption('先在附近自由探索', () => closeModal('dialogue-modal'));
  }

  function openDialogueBase(avatar, name, role, messageZh, promptVocab) {
    $('dlg-avatar').textContent = avatar;
    $('dlg-name').textContent = name;
    $('dlg-role').textContent = role;
    $('dlg-message').textContent = messageZh;
    $('dlg-feedback').classList.add('hidden');
    setupDialoguePromptCard(promptVocab, false);
    openModal('dialogue-modal');
  }

  function setupDialoguePromptCard(vocabEntry, forcePeek) {
    const card = $('dlg-prompt-card');
    const replayBtn = $('btn-dlg-replay');
    if (!vocabEntry) {
      card.classList.add('hidden');
      replayBtn.classList.add('hidden');
      return;
    }
    card.classList.remove('hidden');
    replayBtn.classList.remove('hidden');
    const showH = forcePeek || state.showHakka;
    const showP = forcePeek || state.showPinyin;
    const showZ = forcePeek || state.showZh;

    $('dlg-hakka').textContent = showH ? `${vocabEntry.icon} ${vocabEntry.hakka}` : '🎧 聽海陸腔發音辨識';
    $('dlg-pinyin').textContent = showP ? `${vocabEntry.pinyin.hailu}（海陸腔）` : '';
    $('dlg-zh-hint').textContent = showZ ? `華語：${vocabEntry.zh}` : '';

    replayBtn.onclick = () => playVocabWithNotice(vocabEntry);
    $('btn-dlg-slow').onclick = () => playVocabWithNotice(vocabEntry, { rate: 0.78 });
    $('btn-dlg-peek').onclick = () => {
      setupDialoguePromptCard(vocabEntry, true);
      playVocabWithNotice(vocabEntry);
    };
    playVocabWithNotice(vocabEntry);
  }

  function addDlgOption(label, onClick, isPrimary = false) {
    const btn = document.createElement('button');
    btn.className = 'opt-btn' + (isPrimary ? ' primary-opt' : '');
    btn.textContent = label;
    btn.onclick = onClick;
    $('dlg-options').appendChild(btn);
  }

  function startZoneQuest(zone) {
    const q = zone.quest;
    if (q.type === 'listen_match' || q.type === 'nature_identify') {
      runListenMatchSequence(zone, q.targetVocabIds, 0);
    } else if (q.type === 'dialogue_roleplay') {
      runDialogueRoleplay(
        { avatar: zone.npc.avatar, title: zone.npc.title, role: `${zone.name}・日常情境對話` },
        q.turns,
        0,
        () => {
          completeZoneQuest(zone);
          openDialogueBase(zone.npc.avatar, zone.npc.title, zone.npc.role, q.completeZh, vocabMap.get((q.rewardFragmentIds || [])[0]));
          $('dlg-options').innerHTML = '';
          addDlgOption('📖 查看好客聲音圖鑑', () => { closeModal('dialogue-modal'); openCodexModal(); }, true);
          addDlgOption('繼續探索其他場景', () => closeModal('dialogue-modal'));
        }
      );
    } else if (q.type === 'fetch_item') {
      state.activeFetchQuest = {
        zoneId: zone.id,
        requiredIds: q.requiredItems.slice(),
        collectedIds: []
      };
      const firstV = vocabMap.get(q.requiredItems[0]);
      openDialogueBase(zone.npc.avatar, zone.npc.title, zone.npc.role,
        `請聽第一個物品的海陸腔發音，關閉對話框後，在「${zone.name}」點擊找到這 ${q.requiredItems.length} 件物品再回來交給我！`, firstV);
      $('dlg-options').innerHTML = '';
      addDlgOption('🏃 出發尋找物品！', () => {
        closeModal('dialogue-modal');
        updateHUDProgress();
      }, true);
    } else if (q.type === 'direction_treasure') {
      state.activeTreasureQuest = {
        zoneId: zone.id,
        steps: q.treasureSteps,
        stepIdx: 0
      };
      closeModal('dialogue-modal');
      showTreasureBanner();
      updateHUDProgress();
    }
  }

  function runDialogueRoleplay(meta, turns, idx, onComplete) {
    if (!turns || idx >= turns.length) {
      onComplete();
      return;
    }
    const turn = turns[idx];
    const npcV = vocabMap.get(turn.npcVocabId);
    const correctV = vocabMap.get(turn.correctVocabId);
    if (npcV) unlockFragment(npcV.id, true);

    openDialogueBase(
      meta.avatar,
      meta.title,
      `${meta.role}（第 ${idx + 1}/${turns.length} 回合）`,
      `${turn.situationZh}\n👉 ${turn.questionZh}`,
      npcV
    );

    const optContainer = $('dlg-options');
    optContainer.innerHTML = '';
    const optionIds = (turn.options || []).slice().sort(() => Math.random() - 0.5);
    optionIds.forEach(optId => {
      const ov = vocabMap.get(optId);
      if (!ov) return;
      const row = document.createElement('div');
      row.className = 'dialogue-opt-row';

      const listenBtn = document.createElement('button');
      listenBtn.className = 'btn-opt-listen';
      listenBtn.title = '先試聽這個客語回應';
      listenBtn.textContent = '🔊';
      listenBtn.onclick = e => {
        e.stopPropagation();
        playVocabWithNotice(ov);
      };

      const pickBtn = document.createElement('button');
      pickBtn.className = 'opt-btn';
      const labelHakka = state.showHakka ? ov.hakka : '（點左側🔊試聽）';
      const labelPinyin = state.showPinyin ? ` [${ov.pinyin.hailu}]` : '';
      const labelZh = state.showZh ? ` — ${ov.zh}` : '';
      pickBtn.textContent = `${ov.icon} ${labelHakka}${labelPinyin}${labelZh}`;
      pickBtn.onclick = () => {
        const fb = $('dlg-feedback');
        fb.classList.remove('hidden', 'ok', 'gentle');
        if (optId === turn.correctVocabId) {
          fb.classList.add('ok');
          fb.textContent = `🎉 回應得真自然！「${correctV.hakka}（${correctV.pinyin.hailu}）」就是「${correctV.zh}」！`;
          window.HakkaAudio.playSuccess();
          unlockFragment(optId, true);
          playVocabWithNotice(correctV);
          setTimeout(() => runDialogueRoleplay(meta, turns, idx + 1, onComplete), 1150);
        } else {
          fb.classList.add('gentle');
          fb.textContent = `💛 這個說的是「${ov.hakka}（${ov.zh}）」，可以按各選項左邊的 🔊 試聽後再選一次喔（不扣分）！`;
          window.HakkaAudio.playTryAgain();
          playVocabWithNotice(ov);
        }
      };

      row.append(listenBtn, pickBtn);
      optContainer.appendChild(row);
    });
  }

  function runListenMatchSequence(zone, vocabIds, idx) {
    if (idx >= vocabIds.length) {
      completeZoneQuest(zone);
      openDialogueBase(zone.npc.avatar, zone.npc.title, zone.npc.role, zone.quest.completeZh, vocabMap.get(vocabIds[0]));
      $('dlg-options').innerHTML = '';
      addDlgOption('📖 查看好客聲音圖鑑', () => { closeModal('dialogue-modal'); openCodexModal(); }, true);
      addDlgOption('繼續探索其他場景', () => closeModal('dialogue-modal'));
      return;
    }
    const targetId = vocabIds[idx];
    const targetV = vocabMap.get(targetId);

    // Build 3-4 friendly choices from same zone or nearby pool
    const pool = VOCAB_DATA.entries.filter(e => e.id !== targetId && e.zone === zone.id);
    const distractors = pool.sort(() => Math.random() - 0.5).slice(0, 2);
    const choices = [targetV, ...distractors].sort(() => Math.random() - 0.5);

    openDialogueBase(
      zone.npc.avatar,
      zone.npc.title,
      `${zone.name}・聲音辨識 (${idx + 1}/${vocabIds.length})`,
      '請聽聽看海陸腔發音，選出對應的卡片（答錯沒關係，可以無限次重聽再試喔！）：',
      targetV
    );

    $('dlg-options').innerHTML = '';
    choices.forEach(c => {
      addDlgOption(`${c.icon} ${c.zh}`, () => {
        const fb = $('dlg-feedback');
        fb.classList.remove('hidden', 'ok', 'gentle');
        if (c.id === targetId) {
          fb.classList.add('ok');
          fb.textContent = `🎉 答對了！這就是「${targetV.hakka}（${targetV.pinyin.hailu}）」— ${targetV.zh}！`;
          window.HakkaAudio.playSuccess();
          unlockFragment(targetId, true);
          setTimeout(() => runListenMatchSequence(zone, vocabIds, idx + 1), 950);
        } else {
          fb.classList.add('gentle');
          fb.textContent = `💛 很接近囉！剛才那是「${c.zh}」，再聽一次海陸腔發音試試看（完全不扣分）！`;
          window.HakkaAudio.playTryAgain();
          playVocabWithNotice(targetV, { rate: 0.85 });
        }
      });
    });
  }

  function completeZoneQuest(zone) {
    if (!state.completedZones.includes(zone.id)) {
      state.completedZones.push(zone.id);
    }
    const rewards = (zone.quest.rewardFragmentIds || []).concat(zone.quest.targetVocabIds || [], zone.quest.requiredItems || []);
    rewards.forEach(id => unlockFragment(id, true));
    saveProgress();
    window.HakkaAudio.playSuccess();
    showToast(`🎊 「${zone.name}」的客家聲音已恢復！解鎖多片好客聲音碎片！`);
    updateHUDProgress();
  }

  // ---------- Random Repeatable Life Mission ----------
  function startRandomMission() {
    const objs = QUEST_DATA.worldObjects || [];
    if (!objs.length) return;
    const pick = objs[Math.floor(Math.random() * objs.length)];
    const v = vocabMap.get(pick.vocabId);
    const z = zoneMap.get(pick.zone);
    state.activeRandomMission = { vocabId: pick.vocabId, objectId: pick.id, zoneId: pick.zone };
    $('mission-banner').classList.remove('hidden');
    $('mission-banner-main').textContent = `🎲 隨機生活任務：前往「${z ? z.name : '校園'}」尋找這個客語物品！`;
    $('mission-banner-sub').textContent = state.showZh ? `提示：${v.hakka}（${v.pinyin.hailu}）— ${v.zh}` : '點擊「再聽一次」聽海陸腔提示，找到對應 3D 物品！';
    $('btn-banner-replay').onclick = () => playVocabWithNotice(v);
    playVocabWithNotice(v);
    updateHUDProgress();
    showToast(`🎲 已接取隨機任務！提示地點：${z ? z.name : '校園'}`);
  }

  // ---------- 好客聲音圖鑑 Modal ----------
  let activeCodexZoneFilter = 'all';

  function openCodexModal() {
    renderCodexFilters();
    renderCodexGrid();
    renderPendingList();
    openModal('codex-modal');
  }

  function renderCodexFilters() {
    const row = $('codex-zone-filters');
    row.innerHTML = '';
    const allBtn = document.createElement('button');
    allBtn.className = 'btn-chip' + (activeCodexZoneFilter === 'all' ? ' active' : '');
    allBtn.textContent = '全部場域';
    allBtn.onclick = () => { activeCodexZoneFilter = 'all'; renderCodexFilters(); renderCodexGrid(); };
    row.appendChild(allBtn);

    QUEST_DATA.zones.forEach(z => {
      const btn = document.createElement('button');
      btn.className = 'btn-chip' + (activeCodexZoneFilter === z.id ? ' active' : '');
      btn.textContent = `${z.icon} ${z.name.split('（')[0]}`;
      btn.onclick = () => { activeCodexZoneFilter = z.id; renderCodexFilters(); renderCodexGrid(); };
      row.appendChild(btn);
    });
  }

  function renderCodexGrid() {
    const grid = $('codex-grid');
    grid.innerHTML = '';
    const list = VOCAB_DATA.entries.filter(e => activeCodexZoneFilter === 'all' || e.zone === activeCodexZoneFilter);
    list.forEach(v => {
      const unlocked = state.unlockedIds.includes(v.id);
      const card = document.createElement('div');
      card.className = 'codex-item ' + (unlocked ? 'unlocked' : 'locked');
      const customBadge = window.HakkaAudio.hasCustomAudio(v.id) ? '（已套用教師自錄音檔）' : '';
      card.innerHTML = `
        <div class="codex-top">
          <span class="codex-word">${v.icon} ${v.hakka}</span>
          <span>${unlocked ? '✅ 已蒐集' : '🔒 未探索'}</span>
        </div>
        <div class="codex-pinyin">海陸：${v.pinyin.hailu} ${customBadge}</div>
        <div class="codex-zh">${v.zh}</div>
        <div class="codex-def">${v.moeDef ? v.moeDef.slice(0, 56) + (v.moeDef.length > 56 ? '…' : '') : ''}</div>
      `;
      const act = document.createElement('div');
      act.className = 'codex-actions';

      const playBtn = document.createElement('button');
      playBtn.className = 'btn-mini';
      playBtn.textContent = '🔊 聽原音';
      playBtn.onclick = () => playVocabWithNotice(v);
      act.appendChild(playBtn);

      const uploadLbl = document.createElement('label');
      uploadLbl.className = 'upload-label';
      uploadLbl.innerHTML = `替換音檔<input type="file" accept="audio/*" />`;
      uploadLbl.querySelector('input').onchange = ev => {
        const file = ev.target.files && ev.target.files[0];
        if (!file) return;
        const url = URL.createObjectURL(file);
        window.HakkaAudio.registerCustomAudio(v.id, url);
        showToast(`✅ 已為「${v.hakka}」暫時套用教師音檔：${file.name}`);
        renderCodexGrid();
        playVocabWithNotice(v);
      };
      act.appendChild(uploadLbl);

      card.appendChild(act);
      grid.appendChild(card);
    });
  }

  function renderPendingList() {
    const list = $('pending-list');
    list.innerHTML = '';
    (QUEST_DATA.pendingReviewItems || []).forEach(item => {
      const div = document.createElement('div');
      div.className = 'pending-card';
      div.innerHTML = `
        <div><strong>⚠️ [待校對] ${item.proposedZh}</strong></div>
        <div style="font-size:0.86rem;color:#92400e;margin:4px 0;">客語漢字：${item.hakka} ｜ 拼音：${item.pinyin}</div>
        <div style="font-size:0.82rem;color:#475569;">${item.note}</div>
      `;
      list.appendChild(div);
    });
  }

  // ---------- Campus Map & QR Code Deep-Link Modal ----------
  function openMapModal() {
    const grid = $('campus-map-grid');
    grid.innerHTML = '';
    $('qr-share-box').classList.add('hidden');
    QUEST_DATA.zones.forEach(z => {
      const done = state.completedZones.includes(z.id);
      const card = document.createElement('div');
      card.className = 'map-card' + (done ? ' done' : '');
      card.innerHTML = `
        <div class="map-card-head">
          <span>${z.icon} ${z.name}</span>
          <span>${done ? '✅ 已恢復' : '🎵 待探索'}</span>
        </div>
        <div style="font-size:0.82rem;color:#475569;">主題：${z.theme}</div>
        <div style="font-size:0.8rem;color:#be123c;font-weight:700;">詞彙：${z.hakkaTag}</div>
      `;
      const actions = document.createElement('div');
      actions.className = 'map-card-actions';

      const goBtn = document.createElement('button');
      goBtn.className = 'btn-mini';
      goBtn.textContent = '🚀 快速前往';
      goBtn.onclick = () => {
        teleportToZone(z.id);
        closeModal('map-modal');
      };

      const qrBtn = document.createElement('button');
      qrBtn.className = 'btn-mini';
      qrBtn.textContent = '🔗 場景連結/QR';
      qrBtn.onclick = () => showSceneShareUrl(z);

      actions.append(goBtn, qrBtn);
      card.appendChild(actions);
      grid.appendChild(card);
    });
    openModal('map-modal');
  }

  function showSceneShareUrl(zone) {
    const base = window.location.href.split('?')[0];
    const url = `${base}?scene=${encodeURIComponent(zone.id)}&mode=${encodeURIComponent(state.mode)}&dialect=${encodeURIComponent(state.dialect)}`;
    $('qr-scene-title').textContent = `${zone.icon} 「${zone.name}」直達網址（可製作為校園海報 QR Code）`;
    $('qr-url-input').value = url;
    $('qr-copy-status').textContent = '';
    $('qr-share-box').classList.remove('hidden');
  }

  function teleportToZone(zoneId) {
    const z = zoneMap.get(zoneId);
    if (!z || !world) return;
    world.player.position.set(z.spawnPos.x, 0, z.spawnPos.z);
    playerVelY = 0;
    isGrounded = true;
    updateCurrentZone();
    showToast(`🚀 已抵達：${z.icon} ${z.name}`);
  }

  // ---------- 3D Engine & Controls ----------
  function initThree() {
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(54, window.innerWidth / window.innerHeight, 0.1, 300);

    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, coarsePointer.matches ? 1.4 : 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    $('game-container').appendChild(renderer.domElement);

    world = window.HakkaWorld.buildCampus(scene, QUEST_DATA, vocabMap);

    window.addEventListener('resize', () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    });

    // Camera orbit + tap-to-click 3D objects/NPCs
    const dom = renderer.domElement;
    dom.addEventListener('pointerdown', e => {
      if (!state.started || state.modalOpen || orbit || (e.button !== 0 && e.button !== 2)) return;
      orbit = { id: e.pointerId, x: e.clientX, y: e.clientY, distance: 0, canClick: e.button === 0 };
      dom.setPointerCapture(e.pointerId);
    });
    dom.addEventListener('pointermove', e => {
      if (!orbit || e.pointerId !== orbit.id) return;
      const dx = e.clientX - orbit.x;
      const dy = e.clientY - orbit.y;
      orbit.distance += Math.hypot(dx, dy);
      orbit.x = e.clientX;
      orbit.y = e.clientY;
      cameraYaw -= dx * 0.0055;
      cameraPitch = Math.max(0.18, Math.min(1.05, cameraPitch + dy * 0.0045));
    });
    const endOrbit = e => {
      if (!orbit || e.pointerId !== orbit.id) return;
      const wasTap = orbit.canClick && orbit.distance < 12;
      orbit = null;
      if (wasTap) handleCanvasClick(e.clientX, e.clientY);
    };
    dom.addEventListener('pointerup', endOrbit);
    dom.addEventListener('pointercancel', endOrbit);
    dom.addEventListener('contextmenu', e => e.preventDefault());

    dom.addEventListener('wheel', e => {
      if (!state.started || state.modalOpen) return;
      cameraDist = Math.max(7.5, Math.min(22, cameraDist + e.deltaY * 0.01));
    }, { passive: true });
  }

  function handleCanvasClick(clientX, clientY) {
    if (!state.started || state.modalOpen) return;
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);

    const targets = [...world.soundObjects, ...world.npcs, ...world.treasureChests];
    const hits = raycaster.intersectObjects(targets, true);
    if (!hits.length) return;

    let obj = hits[0].object;
    while (obj && obj.parent && !obj.userData.isSoundObject && !obj.userData.isNPC && !obj.userData.isTreasureChest) {
      obj = obj.parent;
    }
    if (!obj) return;
    if (obj.userData.isSoundObject) {
      interactWithSoundObject(obj);
    } else if (obj.userData.isNPC) {
      interactWithNPC(obj);
    } else if (obj.userData.isTreasureChest) {
      interactWithTreasureChest(obj);
    }
  }

  function setupTouchJoystick() {
    const joy = $('touch-joystick');
    const stick = $('touch-stick');
    const maxR = 38;

    function updateStick(clientX, clientY) {
      const rect = joy.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      let dx = clientX - cx;
      let dy = clientY - cy;
      const dist = Math.hypot(dx, dy);
      if (dist > maxR) {
        dx = (dx / dist) * maxR;
        dy = (dy / dist) * maxR;
      }
      stick.style.transform = `translate(${dx}px, ${dy}px)`;
      touchMove.x = dx / maxR;
      touchMove.z = dy / maxR;
    }

    joy.addEventListener('pointerdown', e => {
      if (stickId !== null) return;
      stickId = e.pointerId;
      joy.setPointerCapture(e.pointerId);
      updateStick(e.clientX, e.clientY);
    });
    joy.addEventListener('pointermove', e => {
      if (e.pointerId !== stickId) return;
      updateStick(e.clientX, e.clientY);
    });
    const resetStick = e => {
      if (e.pointerId !== stickId) return;
      stickId = null;
      touchMove.x = 0;
      touchMove.z = 0;
      stick.style.transform = 'translate(0px, 0px)';
    };
    joy.addEventListener('pointerup', resetStick);
    joy.addEventListener('pointercancel', resetStick);
  }

  function triggerJump() {
    if (!state.started || state.modalOpen) return;
    if (isGrounded) {
      playerVelY = 9.2;
      isGrounded = false;
      window.HakkaAudio.playJump();
      // Check playground treasure jump step!
      if (state.activeTreasureQuest) {
        const step = state.activeTreasureQuest.steps[state.activeTreasureQuest.stepIdx];
        if (step && step.action === 'jump') {
          window.HakkaAudio.playSuccess();
          showToast('🦘 太棒了！完成了海陸腔「跳（tiau55）」動作！');
          advanceTreasureStep();
        }
      }
    }
  }

  function triggerNearestInteraction() {
    if (!state.started || state.modalOpen) return;
    if (!nearestTarget) {
      showToast('靠近發光物品、師長或寶箱再按互動，也可以直接點擊畫面上的物品喔！');
      return;
    }
    if (nearestTarget.userData.isNPC) interactWithNPC(nearestTarget);
    else if (nearestTarget.userData.isSoundObject) interactWithSoundObject(nearestTarget);
    else if (nearestTarget.userData.isTreasureChest) interactWithTreasureChest(nearestTarget);
  }

  function collides(x, z) {
    if (x < -76 || x > 76 || z < -48 || z > 58) return true;
    for (const c of world.colliders) {
      if (x > c.minX && x < c.maxX && z > c.minZ && z < c.maxZ) return true;
    }
    return false;
  }

  function updateCurrentZone() {
    const px = world.player.position.x;
    const pz = world.player.position.z;
    let best = QUEST_DATA.zones[0];
    let bestDist = Infinity;
    for (const z of QUEST_DATA.zones) {
      const d = Math.hypot(px - z.pos.x, pz - z.pos.z);
      if (d < bestDist) {
        bestDist = d;
        best = z;
      }
    }
    if (best && state.currentZoneId !== best.id) {
      state.currentZoneId = best.id;
    }
    $('zone-icon').textContent = best.icon;
    $('zone-name').textContent = best.name;
    $('zone-sub').textContent = best.hakkaTag;
  }

  function drawMinimap() {
    const canvas = $('minimap-canvas');
    if (!canvas || !world) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#dcfce7';
    ctx.fillRect(0, 0, w, h);

    const mapX = x => ((x + 80) / 160) * w;
    const mapZ = z => ((z + 52) / 112) * h;

    // Main building & playground footprints
    ctx.fillStyle = '#fde68a';
    ctx.fillRect(mapX(-48), mapZ(2), mapX(48) - mapX(-48), mapZ(22) - mapZ(2));
    ctx.fillStyle = '#4ade80';
    ctx.fillRect(mapX(-33), mapZ(-22), mapX(33) - mapX(-33), mapZ(-4) - mapZ(-22));

    // Zone NPCs (red/green dots) & Everyday Dialogue NPCs (sky-blue dots)
    QUEST_DATA.zones.forEach(z => {
      ctx.fillStyle = state.completedZones.includes(z.id) ? '#16a34a' : '#e11d48';
      ctx.beginPath();
      ctx.arc(mapX(z.npc.pos.x), mapZ(z.npc.pos.z), 4.0, 0, Math.PI * 2);
      ctx.fill();
    });
    (QUEST_DATA.dialogueNpcs || []).forEach(d => {
      ctx.fillStyle = state.completedDialogues.includes(d.id) ? '#16a34a' : '#0284c7';
      ctx.beginPath();
      ctx.arc(mapX(d.pos.x), mapZ(d.pos.z), 3.0, 0, Math.PI * 2);
      ctx.fill();
    });

    // Beacon target (yellow ring)
    if (world.beaconGroup.visible) {
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(mapX(world.beaconGroup.position.x), mapZ(world.beaconGroup.position.z), 6.5, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Player (blue dot)
    ctx.fillStyle = '#1d4ed8';
    ctx.beginPath();
    ctx.arc(mapX(world.player.position.x), mapZ(world.player.position.z), 5, 0, Math.PI * 2);
    ctx.fill();
  }

  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;

    if (world) {
      // Animate butterflies, clouds, sound objects
      world.butterflies.forEach(b => {
        const flap = Math.sin(t * 14 + b.mesh.userData.phase) * 0.55;
        b.mesh.userData.leftWing.rotation.y = flap;
        b.mesh.userData.rightWing.rotation.y = -flap;
        if (!b.giant) {
          const ang = t * b.speed + b.mesh.userData.phase;
          b.mesh.position.x = b.basePos.x + Math.cos(ang) * b.radius;
          b.mesh.position.z = b.basePos.z + Math.sin(ang) * b.radius;
          b.mesh.position.y = b.basePos.y + Math.sin(t * 3 + b.mesh.userData.phase) * 0.35;
          b.mesh.rotation.y = -ang;
        }
      });
      world.clouds.forEach(c => {
        c.position.x += dt * 0.7;
        if (c.position.x > 95) c.position.x = -95;
      });
      world.soundObjects.forEach(obj => {
        obj.position.y = obj.userData.baseY + Math.sin(t * 2.6 + obj.userData.phase) * 0.14;
        obj.rotation.y += dt * 0.9;
      });
      if (world.beaconGroup.visible) {
        world.beaconGroup.rotation.y += dt * 1.1;
      }

      // Player movement
      if (state.started && !state.modalOpen) {
        let inX = touchMove.x;
        let inZ = touchMove.z;
        if (keys['KeyW'] || keys['ArrowUp']) inZ -= 1;
        if (keys['KeyS'] || keys['ArrowDown']) inZ += 1;
        if (keys['KeyA'] || keys['ArrowLeft']) inX -= 1;
        if (keys['KeyD'] || keys['ArrowRight']) inX += 1;

        const mag = Math.hypot(inX, inZ);
        const isRunning = runActive || keys['ShiftLeft'] || keys['ShiftRight'];
        const speed = isRunning ? 14.5 : 9.2;

        if (mag > 0.08) {
          const nx = inX / Math.max(1, mag);
          const nz = inZ / Math.max(1, mag);
          const sinY = Math.sin(cameraYaw);
          const cosY = Math.cos(cameraYaw);
          const moveX = (nx * cosY + nz * sinY) * speed * dt;
          const moveZ = (-nx * sinY + nz * cosY) * speed * dt;

          const cur = world.player.position;
          if (!collides(cur.x + moveX, cur.z)) cur.x += moveX;
          if (!collides(cur.x, cur.z + moveZ)) cur.z += moveZ;

          const targetAngle = Math.atan2(moveX, moveZ);
          world.player.rotation.y = targetAngle;

          walkCycle += dt * (isRunning ? 13 : 9);
          const swing = Math.sin(walkCycle) * 0.55;
          const p = world.player.userData.parts;
          p.leftLeg.rotation.x = swing;
          p.rightLeg.rotation.x = -swing;
          p.leftArm.rotation.x = -swing * 0.8;
          p.rightArm.rotation.x = swing * 0.8;

          stepCooldown -= dt;
          if (stepCooldown <= 0 && isGrounded) {
            window.HakkaAudio.playStep();
            stepCooldown = isRunning ? 0.28 : 0.42;
          }
        } else {
          const p = world.player.userData.parts;
          p.leftLeg.rotation.x *= 0.82;
          p.rightLeg.rotation.x *= 0.82;
          p.leftArm.rotation.x *= 0.82;
          p.rightArm.rotation.x *= 0.82;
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

        // Nearest interactable detection
        const pPos = world.player.position;
        let best = null;
        let bestD = 4.6;
        [...world.npcs, ...world.soundObjects, ...world.treasureChests].forEach(item => {
          const d = Math.hypot(pPos.x - item.position.x, pPos.z - item.position.z);
          if (d < bestD) {
            bestD = d;
            best = item;
          }
        });
        nearestTarget = best;
        const prompt = $('interaction-prompt');
        if (best) {
          prompt.classList.remove('hidden');
          if (best.userData.isNPC) {
            $('interaction-text').textContent = `與「${best.userData.title}」交談`;
          } else if (best.userData.isTreasureChest) {
            $('interaction-text').textContent = '打開聲音寶箱';
          } else {
            const v = vocabMap.get(best.userData.vocabId);
            $('interaction-text').textContent = `聽客語：${v ? v.icon + ' ' + (state.showHakka ? v.hakka : '聲音碎片') : '物品'}`;
          }
        } else {
          prompt.classList.add('hidden');
        }

        updateCurrentZone();
        drawMinimap();
      }

      // Smooth third-person camera
      const target = world.player.position;
      const camX = target.x + Math.sin(cameraYaw) * Math.cos(cameraPitch) * cameraDist;
      const camY = target.y + 2.4 + Math.sin(cameraPitch) * cameraDist;
      const camZ = target.z + Math.cos(cameraYaw) * Math.cos(cameraPitch) * cameraDist;
      camera.position.lerp(new THREE.Vector3(camX, camY, camZ), 0.16);
      camera.lookAt(target.x, target.y + 1.8, target.z);
    }

    renderer.render(scene, camera);
  }

  // ---------- UI Wiring ----------
  function bindUI() {
    // Title screen mode cards
    document.querySelectorAll('.mode-card').forEach(card => {
      card.onclick = () => {
        document.querySelectorAll('.mode-card').forEach(c => c.classList.remove('active'));
        card.classList.add('active');
        applyModePreset(card.dataset.mode);
      };
    });

    $('btn-start-game').onclick = () => startGame(false);
    $('btn-continue-game').onclick = () => startGame(true);

    // Quick display toggles
    $('tog-hakka').onclick = () => { state.showHakka = !state.showHakka; syncDisplayToggleUI(); saveProgress(); };
    $('tog-pinyin').onclick = () => { state.showPinyin = !state.showPinyin; syncDisplayToggleUI(); saveProgress(); };
    $('tog-zh').onclick = () => { state.showZh = !state.showZh; syncDisplayToggleUI(); saveProgress(); };

    // Sound card
    $('btn-sc-replay').onclick = () => {
      if (state.soundCardVocabId) playVocabWithNotice(vocabMap.get(state.soundCardVocabId));
    };
    $('btn-sc-close').onclick = () => $('sound-card').classList.add('hidden');

    // HUD toolbar
    $('btn-open-codex').onclick = openCodexModal;
    $('btn-random-mission').onclick = startRandomMission;
    $('btn-open-map').onclick = openMapModal;
    $('btn-toggle-sound').onclick = () => {
      const next = !window.HakkaAudio.isEnabled();
      window.HakkaAudio.setEnabled(next);
      $('btn-toggle-sound').textContent = next ? '🔊' : '🔇';
    };
    $('btn-open-settings').onclick = () => {
      syncDisplayToggleUI();
      openModal('settings-modal');
    };

    // Action buttons
    $('btn-action-jump').onclick = triggerJump;
    $('btn-action-interact').onclick = triggerNearestInteraction;
    $('btn-action-run').onclick = () => {
      runActive = !runActive;
      $('btn-action-run').classList.toggle('active-run', runActive);
    };

    // Modal close buttons
    $('btn-dlg-close').onclick = () => closeModal('dialogue-modal');
    document.querySelectorAll('[data-close]').forEach(btn => {
      btn.onclick = () => closeModal(btn.dataset.close);
    });

    // Codex tabs
    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.onclick = () => {
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const target = btn.dataset.tab;
        ['all', 'pending', 'license'].forEach(t => {
          $('codex-tab-' + t).classList.toggle('hidden', t !== target);
        });
      };
    });

    // Map QR copy
    $('btn-copy-qr-url').onclick = () => {
      const input = $('qr-url-input');
      input.select();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(input.value).then(() => {
          $('qr-copy-status').textContent = '✅ 已複製！可貼到 QR Code 產生器製作成校園海報。';
        }).catch(() => {
          $('qr-copy-status').textContent = '請手動複製上方網址。';
        });
      } else {
        document.execCommand('copy');
        $('qr-copy-status').textContent = '✅ 已複製！';
      }
    };

    // Settings
    document.querySelectorAll('[data-set-mode]').forEach(btn => {
      btn.onclick = () => { applyModePreset(btn.dataset.setMode); saveProgress(); showToast(`已切換為：${QUEST_DATA.modes[state.mode].label}`); };
    });
    document.querySelectorAll('[data-set-dialect]').forEach(btn => {
      btn.onclick = () => {
        state.dialect = btn.dataset.setDialect;
        window.HakkaAudio.setDialect(state.dialect);
        syncDisplayToggleUI();
        saveProgress();
        showToast(state.dialect === 'sixian' ? '已切換為四縣腔（未匯入音檔的詞條將自動以海陸腔原音播放）' : '已切換為海陸腔（南和國小主推腔調）');
      };
    });
    document.querySelectorAll('[data-set-rate]').forEach(btn => {
      btn.onclick = () => {
        state.speechRate = Number(btn.dataset.setRate);
        window.HakkaAudio.setPlaybackRate(state.speechRate);
        syncDisplayToggleUI();
      };
    });
    $('btn-toggle-joystick').onclick = () => {
      document.documentElement.classList.toggle('force-joystick');
    };
    $('btn-reset-save').onclick = () => {
      if (confirm('確定要清除本機儲存的好客聲音圖鑑與任務進度嗎？')) {
        clearProgress();
        window.location.reload();
      }
    };

    // Keyboard controls
    window.addEventListener('keydown', e => {
      keys[e.code] = true;
      if (!state.started) return;
      if (e.code === 'Space' && !state.modalOpen) {
        e.preventDefault();
        triggerJump();
      } else if (e.code === 'KeyE' && !state.modalOpen) {
        triggerNearestInteraction();
      } else if (e.code === 'KeyC' && !state.modalOpen) {
        openCodexModal();
      } else if (e.code === 'KeyM' && !state.modalOpen) {
        openMapModal();
      } else if (e.code === 'Escape' && state.modalOpen) {
        ['dialogue-modal', 'codex-modal', 'map-modal', 'settings-modal'].forEach(closeModal);
      }
    });
    window.addEventListener('keyup', e => { keys[e.code] = false; });
  }

  function startGame(isContinue) {
    const avatarInput = document.querySelector('input[name="avatar-style"]:checked');
    const dialectInput = document.querySelector('input[name="dialect-style"]:checked');

    if (isContinue) {
      const saved = loadProgress();
      if (saved) {
        state.avatarStyle = saved.avatarStyle || 'boy';
        state.dialect = saved.dialect || 'hailu';
        state.unlockedIds = Array.isArray(saved.unlockedIds) ? saved.unlockedIds : [];
        state.completedZones = Array.isArray(saved.completedZones) ? saved.completedZones : [];
        state.completedDialogues = Array.isArray(saved.completedDialogues) ? saved.completedDialogues : [];
        applyModePreset(saved.mode || 'beginner');
        if (typeof saved.showHakka === 'boolean') state.showHakka = saved.showHakka;
        if (typeof saved.showPinyin === 'boolean') state.showPinyin = saved.showPinyin;
        if (typeof saved.showZh === 'boolean') state.showZh = saved.showZh;
      }
    } else {
      state.avatarStyle = avatarInput ? avatarInput.value : 'boy';
      state.dialect = dialectInput ? dialectInput.value : 'hailu';
    }

    window.HakkaAudio.setDialect(state.dialect);
    world.player = window.HakkaWorld.setPlayerAvatar(scene, world.player, state.avatarStyle);

    // Apply URL deep-link (?scene=farm&mode=listening&dialect=hailu)
    const params = new URLSearchParams(window.location.search);
    const urlMode = params.get('mode');
    if (urlMode && QUEST_DATA.modes[urlMode]) applyModePreset(urlMode);
    const urlDialect = params.get('dialect');
    if (urlDialect === 'hailu' || urlDialect === 'sixian') {
      state.dialect = urlDialect;
      window.HakkaAudio.setDialect(urlDialect);
    }
    const urlScene = params.get('scene');
    if (urlScene && zoneMap.has(urlScene)) {
      teleportToZone(urlScene);
    }

    state.started = true;
    $('title-screen').classList.add('hidden');
    $('hud').classList.remove('hidden');
    syncDisplayToggleUI();
    updateHUDProgress();
    saveProgress();

    // Play welcoming "來尞" (loi55 liau33) Hailu Hakka greeting!
    const welcomeV = vocabMap.get('loi_liau');
    if (welcomeV) {
      setTimeout(() => {
        playVocabWithNotice(welcomeV);
        showSoundCard(welcomeV);
      }, 350);
    }
  }

  // ---------- Bootstrap ----------
  async function boot() {
    await loadGameData();
    initThree();
    setupTouchJoystick();
    bindUI();

    const saved = loadProgress();
    if (saved && ((saved.unlockedIds && saved.unlockedIds.length) || (saved.completedZones && saved.completedZones.length))) {
      $('btn-continue-game').classList.remove('hidden');
    }

    // If URL explicitly requests a scene (QR code scan), pre-highlight it on the start button
    const params = new URLSearchParams(window.location.search);
    const urlScene = params.get('scene');
    if (urlScene && zoneMap.has(urlScene)) {
      const z = zoneMap.get(urlScene);
      $('btn-start-game').textContent = `🎵 直接進入「${z.name}」找回客家聲音`;
    }

    animate();
  }

  boot().catch(err => {
    alert('遊戲初始化失敗：' + err.message);
  });
})();
