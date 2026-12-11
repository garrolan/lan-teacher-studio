/**
 * js/quests.js
 * 文字冒險＋現場調查 AVG 引擎（10 關通用，一次一對話／一次一題，場景作為背景，線索置於頁面上方）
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

  /**
   * 取得每一關的「逐題步驟清單」（一次只顯示 1 步）
   */
  function getStepCount(questId) {
    if (questId === 'hall' || questId === 'hakka' || questId === 'oldstreet') return 2;
    return 3;
  }

  function renderOrderControls(questId, listKey, orderIds, cardMap, pickedId) {
    return (
      '<div class="order-list">' +
      orderIds
        .map(function (id, idx) {
          var card = cardMap[id];
          if (!card) return '';
          var isPicked = pickedId === id;
          return (
            '<div class="order-card' +
            (isPicked ? ' is-picked' : '') +
            '">' +
            '<span class="order-num">' +
            (idx + 1) +
            '</span>' +
            '<div class="order-text">' +
            esc(card.text) +
            '</div>' +
            '<div class="order-controls">' +
            '<button type="button" class="order-move-btn" data-order-move="' +
            questId +
            ':' +
            listKey +
            ':' +
            idx +
            ':-1"' +
            (idx === 0 ? ' disabled' : '') +
            '>上移</button>' +
            '<button type="button" class="order-move-btn" data-order-move="' +
            questId +
            ':' +
            listKey +
            ':' +
            idx +
            ':1"' +
            (idx === orderIds.length - 1 ? ' disabled' : '') +
            '>下移</button>' +
            '<button type="button" class="order-move-btn" data-order-swap="' +
            questId +
            ':' +
            listKey +
            ':' +
            id +
            '">' +
            (isPicked ? '取消' : '交換') +
            '</button>' +
            '</div>' +
            '</div>'
          );
        })
        .join('') +
      '</div>'
    );
  }

  function renderMultiSelect(questId, fieldKey, options, selectedArr, showSource) {
    return (
      '<div class="choice-list">' +
      options
        .map(function (opt) {
          var sel = selectedArr.indexOf(opt.id) !== -1;
          var labelText = opt.name
            ? '<strong>' + esc(opt.name) + '</strong> — <span class="choice-sub">' + esc(opt.tag) + '</span>'
            : showSource && opt.source
            ? '<strong class="choice-src">[' + esc(opt.source) + ']</strong> ' + esc(opt.text || opt.label)
            : esc(opt.text || opt.label);
          return (
            '<button type="button" class="choice-card' +
            (sel ? ' is-selected' : '') +
            '" data-toggle-multi="' +
            questId +
            ':' +
            fieldKey +
            ':' +
            opt.id +
            '">' +
            '<span class="choice-check" aria-hidden="true">' +
            (sel ? '✓' : '') +
            '</span>' +
            '<span>' +
            labelText +
            '</span>' +
            '</button>'
          );
        })
        .join('') +
      '</div>'
    );
  }

  function renderSingleSelect(questId, fieldKey, options, currentVal) {
    return (
      '<div class="choice-list">' +
      options
        .map(function (opt) {
          var val = typeof opt === 'string' ? opt : opt.id;
          var text = typeof opt === 'string' ? opt : opt.text || opt.label;
          var sel = currentVal === val;
          return (
            '<button type="button" class="choice-card' +
            (sel ? ' is-selected' : '') +
            '" data-set-field="' +
            questId +
            ':' +
            fieldKey +
            '" data-value="' +
            esc(val) +
            '">' +
            '<span class="choice-check" aria-hidden="true">' +
            (sel ? '●' : '') +
            '</span>' +
            '<span>' +
            esc(text) +
            '</span>' +
            '</button>'
          );
        })
        .join('') +
      '</div>'
    );
  }

  function renderMindmapStep(quest, draft, uiState) {
    var s2 = quest.step2Mindmap;
    var placedIds = [];
    Object.keys(draft.placements).forEach(function (bk) {
      placedIds = placedIds.concat(draft.placements[bk]);
    });
    var unplaced = s2.cards.filter(function (c) {
      return placedIds.indexOf(c.id) === -1;
    });
    var cardById = {};
    s2.cards.forEach(function (c) {
      cardById[c.id] = c;
    });

    var poolHtml = unplaced.length
      ? unplaced
          .map(function (c) {
            var picked = uiState.pickedCardId === c.id;
            return (
              '<button type="button" class="mm-card' +
              (picked ? ' is-picked' : '') +
              '" draggable="true" data-mm-pick="' +
              c.id +
              '">' +
              esc(c.label) +
              (picked ? '（請點下方枝條放入）' : '') +
              '</button>'
            );
          })
          .join('')
      : '<span class="mm-done-tip">6 張卡片都已放入枝條！按卡片旁的「移回」可調整。</span>';

    var branchesHtml = s2.branches
      .map(function (br) {
        var items = (draft.placements[br.id] || [])
          .map(function (cid) {
            var c = cardById[cid];
            if (!c) return '';
            return (
              '<div class="mm-placed-item">' +
              '<span>' +
              esc(c.label) +
              '</span>' +
              '<button type="button" class="mm-remove-btn" data-mm-remove="' +
              br.id +
              ':' +
              cid +
              '">移回</button>' +
              '</div>'
            );
          })
          .join('');
        return (
          '<div class="mm-branch' +
          (uiState.pickedCardId ? ' is-drop-ready' : '') +
          '" data-mm-drop="' +
          br.id +
          '">' +
          '<div class="mm-branch-head">' +
          '<div><div class="mm-branch-title">' +
          esc(br.title) +
          '</div><div class="mm-branch-sub">' +
          esc(br.subtitle) +
          '</div></div>' +
          (uiState.pickedCardId
            ? '<button type="button" class="btn btn-apricot btn-sm" data-mm-place-btn="' + br.id + '">放這裡</button>'
            : '') +
          '</div>' +
          items +
          '</div>'
        );
      })
      .join('');

    return (
      '<h3 class="avg-step-prompt">' +
      esc(s2.prompt) +
      '</h3>' +
      '<div class="mindmap-pool">' +
      poolHtml +
      '</div>' +
      '<div class="mindmap-branches">' +
      branchesHtml +
      '</div>'
    );
  }

  /**
   * 單一步驟內容渲染（每次只顯示當前 stepIdx 這一題！）
   */
  function renderSingleStepBody(questId, stepIdx, state, uiState) {
    var q = Agency.QUESTS[questId];
    var d = state.drafts[questId];
    var cardMap = {};

    if (questId === 'library') {
      if (stepIdx === 0) {
        return (
          '<h3 class="avg-step-prompt">' +
          esc(q.step1Evidence.prompt) +
          '（已選 ' +
          d.selectedEvidence.length +
          '/' +
          q.step1Evidence.requiredCount +
          '）</h3>' +
          renderMultiSelect('library', 'selectedEvidence', q.step1Evidence.options, d.selectedEvidence)
        );
      }
      if (stepIdx === 1) {
        q.step2Order.cards.forEach(function (c) { cardMap[c.id] = c; });
        return (
          '<h3 class="avg-step-prompt">' +
          esc(q.step2Order.prompt) +
          '</h3>' +
          renderOrderControls('library', 'order', d.order, cardMap, uiState.pickedSwapId)
        );
      }
      return (
        '<h3 class="avg-step-prompt">' +
        esc(q.step3Prediction.prompt) +
        '</h3>' +
        '<p class="avg-sub-label">' +
        esc(q.step3Prediction.choiceLabel) +
        '</p>' +
        renderSingleSelect('library', 'predictionChoice', q.step3Prediction.choices, d.predictionChoice) +
        '<label for="libReasonText" class="avg-sub-label" style="margin-top:14px;">' +
        esc(q.step3Prediction.textareaLabel) +
        '</label>' +
        '<textarea id="libReasonText" class="open-textarea" data-input-field="library:reasonText" placeholder="' +
        esc(q.step3Prediction.placeholder) +
        '">' +
        esc(d.reasonText) +
        '</textarea>'
      );
    }

    if (questId === 'stage') {
      if (stepIdx === 0) {
        return (
          '<h3 class="avg-step-prompt">' +
          esc(q.step1Evidence.prompt) +
          '（已選 ' +
          d.selectedEvidence.length +
          '/' +
          q.step1Evidence.requiredCount +
          '）</h3>' +
          renderMultiSelect('stage', 'selectedEvidence', q.step1Evidence.options, d.selectedEvidence)
        );
      }
      if (stepIdx === 1) {
        q.step2Order.cards.forEach(function (c) { cardMap[c.id] = c; });
        return (
          '<h3 class="avg-step-prompt">' +
          esc(q.step2Order.prompt) +
          '</h3>' +
          renderOrderControls('stage', 'order', d.order, cardMap, uiState.pickedSwapId)
        );
      }
      return (
        '<h3 class="avg-step-prompt">' +
        esc(q.step3Open.prompt) +
        '</h3>' +
        '<label for="stageOpenText" class="avg-sub-label">' +
        esc(q.step3Open.label) +
        '</label>' +
        '<textarea id="stageOpenText" class="open-textarea" data-input-field="stage:openText" placeholder="' +
        esc(q.step3Open.placeholder) +
        '">' +
        esc(d.openText) +
        '</textarea>'
      );
    }

    if (questId === 'butterfly') {
      if (stepIdx === 0) {
        return (
          '<h3 class="avg-step-prompt">' +
          esc(q.step1Keywords.prompt) +
          '（已選 ' +
          d.selectedKeywords.length +
          '/' +
          q.step1Keywords.requiredCount +
          '）</h3>' +
          renderMultiSelect('butterfly', 'selectedKeywords', q.step1Keywords.terms, d.selectedKeywords)
        );
      }
      if (stepIdx === 1) {
        return renderMindmapStep(q, d, uiState);
      }
      return (
        '<h3 class="avg-step-prompt">' +
        esc(q.step3Card.prompt) +
        '</h3>' +
        '<label for="bfCardTitle" class="avg-sub-label">' +
        esc(q.step3Card.titleLabel) +
        '</label>' +
        '<input id="bfCardTitle" type="text" class="open-input" style="margin-bottom:12px;" data-input-field="butterfly:cardTitle" value="' +
        esc(d.cardTitle) +
        '" placeholder="' +
        esc(q.step3Card.titlePlaceholder) +
        '" />' +
        '<label for="bfCardNote" class="avg-sub-label">' +
        esc(q.step3Card.noteLabel) +
        '</label>' +
        '<textarea id="bfCardNote" class="open-textarea" data-input-field="butterfly:cardNote" placeholder="' +
        esc(q.step3Card.notePlaceholder) +
        '">' +
        esc(d.cardNote) +
        '</textarea>'
      );
    }

    if (questId === 'pond') {
      if (stepIdx === 0) {
        q.step1Order.cards.forEach(function (c) { cardMap[c.id] = c; });
        return (
          '<h3 class="avg-step-prompt">' +
          esc(q.step1Order.prompt) +
          '</h3>' +
          renderOrderControls('pond', 'order', d.order, cardMap, uiState.pickedSwapId)
        );
      }
      if (stepIdx === 1) {
        return (
          '<h3 class="avg-step-prompt">' +
          esc(q.step2Evidence.prompt) +
          '（已選 ' +
          d.selectedEvidence.length +
          '/' +
          q.step2Evidence.requiredCount +
          '）</h3>' +
          renderMultiSelect('pond', 'selectedEvidence', q.step2Evidence.options, d.selectedEvidence)
        );
      }
      return (
        '<h3 class="avg-step-prompt">' +
        esc(q.step3Open.prompt) +
        '</h3>' +
        '<label for="pondOpenText" class="avg-sub-label">' +
        esc(q.step3Open.label) +
        '</label>' +
        '<textarea id="pondOpenText" class="open-textarea" data-input-field="pond:openText" placeholder="' +
        esc(q.step3Open.placeholder) +
        '">' +
        esc(d.openText) +
        '</textarea>'
      );
    }

    if (questId === 'farm') {
      if (stepIdx === 0) {
        return (
          '<h3 class="avg-step-prompt">' +
          esc(q.step1Ingredients.prompt) +
          '（已選 ' +
          d.selectedIngredients.length +
          '/' +
          q.step1Ingredients.requiredCount +
          '）</h3>' +
          renderMultiSelect('farm', 'selectedIngredients', q.step1Ingredients.options, d.selectedIngredients)
        );
      }
      if (stepIdx === 1) {
        q.step2Steps.cards.forEach(function (c) { cardMap[c.id] = c; });
        return (
          '<h3 class="avg-step-prompt">' +
          esc(q.step2Steps.prompt) +
          '</h3>' +
          renderOrderControls('farm', 'order', d.order, cardMap, uiState.pickedSwapId)
        );
      }
      return (
        '<h3 class="avg-step-prompt">' +
        esc(q.step3RecipeCard.prompt) +
        '</h3>' +
        '<label for="farmDishName" class="avg-sub-label">' +
        esc(q.step3RecipeCard.nameLabel) +
        '</label>' +
        '<input id="farmDishName" type="text" class="open-input" style="margin-bottom:12px;" data-input-field="farm:dishName" value="' +
        esc(d.dishName) +
        '" placeholder="' +
        esc(q.step3RecipeCard.namePlaceholder) +
        '" />' +
        '<label for="farmDishNote" class="avg-sub-label">' +
        esc(q.step3RecipeCard.noteLabel) +
        '</label>' +
        '<textarea id="farmDishNote" class="open-textarea" data-input-field="farm:dishNote" placeholder="' +
        esc(q.step3RecipeCard.notePlaceholder) +
        '">' +
        esc(d.dishNote) +
        '</textarea>'
      );
    }

    if (questId === 'kitchen') {
      if (stepIdx === 0) {
        return (
          '<h3 class="avg-step-prompt">' +
          esc(q.step1Evidence.prompt) +
          '（已選 ' +
          d.selectedEvidence.length +
          '/' +
          q.step1Evidence.requiredCount +
          '）</h3>' +
          renderMultiSelect('kitchen', 'selectedEvidence', q.step1Evidence.options, d.selectedEvidence)
        );
      }
      if (stepIdx === 1) {
        return (
          '<h3 class="avg-step-prompt">' +
          esc(q.step2Choice.prompt) +
          '</h3>' +
          renderSingleSelect('kitchen', 'choice', q.step2Choice.options, d.choice)
        );
      }
      return (
        '<h3 class="avg-step-prompt">' +
        esc(q.step3Open.prompt) +
        '</h3>' +
        '<label for="kitchenOpenText" class="avg-sub-label">' +
        esc(q.step3Open.label) +
        '</label>' +
        '<textarea id="kitchenOpenText" class="open-textarea" data-input-field="kitchen:openText" placeholder="' +
        esc(q.step3Open.placeholder) +
        '">' +
        esc(d.openText) +
        '</textarea>'
      );
    }

    if (questId === 'hall') {
      if (stepIdx === 0) {
        return (
          '<h3 class="avg-step-prompt">' +
          esc(q.step1SourceCheck.prompt) +
          '</h3>' +
          renderSingleSelect('hall', 'sourceChoice', q.step1SourceCheck.options, d.sourceChoice)
        );
      }
      var fieldsHtml = q.step2Puzzle.fields
        .map(function (f) {
          var cur = d.fields[f.id] || '';
          var opts =
            '<option value="">— 請先看上方最新公告後選擇 —</option>' +
            f.options
              .map(function (o) {
                return '<option value="' + esc(o.value) + '"' + (cur === o.value ? ' selected' : '') + '>' + esc(o.text) + '</option>';
              })
              .join('');
          return (
            '<div class="puzzle-row"><label for="hallField_' +
            f.id +
            '">' +
            esc(f.label) +
            '</label><select id="hallField_' +
            f.id +
            '" class="puzzle-select" data-hall-field="' +
            f.id +
            '">' +
            opts +
            '</select></div>'
          );
        })
        .join('');
      return '<h3 class="avg-step-prompt">' + esc(q.step2Puzzle.prompt) + '</h3><div class="puzzle-grid">' + fieldsHtml + '</div>';
    }

    if (questId === 'computer') {
      if (stepIdx === 0) {
        return (
          '<h3 class="avg-step-prompt">' +
          esc(q.step1Choice.prompt) +
          '</h3>' +
          renderSingleSelect('computer', 'choice', q.step1Choice.options, d.choice)
        );
      }
      if (stepIdx === 1) {
        return (
          '<h3 class="avg-step-prompt">' +
          esc(q.step2Evidence.prompt) +
          '（已選 ' +
          d.selectedEvidence.length +
          '/' +
          q.step2Evidence.requiredCount +
          '）</h3>' +
          renderMultiSelect('computer', 'selectedEvidence', q.step2Evidence.options, d.selectedEvidence)
        );
      }
      return (
        '<h3 class="avg-step-prompt">' +
        esc(q.step3Open.prompt) +
        '</h3>' +
        '<label for="compOpenText" class="avg-sub-label">' +
        esc(q.step3Open.label) +
        '</label>' +
        '<textarea id="compOpenText" class="open-textarea" data-input-field="computer:openText" placeholder="' +
        esc(q.step3Open.placeholder) +
        '">' +
        esc(d.openText) +
        '</textarea>'
      );
    }

    if (questId === 'hakka') {
      if (stepIdx === 0) {
        return (
          '<h3 class="avg-step-prompt">' +
          esc(q.step1Evidence.prompt) +
          '（已選 ' +
          d.selectedEvidence.length +
          '/' +
          q.step1Evidence.requiredCount +
          '）</h3>' +
          renderMultiSelect('hakka', 'selectedEvidence', q.step1Evidence.options, d.selectedEvidence, true)
        );
      }
      return (
        '<h3 class="avg-step-prompt">' +
        esc(q.step2GuideLine.prompt) +
        '</h3>' +
        '<p class="avg-sub-label">' +
        esc(q.step2GuideLine.focusLabel) +
        '</p>' +
        renderSingleSelect('hakka', 'focusChoice', q.step2GuideLine.focusOptions, d.focusChoice) +
        '<label for="hakkaGuideLine" class="avg-sub-label" style="margin-top:14px;">' +
        esc(q.step2GuideLine.textareaLabel) +
        '</label>' +
        '<textarea id="hakkaGuideLine" class="open-textarea" data-input-field="hakka:guideLine" placeholder="' +
        esc(q.step2GuideLine.placeholder) +
        '">' +
        esc(d.guideLine) +
        '</textarea>'
      );
    }

    if (questId === 'oldstreet') {
      if (stepIdx === 0) {
        return (
          '<h3 class="avg-step-prompt">' +
          esc(q.step1Evidence.prompt) +
          '（已選 ' +
          d.selectedEvidence.length +
          '/' +
          q.step1Evidence.requiredCount +
          '）</h3>' +
          renderMultiSelect('oldstreet', 'selectedEvidence', q.step1Evidence.options, d.selectedEvidence, true)
        );
      }
      return (
        '<h3 class="avg-step-prompt">' +
        esc(q.step2Open.prompt) +
        '</h3>' +
        '<label for="oldstreetOpenText" class="avg-sub-label">' +
        esc(q.step2Open.label) +
        '</label>' +
        '<textarea id="oldstreetOpenText" class="open-textarea" data-input-field="oldstreet:openText" placeholder="' +
        esc(q.step2Open.placeholder) +
        '">' +
        esc(d.openText) +
        '</textarea>'
      );
    }

    return '';
  }

  /**
   * 單一步驟驗證（一關一關過，錯誤時明確指出去讀上方哪一份線索）
   */
  function validateStep(questId, stepIdx, state) {
    var q = Agency.QUESTS[questId];
    var d = state.drafts[questId];

    function checkMulti(selected, def) {
      if (selected.length !== def.requiredCount) {
        return { ok: false, message: '這一關需要剛好選出 ' + def.requiredCount + ' 項喔！可以點頁面上方的線索再次確認。' };
      }
      for (var i = 0; i < selected.length; i++) {
        var opt = (def.options || def.terms).find(function (o) { return o.id === selected[i]; });
        if (opt && !opt.isCorrect) {
          return { ok: false, message: '線索提醒：' + opt.clueRef };
        }
      }
      return { ok: true, message: '答對了！進入下一步。' };
    }

    function checkOrder(orderArr, def) {
      var ok = orderArr.length === def.correctOrder.length && orderArr.every(function (id, i) { return id === def.correctOrder[i]; });
      return ok ? { ok: true, message: '順序完全正確！進入下一步。' } : { ok: false, message: '線索提醒：' + def.wrongClue };
    }

    function checkSingle(val, def) {
      if (!val) return { ok: false, message: '請先點選一個答案喔！可以點頁面上方的線索確認。' };
      var opt = def.options.find(function (o) { return o.id === val; });
      if (!opt || !opt.isCorrect) return { ok: false, message: '線索提醒：' + (opt ? opt.clueRef : '請再讀一次上方線索。') };
      return { ok: true, message: '判斷正確！進入下一步。' };
    }

    if (questId === 'library') {
      if (stepIdx === 0) return checkMulti(d.selectedEvidence, q.step1Evidence);
      if (stepIdx === 1) return checkOrder(d.order, q.step2Order);
      if (!d.predictionChoice) return { ok: false, message: '請先點選一個結局推測方向喔！' };
      if (!d.reasonText || d.reasonText.trim().length < 4) return { ok: false, message: '請用自己的話寫下一句結局推論理由（至少 4 個字），不限制標準寫法！' };
      return { ok: true, message: '完成！' };
    }

    if (questId === 'stage') {
      if (stepIdx === 0) return checkMulti(d.selectedEvidence, q.step1Evidence);
      if (stepIdx === 1) return checkOrder(d.order, q.step2Order);
      if (!d.openText || d.openText.trim().length < 4) return { ok: false, message: '請寫一句屬於你的朗讀開場白（至少 4 個字）！' };
      return { ok: true, message: '完成！' };
    }

    if (questId === 'butterfly') {
      if (stepIdx === 0) return checkMulti(d.selectedKeywords, q.step1Keywords);
      if (stepIdx === 1) {
        var mm = q.step2Mindmap;
        var total = d.placements.host.length + d.placements.nectar.length + d.placements.care.length;
        if (total < mm.cards.length) return { ok: false, message: '還有 ' + (mm.cards.length - total) + ' 張卡片還沒放入心智圖枝條喔！' };
        for (var k = 0; k < mm.cards.length; k++) {
          var c = mm.cards[k];
          if (d.placements[c.target].indexOf(c.id) === -1) return { ok: false, message: '「' + c.label + '」放錯枝條了：' + c.wrongClue };
        }
        return { ok: true, message: '心智圖分類完成！' };
      }
      if (!d.cardTitle || d.cardTitle.trim().length < 2 || !d.cardNote || d.cardNote.trim().length < 4) {
        return { ok: false, message: '請替蝴蝶解說小卡取個小標題，並寫一句觀察提醒！' };
      }
      return { ok: true, message: '完成！' };
    }

    if (questId === 'pond') {
      if (stepIdx === 0) return checkOrder(d.order, q.step1Order);
      if (stepIdx === 1) return checkMulti(d.selectedEvidence, q.step2Evidence);
      if (!d.openText || d.openText.trim().length < 4) return { ok: false, message: '請寫一句你在水生池邊最想觀察的畫面（至少 4 個字）！' };
      return { ok: true, message: '完成！' };
    }

    if (questId === 'farm') {
      if (stepIdx === 0) return checkMulti(d.selectedIngredients, q.step1Ingredients);
      if (stepIdx === 1) return checkOrder(d.order, q.step2Steps);
      if (!d.dishName || d.dishName.trim().length < 2 || !d.dishNote || d.dishNote.trim().length < 4) {
        return { ok: false, message: '請替你的無火冷食取個菜名，並寫一句分享語！' };
      }
      return { ok: true, message: '完成！' };
    }

    if (questId === 'kitchen') {
      if (stepIdx === 0) return checkMulti(d.selectedEvidence, q.step1Evidence);
      if (stepIdx === 1) return checkSingle(d.choice, q.step2Choice);
      if (!d.openText || d.openText.trim().length < 4) return { ok: false, message: '請寫一句惜食感謝小語（至少 4 個字）！' };
      return { ok: true, message: '完成！' };
    }

    if (questId === 'hall') {
      if (stepIdx === 0) return checkSingle(d.sourceChoice, q.step1SourceCheck);
      var fields = q.step2Puzzle.fields;
      for (var f = 0; f < fields.length; f++) {
        var fd = fields[f];
        var val = d.fields[fd.id];
        if (!val) return { ok: false, message: '「' + fd.label + '」還沒選喔！請點頁面上方的「模擬電子公告螢幕 v2.3」查看。' };
        var optObj = fd.options.find(function (o) { return o.value === val; });
        if (!optObj || !optObj.isCorrect) return { ok: false, message: '「' + fd.label + '」還不太對：' + (optObj ? optObj.clueRef : '請重讀電子公告 v2.3。') };
      }
      return { ok: true, message: '完成！' };
    }

    if (questId === 'computer') {
      if (stepIdx === 0) return checkSingle(d.choice, q.step1Choice);
      if (stepIdx === 1) return checkMulti(d.selectedEvidence, q.step2Evidence);
      if (!d.openText || d.openText.trim().length < 4) return { ok: false, message: '請寫一句數位查證小口號（至少 4 個字）！' };
      return { ok: true, message: '完成！' };
    }

    if (questId === 'hakka') {
      if (stepIdx === 0) return checkMulti(d.selectedEvidence, q.step1Evidence);
      if (!d.focusChoice) return { ok: false, message: '請先點選一個你想介紹的客庄風景重點喔！' };
      if (!d.guideLine || d.guideLine.trim().length < 4) return { ok: false, message: '請寫一句屬於你的客庄導覽語（至少 4 個字）！' };
      return { ok: true, message: '完成！' };
    }

    if (questId === 'oldstreet') {
      if (stepIdx === 0) return checkMulti(d.selectedEvidence, q.step1Evidence);
      if (!d.openText || d.openText.trim().length < 4) return { ok: false, message: '請寫一句關西老街明信片推薦句（至少 4 個字）！' };
      return { ok: true, message: '完成！' };
    }

    return { ok: false, message: '未知關卡。' };
  }

  Agency.QuestView = {
    getStepCount: getStepCount,
    validateStep: validateStep,

    render: function (station, state, uiState) {
      var quest = Agency.QUESTS[station.id];
      var guide = Agency.getGuideForStation(station.id);
      var totalSteps = getStepCount(station.id);
      var phase = uiState.phase || 'intro';
      var readCount = quest.objects.filter(function (o) { return Boolean(state.readDocs[o.id]); }).length;

      // 頁面上方固定「場景線索列」
      var topClueBar =
        '<div class="avg-top-bar">' +
        '<div class="avg-top-left">' +
        '<button type="button" class="btn btn-secondary btn-sm" id="btnBackToMap">← 回校園地圖</button>' +
        '<span class="avg-scene-title">' +
        station.numeral +
        '. ' +
        esc(station.name) +
        '</span>' +
        '</div>' +
        '<div class="avg-clue-strip" aria-label="現場線索清單">' +
        '<span class="avg-clue-label">現場線索（' +
        readCount +
        '/' +
        quest.objects.length +
        '）：</span>' +
        quest.objects
          .map(function (obj) {
            var isRead = Boolean(state.readDocs[obj.id]);
            return (
              '<button type="button" class="clue-chip' +
              (isRead ? ' is-read' : '') +
              '" data-open-doc="' +
              station.id +
              ':' +
              obj.id +
              '">' +
              esc(obj.label) +
              (isRead ? ' ✓' : '') +
              '</button>'
            );
          })
          .join('') +
        '</div>' +
        '</div>';

      // 背景上的現場調查點（在調查階段顯示）
      var hotspotsHtml =
        phase === 'investigate'
          ? quest.objects
              .map(function (obj) {
                var isRead = Boolean(state.readDocs[obj.id]);
                return (
                  '<button type="button" class="scene-hotspot' +
                  (isRead ? ' is-read' : '') +
                  '" style="left:' +
                  obj.x +
                  '%;top:' +
                  obj.y +
                  '%;" data-open-doc="' +
                  station.id +
                  ':' +
                  obj.id +
                  '">' +
                  '<span class="hotspot-dot" aria-hidden="true"></span>' +
                  '<span>調查：' +
                  esc(obj.label) +
                  '</span>' +
                  '</button>'
                );
              })
              .join('')
          : '';

      // 依當前 AVG 階段渲染單一聚焦互動框
      var overlayHtml = '';

      if (phase === 'intro') {
        var idx = uiState.dialogueIndex || 0;
        var line = formatPlayer(station.dialogues[idx] || station.dialogues[0], state);
        var isLast = idx >= station.dialogues.length - 1;
        overlayHtml =
          '<div class="vn-dialogue-box" style="--guide-color:' +
          guide.color +
          ';--guide-soft:' +
          guide.softBg +
          ';">' +
          '<div class="vn-portrait-col">' +
          '<div class="guide-avatar-frame guide-avatar-lg" style="border-color:' +
          guide.color +
          ';">' +
          Agency.Artwork.renderGuidePortrait(guide) +
          '</div>' +
          '</div>' +
          '<div class="vn-text-col">' +
          '<div class="vn-speaker-row">' +
          '<span class="vn-speaker-name" style="background:' +
          guide.color +
          ';">' +
          esc(guide.name) +
          '</span>' +
          '<span class="vn-speaker-step">開場對話 ' +
          (idx + 1) +
          ' / ' +
          station.dialogues.length +
          '</span>' +
          '</div>' +
          '<p class="vn-dialogue-text">' +
          esc(line) +
          '</p>' +
          '<div class="vn-actions">' +
          '<button type="button" class="btn btn-primary" data-avg-next-dialogue="' +
          station.id +
          '">' +
          (isLast ? '開始調查現場線索 →' : '下一句 →') +
          '</button>' +
          '</div>' +
          '</div>' +
          '</div>';
      } else if (phase === 'investigate') {
        overlayHtml =
          '<div class="avg-investigate-dock" style="--guide-color:' +
          guide.color +
          ';">' +
          '<button type="button" class="btn btn-secondary btn-sm avg-dock-replay" data-avg-replay-intro="' +
          station.id +
          '">' +
          '<span class="guide-avatar-frame guide-avatar-xs" style="border-color:' +
          guide.color +
          ';">' +
          Agency.Artwork.renderGuidePortrait(guide) +
          '</span>' +
          '<span>重聽' +
          esc(guide.shortName) +
          '說明</span>' +
          '</button>' +
          '<button type="button" class="btn btn-primary avg-dock-start" data-avg-start-steps="' +
          station.id +
          '">調查好了・開始任務（' +
          readCount +
          '/' +
          quest.objects.length +
          '）→</button>' +
          '</div>';
      } else if (phase === 'step') {
        var stepIdx = uiState.stepIndex || 0;
        var isFinalStep = stepIdx >= totalSteps - 1;
        var hintHtml =
          uiState.hintIndex >= 0
            ? '<div class="hint-box" style="border-color:' +
              guide.color +
              ';background:' +
              guide.softBg +
              ';"><strong style="color:' +
              guide.color +
              ';">' +
              esc(guide.hintHeader) +
              '</strong>' +
              quest.hints
                .slice(0, uiState.hintIndex + 1)
                .map(function (h) {
                  return '<p style="margin:6px 0 0;">' + esc(h) + '</p>';
                })
                .join('') +
              '</div>'
            : '';
        var fbHtml =
          uiState.feedback && uiState.feedback.message
            ? '<div class="feedback-box ' +
              (uiState.feedback.ok ? 'is-ok' : 'is-clue') +
              '" role="alert">' +
              esc(uiState.feedback.message) +
              '</div>'
            : '';

        overlayHtml =
          '<div class="avg-task-card" style="--guide-color:' +
          guide.color +
          ';">' +
          '<div class="avg-task-head">' +
          '<div class="avg-task-speaker">' +
          '<span class="guide-avatar-frame guide-avatar-sm" style="border-color:' +
          guide.color +
          ';">' +
          Agency.Artwork.renderGuidePortrait(guide) +
          '</span>' +
          '<div>' +
          '<span class="avg-step-pill" style="background:' +
          guide.color +
          ';">第 ' +
          (stepIdx + 1) +
          ' 關 / 共 ' +
          totalSteps +
          ' 關</span>' +
          '<div class="avg-speaker-sub">' +
          esc(guide.name) +
          ' 主持・' +
          esc(station.questTitle) +
          '</div>' +
          '</div>' +
          '</div>' +
          '<div class="avg-task-tools">' +
          '<button type="button" class="btn btn-secondary btn-sm" data-avg-back-investigate="' +
          station.id +
          '">回現場調查</button>' +
          '<button type="button" class="btn btn-sm guide-hint-btn" style="background:' +
          guide.color +
          ';color:#FFFDF7;" data-next-hint="' +
          station.id +
          '">' +
          esc(guide.hintButtonLabel) +
          '</button>' +
          '</div>' +
          '</div>' +
          hintHtml +
          '<div class="avg-task-body">' +
          renderSingleStepBody(station.id, stepIdx, state, uiState) +
          '</div>' +
          fbHtml +
          '<div class="avg-task-footer">' +
          (stepIdx > 0
            ? '<button type="button" class="btn btn-secondary" data-avg-prev-step="' + station.id + '">← 上一關</button>'
            : '<span></span>') +
          '<button type="button" class="btn btn-primary" data-avg-check-step="' +
          station.id +
          '">' +
          (isFinalStep ? '完成委託・蓋上紅印章！' : '核對並前往下一關 →') +
          '</button>' +
          '</div>' +
          '</div>';
      } else if (phase === 'complete') {
        var completeText = formatPlayer(station.completeLine, state);
        overlayHtml =
          '<div class="avg-complete-card" style="--guide-color:' +
          guide.color +
          ';--guide-soft:' +
          guide.softBg +
          ';">' +
          '<div class="avg-complete-top">' +
          '<div class="guide-avatar-frame guide-avatar-lg" style="border-color:' +
          guide.color +
          ';">' +
          Agency.Artwork.renderGuidePortrait(guide) +
          '</div>' +
          '<div class="avg-complete-copy">' +
          '<span class="vn-speaker-name" style="background:' +
          guide.color +
          ';">' +
          esc(guide.name) +
          '</span>' +
          '<h2 class="avg-complete-title">委託完成・已收入閱讀手帳！</h2>' +
          '<p class="vn-dialogue-text">' +
          esc(completeText) +
          '</p>' +
          '</div>' +
          '<div class="avg-seal-wrap">' +
          Agency.Artwork.renderRedSealStamp(guide, station.numeral, 118) +
          '</div>' +
          '</div>' +
          '<div class="avg-complete-actions">' +
          '<button type="button" class="btn btn-primary" id="btnBackToMapFromComplete">回到校園地圖・探索下一站</button>' +
          '<button type="button" class="btn btn-secondary" id="btnOpenJournalAfterDone">翻開閱讀手帳查看這頁</button>' +
          '<button type="button" class="btn btn-secondary" data-avg-restart-steps="' +
          station.id +
          '">重新作答／修改內容</button>' +
          '</div>' +
          '</div>';
      }

      return (
        '<section class="avg-scene-shell" aria-label="' +
        esc(station.name) +
        ' 故事現場">' +
        topClueBar +
        '<div class="avg-stage ' +
        (phase === 'step' ? 'is-step-mode' : phase === 'investigate' ? 'is-investigate-mode' : '') +
        '">' +
        '<div class="avg-bg-layer">' +
        Agency.Artwork.renderImageWithFallback(station.id, station.name + ' 場景背景') +
        hotspotsHtml +
        '</div>' +
        '<div class="avg-overlay-layer">' +
        overlayHtml +
        '</div>' +
        '</div>' +
        '</section>'
      );
    }
  };
})(window);
