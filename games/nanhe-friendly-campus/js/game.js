/**
 * js/game.js
 * Free-Exploration, Multi-Structure Random & Custom Campus RPG Engine
 * for 《南和友善校園大冒險》
 *
 * - NO forced glowing GPS trail! Players read clues & explore Nanhe campus freely.
 * - Optional 5-second "💡 提示" button if younger students want a gentle direction nudge.
 * - 4 Diverse Quest Structures: abc_chain, direct_encounter, clue_search, choose_helper.
 * - Random Adventure Mode (different every session!) + Custom Mode (pick grade/type/quest).
 */
(function () {
  const FW = window.CAMPUS_FRAMEWORK;
  const EV = window.HERO_EVENTS;
  const STORAGE_KEY = "nanhe_friendly_campus_rpg_v3";

  const MECHANIC_LABELS = {
    branching_story: "🎭 故事分支對話",
    fair_assign: "⚖️ 公平任務分配",
    traffic_cross: "🚦 交通實境模擬",
    hazard_spotter: "🔍 安全辨識找找看",
    sequence_order: "🧩 行動順序排列",
    emotion_workshop: "💛 情緒調節工坊",
    campus_clue_hunt: "🧭 校園探索任務"
  };

  const GRADE_LABELS = { all: "全部年級", low: "低年級", mid: "中年級", high: "高年級" };

  // =========================================================================
  // PERSISTENT PROGRESS (localStorage only — NO login, NO PII)
  // =========================================================================
  function defaultProgress() {
    return {
      playerName: "南和友善小尖兵",
      badges: {},
      selPoints: {
        self_awareness: 0,
        self_management: 0,
        social_awareness: 0,
        relationship: 0,
        responsible_decision: 0
      },
      items: [],
      completedQuests: [],
      completedEvents: {}
    };
  }

  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultProgress();
      const parsed = JSON.parse(raw);
      return Object.assign(defaultProgress(), parsed, {
        selPoints: Object.assign(defaultProgress().selPoints, parsed.selPoints || {})
      });
    } catch (_) {
      return defaultProgress();
    }
  }

  function saveProgress() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(progress)); } catch (_) {}
  }

  let progress = loadProgress();

  // =========================================================================
  // RUNTIME STATE
  // =========================================================================
  const state = {
    mode: "title", // title | playing | modal
    playMode: "random", // random | custom
    filterGrade: "all",
    filterQuestType: "all",

    playerPos: new THREE.Vector3(0, 0, 7.5),
    playerYaw: Math.PI,
    velY: 0,
    jumpOffset: 0,
    walkCycle: 0,
    camYaw: 0,
    camPitch: 0.56,
    camDist: 13.5,

    activeQuest: FW.RPG_QUESTS[0],
    questStage: "A", // For abc_chain: "A"|"B"|"C"; for others: "active"
    collectedClues: new Set(),
    hintTimer: 0, // > 0 ONLY when player explicitly presses "💡 提示 (5秒)"!

    nearbyTarget: null,
    codexTab: "badges"
  };

  const keys = {};
  const joystick = { id: null, x: 0, z: 0 };
  const orbit = { id: null, x: 0, y: 0 };
  const coarseInput = window.matchMedia("(any-pointer: coarse)");
  const isTouchFirst = () => coarseInput.matches;

  // =========================================================================
  // THREE.JS SCENE SETUP
  // =========================================================================
  const container = document.getElementById("game-container");
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xbce7ff);
  scene.fog = new THREE.Fog(0xdaf2ff, 65, 160);

  const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 240);
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isTouchFirst() ? 1.5 : 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  container.appendChild(renderer.domElement);

  scene.add(new THREE.HemisphereLight(0xffffff, 0xb8e4a8, 0.92));
  const sunLight = new THREE.DirectionalLight(0xfff9ec, 0.85);
  sunLight.position.set(35, 62, 32);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.width = 2048;
  sunLight.shadow.mapSize.height = 2048;
  sunLight.shadow.camera.near = 5;
  sunLight.shadow.camera.far = 165;
  sunLight.shadow.camera.left = -55;
  sunLight.shadow.camera.right = 55;
  sunLight.shadow.camera.top = 55;
  sunLight.shadow.camera.bottom = -55;
  scene.add(sunLight);

  const campus = window.HeroCampus.buildFriendlyCampus(scene);
  const playerChar = window.HeroCampus.createCharacter({
    isPlayer: true,
    shirtColor: 0x2563eb,
    pantsColor: 0x1e3a5f
  });
  scene.add(playerChar.root);

  // =========================================================================
  // CONFETTI & BIG CELEBRATION BANNER
  // =========================================================================
  const confettiCanvas = document.getElementById("fx-confetti");
  const confettiCtx = confettiCanvas.getContext("2d");
  let confettiPieces = [];

  function resizeConfetti() {
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
  }
  resizeConfetti();

  function launchConfetti() {
    const colors = ["#f59e0b", "#2563eb", "#10b981", "#ec4899", "#8b5cf6", "#facc15"];
    for (let i = 0; i < 85; i++) {
      confettiPieces.push({
        x: Math.random() * confettiCanvas.width,
        y: -20 - Math.random() * 140,
        vx: (Math.random() - 0.5) * 4,
        vy: 3.5 + Math.random() * 4.5,
        size: 8 + Math.random() * 7,
        rot: Math.random() * Math.PI,
        vrot: (Math.random() - 0.5) * 0.25,
        color: colors[i % colors.length],
        life: 1.0
      });
    }
  }

  function updateConfetti() {
    if (confettiPieces.length === 0) return;
    confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    for (let i = confettiPieces.length - 1; i >= 0; i--) {
      const c = confettiPieces[i];
      c.x += c.vx;
      c.y += c.vy;
      c.rot += c.vrot;
      c.life -= 0.008;
      if (c.y > confettiCanvas.height + 30 || c.life <= 0) {
        confettiPieces.splice(i, 1);
      } else {
        confettiCtx.save();
        confettiCtx.translate(c.x, c.y);
        confettiCtx.rotate(c.rot);
        confettiCtx.globalAlpha = Math.min(1, c.life * 2);
        confettiCtx.fillStyle = c.color;
        confettiCtx.fillRect(-c.size / 2, -c.size / 3, c.size, c.size * 0.65);
        confettiCtx.restore();
      }
    }
    if (confettiPieces.length === 0) confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
  }

  const elBigBanner = document.getElementById("big-banner");
  let bannerTimer = null;
  function showBigBanner(icon, title, sub, durationMs) {
    document.getElementById("big-banner-icon").textContent = icon;
    document.getElementById("big-banner-title").textContent = title;
    document.getElementById("big-banner-sub").textContent = sub;
    elBigBanner.classList.remove("hidden");
    clearTimeout(bannerTimer);
    bannerTimer = setTimeout(() => elBigBanner.classList.add("hidden"), durationMs || 2100);
  }

  // =========================================================================
  // DOM REFERENCES
  // =========================================================================
  const elTitle = document.getElementById("title-screen");
  const elHud = document.getElementById("hud");
  const elScenarioModal = document.getElementById("scenario-modal");
  const elInfoModal = document.getElementById("info-modal");
  const elQuestModal = document.getElementById("quest-modal");
  const elCodexModal = document.getElementById("codex-modal");
  const elDeckModal = document.getElementById("deck-modal");
  const elQrModal = document.getElementById("qr-modal");

  const elPlayerNameInput = document.getElementById("player-name-input");
  const elFilterMode = document.getElementById("filter-mode");
  const elFilterGrade = document.getElementById("filter-grade");
  const elFilterQuestType = document.getElementById("filter-quest-type");

  const elHudQuestType = document.getElementById("hud-quest-type");
  const elHudProgressChips = document.getElementById("hud-progress-chips");
  const elHudQuestTitle = document.getElementById("hud-quest-title");
  const elHudQuestStep = document.getElementById("hud-quest-step");
  const elHudBadgeCount = document.getElementById("hud-badge-count");

  const elToast = document.getElementById("feedback-toast");
  const elToastIcon = document.getElementById("feedback-icon");
  const elToastText = document.getElementById("feedback-text");
  const elInteractPrompt = document.getElementById("interact-prompt");
  const elInteractText = document.getElementById("interact-prompt-text");

  const minimapCanvas = document.getElementById("minimap-canvas");
  const minimapCtx = minimapCanvas.getContext("2d");

  let toastTimer = null;
  function showToast(text, type, icon) {
    elToastIcon.textContent = icon || "✨";
    elToastText.textContent = text;
    elToast.className = "feedback-toast " + (type || "");
    elToast.classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => elToast.classList.add("hidden"), 3600);
  }

  // =========================================================================
  // MULTI-STRUCTURE QUEST ENGINE (4 TYPES + RANDOMIZATION)
  // =========================================================================
  function getEligibleQuests() {
    let list = FW.RPG_QUESTS.filter((q) => {
      if (state.filterGrade !== "all" && !q.grades.includes(state.filterGrade)) return false;
      if (state.filterQuestType !== "all" && q.questType !== state.filterQuestType) return false;
      return true;
    });
    return list.length > 0 ? list : FW.RPG_QUESTS;
  }

  function pickRandomQuest(excludeId) {
    const pool = getEligibleQuests();
    const uncompleted = pool.filter((q) => !progress.completedQuests.includes(q.id) && q.id !== excludeId);
    const candidates = uncompleted.length > 0 ? uncompleted : pool.filter((q) => q.id !== excludeId);
    const finalPool = candidates.length > 0 ? candidates : pool;
    return finalPool[Math.floor(Math.random() * finalPool.length)];
  }

  /** Used ONLY when player explicitly taps the optional 5-second Hint button! */
  function getHintTargetWorldPos() {
    const q = state.activeQuest;
    if (!q) return null;
    if (q.questType === "abc_chain") {
      if (state.questStage === "A") return campus.npcMap[q.stepA.npcId]?.char.root.position.clone() || null;
      if (state.questStage === "B") return new THREE.Vector3(q.stepB.x, q.stepB.y, q.stepB.z);
      if (state.questStage === "C") return campus.npcMap[q.stepC.npcId]?.char.root.position.clone() || null;
    } else if (q.questType === "direct_encounter") {
      return campus.npcMap[q.npcId]?.char.root.position.clone() || null;
    } else if (q.questType === "clue_search") {
      const nextOrb = campus.getClueOrbs().find((o) => !o.collected);
      return nextOrb ? nextOrb.group.position.clone() : null;
    } else if (q.questType === "choose_helper") {
      return campus.npcMap[q.targetNpcId]?.char.root.position.clone() || null;
    }
    return null;
  }

  function syncQuestUI() {
    const q = state.activeQuest;
    elHudQuestType.textContent = FW.QUEST_TYPE_LABELS[q.questType] || "✨ 校園任務";
    elHudQuestTitle.textContent = q.title;
    elHudProgressChips.innerHTML = "";

    // Clear 3D mission props before re-applying for current quest
    campus.setPickupVisual(false);
    campus.setClueOrbs([]);

    if (q.questType === "abc_chain") {
      const order = { A: 0, B: 1, C: 2 };
      const cur = order[state.questStage];
      ["A 獲訊", "B 取寶", "C 解決"].forEach((lbl, idx) => {
        const span = document.createElement("span");
        span.className = "abc-dot" + (idx < cur ? " done" : idx === cur ? " active" : "");
        span.textContent = lbl;
        elHudProgressChips.appendChild(span);
      });
      if (state.questStage === "A") {
        elHudQuestStep.textContent = q.stepA.clue;
      } else if (state.questStage === "B") {
        elHudQuestStep.textContent = q.stepB.clue;
        const item = FW.getItem(q.stepB.itemId);
        campus.setPickupVisual(true, q.stepB.x, q.stepB.y, q.stepB.z, item ? item.name : "任務寶物");
      } else {
        elHudQuestStep.textContent = q.stepC.clue;
      }
    } else if (q.questType === "direct_encounter") {
      elHudProgressChips.innerHTML = `<span class="abc-dot active">⚡ 現場處理</span>`;
      elHudQuestStep.textContent = q.clue;
    } else if (q.questType === "clue_search") {
      const total = q.clues.length;
      const got = state.collectedClues.size;
      elHudProgressChips.innerHTML = `<span class="abc-dot active">🔍 線索 ${got} / ${total}</span>`;
      elHudQuestStep.textContent = q.clue;
      campus.setClueOrbs(q.clues);
      campus.getClueOrbs().forEach((o) => {
        if (state.collectedClues.has(o.idx)) {
          o.collected = true;
          o.group.visible = false;
        }
      });
    } else if (q.questType === "choose_helper") {
      elHudProgressChips.innerHTML = `<span class="abc-dot active">🧠 動腦找對人</span>`;
      elHudQuestStep.textContent = q.clue;
    }

    const unlocked = Object.keys(progress.badges).filter((k) => progress.badges[k] > 0).length;
    elHudBadgeCount.textContent = `${unlocked}/${FW.BADGES.length}`;
  }

  function startQuest(questObj, announce) {
    state.activeQuest = questObj;
    state.questStage = questObj.questType === "abc_chain" ? "A" : "active";
    state.collectedClues = new Set();
    state.hintTimer = 0; // Always start with FREE exploration (no glowing GPS trail!)
    campus.beaconGroup.visible = false;
    syncQuestUI();
    if (announce) {
      showBigBanner("🧭", FW.QUEST_TYPE_LABELS[questObj.questType], questObj.title, 2000);
    }
  }

  function activateBriefHint() {
    if (!canControl()) return;
    const t = getHintTargetWorldPos();
    if (!t) return;
    state.hintTimer = 5.0; // 5-second temporary direction hint only!
    const dx = state.playerPos.x - t.x;
    const dz = state.playerPos.z - t.z;
    state.camYaw = Math.atan2(dx, dz);
    window.HeroAudio.playTap();
    showToast("💡 已開啟 5 秒方向指引！看清楚方向後就自己出發探索吧！", "", "💡");
  }

  // =========================================================================
  // MODALS
  // =========================================================================
  function isAnyModalOpen() {
    return (
      !elScenarioModal.classList.contains("hidden") ||
      !elInfoModal.classList.contains("hidden") ||
      !elQuestModal.classList.contains("hidden") ||
      !elCodexModal.classList.contains("hidden") ||
      !elDeckModal.classList.contains("hidden") ||
      !elQrModal.classList.contains("hidden")
    );
  }

  function closeAllModals() {
    elScenarioModal.classList.add("hidden");
    elInfoModal.classList.add("hidden");
    elQuestModal.classList.add("hidden");
    elCodexModal.classList.add("hidden");
    elDeckModal.classList.add("hidden");
    elQrModal.classList.add("hidden");
    if (state.mode === "modal") state.mode = "playing";
  }

  function showInfoModal({ badge, title, bodyHtml, actions }) {
    resetControls();
    if (state.mode === "playing") state.mode = "modal";
    document.getElementById("info-modal-badge").textContent = badge || "✨ 校園訊息";
    document.getElementById("info-modal-title").textContent = title || "";
    document.getElementById("info-modal-body").innerHTML = bodyHtml || "";
    const actBox = document.getElementById("info-modal-actions");
    actBox.innerHTML = "";
    (actions || [{ label: "我知道了，繼續探索！", cls: "btn-primary", onClick: closeAllModals }]).forEach((a) => {
      const btn = document.createElement("button");
      btn.className = a.cls || "btn-primary";
      btn.textContent = a.label;
      btn.addEventListener("click", () => {
        window.HeroAudio.playTap();
        a.onClick();
      });
      actBox.appendChild(btn);
    });
    elInfoModal.classList.remove("hidden");
  }

  // =========================================================================
  // INTERACTIONS FOR ALL 4 QUEST STRUCTURES
  // =========================================================================
  function triggerInteract() {
    if (state.mode !== "playing" || isAnyModalOpen()) return;
    const t = state.nearbyTarget;
    if (!t) {
      showToast("附近沒有可以對話的師長或道具喔！仔細讀左上角線索到處逛逛吧！", "", "👀");
      return;
    }

    const q = state.activeQuest;

    // 1. ABC Chain Step B Pickup
    if (t.type === "pickup" && q.questType === "abc_chain" && state.questStage === "B") {
      completeAbcStepB(q);
      return;
    }

    // 2. NPC Interaction
    if (t.type === "npc") {
      const npcCfg = t.ref.cfg;

      // Case A: abc_chain
      if (q.questType === "abc_chain") {
        if (state.questStage === "A" && q.stepA.npcId === npcCfg.id) {
          window.HeroAudio.playPortalEnter();
          showInfoModal({
            badge: `🔗 連鎖任務｜步驟 A（${npcCfg.location}）`,
            title: q.stepA.dialogueTitle,
            bodyHtml: `<p>${q.stepA.dialogueText}</p>`,
            actions: [
              {
                label: "🏃 收到線索！自己去找寶物道具",
                cls: "btn-primary",
                onClick: () => {
                  state.questStage = "B";
                  state.hintTimer = 0;
                  syncQuestUI();
                  closeAllModals();
                  showToast(`任務更新：前往【${q.stepB.locName}】找找寶物吧！`, "good", "🎁");
                }
              }
            ]
          });
          return;
        }
        if (state.questStage === "C" && q.stepC.npcId === npcCfg.id) {
          const ev = EV.getById(q.eventId);
          if (ev) { openScenario(ev, q); return; }
        }
      }

      // Case B: direct_encounter
      if (q.questType === "direct_encounter" && q.npcId === npcCfg.id) {
        const ev = EV.getById(q.eventId);
        if (ev) {
          window.HeroAudio.playPortalEnter();
          showInfoModal({
            badge: `⚡ 現場突發事件｜${npcCfg.location}`,
            title: q.title,
            bodyHtml: `<p>${q.introText}</p>`,
            actions: [
              {
                label: "✨ 立刻進入情境處理！",
                cls: "btn-primary",
                onClick: () => { closeAllModals(); openScenario(ev, q); }
              }
            ]
          });
          return;
        }
      }

      // Case C: choose_helper (DEDUCTION!)
      if (q.questType === "choose_helper") {
        if (npcCfg.id === q.targetNpcId) {
          const ev = EV.getById(q.eventId);
          window.HeroAudio.playSuccess();
          campus.spawnBurst(npcCfg, 0x10b981);
          showInfoModal({
            badge: `🧠 推理成功！找對協助者`,
            title: `${npcCfg.label}（${npcCfg.location}）`,
            bodyHtml: `<p>${q.rightText}</p>`,
            actions: [
              {
                label: "✨ 開始進行安全挑戰！",
                cls: "btn-primary",
                onClick: () => { closeAllModals(); if (ev) openScenario(ev, q); }
              }
            ]
          });
          return;
        } else {
          // Gentle, encouraging redirection without giving away a GPS line!
          window.HeroAudio.playGentleTip();
          const hint = (q.wrongHints && q.wrongHints[npcCfg.id]) || q.wrongHints.default;
          showInfoModal({
            badge: `💬 ${npcCfg.label} 的貼心指引`,
            title: `我是${npcCfg.title}（${npcCfg.roleHint}）`,
            bodyHtml: `<p>「${hint}」</p>`,
            actions: [{ label: "謝謝提示！我再去校園找找看", cls: "btn-primary", onClick: closeAllModals }]
          });
          return;
        }
      }

      // General friendly campus greeting
      window.HeroAudio.playTap();
      showInfoModal({
        badge: `🏫 南和國小｜${npcCfg.location}`,
        title: npcCfg.label,
        bodyHtml: `<p>「${npcCfg.greeting}」</p><p style="color:#435a75;font-size:16px;">📌 角色專長：${npcCfg.roleHint}</p>`,
        actions: [{ label: "謝謝！繼續自由探索", cls: "btn-primary", onClick: closeAllModals }]
      });
    }
  }

  function completeAbcStepB(q) {
    const item = FW.getItem(q.stepB.itemId);
    if (item && !progress.items.includes(item.id)) {
      progress.items.push(item.id);
      saveProgress();
    }
    campus.spawnBurst(new THREE.Vector3(q.stepB.x, q.stepB.y, q.stepB.z), 0xffb703);
    window.HeroAudio.playSuccess();
    state.questStage = "C";
    state.hintTimer = 0;
    syncQuestUI();

    showBigBanner(item ? item.icon : "🎁", "找到寶物道具！", item ? item.name : "任務道具", 1900);
    setTimeout(() => {
      showInfoModal({
        badge: `🎁 步驟 B 尋寶成功｜${q.stepB.locName}`,
        title: `取得【${item ? item.icon + " " + item.name : "任務道具"}】！`,
        bodyHtml: `<p>${q.stepB.pickupText}</p>`,
        actions: [{ label: "✨ 帶著道具出發去完成任務！", cls: "btn-primary", onClick: closeAllModals }]
      });
    }, 600);
  }

  // =========================================================================
  // SCENARIO ENGINE (ONE CLEAR STEP AT A TIME)
  // =========================================================================
  function awardCompletion(ev, questObj, outcomeText) {
    progress.badges[ev.badgeId] = (progress.badges[ev.badgeId] || 0) + 1;
    (ev.selSkills || []).forEach((sId) => {
      progress.selPoints[sId] = (progress.selPoints[sId] || 0) + 1;
    });
    if (questObj && !progress.completedQuests.includes(questObj.id)) {
      progress.completedQuests.push(questObj.id);
    }
    progress.completedEvents[ev.id] = {
      count: (progress.completedEvents[ev.id]?.count || 0) + 1,
      lastEnding: outcomeText || ev.data.wisdomSummary || ev.data.successFeedback || "完成任務！"
    };
    saveProgress();
    syncQuestUI();
    launchConfetti();
    campus.spawnBurst(state.playerPos, 0x10b981);
    window.HeroAudio.playSuccess();
  }

  function openScenario(ev, questObj) {
    resetControls();
    state.mode = "modal";
    window.HeroAudio.playPortalEnter();

    const topic = FW.getTopic(ev.topicId);
    const badge = FW.getBadge(ev.badgeId);
    const selNames = (ev.selSkills || []).map((id) => FW.getSel(id).name).join("・");

    document.getElementById("sc-modal-tags").innerHTML = `
      <span class="sc-tag">${topic.icon} ${topic.name}</span>
      <span class="sc-tag">${MECHANIC_LABELS[ev.interactiveType] || "✨ 互動任務"}</span>
      <span class="sc-tag">💛 SEL：${selNames}</span>
    `;
    document.getElementById("sc-modal-title").textContent = ev.title;
    document.getElementById("sc-modal-summary").textContent = ev.summary;

    const stage = document.getElementById("sc-interactive-stage");
    stage.innerHTML = "";

    const finishScenarioUI = (outcomeText) => {
      awardCompletion(ev, questObj, outcomeText);
      stage.innerHTML = "";
      const box = document.createElement("div");
      box.className = "wisdom-box";
      const tipText = ev.data.wisdomSummary || ev.data.successFeedback || "";
      const showTip = tipText && tipText !== outcomeText;
      box.innerHTML = `
        <h3>🎉 太厲害了！任務圓滿完成！</h3>
        <p>${outcomeText}</p>
        ${showTip ? `<p style="font-weight:900;color:#1e40af;">💡 友善小錦囊：${tipText}</p>` : ""}
        <div class="reward-pills">
          <span class="reward-pill">${badge.icon} 獲得【${badge.name}】</span>
          ${(ev.selSkills || []).map((s) => `<span class="reward-pill">💛 ${FW.getSel(s).name} +1</span>`).join("")}
        </div>
      `;

      const actWrap = document.createElement("div");
      actWrap.style.cssText = "display:flex;gap:10px;flex-wrap:wrap;";

      const btnNext = document.createElement("button");
      btnNext.className = "btn-primary btn-lg";
      btnNext.textContent = "🎲 領取徽章！隨機開啟下一個新任務";
      btnNext.addEventListener("click", () => {
        closeAllModals();
        const nextQ = pickRandomQuest(questObj ? questObj.id : state.activeQuest.id);
        startQuest(nextQ, false);
        showBigBanner(badge.icon, `獲得 ${badge.name}！`, `下一個隨機任務：${nextQ.title}`, 2500);
      });

      const btnPick = document.createElement("button");
      btnPick.className = "btn-secondary btn-lg";
      btnPick.textContent = "🧭 自選下一個任務";
      btnPick.addEventListener("click", () => {
        closeAllModals();
        state.mode = "modal";
        renderQuestListModal();
        elQuestModal.classList.remove("hidden");
      });

      actWrap.append(btnNext, btnPick);
      box.appendChild(actWrap);
      stage.appendChild(box);
    };

    if (ev.interactiveType === "branching_story") renderBranchingStory(stage, ev, finishScenarioUI);
    else if (ev.interactiveType === "fair_assign") renderFairAssign(stage, ev, finishScenarioUI);
    else if (ev.interactiveType === "traffic_cross") renderTrafficCross(stage, ev, finishScenarioUI);
    else if (ev.interactiveType === "hazard_spotter") renderHazardSpotter(stage, ev, finishScenarioUI);
    else if (ev.interactiveType === "sequence_order") renderSequenceOrder(stage, ev, finishScenarioUI);
    else if (ev.interactiveType === "emotion_workshop") renderEmotionWorkshop(stage, ev, finishScenarioUI);
    else renderSimpleQuickStory(stage, ev, finishScenarioUI);

    elScenarioModal.classList.remove("hidden");
  }

  function renderSimpleQuickStory(stage, ev, onComplete) {
    const box = document.createElement("div");
    box.className = "story-dialogue-box";
    box.innerHTML = `<div class="story-speaker">🏫 校園友善任務</div><div class="story-text">${ev.data.brief || ev.summary}</div>`;
    stage.appendChild(box);
    const btn = document.createElement("button");
    btn.className = "btn-primary";
    btn.textContent = "✅ 我知道了！記住向信任的師長求助";
    btn.addEventListener("click", () => onComplete(ev.data.completeText || "遇到需要協助的狀況，隨時都能向師長與家人求助！"));
    stage.appendChild(btn);
  }

  function renderBranchingStory(stage, ev, onComplete) {
    let stepIdx = 0;
    function drawStep(prevReply) {
      stage.innerHTML = "";
      const step = ev.data.steps[stepIdx];
      if (prevReply) {
        const rep = document.createElement("div");
        rep.className = "story-dialogue-box";
        rep.style.borderColor = "#3b82f6";
        rep.style.background = "#eff6ff";
        rep.innerHTML = `<div class="story-speaker">✨ 故事發展</div><div class="story-text">${prevReply}</div>`;
        stage.appendChild(rep);
      }

      const dlg = document.createElement("div");
      dlg.className = "story-dialogue-box";
      dlg.innerHTML = `
        <div class="story-speaker">${ev.data.sceneEmoji || "💬"} ${step.speaker}</div>
        <div class="story-text">${step.text}</div>
      `;
      stage.appendChild(dlg);

      const list = document.createElement("div");
      list.className = "choice-list";
      step.choices.forEach((ch) => {
        const btn = document.createElement("button");
        btn.className = "choice-btn";
        btn.textContent = ch.label;
        btn.addEventListener("click", () => {
          if (ch.quality === "reflect") window.HeroAudio.playGentleTip();
          else window.HeroAudio.playTap();
          if (ch.ending) onComplete(ch.ending);
          else if (typeof ch.nextStep === "number" && ev.data.steps[ch.nextStep]) {
            stepIdx = ch.nextStep;
            drawStep(ch.reply);
          } else onComplete(ch.reply || ev.data.wisdomSummary);
        });
        list.appendChild(btn);
      });
      stage.appendChild(list);
    }
    drawStep(null);
  }

  function renderFairAssign(stage, ev, onComplete) {
    const d = ev.data;
    const p = document.createElement("p");
    p.style.cssText = "margin:0 0 12px;font-weight:900;font-size:18px;";
    p.textContent = d.prompt;
    stage.appendChild(p);

    const grid = document.createElement("div");
    grid.className = "assign-grid";

    const leftCol = document.createElement("div");
    d.characters.forEach((ch) => {
      const card = document.createElement("div");
      card.className = "char-card";
      card.innerHTML = `<div class="char-card-head">${ch.avatar} ${ch.name}</div><div class="char-card-trait">${ch.trait}</div>`;
      leftCol.appendChild(card);
    });

    const rightCol = document.createElement("div");
    const selects = {};
    d.tasks.forEach((task) => {
      const row = document.createElement("div");
      row.className = "task-assign-row";
      row.innerHTML = `<div style="font-weight:900;font-size:17px;">${task.label}</div>`;
      const sel = document.createElement("select");
      sel.innerHTML = `<option value="">-- 選擇最適合的夥伴 --</option>` +
        d.characters.map((c) => `<option value="${c.id}">${c.avatar} ${c.name}</option>`).join("");
      selects[task.id] = sel;
      row.appendChild(sel);
      rightCol.appendChild(row);
    });

    grid.append(leftCol, rightCol);
    stage.appendChild(grid);

    const feedback = document.createElement("div");
    feedback.style.cssText = "font-size:17px;font-weight:800;color:#b45309;margin-bottom:12px;";
    stage.appendChild(feedback);

    const btnCheck = document.createElement("button");
    btnCheck.className = "btn-primary btn-lg";
    btnCheck.textContent = "✅ 確認公平分工方案";
    btnCheck.addEventListener("click", () => {
      if (Object.values(selects).some((s) => !s.value)) {
        window.HeroAudio.playGentleTip();
        feedback.textContent = "💡 還有工作還沒分配喔，請幫每項工作都選一位夥伴！";
        return;
      }
      if (d.tasks.every((t) => selects[t.id].value === t.idealChar)) {
        onComplete(d.successFeedback);
      } else {
        window.HeroAudio.playGentleTip();
        feedback.textContent = "💡 " + (d.gentleHint || "再看看每位夥伴的專長與意願，打破刻板印象配對看看！");
      }
    });
    stage.appendChild(btnCheck);
  }

  function renderTrafficCross(stage, ev, onComplete) {
    let idx = 0;
    const steps = ev.data.steps;
    function drawStep() {
      stage.innerHTML = "";
      const st = steps[idx];
      const art = document.createElement("div");
      art.className = "traffic-stage-art";
      const leftIcon = st.visual === "red_light" ? "🔴🚶" : st.visual === "bus_turning" ? "🟢🚌↪️" : "🟢✋🚶";
      art.innerHTML = `<span>${leftIcon}</span><span class="traffic-zebra">|||| 斑馬線 ||||</span><span>🏫</span>`;
      stage.appendChild(art);

      const q = document.createElement("div");
      q.className = "story-dialogue-box";
      q.innerHTML = `<div class="story-speaker">🚦 第 ${idx + 1} / ${steps.length} 關</div><div class="story-text">${st.situation}</div>`;
      stage.appendChild(q);

      const msg = document.createElement("div");
      msg.style.cssText = "font-size:17px;font-weight:900;margin-bottom:12px;";
      stage.appendChild(msg);

      const list = document.createElement("div");
      list.className = "choice-list";
      st.options.forEach((opt) => {
        const btn = document.createElement("button");
        btn.className = "choice-btn";
        btn.textContent = opt.label;
        btn.addEventListener("click", () => {
          if (opt.correct) {
            window.HeroAudio.playSuccess();
            msg.style.color = "#15803d";
            msg.textContent = "✅ " + opt.feedback;
            list.querySelectorAll("button").forEach((b) => (b.disabled = true));
            setTimeout(() => {
              idx += 1;
              if (idx < steps.length) drawStep();
              else onComplete(ev.data.successFeedback);
            }, 900);
          } else {
            window.HeroAudio.playGentleTip();
            msg.style.color = "#b45309";
            msg.textContent = "💡 安全小提醒：" + opt.feedback;
          }
        });
        list.appendChild(btn);
      });
      stage.appendChild(list);
    }
    drawStep();
  }

  function renderHazardSpotter(stage, ev, onComplete) {
    const d = ev.data;
    const totalHazards = d.items.filter((i) => i.isHazard).length;
    const found = new Set();

    const p = document.createElement("p");
    p.style.cssText = "margin:0 0 10px;font-weight:900;font-size:18px;";
    p.textContent = d.prompt;
    stage.appendChild(p);

    const status = document.createElement("div");
    status.style.cssText = "font-size:17px;font-weight:900;color:#1d4ed8;margin-bottom:12px;";
    status.textContent = `已找出危險項目：0 / ${totalHazards}`;
    stage.appendChild(status);

    const grid = document.createElement("div");
    grid.className = "hazard-grid";
    const explain = document.createElement("div");
    explain.className = "story-dialogue-box";
    explain.style.display = "none";
    stage.append(grid, explain);

    d.items.forEach((item) => {
      const btn = document.createElement("button");
      btn.className = "hazard-item-btn";
      btn.innerHTML = `<span class="h-emoji">${item.emoji}</span><span class="h-name">${item.name}</span>`;
      btn.addEventListener("click", () => {
        explain.style.display = "block";
        if (item.isHazard) {
          window.HeroAudio.playSuccess();
          btn.classList.add("found-hazard");
          found.add(item.id);
          explain.innerHTML = `<div class="story-speaker" style="color:#be123c;">🚫 正確找出危險物品！</div><div class="story-text">${item.reason}</div>`;
          status.textContent = `已找出危險項目：${found.size} / ${totalHazards}`;
          if (found.size === totalHazards && !grid.dataset.done) {
            grid.dataset.done = "1";
            setTimeout(() => onComplete(d.successFeedback), 650);
          }
        } else {
          window.HeroAudio.playGentleTip();
          btn.classList.add("safe-checked");
          explain.innerHTML = `<div class="story-speaker" style="color:#15803d;">✅ 這是安全的喔！</div><div class="story-text">${item.reason}</div>`;
        }
      });
      grid.appendChild(btn);
    });
  }

  function renderSequenceOrder(stage, ev, onComplete) {
    const d = ev.data;
    const shuffled = d.steps.slice().sort(() => Math.random() - 0.5);
    let selectedIds = [];

    const p = document.createElement("p");
    p.style.cssText = "margin:0 0 12px;font-weight:900;font-size:18px;";
    p.textContent = d.prompt + `（依序點擊 1 → ${d.steps.length}）`;
    stage.appendChild(p);

    const list = document.createElement("div");
    list.className = "seq-list";
    stage.appendChild(list);

    const msg = document.createElement("div");
    msg.style.cssText = "font-size:17px;font-weight:800;color:#b45309;margin-bottom:12px;";
    stage.appendChild(msg);

    function redraw() {
      list.innerHTML = "";
      shuffled.forEach((step) => {
        const orderIdx = selectedIds.indexOf(step.id);
        const btn = document.createElement("button");
        btn.className = "seq-btn" + (orderIdx >= 0 ? " selected" : "");
        btn.innerHTML = `<span class="seq-num">${orderIdx >= 0 ? orderIdx + 1 : "?"}</span><span>${step.text}</span>`;
        btn.addEventListener("click", () => {
          window.HeroAudio.playTap();
          if (orderIdx >= 0) selectedIds = selectedIds.filter((id) => id !== step.id);
          else selectedIds.push(step.id);
          redraw();
        });
        list.appendChild(btn);
      });
    }
    redraw();

    const actRow = document.createElement("div");
    actRow.style.cssText = "display:flex;gap:10px;flex-wrap:wrap;";
    const btnCheck = document.createElement("button");
    btnCheck.className = "btn-primary btn-lg";
    btnCheck.textContent = "✅ 確認行動順序";
    btnCheck.addEventListener("click", () => {
      if (selectedIds.length < d.steps.length) {
        window.HeroAudio.playGentleTip();
        msg.textContent = "💡 請先幫所有步驟都點選順序喔！";
        return;
      }
      if (d.steps.every((s, i) => selectedIds[i] === s.id)) {
        onComplete(d.successFeedback);
      } else {
        window.HeroAudio.playGentleTip();
        msg.textContent = "💡 很接近囉！先穩住自己保護安全（第一步），最後找信任的大人一起收尾，再試一次看看！";
        selectedIds = [];
        redraw();
      }
    });
    const btnReset = document.createElement("button");
    btnReset.className = "btn-ghost";
    btnReset.textContent = "🔄 重排";
    btnReset.addEventListener("click", () => { selectedIds = []; msg.textContent = ""; redraw(); });
    actRow.append(btnCheck, btnReset);
    stage.appendChild(actRow);
  }

  function renderEmotionWorkshop(stage, ev, onComplete) {
    const d = ev.data;
    let breathed = false;

    const story = document.createElement("div");
    story.className = "story-dialogue-box";
    story.innerHTML = `<div class="story-speaker">${d.avatar} ${d.character} 的心情</div><div class="story-text">${d.story}</div>`;
    stage.appendChild(story);

    const emoBox = document.createElement("div");
    emoBox.className = "emotion-slider-box";
    emoBox.innerHTML = `
      <div style="font-weight:900;">${d.emotionPrompt}</div>
      <input type="range" id="emo-range" min="0" max="100" value="40" />
      <div id="emo-readout" style="font-weight:900;color:#92400e;">目前情緒溫度：40%</div>
    `;
    stage.appendChild(emoBox);

    const slider = emoBox.querySelector("#emo-range");
    const readout = emoBox.querySelector("#emo-readout");
    slider.addEventListener("input", () => {
      const v = Number(slider.value);
      const idx = Math.min(d.emotionLabels.length - 1, Math.floor((v / 101) * d.emotionLabels.length));
      readout.textContent = `目前情緒溫度：${v}% — ${d.emotionLabels[idx]}`;
    });

    const breatheBtn = document.createElement("button");
    breatheBtn.className = "breathe-btn";
    breatheBtn.textContent = "🌬️ " + d.breatheText;
    stage.appendChild(breatheBtn);

    const respTitle = document.createElement("div");
    respTitle.style.cssText = "font-weight:900;font-size:18px;margin-bottom:10px;color:#1d4ed8;";
    respTitle.textContent = `第三步：你想對 ${d.character} 說什麼？（多種溫暖回應都可以喔！）`;
    const respList = document.createElement("div");
    respList.className = "choice-list";
    respList.style.opacity = "0.5";

    breatheBtn.addEventListener("click", () => {
      if (breathed) return;
      breatheBtn.disabled = true;
      window.HeroAudio.playPortalEnter();
      let sec = 3;
      breatheBtn.textContent = `🌬️ 深呼吸…… 吸氣 (${sec})`;
      const iv = setInterval(() => {
        sec -= 1;
        if (sec > 0) breatheBtn.textContent = `🌬️ 慢慢吐氣…… 放鬆 (${sec})`;
        else {
          clearInterval(iv);
          breathed = true;
          breatheBtn.textContent = "✅ 心情平靜了！現在選擇溫暖的回應吧";
          respList.style.opacity = "1";
        }
      }, 600);
    });

    d.responses.forEach((resp) => {
      const btn = document.createElement("button");
      btn.className = "choice-btn";
      btn.textContent = resp.label;
      btn.addEventListener("click", () => {
        if (!breathed) {
          window.HeroAudio.playGentleTip();
          showToast("先按一下上面的深呼吸按鈕再回應喔！", "", "🌬️");
          return;
        }
        onComplete(resp.outcome);
      });
      respList.appendChild(btn);
    });

    stage.append(respTitle, respList);
  }

  // =========================================================================
  // QUEST LIST, CODEX & 12-TOPIC DECK
  // =========================================================================
  function renderQuestListModal() {
    const grid = document.getElementById("quest-list-grid");
    grid.innerHTML = "";
    FW.RPG_QUESTS.forEach((q) => {
      const topic = FW.getTopic(q.topicId);
      const done = progress.completedQuests.includes(q.id);
      const isCurrent = state.mode !== "title" && state.activeQuest && q.id === state.activeQuest.id;
      const btn = document.createElement("button");
      btn.className = "deck-card-btn" + (done ? " done" : "");
      if (isCurrent) btn.style.borderColor = "#f59e0b";
      btn.innerHTML = `
        <div class="deck-card-top">
          <span>${FW.QUEST_TYPE_LABELS[q.questType]}</span>
          <span>${done ? "✅ 已完成" : isCurrent ? "⭐ 進行中" : `${topic.icon} ${topic.short}`}</span>
        </div>
        <div class="deck-card-title">${q.title}</div>
        <div class="deck-card-meta">${q.questType === "abc_chain" ? q.stepA.clue : q.clue}</div>
      `;
      btn.addEventListener("click", () => {
        if (state.mode === "title") {
          enterCampusWithQuest(q);
        } else {
          closeAllModals();
          startQuest(q, true);
        }
      });
      grid.appendChild(btn);
    });
  }

  function renderCodex(tab) {
    state.codexTab = tab || state.codexTab;
    document.querySelectorAll(".codex-tab").forEach((b) => {
      b.classList.toggle("active", b.dataset.tab === state.codexTab);
    });
    const box = document.getElementById("codex-content");
    box.innerHTML = "";

    if (state.codexTab === "badges") {
      const grid = document.createElement("div");
      grid.className = "codex-grid";
      FW.BADGES.forEach((b) => {
        const cnt = progress.badges[b.id] || 0;
        const el = document.createElement("div");
        el.className = "codex-item" + (cnt > 0 ? " unlocked" : "");
        el.innerHTML = `<div class="codex-item-head">${b.icon} ${b.name} ${cnt > 0 ? `★×${cnt}` : "（探索中）"}</div><div class="codex-item-desc">${b.desc}</div>`;
        grid.appendChild(el);
      });
      box.appendChild(grid);
    } else if (state.codexTab === "items") {
      const grid = document.createElement("div");
      grid.className = "codex-grid";
      FW.ITEMS_AND_CARDS.forEach((item) => {
        const owned = progress.items.includes(item.id);
        const el = document.createElement("div");
        el.className = "codex-item" + (owned ? " unlocked" : "");
        el.innerHTML = `<div class="codex-item-head">${item.icon} ${item.name} ${owned ? "✅" : ""}</div><div class="codex-item-desc">${item.desc}</div>`;
        grid.appendChild(el);
      });
      box.appendChild(grid);
    } else if (state.codexTab === "sel") {
      FW.SEL_SKILLS.forEach((s) => {
        const pts = progress.selPoints[s.id] || 0;
        const row = document.createElement("div");
        row.className = "sel-bar-row";
        row.innerHTML = `
          <div class="sel-bar-head"><span>${s.icon} ${s.name}</span><span>累積 ${pts} 次實踐</span></div>
          <div class="sel-bar-track"><div class="sel-bar-fill" style="width:${Math.min(100, Math.max(8, pts * 18))}%"></div></div>
        `;
        box.appendChild(row);
      });
    } else if (state.codexTab === "stories") {
      const ids = Object.keys(progress.completedEvents);
      if (ids.length === 0) {
        box.innerHTML = `<p style="text-align:center;font-size:18px;padding:24px;color:#435a75;">完成校園冒險任務後，你的精彩友善故事就會收藏在這裡喔！</p>`;
        return;
      }
      const grid = document.createElement("div");
      grid.className = "codex-grid";
      ids.forEach((id) => {
        const ev = EV.getById(id);
        const rec = progress.completedEvents[id];
        if (!ev) return;
        const el = document.createElement("div");
        el.className = "codex-item unlocked";
        el.innerHTML = `<div class="codex-item-head">${FW.getTopic(ev.topicId).icon} ${ev.title}</div><div class="codex-item-desc">${rec.lastEnding}</div>`;
        grid.appendChild(el);
      });
      box.appendChild(grid);
    }
  }

  function renderDeckBrowser() {
    const topicId = document.getElementById("deck-topic-select").value;
    const grade = document.getElementById("deck-grade-select").value;
    const list = EV.filter({ topicId, grade, difficulty: "all" });
    const grid = document.getElementById("deck-grid");
    grid.innerHTML = "";
    list.forEach((ev) => {
      const topic = FW.getTopic(ev.topicId);
      const done = Boolean(progress.completedEvents[ev.id]);
      const btn = document.createElement("button");
      btn.className = "deck-card-btn" + (done ? " done" : "");
      btn.innerHTML = `
        <div class="deck-card-top"><span>${topic.icon} ${topic.short}</span><span>${done ? "✅ 已完成" : MECHANIC_LABELS[ev.interactiveType]}</span></div>
        <div class="deck-card-title">${ev.title}</div>
        <div class="deck-card-meta">${ev.grades.map((g) => GRADE_LABELS[g]).join(" / ")}</div>
      `;
      btn.addEventListener("click", () => { closeAllModals(); openScenario(ev, null); });
      grid.appendChild(btn);
    });
  }

  function updateQrDisplay(urlText) {
    document.getElementById("qr-url-input").value = urlText;
    const canvas = document.getElementById("qr-canvas");
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => ctx.drawImage(img, 5, 5, canvas.width - 10, canvas.height - 10);
    img.onerror = () => {
      ctx.fillStyle = "#f1f5f9";
      ctx.fillRect(10, 10, 190, 190);
      ctx.fillStyle = "#1a2b42";
      ctx.font = "bold 15px 'Microsoft JhengHei', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("部署至網址後自動顯示", 105, 95);
      ctx.fillText("可直接複製連結分享", 105, 122);
    };
    img.src = "https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=" + encodeURIComponent(urlText);
  }

  // =========================================================================
  // 3D MOVEMENT, JUMP, CLUE COLLECTION & CLEAN MINIMAP (NO SPOILER GPS!)
  // =========================================================================
  function triggerJump() {
    if (!canControl() || state.jumpOffset > 0.05) return;
    state.velY = 8.2;
    window.HeroAudio.playTap();
  }

  function updatePlayerElevation() {
    const x = state.playerPos.x;
    const z = state.playerPos.z;
    if (x >= -3.6 && x <= 3.6 && z >= -18.6 && z <= -15.2) {
      const t = THREE.MathUtils.clamp((-15.4 - z) / 3.0, 0, 1);
      state.playerPos.y = t * 2.4;
      return;
    }
    if (z < -18.4 && state.playerPos.y >= 1.4) {
      state.playerPos.y = 2.4;
      state.playerPos.x = THREE.MathUtils.clamp(x, -26, 26);
      state.playerPos.z = THREE.MathUtils.clamp(z, -31.5, -18.5);
      return;
    }
    state.playerPos.y = 0;
    state.playerPos.x = THREE.MathUtils.clamp(x, -36, 46);
    state.playerPos.z = THREE.MathUtils.clamp(z, -15.5, 32.0);
  }

  function updateMovement(dt) {
    let moveX = joystick.x;
    let moveZ = joystick.z;
    if (keys["KeyW"] || keys["ArrowUp"]) moveZ -= 1;
    if (keys["KeyS"] || keys["ArrowDown"]) moveZ += 1;
    if (keys["KeyA"] || keys["ArrowLeft"]) moveX -= 1;
    if (keys["KeyD"] || keys["ArrowRight"]) moveX += 1;

    const len = Math.hypot(moveX, moveZ);
    if (len > 0.05) {
      const nx = moveX / Math.max(1, len);
      const nz = moveZ / Math.max(1, len);
      const speed = 11.5;
      const sinY = Math.sin(state.camYaw);
      const cosY = Math.cos(state.camYaw);
      const worldDX = (nx * cosY + nz * sinY) * speed * dt;
      const worldDZ = (-nx * sinY + nz * cosY) * speed * dt;

      state.playerPos.x += worldDX;
      state.playerPos.z += worldDZ;
      updatePlayerElevation();

      state.playerYaw = Math.atan2(worldDX, worldDZ);
      state.walkCycle += dt * 11;
      const swing = Math.sin(state.walkCycle) * 0.58;
      playerChar.leftLeg.rotation.x = swing;
      playerChar.rightLeg.rotation.x = -swing;
      playerChar.leftArmPivot.rotation.x = -swing * 0.7;
      playerChar.rightArmPivot.rotation.x = swing * 0.7;
    } else {
      playerChar.leftLeg.rotation.x *= 0.8;
      playerChar.rightLeg.rotation.x *= 0.8;
      playerChar.leftArmPivot.rotation.x *= 0.8;
      playerChar.rightArmPivot.rotation.x *= 0.8;
    }

    if (state.jumpOffset > 0 || state.velY !== 0) {
      state.jumpOffset += state.velY * dt;
      state.velY -= 24 * dt;
      if (state.jumpOffset <= 0) { state.jumpOffset = 0; state.velY = 0; }
    }

    playerChar.root.position.set(state.playerPos.x, state.playerPos.y + state.jumpOffset, state.playerPos.z);
    playerChar.root.rotation.y = state.playerYaw;

    const q = state.activeQuest;

    // Auto-pickup for abc_chain Step B
    if (q.questType === "abc_chain" && state.questStage === "B" && campus.pickupGroup.visible) {
      if (state.playerPos.distanceTo(campus.pickupGroup.position) < 2.3) {
        completeAbcStepB(q);
        return;
      }
    }

    // Auto-collect for clue_search 3D orbs!
    if (q.questType === "clue_search") {
      campus.getClueOrbs().forEach((orbObj) => {
        if (orbObj.collected) return;
        if (state.playerPos.distanceTo(orbObj.group.position) < 2.6) {
          orbObj.collected = true;
          orbObj.group.visible = false;
          state.collectedClues.add(orbObj.idx);
          campus.spawnBurst(orbObj.group.position, 0xffd166);
          window.HeroAudio.playSuccess();
          const total = q.clues.length;
          if (state.collectedClues.size >= total) {
            const ev = EV.getById(q.eventId);
            showBigBanner("🔍", "集齊全部線索！", "立刻解鎖最終安全挑戰！", 1800);
            setTimeout(() => { if (ev) openScenario(ev, q); }, 750);
          } else {
            showBigBanner("🔍", `找到線索 (${state.collectedClues.size}/${total})`, orbObj.loc.label, 1800);
          }
          syncQuestUI();
        }
      });
    }

    // Nearby interactive target (NO spoilers on whether NPC is the deduction answer!)
    let best = null;
    if (q.questType === "abc_chain" && state.questStage === "B" && campus.pickupGroup.visible) {
      const d = state.playerPos.distanceTo(campus.pickupGroup.position);
      if (d < 4.2) best = { type: "pickup", dist: d, label: `撿取【${FW.getItem(q.stepB.itemId)?.name || "寶物"}】` };
    }
    campus.npcList.forEach((n) => {
      const d = state.playerPos.distanceTo(n.char.root.position);
      if (d < 4.2 && (!best || d < best.dist)) {
        best = {
          type: "npc",
          ref: n,
          dist: d,
          label: `與【${n.cfg.title}】對話`
        };
      }
    });

    state.nearbyTarget = best;
    if (best) {
      elInteractText.textContent = best.label;
      elInteractPrompt.classList.remove("hidden");
    } else {
      elInteractPrompt.classList.add("hidden");
    }
  }

  function drawMinimap() {
    const w = minimapCanvas.width;
    const h = minimapCanvas.height;
    const ctx = minimapCtx;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#eaf7ee";
    ctx.fillRect(0, 0, w, h);

    const toX = (wx) => ((wx + 38) / 86) * (w - 20) + 10;
    const toY = (wz) => ((wz + 32) / 68) * (h - 20) + 10;

    ctx.fillStyle = "#e89882";
    ctx.fillRect(toX(-24), toY(-30), toX(24) - toX(-24), toY(-20) - toY(-30));
    ctx.fillStyle = "#48b88a";
    ctx.fillRect(toX(-23), toY(-13.5), toX(23) - toX(-23), toY(1.5) - toY(-13.5));
    ctx.fillStyle = "#fce7bc";
    ctx.fillRect(toX(-25), toY(10), toX(26) - toX(-25), toY(18.5) - toY(10));
    ctx.fillRect(toX(-33.5), toY(-12), toX(-26.5) - toX(-33.5), toY(10) - toY(-12));

    // All campus NPCs shown neutrally (player reads clues to decide where to go!)
    campus.npcList.forEach((n) => {
      ctx.fillStyle = "#ea580c";
      ctx.beginPath();
      ctx.arc(toX(n.cfg.x), toY(n.cfg.z), 3.3, 0, Math.PI * 2);
      ctx.fill();
    });

    // ONLY show golden hint dot on minimap during the 5-second optional hint!
    if (state.hintTimer > 0) {
      const target = getHintTargetWorldPos();
      if (target) {
        ctx.fillStyle = "#f59e0b";
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(toX(target.x), toY(target.z), 6.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }

    // Player
    ctx.fillStyle = "#2563eb";
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(toX(state.playerPos.x), toY(state.playerPos.z), 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // =========================================================================
  // MAIN ANIMATION LOOP
  // =========================================================================
  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.getElapsedTime();

    if (state.mode === "playing" && !isAnyModalOpen()) {
      updateMovement(dt);
      if (state.hintTimer > 0) {
        state.hintTimer = Math.max(0, state.hintTimer - dt);
      }
    }

    // Optional 5-second hint beacon & star trail (OFF by default!)
    const showHint = state.mode === "playing" && state.hintTimer > 0;
    const hintTarget = showHint ? getHintTargetWorldPos() : null;
    if (hintTarget) {
      campus.beaconGroup.position.set(hintTarget.x, hintTarget.y, hintTarget.z);
      campus.beaconGroup.visible = true;
      campus.bArrow.position.y = 4.2 + Math.sin(elapsed * 4.2) * 0.4;
      campus.bArrow.rotation.y += dt * 2.4;
      campus.bRing.scale.setScalar(1 + Math.sin(elapsed * 3.5) * 0.08);
      campus.updateGuideTrail(state.playerPos, hintTarget, elapsed);
    } else {
      campus.beaconGroup.visible = false;
      campus.updateGuideTrail(state.playerPos, null, elapsed);
    }

    if (campus.pickupGroup.visible) {
      campus.pStar.position.y = 1.85 + Math.sin(elapsed * 4.0) * 0.22;
      campus.pStar.rotation.y += dt * 2.8;
    }
    campus.getClueOrbs().forEach((o, i) => {
      if (!o.collected) {
        o.orb.position.y = 1.45 + Math.sin(elapsed * 3.8 + i) * 0.22;
        o.orb.rotation.y += dt * 2.4;
      }
    });
    campus.updateParticles(dt);
    campus.trees.forEach((tr, i) => { tr.rotation.z = Math.sin(elapsed * 1.3 + i) * 0.012; });
    updateConfetti();

    // Unobstructed Camera
    if (state.mode === "title") {
      const ang = elapsed * 0.12;
      camera.position.set(Math.sin(ang) * 34, 24, Math.cos(ang) * 34);
      camera.lookAt(0, 1.5, 2);
    } else {
      const tx = state.playerPos.x;
      const ty = state.playerPos.y + 1.4;
      const tz = state.playerPos.z;
      const cx = tx + Math.sin(state.camYaw) * Math.cos(state.camPitch) * state.camDist;
      const cy = ty + Math.sin(state.camPitch) * state.camDist + 1.5;
      const cz = tz + Math.cos(state.camYaw) * Math.cos(state.camPitch) * state.camDist;
      camera.position.set(cx, Math.max(4.5, cy), cz);
      camera.lookAt(tx, ty, tz);
      drawMinimap();
    }

    renderer.render(scene, camera);
  }

  // =========================================================================
  // INPUT CONTROLS
  // =========================================================================
  const movePad = document.getElementById("touch-move");
  const moveStick = document.getElementById("touch-stick");
  const viewPad = renderer.domElement;

  function canControl() { return state.mode === "playing" && !isAnyModalOpen(); }
  function releaseMove(id) {
    if (joystick.id !== id) return;
    joystick.id = null;
    joystick.x = joystick.z = 0;
    moveStick.style.transform = "";
    if (id !== null && movePad.hasPointerCapture(id)) movePad.releasePointerCapture(id);
  }
  function releaseOrbit(id) {
    if (orbit.id !== id) return;
    orbit.id = null;
    if (id !== null && viewPad.hasPointerCapture(id)) viewPad.releasePointerCapture(id);
  }
  function resetControls() {
    releaseMove(joystick.id);
    releaseOrbit(orbit.id);
    Object.keys(keys).forEach((k) => (keys[k] = false));
  }
  function updateStick(e) {
    const rect = movePad.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    const radius = rect.width * 0.34;
    const dist = Math.hypot(dx, dy);
    const ux = dist ? dx / dist : 0;
    const uy = dist ? dy / dist : 0;
    const travel = Math.min(radius, dist);
    const strength = THREE.MathUtils.clamp((dist / radius - 0.14) / 0.86, 0, 1);
    joystick.x = ux * strength;
    joystick.z = uy * strength;
    moveStick.style.transform = `translate(${ux * travel}px, ${uy * travel}px)`;
  }

  movePad.addEventListener("pointerdown", (e) => {
    if (!canControl() || joystick.id !== null || e.button !== 0) return;
    e.preventDefault();
    joystick.id = e.pointerId;
    movePad.setPointerCapture(e.pointerId);
    updateStick(e);
  });
  movePad.addEventListener("pointermove", (e) => { if (e.pointerId === joystick.id && canControl()) updateStick(e); });
  viewPad.addEventListener("pointerdown", (e) => {
    if (!canControl() || orbit.id !== null || e.button !== 0) return;
    orbit.id = e.pointerId;
    viewPad.setPointerCapture(e.pointerId);
    orbit.x = e.clientX;
    orbit.y = e.clientY;
  });
  viewPad.addEventListener("pointermove", (e) => {
    if (e.pointerId !== orbit.id || !canControl()) return;
    const dx = e.clientX - orbit.x;
    const dy = e.clientY - orbit.y;
    orbit.x = e.clientX;
    orbit.y = e.clientY;
    state.camYaw -= dx * 0.006;
    state.camPitch = THREE.MathUtils.clamp(state.camPitch + dy * 0.004, 0.32, 1.08);
  });
  for (const t of ["pointerup", "pointercancel", "lostpointercapture"]) {
    movePad.addEventListener(t, (e) => releaseMove(e.pointerId));
    viewPad.addEventListener(t, (e) => releaseOrbit(e.pointerId));
  }
  renderer.domElement.addEventListener("wheel", (e) => {
    if (!canControl()) return;
    state.camDist = THREE.MathUtils.clamp(state.camDist + e.deltaY * 0.008, 8.5, 24);
  });

  window.addEventListener("keydown", (e) => {
    if (e.code === "Escape" && isAnyModalOpen()) { closeAllModals(); return; }
    if (!canControl()) return;
    if (e.target.closest?.("input, textarea, select")) return;
    keys[e.code] = true;
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) e.preventDefault();
    if (e.repeat) return;
    if (e.code === "KeyE") triggerInteract();
    else if (e.code === "Space") triggerJump();
    else if (e.code === "KeyH") activateBriefHint();
    else if (e.code === "KeyB") openCodexModal();
  });
  window.addEventListener("keyup", (e) => { keys[e.code] = false; });
  window.addEventListener("blur", resetControls);

  // =========================================================================
  // UI BUTTONS & INIT
  // =========================================================================
  function initSelectors() {
    elPlayerNameInput.value = progress.playerName || "南和友善小尖兵";
    const deckTopicSel = document.getElementById("deck-topic-select");
    FW.TOPICS.forEach((t) => {
      const opt = document.createElement("option");
      opt.value = t.id;
      opt.textContent = `${t.num}. ${t.icon} ${t.name}`;
      deckTopicSel.appendChild(opt);
    });
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get("grade") && ["low", "mid", "high"].includes(params.get("grade"))) {
        elFilterGrade.value = params.get("grade");
        document.getElementById("deck-grade-select").value = params.get("grade");
      }
    } catch (_) {}
  }

  function enterCampusWithQuest(questObj) {
    progress.playerName = (elPlayerNameInput.value || "").trim() || "南和友善小尖兵";
    saveProgress();
    state.playMode = elFilterMode.value;
    state.filterGrade = elFilterGrade.value;
    state.filterQuestType = elFilterQuestType.value;

    state.mode = "playing";
    state.playerPos.set(0, 0, 7.5);
    state.playerYaw = Math.PI;
    state.camYaw = 0;

    closeAllModals();
    elTitle.classList.add("hidden");
    elHud.classList.remove("hidden");
    startQuest(questObj, true);
  }

  function startRandomAdventure() {
    state.playMode = elFilterMode.value;
    state.filterGrade = elFilterGrade.value;
    state.filterQuestType = elFilterQuestType.value;
    const chosen = pickRandomQuest(null);
    enterCampusWithQuest(chosen);
  }

  function openCodexModal() {
    resetControls();
    if (state.mode === "playing") state.mode = "modal";
    renderCodex(state.codexTab);
    elCodexModal.classList.remove("hidden");
  }

  document.getElementById("btn-start-game").addEventListener("click", startRandomAdventure);
  document.getElementById("btn-pick-quest-title").addEventListener("click", () => {
    renderQuestListModal();
    elQuestModal.classList.remove("hidden");
  });
  document.getElementById("btn-open-codex-title").addEventListener("click", openCodexModal);
  document.getElementById("btn-open-qr-title").addEventListener("click", () => {
    updateQrDisplay(window.location.href.split("?")[0]);
    elQrModal.classList.remove("hidden");
  });

  document.getElementById("act-interact").addEventListener("click", triggerInteract);
  document.getElementById("act-jump").addEventListener("click", triggerJump);
  document.getElementById("act-hint").addEventListener("click", activateBriefHint);

  document.getElementById("btn-hud-random").addEventListener("click", () => {
    const nextQ = pickRandomQuest(state.activeQuest.id);
    window.HeroAudio.playPortalEnter();
    startQuest(nextQ, true);
  });
  document.getElementById("btn-hud-quests").addEventListener("click", () => {
    resetControls();
    state.mode = "modal";
    renderQuestListModal();
    elQuestModal.classList.remove("hidden");
  });
  document.getElementById("btn-hud-codex").addEventListener("click", openCodexModal);
  document.getElementById("btn-hud-deck").addEventListener("click", () => {
    resetControls();
    state.mode = "modal";
    renderDeckBrowser();
    elDeckModal.classList.remove("hidden");
  });
  document.getElementById("btn-hud-sound").addEventListener("click", (e) => {
    const on = window.HeroAudio.toggle();
    e.currentTarget.textContent = on ? "🔊" : "🔇";
  });
  document.getElementById("btn-hud-menu").addEventListener("click", () => {
    resetControls();
    closeAllModals();
    state.mode = "title";
    elHud.classList.add("hidden");
    elTitle.classList.remove("hidden");
  });

  document.getElementById("btn-close-scenario").addEventListener("click", closeAllModals);
  document.getElementById("btn-close-quests").addEventListener("click", closeAllModals);
  document.getElementById("btn-close-codex").addEventListener("click", closeAllModals);
  document.getElementById("btn-close-deck").addEventListener("click", closeAllModals);
  document.getElementById("btn-close-qr").addEventListener("click", () => elQrModal.classList.add("hidden"));

  [elQuestModal, elCodexModal, elDeckModal, elQrModal].forEach((m) => {
    m.addEventListener("click", (e) => { if (e.target === m) closeAllModals(); });
  });

  document.querySelectorAll(".codex-tab").forEach((b) => {
    b.addEventListener("click", () => renderCodex(b.dataset.tab));
  });
  document.getElementById("btn-reset-progress").addEventListener("click", () => {
    if (confirm("確定要清除本機紀錄重新開始嗎？")) {
      progress = defaultProgress();
      saveProgress();
      syncQuestUI();
      renderCodex(state.codexTab);
    }
  });

  document.getElementById("deck-topic-select").addEventListener("change", renderDeckBrowser);
  document.getElementById("deck-grade-select").addEventListener("change", renderDeckBrowser);
  document.getElementById("btn-deck-random").addEventListener("click", () => {
    const list = EV.filter({
      topicId: document.getElementById("deck-topic-select").value,
      grade: document.getElementById("deck-grade-select").value,
      difficulty: "all"
    });
    if (list.length) {
      closeAllModals();
      openScenario(list[Math.floor(Math.random() * list.length)], null);
    }
  });

  document.querySelectorAll(".qr-preset-btns button").forEach((b) => {
    b.addEventListener("click", () => updateQrDisplay(window.location.href.split("?")[0] + b.dataset.qs));
  });
  document.getElementById("qr-url-input").addEventListener("change", (e) => updateQrDisplay(e.target.value.trim()));
  document.getElementById("btn-copy-url").addEventListener("click", () => {
    const val = document.getElementById("qr-url-input").value;
    if (navigator.clipboard) navigator.clipboard.writeText(val).then(() => showToast("已複製連結！", "good", "📋"));
  });

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    resizeConfetti();
  });

  initSelectors();
  syncQuestUI();
  animate();
})();
