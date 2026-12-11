/* =========================================================
   js/game.js — Tactical Tabletop Card-Duel Controller
   Event Card Center Popup + Backfire/Trap Mechanics +
   Per-Plant Resource Allocation & Collectible Crop Cards
   ========================================================= */

(function () {
  const Data = window.NanheEcoData;
  const Art = window.NanheArt;
  const Audio = window.NanheAudio;
  const Board = window.NanheBoard;

  const state = {
    view: "intro", // intro | event-pop | duel | clashing | round-result | farm | settlement
    round: 1,
    eventDeck: [],
    hand: [],
    redrawsLeft: 1,
    selectedCardId: null,
    activeSpotId: null,
    placements: {}, // { spotId: { cardId, placedRound } }
    stats: { ...Data.INITIAL_STATS },
    roundHistory: [],
    timers: [],
    // Per-plant resource allocation in Hetong Farm: { cropId: { watered: bool, composted: bool } }
    farmAlloc: {}
  };

  const $ = (id) => document.getElementById(id);

  function clearTimers() {
    state.timers.forEach((id) => clearTimeout(id));
    state.timers = [];
  }

  function schedule(fn, ms) {
    const id = setTimeout(fn, ms);
    state.timers.push(id);
    return id;
  }

  function getCurrentEvent() {
    return state.eventDeck[state.round - 1] || Data.EVENTS[0];
  }

  function getRoundUsedEnergy() {
    return Object.values(state.placements).filter((p) => p.placedRound === state.round).length;
  }

  function setOverlays(viewName) {
    state.view = viewName;
    $("overlay-intro").classList.toggle("hidden", viewName !== "intro");
    $("overlay-event-pop").classList.toggle("hidden", viewName !== "event-pop");
    $("overlay-round-result").classList.toggle("hidden", viewName !== "round-result");
    $("overlay-farm").classList.toggle("hidden", viewName !== "farm");
    $("overlay-settlement").classList.toggle("hidden", viewName !== "settlement");

    const showTable = viewName === "duel" || viewName === "clashing" || viewName === "event-pop";
    $("opponent-strip").classList.toggle("hidden", !showTable);
    $("hand-dock").classList.toggle("hidden", viewName !== "duel");
    if (viewName !== "duel") hideSpotRibbon();
  }

  function updateHUD() {
    $("val-walk").textContent = `${state.stats.walk}`;
    $("val-water").textContent = `${state.stats.water} L`;
    $("val-eco").textContent = `${state.stats.eco}`;
    $("val-community").textContent = `${state.stats.community}`;
    const fermText = state.stats.fermentingBatches > 0 ? ` (+${state.stats.fermentingBatches})` : "";
    $("val-compost").textContent = `${state.stats.maturedCompost} 份${fermText}`;
  }

  function showEventBanner(show, icon, text) {
    const el = $("event-banner");
    if (!el) return;
    if (icon) $("event-banner-icon").textContent = icon;
    if (text) $("event-banner-text").textContent = text;
    el.classList.toggle("hidden", !show);
  }

  function clearDominoFeed() {
    const feed = $("domino-feed");
    if (feed) feed.innerHTML = "";
  }

  function pushDominoToast(icon, text, isNegative) {
    const feed = $("domino-feed");
    if (!feed) return;
    const div = document.createElement("div");
    div.className = "domino-toast" + (isNegative ? " is-neg" : "");
    div.innerHTML = `<span>${icon}</span><span>${text}</span>`;
    feed.appendChild(div);
    while (feed.children.length > 2) {
      feed.removeChild(feed.firstChild);
    }
  }

  function hideSpotRibbon() {
    const r = $("spot-ribbon");
    if (r) r.classList.add("hidden");
  }

  function syncBoard(interactive) {
    const ev = ["duel", "clashing", "round-result", "event-pop"].includes(state.view) ? getCurrentEvent() : null;
    Board.updateSpotsUI({
      placements: state.placements,
      interactive,
      selectedCardId: state.selectedCardId,
      activeSpotId: state.activeSpotId,
      targetSpots: ev ? ev.targetSpots : [],
      currentRound: state.round
    });
  }

  // =========================================================
  // Start New Game & Center-Screen Event Card Popup!
  // =========================================================
  function startNewGame() {
    clearTimers();
    Audio.stopRain();
    Audio.playClick();

    state.round = 1;
    state.eventDeck = Data.drawEventDeck();
    state.placements = {};
    state.stats = { ...Data.INITIAL_STATS };
    state.roundHistory = [];
    state.activeSpotId = null;
    state.farmAlloc = {};

    Board.setEventFx("none", 0);
    Board.setEcoLevel(state.stats.eco);
    Board.setFarmLush(0);
    updateHUD();

    showEventPopup(1);
  }

  function showEventPopup(roundNum) {
    clearTimers();
    clearDominoFeed();
    showEventBanner(false);

    state.round = roundNum;
    const ev = getCurrentEvent();
    const threat = Data.getRoundThreat(roundNum, ev);

    state.hand = Data.drawHand(ev);
    state.redrawsLeft = 1;
    // Default select first non-trap card if available
    const firstSafe = state.hand.find((id) => !Data.CARDS[id].isTrap) || state.hand[0];
    state.selectedCardId = firstSafe;
    state.activeSpotId = null;

    // Populate center-screen illustrated Event Card!
    $("ep-round").textContent = `第 ${roundNum} / ${Data.MAX_ROUNDS} 回合・突發環境事件！`;
    $("ep-season").textContent = ev.season;
    $("ep-art-frame").innerHTML = Art.getEventArt(ev);
    $("ep-title").textContent = `${ev.icon} ${ev.title}`;
    $("ep-threat").textContent = `⚔️ 本回合挑戰目標：${threat} 防禦力`;
    $("ep-summary").textContent = ev.summary;
    $("ep-tip").textContent = ev.tip;
    $("ep-warn").textContent = `🚨 若防禦不足：${ev.failPenalty.text}`;

    renderOpponentStrip(ev);
    Board.setEventFx(ev.fx, 0.35);
    setOverlays("event-pop");
    syncBoard(false);
    Audio.playDomino(roundNum);
  }

  function enterDuelPhase() {
    Audio.playClick();
    setOverlays("duel");
    renderHand();
    renderRoundControls();
    syncBoard(true);
    setTimeout(() => Board.resizeCanvas(), 60);
  }

  function renderOpponentStrip(ev) {
    const threat = Data.getRoundThreat(state.round, ev);
    $("opp-round").textContent = `第 ${state.round} / ${Data.MAX_ROUNDS} 回合・對手挑戰`;
    $("opp-season").textContent = ev.season;
    $("opp-icon").textContent = ev.icon;
    $("opp-title").textContent = ev.title;
    $("opp-tip").textContent = ev.tip;
    $("preview-threat").textContent = threat;
    updateClashPreview();
  }

  function updateClashPreview() {
    const ev = getCurrentEvent();
    const preview = Data.evaluateRoundBattle(state.placements, ev, state.round);
    $("preview-def").textContent = preview.totalDefense;
    $("preview-threat").textContent = preview.threat;
    const pct = Math.max(0, Math.min(100, Math.round((preview.totalDefense / preview.threat) * 100)));
    const fill = $("clash-fill");
    fill.style.width = `${pct}%`;
    fill.classList.toggle("is-winning", preview.totalDefense >= preview.threat);
    fill.classList.toggle("is-danger", preview.totalDefense < 0);
  }

  function renderHand() {
    const grid = $("hand-grid");
    const ev = getCurrentEvent();
    grid.innerHTML = "";

    const fanAngles = [-4.5, -2.2, 0, 2.2, 4.5];
    state.hand.forEach((cardId, idx) => {
      const card = Data.CARDS[cardId];
      const isFavored = ev.favoredCards.includes(cardId);
      const isSelected = state.selectedCardId === cardId;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className =
        "tcg-card" +
        (isSelected ? " selected" : "") +
        (isFavored ? " is-counter" : "") +
        (card.isTrap ? " is-trap" : "");
      btn.setAttribute("role", "radio");
      btn.setAttribute("aria-checked", isSelected ? "true" : "false");
      btn.dataset.cardId = cardId;
      btn.style.setProperty("--fac-color", card.color);
      btn.style.setProperty("--fac-bg", card.bg);
      btn.style.setProperty("--fan-rot", `${fanAngles[idx] || 0}deg`);
      btn.innerHTML = `
        <div class="tcg-top">
          <span class="tcg-cost">⚡${card.cost}</span>
          ${
            card.isTrap
              ? `<span class="tcg-trap-tag">⚠️ 風險</span>`
              : isFavored
              ? `<span class="tcg-counter">反制</span>`
              : `<span class="tcg-type">${card.type}</span>`
          }
        </div>
        <div class="tcg-art-wrap">
          <img src="${card.img}" alt="${card.name}" class="tcg-art" loading="eager" />
        </div>
        <div class="tcg-foot">
          <strong class="tcg-name">${card.icon} ${card.name}</strong>
          <span class="tcg-hint">${card.bestHint}</span>
        </div>
      `;
      btn.addEventListener("click", () => {
        Audio.playClick();
        state.selectedCardId = cardId;
        renderHand();
        syncBoard(true);
      });
      grid.appendChild(btn);
    });

    const redrawBtn = $("btn-redraw");
    redrawBtn.disabled = state.redrawsLeft <= 0;
    redrawBtn.textContent = state.redrawsLeft > 0 ? `🔄 重抽 (${state.redrawsLeft})` : "已重抽";
  }

  function renderRoundControls() {
    const used = getRoundUsedEnergy();
    const rem = Data.ENERGY_PER_ROUND - used;

    const counter = $("energy-counter");
    let orbs = "";
    for (let i = 0; i < Data.ENERGY_PER_ROUND; i++) {
      orbs += `<span class="orb ${i < rem ? "filled" : "used"}"></span>`;
    }
    orbs += `<span class="orb-text">⚡ ${rem} / ${Data.ENERGY_PER_ROUND}</span>`;
    counter.innerHTML = orbs;

    const battleBtn = $("btn-resolve-round");
    battleBtn.disabled = used === 0;
    battleBtn.textContent =
      used === Data.ENERGY_PER_ROUND
        ? "⚔️ 迎戰！(滿能量)"
        : used > 0
        ? `⚔️ 迎戰 (${used}/3)`
        : "⚔️ 請先出牌";

    updateClashPreview();
  }

  function handleSpotClick(spotId) {
    if (state.view !== "duel") return;
    state.activeSpotId = spotId;
    const existing = state.placements[spotId];
    const sp = Data.SPOTS.find((s) => s.id === spotId);
    const ev = getCurrentEvent();

    if (existing) {
      Audio.playClick();
      showSpotRibbon(spotId);
      syncBoard(true);
      return;
    }

    const used = getRoundUsedEnergy();
    if (used >= Data.ENERGY_PER_ROUND) {
      Audio.playRemove();
      showSpotRibbon(spotId, "本回合能量已用完（3/3）！點已部署點位可拆回能量。");
      syncBoard(true);
      return;
    }

    if (!state.selectedCardId) return;
    const prevDef = Data.evaluateRoundBattle(state.placements, ev, state.round).totalDefense;
    state.placements[spotId] = { cardId: state.selectedCardId, placedRound: state.round };
    const nextDef = Data.evaluateRoundBattle(state.placements, ev, state.round).totalDefense;
    const delta = nextDef - prevDef;
    const backfire = Data.checkBackfire(state.selectedCardId, spotId, ev);
    const card = Data.CARDS[state.selectedCardId];

    if (backfire) {
      Audio.playRemove();
      Board.spawnFloatText(spotId, `💥 反效果！ ${delta} 🛡️`, "#dc2626");
      showSpotRibbon(spotId, backfire.reason);
    } else {
      const isIdeal = sp.idealCards.includes(state.selectedCardId);
      Audio.playPlace();
      Board.spawnFloatText(spotId, `${isIdeal ? "✨ 絕配！" : card.icon} +${delta} 🛡️`, isIdeal ? "#15803d" : card.color);
      hideSpotRibbon();
    }

    if (state.selectedCardId === "butterfly" || state.selectedCardId === "aquatic") {
      Board.setEcoLevel(state.stats.eco + 25);
    }

    renderRoundControls();
    syncBoard(true);
  }

  function removeCurrentRoundPlacement(spotId) {
    const existing = state.placements[spotId];
    if (!existing || existing.placedRound !== state.round) return;
    delete state.placements[spotId];
    Audio.playRemove();
    Board.spawnFloatText(spotId, "↩️ 已拆回", "#b91c1c");
    hideSpotRibbon();
    renderRoundControls();
    syncBoard(true);
  }

  function showSpotRibbon(spotId, warnMsg) {
    const ribbon = $("spot-ribbon");
    const sp = Data.SPOTS.find((s) => s.id === spotId);
    const existing = state.placements[spotId];
    const selCard = state.selectedCardId ? Data.CARDS[state.selectedCardId] : null;
    if (!ribbon || !sp) return;

    let html = `<div class="ribbon-text"><strong>📍 ${sp.name}（${sp.tag}）</strong>`;
    if (warnMsg) {
      html += `<span class="ribbon-warn">⚠️ ${warnMsg}</span>`;
    } else if (existing) {
      const placedCard = Data.CARDS[existing.cardId];
      const locked = existing.placedRound < state.round;
      html += `<span>目前：${placedCard.icon} ${placedCard.name}${locked ? "（先前常駐）" : "（本回合部署）"}</span>`;
    } else {
      html += `<span>${sp.clue}</span>`;
    }
    html += `</div><div class="ribbon-actions">`;

    if (existing && existing.placedRound === state.round) {
      if (selCard && selCard.id !== existing.cardId) {
        html += `<button type="button" class="btn btn-sm btn-secondary" id="btn-swap-here">換成 ${selCard.icon}${selCard.shortName}</button>`;
      }
      html += `<button type="button" class="btn btn-sm btn-danger" id="btn-remove-here">拆回能量</button>`;
    }
    html += `<button type="button" class="btn btn-sm btn-ghost" id="btn-close-ribbon">關閉</button></div>`;

    ribbon.innerHTML = html;
    ribbon.classList.remove("hidden");

    const rm = $("btn-remove-here");
    if (rm) rm.addEventListener("click", () => removeCurrentRoundPlacement(spotId));
    const sw = $("btn-swap-here");
    if (sw && selCard) {
      sw.addEventListener("click", () => {
        state.placements[spotId] = { cardId: selCard.id, placedRound: state.round };
        Audio.playPlace();
        hideSpotRibbon();
        renderRoundControls();
        syncBoard(true);
      });
    }
    $("btn-close-ribbon").addEventListener("click", hideSpotRibbon);
  }

  // =========================================================
  // Resolve Round Battle (Real Penalties & Backfires!)
  // =========================================================
  function resolveRoundBattle() {
    if (getRoundUsedEnergy() === 0) return;
    Audio.playClick();
    clearDominoFeed();
    hideSpotRibbon();

    const ev = getCurrentEvent();
    const res = Data.evaluateRoundBattle(state.placements, ev, state.round);

    let newlyMatured = 0;
    if (state.stats.fermentingBatches > 0) {
      newlyMatured = state.stats.fermentingBatches;
      state.stats.maturedCompost += newlyMatured;
      state.stats.fermentingBatches = 0;
    }

    // Apply deltas (can go down on backfires or failed defense!)
    state.stats.walk = Math.max(0, Math.min(100, state.stats.walk + res.deltas.walk));
    state.stats.water = Math.max(0, state.stats.water + res.deltas.water);
    state.stats.eco = Math.max(0, Math.min(100, state.stats.eco + res.deltas.eco));
    state.stats.community = Math.max(0, Math.min(100, state.stats.community + res.deltas.community));
    state.stats.fermentingBatches += res.deltas.newFermenting;

    state.roundHistory.push({
      round: state.round,
      event: ev,
      won: res.won,
      def: res.totalDefense,
      threat: res.threat
    });

    setOverlays("clashing");
    syncBoard(false);

    showEventBanner(true, ev.icon, `⚔️ 第 ${state.round} 回合對決：${ev.title}！`);
    Board.setEventFx(ev.fx, 1.0);
    if (ev.fx === "rain") Audio.startRain();

    const highlights = res.logs.slice(0, 4);
    highlights.forEach((log, idx) => {
      schedule(() => {
        const pStr = log.power > 0 ? `+${log.power} 防禦` : log.power < 0 ? `${log.power} 防禦` : "衝擊！";
        pushDominoToast(log.icon, `${log.title}（${pStr}）`, log.isNegative);
        if (log.isNegative) Audio.playRemove();
        else Audio.playDomino(idx);
      }, 500 + idx * 620);
    });

    const doneMs = Math.max(2400, 800 + highlights.length * 620);
    schedule(() => {
      Board.setEventFx(ev.fx, 0.12);
      Audio.stopRain();
      showEventBanner(false);
      Board.setEcoLevel(state.stats.eco);
      updateHUD();

      if (res.won) Audio.playSuccess();
      else Audio.playRemove();

      const fmtD = (v, unit = "") => (v > 0 ? `+${v}${unit}` : v < 0 ? `${v}${unit}` : `0${unit}`);

      $("res-eyebrow").textContent = `第 ${state.round} / ${Data.MAX_ROUNDS} 回合・${ev.title}`;
      $("res-banner").className = "result-banner " + (res.won ? "is-win" : "is-partial");
      $("res-banner").textContent = res.won
        ? `🏆 防禦成功！成功化解「${ev.title}」`
        : `🚨 防禦失守！遭受「${ev.title}」反擊扣分`;

      $("res-score-row").innerHTML = `
        <div class="res-chip"><span>🛡️ 總防禦力</span><strong>${res.totalDefense} / ${res.threat}</strong></div>
        <div class="res-chip ${res.deltas.walk < 0 ? "is-neg-chip" : ""}"><span>🚶 舒適通行</span><strong>${fmtD(res.deltas.walk)}</strong></div>
        <div class="res-chip ${res.deltas.water < 0 ? "is-neg-chip" : ""}"><span>💧 雨水變化</span><strong>${fmtD(res.deltas.water, " L")}</strong></div>
        <div class="res-chip ${res.deltas.eco < 0 ? "is-neg-chip" : ""}"><span>🦋 水陸生態</span><strong>${fmtD(res.deltas.eco)}</strong></div>
      `;

      const matureBox = $("compost-mature-box");
      if (newlyMatured > 0 || res.deltas.newFermenting > 0) {
        let mHtml = "";
        if (newlyMatured > 0) mHtml += `<div>🪴 <strong>堆肥熟成喜訊：</strong>上回合發酵落葉熟成，獲得 <strong>+${newlyMatured} 份熟成堆肥</strong>！</div>`;
        if (res.deltas.newFermenting > 0) mHtml += `<div>🍂 <strong>新落葉入箱：</strong>本回合收集 ${res.deltas.newFermenting} 批落葉進箱，將於下一回合熟成！</div>`;
        matureBox.innerHTML = mHtml;
        matureBox.classList.remove("hidden");
      } else {
        matureBox.classList.add("hidden");
      }

      $("battle-log-list").innerHTML = res.logs
        .map(
          (l, i) => `
        <div class="domino-item ${l.isNegative ? "is-neg-log" : ""}">
          <div class="domino-num">${l.isNegative ? "!" : i + 1}</div>
          <div class="domino-body">
            <strong>${l.icon} ${l.title} ${l.power !== 0 ? `<span class="power-tag ${l.power < 0 ? "neg" : ""}">${l.power > 0 ? `+${l.power}` : l.power}</span>` : ""}</strong>
            <p>${l.detail}</p>
          </div>
        </div>`
        )
        .join("");

      $("btn-next-round").textContent =
        state.round < Data.MAX_ROUNDS
          ? `🃏 進入第 ${state.round + 1} 回合（抽出新事件卡！）`
          : "🌱 三回合結束！前往和童農場分配水肥";

      setOverlays("round-result");
    }, doneMs);
  }

  // =========================================================
  // Hetong Farm: Per-Plant Resource Allocation & Crop Cards!
  // =========================================================
  function enterFarmPhase() {
    Audio.playClick();
    clearDominoFeed();
    Board.setEventFx("none", 0);
    state.farmAlloc = {};
    Data.CROPS.forEach((c) => {
      state.farmAlloc[c.id] = { watered: false, composted: false };
    });
    setOverlays("farm");
    syncBoard(false);
    Board.setFarmLush(0);
    renderFarmUI();
  }

  function getRemainingFarmPool() {
    let usedW = 0;
    let usedC = 0;
    Data.CROPS.forEach((c) => {
      const a = state.farmAlloc[c.id];
      if (a?.watered) usedW += c.waterNeed;
      if (a?.composted) usedC += c.compostNeed;
    });
    return {
      water: Math.max(0, state.stats.water - usedW),
      compost: Math.max(0, state.stats.maturedCompost - usedC)
    };
  }

  function getHarvestedCrops() {
    return Data.CROPS.filter((c) => {
      const a = state.farmAlloc[c.id];
      return a?.watered && a?.composted && c.checkEnv(state.stats).ok;
    });
  }

  function togglePlantResource(cropId, kind) {
    const crop = Data.CROPS.find((c) => c.id === cropId);
    const alloc = state.farmAlloc[cropId];
    if (!crop || !alloc) return;
    const pool = getRemainingFarmPool();

    if (kind === "water") {
      if (alloc.watered) {
        alloc.watered = false;
        Audio.playRemove();
      } else {
        if (pool.water < crop.waterNeed) { Audio.playRemove(); return; }
        alloc.watered = true;
        Audio.playWater();
      }
    } else if (kind === "compost") {
      if (alloc.composted) {
        alloc.composted = false;
        Audio.playRemove();
      } else {
        if (pool.compost < crop.compostNeed) { Audio.playRemove(); return; }
        alloc.composted = true;
        Audio.playPlace();
      }
    }
    renderFarmUI();
  }

  function renderFarmUI() {
    const pool = getRemainingFarmPool();
    const harvested = getHarvestedCrops();

    $("pool-water-val").textContent = `${pool.water} L（總計 ${state.stats.water} L）`;
    $("pool-compost-val").textContent = `${pool.compost} 份（總計 ${state.stats.maturedCompost} 份）`;

    const bedsEl = $("farm-beds");
    bedsEl.innerHTML = Data.CROPS.map((crop) => {
      const a = state.farmAlloc[crop.id];
      const env = crop.checkEnv(state.stats);
      const isHarvestable = a.watered && a.composted && env.ok;
      const canWater = a.watered || pool.water >= crop.waterNeed;
      const canCompost = a.composted || pool.compost >= crop.compostNeed;

      return `
        <div class="crop-tcg-card ${isHarvestable ? "is-ready" : ""} ${!env.ok ? "is-env-locked" : ""}" style="--crop-color:${crop.color}; --crop-bg:${crop.bg}">
          <div class="crop-tcg-head">
            <span class="color-dot" style="background:${crop.color}">${crop.colorName}色</span>
            <strong>${crop.name}</strong>
            <span class="crop-state-tag">${isHarvestable ? "✨ 可採收" : !env.ok ? "🔒 環境未達" : "🌱 培育中"}</span>
          </div>
          <div class="crop-art-box">${Art.getCropArt(crop.id, crop.name)}</div>
          <p class="crop-env-line ${env.ok ? "ok" : "miss"}">${env.ok ? `✅ ${env.reqText}` : `❌ ${env.missing}`}</p>
          <div class="crop-alloc-btns">
            <button type="button" class="btn btn-xs ${a.watered ? "btn-water-done" : "btn-water"}" data-alloc-w="${crop.id}" ${!env.ok || !canWater ? "disabled" : ""}>
              ${a.watered ? `✅ 已澆 ${crop.waterNeed}L` : `💧 澆水 -${crop.waterNeed}L`}
            </button>
            <button type="button" class="btn btn-xs ${a.composted ? "btn-compost-done" : "btn-compost"}" data-alloc-c="${crop.id}" ${!env.ok || !canCompost ? "disabled" : ""}>
              ${a.composted ? `✅ 已施 ${crop.compostNeed}份` : `🪴 施肥 -${crop.compostNeed}份`}
            </button>
          </div>
        </div>
      `;
    }).join("");

    bedsEl.querySelectorAll("[data-alloc-w]").forEach((btn) => {
      btn.addEventListener("click", () => togglePlantResource(btn.dataset.allocW, "water"));
    });
    bedsEl.querySelectorAll("[data-alloc-c]").forEach((btn) => {
      btn.addEventListener("click", () => togglePlantResource(btn.dataset.allocC, "compost"));
    });

    Board.setFarmLush(harvested.length >= 2 ? 2 : harvested.length === 1 ? 1 : 0);

    const chefBtn = $("btn-to-chef");
    if (harvested.length > 0) {
      $("farm-note").innerHTML = `<div class="farm-ready-msg">🎉 目前已成功培育 <strong>${harvested.length} / 6 色</strong> 彩虹蔬菜卡（${harvested.map((c) => c.name).join("、")}）！</div>`;
      chefBtn.textContent = `🍽️ 帶著 ${harvested.length} 張彩虹蔬菜卡前往餐桌結算！`;
    } else {
      $("farm-note").innerHTML = `<p class="inspector-hint">👆 請點擊上方各蔬菜卡的「💧 澆水」與「🪴 施肥」按鈕，把有限的水肥分配給想收成的植物！（資源不足時也可直接前往結算看檢討）</p>`;
      chefBtn.textContent = "🍽️ 直接前往彩虹餐桌結算（0 色收成）";
    }
  }

  function enterSettlementPhase() {
    Audio.playSuccess();
    setOverlays("settlement");
    const wins = state.roundHistory.filter((r) => r.won).length;
    const harvested = getHarvestedCrops();
    const colorCount = harvested.length;
    const evalRes = Data.evaluateFinalTitle(state.stats, wins, colorCount);

    $("strategy-badge").textContent = evalRes.badge;
    $("settlement-headline").textContent =
      colorCount === 6
        ? "🌈 六色彩虹滿漢全席！傳奇級大豐收！"
        : colorCount >= 3
        ? `🌈 成功端出 ${colorCount} 色彩虹蔬菜卡牌餐桌！`
        : colorCount >= 1
        ? `🥗 精打細算收成 ${colorCount} 色健康小廚師餐桌！`
        : "🥣 簡樸校園暖心湯（資源不足，下局再戰！）";

    $("rainbow-meter").innerHTML = `
      <div class="rainbow-meter-head"><strong>🌈 彩虹餐桌色彩完成度：${colorCount} / 6 色</strong></div>
      <div class="rainbow-dots">
        ${Data.CROPS.map((c) => {
          const got = harvested.some((h) => h.id === c.id);
          return `<span class="rb-pill ${got ? "got" : "missed"}" style="--rb-color:${c.color}">${c.icon} ${c.colorName}${got ? "✓" : "✕"}</span>`;
        }).join("")}
      </div>
    `;

    $("round-history-row").innerHTML = state.roundHistory
      .map(
        (r) => `
      <div class="hist-pill ${r.won ? "win" : "partial"}">
        <span>R${r.round} ${r.event.icon}</span>
        <strong>${r.won ? "勝" : "失守"} (${r.def}/${r.threat})</strong>
      </div>`
      )
      .join("");

    // Render Collectible Illustrated Rainbow Vegetable Cards!
    if (harvested.length > 0) {
      $("rainbow-table").innerHTML = harvested
        .map(
          (crop) => `
        <div class="harvest-tcg-card" style="--dish-accent:${crop.color}; --dish-bg:${crop.bg}">
          <div class="htcg-top">
            <span class="color-dot" style="background:${crop.color}">${crop.colorName}色收成卡</span>
            <span>${crop.dishIcon}</span>
          </div>
          <div class="htcg-art">${Art.getCropArt(crop.id, crop.name)}</div>
          <div class="htcg-foot">
            <strong>${crop.dishName}</strong>
            <span>和童農場・${crop.name}</span>
          </div>
        </div>`
        )
        .join("");
    } else {
      $("rainbow-table").innerHTML = `
        <div class="dish-empty-card">
          <div style="font-size:2.4rem">🥣</div>
          <strong>本局無收成蔬菜卡</strong>
          <p>雨水、熟成堆肥或生態條件不足以完成單株培育，下局試著避開陷阱牌並提早累積水肥吧！</p>
        </div>`;
    }

    $("settlement-metrics").innerHTML = `
      <div class="settle-pill"><span>🚶 舒適通行</span><strong>${state.stats.walk} 分</strong></div>
      <div class="settle-pill"><span>💧 累積雨水</span><strong>${state.stats.water} L</strong></div>
      <div class="settle-pill"><span>🦋 水陸生態</span><strong>${state.stats.eco} 分</strong></div>
      <div class="settle-pill"><span>🤝 社區共好</span><strong>${state.stats.community} 分</strong></div>
    `;

    $("tradeoff-box").innerHTML = `
      <p><strong>🌟 本局戰績點評：</strong>${evalRes.strength}</p>
      <p><strong>⚖️ 策略與取捨：</strong>${evalRes.tradeoff}</p>
      <p><strong>🃏 下局突破建議：</strong>${evalRes.nextTip}</p>
    `;
  }

  // =========================================================
  // Bootstrap
  // =========================================================
  function bootstrap() {
    Board.init({ onSpotClick: handleSpotClick });
    updateHUD();
    setOverlays("intro");
    syncBoard(false);

    $("btn-start-game").addEventListener("click", startNewGame);
    $("btn-accept-event").addEventListener("click", enterDuelPhase);

    $("btn-redraw").addEventListener("click", () => {
      if (state.redrawsLeft <= 0 || state.view !== "duel") return;
      Audio.playClick();
      state.redrawsLeft -= 1;
      state.hand = Data.drawHand(getCurrentEvent());
      state.selectedCardId = state.hand.find((id) => !Data.CARDS[id].isTrap) || state.hand[0];
      renderHand();
      syncBoard(true);
    });

    $("btn-undo-round").addEventListener("click", () => {
      Audio.playRemove();
      Object.keys(state.placements).forEach((spotId) => {
        if (state.placements[spotId].placedRound === state.round) delete state.placements[spotId];
      });
      state.activeSpotId = null;
      hideSpotRibbon();
      renderRoundControls();
      syncBoard(true);
    });

    $("btn-resolve-round").addEventListener("click", resolveRoundBattle);

    $("btn-next-round").addEventListener("click", () => {
      Audio.playClick();
      if (state.round < Data.MAX_ROUNDS) showEventPopup(state.round + 1);
      else enterFarmPhase();
    });

    $("btn-reset-farm").addEventListener("click", () => {
      Audio.playRemove();
      Data.CROPS.forEach((c) => { state.farmAlloc[c.id] = { watered: false, composted: false }; });
      renderFarmUI();
    });

    $("btn-to-chef").addEventListener("click", enterSettlementPhase);
    $("btn-new-game").addEventListener("click", startNewGame);

    $("btn-mute").addEventListener("click", () => {
      const m = Audio.toggleMute();
      $("btn-mute").textContent = m ? "🔇" : "🔊";
    });

    const modal = $("info-modal");
    const openInfo = () => { Audio.playClick(); modal.classList.remove("hidden"); };
    const closeInfo = () => { Audio.playClick(); modal.classList.add("hidden"); };
    $("btn-info").addEventListener("click", openInfo);
    $("btn-close-info").addEventListener("click", closeInfo);
    $("btn-close-info-bottom").addEventListener("click", closeInfo);
    modal.addEventListener("click", (e) => { if (e.target === modal) closeInfo(); });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootstrap);
  } else {
    bootstrap();
  }
})();
