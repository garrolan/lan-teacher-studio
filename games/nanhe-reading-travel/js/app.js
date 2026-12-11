/**
 * js/app.js
 * 《南和閱讀旅行社：校園故事委託所》主程式控制器（AVG 冒險調查流程）
 */
(function (global) {
  'use strict';

  var Agency = (global.NanheAgency = global.NanheAgency || {});

  var appState = Agency.Storage.load();
  var route = { view: 'cover', stationId: null };
  var questUiState = {};
  var toastTimer = null;

  function esc(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getQuestUi(stationId) {
    if (!questUiState[stationId]) {
      questUiState[stationId] = {
        phase: appState.completed[stationId] ? 'complete' : 'intro',
        dialogueIndex: 0,
        stepIndex: 0,
        hintIndex: -1,
        feedback: null,
        pickedCardId: null,
        pickedSwapId: null
      };
    }
    return questUiState[stationId];
  }

  function showToast(msg) {
    var el = document.getElementById('toastBanner');
    if (!el) return;
    el.textContent = msg;
    el.classList.remove('hidden');
    if (toastTimer) global.clearTimeout(toastTimer);
    toastTimer = global.setTimeout(function () {
      el.classList.add('hidden');
    }, 2800);
  }

  function updateHeader() {
    var count = Agency.Storage.countCompleted(appState);
    var total = Agency.STATIONS.length;
    var badge = document.getElementById('headerProgressCount');
    if (badge) badge.textContent = count + '/' + total;

    var btnMap = document.getElementById('btnNavMap');
    var btnJournal = document.getElementById('btnNavJournal');
    var btnCards = document.getElementById('btnNavCards');
    if (btnMap) btnMap.classList.toggle('is-active', route.view === 'map' || route.view === 'station');
    if (btnJournal) btnJournal.classList.toggle('is-active', route.view === 'journal');
    if (btnCards) btnCards.classList.toggle('is-active', route.view === 'cards');
  }

  function renderCover() {
    var doneCount = Agency.Storage.countCompleted(appState);
    var guideStrip = Agency.GUIDE_LIST.map(function (g) {
      return (
        '<div class="cover-host-item" style="--guide-color:' +
        g.color +
        ';--guide-soft:' +
        g.softBg +
        ';">' +
        '<span class="guide-avatar-frame guide-avatar-md" style="border-color:' +
        g.color +
        ';">' +
        Agency.Artwork.renderGuidePortrait(g) +
        '</span>' +
        '<span class="cover-host-name">' +
        esc(g.name) +
        '</span>' +
        '</div>'
      );
    }).join('');

    return (
      '<section class="cover-hero" aria-label="南和閱讀旅行社入口">' +
      '<div class="cover-art-frame">' +
      Agency.Artwork.renderImageWithFallback('cover', '南和閱讀旅行社入口插畫') +
      '<div class="cover-plaque">' +
      '<h1>' +
      esc(Agency.META.title) +
      '</h1>' +
      '<p>' +
      esc(Agency.META.subtitle) +
      '</p>' +
      '</div>' +
      '</div>' +
      '<div class="cover-body">' +
      '<div class="cover-hosts-strip" aria-label="五位領航夥伴">' +
      guideStrip +
      '</div>' +
      '<form id="entryNameForm" class="entry-name-box">' +
      '<label for="entryPlayerName" class="entry-name-label">請先在閱讀手帳封面上寫下你的名字：</label>' +
      '<div class="entry-name-row">' +
      '<input id="entryPlayerName" type="text" class="open-input entry-name-input" value="' +
      esc(appState.studentAlias) +
      '" placeholder="例如：小南、三年甲班旅人" maxlength="20" required />' +
      '<button type="submit" class="btn btn-primary entry-start-btn">' +
      (doneCount > 0 ? '繼續旅程・進入校園地圖 →' : '寫好名字・進入校園地圖 →') +
      '</button>' +
      '</div>' +
      '</form>' +
      '</div>' +
      '</section>'
    );
  }

  function render() {
    var main = document.getElementById('appMain');
    if (!main) return;
    updateHeader();

    if (route.view === 'cover') {
      main.innerHTML = renderCover();
    } else if (route.view === 'map') {
      main.innerHTML = Agency.MapView.render(appState);
    } else if (route.view === 'station') {
      var st = Agency.STATIONS.find(function (s) { return s.id === route.stationId; });
      if (!st) {
        route = { view: 'map', stationId: null };
        main.innerHTML = Agency.MapView.render(appState);
      } else {
        main.innerHTML = Agency.QuestView.render(st, appState, getQuestUi(st.id));
      }
    } else if (route.view === 'journal') {
      main.innerHTML = Agency.JournalView.render(appState);
    } else if (route.view === 'cards') {
      main.innerHTML = Agency.JournalView.renderPrintableCards();
    }

    bindViewEvents();
  }

  function openDocumentModal(questId, docId) {
    var q = Agency.QUESTS[questId];
    if (!q) return;
    var doc = q.objects.find(function (o) { return o.id === docId; });
    if (!doc) return;

    appState.readDocs[doc.id] = true;
    Agency.Storage.save(appState);

    var modal = document.getElementById('docModal');
    var med = document.getElementById('docModalMedium');
    var title = document.getElementById('docModalTitle');
    var body = document.getElementById('docModalBody');

    med.textContent = doc.mediumLabel;
    med.className = 'doc-medium-pill' + (doc.medium === 'digital' ? ' is-digital' : '');
    title.textContent = doc.title;

    var tableHtml = '';
    if (doc.table) {
      tableHtml =
        '<table class="data-table"><thead><tr>' +
        doc.table.headers.map(function (h) { return '<th>' + h + '</th>'; }).join('') +
        '</tr></thead><tbody>' +
        doc.table.rows
          .map(function (r) {
            return '<tr>' + r.map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>';
          })
          .join('') +
        '</tbody></table>';
    }

    var paras = doc.paragraphs.map(function (p) { return '<p>' + p + '</p>'; }).join('');

    if (doc.medium === 'digital') {
      body.innerHTML =
        '<div class="digital-doc">' +
        '<div class="digital-topbar"><span>模擬數位介面</span><span>' +
        (doc.versionBadge || '離線教學版') +
        '</span></div>' +
        tableHtml +
        paras +
        '<div class="doc-signature">' +
        doc.signature +
        '</div>' +
        '</div>';
    } else {
      body.innerHTML =
        '<div class="paper-doc">' +
        tableHtml +
        paras +
        '<div class="doc-signature">' +
        doc.signature +
        '</div>' +
        '</div>';
    }

    modal.classList.remove('hidden');
    if (route.view === 'station') render();
  }

  function closeDocModal() {
    var modal = document.getElementById('docModal');
    if (modal) modal.classList.add('hidden');
  }

  function placeMindmapCard(cardId, branchId) {
    var placements = appState.drafts.butterfly.placements;
    Object.keys(placements).forEach(function (bk) {
      placements[bk] = placements[bk].filter(function (id) { return id !== cardId; });
    });
    placements[branchId].push(cardId);
    getQuestUi('butterfly').pickedCardId = null;
    Agency.Storage.save(appState);
    render();
  }

  function enterStation(stationId) {
    questUiState[stationId] = {
      phase: appState.completed[stationId] ? 'complete' : 'intro',
      dialogueIndex: 0,
      stepIndex: 0,
      hintIndex: -1,
      feedback: null,
      pickedCardId: null,
      pickedSwapId: null
    };
    route = { view: 'station', stationId: stationId };
    render();
    global.scrollTo(0, 0);
  }

  function bindViewEvents() {
    var main = document.getElementById('appMain');
    if (!main) return;

    // 入口填寫名字表單 → 進入校園地圖
    var entryForm = document.getElementById('entryNameForm');
    if (entryForm) {
      entryForm.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var input = document.getElementById('entryPlayerName');
        var name = input ? input.value.trim() : '';
        if (!name) {
          showToast('請先寫下你的名字，才能領取閱讀手帳喔！');
          if (input) input.focus();
          return;
        }
        appState.studentAlias = name;
        Agency.Storage.save(appState);
        route = { view: 'map', stationId: null };
        render();
        global.scrollTo(0, 0);
      });
    }

    // 點擊地圖地標或快速清單進入該場景
    main.querySelectorAll('[data-open-station]').forEach(function (el) {
      el.addEventListener('click', function () {
        enterStation(el.getAttribute('data-open-station'));
      });
    });

    // 返回校園地圖
    ['btnBackToMap', 'btnBackToMapFromComplete', 'btnReturnMapFromJournal', 'btnReturnMapFromCards'].forEach(function (id) {
      var b = document.getElementById(id);
      if (b) {
        b.addEventListener('click', function () {
          route = { view: 'map', stationId: null };
          render();
          global.scrollTo(0, 0);
        });
      }
    });

    var openJournalAfter = document.getElementById('btnOpenJournalAfterDone');
    if (openJournalAfter) {
      openJournalAfter.addEventListener('click', function () {
        route = { view: 'journal', stationId: null };
        render();
        global.scrollTo(0, 0);
      });
    }

    // 開啟現場線索文件
    main.querySelectorAll('[data-open-doc]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var parts = btn.getAttribute('data-open-doc').split(':');
        openDocumentModal(parts[0], parts[1]);
      });
    });

    // AVG 階段切換：開場對話下一步
    main.querySelectorAll('[data-avg-next-dialogue]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var sid = btn.getAttribute('data-avg-next-dialogue');
        var st = Agency.STATIONS.find(function (s) { return s.id === sid; });
        var ui = getQuestUi(sid);
        if (ui.dialogueIndex < st.dialogues.length - 1) {
          ui.dialogueIndex += 1;
        } else {
          ui.phase = 'investigate';
        }
        render();
      });
    });

    // 重聽開場對話
    main.querySelectorAll('[data-avg-replay-intro]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var sid = btn.getAttribute('data-avg-replay-intro');
        var ui = getQuestUi(sid);
        ui.phase = 'intro';
        ui.dialogueIndex = 0;
        render();
      });
    });

    // 進入逐題任務第 1 關
    main.querySelectorAll('[data-avg-start-steps]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var sid = btn.getAttribute('data-avg-start-steps');
        var ui = getQuestUi(sid);
        ui.phase = 'step';
        ui.stepIndex = 0;
        ui.feedback = null;
        render();
      });
    });

    // 返回現場調查模式
    main.querySelectorAll('[data-avg-back-investigate]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var sid = btn.getAttribute('data-avg-back-investigate');
        var ui = getQuestUi(sid);
        ui.phase = 'investigate';
        ui.feedback = null;
        render();
      });
    });

    // 上一關
    main.querySelectorAll('[data-avg-prev-step]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var sid = btn.getAttribute('data-avg-prev-step');
        var ui = getQuestUi(sid);
        ui.stepIndex = Math.max(0, ui.stepIndex - 1);
        ui.feedback = null;
        render();
      });
    });

    // 核對當前單一題目並前進下一關或蓋紅印章
    main.querySelectorAll('[data-avg-check-step]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var sid = btn.getAttribute('data-avg-check-step');
        var ui = getQuestUi(sid);
        var res = Agency.QuestView.validateStep(sid, ui.stepIndex, appState);
        if (!res.ok) {
          ui.feedback = res;
          render();
          return;
        }
        var totalSteps = Agency.QuestView.getStepCount(sid);
        if (ui.stepIndex < totalSteps - 1) {
          ui.stepIndex += 1;
          ui.feedback = null;
          ui.hintIndex = -1;
          showToast('過關！進入第 ' + (ui.stepIndex + 1) + ' 關');
          render();
        } else {
          var hostGuide = Agency.getGuideForStation(sid);
          appState.completed[sid] = true;
          Agency.Storage.save(appState);
          ui.phase = 'complete';
          ui.feedback = null;
          showToast('已由' + hostGuide.name + '蓋上紅色認證章！');
          render();
        }
      });
    });

    // 重新作答／修改內容
    main.querySelectorAll('[data-avg-restart-steps]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var sid = btn.getAttribute('data-avg-restart-steps');
        var ui = getQuestUi(sid);
        ui.phase = 'step';
        ui.stepIndex = 0;
        ui.feedback = null;
        render();
      });
    });

    // 提示按鈕
    main.querySelectorAll('[data-next-hint]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var qid = btn.getAttribute('data-next-hint');
        var ui = getQuestUi(qid);
        var max = Agency.QUESTS[qid].hints.length - 1;
        ui.hintIndex = Math.min(ui.hintIndex + 1, max);
        render();
      });
    });

    // 複選題
    main.querySelectorAll('[data-toggle-multi]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var p = btn.getAttribute('data-toggle-multi').split(':');
        var arr = appState.drafts[p[0]][p[1]];
        var idx = arr.indexOf(p[2]);
        if (idx === -1) arr.push(p[2]);
        else arr.splice(idx, 1);
        Agency.Storage.save(appState);
        render();
      });
    });

    // 單選題
    main.querySelectorAll('[data-set-field]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var p = btn.getAttribute('data-set-field').split(':');
        appState.drafts[p[0]][p[1]] = btn.getAttribute('data-value');
        Agency.Storage.save(appState);
        render();
      });
    });

    // 文字輸入
    main.querySelectorAll('[data-input-field]').forEach(function (input) {
      input.addEventListener('input', function () {
        var p = input.getAttribute('data-input-field').split(':');
        appState.drafts[p[0]][p[1]] = input.value;
        Agency.Storage.save(appState);
      });
    });

    // 公告拼圖下拉選單
    main.querySelectorAll('[data-hall-field]').forEach(function (sel) {
      sel.addEventListener('change', function () {
        appState.drafts.hall.fields[sel.getAttribute('data-hall-field')] = sel.value;
        Agency.Storage.save(appState);
      });
    });

    // 排序控制
    main.querySelectorAll('[data-order-move]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var p = btn.getAttribute('data-order-move').split(':');
        var qid = p[0], listKey = p[1], idx = parseInt(p[2], 10), delta = parseInt(p[3], 10);
        var arr = appState.drafts[qid][listKey];
        var target = idx + delta;
        if (target < 0 || target >= arr.length) return;
        var tmp = arr[idx]; arr[idx] = arr[target]; arr[target] = tmp;
        getQuestUi(qid).pickedSwapId = null;
        Agency.Storage.save(appState);
        render();
      });
    });

    main.querySelectorAll('[data-order-swap]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var p = btn.getAttribute('data-order-swap').split(':');
        var qid = p[0], listKey = p[1], id = p[2];
        var ui = getQuestUi(qid);
        if (!ui.pickedSwapId) { ui.pickedSwapId = id; render(); return; }
        if (ui.pickedSwapId === id) { ui.pickedSwapId = null; render(); return; }
        var arr = appState.drafts[qid][listKey];
        var i1 = arr.indexOf(ui.pickedSwapId), i2 = arr.indexOf(id);
        if (i1 !== -1 && i2 !== -1) { var tmp = arr[i1]; arr[i1] = arr[i2]; arr[i2] = tmp; }
        ui.pickedSwapId = null;
        Agency.Storage.save(appState);
        render();
      });
    });

    // 蝴蝶館心智圖拖曳＋點選
    main.querySelectorAll('[data-mm-pick]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var cid = btn.getAttribute('data-mm-pick');
        var ui = getQuestUi('butterfly');
        ui.pickedCardId = ui.pickedCardId === cid ? null : cid;
        render();
      });
      btn.addEventListener('dragstart', function (ev) {
        ev.dataTransfer.setData('text/plain', btn.getAttribute('data-mm-pick'));
      });
    });

    main.querySelectorAll('[data-mm-drop]').forEach(function (zone) {
      var bid = zone.getAttribute('data-mm-drop');
      zone.addEventListener('dragover', function (ev) { ev.preventDefault(); });
      zone.addEventListener('drop', function (ev) {
        ev.preventDefault();
        var cid = ev.dataTransfer.getData('text/plain');
        if (cid) placeMindmapCard(cid, bid);
      });
      zone.addEventListener('click', function (ev) {
        if (ev.target.closest('button')) return;
        var picked = getQuestUi('butterfly').pickedCardId;
        if (picked) placeMindmapCard(picked, bid);
      });
    });

    main.querySelectorAll('[data-mm-place-btn]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var picked = getQuestUi('butterfly').pickedCardId;
        if (picked) placeMindmapCard(picked, btn.getAttribute('data-mm-place-btn'));
      });
    });

    main.querySelectorAll('[data-mm-remove]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var p = btn.getAttribute('data-mm-remove').split(':');
        appState.drafts.butterfly.placements[p[0]] = appState.drafts.butterfly.placements[p[0]].filter(function (x) { return x !== p[1]; });
        Agency.Storage.save(appState);
        render();
      });
    });

    var printJournal = document.getElementById('btnPrintJournal');
    if (printJournal) printJournal.addEventListener('click', function () { global.print(); });

    var printCards = document.getElementById('btnPrintCards');
    if (printCards) printCards.addEventListener('click', function () { global.print(); });

    var openReset = document.getElementById('btnOpenResetModal');
    if (openReset) {
      openReset.addEventListener('click', function () {
        document.getElementById('resetModal').classList.remove('hidden');
      });
    }
  }

  function initGlobalEvents() {
    document.getElementById('btnGoHome').addEventListener('click', function () {
      route = { view: 'cover', stationId: null };
      render();
      global.scrollTo(0, 0);
    });

    document.getElementById('btnNavMap').addEventListener('click', function () {
      route = { view: 'map', stationId: null };
      render();
      global.scrollTo(0, 0);
    });

    document.getElementById('btnNavJournal').addEventListener('click', function () {
      route = { view: 'journal', stationId: null };
      render();
      global.scrollTo(0, 0);
    });

    document.getElementById('btnNavCards').addEventListener('click', function () {
      route = { view: 'cards', stationId: null };
      render();
      global.scrollTo(0, 0);
    });

    document.getElementById('btnCloseDocModal').addEventListener('click', closeDocModal);
    document.getElementById('btnCloseDocModalBottom').addEventListener('click', closeDocModal);
    document.getElementById('docModal').addEventListener('click', function (ev) {
      if (ev.target.id === 'docModal') closeDocModal();
    });

    function closeResetModal() {
      document.getElementById('resetModal').classList.add('hidden');
    }

    document.getElementById('btnCancelReset').addEventListener('click', closeResetModal);
    document.getElementById('btnCancelResetX').addEventListener('click', closeResetModal);
    document.getElementById('resetModal').addEventListener('click', function (ev) {
      if (ev.target.id === 'resetModal') closeResetModal();
    });

    document.getElementById('btnConfirmReset').addEventListener('click', function () {
      appState = Agency.Storage.reset();
      questUiState = {};
      closeResetModal();
      route = { view: 'cover', stationId: null };
      showToast('已清除全部閱讀手帳進度。');
      render();
    });

    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape') {
        closeDocModal();
        closeResetModal();
      }
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initGlobalEvents();
    render();
  });
})(window);
