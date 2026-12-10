/**
 * js/game.js
 * 《從南和出發——世界旅行家》
 * 三層世界主控引擎：
 * - Layer 1: 南和國小旅行基地（起點、任務中心、臺灣文化站、世界旅行展示館、3D 地球儀傳送台）
 * - Layer 2: 可自由旋轉與縮放的 3D 互動地球（6 國精準經緯度定位與 10 大知識入口）
 * - Layer 3: 各國微型 3D 探索場景（日本、英國、埃及可自由探索；澳洲、菲律賓明確標示建置中與知識預覽）
 */
(function () {
  const STORAGE_KEY = "nanhe_world_traveler_v1";

  // -------------------------------------------------------------------------
  // Persistent Progress State (LocalStorage only, zero PII / no login)
  // -------------------------------------------------------------------------
  const defaultState = () => ({
    playerName: "南和世界旅行家",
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
      return Object.assign(defaultState(), JSON.parse(raw));
    } catch (_) {
      return defaultState();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {}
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
  let globeZoom = 13.8;
  let globeTargetRot = null;
  let globeDragging = false;
  let globePointerMoved = false;
  let lastPointerX = 0;
  let lastPointerY = 0;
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
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xbfe7ff);

  const camera = new THREE.PerspectiveCamera(52, window.innerWidth / window.innerHeight, 0.2, 260);

  // Lighting
  const hemiLight = new THREE.HemisphereLight(0xffffff, 0x94a3b8, 0.85);
  scene.add(hemiLight);
  const sunLight = new THREE.DirectionalLight(0xfffbeb, 0.85);
  sunLight.position.set(26, 44, 24);
  sunLight.castShadow = true;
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

  // Raycaster for 3D Globe Pin Clicking
  const raycaster = new THREE.Raycaster();
  const pointerNDC = new THREE.Vector2();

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
    toastTimer = setTimeout(() => $("feedback-toast").classList.add("hidden"), 3400);
  }

  let bannerTimer = null;
  function showBigBanner(icon, title, sub) {
    $("big-banner-icon").textContent = icon;
    $("big-banner-title").textContent = title;
    $("big-banner-sub").textContent = sub;
    $("big-banner").classList.remove("hidden");
    launchConfetti();
    clearTimeout(bannerTimer);
    bannerTimer = setTimeout(() => $("big-banner").classList.add("hidden"), 2500);
  }

  function runTravelTransition(message, callback) {
    window.TravelAudio.playTravelPortal();
    $("travel-transition-text").textContent = message;
    $("travel-transition").classList.remove("hidden");
    setTimeout(() => {
      if (callback) callback();
      setTimeout(() => $("travel-transition").classList.add("hidden"), 320);
    }, 420);
  }

  // -------------------------------------------------------------------------
  // Layer Switching (Layer 1 Campus <-> Layer 2 Globe <-> Layer 3 Countries)
  // -------------------------------------------------------------------------
  function enterCampus(skipTransition) {
    const apply = () => {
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
      camPitch = 0.42;

      $("globe-hud").classList.add("hidden");
      $("touch-move").classList.remove("hidden");
      $("hud-bottom-center").classList.remove("hidden");
      $("minimap-wrapper").classList.remove("hidden");
      updateHUD();
      showToast("回到南和國小旅行基地！可至展示館欣賞收藏", "🏫");
    };
    if (skipTransition) apply();
    else runTravelTransition("🏫 正在返回南和國小旅行基地...", apply);
  }

  function enterGlobe() {
    closeAllModals();
    runTravelTransition("🌍 正在啟動神祕 3D 地球儀...", () => {
      currentLayer = "globe";
      campusGroup.visible = false;
      globeGroup.visible = true;
      countryGroup.visible = false;
      playerChar.root.visible = false;
      scene.background = new THREE.Color(0x0b1630);

      globeZoom = 13.8;
      $("globe-hud").classList.remove("hidden");
      $("touch-move").classList.add("hidden");
      $("hud-bottom-center").classList.add("hidden");
      $("minimap-wrapper").classList.add("hidden");
      $("interact-prompt").classList.add("hidden");

      renderGlobeCountryBar();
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
    runTravelTransition(`✈️ 正從南和飛往 ${country.flag} ${country.name}...`, () => {
      // Clear previous country meshes
      while (countryGroup.children.length > 0) {
        countryGroup.remove(countryGroup.children[0]);
      }
      activeCountryWorld = window.TravelCountries.buildCountryScene(countryId, countryGroup);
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
      camPitch = 0.42;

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
    const list = unfinished.length ? unfinished : pool;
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

  function updateHUD() {
    const totalCountries = window.WORLD_DATA.COUNTRIES.length;
    $("hud-stamp-count").textContent = `${state.stamps.length}/${totalCountries}`;
    $("btn-toggle-mode").textContent = state.mode === "quest" ? "🎯 任務旅行" : "🧭 自由旅行";

    const badge = $("hud-layer-badge");
    const mTitle = $("hud-mission-title");
    const mDesc = $("hud-mission-desc");

    if (currentLayer === "campus") {
      badge.textContent = "🏫 南和國小旅行基地";
    } else if (currentLayer === "globe") {
      badge.textContent = "🌍 3D 互動地球";
    } else {
      const c = window.WORLD_DATA.getCountry(currentCountryId);
      badge.textContent = `${c.flag} ${c.name}・微縮探索場景`;
    }

    if (state.mode === "free") {
      mTitle.textContent = "自由旅行模式：隨心探索世界！";
      mDesc.textContent =
        currentLayer === "globe"
          ? "拖曳旋轉地球、點擊各國閱讀 10 大文化知識與聆聽各國問候語。"
          : "自在走訪景點與 NPC 聊天、聽外語問候，隨時按右上角切換 3D 地球或回南和！";
    } else {
      const mission = getActiveMission();
      const targetC = window.WORLD_DATA.getCountry(mission.countryId);
      mTitle.textContent = mission.title;
      if (currentLayer === "country" && currentCountryId === mission.countryId) {
        mDesc.textContent = `你已經在 ${targetC.flag} ${targetC.name}！走向發光探索點完成任務並收集護照印章吧！`;
      } else {
        mDesc.textContent = `點選「🌍 3D地球」飛往 ${targetC.flag} ${targetC.name}，或回南和找教導主任挑戰跨國比較！`;
      }
    }
  }

  function renderGlobeCountryBar() {
    const bar = $("globe-country-bar");
    bar.innerHTML = "";
    window.WORLD_DATA.COUNTRIES.forEach((c) => {
      const btn = document.createElement("button");
      const stamped = state.stamps.includes(c.id);
      btn.className = `globe-country-pill ${c.sceneStatus === "preview" ? "preview" : ""} ${stamped ? "stamped" : ""}`;
      const mark = stamped ? "🏅" : (c.sceneStatus === "preview" ? "🚧" : (c.sceneStatus === "home" ? "🏠" : "✈️"));
      btn.innerHTML = `<span>${c.flag} ${c.name}</span><span>${mark}</span>`;
      btn.addEventListener("click", () => {
        window.TravelAudio.playTap();
        focusGlobeOnCountry(c.id, true);
      });
      bar.appendChild(btn);
    });
  }

  function focusGlobeOnCountry(countryId, openModalAfter) {
    const c = window.WORLD_DATA.getCountry(countryId);
    if (!c) return;
    globeTargetRot = globeWorld.getTargetRotationFor(c.lat, c.lon);
    if (openModalAfter) {
      setTimeout(() => openCountryModal(c.id), 420);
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
    $("cm-view-overview").classList.toggle("hidden", viewName !== "overview");
    $("cm-view-greetings").classList.toggle("hidden", viewName !== "greetings");
    $("cm-view-culture").classList.toggle("hidden", viewName !== "culture");
  }

  function renderCultureDomainCard(c, idx) {
    const domains = window.WORLD_DATA.CULTURE_DOMAINS;
    activeDomainIdx = (idx + domains.length) % domains.length;
    const dom = domains[activeDomainIdx];
    $("cm-domain-counter").textContent = `第 ${activeDomainIdx + 1} / ${domains.length} 主題：${dom.icon} ${dom.label}`;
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
    modalOpen = true;
    $("cm-flag").textContent = c.flag;
    $("cm-name").textContent = `${c.name}（${c.enName}）`;

    const statusEl = $("cm-status-badge");
    statusEl.textContent = c.statusLabel;
    statusEl.className = `status-pill ${c.sceneStatus}`;

    const latStr = `${Math.abs(c.lat).toFixed(2)}°${c.lat >= 0 ? "N" : "S"}`;
    const lonStr = `${Math.abs(c.lon).toFixed(2)}°${c.lon >= 0 ? "E" : "W"}`;
    $("cm-meta-grid").innerHTML = `
      <div class="meta-chip"><strong>洲別與經緯度</strong>${c.continent}（${latStr}, ${lonStr}）</div>
      <div class="meta-chip"><strong>首都</strong>${c.capital}</div>
      <div class="meta-chip"><strong>語言</strong>${c.language}</div>
      <div class="meta-chip"><strong>貨幣</strong>${c.currency.name}（${c.currency.code} / ${c.currency.symbol}）</div>
      <div class="meta-chip"><strong>時區</strong>${c.timezone}</div>
    `;
    $("cm-summary").textContent = c.summary;

    // Greetings with multi-language Web Speech API
    const gWrap = $("cm-greetings");
    gWrap.innerHTML = "";
    c.greetings.forEach((g) => {
      const btn = document.createElement("button");
      btn.className = "greeting-btn";
      btn.innerHTML = `
        <div class="greeting-native">🔊 ${g.native}</div>
        <div class="greeting-sub">${g.phonetic} ・ ${g.meaning}</div>
      `;
      btn.addEventListener("click", () => {
        window.TravelAudio.speakGreeting(g.speech, c.speechLang);
      });
      gWrap.appendChild(btn);
    });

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
    modalOpen = true;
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
    const greeting = country.greetings[spot.greetingIdx || 0];
    const domainObj = window.WORLD_DATA.CULTURE_DOMAINS.find((d) => d.id === spot.domain);
    const factText = country.facts[spot.domain] || "";

    modalOpen = true;
    $("tm-badge").textContent = `${country.flag} ${country.name}・${spot.name}`;
    $("tm-title").textContent = `${spot.icon} ${spot.npcTitle}的分享`;

    const body = $("tm-body");
    body.innerHTML = `
      <div class="npc-speech-box">
        <strong>${spot.npcTitle}：</strong>「${spot.intro}」
      </div>
      <div style="margin-bottom:12px;">
        <button id="spot-speak-btn" class="greeting-btn" type="button">
          <div class="greeting-native">🔊 聆聽問候語：${greeting.native}</div>
          <div class="greeting-sub">${greeting.phonetic} ・ ${greeting.meaning}</div>
        </button>
      </div>
      <div class="cm-domain-body">
        <strong>${domainObj ? domainObj.icon + " " + domainObj.label : "文化小百科"}：</strong><br/>
        ${factText}
      </div>
    `;
    $("spot-speak-btn").addEventListener("click", () => {
      window.TravelAudio.speakGreeting(greeting.speech, country.speechLang);
    });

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
    modalOpen = true;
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
            showBigBanner(task.icon, "完成跨國比較挑戰！", `獲得稱號：${task.badge}`);
          } else {
            if (!state.completedTasks.includes(task.id)) {
              state.completedTasks.push(task.id);
              saveState();
            }
            awardCountryReward(country.id);
          }
          renderSolvedActions();
        } else {
          btn.classList.add("wrong");
          window.TravelAudio.playGentleTip();
          fbWrap.innerHTML = `<div class="quiz-feedback tip">💡 ${opt.feedback}</div>`;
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
    modalOpen = true;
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
          🧳 持照人：${state.playerName}｜已蒐集護照印章：<strong>${state.stamps.length} / ${countries.length}</strong>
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
          🏛️ 已陳列於南和世界旅行展示館：<strong>${state.souvenirs.length} / ${countries.length}</strong>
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
    modalOpen = true;
    const url = window.location.href;
    $("qr-url-input").value = url;
    const qrImg = $("qr-img");
    const fallbackNote = $("qr-fallback-note");
    if (url.startsWith("http://") || url.startsWith("https://")) {
      qrImg.src = `https://api.qrserver.com/v1/create-qr-code/?size=210x210&data=${encodeURIComponent(url)}`;
      qrImg.classList.remove("hidden");
      fallbackNote.classList.add("hidden");
      qrImg.onerror = () => {
        qrImg.classList.add("hidden");
        fallbackNote.classList.remove("hidden");
      };
    } else {
      qrImg.classList.add("hidden");
      fallbackNote.classList.remove("hidden");
    }
    $("qr-modal").classList.remove("hidden");
  }

  // -------------------------------------------------------------------------
  // Interaction Trigger (E Key or Big Action Button)
  // -------------------------------------------------------------------------
  function triggerInteract() {
    if (modalOpen || currentLayer === "globe" || !nearestInteract) return;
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
    keys[code] = true;
    if (!gameStarted) return;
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

  // Canvas Pointer Drag (Camera Orbit in Layer 1/3, Earth Rotation & Pin Click in Layer 2)
  const domEl = renderer.domElement;
  domEl.addEventListener("pointerdown", (e) => {
    if (!gameStarted || modalOpen) return;
    lastPointerX = e.clientX;
    lastPointerY = e.clientY;
    if (currentLayer === "globe") {
      globeDragging = true;
      globePointerMoved = false;
      globeTargetRot = null;
    } else {
      camDragging = true;
    }
  });

  window.addEventListener("pointermove", (e) => {
    if (!gameStarted || modalOpen) return;
    const dx = e.clientX - lastPointerX;
    const dy = e.clientY - lastPointerY;
    lastPointerX = e.clientX;
    lastPointerY = e.clientY;

    if (currentLayer === "globe" && globeDragging) {
      if (Math.abs(dx) + Math.abs(dy) > 3) globePointerMoved = true;
      globeWorld.globePivot.rotation.y += dx * 0.0065;
      globeWorld.globePivot.rotation.x = Math.max(
        -1.15,
        Math.min(1.15, globeWorld.globePivot.rotation.x + dy * 0.0065)
      );
    } else if (camDragging && currentLayer !== "globe") {
      camYaw -= dx * 0.006;
      camPitch = Math.max(0.22, Math.min(0.88, camPitch + dy * 0.0045));
    }
  });

  window.addEventListener("pointerup", (e) => {
    if (currentLayer === "globe" && globeDragging && !globePointerMoved && !modalOpen) {
      // Raycast click on 3D Globe country pins
      const rect = domEl.getBoundingClientRect();
      pointerNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNDC, camera);
      const hits = raycaster.intersectObjects(globeWorld.pinClickTargets, false);
      if (hits.length > 0 && hits[0].object.userData.countryId) {
        window.TravelAudio.playTap();
        openCountryModal(hits[0].object.userData.countryId);
      }
    }
    globeDragging = false;
    camDragging = false;
  });

  // Wheel Zoom (Globe Zoom or Camera Distance)
  domEl.addEventListener(
    "wheel",
    (e) => {
      if (!gameStarted || modalOpen) return;
      if (currentLayer === "globe") {
        globeZoom = Math.max(8.2, Math.min(20.5, globeZoom + e.deltaY * 0.01));
      } else {
        camDist = Math.max(9.5, Math.min(22, camDist + e.deltaY * 0.01));
      }
    },
    { passive: true }
  );

  // Touch Pinch Zoom on Globe
  domEl.addEventListener(
    "touchstart",
    (e) => {
      if (currentLayer === "globe" && e.touches.length === 2) {
        pinchStartDist = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
      }
    },
    { passive: true }
  );
  domEl.addEventListener(
    "touchmove",
    (e) => {
      if (currentLayer === "globe" && e.touches.length === 2 && pinchStartDist > 0) {
        const cur = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        const diff = pinchStartDist - cur;
        globeZoom = Math.max(8.2, Math.min(20.5, globeZoom + diff * 0.03));
        pinchStartDist = cur;
      }
    },
    { passive: true }
  );

  // -------------------------------------------------------------------------
  // UI Button Bindings
  // -------------------------------------------------------------------------
  function syncModeButtons() {
    $("mode-free-btn").classList.toggle("active", state.mode === "free");
    $("mode-quest-btn").classList.toggle("active", state.mode === "quest");
  }
  syncModeButtons();
  $("player-name-input").value = state.playerName;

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
    state.playerName = ($("player-name-input").value || "南和世界旅行家").trim();
    saveState();
    gameStarted = true;
    $("title-screen").classList.add("hidden");
    $("hud").classList.remove("hidden");
    window.TravelAudio.playTravelPortal();
    enterCampus(true);
  });

  $("btn-open-atlas-title").addEventListener("click", () => openAtlasModal("passport"));
  $("btn-open-qr-title").addEventListener("click", openQRModal);

  $("btn-toggle-mode").addEventListener("click", () => {
    state.mode = state.mode === "quest" ? "free" : "quest";
    saveState();
    syncModeButtons();
    updateHUD();
    window.TravelAudio.playTap();
    showToast(state.mode === "quest" ? "已切換為🎯任務旅行模式！" : "已切換為🧭自由旅行模式！", "✨");
  });

  $("btn-hud-globe").addEventListener("click", () => {
    if (currentLayer !== "globe") enterGlobe();
  });
  $("act-open-globe").addEventListener("click", () => enterGlobe());
  $("btn-hud-home").addEventListener("click", () => {
    if (currentLayer !== "campus") enterCampus(false);
    else {
      playerPos.set(0, 0, 8);
      showToast("已回到南和下操場起點！", "🏫");
    }
  });
  $("btn-hud-atlas").addEventListener("click", () => openAtlasModal("passport"));
  $("btn-hud-sound").addEventListener("click", () => {
    const on = window.TravelAudio.toggle();
    $("btn-hud-sound").textContent = on ? "🔊" : "🔇";
  });
  $("btn-hud-menu").addEventListener("click", () => {
    closeAllModals();
    $("title-screen").classList.remove("hidden");
    $("hud").classList.add("hidden");
    gameStarted = false;
  });

  $("act-interact").addEventListener("click", triggerInteract);
  $("act-jump").addEventListener("click", () => {
    if (currentLayer !== "globe" && !modalOpen && Math.abs(playerVelY) < 0.05) {
      playerVelY = 7.6;
      window.TravelAudio.playTap();
    }
  });

  $("btn-globe-zoom-in").addEventListener("click", () => {
    globeZoom = Math.max(8.2, globeZoom - 1.8);
    window.TravelAudio.playTap();
  });
  $("btn-globe-zoom-out").addEventListener("click", () => {
    globeZoom = Math.min(20.5, globeZoom + 1.8);
    window.TravelAudio.playTap();
  });
  $("btn-globe-reset").addEventListener("click", () => {
    globeZoom = 13.8;
    focusGlobeOnCountry("taiwan", false);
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
      updateHUD();
      renderAtlasTab("passport");
      showToast("已重新開始旅行紀錄！", "🔄");
    }
  });

  $("btn-copy-url").addEventListener("click", () => {
    const val = $("qr-url-input").value;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(val).then(() => showToast("已複製遊戲網址！", "📋"));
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
      minimapCtx.arc(mapX(it.x), mapZ(it.z), it.type === "globe" || it.type === "return_globe" ? 6 : 4.5, 0, Math.PI * 2);
      minimapCtx.fillStyle =
        it.type === "globe" || it.type === "return_globe" || it.type === "gallery" ? "#f59e0b" : "#ef4444";
      minimapCtx.fill();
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
  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(0.05, clock.getDelta());
    const elapsed = clock.elapsedTime;

    updateConfetti(dt);

    if (currentLayer === "globe") {
      // Smooth auto-focus rotation when picking a country pill
      if (globeTargetRot) {
        globeWorld.globePivot.rotation.x += (globeTargetRot.rotX - globeWorld.globePivot.rotation.x) * Math.min(1, dt * 6);
        let dy = globeTargetRot.rotY - globeWorld.globePivot.rotation.y;
        while (dy > Math.PI) dy -= Math.PI * 2;
        while (dy < -Math.PI) dy += Math.PI * 2;
        globeWorld.globePivot.rotation.y += dy * Math.min(1, dt * 6);
        if (Math.abs(dy) < 0.01 && Math.abs(globeTargetRot.rotX - globeWorld.globePivot.rotation.x) < 0.01) {
          globeTargetRot = null;
        }
      } else if (!globeDragging && !modalOpen) {
        // Gentle idle spin
        globeWorld.globePivot.rotation.y += dt * 0.05;
      }

      globeWorld.update(dt, elapsed);
      camera.position.set(0, 0.8, globeZoom);
      camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);
      return;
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
      $("interact-prompt-text").textContent = best.prompt;
      promptEl.classList.remove("hidden");
    } else {
      promptEl.classList.add("hidden");
    }

    if (gameStarted) drawMinimap(activeWorld);
    renderer.render(scene, camera);
  }

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    resizeConfetti();
  });

  animate();
})();
