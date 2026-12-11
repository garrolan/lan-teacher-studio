/**
 * js/storage.js
 * 本機閱讀手帳保存與重置模組（沿用 nanhe_reading_agency_v1，相容既有進度並擴充至 10 關）
 */
(function (global) {
  'use strict';

  var Agency = (global.NanheAgency = global.NanheAgency || {});
  var memoryFallback = null;

  function createEmptyState() {
    return {
      studentAlias: '',
      readDocs: {},
      completed: {
        library: false,
        stage: false,
        butterfly: false,
        pond: false,
        farm: false,
        kitchen: false,
        hall: false,
        computer: false,
        hakka: false,
        oldstreet: false
      },
      drafts: {
        library: {
          selectedEvidence: [],
          order: ['c3', 'c1', 'c4', 'c2'],
          predictionChoice: '',
          reasonText: ''
        },
        stage: {
          selectedEvidence: [],
          order: ['so3', 'so1', 'so2'],
          openText: ''
        },
        butterfly: {
          selectedKeywords: [],
          placements: { host: [], nectar: [], care: [] },
          cardTitle: '',
          cardNote: ''
        },
        pond: {
          order: ['pc3', 'pc1', 'pc4', 'pc2'],
          selectedEvidence: [],
          openText: ''
        },
        farm: {
          selectedIngredients: [],
          order: ['s3', 's1', 's4', 's2'],
          dishName: '',
          dishNote: ''
        },
        kitchen: {
          selectedEvidence: [],
          choice: '',
          openText: ''
        },
        hall: {
          sourceChoice: '',
          fields: {
            time: '',
            place: '',
            audience: '',
            notice: '',
            source: ''
          }
        },
        computer: {
          choice: '',
          selectedEvidence: [],
          openText: ''
        },
        hakka: {
          selectedEvidence: [],
          focusChoice: '',
          guideLine: ''
        },
        oldstreet: {
          selectedEvidence: [],
          openText: ''
        }
      }
    };
  }

  function deepMergeDefaults(saved) {
    var base = createEmptyState();
    if (!saved || typeof saved !== 'object') return base;
    base.studentAlias = typeof saved.studentAlias === 'string' ? saved.studentAlias : '';
    base.readDocs = saved.readDocs && typeof saved.readDocs === 'object' ? saved.readDocs : {};
    if (saved.completed && typeof saved.completed === 'object') {
      Object.keys(base.completed).forEach(function (k) {
        base.completed[k] = Boolean(saved.completed[k]);
      });
    }
    if (saved.drafts && typeof saved.drafts === 'object') {
      Object.keys(base.drafts).forEach(function (k) {
        if (saved.drafts[k] && typeof saved.drafts[k] === 'object') {
          base.drafts[k] = Object.assign({}, base.drafts[k], saved.drafts[k]);
        }
      });
      if (saved.drafts.butterfly && saved.drafts.butterfly.placements) {
        base.drafts.butterfly.placements = Object.assign(
          { host: [], nectar: [], care: [] },
          saved.drafts.butterfly.placements
        );
      }
      if (saved.drafts.hall && saved.drafts.hall.fields) {
        base.drafts.hall.fields = Object.assign(
          { time: '', place: '', audience: '', notice: '', source: '' },
          saved.drafts.hall.fields
        );
      }
    }
    return base;
  }

  Agency.Storage = {
    load: function () {
      var key = Agency.META.storageKey;
      try {
        var raw = global.localStorage.getItem(key);
        if (!raw) return createEmptyState();
        return deepMergeDefaults(JSON.parse(raw));
      } catch (err) {
        return memoryFallback ? deepMergeDefaults(memoryFallback) : createEmptyState();
      }
    },

    save: function (state) {
      var key = Agency.META.storageKey;
      memoryFallback = JSON.parse(JSON.stringify(state));
      try {
        global.localStorage.setItem(key, JSON.stringify(state));
        return true;
      } catch (err) {
        return false;
      }
    },

    reset: function () {
      var key = Agency.META.storageKey;
      memoryFallback = createEmptyState();
      try {
        global.localStorage.removeItem(key);
      } catch (err) {
        // 忽略停用 localStorage 之錯誤
      }
      return createEmptyState();
    },

    countCompleted: function (state) {
      if (!state || !state.completed) return 0;
      return Agency.STATIONS.filter(function (st) {
        return Boolean(state.completed[st.id]);
      }).length;
    }
  };
})(window);
