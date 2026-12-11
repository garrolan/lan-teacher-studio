/**
 * js/map.js
 * 南和國小繪本插畫「校園地圖」（以插畫圖片為主探索舞台，搭配 10 個可點選角色地標）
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

  Agency.MapView = {
    render: function (state) {
      var playerName = state.studentAlias && state.studentAlias.trim() ? state.studentAlias.trim() : '小旅人';
      var doneCount = Agency.Storage.countCompleted(state);
      var totalCount = Agency.STATIONS.length;
      var rawSpeech = doneCount === totalCount ? Agency.AGENCY_VOICE.allDoneGreeting : Agency.AGENCY_VOICE.mapGreeting;
      var speech = rawSpeech.replace(/\{player\}/g, playerName);

      var pinsHtml = Agency.STATIONS.map(function (st) {
        var done = Boolean(state.completed[st.id]);
        var guide = Agency.getGuideForStation(st.id);
        return (
          '<button type="button" class="map-pin' +
          (done ? ' is-done' : '') +
          (st.isCampusBuilding ? '' : ' is-game-node') +
          '" style="left:' +
          st.mapX +
          '%;top:' +
          st.mapY +
          '%;--pin-color:' +
          guide.color +
          ';" data-open-station="' +
          st.id +
          '" aria-label="前往 ' +
          esc(st.name) +
          '（' +
          esc(guide.name) +
          '）">' +
          '<span class="map-pin-avatar">' +
          Agency.Artwork.renderGuidePortrait(guide) +
          '</span>' +
          '<span class="map-pin-label">' +
          '<span class="map-pin-name">' +
          esc(st.name) +
          '</span>' +
          '<span class="map-pin-sub">' +
          (done ? '已蓋章' : esc(guide.shortName)) +
          '</span>' +
          '</span>' +
          (done ? '<span class="map-pin-seal" aria-hidden="true">完</span>' : '') +
          '</button>'
        );
      }).join('');

      var mobileJumpHtml = Agency.STATIONS.map(function (st) {
        var done = Boolean(state.completed[st.id]);
        var guide = Agency.getGuideForStation(st.id);
        return (
          '<button type="button" class="map-quick-card' +
          (done ? ' is-done' : '') +
          '" data-open-station="' +
          st.id +
          '" style="--pin-color:' +
          guide.color +
          ';--pin-soft:' +
          guide.softBg +
          ';">' +
          '<span class="guide-avatar-frame guide-avatar-sm" style="border-color:' +
          guide.color +
          ';">' +
          Agency.Artwork.renderGuidePortrait(guide) +
          '</span>' +
          '<span class="map-quick-info">' +
          '<span class="map-quick-num">' +
          st.numeral +
          '・' +
          esc(guide.name) +
          '</span>' +
          '<strong class="map-quick-title">' +
          esc(st.name) +
          '：' +
          esc(st.questTitle) +
          '</strong>' +
          '<span class="map-quick-tag">' +
          esc(st.locationTag) +
          '</span>' +
          '</span>' +
          '<span class="map-quick-badge' +
          (done ? ' is-done' : '') +
          '">' +
          (done ? '已蓋章' : '出發') +
          '</span>' +
          '</button>'
        );
      }).join('');

      return (
        '<section class="campus-map-section" aria-label="南和校園探索地圖">' +
        '<div class="map-header-strip">' +
        '<div>' +
        '<h1 class="section-title">南和校園探索地圖</h1>' +
        '<p class="map-welcome-copy">' +
        esc(speech) +
        '</p>' +
        '</div>' +
        '<div class="map-progress-pill">已收集 <strong>' +
        doneCount +
        ' / ' +
        totalCount +
        '</strong> 枚紅印章</div>' +
        '</div>' +
        '<div class="illustrated-map-frame">' +
        '<img src="' +
        Agency.META.assets.campusMap +
        '" alt="南和國小校園插畫地圖" class="illustrated-map-img" />' +
        '<div class="map-pins-layer">' +
        pinsHtml +
        '</div>' +
        '</div>' +
        '<div class="map-legend">' +
        '<span class="legend-item"><span class="legend-dot" style="background:#FAF5E8;border:2px solid #5C3D28"></span>校內故事場景（01–08）</span>' +
        '<span class="legend-item"><span class="legend-dot" style="background:#FAEAE7;border:2px solid #B82924"></span>校外客庄遊戲節點（09–10・非校舍）</span>' +
        '<span class="legend-item"><span class="legend-dot" style="background:#B82924"></span>已完成並蓋紅印章</span>' +
        '</div>' +
        '<div class="map-quick-section">' +
        '<h2 class="map-quick-heading">十處委託地點快速前往</h2>' +
        '<div class="map-quick-grid">' +
        mobileJumpHtml +
        '</div>' +
        '</div>' +
        '</section>'
      );
    }
  };
})(window);
