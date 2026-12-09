/**
 * js/game.js
 * Core 3D Simulation, Drill State Machine, Random Events, Minimap & Evaluation Card
 * GAME 02｜南和校園防災小英雄 (Nanhe Safety Heroes)
 */
(function () {
  const { ASSEMBLY_POINT, COMMAND_CENTER, SCENARIOS, RANDOM_EVENTS } = window.NANHE_DATA;

  // =========================================================================
  // GAME STATE
  // =========================================================================
  const state = {
    mode: "title", // title | playing | modal | result
    selectedScenarioIdx: 0,
    scenario: SCENARIOS[0],
    playerName: "南和小英雄",
    randomEventsEnabled: true,
    showRouteGuide: true,

    // Drill stage: 1=Alert/Identify, 2=Drop-Cover-Hold, 3=Evacuate, 4=Assembly/Report
    stage: 1,
    stageTimer: 0,
    quakeActive: false,
    aftershockActive: false,
    shelterProgress: 0, // 0..100
    aftershockProgress: 0, // 0..100

    // Player 3D transform & posture
    playerPos: new THREE.Vector3(0, 0, 0),
    playerYaw: 0,
    isCrouching: false,
    isHeadProtected: false,
    isReporting: false,
    walkCycle: 0,

    // Camera orbit
    camYaw: 0,
    camPitch: 0.42,
    camDist: 11.5,

    // Waypoints & Random events for current drill
    activeWaypoints: [],
    currentWpIdx: 0,
    activeEvents: {
      blocked: false,
      blockedResolved: false,
      aftershock: false,
      aftershockTriggered: false,
      aftershockDone: false,
      forgotten: false,
      forgottenTriggered: false,
      missing: false,
      missingPhase: 0 // 0=not started, 1=need report to command teacher, 2=done
    },
    assemblyCheckedIn: false,

    // Cooldowns for gentle reminders (avoid spamming deductions)
    cooldowns: {
      run: 0,
      hazard: 0,
      head: 0,
      earlyMove: 0,
      blockedBump: 0
    },

    // Scoring (5 dimensions, start at 100, deduct on mistakes — behavior accuracy, NOT speed!)
    scores: {
      detect: 100,   // 災害辨識
      protect: 100,  // 自我保護
      route: 100,    // 疏散路線判斷
      order: 100,    // 疏散秩序
      assembly: 100  // 集合與回報
    },
    corrections: 0,
    adviceSet: new Set(),
    actionLog: []
  };

  const keys = {};
  const joystick = { id: null, x: 0, z: 0 };
  const orbit = { id: null, x: 0, y: 0 };
  const coarseInput = window.matchMedia("(any-pointer: coarse)");
  const isTouchFirst = () => coarseInput.matches;
  function actionHints(text) {
    if (!isTouchFirst()) return text;
    return text.replace(/按\s*C\s*(?:鍵)?/g, "點「趴下掩護穩住」")
      .replace(/按\s*H\s*(?:鍵)?/g, "點「護頭行動」")
      .replace(/按\s*E\s*(?:鍵)?/g, "點「互動 / 回報」")
      .replace(/放開\s*Shift/g, "停止奔跑");
  }

  // =========================================================================
  // THREE.JS SETUP
  // =========================================================================
  const container = document.getElementById("game-container");
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xbce6ff);
  scene.fog = new THREE.Fog(0xd8f1ff, 55, 135);

  const camera = new THREE.PerspectiveCamera(52, window.innerWidth / window.innerHeight, 0.1, 220);
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isTouchFirst() ? 1.5 : 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  container.appendChild(renderer.domElement);

  // Bright, warm daylight lighting
  const hemiLight = new THREE.HemisphereLight(0xffffff, 0xb8e0a8, 0.85);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xfff8e7, 0.85);
  sunLight.position.set(35, 55, 30);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.width = 2048;
  sunLight.shadow.mapSize.height = 2048;
  sunLight.shadow.camera.near = 5;
  sunLight.shadow.camera.far = 150;
  sunLight.shadow.camera.left = -55;
  sunLight.shadow.camera.right = 55;
  sunLight.shadow.camera.top = 55;
  sunLight.shadow.camera.bottom = -55;
  scene.add(sunLight);

  // Build Nanhe Campus & Player Character
  const campus = window.NanheCampus.buildNanheCampus(scene);
  const playerChar = window.NanheCampus.createCharacter({
    shirtColor: 0x2b8be6,
    pantsColor: 0x1d3557,
    bagColor: 0xffb703
  });
  scene.add(playerChar.root);

  // =========================================================================
  // DOM REFERENCES
  // =========================================================================
  const elTitle = document.getElementById("title-screen");
  const elHud = document.getElementById("hud");
  const elResult = document.getElementById("result-screen");
  const elEventModal = document.getElementById("event-modal");
  const elMapModal = document.getElementById("map-modal");

  const elScenarioGrid = document.getElementById("scenario-grid");
  const elPlayerNameInput = document.getElementById("player-name-input");
  const elToggleRandom = document.getElementById("toggle-random-events");

  const elZoneIcon = document.getElementById("zone-icon");
  const elZoneName = document.getElementById("zone-name");
  const elZoneFloor = document.getElementById("zone-floor");
  const elStageCount = document.getElementById("drill-stage-count");
  const elTrackerTitle = document.getElementById("tracker-title");
  const elTrackerObj = document.getElementById("tracker-objective");
  const elCorrectionCount = document.getElementById("correction-count");
  const elPostureBadge = document.getElementById("posture-badge");

  const elBroadcast = document.getElementById("broadcast-banner");
  const elBroadcastTag = document.getElementById("broadcast-tag");
  const elBroadcastText = document.getElementById("broadcast-text");
  const elShelterMeter = document.getElementById("shelter-meter");
  const elShelterText = document.getElementById("shelter-meter-text");
  const elShelterPct = document.getElementById("shelter-meter-pct");
  const elShelterFill = document.getElementById("shelter-meter-fill");

  const elFeedbackToast = document.getElementById("feedback-toast");
  const elFeedbackIcon = document.getElementById("feedback-icon");
  const elFeedbackText = document.getElementById("feedback-text");

  const elInteractPrompt = document.getElementById("interact-prompt");
  const elInteractText = document.getElementById("interact-prompt-text");
  const btnActCrouch = document.getElementById("act-crouch");
  const btnActHead = document.getElementById("act-head");
  const btnActInteract = document.getElementById("act-interact");

  const minimapCanvas = document.getElementById("minimap-canvas");
  const minimapCtx = minimapCanvas.getContext("2d");
  const fullmapCanvas = document.getElementById("fullmap-canvas");
  const fullmapCtx = fullmapCanvas.getContext("2d");

  let toastTimer = null;

  // =========================================================================
  // UI INITIALIZATION & SCENARIO CARDS
  // =========================================================================
  function renderScenarioCards() {
    elScenarioGrid.innerHTML = "";
    SCENARIOS.forEach((sc, idx) => {
      const btn = document.createElement("button");
      btn.className = "scenario-card" + (idx === state.selectedScenarioIdx ? " active" : "");
      btn.innerHTML = `
        <div class="sc-top">
          <span class="sc-icon">${sc.icon}</span>
          <span class="sc-floor-tag">${sc.floorLabel.split(" ")[0]}</span>
        </div>
        <div class="sc-name">${sc.name}</div>
        <div class="sc-situation">${sc.situation}</div>
        <div class="sc-skill">🎯 ${sc.skill}</div>
      `;
      btn.addEventListener("click", () => {
        state.selectedScenarioIdx = idx;
        renderScenarioCards();
      });
      elScenarioGrid.appendChild(btn);
    });
  }

  function showToast(text, type) {
    elFeedbackText.textContent = actionHints(text);
    elFeedbackIcon.textContent = type === "warn" ? "💡" : type === "good" ? "🌟" : "📢";
    elFeedbackToast.className = "feedback-toast " + (type || "");
    elFeedbackToast.classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      elFeedbackToast.classList.add("hidden");
    }, 3600);
  }

  function setBroadcast(tag, text, modeClass, speakIt) {
    elBroadcastTag.textContent = tag;
    elBroadcastText.textContent = actionHints(text);
    elBroadcast.className = "broadcast-banner " + (modeClass || "");
    elBroadcast.classList.remove("hidden");
    if (speakIt) {
      window.SafetyAudio.speak(text);
    }
  }

  function recordCorrection(metric, penalty, toastMsg, adviceMsg, logMsg) {
    state.scores[metric] = Math.max(40, state.scores[metric] - penalty);
    state.corrections += 1;
    elCorrectionCount.textContent = String(state.corrections);
    if (adviceMsg) state.adviceSet.add(adviceMsg);
    if (logMsg) state.actionLog.push("⚠️ " + logMsg);
    window.SafetyAudio.playGentleReminder();
    showToast(toastMsg, "warn");
  }

  function updateStageUI() {
    elStageCount.textContent = `${state.stage} / 4`;
    document.querySelectorAll(".stage-dot").forEach((dot) => {
      const s = Number(dot.dataset.step);
      dot.classList.remove("active", "done");
      if (s < state.stage) dot.classList.add("done");
      else if (s === state.stage) dot.classList.add("active");
    });

    if (state.stage === 1) {
      elTrackerTitle.textContent = "階段一：災害辨識與停止活動";
      elTrackerObj.textContent = actionHints(state.scenario.shelterSpot.tip);
    } else if (state.stage === 2) {
      elTrackerTitle.textContent = "階段二：就地避難「趴下、掩護、穩住」";
      elTrackerObj.textContent = actionHints(`請在「${state.scenario.shelterSpot.label}」按 C 保持蹲低掩護，直到搖晃完全停止！`);
    } else if (state.stage === 3) {
      const wp = state.activeWaypoints[state.currentWpIdx];
      elTrackerTitle.textContent = "階段三：安全疏散「不推、不跑、不語」";
      elTrackerObj.textContent = wp
        ? actionHints(`請按 H 護頭並穩健行走：${wp.note}`)
        : "請護頭穩健前往下操場最終集合地點！";
    } else if (state.stage === 4) {
      elTrackerTitle.textContent = "階段四：集合清點與狀況回報";
      if (!state.assemblyCheckedIn) {
        elTrackerObj.textContent = actionHints("請抵達下操場中央綠色圓圈，按 E 就位配合班級人數清點。");
      } else if (state.activeEvents.missing && state.activeEvents.missingPhase === 1) {
        elTrackerObj.textContent = actionHints("發現同學小宇未到齊！請走向下操場東側「指揮中心師長」並按 E 回報。");
      } else {
        elTrackerObj.textContent = "等待師長確認清點完成...";
      }
    }
  }

  function updatePostureUI() {
    btnActCrouch.classList.toggle("active", state.isCrouching);
    btnActHead.classList.toggle("active", state.isHeadProtected);

    if (state.isCrouching) {
      elPostureBadge.textContent = "🐢 趴下・掩護・穩住";
      elPostureBadge.className = "posture-badge safe";
    } else if (state.isHeadProtected) {
      elPostureBadge.textContent = "🎒 護頭穩健移動";
      elPostureBadge.className = "posture-badge safe";
    } else {
      elPostureBadge.textContent = "🧍 站立移動";
      elPostureBadge.className = "posture-badge";
    }
  }

  // =========================================================================
  // START / RESET DRILL
  // =========================================================================
  function startDrill(scenarioIdx) {
    resetControls();
    state.selectedScenarioIdx = scenarioIdx;
    state.scenario = SCENARIOS[scenarioIdx];
    state.playerName = (elPlayerNameInput.value || "").trim() || "南和小英雄";
    state.randomEventsEnabled = elToggleRandom.checked;
    state.mode = "playing";

    // Reset scores & logs
    state.scores = { detect: 100, protect: 100, route: 100, order: 100, assembly: 100 };
    state.corrections = 0;
    state.adviceSet = new Set();
    state.actionLog = [];
    elCorrectionCount.textContent = "0";

    // Reset player transform
    const sp = state.scenario.startPos;
    state.playerPos.set(sp.x, sp.y, sp.z);
    state.playerYaw = state.scenario.startYaw || 0;
    state.camYaw = state.playerYaw;
    state.isCrouching = false;
    state.isHeadProtected = false;
    state.isReporting = false;

    // Reset timers & flags
    state.stageTimer = 0;
    state.shelterProgress = 0;
    state.aftershockProgress = 0;
    state.quakeActive = false;
    state.aftershockActive = false;
    state.assemblyCheckedIn = false;
    Object.keys(state.cooldowns).forEach((k) => (state.cooldowns[k] = 0));

    // Configure waypoints
    state.activeWaypoints = state.scenario.evacWaypoints.map((w) => ({ ...w }));
    state.currentWpIdx = 0;

    // Roll Random Events for this drill
    state.activeEvents = {
      blocked: false,
      blockedResolved: false,
      aftershock: false,
      aftershockTriggered: false,
      aftershockDone: false,
      forgotten: false,
      forgottenTriggered: false,
      missing: false,
      missingPhase: 0
    };

    if (state.scenario.skipToAssembly) {
      // Assembly drill focuses on roll-call & missing classmate reporting
      state.activeEvents.missing = true;
    } else if (state.randomEventsEnabled) {
      // Pick 1 evacuation random event + optional missing classmate event
      const evacPool = ["aftershock", "forgotten"];
      if (state.scenario.blockedSpot) evacPool.push("blocked");
      const chosen = evacPool[Math.floor(Math.random() * evacPool.length)];
      if (chosen === "blocked") state.activeEvents.blocked = true;
      if (chosen === "aftershock") state.activeEvents.aftershock = true;
      if (chosen === "forgotten") state.activeEvents.forgotten = true;
      if (Math.random() < 0.65) state.activeEvents.missing = true;
    }

    // Position dynamic campus props
    const sh = state.scenario.shelterSpot;
    campus.shelterBeacon.position.set(sh.x, sh.y, sh.z);
    campus.shelterBeacon.visible = !state.scenario.skipToAssembly;

    if (state.activeEvents.blocked && state.scenario.blockedSpot) {
      campus.blockedProp.position.set(
        state.scenario.blockedSpot.x,
        state.scenario.blockedSpot.y,
        state.scenario.blockedSpot.z
      );
      campus.blockedProp.visible = true;
    } else {
      campus.blockedProp.visible = false;
    }

    if (state.scenario.guideTeacherPos) {
      campus.guideTeacher.root.position.set(
        state.scenario.guideTeacherPos.x,
        state.scenario.guideTeacherPos.y,
        state.scenario.guideTeacherPos.z
      );
      campus.guideTeacher.root.visible = true;
    } else {
      campus.guideTeacher.root.visible = false;
    }

    campus.setRouteMarkers([], false);

    // UI Switch
    elTitle.classList.add("hidden");
    elResult.classList.add("hidden");
    elEventModal.classList.add("hidden");
    elHud.classList.remove("hidden");
    elShelterMeter.classList.add("hidden");

    elZoneIcon.textContent = state.scenario.icon;
    elZoneName.textContent = state.scenario.name;
    elZoneFloor.textContent = state.scenario.floorLabel;

    // Begin Drill!
    if (state.scenario.skipToAssembly) {
      state.stage = 4;
      campus.setRouteMarkers(state.activeWaypoints, state.showRouteGuide);
      window.SafetyAudio.playBroadcastChime();
      setBroadcast("📢 集合區廣播", state.scenario.introBroadcast, "calm-mode", true);
    } else {
      state.stage = 1;
      state.quakeActive = true;
      window.SafetyAudio.playAlertTone();
      window.SafetyAudio.startRumble();
      setBroadcast("🚨 地震速報・緊急廣播", state.scenario.introBroadcast, "alert-mode", true);
    }

    updateStageUI();
    updatePostureUI();
  }

  // =========================================================================
  // MODAL DECISION HANDLER (Blocked Path / Forgotten Item / Missing Classmate)
  // =========================================================================
  function openEventModal(eventKey, onResolved) {
    const ev = RANDOM_EVENTS[eventKey];
    if (!ev) return;
    resetControls();
    state.mode = "modal";
    document.getElementById("event-badge").textContent = ev.badge;
    document.getElementById("event-title").textContent = ev.title;
    document.getElementById("event-desc").textContent = ev.desc;

    const choicesBox = document.getElementById("event-choices");
    choicesBox.innerHTML = "";

    // Shuffle choices slightly so correct answer isn't always first
    const shuffled = [...ev.choices].sort(() => Math.random() - 0.5);
    shuffled.forEach((ch) => {
      const btn = document.createElement("button");
      btn.className = "choice-btn";
      btn.textContent = ch.text;
      btn.addEventListener("click", () => {
        elEventModal.classList.add("hidden");
        state.mode = "playing";
        if (ch.correct) {
          window.SafetyAudio.playSuccess();
          showToast(ch.feedback, "good");
          state.actionLog.push("✅ " + ch.log);
        } else {
          recordCorrection(ch.metric, ch.penalty || 20, ch.feedback, ch.advice, ch.log);
        }
        if (onResolved) onResolved(ch.correct);
      });
      choicesBox.appendChild(btn);
    });

    elEventModal.classList.remove("hidden");
  }

  // =========================================================================
  // INTERACT ACTION (E KEY / BUTTON)
  // =========================================================================
  function triggerInteract() {
    if (!canControl()) return;

    // 1. Guide Teacher interaction during Blocked Path event
    if (state.stage === 3 && state.activeEvents.blocked && !state.activeEvents.blockedResolved) {
      const dTeacher = state.playerPos.distanceTo(campus.guideTeacher.root.position);
      const dBlock = state.playerPos.distanceTo(campus.blockedProp.position);
      if (dTeacher < 4.5 || dBlock < 4.2) {
        openEventModal("blocked_path", () => {
          state.activeEvents.blockedResolved = true;
          state.activeWaypoints = state.scenario.alternateWaypoints.map((w) => ({ ...w }));
          state.currentWpIdx = 0;
          campus.setRouteMarkers(state.activeWaypoints, state.showRouteGuide);
          updateStageUI();
        });
        return;
      }
    }

    // 2. Assembly Point Check-in
    if (state.stage === 4 && !state.assemblyCheckedIn) {
      const dAsm = Math.hypot(state.playerPos.x - ASSEMBLY_POINT.x, state.playerPos.z - ASSEMBLY_POINT.z);
      if (dAsm < 4.5) {
        state.assemblyCheckedIn = true;
        window.SafetyAudio.playSuccess();
        state.actionLog.push("✅ 安全抵達下操場最終集合地點，並配合班級整隊清點。");
        if (state.activeEvents.missing) {
          state.activeEvents.missingPhase = 1;
          showToast("清點人數時發現同學小宇還沒到！請走向東側指揮中心師長按 E 回報！", "warn");
          setBroadcast("📢 集合區清點", "各班正在清點人數，若發現同學未到齊，請立即向指揮中心師長回報！", "calm-mode", true);
          updateStageUI();
        } else {
          finishDrill();
        }
        return;
      }
    }

    // 3. Report Missing Classmate to Command Center Teacher
    if (state.stage === 4 && state.activeEvents.missing && state.activeEvents.missingPhase === 1) {
      const dCmd = state.playerPos.distanceTo(campus.commandTeacher.root.position);
      if (dCmd < 4.8) {
        state.isReporting = true;
        openEventModal("missing_classmate", () => {
          state.activeEvents.missingPhase = 2;
          state.isReporting = false;
          setTimeout(() => finishDrill(), 650);
        });
        return;
      }
    }

    showToast("目前附近沒有需要互動的師長或設施喔！", "");
  }

  // =========================================================================
  // FINISH DRILL & GENERATE PERSONAL ANALYSIS CARD
  // =========================================================================
  function finishDrill() {
    state.mode = "result";
    window.SafetyAudio.stopRumble();
    window.SafetyAudio.playSuccess();

    const s = state.scores;
    const total = Math.round((s.detect + s.protect + s.route + s.order + s.assembly) / 5);

    document.getElementById("result-subtitle").textContent =
      `小英雄：${state.playerName} ｜ 演練情境：${state.scenario.name}（${state.scenario.situation}）`;
    document.getElementById("result-total-score").textContent = String(total);
    document.getElementById("result-corrections").textContent = String(state.corrections);

    const rankEl = document.getElementById("result-rank-badge");
    if (total >= 95) rankEl.textContent = "🏆 南和金牌防災小英雄";
    else if (total >= 85) rankEl.textContent = "🌟 防災守護星";
    else if (total >= 70) rankEl.textContent = "🛡️ 勇氣應變員";
    else rankEl.textContent = "🌱 防災見習生（再練一次更熟練！）";

    const metrics = [
      { label: "災害辨識", val: s.detect },
      { label: "自我保護", val: s.protect },
      { label: "疏散路線判斷", val: s.route },
      { label: "疏散秩序", val: s.order },
      { label: "集合與回報", val: s.assembly }
    ];
    const metricsBox = document.getElementById("result-metrics");
    metricsBox.innerHTML = "";
    metrics.forEach((m) => {
      const row = document.createElement("div");
      row.className = "metric-row";
      row.innerHTML = `
        <div class="metric-top">
          <span>${m.label}</span>
          <span>${m.val} / 100</span>
        </div>
        <div class="metric-bar-track">
          <div class="metric-bar-fill" style="width: ${m.val}%"></div>
        </div>
      `;
      metricsBox.appendChild(row);
    });

    const adviceArr = Array.from(state.adviceSet);
    const focusEl = document.getElementById("result-next-focus");
    if (adviceArr.length === 0) {
      focusEl.textContent =
        "表現滿分！你完整落實了「趴下、掩護、穩住」與「不推、不跑、不語」，並且正確遵循南和國小防災地圖抵達下操場集合。歡迎挑戰其他校園情境！";
    } else {
      focusEl.textContent = adviceArr.join(" ");
    }

    const logBox = document.getElementById("result-log-section");
    const logList = document.getElementById("result-log-list");
    if (state.actionLog.length > 0) {
      logBox.classList.remove("hidden");
      logList.innerHTML = state.actionLog.map((item) => `<li>${item}</li>`).join("");
    } else {
      logBox.classList.add("hidden");
    }

    elHud.classList.add("hidden");
    elResult.classList.remove("hidden");
    window.SafetyAudio.speak(`演練安全完成！你的防災能力總分是 ${total} 分，做得非常棒！`);
  }

  // =========================================================================
  // MOVEMENT, STAIR HEIGHT & DRILL LOGIC UPDATE
  // =========================================================================
  function updatePlayerElevation() {
    const x = state.playerPos.x;
    const z = state.playerPos.z;

    // Check if on West Staircase (x: -3.4..-1.0, z: 8.2..11.6)
    if (x >= -3.6 && x <= -0.8 && z >= 8.2 && z <= 11.6) {
      const t = THREE.MathUtils.clamp((z - 8.4) / 3.0, 0, 1);
      state.playerPos.y = t * 4.5;
      return;
    }
    // Check if on East Staircase (x: 1.2..3.6, z: 8.2..11.6)
    if (x >= 1.0 && x <= 3.8 && z >= 8.2 && z <= 11.6) {
      const t = THREE.MathUtils.clamp((z - 8.4) / 3.0, 0, 1);
      state.playerPos.y = t * 4.5;
      return;
    }
    // Check if on Admin North Staircase (x: -31..-26.5, z: -11.2..-7.8)
    if (x >= -31.5 && x <= -26.2 && z >= -11.2 && z <= -7.8) {
      const t = THREE.MathUtils.clamp((z - -11.0) / 3.0, 0, 1);
      state.playerPos.y = t * 4.5;
      return;
    }

    // Clamp cleanly on 2F floors so player never drops off ledges
    if (state.playerPos.y > 2.2) {
      state.playerPos.y = 4.5;
      // If on Admin 2F (x < -25)
      if (x < -25) {
        state.playerPos.x = THREE.MathUtils.clamp(x, -33.0, -26.6);
        state.playerPos.z = THREE.MathUtils.clamp(z, -11.0, 9.6);
      } else {
        // Main Building 2F
        state.playerPos.x = THREE.MathUtils.clamp(x, -24.5, 25.0);
        state.playerPos.z = THREE.MathUtils.clamp(z, 10.2, 18.0);
      }
    } else {
      state.playerPos.y = 0;
      state.playerPos.x = THREE.MathUtils.clamp(x, -36, 46);
      state.playerPos.z = THREE.MathUtils.clamp(z, -15.5, 31);
    }
  }

  function updateDrillLogic(dt) {
    // Tick cooldowns
    Object.keys(state.cooldowns).forEach((k) => {
      if (state.cooldowns[k] > 0) state.cooldowns[k] = Math.max(0, state.cooldowns[k] - dt);
    });

    state.stageTimer += dt;

    // Check hazard proximity
    if (state.scenario.hazards && state.cooldowns.hazard <= 0) {
      for (const hz of state.scenario.hazards) {
        const d = Math.hypot(state.playerPos.x - hz.x, state.playerPos.z - hz.z);
        if (Math.abs(state.playerPos.y - hz.y) < 1.5 && d < hz.radius && (state.quakeActive || state.aftershockActive)) {
          state.cooldowns.hazard = 4.5;
          recordCorrection(
            "detect",
            10,
            `⚠️ 你太靠近「${hz.name}」了！快移動到安全掩護位置！`,
            `地震發生時請立刻遠離${hz.name}等容易傾倒或碎裂的區域。`,
            `搖晃期間靠近危險區域（${hz.name}）。`
          );
        }
      }
    }

    // STAGE 1 & 2: Alert -> Drop, Cover, Hold On
    if (state.stage === 1 || state.stage === 2) {
      const sh = state.scenario.shelterSpot;
      const distToShelter = Math.hypot(state.playerPos.x - sh.x, state.playerPos.z - sh.z);
      const inShelter = distToShelter <= sh.radius && Math.abs(state.playerPos.y - sh.y) < 1.5;

      if (state.stage === 1 && (inShelter || state.isCrouching || state.stageTimer > 3.5)) {
        if (state.stageTimer > 6.0 && !inShelter && state.cooldowns.earlyMove <= 0) {
          state.cooldowns.earlyMove = 5.0;
          recordCorrection(
            "detect",
            10,
            "聽到地震警報後要立刻停止活動，盡快移動到綠色安全掩護區喔！",
            "聽到地震警報時，應第一時間辨識環境並迅速尋找安全掩護位置。",
            "地震警報響起後較晚移動至掩護位置。"
          );
        }
        if (inShelter) {
          state.stage = 2;
          updateStageUI();
          showToast("已進入安全掩護區！請按 C 保持「趴下、掩護、穩住」！", "good");
        }
      }

      if (state.stage === 2) {
        elShelterMeter.classList.remove("hidden");
        if (inShelter && state.isCrouching) {
          state.shelterProgress = Math.min(100, state.shelterProgress + dt * 24);
          elShelterText.textContent = "🛡️ 很好！保持「趴下、掩護、穩住」直到主震停止...";
        } else {
          elShelterText.textContent = inShelter
            ? "👇 請按下 C 鍵「趴下、掩護、穩住」保護頭頸！"
            : "🛡️ 請留在綠色安全掩護區內，不要在搖晃時亂跑！";
          if (!inShelter && state.cooldowns.earlyMove <= 0) {
            state.cooldowns.earlyMove = 4.5;
            recordCorrection(
              "protect",
              10,
              "還在搖晃中！請回到安全掩護位置按 C 穩住，不要提早撤離！",
              "地震搖晃尚未停止前，應留在安全位置持續保持「趴下、掩護、穩住」。",
              "主震搖晃期間離開掩護位置。"
            );
          }
        }
        const pct = Math.round(state.shelterProgress);
        elShelterPct.textContent = pct + "%";
        elShelterFill.style.width = pct + "%";

        if (state.shelterProgress >= 100) {
          // Main quake finished! Move to Stage 3 (Safe Evacuation)
          state.quakeActive = false;
          window.SafetyAudio.stopRumble();
          window.SafetyAudio.playBroadcastChime();
          elShelterMeter.classList.add("hidden");
          campus.shelterBeacon.visible = false;
          state.isCrouching = false;

          state.actionLog.push("✅ 主震期間於安全位置確實執行「趴下、掩護、穩住」。");
          state.stage = 3;
          campus.setRouteMarkers(state.activeWaypoints, state.showRouteGuide);
          setBroadcast("📢 疏散廣播", state.scenario.evacBroadcast, "calm-mode", true);
          showToast("搖晃停止！請按 H 護頭，遵守「不推、不跑、不語」前往下操場！", "good");
          updateStageUI();
          updatePostureUI();
        }
      }
    }

    // STAGE 3: Safe Evacuation
    if (state.stage === 3) {
      // Handle Aftershock Random Event
      if (state.aftershockActive) {
        elShelterMeter.classList.remove("hidden");
        if (state.isCrouching) {
          state.aftershockProgress = Math.min(100, state.aftershockProgress + dt * 32);
          elShelterText.textContent = "🛡️ 餘震發生！做得好，保持蹲低護頭直到餘震停止...";
        } else {
          elShelterText.textContent = actionHints("⚡ 餘震來了！快停止移動並按 C 蹲下護頭穩住！");
        }
        const pct = Math.round(state.aftershockProgress);
        elShelterPct.textContent = pct + "%";
        elShelterFill.style.width = pct + "%";

        if (state.aftershockProgress >= 100) {
          state.aftershockActive = false;
          state.activeEvents.aftershockDone = true;
          state.isCrouching = false;
          window.SafetyAudio.stopRumble();
          window.SafetyAudio.playSuccess();
          elShelterMeter.classList.add("hidden");
          state.actionLog.push("✅ 疏散途中遇餘震，立即停步蹲低護頭穩住。");
          showToast("餘震停止了！請重新按 H 護頭，繼續安全前往下操場！", "good");
          updatePostureUI();
        }
        return;
      }

      // Check Blocked Path collision
      if (state.activeEvents.blocked && !state.activeEvents.blockedResolved && campus.blockedProp.visible) {
        const dBlock = state.playerPos.distanceTo(campus.blockedProp.position);
        if (dBlock < 3.0 && state.cooldowns.blockedBump <= 0) {
          state.cooldowns.blockedBump = 4.0;
          triggerInteract();
          return;
        }
      }

      // Check Waypoint Progression
      const wp = state.activeWaypoints[state.currentWpIdx];
      if (wp) {
        const distWp = Math.hypot(state.playerPos.x - wp.x, state.playerPos.z - wp.z);
        if (distWp < 3.4 && Math.abs(state.playerPos.y - wp.y) < 1.6) {
          // Trigger mid-evacuation random events when passing waypoint 0
          if (state.currentWpIdx === 0) {
            if (state.activeEvents.aftershock && !state.activeEvents.aftershockTriggered) {
              state.activeEvents.aftershockTriggered = true;
              state.aftershockActive = true;
              state.aftershockProgress = 0;
              window.SafetyAudio.playAlertTone();
              window.SafetyAudio.startRumble();
              setBroadcast("⚡ 餘震警報", "注意！發生餘震！請立即停下腳步，就地按 C 蹲下護頭穩住！", "alert-mode", true);
              showToast("⚡ 餘震發生！快按 C 蹲下保護頭頸！", "warn");
              return;
            }
            if (state.activeEvents.forgotten && !state.activeEvents.forgottenTriggered) {
              state.activeEvents.forgottenTriggered = true;
              openEventModal("forgotten_item");
            }
          }

          state.currentWpIdx++;
          if (state.currentWpIdx >= state.activeWaypoints.length) {
            // Reached Assembly Area! Advance to Stage 4
            state.stage = 4;
            campus.setRouteMarkers([ASSEMBLY_POINT], state.showRouteGuide);
            window.SafetyAudio.playSuccess();
            setBroadcast("🚩 抵達最終集合地點", "已抵達下操場集合區！請進入綠色圓圈按 E 排隊整隊，配合人數清點！", "calm-mode", true);
            updateStageUI();
          } else {
            updateStageUI();
          }
        }
      }
    }

    // Update Context Interact Prompt
    let promptText = "";
    if (state.stage === 3 && state.activeEvents.blocked && !state.activeEvents.blockedResolved) {
      if (state.playerPos.distanceTo(campus.guideTeacher.root.position) < 4.5 ||
          state.playerPos.distanceTo(campus.blockedProp.position) < 4.2) {
        promptText = "聽從導護老師指示改道";
      }
    } else if (state.stage === 4 && !state.assemblyCheckedIn) {
      if (Math.hypot(state.playerPos.x - ASSEMBLY_POINT.x, state.playerPos.z - ASSEMBLY_POINT.z) < 4.5) {
        promptText = "就位整隊並配合人數清點";
      }
    } else if (state.stage === 4 && state.activeEvents.missing && state.activeEvents.missingPhase === 1) {
      if (state.playerPos.distanceTo(campus.commandTeacher.root.position) < 4.8) {
        promptText = "向指揮中心師長回報同學未到齊";
      }
    }

    if (promptText) {
      elInteractText.textContent = promptText;
      elInteractPrompt.classList.remove("hidden");
    } else {
      elInteractPrompt.classList.add("hidden");
    }
  }

  function updateMovementAndAnimation(dt, elapsed) {
    if (state.mode !== "playing") return;

    let moveX = joystick.x;
    let moveZ = joystick.z;
    if (keys["KeyW"] || keys["ArrowUp"]) moveZ -= 1;
    if (keys["KeyS"] || keys["ArrowDown"]) moveZ += 1;
    if (keys["KeyA"] || keys["ArrowLeft"]) moveX -= 1;
    if (keys["KeyD"] || keys["ArrowRight"]) moveX += 1;

    const isMoving = moveX !== 0 || moveZ !== 0;
    const tryingToRun = Boolean(keys["ShiftLeft"] || keys["ShiftRight"]);

    if (isMoving) {
      // Cannot walk fast while crouching
      if (state.isCrouching && state.aftershockActive) {
        if (state.cooldowns.earlyMove <= 0) {
          state.cooldowns.earlyMove = 3.5;
          recordCorrection(
            "protect",
            10,
            "餘震還沒停喔！請原地蹲低護頭，等餘震停止再移動！",
            "疏散途中遇到餘震時，應立刻停止移動並就地蹲低護頭穩住。",
            "餘震期間試圖繼續移動。"
          );
        }
        return;
      }

      // Check "不推、不跑、不語" during Evacuation
      if (state.stage === 3 && tryingToRun && state.cooldowns.run <= 0) {
        state.cooldowns.run = 4.0;
        recordCorrection(
          "order",
          15,
          "⚠️ 疏散時請遵守「不推、不跑、不語」！請放開 Shift，改為穩健行走！",
          "地震疏散時務必遵守「不推、不跑、不語」原則，切勿奔跑以免跌倒踩踏。",
          "疏散過程中按 Shift 奔跑（違反不推不跑不語原則）。"
        );
      }

      // Check head protection during evacuation
      if (state.stage === 3 && !state.isHeadProtected && !state.aftershockActive && state.cooldowns.head <= 0) {
        state.cooldowns.head = 8.0;
        recordCorrection(
          "protect",
          10,
          "💡 提醒：疏散移動時請按 H 鍵「護頭行動」，用書包或雙手保護頭部喔！",
          "離開建築物疏散時，記得用書包或雙手護住頭部，防範掉落物。",
          "疏散撤離時未啟動護頭動作。"
        );
      }

      const speed = state.isCrouching ? 2.4 : tryingToRun ? 8.2 : 5.8;
      const len = Math.max(1, Math.hypot(moveX, moveZ));
      const nx = moveX / len;
      const nz = moveZ / len;

      // Rotate movement relative to camera yaw
      const sin = Math.sin(state.camYaw);
      const cos = Math.cos(state.camYaw);
      const worldDx = nx * cos + nz * sin;
      const worldDz = -nx * sin + nz * cos;

      state.playerPos.x += worldDx * speed * dt;
      state.playerPos.z += worldDz * speed * dt;
      state.playerYaw = Math.atan2(worldDx, worldDz);
      state.walkCycle += dt * (tryingToRun ? 13 : 9);

      updatePlayerElevation();
    }

    // Apply character transform & 3D posture animation
    playerChar.root.position.copy(state.playerPos);
    playerChar.root.rotation.y = state.playerYaw;

    if (state.isCrouching) {
      // 趴下、掩護、穩住 3D Posture!
      playerChar.bodyGroup.position.y = -0.45;
      playerChar.bodyGroup.rotation.x = 0.45;
      playerChar.leftArmPivot.rotation.x = -2.5;
      playerChar.rightArmPivot.rotation.x = -2.5;
      playerChar.leftLeg.rotation.x = -0.8;
      playerChar.rightLeg.rotation.x = -0.8;
      if (playerChar.backpack) {
        playerChar.backpack.position.set(0, 1.98, 0.08);
        playerChar.backpack.rotation.x = Math.PI / 2;
      }
    } else {
      playerChar.bodyGroup.position.y = 0;
      playerChar.bodyGroup.rotation.x = 0;
      const swing = isMoving ? Math.sin(state.walkCycle) * 0.55 : 0;
      playerChar.leftLeg.rotation.x = swing;
      playerChar.rightLeg.rotation.x = -swing;

      if (state.isHeadProtected) {
        // 護頭行動 3D Posture! Backpack lifted cleanly over head
        playerChar.leftArmPivot.rotation.x = -2.75;
        playerChar.rightArmPivot.rotation.x = -2.75;
        if (playerChar.backpack) {
          playerChar.backpack.position.set(0, 2.08, 0.04);
          playerChar.backpack.rotation.x = Math.PI / 2;
        }
      } else if (state.isReporting) {
        playerChar.rightArmPivot.rotation.x = -2.8;
        playerChar.leftArmPivot.rotation.x = 0;
        if (playerChar.backpack) {
          playerChar.backpack.position.set(0, 1.06, -0.34);
          playerChar.backpack.rotation.x = 0;
        }
      } else {
        playerChar.leftArmPivot.rotation.x = -swing * 0.8;
        playerChar.rightArmPivot.rotation.x = swing * 0.8;
        if (playerChar.backpack) {
          playerChar.backpack.position.set(0, 1.06, -0.34);
          playerChar.backpack.rotation.x = 0;
        }
      }
    }

    // Guiding Teacher friendly wave animation
    if (campus.guideTeacher.root.visible) {
      campus.guideTeacher.rightArmPivot.rotation.z = -0.5 + Math.sin(elapsed * 5) * 0.35;
      campus.guideTeacher.rightArmPivot.rotation.x = -2.2;
    }
    campus.commandTeacher.rightArmPivot.rotation.z = -0.4 + Math.sin(elapsed * 3.5) * 0.2;
    campus.commandTeacher.rightArmPivot.rotation.x = -2.0;
  }

  // =========================================================================
  // MINIMAP & OFFICIAL MAP CANVAS RENDERER
  // =========================================================================
  function drawCampusMap(ctx, w, h, isFull) {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#eaf6ee";
    ctx.fillRect(0, 0, w, h);

    // Map world X [-38..48] -> [12..w-12], Z [-32..36] -> [12..h-12]
    const toX = (wx) => ((wx + 38) / 86) * (w - 24) + 12;
    const toY = (wz) => ((wz + 32) / 68) * (h - 24) + 12;

    // Upper Playground
    ctx.fillStyle = "#e89882";
    ctx.fillRect(toX(-24), toY(-30), toX(24) - toX(-24), toY(-20) - toY(-30));
    ctx.fillStyle = "#91d485";
    ctx.fillRect(toX(-19), toY(-28), toX(19) - toX(-19), toY(-22) - toY(-28));

    // Retaining Walls (hazard gray bars)
    ctx.fillStyle = "#9aa5b1";
    ctx.fillRect(toX(-23), toY(-17.8), toX(-3) - toX(-23), 4);
    ctx.fillRect(toX(3), toY(-17.8), toX(23) - toX(3), 4);

    // Lower Playground (下操場)
    ctx.fillStyle = "#48b88a";
    ctx.fillRect(toX(-23), toY(-13.5), toX(23) - toX(-23), toY(1.5) - toY(-13.5));

    // Main Building (教學大樓)
    ctx.fillStyle = "#fce7bc";
    ctx.strokeStyle = "#b08d57";
    ctx.lineWidth = 1.5;
    ctx.fillRect(toX(-25), toY(10), toX(26) - toX(-25), toY(18.5) - toY(10));
    ctx.strokeRect(toX(-25), toY(10), toX(26) - toX(-25), toY(18.5) - toY(10));

    // Admin & Science Building (行政樓)
    ctx.fillRect(toX(-33.5), toY(-12), toX(-26.5) - toX(-33.5), toY(10) - toY(-12));
    ctx.strokeRect(toX(-33.5), toY(-12), toX(-26.5) - toX(-33.5), toY(10) - toY(-12));

    // East Campus: Playground, Kitchen, Hetong Farm, Butterfly House
    ctx.fillStyle = "#ffe599";
    ctx.beginPath();
    ctx.arc(toX(31), toY(-6), isFull ? 24 : 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#f9e5c8";
    ctx.fillRect(toX(38.5), toY(-12.5), toX(45.5) - toX(38.5), toY(-3.5) - toY(-12.5));
    ctx.fillStyle = "#8fd48c";
    ctx.fillRect(toX(38.5), toY(0.5), toX(45) - toX(38.5), toY(9) - toY(0.5));
    ctx.fillStyle = "#ffd6e0";
    ctx.fillRect(toX(38.5), toY(11.5), toX(45) - toX(38.5), toY(18) - toY(11.5));

    // Front Roundabout
    ctx.fillStyle = "#70c774";
    ctx.beginPath();
    ctx.arc(toX(0), toY(25.5), isFull ? 18 : 7, 0, Math.PI * 2);
    ctx.fill();

    // Labels for Full Map
    if (isFull) {
      ctx.fillStyle = "#1d3557";
      ctx.font = "bold 13px 'Microsoft JhengHei', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("上操場", toX(0), toY(-24.5));
      ctx.fillText("護坡擋土牆（避開）", toX(-13), toY(-18.6));
      ctx.fillText("最終集合地點（下操場）", toX(0), toY(-8.8));
      ctx.fillText("🏥 急救站", toX(-18), toY(-2.5));
      ctx.fillText("📢 指揮中心", toX(11), toY(-2.5));
      ctx.fillText("2F 自然", toX(-30), toY(-3));
      ctx.fillText("1F 辦公", toX(-30), toY(1.5));
      ctx.fillText("2F 圖書室 / 1F 一~二甲", toX(-12), toY(14.8));
      ctx.fillText("中廊", toX(0), toY(14.8));
      ctx.fillText("2F 活動中心 / 1F 三~六甲", toX(14), toY(14.8));
      ctx.fillText("遊戲區", toX(31), toY(-5.5));
      ctx.fillText("廚房", toX(42), toY(-7.5));
      ctx.fillText("和童農場", toX(41.8), toY(5.2));
      ctx.fillText("蝴蝶館", toX(41.8), toY(15.2));
      ctx.fillText("校門口 & 圓環", toX(0), toY(30.5));

      // Draw Official Evacuation Arrows (Red external arrows converging to 下操場中央)
      ctx.strokeStyle = "#e63946";
      ctx.lineWidth = 2.5;
      [
        [[-12, 10], [-3, -5]],
        [[12, 10], [3, -5]],
        [[0, 10], [0, -4]],
        [[-27, -9], [-5, -6]],
        [[36, 4], [25, -5], [6, -6]],
        [[0, -20], [0, -10]]
      ].forEach((pts) => {
        ctx.beginPath();
        ctx.moveTo(toX(pts[0][0]), toY(pts[0][1]));
        for (let i = 1; i < pts.length; i++) ctx.lineTo(toX(pts[i][0]), toY(pts[i][1]));
        ctx.stroke();
      });
    }

    // Active Route Line
    if (state.mode === "playing" && state.stage >= 3 && state.activeWaypoints.length > 0) {
      ctx.strokeStyle = "#2b8be6";
      ctx.lineWidth = isFull ? 3.5 : 2.2;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(toX(state.playerPos.x), toY(state.playerPos.z));
      for (let i = state.currentWpIdx; i < state.activeWaypoints.length; i++) {
        ctx.lineTo(toX(state.activeWaypoints[i].x), toY(state.activeWaypoints[i].z));
      }
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Assembly Point Dot (Green)
    ctx.fillStyle = "#16875c";
    ctx.beginPath();
    ctx.arc(toX(ASSEMBLY_POINT.x), toY(ASSEMBLY_POINT.z), isFull ? 9 : 5, 0, Math.PI * 2);
    ctx.fill();

    // Command Teacher Dot (Orange)
    ctx.fillStyle = "#ff9f1c";
    ctx.beginPath();
    ctx.arc(toX(COMMAND_CENTER.x), toY(COMMAND_CENTER.z), isFull ? 7 : 3.8, 0, Math.PI * 2);
    ctx.fill();

    // Blocked spot dot (Red)
    if (campus.blockedProp.visible) {
      ctx.fillStyle = "#f97352";
      ctx.beginPath();
      ctx.arc(toX(campus.blockedProp.position.x), toY(campus.blockedProp.position.z), isFull ? 8 : 4.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Player Dot (Blue)
    if (state.mode !== "title") {
      ctx.fillStyle = "#1d70c4";
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(toX(state.playerPos.x), toY(state.playerPos.z), isFull ? 8 : 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  // =========================================================================
  // MAIN RENDER LOOP
  // =========================================================================
  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.getElapsedTime();

    if (state.mode === "playing") {
      if (canControl()) updateMovementAndAnimation(dt, elapsed);
      updateDrillLogic(dt);
      // Auto-hide 2F cutaway slab while player is inside 1F Main Building for crystal-clear view
      const inside1FMain =
        state.playerPos.y < 1.8 &&
        state.playerPos.z > 9.5 &&
        state.playerPos.x > -26 &&
        state.playerPos.x < 27;
      campus.upperFloorGroup.visible = !inside1FMain;
    } else {
      campus.upperFloorGroup.visible = true;
    }

    // Swaying props during earthquake / aftershock (gentle, friendly motion)
    const shakeStrength = state.quakeActive ? 1.0 : state.aftershockActive ? 0.75 : 0;
    campus.swayingProps.forEach((p, idx) => {
      const targetRot = shakeStrength > 0
        ? Math.sin(elapsed * 9 + idx) * p.amp * shakeStrength
        : Math.sin(elapsed * 1.4 + idx) * 0.008;
      p.obj.rotation.z = targetRot;
    });

    // Floating route beacons animation
    campus.routeGroup.children.forEach((child, idx) => {
      if (child.userData.isFloating) {
        child.position.y = child.userData.baseY + Math.sin(elapsed * 3.2 + idx) * 0.22;
        child.rotation.y += dt * 1.8;
      }
    });

    // Camera follow + gentle earthquake shake
    if (state.mode === "title") {
      // Gentle scenic flyover of Nanhe Elementary School
      const angle = elapsed * 0.14;
      camera.position.set(Math.sin(angle) * 34, 24, Math.cos(angle) * 34 + 2);
      camera.lookAt(0, 2, 2);
    } else {
      const targetX = state.playerPos.x;
      const targetY = state.playerPos.y + 1.5;
      const targetZ = state.playerPos.z;

      const camX = targetX + Math.sin(state.camYaw) * Math.cos(state.camPitch) * state.camDist;
      const camY = targetY + Math.sin(state.camPitch) * state.camDist + 1.2;
      const camZ = targetZ + Math.cos(state.camYaw) * Math.cos(state.camPitch) * state.camDist;

      const sx = shakeStrength > 0 ? (Math.sin(elapsed * 28) * 0.18 * shakeStrength) : 0;
      const sy = shakeStrength > 0 ? (Math.cos(elapsed * 24) * 0.12 * shakeStrength) : 0;

      camera.position.set(camX + sx, Math.max(1.5, camY + sy), camZ);
      camera.lookAt(targetX, targetY, targetZ);

      drawCampusMap(minimapCtx, minimapCanvas.width, minimapCanvas.height, false);
    }

    renderer.render(scene, camera);
  }

  // =========================================================================
  // INPUT & BUTTON BINDINGS
  // =========================================================================
  window.addEventListener("keydown", (e) => {
    if (!canControl()) {
      if (e.code === "Escape" && !elMapModal.classList.contains("hidden")) {
        elMapModal.classList.add("hidden");
      }
      return;
    }

    if (e.target.closest?.("input, textarea, select, [contenteditable]")) return;
    keys[e.code] = true;
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) e.preventDefault();
    if (e.repeat) return;
    if (e.code === "KeyC") {
      state.isCrouching = !state.isCrouching;
      if (state.isCrouching) state.isHeadProtected = false;
      updatePostureUI();
    } else if (e.code === "KeyH") {
      state.isHeadProtected = !state.isHeadProtected;
      if (state.isHeadProtected) state.isCrouching = false;
      updatePostureUI();
    } else if (e.code === "KeyE") {
      triggerInteract();
    } else if (e.code === "KeyM") {
      openMapModal();
    }
  });

  window.addEventListener("keyup", (e) => {
    keys[e.code] = false;
  });

  // Each control owns a separate pointer, so movement and camera can be used together.
  const movePad = document.getElementById("touch-move");
  const moveStick = document.getElementById("touch-stick");
  const viewPad = renderer.domElement;
  function canControl() {
    return state.mode === "playing" && elMapModal.classList.contains("hidden");
  }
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
    Object.keys(keys).forEach((code) => { keys[code] = false; });
  }
  function updateStick(event) {
    const rect = movePad.getBoundingClientRect();
    const dx = event.clientX - (rect.left + rect.width / 2);
    const dy = event.clientY - (rect.top + rect.height / 2);
    const radius = rect.width * 0.34;
    const distance = Math.hypot(dx, dy);
    const ux = distance ? dx / distance : 0;
    const uy = distance ? dy / distance : 0;
    const travel = Math.min(radius, distance);
    const strength = THREE.MathUtils.clamp((distance / radius - 0.15) / 0.85, 0, 1);
    joystick.x = ux * strength;
    joystick.z = uy * strength;
    moveStick.style.transform = 'translate(' + ux * travel + 'px,' + uy * travel + 'px)';
  }
  movePad.addEventListener("pointerdown", (e) => {
    if (!canControl() || joystick.id !== null || e.button !== 0) return;
    e.preventDefault();
    joystick.id = e.pointerId;
    movePad.setPointerCapture(e.pointerId);
    updateStick(e);
  });
  movePad.addEventListener("pointermove", (e) => {
    if (e.pointerId === joystick.id && canControl()) updateStick(e);
  });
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
    state.camPitch = THREE.MathUtils.clamp(state.camPitch + dy * 0.004, 0.18, 1.05);
  });
  for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
    movePad.addEventListener(type, (e) => releaseMove(e.pointerId));
    viewPad.addEventListener(type, (e) => releaseOrbit(e.pointerId));
  }
  window.addEventListener("blur", resetControls);
  document.addEventListener("visibilitychange", () => { if (document.hidden) resetControls(); });
  renderer.domElement.addEventListener("wheel", (e) => {
    if (!canControl()) return;
    state.camDist = THREE.MathUtils.clamp(state.camDist + e.deltaY * 0.008, 6.5, 22);
  });

  // On-screen 3D Action Buttons
  btnActCrouch.addEventListener("click", () => {
    if (!canControl()) return;
    state.isCrouching = !state.isCrouching;
    if (state.isCrouching) state.isHeadProtected = false;
    updatePostureUI();
  });
  btnActHead.addEventListener("click", () => {
    if (!canControl()) return;
    state.isHeadProtected = !state.isHeadProtected;
    if (state.isHeadProtected) state.isCrouching = false;
    updatePostureUI();
  });
  btnActInteract.addEventListener("click", () => triggerInteract());

  // Title Screen Buttons
  document.getElementById("btn-random-scenario").addEventListener("click", () => {
    state.selectedScenarioIdx = Math.floor(Math.random() * SCENARIOS.length);
    renderScenarioCards();
  });
  document.getElementById("btn-start-drill").addEventListener("click", () => {
    startDrill(state.selectedScenarioIdx);
  });
  document.getElementById("btn-view-official-map").addEventListener("click", openMapModal);

  // HUD Toolbar Buttons
  function openMapModal() {
    resetControls();
    drawCampusMap(fullmapCtx, fullmapCanvas.width, fullmapCanvas.height, true);
    elMapModal.classList.remove("hidden");
  }
  document.getElementById("btn-open-map").addEventListener("click", openMapModal);
  document.getElementById("btn-close-map").addEventListener("click", () => {
    elMapModal.classList.add("hidden");
  });

  const btnToggleGuide = document.getElementById("btn-toggle-guide");
  btnToggleGuide.addEventListener("click", () => {
    state.showRouteGuide = !state.showRouteGuide;
    btnToggleGuide.classList.toggle("active", state.showRouteGuide);
    if (state.stage >= 3) {
      campus.setRouteMarkers(state.activeWaypoints, state.showRouteGuide);
    }
  });

  const btnToggleSound = document.getElementById("btn-toggle-sound");
  btnToggleSound.addEventListener("click", () => {
    const on = window.SafetyAudio.toggle();
    btnToggleSound.textContent = on ? "🔊" : "🔇";
  });

  document.getElementById("btn-back-menu").addEventListener("click", () => {
    window.SafetyAudio.stopRumble();
    resetControls();
    state.mode = "title";
    state.quakeActive = false;
    state.aftershockActive = false;
    elHud.classList.add("hidden");
    elEventModal.classList.add("hidden");
    elTitle.classList.remove("hidden");
  });

  // Result Screen Buttons
  document.getElementById("btn-retry-scenario").addEventListener("click", () => {
    startDrill(state.selectedScenarioIdx);
  });
  document.getElementById("btn-next-scenario").addEventListener("click", () => {
    const nextIdx = (state.selectedScenarioIdx + 1) % SCENARIOS.length;
    startDrill(nextIdx);
  });
  document.getElementById("btn-return-title").addEventListener("click", () => {
    state.mode = "title";
    elResult.classList.add("hidden");
    elTitle.classList.remove("hidden");
    renderScenarioCards();
  });

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  // Boot
  renderScenarioCards();
  animate();
})();
