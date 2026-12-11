/**
 * js/journal.js
 * 閱讀手帳（含正式手帳封面＋10 頁已完成作品＋每頁明顯紅色蓋章圖案）＋ 實體閱讀資料卡列印頁
 */
(function (global) {
  'use strict';

  var Agency = (global.NanheAgency = global.NanheAgency || {});

  function esc(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatPlayer(text, state) {
    var name = state.studentAlias && state.studentAlias.trim() ? state.studentAlias.trim() : '小旅人';
    return String(text || '').replace(/\{player\}/g, name);
  }

  function renderPending(station) {
    return (
      '<p class="journal-pending-copy">尚未完成《' +
      esc(station.name) +
      '：' +
      esc(station.questTitle) +
      '》。完成現場調查與委託後，這頁就會印上你的作品與紅色認證印章！</p>' +
      '<button type="button" class="btn btn-secondary btn-sm no-print" data-open-station="' +
      station.id +
      '">前往 ' +
      esc(station.name) +
      '</button>'
    );
  }

  function renderPageContent(st, state) {
    if (!state.completed[st.id]) return renderPending(st);
    var q = Agency.QUESTS[st.id];
    var d = state.drafts[st.id];

    if (st.id === 'library') {
      var ev1 = d.selectedEvidence
        .map(function (id) {
          var o = q.step1Evidence.options.find(function (x) { return x.id === id; });
          return o ? '<li>' + esc(o.text) + '</li>' : '';
        })
        .join('');
      var cm1 = {};
      q.step2Order.cards.forEach(function (c) { cm1[c.id] = c.text; });
      var seq1 = d.order.map(function (id) { return '<li>' + esc(cm1[id] || '') + '</li>'; }).join('');
      return (
        '<div class="journal-field-grid">' +
        '<div class="journal-box"><h4>伏筆證句</h4><ul>' + ev1 + '</ul></div>' +
        '<div class="journal-box"><h4>故事順序</h4><ol>' + seq1 + '</ol></div>' +
        '</div>' +
        '<div class="journal-box" style="margin-top:12px;"><h4>我的結局推論理由</h4><p><strong>推測方向：</strong>' +
        esc(d.predictionChoice) +
        '</p><p style="margin-top:6px;">' +
        esc(d.reasonText) +
        '</p></div>'
      );
    }

    if (st.id === 'stage') {
      var tips = d.selectedEvidence
        .map(function (id) {
          var o = q.step1Evidence.options.find(function (x) { return x.id === id; });
          return o ? '<li>' + esc(o.text) + '</li>' : '';
        })
        .join('');
      var cm2 = {};
      q.step2Order.cards.forEach(function (c) { cm2[c.id] = c.text; });
      var seq2 = d.order.map(function (id) { return '<li>' + esc(cm2[id] || '') + '</li>'; }).join('');
      return (
        '<div class="journal-box" style="margin-bottom:12px;"><h4>我的舞臺朗讀開場白</h4><p class="journal-quote">「' +
        esc(d.openText) +
        '」</p></div>' +
        '<div class="journal-field-grid"><div class="journal-box"><h4>朗讀秘訣</h4><ul>' +
        tips +
        '</ul></div><div class="journal-box"><h4>登臺順序</h4><ol>' +
        seq2 +
        '</ol></div></div>'
      );
    }

    if (st.id === 'butterfly') {
      var cm3 = {};
      q.step2Mindmap.cards.forEach(function (c) { cm3[c.id] = c.label; });
      var brHtml = q.step2Mindmap.branches
        .map(function (br) {
          var items = (d.placements[br.id] || []).map(function (cid) { return '<li>' + esc(cm3[cid] || '') + '</li>'; }).join('');
          return '<div class="journal-box"><h4>' + esc(br.title) + '</h4><ul>' + items + '</ul></div>';
        })
        .join('');
      return (
        '<div class="journal-box" style="margin-bottom:12px;"><h4>解說小卡：' +
        esc(d.cardTitle) +
        '</h4><p>' +
        esc(d.cardNote) +
        '</p></div><div class="journal-field-grid">' +
        brHtml +
        '</div>'
      );
    }

    if (st.id === 'pond') {
      var cm4 = {};
      q.step1Order.cards.forEach(function (c) { cm4[c.id] = c.text; });
      var seq4 = d.order.map(function (id) { return '<li>' + esc(cm4[id] || '') + '</li>'; }).join('');
      var ev4 = d.selectedEvidence
        .map(function (id) {
          var o = q.step2Evidence.options.find(function (x) { return x.id === id; });
          return o ? '<li>' + esc(o.text) + '</li>' : '';
        })
        .join('');
      return (
        '<div class="journal-box" style="margin-bottom:12px;"><h4>我的水生池觀察小記</h4><p class="journal-quote">「' +
        esc(d.openText) +
        '」</p></div>' +
        '<div class="journal-field-grid"><div class="journal-box"><h4>蝴蝶完全變態順序</h4><ol>' +
        seq4 +
        '</ol></div><div class="journal-box"><h4>生態守護做法</h4><ul>' +
        ev4 +
        '</ul></div></div>'
      );
    }

    if (st.id === 'farm') {
      var ing = d.selectedIngredients
        .map(function (id) {
          var o = q.step1Ingredients.options.find(function (x) { return x.id === id; });
          return o ? '<li>' + esc(o.name) + '（' + esc(o.tag) + '）</li>' : '';
        })
        .join('');
      var sm = {};
      q.step2Steps.cards.forEach(function (c) { sm[c.id] = c.text; });
      var stp = d.order.map(function (id) { return '<li>' + esc(sm[id] || '') + '</li>'; }).join('');
      return (
        '<div class="journal-box" style="margin-bottom:12px;"><h4>無火食譜卡：' +
        esc(d.dishName) +
        '</h4><p>' +
        esc(d.dishNote) +
        '</p></div><div class="journal-field-grid"><div class="journal-box"><h4>熟成精選食材</h4><ul>' +
        ing +
        '</ul></div><div class="journal-box"><h4>無火操作步驟</h4><ol>' +
        stp +
        '</ol></div></div>'
      );
    }

    if (st.id === 'kitchen') {
      var menu = d.selectedEvidence
        .map(function (id) {
          var o = q.step1Evidence.options.find(function (x) { return x.id === id; });
          return o ? '<li>' + esc(o.text) + '</li>' : '';
        })
        .join('');
      var ch = q.step2Choice.options.find(function (o) { return o.id === d.choice; });
      return (
        '<div class="journal-box" style="margin-bottom:12px;"><h4>我的惜食感謝小語</h4><p class="journal-quote">「' +
        esc(d.openText) +
        '」</p></div>' +
        '<div class="journal-field-grid"><div class="journal-box"><h4>均衡活力餐盤</h4><ul>' +
        menu +
        '</ul></div><div class="journal-box"><h4>惜食好做法</h4><p>' +
        esc(ch ? ch.text : '') +
        '</p></div></div>'
      );
    }

    if (st.id === 'hall') {
      var rows = q.step2Puzzle.fields
        .map(function (f) {
          var val = d.fields[f.id];
          var opt = f.options.find(function (o) { return o.value === val; });
          return '<div class="journal-box"><h4>' + esc(f.label) + '</h4><p>' + esc(opt ? opt.text : '') + '</p></div>';
        })
        .join('');
      return '<div class="journal-field-grid">' + rows + '</div>';
    }

    if (st.id === 'computer') {
      var ch8 = q.step1Choice.options.find(function (o) { return o.id === d.choice; });
      var ev8 = d.selectedEvidence
        .map(function (id) {
          var o = q.step2Evidence.options.find(function (x) { return x.id === id; });
          return o ? '<li>' + esc(o.text) + '</li>' : '';
        })
        .join('');
      return (
        '<div class="journal-box" style="margin-bottom:12px;"><h4>我的數位查證口號</h4><p class="journal-quote">「' +
        esc(d.openText) +
        '」</p></div>' +
        '<div class="journal-field-grid"><div class="journal-box"><h4>核對結果</h4><p>' +
        esc(ch8 ? ch8.text : '') +
        '</p></div><div class="journal-box"><h4>查證步驟</h4><ul>' +
        ev8 +
        '</ul></div></div>'
      );
    }

    if (st.id === 'hakka') {
      var ev9 = d.selectedEvidence
        .map(function (id) {
          var o = q.step1Evidence.options.find(function (x) { return x.id === id; });
          return o ? '<li><strong>[' + esc(o.source) + ']</strong> ' + esc(o.text) + '</li>' : '';
        })
        .join('');
      return (
        '<div class="journal-box" style="margin-bottom:12px;"><h4>我的東安古橋導覽語（重點：' +
        esc(d.focusChoice) +
        '）</h4><p class="journal-quote">「' +
        esc(d.guideLine) +
        '」</p></div><div class="journal-box"><h4>跨媒介支持證據</h4><ul>' +
        ev9 +
        '</ul></div>'
      );
    }

    if (st.id === 'oldstreet') {
      var ev10 = d.selectedEvidence
        .map(function (id) {
          var o = q.step1Evidence.options.find(function (x) { return x.id === id; });
          return o ? '<li><strong>[' + esc(o.source) + ']</strong> ' + esc(o.text) + '</li>' : '';
        })
        .join('');
      return (
        '<div class="journal-box" style="margin-bottom:12px;"><h4>我的關西老街明信片</h4><p class="journal-quote">「' +
        esc(d.openText) +
        '」</p></div><div class="journal-box"><h4>支持證據</h4><ul>' +
        ev10 +
        '</ul></div>'
      );
    }

    return '';
  }

  Agency.JournalView = {
    render: function (state) {
      var doneCount = Agency.Storage.countCompleted(state);
      var totalCount = Agency.STATIONS.length;
      var playerName = state.studentAlias && state.studentAlias.trim() ? state.studentAlias.trim() : '南和閱讀旅人';

      // 手帳封面上的五角色頭像列
      var guideBadges = Agency.GUIDE_LIST.map(function (g) {
        return (
          '<div class="cover-guide-badge" style="border-color:' +
          g.color +
          ';background:' +
          g.softBg +
          ';">' +
          '<span class="guide-avatar-frame guide-avatar-xs" style="border-color:' +
          g.color +
          ';">' +
          Agency.Artwork.renderGuidePortrait(g) +
          '</span>' +
          '<span>' +
          esc(g.shortName) +
          '</span>' +
          '</div>'
        );
      }).join('');

      // 正式閱讀手帳封面頁
      var journalCoverHtml =
        '<article class="journal-cover-book">' +
        '<div class="journal-cover-spine" aria-hidden="true"></div>' +
        '<div class="journal-cover-inner">' +
        '<div class="journal-cover-kicker">南和閱讀旅行社・故事展珍藏本</div>' +
        '<h1 class="journal-cover-title">校園故事閱讀手帳</h1>' +
        '<div class="journal-cover-art">' +
        Agency.Artwork.renderImageWithFallback('cover', '南和閱讀旅行社手帳封面插畫') +
        '</div>' +
        '<div class="journal-cover-meta">' +
        '<div class="journal-owner-plaque">' +
        '<span class="owner-label">旅人姓名</span>' +
        '<strong class="owner-name">' +
        esc(playerName) +
        '</strong>' +
        '</div>' +
        '<div class="journal-owner-plaque">' +
        '<span class="owner-label">印章收集</span>' +
        '<strong class="owner-name">' +
        doneCount +
        ' / ' +
        totalCount +
        ' 枚</strong>' +
        '</div>' +
        '</div>' +
        '<div class="cover-guides-row">' +
        guideBadges +
        '</div>' +
        (doneCount === totalCount
          ? '<div class="journal-collective-banner">' +
            '<p style="margin:0 0 6px;font-weight:700;color:var(--fern-dark);">' +
            esc(formatPlayer(Agency.AGENCY_VOICE.allDoneGreeting, state)) +
            '</p>' +
            '<div class="collective-signoff">' +
            esc(Agency.AGENCY_VOICE.collectiveSignoff) +
            '</div>' +
            '</div>'
          : '<p class="journal-cover-sub">由桐桐活力大使、蝶蝶生態探長、草草料理長、啾博士與阿柿領航員聯合見證</p>') +
        '</div>' +
        '</article>';

      var pagesHtml = Agency.STATIONS.map(function (st) {
        var isDone = Boolean(state.completed[st.id]);
        var guide = Agency.getGuideForStation(st.id);
        return (
          '<article class="journal-page" style="border-top:6px solid ' +
          guide.color +
          ';">' +
          '<div class="journal-page-head">' +
          '<div>' +
          '<span class="station-tag' +
          (st.isCampusBuilding ? '' : ' is-node') +
          '">NO.' +
          st.numeral +
          '・' +
          esc(st.name) +
          '・' +
          esc(guide.name) +
          '</span>' +
          '<h3 style="margin:6px 0 0;font-family:var(--font-serif);font-size:1.3rem;">' +
          esc(st.journalPageTitle) +
          '</h3>' +
          '</div>' +
          (isDone
            ? '<div class="journal-page-seal-wrap">' + Agency.Artwork.renderRedSealStamp(guide, st.numeral, 88) + '</div>'
            : '<span class="journal-stamp is-pending">尚未蓋章</span>') +
          '</div>' +
          renderPageContent(st, state) +
          (isDone
            ? '<div class="journal-page-signoff" style="color:' +
              guide.color +
              ';">' +
              esc(formatPlayer(st.completeLine, state)) +
              '</div>'
            : '') +
          '</article>'
        );
      }).join('');

      return (
        '<section aria-label="閱讀手帳">' +
        '<div class="journal-toolbar no-print">' +
        '<div>' +
        '<h2 class="section-title">' +
        esc(playerName) +
        ' 的閱讀手帳（' +
        doneCount +
        ' / ' +
        totalCount +
        ' 頁）</h2>' +
        '</div>' +
        '<div style="display:flex;flex-wrap:wrap;gap:10px;">' +
        '<button type="button" class="btn btn-primary" id="btnPrintJournal">列印閱讀手帳</button>' +
        '<button type="button" class="btn btn-secondary" id="btnReturnMapFromJournal">回校園地圖</button>' +
        '<button type="button" class="btn btn-danger" id="btnOpenResetModal">清除進度</button>' +
        '</div>' +
        '</div>' +
        journalCoverHtml +
        '<div class="journal-pages">' +
        pagesHtml +
        '</div>' +
        '</section>'
      );
    },

    renderPrintableCards: function () {
      var blocks = Agency.STATIONS.map(function (st) {
        var q = Agency.QUESTS[st.id];
        var cards = q.objects
          .map(function (obj) {
            var tableHtml = '';
            if (obj.table) {
              tableHtml =
                '<table class="data-table"><thead><tr>' +
                obj.table.headers.map(function (h) { return '<th>' + esc(h) + '</th>'; }).join('') +
                '</tr></thead><tbody>' +
                obj.table.rows
                  .map(function (r) {
                    return '<tr>' + r.map(function (c) { return '<td>' + esc(c) + '</td>'; }).join('') + '</tr>';
                  })
                  .join('') +
                '</tbody></table>';
            }
            return (
              '<article class="printable-card">' +
              '<span class="doc-medium-pill' +
              (obj.medium === 'digital' ? ' is-digital' : '') +
              '">' +
              esc(st.numeral + '. ' + st.name + '｜' + obj.mediumLabel) +
              '</span>' +
              '<h3 style="margin:8px 0 6px;font-family:var(--font-serif);">' +
              esc(obj.title) +
              '</h3>' +
              (obj.versionBadge ? '<p style="margin:0 0 8px;font-weight:700;color:var(--fern-dark);">' + esc(obj.versionBadge) + '</p>' : '') +
              tableHtml +
              obj.paragraphs.map(function (p) { return '<p style="margin:0 0 8px;">' + esc(p) + '</p>'; }).join('') +
              '<div class="doc-signature">' +
              esc(obj.signature) +
              '</div>' +
              '</article>'
            );
          })
          .join('');
        return '<section style="margin-bottom:24px;"><h3 class="section-title" style="margin-bottom:12px;">' + esc(q.title) + '</h3><div class="printable-cards-grid">' + cards + '</div></section>';
      }).join('');

      return (
        '<section aria-label="實體閱讀資料卡列印模式">' +
        '<div class="journal-toolbar no-print">' +
        '<h2 class="section-title">課堂實體閱讀資料卡（十站完整版）</h2>' +
        '<div style="display:flex;gap:10px;flex-wrap:wrap;">' +
        '<button type="button" class="btn btn-primary" id="btnPrintCards">列印全部實體資料卡</button>' +
        '<button type="button" class="btn btn-secondary" id="btnReturnMapFromCards">回校園地圖</button>' +
        '</div>' +
        '</div>' +
        blocks +
        '</section>'
      );
    }
  };
})(window);
