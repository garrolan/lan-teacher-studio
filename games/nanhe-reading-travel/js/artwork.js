/**
 * js/artwork.js
 * 正式美術資產載入與水彩繪本風 SVG 備援畫面
 *
 * 優先載入 assets/*.webp；若圖片尚未放入，onerror 會平滑切換為該場景專屬的手繪感 SVG，
 * 不使用同一張圖重複充當背景，也不使用 emoji 代替插畫。
 */
(function (global) {
  'use strict';

  var Agency = (global.NanheAgency = global.NanheAgency || {});

  var FALLBACK_SVGS = {
    cover:
      '<svg viewBox="0 0 960 480" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="南和閱讀旅行社入口插畫">' +
      '<rect width="960" height="480" fill="#EFE4CC"/>' +
      '<circle cx="770" cy="110" r="72" fill="#F4C78D" opacity="0.7"/>' +
      '<path d="M0 320 Q240 260 480 300 T960 280 L960 480 L0 480 Z" fill="#B8CCA8"/>' +
      '<path d="M0 365 Q300 325 600 360 T960 340 L960 480 L0 480 Z" fill="#7D9F7C"/>' +
      '<!-- 懷舊工坊木屋與書架拱窗 -->' +
      '<rect x="190" y="135" width="580" height="235" rx="14" fill="#FAF2DF" stroke="#6B4830" stroke-width="5"/>' +
      '<path d="M160 155 L480 55 L800 155 Z" fill="#5C3D28" stroke="#3F2718" stroke-width="4"/>' +
      '<rect x="245" y="185" width="110" height="120" rx="55" fill="#DCE9EE" stroke="#6B4830" stroke-width="4"/>' +
      '<rect x="605" y="185" width="110" height="120" rx="55" fill="#DCE9EE" stroke="#6B4830" stroke-width="4"/>' +
      '<rect x="425" y="210" width="110" height="160" rx="8" fill="#A57249" stroke="#5C3D28" stroke-width="4"/>' +
      '<circle cx="515" cy="292" r="6" fill="#F4C78D"/>' +
      '<!-- 懸掛木牌 -->' +
      '<rect x="365" y="112" width="230" height="46" rx="8" fill="#F7EAD0" stroke="#5C3D28" stroke-width="3.5"/>' +
      '<text x="480" y="142" text-anchor="middle" font-size="22" font-weight="700" fill="#3E2818" font-family="serif">南和閱讀旅行社</text>' +
      '<!-- 飄落葉片與郵戳裝飾 -->' +
      '<circle cx="120" cy="110" r="40" fill="none" stroke="#B4483A" stroke-width="2.5" stroke-dasharray="6 5" opacity="0.6"/>' +
      '<text x="120" y="115" text-anchor="middle" font-size="13" font-weight="700" fill="#B4483A" opacity="0.75">NANHE POST</text>' +
      '</svg>',

    mascot:
      '<svg viewBox="0 0 180 180" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="阿柿領航員插畫">' +
      '<rect width="180" height="180" fill="#F8E7CF"/>' +
      '<circle cx="90" cy="96" r="56" fill="#E38A47" stroke="#5C3D28" stroke-width="4"/>' +
      '<!-- 柿蒂小帽 -->' +
      '<path d="M62 48 Q90 28 118 48 Q106 58 90 54 Q74 58 62 48 Z" fill="#355E49" stroke="#234031" stroke-width="3"/>' +
      '<rect x="86" y="30" width="8" height="14" rx="3" fill="#5C3D28"/>' +
      '<!-- 溫暖臉龐與小圓眼鏡 -->' +
      '<circle cx="71" cy="94" r="11" fill="#FFFDF7" stroke="#22384C" stroke-width="2.8"/>' +
      '<circle cx="109" cy="94" r="11" fill="#FFFDF7" stroke="#22384C" stroke-width="2.8"/>' +
      '<line x1="82" y1="94" x2="98" y2="94" stroke="#22384C" stroke-width="2.8"/>' +
      '<circle cx="71" cy="94" r="4" fill="#1B2733"/>' +
      '<circle cx="109" cy="94" r="4" fill="#1B2733"/>' +
      '<path d="M78 114 Q90 124 102 114" fill="none" stroke="#5C3D28" stroke-width="3.2" stroke-linecap="round"/>' +
      '<!-- 領航員絲巾 -->' +
      '<path d="M52 142 Q90 158 128 142 L134 166 L46 166 Z" fill="#355E49" stroke="#234031" stroke-width="3"/>' +
      '</svg>',

    library:
      '<svg viewBox="0 0 960 540" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="南和圖書室場景插畫">' +
      '<rect width="960" height="540" fill="#F2E7D3"/>' +
      '<!-- 暖木書架背景 -->' +
      '<rect x="45" y="40" width="230" height="310" rx="6" fill="#8C6242" stroke="#5C3D28" stroke-width="4"/>' +
      '<rect x="685" y="40" width="230" height="310" rx="6" fill="#8C6242" stroke="#5C3D28" stroke-width="4"/>' +
      '<!-- 書脊 -->' +
      '<rect x="65" y="70" width="26" height="72" fill="#355E49"/><rect x="96" y="78" width="24" height="64" fill="#D8874A"/>' +
      '<rect x="125" y="66" width="28" height="76" fill="#22384C"/><rect x="158" y="75" width="26" height="67" fill="#B4483A"/>' +
      '<rect x="705" y="70" width="26" height="72" fill="#22384C"/><rect x="736" y="74" width="28" height="68" fill="#355E49"/>' +
      '<rect x="769" y="66" width="24" height="76" fill="#D8874A"/><rect x="798" y="76" width="28" height="66" fill="#7E563B"/>' +
      '<!-- 中央拱窗與晨光 -->' +
      '<path d="M330 330 L330 130 A150 110 0 0 1 630 130 L630 330 Z" fill="#E3EFF4" stroke="#5C3D28" stroke-width="5"/>' +
      '<line x1="480" y1="22" x2="480" y2="330" stroke="#5C3D28" stroke-width="4"/>' +
      '<line x1="330" y1="190" x2="630" y2="190" stroke="#5C3D28" stroke-width="4"/>' +
      '<!-- 閱覽長木桌與手稿 -->' +
      '<rect x="90" y="345" width="780" height="145" rx="12" fill="#C49567" stroke="#5C3D28" stroke-width="4"/>' +
      '<rect x="210" y="370" width="145" height="92" rx="4" fill="#FFFDF7" stroke="#7E563B" stroke-width="2.5"/>' +
      '<line x1="230" y1="395" x2="335" y2="395" stroke="#4C5D6B" stroke-width="3"/>' +
      '<line x1="230" y1="418" x2="320" y2="418" stroke="#4C5D6B" stroke-width="3"/>' +
      '<rect x="690" y="375" width="120" height="76" rx="6" fill="#7E563B" stroke="#472D1C" stroke-width="3"/>' +
      '<text x="750" y="420" text-anchor="middle" font-size="18" fill="#FFFDF7" font-weight="700">還書箱</text>' +
      '</svg>',

    butterfly:
      '<svg viewBox="0 0 960 540" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="蝴蝶館場景插畫">' +
      '<rect width="960" height="540" fill="#E9F2E8"/>' +
      '<!-- 玻璃溫室與木結構亭架 -->' +
      '<path d="M80 460 L80 150 Q480 20 880 150 L880 460 Z" fill="#F5FAF4" stroke="#355E49" stroke-width="5"/>' +
      '<line x1="280" y1="88" x2="280" y2="460" stroke="#A6C4B0" stroke-width="3"/>' +
      '<line x1="680" y1="88" x2="680" y2="460" stroke="#A6C4B0" stroke-width="3"/>' +
      '<!-- 食草樟樹與蜜源花叢 -->' +
      '<ellipse cx="230" cy="430" rx="140" ry="75" fill="#6F9D79"/>' +
      '<ellipse cx="730" cy="430" rx="150" ry="80" fill="#82AE7D"/>' +
      '<circle cx="670" cy="390" r="18" fill="#E38A47"/><circle cx="715" cy="378" r="16" fill="#F2C166"/>' +
      '<circle cx="760" cy="396" r="18" fill="#D46B5E"/><circle cx="635" cy="412" r="15" fill="#F2C166"/>' +
      '<!-- 解說木牌 -->' +
      '<rect x="210" y="210" width="190" height="125" rx="8" fill="#FAF2DF" stroke="#5C3D28" stroke-width="4"/>' +
      '<text x="305" y="255" text-anchor="middle" font-size="20" font-weight="700" fill="#355E49">食草與蜜源圖鑑</text>' +
      '<line x1="238" y1="280" x2="372" y2="280" stroke="#7E563B" stroke-width="3"/>' +
      '<line x1="238" y1="302" x2="352" y2="302" stroke="#7E563B" stroke-width="3"/>' +
      '<!-- 青帶鳳蝶剪影 -->' +
      '<path d="M510 190 Q465 150 450 195 Q475 215 510 205 Q545 215 570 195 Q555 150 510 190 Z" fill="#22384C"/>' +
      '<path d="M474 188 L508 196 L546 188" stroke="#6EC4D8" stroke-width="7" stroke-linecap="round" fill="none"/>' +
      '</svg>',

    farm:
      '<svg viewBox="0 0 960 540" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="和童農場場景插畫">' +
      '<rect width="960" height="540" fill="#F5EEDB"/>' +
      '<rect x="0" y="0" width="960" height="200" fill="#DCECF2"/>' +
      '<circle cx="810" cy="86" r="46" fill="#F2C478"/>' +
      '<!-- 遠處廚房與校舍剪影 -->' +
      '<rect x="640" y="130" width="230" height="90" fill="#FAF2DF" stroke="#7E563B" stroke-width="3"/>' +
      '<path d="M625 135 L755 92 L885 135 Z" fill="#B87A4B"/>' +
      '<!-- 三列木框菜圃 -->' +
      '<rect x="85" y="255" width="790" height="68" rx="8" fill="#7E563B" stroke="#4F321E" stroke-width="4"/>' +
      '<rect x="85" y="348" width="790" height="68" rx="8" fill="#7E563B" stroke="#4F321E" stroke-width="4"/>' +
      '<rect x="85" y="440" width="790" height="64" rx="8" fill="#7E563B" stroke="#4F321E" stroke-width="4"/>' +
      '<!-- 萵苣、小番茄與金桔意象 -->' +
      '<circle cx="170" cy="268" r="24" fill="#639A67"/><circle cx="240" cy="268" r="24" fill="#75AD74"/>' +
      '<circle cx="310" cy="268" r="24" fill="#639A67"/><circle cx="480" cy="360" r="14" fill="#C94B3D"/>' +
      '<circle cx="520" cy="365" r="14" fill="#C94B3D"/><circle cx="565" cy="362" r="14" fill="#7BAE6B"/>' +
      '<circle cx="710" cy="454" r="16" fill="#E3973B"/><circle cx="755" cy="454" r="16" fill="#E3973B"/>' +
      '</svg>',

    hall:
      '<svg viewBox="0 0 960 540" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="中廊公布欄場景插畫">' +
      '<rect width="960" height="540" fill="#EFE7D6"/>' +
      '<!-- 中廊柱子與天花 -->' +
      '<rect x="35" y="25" width="72" height="490" fill="#DFC9A4" stroke="#7E563B" stroke-width="3"/>' +
      '<rect x="853" y="25" width="72" height="490" fill="#DFC9A4" stroke="#7E563B" stroke-width="3"/>' +
      '<!-- 左側木框軟木公布欄（舊紙本海報＋便條） -->' +
      '<rect x="135" y="95" width="320" height="310" rx="8" fill="#C79E70" stroke="#5C3D28" stroke-width="6"/>' +
      '<rect x="160" y="125" width="150" height="205" fill="#FFF8E7" stroke="#8C6242" stroke-width="2"/>' +
      '<text x="235" y="168" text-anchor="middle" font-size="16" font-weight="700" fill="#5C3D28">籌備預告 v1.0</text>' +
      '<rect x="325" y="275" width="102" height="92" fill="#FBE69B" stroke="#B89B3E" stroke-width="2"/>' +
      '<!-- 右側模擬電子公告螢幕 -->' +
      '<rect x="500" y="95" width="325" height="310" rx="12" fill="#1E2E3E" stroke="#3F576E" stroke-width="6"/>' +
      '<rect x="522" y="120" width="281" height="40" rx="6" fill="#2A4359"/>' +
      '<text x="662" y="146" text-anchor="middle" font-size="17" font-weight="700" fill="#7CC8A9">電子公告 v2.3・最新</text>' +
      '<line x1="535" y1="196" x2="780" y2="196" stroke="#DCE8F0" stroke-width="4"/>' +
      '<line x1="535" y1="232" x2="740" y2="232" stroke="#DCE8F0" stroke-width="4"/>' +
      '<line x1="535" y1="268" x2="770" y2="268" stroke="#DCE8F0" stroke-width="4"/>' +
      '</svg>',

    hakka:
      '<svg viewBox="0 0 960 540" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="客庄故事站場景插畫">' +
      '<rect width="960" height="540" fill="#F2E6D2"/>' +
      '<rect x="0" y="0" width="960" height="230" fill="#DCE9EC"/>' +
      '<!-- 遠山與關西客庄屋瓦 -->' +
      '<path d="M0 240 Q200 150 420 225 T960 195 L960 290 L0 290 Z" fill="#8AA896"/>' +
      '<!-- 河面與東安古橋石拱意象 -->' +
      '<rect x="0" y="340" width="960" height="200" fill="#8CB3C4"/>' +
      '<path d="M80 355 L880 355 L880 285 L80 285 Z" fill="#C4B297" stroke="#5C4C3A" stroke-width="4"/>' +
      '<path d="M140 355 A70 55 0 0 1 280 355 Z" fill="#6F95A8"/>' +
      '<path d="M320 355 A70 55 0 0 1 460 355 Z" fill="#6F95A8"/>' +
      '<path d="M500 355 A70 55 0 0 1 640 355 Z" fill="#6F95A8"/>' +
      '<path d="M680 355 A70 55 0 0 1 820 355 Z" fill="#6F95A8"/>' +
      '<!-- 河面倒影紋路 -->' +
      '<line x1="170" y1="405" x2="260" y2="405" stroke="#E5F1F5" stroke-width="3" opacity="0.7"/>' +
      '<line x1="360" y1="435" x2="480" y2="435" stroke="#E5F1F5" stroke-width="3" opacity="0.7"/>' +
      '<line x1="590" y1="415" x2="720" y2="415" stroke="#E5F1F5" stroke-width="3" opacity="0.7"/>' +
      '<!-- 遊戲節點木牌 -->' +
      '<rect x="28" y="24" width="235" height="42" rx="8" fill="#FAF2DF" stroke="#B4483A" stroke-width="2.5"/>' +
      '<text x="145" y="51" text-anchor="middle" font-size="16" font-weight="700" fill="#B4483A">遊戲節點・客庄故事站</text>' +
      '</svg>'
  };

  /**
   * 產生帶有正式 <img> 與優雅 SVG 備援的 HTML 容器
   */
  Agency.Artwork = {
    getFallbackSvg: function (key) {
      return FALLBACK_SVGS[key] || FALLBACK_SVGS.cover;
    },

    renderImageWithFallback: function (assetKey, altText, imgClass) {
      var src = Agency.META.assets[assetKey] || '';
      var cls = imgClass ? ' class="' + imgClass + '"' : '';
      return (
        '<img src="' +
        src +
        '" alt="' +
        altText +
        '"' +
        cls +
        ' onerror="window.NanheAgency.Artwork.handleImgError(this, \'' +
        assetKey +
        '\')" />'
      );
    },

    handleImgError: function (imgEl, assetKey) {
      if (!imgEl || !imgEl.parentNode) return;
      var wrap = document.createElement('div');
      wrap.className = 'svg-fallback-stage';
      wrap.innerHTML = Agency.Artwork.getFallbackSvg(assetKey);
      imgEl.parentNode.replaceChild(wrap, imgEl);
    },

    /**
     * 直接載入 assets/guides/ 內校方正式五角原畫頭像（不另畫替代角色）
     */
    renderGuidePortrait: function (guide, extraClass) {
      var cls = extraClass ? ' class="guide-portrait-img ' + extraClass + '"' : ' class="guide-portrait-img"';
      return (
        '<img src="' +
        guide.portrait +
        '" alt="' +
        guide.name +
        ' 頭像"' +
        cls +
        ' loading="eager" />'
      );
    },

    /**
     * 明顯的紅色傳統印章圖案（用於關卡通關畫面與手帳已完成內頁）
     */
    renderRedSealStamp: function (guide, numeral, size) {
      var sz = size || 92;
      var lines = (guide.stampSealText || '南和\n認證').split('\n');
      return (
        '<div class="red-seal-stamp" style="width:' +
        sz +
        'px;height:' +
        sz +
        'px;" aria-label="' +
        guide.name +
        ' 紅色完成印章">' +
        '<svg viewBox="0 0 120 120" width="' +
        sz +
        '" height="' +
        sz +
        '" xmlns="http://www.w3.org/2000/svg">' +
        '<circle cx="60" cy="60" r="54" fill="rgba(186,44,36,0.08)" stroke="#B82924" stroke-width="5"/>' +
        '<circle cx="60" cy="60" r="46" fill="none" stroke="#B82924" stroke-width="2" stroke-dasharray="5 3"/>' +
        '<text x="60" y="34" text-anchor="middle" font-size="13" font-weight="700" fill="#B82924" letter-spacing="2">南和故事展</text>' +
        '<line x1="24" y1="42" x2="96" y2="42" stroke="#B82924" stroke-width="1.8"/>' +
        '<text x="60" y="67" text-anchor="middle" font-size="22" font-weight="900" fill="#B82924" font-family="serif">' +
        lines[0] +
        '</text>' +
        '<text x="60" y="88" text-anchor="middle" font-size="16" font-weight="900" fill="#B82924" font-family="serif">' +
        (lines[1] || '完畢') +
        '</text>' +
        '<text x="60" y="105" text-anchor="middle" font-size="11" font-weight="700" fill="#B82924">NO.' +
        (numeral || '01') +
        '</text>' +
        '</svg>' +
        '</div>'
      );
    }
  };
})(window);
