/**
 * js/scene_globe.js
 * 第二層：可自由旋轉、縮放的 3D 互動地球
 * - 程式化高解析等距圓柱投影世界地圖（含精確大洲輪廓、經緯線、雲層與大氣光暈）
 * - 依據真實經緯度 (lat, lon) 精準定位各國 3D 標記與國旗立牌
 * - 支援滑鼠/觸控自由旋轉、滾輪/雙指/按鈕縮放、點擊國家自動平滑聚焦
 */
(function () {
  const GLOBE_RADIUS = 5.2;

  /**
   * 與 Three.js r128 SphereGeometry UV 完全對齊的經緯度轉 3D 座標
   * u = (lon + 180) / 360 -> phi = u * 2 * PI
   * theta = (90 - lat) * PI / 180
   */
  function latLonToVec3(lat, lon, radius) {
    const r = radius || GLOBE_RADIUS;
    const phi = ((lon + 180) * Math.PI) / 180;
    const theta = ((90 - lat) * Math.PI) / 180;
    const x = -r * Math.cos(phi) * Math.sin(theta);
    const y = r * Math.cos(theta);
    const z = r * Math.sin(phi) * Math.sin(theta);
    return new THREE.Vector3(x, y, z);
  }

  /** 繪製高解析程式化世界地圖 CanvasTexture（零外部圖片依賴、無版權爭議） */
  function createEarthTexture() {
    const W = 1024;
    const H = 512;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");

    // 海洋漸層
    const oceanGrad = ctx.createLinearGradient(0, 0, 0, H);
    oceanGrad.addColorStop(0, "#1d4ed8");
    oceanGrad.addColorStop(0.25, "#2563eb");
    oceanGrad.addColorStop(0.5, "#0284c7");
    oceanGrad.addColorStop(0.75, "#2563eb");
    oceanGrad.addColorStop(1, "#1e3a8a");
    ctx.fillStyle = oceanGrad;
    ctx.fillRect(0, 0, W, H);

    const toXY = (lon, lat) => [((lon + 180) / 360) * W, ((90 - lat) / 180) * H];

    // 繪製微弱經緯網格（地理教學用！）
    ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
    ctx.lineWidth = 1;
    for (let lon = -150; lon <= 180; lon += 30) {
      const [x] = toXY(lon, 0);
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    for (let lat = -60; lat <= 60; lat += 30) {
      const [, y] = toXY(0, lat);
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }
    // 赤道虛線
    ctx.save();
    ctx.strokeStyle = "rgba(253, 224, 71, 0.45)";
    ctx.setLineDash([8, 6]);
    ctx.lineWidth = 1.6;
    const [, eqY] = toXY(0, 0);
    ctx.beginPath();
    ctx.moveTo(0, eqY);
    ctx.lineTo(W, eqY);
    ctx.stroke();
    ctx.restore();

    function drawPoly(coords, fill, stroke) {
      ctx.beginPath();
      coords.forEach(([lon, lat], i) => {
        const [x, y] = toXY(lon, lat);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
      if (stroke) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    }

    const landGreen = "#4ade80";
    const landLush = "#22c55e";
    const landDesert = "#eab308";
    const landIce = "#f1f5f9";
    const coast = "#166534";

    // 歐亞大陸
    drawPoly([
      [-10, 36], [-9, 43], [-2, 48], [5, 53], [10, 58], [20, 65], [32, 70],
      [60, 72], [100, 74], [140, 72], [170, 66], [160, 56], [140, 52],
      [130, 42], [122, 36], [120, 24], [108, 20], [104, 10], [100, 14],
      [92, 22], [80, 10], [72, 20], [60, 25], [48, 30], [36, 36], [26, 40],
      [15, 44], [5, 43]
    ], landGreen, coast);

    // 阿拉伯半島 & 撒哈拉沙漠暖色點綴
    drawPoly([[35, 30], [45, 30], [56, 22], [44, 12], [38, 20]], landDesert);

    // 非洲
    drawPoly([
      [-17, 15], [-10, 32], [10, 36], [32, 31], [42, 12], [50, 11],
      [40, -10], [34, -26], [20, -34], [12, -20], [8, 4], [-8, 5]
    ], landLush, coast);
    // 撒哈拉暖黃帶
    drawPoly([[-14, 18], [-6, 30], [12, 32], [32, 30], [35, 18], [10, 14]], "#facc15");

    // 英國（大不列顛與愛爾蘭）
    drawPoly([[-6, 50], [-5, 58], [2, 57], [1.5, 51]], "#34d399", coast);

    // 日本列島
    drawPoly([[130, 31], [134, 34], [140, 36], [145, 44], [142, 45], [137, 37], [131, 33]], "#34d399", coast);

    // 臺灣（特別清晰標示！）
    drawPoly([[120.1, 22.0], [121.9, 25.2], [122.0, 24.5], [120.8, 21.9]], "#16a34a", "#ffffff");

    // 菲律賓群島
    drawPoly([[119.5, 18.2], [122.5, 18.0], [126.0, 7.0], [122.0, 6.8], [120.0, 13.0]], "#4ade80", coast);

    // 印尼與馬來群島
    drawPoly([[96, 5], [105, -6], [116, -8], [126, -7], [118, 2], [104, 1]], landLush);

    // 澳洲大陸
    drawPoly([
      [114, -22], [129, -14], [142, -11], [153, -28], [148, -38],
      [136, -35], [122, -34], [114, -32]
    ], "#f59e0b", "#92400e");
    drawPoly([[140, -16], [152, -28], [147, -37], [138, -33]], "#4ade80");

    // 紐西蘭
    drawPoly([[167, -46], [174, -41], [178, -36], [174, -35], [168, -43]], landLush);

    // 北美洲
    drawPoly([
      [-165, 65], [-130, 70], [-95, 70], [-65, 58], [-55, 48], [-70, 42],
      [-80, 26], [-90, 20], [-84, 10], [-105, 19], [-122, 34], [-135, 56]
    ], landGreen, coast);

    // 格陵蘭
    drawPoly([[-52, 60], [-42, 82], [-20, 80], [-36, 62]], landIce, "#cbd5e1");

    // 南美洲
    drawPoly([
      [-80, 10], [-62, 10], [-35, -6], [-40, -22], [-56, -36],
      [-68, -54], [-74, -46], [-72, -18], [-81, -4]
    ], landLush, coast);

    // 南極洲
    drawPoly([[-180, -72], [-120, -70], [-60, -66], [0, -70], [80, -68], [180, -72], [180, -90], [-180, -90]], landIce);

    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  }

  /** 建立國家圓形國旗＋名稱標籤 Sprite */
  function createPinLabel(country) {
    const canvas = document.createElement("canvas");
    canvas.width = 460;
    canvas.height = 124;
    const ctx = canvas.getContext("2d");

    const isPreview = country.sceneStatus === "preview";
    ctx.fillStyle = isPreview ? "rgba(255, 251, 235, 0.94)" : "rgba(255, 255, 255, 0.96)";
    ctx.strokeStyle = isPreview ? "#d97706" : "#1d4ed8";
    ctx.lineWidth = 8;

    const r = 28;
    ctx.beginPath();
    ctx.moveTo(8 + r, 8);
    ctx.lineTo(452 - r, 8);
    ctx.quadraticCurveTo(452, 8, 452, 8 + r);
    ctx.lineTo(452, 116 - r);
    ctx.quadraticCurveTo(452, 116, 452 - r, 116);
    ctx.lineTo(8 + r, 116);
    ctx.quadraticCurveTo(8, 116, 8, 116 - r);
    ctx.lineTo(8, 8 + r);
    ctx.quadraticCurveTo(8, 8, 8 + r, 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 46px 'Microsoft JhengHei', 'Segoe UI Emoji', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const statusIcon = country.sceneStatus === "home" ? "🏠" : (isPreview ? "🚧" : "✈️");
    ctx.fillText(`${country.flag} ${country.name} ${statusIcon}`, 230, 64);

    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
    sprite.scale.set(2.55, 0.7, 1);
    return sprite;
  }

  function buildGlobeScene(parentGroup) {
    const globePivot = new THREE.Group();
    parentGroup.add(globePivot);

    // 星空背景粒子
    const starGeo = new THREE.BufferGeometry();
    const starPositions = [];
    for (let i = 0; i < 420; i++) {
      const r = 38 + Math.random() * 28;
      const th = Math.random() * Math.PI * 2;
      const ph = Math.acos(2 * Math.random() - 1);
      starPositions.push(
        r * Math.sin(ph) * Math.cos(th),
        r * Math.cos(ph),
        r * Math.sin(ph) * Math.sin(th)
      );
    }
    starGeo.setAttribute("position", new THREE.Float32BufferAttribute(starPositions, 3));
    const stars = new THREE.Points(
      starGeo,
      new THREE.PointsMaterial({ color: 0xe0f2fe, size: 0.42, transparent: true, opacity: 0.85 })
    );
    parentGroup.add(stars);

    // 地球本體
    const earthTex = createEarthTexture();
    const earthMesh = new THREE.Mesh(
      new THREE.SphereGeometry(GLOBE_RADIUS, 48, 36),
      new THREE.MeshPhongMaterial({
        map: earthTex,
        shininess: 18,
        specular: new THREE.Color(0x334155)
      })
    );
    globePivot.add(earthMesh);

    // 大氣外光暈
    const atmo = new THREE.Mesh(
      new THREE.SphereGeometry(GLOBE_RADIUS * 1.045, 36, 24),
      new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.14,
        side: THREE.BackSide
      })
    );
    globePivot.add(atmo);

    // 各國 3D 標記（Pins）
    const pinClickTargets = [];
    const pinMeshes = [];

    window.WORLD_DATA.COUNTRIES.forEach((country) => {
      const surfacePos = latLonToVec3(country.lat, country.lon, GLOBE_RADIUS);
      const normal = surfacePos.clone().normalize();

      const pinGroup = new THREE.Group();
      pinGroup.position.copy(surfacePos);
      pinGroup.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), normal);

      // 標記圓座 + 柱體 + 發光球
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.18, 0.34, 20),
        new THREE.MeshBasicMaterial({
          color: country.pinColor,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.9
        })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.04;

      const stem = new THREE.Mesh(
        new THREE.CylinderGeometry(0.05, 0.05, 0.45, 8),
        new THREE.MeshBasicMaterial({ color: 0xffffff })
      );
      stem.position.y = 0.22;

      const head = new THREE.Mesh(
        new THREE.SphereGeometry(0.24, 14, 12),
        new THREE.MeshLambertMaterial({
          color: country.pinColor,
          emissive: country.pinColor,
          emissiveIntensity: 0.45
        })
      );
      head.position.y = 0.5;
      head.userData.countryId = country.id;

      // 加大隱形點擊球讓手機/平板更好點擊！
      const hitSphere = new THREE.Mesh(
        new THREE.SphereGeometry(0.68, 10, 8),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      hitSphere.position.y = 0.55;
      hitSphere.userData.countryId = country.id;

      const label = createPinLabel(country);
      label.position.set(0, 1.15, 0);
      label.userData.countryId = country.id;

      pinGroup.add(ring, stem, head, hitSphere, label);
      globePivot.add(pinGroup);

      pinClickTargets.push(hitSphere, head, label);
      pinMeshes.push({ country, ring, head });
    });

    // 預設朝向亞洲（臺灣 / 日本方向）
    // 計算讓指定 (lat, lon) 轉到 +Z 鏡頭前的歐拉角
    function getTargetRotationFor(lat, lon) {
      // 在我們的座標系，+Z 鏡頭看向原點。
      // 將 (lat, lon) 轉到 +Z：
      const p = latLonToVec3(lat, lon, 1);
      const rotY = Math.atan2(p.x, p.z);
      const rotX = Math.asin(Math.max(-0.85, Math.min(0.85, p.y)));
      return { rotX: rotX * 0.85, rotY: -rotY };
    }

    const initialRot = getTargetRotationFor(25, 121);
    globePivot.rotation.y = initialRot.rotY;
    globePivot.rotation.x = initialRot.rotX;

    return {
      globePivot,
      earthMesh,
      pinClickTargets,
      pinMeshes,
      getTargetRotationFor,
      update(dt, elapsed) {
        stars.rotation.y += dt * 0.015;
        pinMeshes.forEach((p, idx) => {
          const s = 1 + Math.sin(elapsed * 3.2 + idx) * 0.16;
          p.ring.scale.set(s, s, 1);
        });
      }
    };
  }

  window.TravelGlobe = {
    GLOBE_RADIUS,
    latLonToVec3,
    buildGlobeScene
  };
})();
