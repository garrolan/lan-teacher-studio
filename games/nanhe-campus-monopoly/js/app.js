/**
 * js/app.js
 * 《南和探險趣：校園大富翁》主遊戲引擎
 * - 支援 1 人單人探索與 2–4 人同機輪流
 * - 真實校舍平面圖大棋盤（支援滑鼠／觸控平移、滾輪／雙指縮放、自動聚焦）
 * - 骰子動畫、逐格跳動移動、重複場地優先不重複事件
 * - 多元互動事件：情境選擇、時機條小任務、好習慣挑選、趣味小挑戰、校園機會卡
 * - 五力徽章、活動紀錄、抵達終點同回合公平結算、隨時可重玩
 */
(function (global) {
  'use strict';

  var Data = global.NanheMonopolyData;
  if (!Data) {
    console.error('NanheMonopolyData 未載入！請確認 data/board-data.js 與 data/events-data.js 已載入。');
    return;
  }

  // 預載六面骰子 PNG 圖片並保留參考，確保擲骰動畫流暢無閃爍
  var preloadedDiceImgs = [];
  function preloadDiceImages() {
    preloadedDiceImgs = (Data.DICE_IMAGES || []).map(function (src) {
      var img = new Image();
      img.src = src;
      return img;
    });
  }

  function setDiceFaceImage(value) {
    if (!dom['dice-img']) return;
    var idx = Math.max(1, Math.min(6, Number(value) || 6)) - 1;
    dom['dice-img'].src = Data.DICE_IMAGES[idx];
    dom['dice-img'].alt = '骰子 ' + (idx + 1) + ' 點';
  }

  // ==================== 簡易 Web Audio 音效（離線免外部音檔） ====================
  var Sound = {
    enabled: true,
    ctx: null,
    _getCtx: function () {
      if (!this.enabled) return null;
      if (!this.ctx) {
        var AC = global.AudioContext || global.webkitAudioContext;
        if (AC) this.ctx = new AC();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(function () {});
      }
      return this.ctx;
    },
    tone: function (freq, duration, type, volume) {
      var ctx = this._getCtx();
      if (!ctx) return;
      try {
        var osc = ctx.createOscillator();
        var gain = ctx.createGain();
        osc.type = type || 'sine';
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        gain.gain.setValueAtTime(volume || 0.08, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + (duration || 0.12));
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + (duration || 0.12));
      } catch (e) {}
    },
    diceTick: function () { this.tone(520 + Math.random() * 180, 0.05, 'triangle', 0.06); },
    hop: function (stepIdx) { this.tone(360 + (stepIdx % 6) * 45, 0.09, 'sine', 0.09); },
    reward: function () {
      var self = this;
      [523.25, 659.25, 783.99].forEach(function (f, i) {
        setTimeout(function () { self.tone(f, 0.16, 'triangle', 0.09); }, i * 85);
      });
    },
    fanfare: function () {
      var self = this;
      [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) {
        setTimeout(function () { self.tone(f, 0.28, 'triangle', 0.11); }, i * 110);
      });
    }
  };

  // ==================== 遊戲狀態 ====================
  var state = {
    phase: 'setup', // 'setup' | 'idle' | 'rolling' | 'moving' | 'event' | 'ended'
    playerCount: 2,
    targetLaps: 1,
    setupConfigs: [],
    players: [],
    currentPlayerIndex: 0,
    round: 1,
    finalRoundTriggered: false,
    firstFinisherName: '',
    extraTurnPending: false,
    usedEventIds: {},
    usedChanceIds: {},
    logs: [],
    memories: [],
    settlementTab: 'results',
    memoryFilterPlayerId: 'all',
    introDone: false,
    activeTimingRaf: null
  };

  // ==================== 棋盤視角平移縮放控制器 ====================
  var boardView = {
    scale: 1,
    tx: 0,
    ty: 0,
    minScale: 0.45,
    maxScale: 2.3,
    isDragging: false,
    movedEnough: false,
    startX: 0,
    startY: 0,
    origTx: 0,
    origTy: 0,
    pinchStartDist: 0,
    pinchStartScale: 1
  };

  // ==================== DOM 快取 ====================
  var dom = {};
  function cacheDom() {
    var ids = [
      'intro-screen', 'intro-video', 'intro-fallback-box', 'intro-fallback-msg',
      'btn-intro-manual-play', 'btn-intro-enter', 'btn-intro-sound', 'btn-intro-skip',
      'setup-screen', 'player-count-selector', 'lap-count-selector', 'player-config-list',
      'btn-show-rules-setup', 'btn-start-game', 'game-screen', 'round-indicator',
      'final-round-banner', 'final-round-text', 'btn-sound-toggle', 'btn-mobile-log',
      'btn-help', 'btn-restart', 'board-viewport', 'board-canvas-wrapper', 'board-stage',
      'board-route-svg', 'board-spaces-layer', 'board-pawns-layer',
      'btn-zoom-in', 'btn-zoom-out', 'btn-focus-pawn', 'btn-reset-view',
      'space-tooltip', 'btn-close-tooltip', 'tooltip-img', 'tooltip-tag',
      'tooltip-title', 'tooltip-desc', 'tooltip-events-count',
      'turn-avatar-wrap', 'turn-avatar', 'turn-player-name', 'turn-location',
      'dice-box', 'dice-face', 'dice-img', 'dice-result-label', 'btn-roll-dice',
      'players-scoreboard', 'activity-log', 'log-count',
      'event-modal', 'event-photo', 'event-venue-badge',
      'btn-enlarge-photo', 'event-photo-caption', 'event-kind-tag', 'event-title',
      'event-story', 'event-interactive', 'event-feedback', 'feedback-rewards',
      'feedback-text', 'btn-event-continue',
      'lightbox-modal', 'btn-close-lightbox', 'lightbox-img', 'lightbox-caption',
      'settlement-modal', 'tab-btn-results', 'tab-btn-memory', 'settlement-memory-count',
      'settlement-panel-results', 'settlement-panel-memory', 'settlement-leaderboard',
      'memory-filter-pills', 'settlement-memory-grid', 'btn-settlement-switch',
      'btn-play-again', 'btn-back-setup',
      'rules-modal', 'btn-close-rules', 'btn-rules-ok',
      'mobile-drawer', 'btn-close-drawer', 'drawer-scoreboard', 'drawer-log'
    ];
    ids.forEach(function (id) {
      dom[id] = document.getElementById(id);
    });
  }

  // ==================== 開局設定邏輯 ====================
  function initSetupDefaults() {
    var defaultNames = ['桐桐小隊', '蝶蝶小隊', '草草小隊', '啾博士小隊'];
    state.setupConfigs = [0, 1, 2, 3].map(function (i) {
      return {
        name: defaultNames[i],
        charId: Data.CHARACTERS[i].id
      };
    });
  }

  function renderSetupConfigs() {
    var container = dom['player-config-list'];
    container.innerHTML = '';

    for (var i = 0; i < state.playerCount; i++) {
      (function (slotIdx) {
        var cfg = state.setupConfigs[slotIdx];
        var ch = getCharacterById(cfg.charId);
        var card = document.createElement('div');
        card.className = 'player-config-card';

        var top = document.createElement('div');
        top.className = 'player-config-top';

        var badge = document.createElement('div');
        badge.className = 'player-slot-badge';
        badge.style.background = ch.color;
        badge.textContent = String(slotIdx + 1);

        var input = document.createElement('input');
        input.type = 'text';
        input.className = 'player-name-input';
        input.maxLength = 12;
        input.value = cfg.name;
        input.placeholder = '輸入玩家名稱';
        input.setAttribute('aria-label', '玩家 ' + (slotIdx + 1) + ' 名稱');
        input.addEventListener('input', function () {
          state.setupConfigs[slotIdx].name = input.value;
        });

        top.appendChild(badge);
        top.appendChild(input);

        var picker = document.createElement('div');
        picker.className = 'char-picker-row';

        Data.CHARACTERS.forEach(function (character) {
          var btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'char-choice-btn' + (cfg.charId === character.id ? ' selected' : '');
          btn.innerHTML = '<img src="' + character.avatar + '" alt="' + character.shortName + '"><span>' + character.shortName + '</span>';
          btn.addEventListener('click', function () {
            selectCharacterForSlot(slotIdx, character.id);
          });
          picker.appendChild(btn);
        });

        card.appendChild(top);
        card.appendChild(picker);
        container.appendChild(card);
      })(i);
    }
  }

  function selectCharacterForSlot(slotIdx, charId) {
    // 若其他啟用中的玩家已選此角色，則自動互換避免重複
    for (var j = 0; j < state.playerCount; j++) {
      if (j !== slotIdx && state.setupConfigs[j].charId === charId) {
        state.setupConfigs[j].charId = state.setupConfigs[slotIdx].charId;
      }
    }
    state.setupConfigs[slotIdx].charId = charId;
    renderSetupConfigs();
  }

  function getCharacterById(charId) {
    for (var i = 0; i < Data.CHARACTERS.length; i++) {
      if (Data.CHARACTERS[i].id === charId) return Data.CHARACTERS[i];
    }
    return Data.CHARACTERS[0];
  }

  // ==================== 開始遊戲與棋盤建構 ====================
  function startNewGame(keepExistingPlayers) {
    cancelTimingAnimation();
    state.phase = 'idle';
    state.currentPlayerIndex = 0;
    state.round = 1;
    state.finalRoundTriggered = false;
    state.firstFinisherName = '';
    state.extraTurnPending = false;
    state.usedEventIds = {};
    state.usedChanceIds = {};
    state.logs = [];
    state.memories = [];
    state.settlementTab = 'results';
    state.memoryFilterPlayerId = 'all';

    if (!keepExistingPlayers) {
      state.players = [];
      for (var i = 0; i < state.playerCount; i++) {
        var cfg = state.setupConfigs[i];
        var ch = getCharacterById(cfg.charId);
        var cleanName = (cfg.name || '').trim() || (ch.shortName + '小隊');
        state.players.push(createPlayer(i, cleanName, ch));
      }
    } else {
      state.players = state.players.map(function (p, idx) {
        return createPlayer(idx, p.name, p.character);
      });
    }

    dom['setup-screen'].classList.add('hidden');
    dom['settlement-modal'].classList.add('hidden');
    dom['event-modal'].classList.add('hidden');
    dom['space-tooltip'].classList.add('hidden');
    dom['final-round-banner'].classList.add('hidden');
    dom['game-screen'].classList.remove('hidden');
    setDiceFaceImage(6);
    dom['dice-result-label'].textContent = '準備擲骰';

    renderBoardSpaces();
    renderRouteSvg();
    renderPawns();
    updateAllUI();

    addLog('🎒 《南和探險趣》開始！共 ' + state.players.length + ' 位探險夥伴從校門口出發，目標 ' + state.targetLaps + ' 圈。');

    // 等待版面計算後自適應棋盤
    requestAnimationFrame(function () {
      fitBoardToViewport();
    });
  }

  function createPlayer(id, name, character) {
    return {
      id: id,
      name: name,
      character: character,
      position: 0,
      lap: 0,
      score: 0,
      powers: {
        thinking: 0,
        health: 0,
        character: 0,
        teamwork: 0,
        aesthetic: 0
      },
      finished: false
    };
  }

  function renderRouteSvg() {
    var svg = dom['board-route-svg'];
    var spaces = Data.SPACES;
    var points = spaces.map(function (s) {
      return { x: s.x * 10, y: s.y * 7.5 };
    });

    var pathD = 'M ' + points[0].x + ' ' + points[0].y;
    for (var i = 1; i < points.length; i++) {
      pathD += ' L ' + points[i].x + ' ' + points[i].y;
    }
    pathD += ' Z';

    // 繪製桌遊雙層虛線路徑與方向小箭頭
    var arrows = '';
    for (var j = 0; j < points.length; j++) {
      var p1 = points[j];
      var p2 = points[(j + 1) % points.length];
      var mx = (p1.x + p2.x) / 2;
      var my = (p1.y + p2.y) / 2;
      var angle = Math.atan2(p2.y - p1.y, p2.x - p1.x) * (180 / Math.PI);
      arrows += '<g transform="translate(' + mx.toFixed(1) + ',' + my.toFixed(1) + ') rotate(' + angle.toFixed(1) + ')">' +
        '<polygon points="-6,-5 7,0 -6,5" fill="#f59e0b" stroke="#ffffff" stroke-width="1.5" />' +
        '</g>';
    }

    svg.innerHTML =
      '<path d="' + pathD + '" fill="none" stroke="rgba(255,255,255,0.88)" stroke-width="11" stroke-linejoin="round" stroke-linecap="round" />' +
      '<path d="' + pathD + '" fill="none" stroke="#229954" stroke-width="5" stroke-dasharray="10 9" stroke-linejoin="round" stroke-linecap="round" />' +
      arrows;
  }

  function renderBoardSpaces() {
    var layer = dom['board-spaces-layer'];
    layer.innerHTML = '';

    Data.SPACES.forEach(function (space) {
      var node = document.createElement('div');
      node.className = 'space-node' + (space.index === 0 ? ' is-start' : '');
      node.id = 'space-node-' + space.index;
      node.style.left = space.x + '%';
      node.style.top = space.y + '%';
      node.style.setProperty('--space-color', space.color);
      node.setAttribute('role', 'button');
      node.setAttribute('tabindex', '0');
      node.setAttribute('aria-label', space.name + '（第 ' + space.index + ' 格）');

      node.innerHTML =
        '<div class="space-disc">' +
          '<span class="space-num">' + space.index + '</span>' +
          '<span>' + space.icon + '</span>' +
        '</div>' +
        '<div class="space-label">' + space.shortName + '</div>';

      node.addEventListener('click', function (ev) {
        ev.stopPropagation();
        if (boardView.movedEnough) return;
        showSpaceTooltip(space);
      });

      layer.appendChild(node);
    });
  }

  function showSpaceTooltip(space) {
    var list = Data.EVENTS[space.id] || [];
    var remaining = list.filter(function (e) { return !state.usedEventIds[e.id]; }).length;
    dom['tooltip-img'].src = space.coverPhoto;
    dom['tooltip-img'].alt = space.name;
    dom['tooltip-tag'].textContent = space.icon + ' ' + space.tag;
    dom['tooltip-title'].textContent = space.index + '. ' + space.name;
    dom['tooltip-desc'].textContent = space.description;
    dom['tooltip-events-count'].textContent = '✨ 本場地共有 ' + list.length + ' 種真實活動（尚有 ' + remaining + ' 種未體驗）';
    dom['space-tooltip'].classList.remove('hidden');
  }

  function renderPawns() {
    var layer = dom['board-pawns-layer'];
    layer.innerHTML = '';
    state.players.forEach(function (p) {
      var el = document.createElement('div');
      el.className = 'pawn';
      el.id = 'pawn-' + p.id;
      el.style.setProperty('--pawn-color', p.character.color);
      el.innerHTML =
        '<div class="pawn-token"><img src="' + p.character.avatar + '" alt="' + p.name + '" /></div>' +
        '<div class="pawn-name">' + escapeHtml(p.name) + '</div>';
      layer.appendChild(el);
    });
    positionAllPawns();
  }

  function positionAllPawns() {
    // 若多位玩家在同一格，整齊扇形錯開避免重疊
    var groups = {};
    state.players.forEach(function (p) {
      if (!groups[p.position]) groups[p.position] = [];
      groups[p.position].push(p);
    });

    var offsets = {
      1: [[0, -1.6]],
      2: [[-2.4, -1.8], [2.4, -1.8]],
      3: [[-2.8, -2.2], [2.8, -2.2], [0, -0.4]],
      4: [[-2.8, -2.6], [2.8, -2.6], [-2.4, -0.4], [2.4, -0.4]]
    };

    Object.keys(groups).forEach(function (posKey) {
      var group = groups[posKey];
      var space = Data.SPACES[Number(posKey)];
      var pattern = offsets[group.length] || offsets[4];
      group.forEach(function (p, idx) {
        var el = document.getElementById('pawn-' + p.id);
        if (!el) return;
        var dx = pattern[idx][0];
        var dy = pattern[idx][1];
        el.style.left = (space.x + dx) + '%';
        el.style.top = (space.y + dy) + '%';
        el.classList.toggle('is-current', p.id === state.players[state.currentPlayerIndex].id);
      });
    });

    // 高亮目前玩家所在格
    Data.SPACES.forEach(function (s) {
      var node = document.getElementById('space-node-' + s.index);
      if (node) {
        node.classList.toggle('active-target', s.index === state.players[state.currentPlayerIndex].position);
      }
    });
  }

  // ==================== 棋盤平移與縮放 ====================
  function applyBoardTransform() {
    dom['board-canvas-wrapper'].style.transform =
      'translate(' + boardView.tx.toFixed(1) + 'px, ' + boardView.ty.toFixed(1) + 'px) scale(' + boardView.scale.toFixed(3) + ')';
  }

  function fitBoardToViewport() {
    var vp = dom['board-viewport'];
    if (!vp) return;
    var rect = vp.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    var scaleX = (rect.width - 18) / 1000;
    var scaleY = (rect.height - 18) / 750;
    boardView.scale = Math.max(boardView.minScale, Math.min(scaleX, scaleY, 1.35));
    boardView.tx = (rect.width - 1000 * boardView.scale) / 2;
    boardView.ty = (rect.height - 750 * boardView.scale) / 2;
    applyBoardTransform();
  }

  function focusOnSpace(spaceIndex, zoomInIfSmall) {
    var vp = dom['board-viewport'];
    if (!vp) return;
    var rect = vp.getBoundingClientRect();
    var space = Data.SPACES[spaceIndex];
    if (!space) return;

    if (zoomInIfSmall && boardView.scale < 1.05) {
      boardView.scale = Math.min(1.25, Math.max(boardView.scale * 1.25, 0.95));
    }
    var sx = space.x * 10;
    var sy = space.y * 7.5;
    boardView.tx = rect.width / 2 - sx * boardView.scale;
    boardView.ty = rect.height / 2 - sy * boardView.scale;
    applyBoardTransform();
  }

  function zoomBoard(factor) {
    var vp = dom['board-viewport'];
    var rect = vp.getBoundingClientRect();
    var cx = rect.width / 2;
    var cy = rect.height / 2;
    var newScale = Math.max(boardView.minScale, Math.min(boardView.maxScale, boardView.scale * factor));
    var ratio = newScale / boardView.scale;
    boardView.tx = cx - (cx - boardView.tx) * ratio;
    boardView.ty = cy - (cy - boardView.ty) * ratio;
    boardView.scale = newScale;
    applyBoardTransform();
  }

  function bindBoardPanZoom() {
    var vp = dom['board-viewport'];

    vp.addEventListener('mousedown', function (e) {
      if (e.target.closest('.map-controls') || e.target.closest('.space-tooltip')) return;
      boardView.isDragging = true;
      boardView.movedEnough = false;
      boardView.startX = e.clientX;
      boardView.startY = e.clientY;
      boardView.origTx = boardView.tx;
      boardView.origTy = boardView.ty;
      vp.classList.add('dragging');
    });

    window.addEventListener('mousemove', function (e) {
      if (!boardView.isDragging) return;
      var dx = e.clientX - boardView.startX;
      var dy = e.clientY - boardView.startY;
      if (Math.abs(dx) > 5 || Math.abs(dy) > 5) boardView.movedEnough = true;
      boardView.tx = boardView.origTx + dx;
      boardView.ty = boardView.origTy + dy;
      applyBoardTransform();
    });

    window.addEventListener('mouseup', function () {
      if (!boardView.isDragging) return;
      boardView.isDragging = false;
      vp.classList.remove('dragging');
      setTimeout(function () { boardView.movedEnough = false; }, 50);
    });

    vp.addEventListener('wheel', function (e) {
      e.preventDefault();
      var factor = e.deltaY < 0 ? 1.12 : 0.89;
      zoomBoard(factor);
    }, { passive: false });

    // 觸控單指平移與雙指縮放（平板必備）
    vp.addEventListener('touchstart', function (e) {
      if (e.target.closest('.map-controls') || e.target.closest('.space-tooltip')) return;
      if (e.touches.length === 1) {
        boardView.isDragging = true;
        boardView.movedEnough = false;
        boardView.startX = e.touches[0].clientX;
        boardView.startY = e.touches[0].clientY;
        boardView.origTx = boardView.tx;
        boardView.origTy = boardView.ty;
      } else if (e.touches.length === 2) {
        boardView.isDragging = false;
        boardView.pinchStartDist = getTouchDist(e.touches);
        boardView.pinchStartScale = boardView.scale;
      }
    }, { passive: true });

    vp.addEventListener('touchmove', function (e) {
      if (e.touches.length === 1 && boardView.isDragging) {
        e.preventDefault();
        var dx = e.touches[0].clientX - boardView.startX;
        var dy = e.touches[0].clientY - boardView.startY;
        if (Math.abs(dx) > 6 || Math.abs(dy) > 6) boardView.movedEnough = true;
        boardView.tx = boardView.origTx + dx;
        boardView.ty = boardView.origTy + dy;
        applyBoardTransform();
      } else if (e.touches.length === 2 && boardView.pinchStartDist > 0) {
        e.preventDefault();
        var dist = getTouchDist(e.touches);
        var ratio = dist / boardView.pinchStartDist;
        var targetScale = Math.max(boardView.minScale, Math.min(boardView.maxScale, boardView.pinchStartScale * ratio));
        zoomBoard(targetScale / boardView.scale);
      }
    }, { passive: false });

    vp.addEventListener('touchend', function () {
      boardView.isDragging = false;
      boardView.pinchStartDist = 0;
      setTimeout(function () { boardView.movedEnough = false; }, 60);
    });

    window.addEventListener('resize', function () {
      if (state.phase !== 'setup') fitBoardToViewport();
    });
  }

  function getTouchDist(touches) {
    var dx = touches[0].clientX - touches[1].clientX;
    var dy = touches[0].clientY - touches[1].clientY;
    return Math.sqrt(dx * dx + dy * dy);
  }

  // ==================== 介面更新 ====================
  function updateAllUI() {
    var cur = state.players[state.currentPlayerIndex];
    var space = Data.SPACES[cur.position];

    dom['round-indicator'].textContent = '第 ' + state.round + ' 回合・目標 ' + state.targetLaps + ' 圈';
    dom['turn-avatar'].src = cur.character.avatar;
    dom['turn-avatar'].alt = cur.name;
    dom['turn-avatar-wrap'].style.borderColor = cur.character.color;
    dom['turn-player-name'].textContent = cur.name + '（' + cur.character.shortName + '）';
    dom['turn-location'].textContent = '目前位置：' + space.icon + ' ' + space.name + '（第 ' + cur.lap + '/' + state.targetLaps + ' 圈）';

    var canRoll = state.phase === 'idle';
    dom['btn-roll-dice'].disabled = !canRoll;
    dom['btn-roll-dice'].textContent = state.extraTurnPending ? '⚡ 幸運再擲一次骰子！' : '擲骰子前進！';

    if (state.finalRoundTriggered) {
      dom['final-round-banner'].classList.remove('hidden');
      dom['final-round-text'].textContent = state.firstFinisherName + ' 已抵達終點！本回合剩餘玩家完成後公平結算';
    } else {
      dom['final-round-banner'].classList.add('hidden');
    }

    renderScoreboards();
    positionAllPawns();
  }

  function renderScoreboards() {
    var html = state.players.map(function (p, idx) {
      var isActive = idx === state.currentPlayerIndex;
      var badgesHtml = Data.POWER_LIST.map(function (pw) {
        var cnt = p.powers[pw.id] || 0;
        return '<span class="power-chip' + (cnt > 0 ? ' earned' : '') + '" style="--p-color:' + pw.color + ';--p-bg:' + pw.bg + '" title="' + pw.name + '">' +
          pw.icon + ' ' + cnt + '</span>';
      }).join('');

      return '<div class="score-row' + (isActive ? ' is-active' : '') + '" style="--player-color:' + p.character.color + '">' +
        '<div class="score-row-top">' +
          '<img class="score-mini-avatar" src="' + p.character.avatar + '" alt="' + escapeHtml(p.name) + '" />' +
          '<div class="score-player-meta">' +
            '<div class="score-player-name">' + escapeHtml(p.name) +
              ' <span class="score-lap-tag">' + (p.finished ? '🏁 達標' : ('第 ' + p.lap + '/' + state.targetLaps + ' 圈')) + '</span>' +
            '</div>' +
          '</div>' +
          '<div class="score-pts">' + p.score + ' 分</div>' +
        '</div>' +
        '<div class="power-badges-row">' + badgesHtml + '</div>' +
      '</div>';
    }).join('');

    dom['players-scoreboard'].innerHTML = html;
    dom['drawer-scoreboard'].innerHTML = html;
  }

  function addLog(text) {
    state.logs.unshift(text);
    dom['log-count'].textContent = state.logs.length + ' 筆';
    var itemsHtml = state.logs.slice(0, 40).map(function (item) {
      return '<li>' + item + '</li>';
    }).join('');
    dom['activity-log'].innerHTML = itemsHtml;
    dom['drawer-log'].innerHTML = itemsHtml;
  }

  // ==================== 擲骰與逐格移動 ====================
  function onRollDiceClick() {
    if (state.phase !== 'idle') return;
    dom['space-tooltip'].classList.add('hidden');
    state.phase = 'rolling';
    state.extraTurnPending = false;
    dom['btn-roll-dice'].disabled = true;
    dom['dice-face'].classList.add('rolling');
    dom['dice-result-label'].textContent = '擲骰中…';

    var rollTicks = 0;
    var finalValue = Math.floor(Math.random() * 6) + 1;
    var lastPreview = 0;
    var timer = setInterval(function () {
      rollTicks++;
      var preview = Math.floor(Math.random() * 6) + 1;
      if (preview === lastPreview) preview = (preview % 6) + 1;
      lastPreview = preview;
      setDiceFaceImage(preview);
      Sound.diceTick();
      if (rollTicks >= 10) {
        clearInterval(timer);
        dom['dice-face'].classList.remove('rolling');
        setDiceFaceImage(finalValue);
        dom['dice-result-label'].textContent = '擲出 ' + finalValue + ' 點！';
        moveCurrentPlayerSteps(finalValue, true);
      }
    }, 68);
  }

  function moveCurrentPlayerSteps(steps, triggerSpaceEvent) {
    state.phase = 'moving';
    var player = state.players[state.currentPlayerIndex];
    var totalSpaces = Data.SPACES.length;
    var remaining = steps;
    var stepCounter = 0;

    function doOneHop() {
      if (remaining <= 0) {
        var landedSpace = Data.SPACES[player.position];
        updateAllUI();
        if (triggerSpaceEvent) {
          setTimeout(function () {
            openSpaceEvent(player, landedSpace);
          }, 260);
        } else {
          finishCurrentTurn();
        }
        return;
      }

      remaining--;
      stepCounter++;
      var prevPos = player.position;
      player.position = (player.position + 1) % totalSpaces;

      // 經過或抵達起點（第 0 格）計算圈數
      if (player.position === 0 && prevPos !== 0) {
        player.lap += 1;
        if (player.lap >= state.targetLaps && !player.finished) {
          player.finished = true;
          if (!state.finalRoundTriggered) {
            state.finalRoundTriggered = true;
            state.firstFinisherName = player.name;
            player.score += 30;
            addLog('🏁 <strong>' + escapeHtml(player.name) + '</strong> 率先完成 ' + state.targetLaps + ' 圈抵達終點！獲得率先抵達獎勵 <strong>+30 分</strong>，進入同回合公平結算！');
            Sound.fanfare();
          } else {
            player.score += 20;
            addLog('🏁 <strong>' + escapeHtml(player.name) + '</strong> 也完成 ' + state.targetLaps + ' 圈抵達終點！獲得完賽獎勵 <strong>+20 分</strong>！');
          }
        } else {
          player.score += 20;
          addLog('🔄 <strong>' + escapeHtml(player.name) + '</strong> 完成第 ' + player.lap + ' 圈經過校門口！獲得 <strong>+20 分</strong>。');
        }
      }

      positionAllPawns();
      var pawnEl = document.getElementById('pawn-' + player.id);
      if (pawnEl) {
        pawnEl.classList.remove('hopping');
        void pawnEl.offsetWidth;
        pawnEl.classList.add('hopping');
      }
      Sound.hop(stepCounter);
      updateAllUI();

      // 若目前有放大棋盤，平滑跟隨棋子
      if (boardView.scale > 1.05) {
        focusOnSpace(player.position, false);
      }

      setTimeout(doOneHop, 260);
    }

    doOneHop();
  }

  // ==================== 場地活動事件系統（優先不重複） ====================
  function pickNonRepeatingEvent(spaceId) {
    var list = Data.EVENTS[spaceId] || [];
    if (list.length === 0) return null;

    var unplayed = list.filter(function (ev) { return !state.usedEventIds[ev.id]; });
    if (unplayed.length === 0) {
      // 若該場地所有事件皆已玩過，僅重置該場地事件池
      list.forEach(function (ev) { delete state.usedEventIds[ev.id]; });
      unplayed = list.slice();
    }
    var chosen = unplayed[Math.floor(Math.random() * unplayed.length)];
    state.usedEventIds[chosen.id] = true;
    return chosen;
  }

  function pickNonRepeatingChanceCard() {
    var cards = Data.CHANCE_CARDS;
    var unplayed = cards.filter(function (c) { return !state.usedChanceIds[c.id]; });
    if (unplayed.length === 0) {
      state.usedChanceIds = {};
      unplayed = cards.slice();
    }
    var card = unplayed[Math.floor(Math.random() * unplayed.length)];
    state.usedChanceIds[card.id] = true;
    return card;
  }

  var currentEventContext = null;

  function openSpaceEvent(player, space) {
    state.phase = 'event';
    var ev = pickNonRepeatingEvent(space.id);
    if (!ev) {
      finishCurrentTurn();
      return;
    }

    currentEventContext = {
      player: player,
      space: space,
      event: ev,
      pendingMove: 0
    };

    var kindLabels = {
      choice: '🧭 校園情境選擇',
      timing: '⚡ 互動時機小任務',
      pick: '🧩 趣味挑選小任務',
      quiz: '💡 生活知識小挑戰',
      chance: '🎴 校園機會卡'
    };

    dom['event-photo'].src = ev.photo;
    dom['event-photo'].alt = ev.photoCaption || ev.title;
    dom['event-venue-badge'].textContent = space.icon + ' ' + space.name;
    dom['event-photo-caption'].textContent = ev.photoCaption || '';
    dom['event-kind-tag'].textContent = kindLabels[ev.kind] || '校園活動';
    dom['event-title'].textContent = ev.title;
    dom['event-story'].textContent = ev.story;
    dom['event-feedback'].classList.add('hidden');
    dom['event-interactive'].innerHTML = '';

    if (ev.kind === 'choice' || ev.kind === 'quiz') {
      renderChoiceOrQuiz(ev);
    } else if (ev.kind === 'timing') {
      renderTimingMiniGame(ev);
    } else if (ev.kind === 'pick') {
      renderPickMiniGame(ev);
    } else if (ev.kind === 'chance') {
      renderChanceDrawer(ev);
    }

    dom['event-modal'].classList.remove('hidden');
  }

  function renderChoiceOrQuiz(ev) {
    var list = document.createElement('div');
    list.className = 'option-list';
    var resolved = false;

    ev.options.forEach(function (opt) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'option-btn';
      btn.innerHTML = '<span>' + escapeHtml(opt.label) + '</span><span>👉</span>';
      btn.addEventListener('click', function () {
        if (resolved) return;
        resolved = true;
        var allBtns = list.querySelectorAll('.option-btn');
        allBtns.forEach(function (b) { b.disabled = true; });
        btn.classList.add(opt.correct === false ? 'chosen-other' : 'chosen-good');
        applyEventReward({
          score: opt.score || 25,
          power: opt.power,
          feedback: opt.feedback
        });
      });
      list.appendChild(btn);
    });

    dom['event-interactive'].appendChild(list);
  }

  function renderTimingMiniGame(ev) {
    var box = document.createElement('div');
    box.className = 'timing-box';
    var greenPts = (ev.successReward && ev.successReward.score) ? ev.successReward.score : 35;
    var bullseyePts = greenPts + 20;
    box.innerHTML =
      '<div class="timing-track">' +
        '<div class="timing-zone"></div>' +
        '<div class="timing-bullseye" title="正中央黃金完美區">★</div>' +
        '<div class="timing-cursor" id="timing-cursor"></div>' +
      '</div>' +
      '<div class="timing-legend">' +
        '<span style="color:#b45309">★ 正中央完美區 +' + bullseyePts + ' 分</span>' +
        '<span style="color:#15803d">● 綠色成功區 +' + greenPts + ' 分</span>' +
      '</div>' +
      '<button type="button" id="btn-timing-hit" class="btn btn-primary btn-lg btn-full">' + escapeHtml(ev.actionLabel || '🎯 抓準時機點擊！') + '</button>';

    dom['event-interactive'].appendChild(box);

    var cursor = document.getElementById('timing-cursor');
    var hitBtn = document.getElementById('btn-timing-hit');
    var pos = 5;
    var dir = 1;
    var speed = (ev.speed || 1.0) * 1.45;
    var stopped = false;

    function tick() {
      if (stopped) return;
      pos += dir * speed;
      if (pos >= 96) { pos = 96; dir = -1; }
      if (pos <= 4) { pos = 4; dir = 1; }
      cursor.style.left = pos + '%';
      state.activeTimingRaf = requestAnimationFrame(tick);
    }
    state.activeTimingRaf = requestAnimationFrame(tick);

    hitBtn.addEventListener('click', function () {
      if (stopped) return;
      stopped = true;
      cancelTimingAnimation();
      hitBtn.disabled = true;
      var isBullseye = pos >= 44 && pos <= 56;
      var isGreen = pos >= 34 && pos <= 66;
      if (isBullseye) {
        applyEventReward({
          score: bullseyePts,
          power: ev.successReward.power,
          extraTag: '🌟 正中黃金完美區！額外 +20 分',
          feedback: '太神準了！正中黃金完美區！' + ev.successReward.feedback
        });
      } else if (isGreen) {
        applyEventReward({
          score: greenPts,
          power: ev.successReward.power,
          extraTag: '✅ 命中綠色成功區',
          feedback: ev.successReward.feedback
        });
      } else {
        applyEventReward(ev.normalReward);
      }
    });
  }

  function cancelTimingAnimation() {
    if (state.activeTimingRaf) {
      cancelAnimationFrame(state.activeTimingRaf);
      state.activeTimingRaf = null;
    }
  }

  function renderPickMiniGame(ev) {
    var selectedIds = {};
    var target = ev.targetCount || 2;
    var submitted = false;

    var grid = document.createElement('div');
    grid.className = 'pick-grid';

    var submitBtn = document.createElement('button');
    submitBtn.type = 'button';
    submitBtn.className = 'btn btn-primary btn-full';
    submitBtn.disabled = true;
    submitBtn.textContent = '請選出 ' + target + ' 張卡片（已選 0/' + target + '）';

    ev.items.forEach(function (item) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pick-card-btn';
      btn.textContent = item.label;
      btn.addEventListener('click', function () {
        if (submitted) return;
        if (selectedIds[item.id]) {
          delete selectedIds[item.id];
          btn.classList.remove('selected');
        } else {
          if (Object.keys(selectedIds).length >= target) return;
          selectedIds[item.id] = true;
          btn.classList.add('selected');
        }
        var count = Object.keys(selectedIds).length;
        submitBtn.disabled = count !== target;
        submitBtn.textContent = count === target ? '✅ 確認送出選擇！' : ('請選出 ' + target + ' 張卡片（已選 ' + count + '/' + target + '）');
      });
      grid.appendChild(btn);
    });

    submitBtn.addEventListener('click', function () {
      if (submitted) return;
      submitted = true;
      submitBtn.disabled = true;

      var allCorrect = true;
      var btns = grid.querySelectorAll('.pick-card-btn');
      ev.items.forEach(function (item, idx) {
        btns[idx].disabled = true;
        var picked = !!selectedIds[item.id];
        if (item.correct) {
          btns[idx].classList.add('result-correct');
          if (!picked) allCorrect = false;
        } else if (picked) {
          btns[idx].classList.add('result-wrong');
          allCorrect = false;
        }
      });

      applyEventReward(allCorrect ? ev.successReward : ev.partialReward);
    });

    dom['event-interactive'].appendChild(grid);
    dom['event-interactive'].appendChild(submitBtn);
  }

  function renderChanceDrawer() {
    var drawBtn = document.createElement('button');
    drawBtn.type = 'button';
    drawBtn.className = 'btn btn-roll';
    drawBtn.textContent = '🎴 點擊翻開「南和校園機會卡」！';

    drawBtn.addEventListener('click', function () {
      var card = pickNonRepeatingChanceCard();
      // 更新照片為該張機會卡對應的真實校園照
      dom['event-photo'].src = card.photo;
      dom['event-photo-caption'].textContent = '校園機會卡：' + card.title;
      dom['event-interactive'].innerHTML =
        '<div class="chance-reveal-card">' +
          '<div class="chance-badge-pill">✨ ' + escapeHtml(card.badgeText) + '</div>' +
          '<h3 style="margin:0 0 6px;color:#92400e">' + escapeHtml(card.title) + '</h3>' +
          '<p style="margin:0;color:#78350f;font-size:14.5px;line-height:1.5">' + escapeHtml(card.description) + '</p>' +
        '</div>';

      var eff = card.effect || {};
      if (eff.extraTurn) {
        state.extraTurnPending = true;
      }
      if (eff.move && eff.move > 0) {
        currentEventContext.pendingMove = eff.move;
      }
      if (eff.allOthersScore) {
        state.players.forEach(function (other) {
          if (other.id !== currentEventContext.player.id) {
            other.score += eff.allOthersScore;
          }
        });
      }

      applyEventReward({
        score: eff.score || 20,
        power: eff.power,
        extraTag: eff.extraTurn ? '🎲 再擲一次骰子' : (eff.move ? ('🚀 前進 ' + eff.move + ' 格') : ''),
        feedback: card.description,
        customTitle: '機會卡：' + card.title
      });
    });

    dom['event-interactive'].appendChild(drawBtn);
  }

  function applyEventReward(reward) {
    var ctx = currentEventContext;
    var player = ctx.player;
    var pts = reward.score || 0;
    player.score += pts;

    var pills = [];
    if (pts > 0) {
      pills.push('<span class="reward-pill">⭐ +' + pts + ' 分</span>');
    }
    var powerObj = reward.power ? Data.POWERS[reward.power] : null;
    if (powerObj) {
      player.powers[powerObj.id] = (player.powers[powerObj.id] || 0) + 1;
      pills.push('<span class="reward-pill" style="background:' + powerObj.bg + ';border-color:' + powerObj.color + ';color:' + powerObj.color + '">' + powerObj.icon + ' ' + powerObj.name + ' +1</span>');
    }
    if (reward.extraTag) {
      pills.push('<span class="reward-pill" style="background:#fff7ed;border-color:#ea580c;color:#c2410c">' + escapeHtml(reward.extraTag) + '</span>');
    }

    dom['feedback-rewards'].innerHTML = pills.join('');
    dom['feedback-text'].textContent = reward.feedback || '完成精彩的南和校園體驗！';
    dom['event-feedback'].classList.remove('hidden');

    var logTitle = reward.customTitle || ctx.event.title;
    addLog(ctx.space.icon + ' <strong>' + escapeHtml(player.name) + '</strong> 在【' + ctx.space.name + '】完成「' + escapeHtml(logTitle) + '」（+' + pts + '分' + (powerObj ? ('、' + powerObj.icon + powerObj.name) : '') + '）');

    // 記錄至成果記憶簿（保留實際照片與獎勵）
    state.memories.push({
      id: 'mem_' + state.memories.length,
      round: state.round,
      playerId: player.id,
      playerName: player.name,
      playerAvatar: player.character.avatar,
      playerColor: player.character.color,
      spaceIcon: ctx.space.icon,
      spaceName: ctx.space.name,
      title: logTitle,
      photo: dom['event-photo'].getAttribute('src') || ctx.event.photo,
      photoCaption: dom['event-photo-caption'].textContent || ctx.event.photoCaption || logTitle,
      score: pts,
      power: powerObj
    });

    Sound.reward();
    updateAllUI();
  }

  function onEventContinue() {
    cancelTimingAnimation();
    dom['event-modal'].classList.add('hidden');
    var pendingMove = currentEventContext ? currentEventContext.pendingMove : 0;
    currentEventContext = null;

    if (pendingMove > 0) {
      moveCurrentPlayerSteps(pendingMove, false);
    } else {
      finishCurrentTurn();
    }
  }

  // ==================== 回合切換與同回合公平結算 ====================
  function finishCurrentTurn() {
    // 若抽到「再擲一次骰子」且尚未進入最後結算切換，則由同一位玩家續擲
    if (state.extraTurnPending) {
      state.phase = 'idle';
      updateAllUI();
      return;
    }

    var isLastPlayerOfRound = state.currentPlayerIndex === state.players.length - 1;

    // 公平結算條件：已有玩家完成目標圈數，且本回合最後一位玩家也完成了行動！
    if (state.finalRoundTriggered && isLastPlayerOfRound) {
      showFairSettlement();
      return;
    }

    if (isLastPlayerOfRound) {
      state.currentPlayerIndex = 0;
      state.round += 1;
    } else {
      state.currentPlayerIndex += 1;
    }

    state.phase = 'idle';
    dom['dice-result-label'].textContent = '準備擲骰';
    updateAllUI();
  }

  function showFairSettlement() {
    state.phase = 'ended';
    state.settlementTab = 'results';
    state.memoryFilterPlayerId = 'all';
    Sound.fanfare();

    var ranked = state.players.slice().sort(function (a, b) {
      if (b.score !== a.score) return b.score - a.score;
      return getTotalBadges(b) - getTotalBadges(a);
    });

    // 計算五力長條圖最大值（至少為 3 讓比例美觀）
    var maxPowerVal = 3;
    ranked.forEach(function (p) {
      Data.POWER_LIST.forEach(function (pw) {
        if ((p.powers[pw.id] || 0) > maxPowerVal) maxPowerVal = p.powers[pw.id];
      });
    });

    dom['settlement-leaderboard'].classList.toggle('single-player', ranked.length === 1);

    var medals = ['🥇', '🥈', '🥉', '🌟'];
    dom['settlement-leaderboard'].innerHTML = ranked.map(function (p, idx) {
      var ending = computePersonalizedEnding(p);
      var totalBadges = getTotalBadges(p);
      var memCount = state.memories.filter(function (m) { return m.playerId === p.id; }).length;

      var barsHtml = Data.POWER_LIST.map(function (pw) {
        var val = p.powers[pw.id] || 0;
        var pct = Math.round((val / maxPowerVal) * 100);
        return '<div class="power-bar-row" style="--p-color:' + pw.color + '">' +
          '<span class="power-bar-label">' + pw.icon + ' ' + pw.name + '</span>' +
          '<div class="power-bar-track"><div class="power-bar-fill" style="width:' + pct + '%"></div></div>' +
          '<span class="power-bar-val">' + val + '</span>' +
        '</div>';
      }).join('');

      return '<div class="rank-card' + (idx === 0 ? ' rank-1' : '') + '" style="--player-color:' + p.character.color + '">' +
        '<div class="rank-card-header">' +
          '<div class="rank-medal">' + (medals[idx] || '🏅') + '</div>' +
          '<img class="rank-avatar" src="' + p.character.avatar + '" alt="' + escapeHtml(p.name) + '" />' +
          '<div class="rank-info">' +
            '<span class="rank-name">' + escapeHtml(p.name) + '（' + p.character.shortName + '）</span>' +
            '<div class="rank-meta-sub">完成 ' + memCount + ' 項校園體驗・共獲得 ' + totalBadges + ' 枚五力徽章</div>' +
          '</div>' +
          '<div class="rank-score-box">' +
            '<div class="rank-score">' + p.score + '</div>' +
            '<div class="rank-score-unit">總分</div>' +
          '</div>' +
        '</div>' +
        '<div class="ending-story-box" style="--ending-accent:' + ending.accent + ';--ending-bg:' + ending.bg + '">' +
          '<div class="ending-title-row">' +
            '<span class="ending-title">' + escapeHtml(ending.title) + '</span>' +
            '<span class="ending-tagline">' + escapeHtml(ending.tagline) + '</span>' +
          '</div>' +
          '<p class="ending-story-text">' + escapeHtml(ending.story) + '</p>' +
        '</div>' +
        '<div class="power-bars-grid">' + barsHtml + '</div>' +
      '</div>';
    }).join('');

    dom['settlement-memory-count'].textContent = String(state.memories.length);
    renderMemoryFilterPills();
    renderMemoryGrid();
    switchSettlementTab('results');
    dom['settlement-modal'].classList.remove('hidden');
  }

  function switchSettlementTab(tabName) {
    state.settlementTab = tabName;
    var isResults = tabName === 'results';
    dom['tab-btn-results'].classList.toggle('active', isResults);
    dom['tab-btn-results'].setAttribute('aria-selected', String(isResults));
    dom['tab-btn-memory'].classList.toggle('active', !isResults);
    dom['tab-btn-memory'].setAttribute('aria-selected', String(!isResults));
    dom['settlement-panel-results'].classList.toggle('hidden', !isResults);
    dom['settlement-panel-memory'].classList.toggle('hidden', isResults);
    dom['btn-settlement-switch'].textContent = isResults ? '📸 前往查看成果記憶簿 →' : '← 返回成績與五力結局';
  }

  function renderMemoryFilterPills() {
    var html = '<button type="button" class="memory-filter-btn' + (state.memoryFilterPlayerId === 'all' ? ' active' : '') + '" data-pid="all">全部隊伍（' + state.memories.length + '）</button>';
    state.players.forEach(function (p) {
      var cnt = state.memories.filter(function (m) { return m.playerId === p.id; }).length;
      html += '<button type="button" class="memory-filter-btn' + (String(state.memoryFilterPlayerId) === String(p.id) ? ' active' : '') + '" data-pid="' + p.id + '">' +
        escapeHtml(p.name) + '（' + cnt + '）</button>';
    });
    dom['memory-filter-pills'].innerHTML = html;
  }

  function renderMemoryGrid() {
    var list = state.memories.filter(function (m) {
      return state.memoryFilterPlayerId === 'all' || String(m.playerId) === String(state.memoryFilterPlayerId);
    });
    if (list.length === 0) {
      dom['settlement-memory-grid'].innerHTML = '<p style="color:#536860;font-size:15px">目前尚無此篩選條件的活動回憶。</p>';
      return;
    }
    dom['settlement-memory-grid'].innerHTML = list.map(function (m) {
      var pwBadge = m.power
        ? '<span class="power-chip earned" style="--p-color:' + m.power.color + ';--p-bg:' + m.power.bg + '">' + m.power.icon + ' ' + m.power.name + ' +1</span>'
        : '';
      return '<article class="memory-card">' +
        '<button type="button" class="memory-photo-btn" data-photo="' + escapeHtml(m.photo) + '" data-caption="' + escapeHtml(m.photoCaption) + '" title="點擊放大查看原圖">' +
          '<img src="' + escapeHtml(m.photo) + '" alt="' + escapeHtml(m.title) + '" />' +
          '<span class="memory-venue-tag">' + m.spaceIcon + ' ' + escapeHtml(m.spaceName) + '</span>' +
        '</button>' +
        '<div class="memory-card-body">' +
          '<div class="memory-player-line">' +
            '<img src="' + escapeHtml(m.playerAvatar) + '" alt="' + escapeHtml(m.playerName) + '" />' +
            '<span>' + escapeHtml(m.playerName) + '・第 ' + m.round + ' 回合</span>' +
          '</div>' +
          '<h4 class="memory-event-title">' + escapeHtml(m.title) + '</h4>' +
          '<div class="memory-reward-line">' +
            '<span class="reward-pill">⭐ +' + m.score + ' 分</span>' +
            pwBadge +
          '</div>' +
        '</div>' +
      '</article>';
    }).join('');
  }

  function getTotalBadges(player) {
    return Data.POWER_LIST.reduce(function (sum, pw) {
      return sum + (player.powers[pw.id] || 0);
    }, 0);
  }

  // 依五力數值分佈動態解鎖專屬結局
  function computePersonalizedEnding(player) {
    var sorted = Data.POWER_LIST.map(function (pw) {
      return { id: pw.id, val: player.powers[pw.id] || 0 };
    }).sort(function (a, b) {
      return b.val - a.val;
    });

    var distinct = sorted.filter(function (x) { return x.val > 0; }).length;
    var total = getTotalBadges(player);

    if (total === 0) {
      return Data.ENDINGS.starter;
    }
    // 4 種以上五力皆有斬獲 → 五力全能大滿貫結局
    if (distinct >= 4) {
      return Data.ENDINGS.all_rounder;
    }
    // 前兩大能力皆達標且差距 <= 1 → 雙力組合專屬結局
    if (sorted[0].val >= 1 && sorted[1].val >= 1 && (sorted[0].val - sorted[1].val) <= 1) {
      var order = ['thinking', 'health', 'character', 'teamwork', 'aesthetic'];
      var pair = [sorted[0].id, sorted[1].id].sort(function (a, b) {
        return order.indexOf(a) - order.indexOf(b);
      }).join('+');
      if (Data.ENDINGS.combos[pair]) {
        return Data.ENDINGS.combos[pair];
      }
    }
    // 單一五力最突出 → 該項五力專屬結局
    return Data.ENDINGS.singles[sorted[0].id] || Data.ENDINGS.starter;
  }

  // ==================== 工具函式與事件綁定 ====================
  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function bindEvents() {
    // 人數選擇
    dom['player-count-selector'].addEventListener('click', function (e) {
      var btn = e.target.closest('.pill-btn');
      if (!btn) return;
      state.playerCount = Number(btn.getAttribute('data-count'));
      dom['player-count-selector'].querySelectorAll('.pill-btn').forEach(function (b) {
        b.classList.toggle('active', b === btn);
      });
      renderSetupConfigs();
    });

    // 圈數選擇
    dom['lap-count-selector'].addEventListener('click', function (e) {
      var btn = e.target.closest('.pill-btn');
      if (!btn) return;
      state.targetLaps = Number(btn.getAttribute('data-laps'));
      dom['lap-count-selector'].querySelectorAll('.pill-btn').forEach(function (b) {
        b.classList.toggle('active', b === btn);
      });
    });

    dom['btn-start-game'].addEventListener('click', function () {
      startNewGame(false);
    });

    dom['btn-roll-dice'].addEventListener('click', onRollDiceClick);
    dom['btn-event-continue'].addEventListener('click', onEventContinue);

    // 棋盤縮放按鈕
    dom['btn-zoom-in'].addEventListener('click', function () { zoomBoard(1.22); });
    dom['btn-zoom-out'].addEventListener('click', function () { zoomBoard(0.82); });
    dom['btn-focus-pawn'].addEventListener('click', function () {
      var cur = state.players[state.currentPlayerIndex];
      if (cur) focusOnSpace(cur.position, true);
    });
    dom['btn-reset-view'].addEventListener('click', fitBoardToViewport);

    // 場地預覽氣泡關閉
    dom['btn-close-tooltip'].addEventListener('click', function () {
      dom['space-tooltip'].classList.add('hidden');
    });

    // 放大檢視原圖 Lightbox
    dom['btn-enlarge-photo'].addEventListener('click', function () {
      dom['lightbox-img'].src = dom['event-photo'].src;
      dom['lightbox-caption'].textContent = dom['event-photo-caption'].textContent;
      dom['lightbox-modal'].classList.remove('hidden');
    });
    dom['btn-close-lightbox'].addEventListener('click', function () {
      dom['lightbox-modal'].classList.add('hidden');
    });
    dom['lightbox-modal'].addEventListener('click', function (e) {
      if (e.target === dom['lightbox-modal']) dom['lightbox-modal'].classList.add('hidden');
    });
    window.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !dom['lightbox-modal'].classList.contains('hidden')) {
        dom['lightbox-modal'].classList.add('hidden');
      }
    });

    // 音效開關
    dom['btn-sound-toggle'].addEventListener('click', function () {
      Sound.enabled = !Sound.enabled;
      dom['btn-sound-toggle'].textContent = Sound.enabled ? '🔊' : '🔇';
    });

    // 玩法說明
    function openRules() { dom['rules-modal'].classList.remove('hidden'); }
    function closeRules() { dom['rules-modal'].classList.add('hidden'); }
    dom['btn-show-rules-setup'].addEventListener('click', openRules);
    dom['btn-help'].addEventListener('click', openRules);
    dom['btn-close-rules'].addEventListener('click', closeRules);
    dom['btn-rules-ok'].addEventListener('click', closeRules);

    // 手機／直向紀錄抽屜
    dom['btn-mobile-log'].addEventListener('click', function () {
      dom['mobile-drawer'].classList.remove('hidden');
    });
    dom['btn-close-drawer'].addEventListener('click', function () {
      dom['mobile-drawer'].classList.add('hidden');
    });

    // 重新開始與結算按鈕（含兩頁切換與記憶簿篩選／放大）
    dom['tab-btn-results'].addEventListener('click', function () {
      switchSettlementTab('results');
    });
    dom['tab-btn-memory'].addEventListener('click', function () {
      switchSettlementTab('memory');
    });
    dom['btn-settlement-switch'].addEventListener('click', function () {
      switchSettlementTab(state.settlementTab === 'results' ? 'memory' : 'results');
    });
    dom['memory-filter-pills'].addEventListener('click', function (e) {
      var btn = e.target.closest('.memory-filter-btn');
      if (!btn) return;
      state.memoryFilterPlayerId = btn.getAttribute('data-pid');
      renderMemoryFilterPills();
      renderMemoryGrid();
    });
    dom['settlement-memory-grid'].addEventListener('click', function (e) {
      var btn = e.target.closest('.memory-photo-btn');
      if (!btn) return;
      dom['lightbox-img'].src = btn.getAttribute('data-photo');
      dom['lightbox-caption'].textContent = btn.getAttribute('data-caption') || '';
      dom['lightbox-modal'].classList.remove('hidden');
    });

    dom['btn-restart'].addEventListener('click', function () {
      dom['game-screen'].classList.add('hidden');
      dom['setup-screen'].classList.remove('hidden');
      state.phase = 'setup';
    });

    dom['btn-play-again'].addEventListener('click', function () {
      startNewGame(true);
    });

    dom['btn-back-setup'].addEventListener('click', function () {
      dom['settlement-modal'].classList.add('hidden');
      dom['game-screen'].classList.add('hidden');
      dom['setup-screen'].classList.remove('hidden');
      state.phase = 'setup';
    });
  }

  // ==================== 可略過蝴蝶開場短片控制（重玩不重播） ====================
  function finishIntro() {
    if (state.introDone) return;
    state.introDone = true;
    var vid = dom['intro-video'];
    if (vid) {
      try { vid.pause(); } catch (e) {}
    }
    if (dom['intro-screen']) {
      dom['intro-screen'].classList.add('fade-out');
      setTimeout(function () {
        dom['intro-screen'].classList.add('hidden');
      }, 280);
    }
    dom['setup-screen'].classList.remove('hidden');
  }

  function showIntroFallback(message, hideManualPlay) {
    if (state.introDone) return;
    if (dom['intro-fallback-msg']) dom['intro-fallback-msg'].textContent = message;
    if (dom['btn-intro-manual-play']) {
      dom['btn-intro-manual-play'].classList.toggle('hidden', !!hideManualPlay);
    }
    if (dom['intro-fallback-box']) dom['intro-fallback-box'].classList.remove('hidden');
  }

  function initIntroVideo() {
    var vid = dom['intro-video'];
    if (!vid || !dom['intro-screen']) {
      finishIntro();
      return;
    }

    dom['btn-intro-skip'].addEventListener('click', finishIntro);
    dom['btn-intro-enter'].addEventListener('click', finishIntro);

    dom['btn-intro-sound'].addEventListener('click', function () {
      vid.muted = !vid.muted;
      dom['btn-intro-sound'].textContent = vid.muted ? '🔇 開啟聲音' : '🔊 靜音';
    });

    dom['btn-intro-manual-play'].addEventListener('click', function () {
      dom['intro-fallback-box'].classList.add('hidden');
      vid.muted = false;
      dom['btn-intro-sound'].textContent = '🔊 靜音';
      var p = vid.play();
      if (p && typeof p.catch === 'function') {
        p.catch(function () {
          vid.muted = true;
          dom['btn-intro-sound'].textContent = '🔇 開啟聲音';
          vid.play().catch(function () {
            showIntroFallback('無法播放開場短片，請直接進入遊戲！', true);
          });
        });
      }
    });

    vid.addEventListener('ended', finishIntro);
    vid.addEventListener('error', function () {
      showIntroFallback('開場短片載入失敗，請直接進入《南和探險趣》！', true);
    });

    // 嘗試靜音自動播放；若瀏覽器阻擋或影片缺失，立即顯示進入遊戲按鈕
    vid.muted = true;
    var playPromise = vid.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(function () {
        showIntroFallback('瀏覽器暫停了自動播放，可點此播放短片或直接進入遊戲！', false);
      });
    }
  }

  // ==================== 啟動 ====================
  function init() {
    cacheDom();
    preloadDiceImages();
    setDiceFaceImage(6);
    initSetupDefaults();
    renderSetupConfigs();
    bindEvents();
    bindBoardPanZoom();
    initIntroVideo();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
