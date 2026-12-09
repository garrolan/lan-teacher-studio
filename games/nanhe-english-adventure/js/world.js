/* =========================================================
   js/world.js — Procedural Low-Poly 3D Nanhe Elementary School
   Faithfully modeled after 南和國小校園平面圖V2.png
   ========================================================= */

window.NanheWorld = (function () {
  function makeSignSprite(text, bg = '#ffffff', fg = '#14532d', border = '#2e9e5b', scaleX = 6.5, scaleY = 1.8) {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 140;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = bg;
    roundRect(ctx, 8, 8, 496, 124, 28);
    ctx.fill();
    ctx.lineWidth = 10;
    ctx.strokeStyle = border;
    ctx.stroke();

    ctx.fillStyle = fg;
    ctx.font = 'bold 42px "Microsoft JhengHei", "PingFang TC", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const lines = text.split('\n');
    if (lines.length === 1) {
      ctx.fillText(lines[0], 256, 72);
    } else {
      ctx.font = 'bold 38px "Microsoft JhengHei", sans-serif';
      ctx.fillText(lines[0], 256, 48);
      ctx.font = 'bold 28px "Segoe UI", sans-serif';
      ctx.fillStyle = '#0284c7';
      ctx.fillText(lines[1], 256, 95);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: true });
    const sprite = new THREE.Sprite(mat);
    sprite.scale.set(scaleX, scaleY, 1);
    return sprite;
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function createLowPolyTree(x, z, scale = 1, tint = 0x4caf50) {
    const g = new THREE.Group();
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32 * scale, 0.48 * scale, 2.6 * scale, 6),
      new THREE.MeshLambertMaterial({ color: 0x8d5524 })
    );
    trunk.position.y = 1.3 * scale;
    trunk.castShadow = true;
    g.add(trunk);

    const crown1 = new THREE.Mesh(
      new THREE.DodecahedronGeometry(1.7 * scale, 0),
      new THREE.MeshLambertMaterial({ color: tint, flatShading: true })
    );
    crown1.position.y = 3.3 * scale;
    crown1.castShadow = true;
    g.add(crown1);

    const crown2 = new THREE.Mesh(
      new THREE.DodecahedronGeometry(1.25 * scale, 0),
      new THREE.MeshLambertMaterial({ color: 0x66bb6a, flatShading: true })
    );
    crown2.position.set(0.5 * scale, 4.3 * scale, 0.3 * scale);
    crown2.castShadow = true;
    g.add(crown2);

    g.position.set(x, 0, z);
    return g;
  }

  function createCharacter(options) {
    const {
      shirtColor = 0x2e9e5b,
      pantsColor = 0x1e3a8a,
      skinColor = 0xffdbac,
      hairColor = 0x2c1e16,
      hasCap = false,
      capColor = 0xf59e0b,
      hasBackpack = false,
      longHair = false,
      backpackColor = 0xf97316
    } = options || {};

    const root = new THREE.Group();

    // Legs
    const legGeo = new THREE.BoxGeometry(0.32, 0.72, 0.32);
    const legMat = new THREE.MeshLambertMaterial({ color: pantsColor });
    const leftLeg = new THREE.Mesh(legGeo, legMat);
    leftLeg.position.set(-0.22, 0.36, 0);
    leftLeg.castShadow = true;
    const rightLeg = new THREE.Mesh(legGeo, legMat);
    rightLeg.position.set(0.22, 0.36, 0);
    rightLeg.castShadow = true;
    root.add(leftLeg, rightLeg);

    // Torso
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(0.82, 0.92, 0.48),
      new THREE.MeshLambertMaterial({ color: shirtColor })
    );
    body.position.y = 1.18;
    body.castShadow = true;
    root.add(body);

    // Arms
    const armGeo = new THREE.BoxGeometry(0.24, 0.74, 0.24);
    const armMat = new THREE.MeshLambertMaterial({ color: shirtColor });
    const leftArm = new THREE.Mesh(armGeo, armMat);
    leftArm.position.set(-0.56, 1.16, 0);
    leftArm.castShadow = true;
    const rightArm = new THREE.Mesh(armGeo, armMat);
    rightArm.position.set(0.56, 1.16, 0);
    rightArm.castShadow = true;
    root.add(leftArm, rightArm);

    // Head
    const head = new THREE.Mesh(
      new THREE.BoxGeometry(0.68, 0.68, 0.68),
      new THREE.MeshLambertMaterial({ color: skinColor })
    );
    head.position.y = 2.02;
    head.castShadow = true;
    root.add(head);

    // Eyes
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x111827 });
    const leftEye = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.11, 0.04), eyeMat);
    leftEye.position.set(-0.15, 2.05, 0.35);
    const rightEye = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.11, 0.04), eyeMat);
    rightEye.position.set(0.15, 2.05, 0.35);
    root.add(leftEye, rightEye);

    // Hair
    const hair = new THREE.Mesh(
      new THREE.BoxGeometry(0.74, 0.28, 0.74),
      new THREE.MeshLambertMaterial({ color: hairColor })
    );
    hair.position.y = 2.34;
    root.add(hair);

    if (longHair) {
      const longHairMat = new THREE.MeshLambertMaterial({color: hairColor});
      const back = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.65, 0.20), longHairMat);
      back.position.set(0, 2.04, -0.32);
      const ponytail = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.52, 0.23), longHairMat);
      ponytail.position.set(0, 1.81, -0.47);
      const ribbon = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, 0.18), new THREE.MeshLambertMaterial({color: 0xfbbf24}));
      ribbon.position.set(0, 2.06, -0.48);
      root.add(back, ponytail, ribbon);
    }

    if (hasCap) {
      const cap = new THREE.Mesh(
        new THREE.CylinderGeometry(0.42, 0.44, 0.24, 8),
        new THREE.MeshLambertMaterial({ color: capColor })
      );
      cap.position.y = 2.52;
      const brim = new THREE.Mesh(
        new THREE.BoxGeometry(0.54, 0.07, 0.34),
        new THREE.MeshLambertMaterial({ color: capColor })
      );
      brim.position.set(0, 2.42, 0.36);
      root.add(cap, brim);
    }

    if (hasBackpack) {
      const pack = new THREE.Mesh(
        new THREE.BoxGeometry(0.62, 0.66, 0.28),
        new THREE.MeshLambertMaterial({ color: backpackColor })
      );
      pack.position.set(0, 1.2, -0.36);
      pack.castShadow = true;
      root.add(pack);
    }

    root.userData.parts = { leftLeg, rightLeg, leftArm, rightArm };
    return root;
  }

  function createButterflyMesh(wingColor = 0x38bdf8, scale = 1) {
    const g = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08 * scale, 0.08 * scale, 0.7 * scale, 6),
      new THREE.MeshLambertMaterial({ color: 0x1f2937 })
    );
    body.rotation.x = Math.PI / 2;
    g.add(body);

    // Antennae
    const antMat = new THREE.MeshBasicMaterial({ color: 0x111827 });
    [-1, 1].forEach(side => {
      const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.02 * scale, 0.02 * scale, 0.38 * scale, 4), antMat);
      ant.position.set(side * 0.1 * scale, 0.12 * scale, 0.42 * scale);
      ant.rotation.x = Math.PI / 4;
      ant.rotation.z = -side * 0.35;
      g.add(ant);
    });

    const wingMat = new THREE.MeshLambertMaterial({ color: wingColor, side: THREE.DoubleSide });
    const leftWing = new THREE.Mesh(new THREE.PlaneGeometry(0.75 * scale, 0.65 * scale), wingMat);
    leftWing.position.set(-0.38 * scale, 0.05 * scale, 0);
    leftWing.rotation.x = -Math.PI / 2;

    const rightWing = new THREE.Mesh(new THREE.PlaneGeometry(0.75 * scale, 0.65 * scale), wingMat);
    rightWing.position.set(0.38 * scale, 0.05 * scale, 0);
    rightWing.rotation.x = -Math.PI / 2;

    g.add(leftWing, rightWing);
    g.userData = { leftWing, rightWing, phase: Math.random() * Math.PI * 2 };
    return g;
  }

  function createCollectibleMesh(itemId, x, y, z) {
    const itemDef = window.NanheData.ITEMS[itemId];
    const g = new THREE.Group();
    const color = itemDef ? itemDef.color : 0xfacc15;

    if (itemId.includes('book') || itemId === 'notebook') {
      const book = new THREE.Mesh(
        new THREE.BoxGeometry(0.65, 0.18, 0.85),
        new THREE.MeshLambertMaterial({ color })
      );
      const pages = new THREE.Mesh(
        new THREE.BoxGeometry(0.6, 0.14, 0.8),
        new THREE.MeshLambertMaterial({ color: 0xffffff })
      );
      pages.position.x = 0.04;
      g.add(book, pages);
    } else if (itemId.includes('flower')) {
      const stem = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06, 0.06, 0.7, 5),
        new THREE.MeshLambertMaterial({ color: 0x22c55e })
      );
      stem.position.y = 0.35;
      g.add(stem);
      const center = new THREE.Mesh(
        new THREE.SphereGeometry(0.18, 6, 6),
        new THREE.MeshLambertMaterial({ color: 0x92400e })
      );
      center.position.y = 0.74;
      g.add(center);
      const petalMat = new THREE.MeshLambertMaterial({ color });
      for (let i = 0; i < 6; i++) {
        const angle = (i / 6) * Math.PI * 2;
        const p = new THREE.Mesh(new THREE.SphereGeometry(0.18, 6, 6), petalMat);
        p.position.set(Math.cos(angle) * 0.25, 0.74, Math.sin(angle) * 0.25);
        p.scale.y = 0.45;
        g.add(p);
      }
    } else if (itemId === 'carrot') {
      const root = new THREE.Mesh(
        new THREE.ConeGeometry(0.22, 0.75, 6),
        new THREE.MeshLambertMaterial({ color: 0xf97316 })
      );
      root.rotation.x = Math.PI;
      root.position.y = 0.4;
      const leaves = new THREE.Mesh(
        new THREE.ConeGeometry(0.24, 0.4, 5),
        new THREE.MeshLambertMaterial({ color: 0x22c55e })
      );
      leaves.position.y = 0.85;
      g.add(root, leaves);
    } else if (itemId === 'tomato') {
      const fruit = new THREE.Mesh(
        new THREE.SphereGeometry(0.32, 8, 8),
        new THREE.MeshLambertMaterial({ color: 0xef4444 })
      );
      fruit.position.y = 0.35;
      const top = new THREE.Mesh(
        new THREE.ConeGeometry(0.15, 0.18, 5),
        new THREE.MeshLambertMaterial({ color: 0x16a34a })
      );
      top.position.y = 0.68;
      g.add(fruit, top);
    } else if (itemId === 'cabbage') {
      const cab = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.42, 0),
        new THREE.MeshLambertMaterial({ color: 0x4ade80, flatShading: true })
      );
      cab.position.y = 0.38;
      g.add(cab);
    } else if (itemId === 'pencil') {
      const shaft = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.08, 0.9, 6),
        new THREE.MeshLambertMaterial({ color: 0xfacc15 })
      );
      shaft.rotation.z = Math.PI / 2;
      const tip = new THREE.Mesh(
        new THREE.ConeGeometry(0.08, 0.22, 6),
        new THREE.MeshLambertMaterial({ color: 0x1f2937 })
      );
      tip.rotation.z = -Math.PI / 2;
      tip.position.x = 0.55;
      g.add(shaft, tip);
    } else if (itemId === 'ruler') {
      const ruler = new THREE.Mesh(
        new THREE.BoxGeometry(1.0, 0.08, 0.24),
        new THREE.MeshLambertMaterial({ color: 0x38bdf8 })
      );
      g.add(ruler);
    } else {
      // Medical items / eraser
      const box = new THREE.Mesh(
        new THREE.BoxGeometry(0.6, 0.36, 0.45),
        new THREE.MeshLambertMaterial({ color })
      );
      box.position.y = 0.25;
      g.add(box);
    }

    // Glowing halo ring underneath
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.42, 0.56, 16),
      new THREE.MeshBasicMaterial({ color: 0xfef08a, side: THREE.DoubleSide, transparent: true, opacity: 0.78 })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.05;
    g.add(ring);

    const label = makeSignSprite(itemDef ? itemDef.en : itemId, '#fffbeb', '#1e293b', '#f59e0b', 2.8, 0.82);
    label.position.y = 1.45;
    g.add(label);

    g.position.set(x, y, z);
    g.userData = {
      isCollectible: true,
      itemId,
      baseY: y,
      collected: false,
      phase: Math.random() * Math.PI * 2
    };
    return g;
  }

  function buildCampus(scene) {
    const colliders = []; // { minX, maxX, minZ, maxZ }
    const npcs = [];
    const collectibles = [];
    const butterflies = [];
    const clouds = [];

    function addSolidBox(w, h, d, x, y, z, color, addCollider = true) {
      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(w, h, d),
        new THREE.MeshLambertMaterial({ color })
      );
      mesh.position.set(x, y, z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      scene.add(mesh);
      if (addCollider) {
        colliders.push({ minX: x - w / 2, maxX: x + w / 2, minZ: z - d / 2, maxZ: z + d / 2 });
      }
      return mesh;
    }

    // ---------- Lighting & Sky ----------
    scene.background = new THREE.Color(0x8fd3f4);
    scene.fog = new THREE.Fog(0xb9e5fb, 95, 195);

    const hemi = new THREE.HemisphereLight(0xffffff, 0x77b255, 0.85);
    hemi.position.set(0, 60, 0);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xfff7e6, 0.9);
    sun.position.set(45, 70, 50);
    sun.castShadow = true;
    sun.shadow.mapSize.width = 2048;
    sun.shadow.mapSize.height = 2048;
    sun.shadow.camera.near = 10;
    sun.shadow.camera.far = 200;
    const dCam = 85;
    sun.shadow.camera.left = -dCam;
    sun.shadow.camera.right = dCam;
    sun.shadow.camera.top = dCam;
    sun.shadow.camera.bottom = -dCam;
    scene.add(sun);

    // Floating Low-Poly Clouds
    for (let i = 0; i < 10; i++) {
      const cg = new THREE.Group();
      const cMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
      for (let j = 0; j < 3; j++) {
        const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(2.6 + Math.random() * 1.6, 0), cMat);
        puff.position.set((j - 1) * 2.5, Math.random() * 0.8, (Math.random() - 0.5) * 1.5);
        cg.add(puff);
      }
      cg.position.set(-70 + i * 16, 30 + (i % 3) * 4, -45 + (i % 4) * 26);
      scene.add(cg);
      clouds.push(cg);
    }

    // ---------- Ground Base ----------
    const baseGrass = new THREE.Mesh(
      new THREE.PlaneGeometry(210, 170),
      new THREE.MeshLambertMaterial({ color: 0x88c96b })
    );
    baseGrass.rotation.x = -Math.PI / 2;
    baseGrass.receiveShadow = true;
    scene.add(baseGrass);

    // Paved Campus Plaza (Warm sandstone tiles matching floor plan)
    const plaza = new THREE.Mesh(
      new THREE.PlaneGeometry(142, 98),
      new THREE.MeshLambertMaterial({ color: 0xd8cbb2 })
    );
    plaza.rotation.x = -Math.PI / 2;
    plaza.position.set(0, 0.02, 2);
    plaza.receiveShadow = true;
    scene.add(plaza);

    // Perimeter low walls
    addSolidBox(62, 1.4, 0.8, -39, 0.7, 50, 0xd4c7b0);
    addSolidBox(62, 1.4, 0.8, 39, 0.7, 50, 0xd4c7b0);
    addSolidBox(146, 1.6, 0.8, 0, 0.8, -47, 0xd4c7b0);
    addSolidBox(0.8, 1.6, 98, -73, 0.8, 2, 0xd4c7b0);
    addSolidBox(0.8, 1.6, 98, 73, 0.8, 2, 0xd4c7b0);

    // ---------- South Road & School Gate (校門口) ----------
    const road = new THREE.Mesh(
      new THREE.PlaneGeometry(180, 12),
      new THREE.MeshLambertMaterial({ color: 0x64748b })
    );
    road.rotation.x = -Math.PI / 2;
    road.position.set(0, 0.03, 56);
    scene.add(road);

    // Crosswalk stripes
    for (let i = -3; i <= 3; i++) {
      const stripe = new THREE.Mesh(
        new THREE.PlaneGeometry(1.1, 5.5),
        new THREE.MeshBasicMaterial({ color: 0xffffff })
      );
      stripe.rotation.x = -Math.PI / 2;
      stripe.position.set(i * 2.0, 0.05, 55.5);
      scene.add(stripe);
    }

    // Gate Pillars & Sign
    addSolidBox(1.8, 4.4, 1.8, -7.2, 2.2, 50, 0xb08968);
    addSolidBox(1.8, 4.4, 1.8, 7.2, 2.2, 50, 0xb08968);
    const gateSign = makeSignSprite('南和國小 校門口\nNanhe School Gate', '#fffbeb', '#14532d', '#d97706', 6.4, 1.7);
    gateSign.position.set(0, 7.4, 50);
    scene.add(gateSign);

    // ---------- Roundabout (圓環) & Front Courtyard (前庭) ----------
    const roundaboutRim = new THREE.Mesh(
      new THREE.CylinderGeometry(6.8, 7.1, 0.45, 24),
      new THREE.MeshLambertMaterial({ color: 0xd6cbb8 })
    );
    roundaboutRim.position.set(0, 0.22, 33);
    roundaboutRim.receiveShadow = true;
    scene.add(roundaboutRim);

    const roundaboutGrass = new THREE.Mesh(
      new THREE.CylinderGeometry(5.8, 5.8, 0.52, 24),
      new THREE.MeshLambertMaterial({ color: 0x5cb85c })
    );
    roundaboutGrass.position.set(0, 0.27, 33);
    scene.add(roundaboutGrass);
    colliders.push({ minX: -5.2, maxX: 5.2, minZ: 27.8, maxZ: 38.2 });

    // Roundabout flowers
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      const fl = new THREE.Mesh(
        new THREE.SphereGeometry(0.45, 6, 6),
        new THREE.MeshLambertMaterial({ color: i % 2 === 0 ? 0xfacc15 : 0xf97316 })
      );
      fl.position.set(Math.cos(a) * 4.5, 0.72, 33 + Math.sin(a) * 4.5);
      scene.add(fl);
    }

    // Left & Right Front Courtyard Lawns (前庭)
    [-22, 22].forEach(cx => {
      const lawn = new THREE.Mesh(
        new THREE.CylinderGeometry(11, 11, 0.14, 20),
        new THREE.MeshLambertMaterial({ color: 0x6ec05b })
      );
      lawn.scale.set(1.3, 1, 0.85);
      lawn.position.set(cx, 0.08, 35);
      lawn.receiveShadow = true;
      scene.add(lawn);
      scene.add(createLowPolyTree(cx - 5, 33, 1.15));
      scene.add(createLowPolyTree(cx + 6, 37, 1.0));
    });

    // Giant Banyan Tree (大榕樹 at SE corner)
    const banyanBase = new THREE.Mesh(
      new THREE.CylinderGeometry(4.8, 5.2, 0.55, 16),
      new THREE.MeshLambertMaterial({ color: 0xc2b280 })
    );
    banyanBase.position.set(57, 0.28, 37);
    scene.add(banyanBase);
    scene.add(createLowPolyTree(57, 37, 2.35, 0x2e7d32));
    colliders.push({ minX: 54, maxX: 60, minZ: 34, maxZ: 40 });

    // ---------- MAIN SCHOOL BUILDING (Open-Front Walkable Rooms!) ----------
    // Floor slab for main school building
    const mainFloor = new THREE.Mesh(
      new THREE.BoxGeometry(96, 0.2, 20),
      new THREE.MeshLambertMaterial({ color: 0xfef3c7 })
    );
    mainFloor.position.set(0, 0.1, 12);
    mainFloor.receiveShadow = true;
    scene.add(mainFloor);

    // Central Corridor (中廊) — Open walkway right down the center (x = -4..4, z = 2..22)
    const corridorFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(8, 22),
      new THREE.MeshLambertMaterial({ color: 0xf1f5f9 })
    );
    corridorFloor.rotation.x = -Math.PI / 2;
    corridorFloor.position.set(0, 0.22, 12);
    scene.add(corridorFloor);

    // Overhead Central Corridor Roof Arch
    addSolidBox(10, 0.6, 20, 0, 5.2, 12, 0xf59e0b, false);
    const corSign = makeSignSprite('中廊\nCentral Corridor', '#fffbeb', '#1e3a8a', '#3b82f6', 6.5, 1.8);
    corSign.position.set(0, 6.8, 21);
    scene.add(corSign);

    // --- 1F West: 健康中心 (Health Center) at x = -41, z = 18 ---
    addSolidBox(11, 4.2, 0.4, -41, 2.1, 13.5, 0xfce7f3); // back wall
    addSolidBox(0.4, 4.2, 8.5, -46.5, 2.1, 17.8, 0xfbcfe8); // left wall
    addSolidBox(11.4, 0.4, 9, -41, 4.3, 17.8, 0xf472b6, false); // roof
    // Health Center Bed & Cross
    addSolidBox(2.4, 0.8, 1.4, -43.8, 0.5, 15.8, 0xffffff, false);
    addSolidBox(2.0, 0.3, 1.3, -43.8, 0.95, 15.8, 0x93c5fd, false);
    const hcSign = makeSignSprite('健康中心 🏥\nHealth Center', '#fff1f2', '#be123c', '#f43f5e', 6.5, 1.8);
    hcSign.position.set(-41, 5.8, 21.5);
    scene.add(hcSign);

    // Decorative 電腦教室 & 一甲/二甲 blocks between Health Center and Corridor
    addSolidBox(28, 4.2, 8.5, -20, 2.1, 17.8, 0xfde68a);
    addSolidBox(28.4, 0.4, 9, -20, 4.3, 17.8, 0xd97706, false);
    const c1Sign = makeSignSprite('一甲・二甲・電腦教室', '#fffbeb', '#78350f', '#d97706', 6.0, 1.4);
    c1Sign.position.set(-20, 5.6, 21.5);
    scene.add(c1Sign);

    // --- 1F East: 教室 (Classroom 三甲/四甲) at x = 20, z = 18 (Walk-in Open Front!) ---
    addSolidBox(14, 4.2, 0.4, 20, 2.1, 13.5, 0xfef9c3); // back wall
    addSolidBox(0.4, 4.2, 8.5, 13, 2.1, 17.8, 0xfde68a); // left wall
    addSolidBox(0.4, 4.2, 8.5, 27, 2.1, 17.8, 0xfde68a); // right wall
    addSolidBox(14.4, 0.4, 9, 20, 4.3, 17.8, 0xea580c, false); // roof
    // Chalkboard inside classroom
    addSolidBox(6.5, 2.0, 0.15, 20, 2.4, 13.8, 0x166534, false);
    // Desks inside classroom
    [-3.5, 0, 3.5].forEach(dx => {
      addSolidBox(2.0, 0.9, 1.2, 20 + dx, 0.55, 17.2, 0xd4a373, false);
    });
    const clsSign = makeSignSprite('教室 (三甲/四甲) ✏️\nClassroom', '#fffbeb', '#9a3412', '#f97316', 6.8, 1.8);
    clsSign.position.set(20, 5.8, 21.5);
    scene.add(clsSign);

    // Decorative 五甲/六甲/廁所 East end
    addSolidBox(16, 4.2, 8.5, 36, 2.1, 17.8, 0xfde68a);
    addSolidBox(16.4, 0.4, 9, 36, 4.3, 17.8, 0xd97706, false);

    // --- North Row of Main Building: 圖書室 (Library) at x = -11, z = 6 (Walk-in Open North/East!) ---
    addSolidBox(13, 4.4, 0.4, -11, 2.2, 11.8, 0xe0f2fe); // south wall
    addSolidBox(0.4, 4.4, 9.5, -17.5, 2.2, 7.0, 0xbae6fd); // west wall
    addSolidBox(13.4, 0.45, 10, -11, 4.5, 7.0, 0x0284c7, false); // roof
    // Bookshelves in Library
    [-15, -11, -7.5].forEach(bx => {
      addSolidBox(2.2, 2.6, 0.8, bx, 1.4, 10.6, 0x92400e, false);
    });
    // Reading table
    addSolidBox(4.0, 0.9, 2.2, -11, 0.55, 6.2, 0xf59e0b, false);
    const libSign = makeSignSprite('圖書室 📚\nLibrary', '#f0f9ff', '#0369a1', '#0284c7', 6.2, 1.8);
    libSign.position.set(-11, 6.0, 3.0);
    scene.add(libSign);

    // Decorative 美術教室 & 視聽教室 West of Library
    addSolidBox(26, 4.4, 9.5, -31.5, 2.2, 7.0, 0xfecdd3);
    addSolidBox(26.4, 0.45, 10, -31.5, 4.5, 7.0, 0xe11d48, false);

    // --- North-East Row: 活動中心 (Activity Center) at x = 24, z = 6 (Walk-in Grand Hall!) ---
    addSolidBox(28, 5.2, 0.4, 24, 2.6, 11.8, 0xfef08a); // south wall
    addSolidBox(0.4, 5.2, 9.5, 38, 2.6, 7.0, 0xfde047); // east wall
    addSolidBox(28.4, 0.5, 10, 24, 5.3, 7.0, 0xd97706, false); // roof
    // Stage & Red Curtains inside Activity Center
    addSolidBox(14, 0.8, 3.6, 24, 0.5, 9.5, 0xb45309, false);
    addSolidBox(1.4, 3.8, 0.6, 17.5, 2.3, 9.2, 0xdc2626, false);
    addSolidBox(1.4, 3.8, 0.6, 30.5, 2.3, 9.2, 0xdc2626, false);
    // Podium
    addSolidBox(1.0, 1.3, 0.8, 24, 1.45, 8.6, 0x78350f, false);
    const actSign = makeSignSprite('活動中心 🎤\nActivity Center', '#fefce8', '#854d0e', '#eab308', 7.2, 1.9);
    actSign.position.set(24, 6.8, 3.0);
    scene.add(actSign);

    // --- West Wing: 校長室 & 辦公室 (Principal & Office) ---
    addSolidBox(9, 4.6, 20, -44, 2.3, -10, 0xfef3c7);
    addSolidBox(9.4, 0.45, 20.5, -44, 4.7, -10, 0xb45309, false);
    const offSign = makeSignSprite('校長室・辦公室\nAdmin Building', '#fffbeb', '#78350f', '#d97706', 6.0, 1.5);
    offSign.position.set(-44, 6.2, -10);
    scene.add(offSign);

    // Oval Flower Garden (花園) next to Admin Building
    const gardenBed = new THREE.Mesh(
      new THREE.CylinderGeometry(5.2, 5.4, 0.35, 16),
      new THREE.MeshLambertMaterial({ color: 0x4ade80 })
    );
    gardenBed.scale.set(1.5, 1, 0.65);
    gardenBed.position.set(-26, 0.18, -2);
    scene.add(gardenBed);

    // ---------- EAST SIDE: 蝴蝶館 (Butterfly Pavilion) at (58, 18) ----------
    const bpFloor = new THREE.Mesh(
      new THREE.BoxGeometry(14, 0.25, 12),
      new THREE.MeshLambertMaterial({ color: 0xfdf4ff })
    );
    bpFloor.position.set(58, 0.12, 18);
    scene.add(bpFloor);
    // Corner pillars + pastel roof (open pavilion)
    [[52, 13], [64, 13], [52, 23], [64, 23]].forEach(([px, pz]) => {
      addSolidBox(0.5, 4.6, 0.5, px, 2.3, pz, 0xc084fc);
    });
    addSolidBox(14.2, 0.4, 12.2, 58, 4.7, 18, 0xa855f7, false);
    // Giant Butterfly Model on Pedestal!
    addSolidBox(2.2, 1.1, 2.2, 58, 0.65, 18, 0xfef08a, false);
    const giantButterfly = createButterflyMesh(0x38bdf8, 3.0);
    giantButterfly.position.set(58, 2.1, 18);
    giantButterfly.rotation.x = 0.25;
    scene.add(giantButterfly);
    butterflies.push({ mesh: giantButterfly, giant: true, basePos: new THREE.Vector3(58, 2.1, 18) });

    const bpSign = makeSignSprite('蝴蝶館 🦋\nButterfly Pavilion', '#faf5ff', '#7e22ce', '#a855f7', 7.2, 1.9);
    bpSign.position.set(58, 6.3, 18);
    scene.add(bpSign);

    // ---------- EAST SIDE: 和童農場 (Hetong Farm) at (58, 4) ----------
    const farmGround = new THREE.Mesh(
      new THREE.BoxGeometry(15, 0.16, 13),
      new THREE.MeshLambertMaterial({ color: 0xd9f99d })
    );
    farmGround.position.set(58, 0.08, 4);
    scene.add(farmGround);
    // Raised wooden soil beds
    [0, 4, 8].forEach(zOff => {
      addSolidBox(11, 0.55, 2.2, 58, 0.3, zOff, 0x7c4a21, false);
    });
    const farmSign = makeSignSprite('和童農場 🥕\nHetong Farm', '#f7fee7', '#3f6212', '#65a30d', 6.8, 1.8);
    farmSign.position.set(58, 4.6, 4);
    scene.add(farmSign);

    // Decorative 廚房 (Kitchen) north of Farm
    addSolidBox(12, 4.0, 11, 58, 2.0, -12, 0xfef9c3);
    addSolidBox(12.4, 0.4, 11.4, 58, 4.1, -12, 0xeab308, false);
    const kitSign = makeSignSprite('廚房\nKitchen', '#fffbeb', '#854d0e', '#eab308', 4.5, 1.3);
    kitSign.position.set(58, 5.5, -12);
    scene.add(kitSign);

    // Decorative 遊戲器材區 (Slide & Playground Set) at (43, -12)
    const playPad = new THREE.Mesh(
      new THREE.CylinderGeometry(6.5, 6.5, 0.12, 16),
      new THREE.MeshLambertMaterial({ color: 0xbae6fd })
    );
    playPad.position.set(43, 0.08, -12);
    scene.add(playPad);
    addSolidBox(2.4, 2.8, 2.4, 43, 1.4, -12, 0xfacc15, false);
    const slideRoof = new THREE.Mesh(
      new THREE.ConeGeometry(2.2, 1.6, 4),
      new THREE.MeshLambertMaterial({ color: 0xef4444 })
    );
    slideRoof.position.set(43, 3.6, -12);
    slideRoof.rotation.y = Math.PI / 4;
    scene.add(slideRoof);
    const slideRamp = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 0.18, 3.6),
      new THREE.MeshLambertMaterial({ color: 0x3b82f6 })
    );
    slideRamp.position.set(43, 1.1, -9.5);
    slideRamp.rotation.x = 0.55;
    scene.add(slideRamp);

    // Decorative 水生池 (Aquatic Pond) at (55, -30)
    addSolidBox(15, 0.6, 12, 55, 0.3, -30, 0x94a3b8, false);
    const pondWater = new THREE.Mesh(
      new THREE.PlaneGeometry(13.5, 10.5),
      new THREE.MeshLambertMaterial({ color: 0x38bdf8 })
    );
    pondWater.rotation.x = -Math.PI / 2;
    pondWater.position.set(55, 0.62, -30);
    scene.add(pondWater);
    const pondSign = makeSignSprite('水生池\nAquatic Pond', '#f0f9ff', '#0369a1', '#0284c7', 5.2, 1.4);
    pondSign.position.set(55, 3.2, -30);
    scene.add(pondSign);

    // ---------- SOUTHWEST: 蝴蝶生態園 (Butterfly Ecological Garden) at (-62, 36) ----------
    const bgGrass = new THREE.Mesh(
      new THREE.BoxGeometry(15, 0.14, 18),
      new THREE.MeshLambertMaterial({ color: 0x4ade80 })
    );
    bgGrass.position.set(-62, 0.08, 36);
    scene.add(bgGrass);
    // Low decorative wooden posts around Butterfly Garden
    for (let z = 28; z <= 44; z += 4) {
      addSolidBox(0.3, 1.1, 0.3, -69, 0.55, z, 0x92400e, false);
    }
    const bgSign = makeSignSprite('蝴蝶生態園 🌼\nButterfly Garden', '#f0fdf4', '#166534', '#22c55e', 7.2, 1.9);
    bgSign.position.set(-62, 4.6, 36);
    scene.add(bgSign);

    // Decorative 里民活動中心 & Parking Lot on West
    addSolidBox(8.5, 3.6, 11, -48, 1.8, 38, 0xfef3c7);
    addSolidBox(9.0, 0.4, 11.4, -48, 3.8, 38, 0xb45309, false);
    const parkLot = new THREE.Mesh(
      new THREE.PlaneGeometry(16, 11),
      new THREE.MeshLambertMaterial({ color: 0x475569 })
    );
    parkLot.rotation.x = -Math.PI / 2;
    parkLot.position.set(-59, 0.05, 19);
    scene.add(parkLot);

    // ---------- NORTH: 下操場 (Lower Playground) at (0, -13) ----------
    const court = new THREE.Mesh(
      new THREE.PlaneGeometry(66, 18),
      new THREE.MeshLambertMaterial({ color: 0x2f9e6b })
    );
    court.rotation.x = -Math.PI / 2;
    court.position.set(0, 0.06, -13);
    court.receiveShadow = true;
    scene.add(court);

    // Court white border & center circle
    const centerRing = new THREE.Mesh(
      new THREE.RingGeometry(3.4, 3.7, 28),
      new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide })
    );
    centerRing.rotation.x = -Math.PI / 2;
    centerRing.position.set(0, 0.08, -13);
    scene.add(centerRing);

    // Two terracotta basketball keys & hoops
    [-28, 28].forEach(kx => {
      const key = new THREE.Mesh(
        new THREE.PlaneGeometry(7, 6),
        new THREE.MeshLambertMaterial({ color: 0xd96b43 })
      );
      key.rotation.x = -Math.PI / 2;
      key.position.set(kx, 0.07, -13);
      scene.add(key);

      // Hoop pole & backboard
      const poleX = kx > 0 ? 32 : -32;
      addSolidBox(0.35, 4.2, 0.35, poleX, 2.1, -13, 0x334155, false);
      addSolidBox(0.18, 1.4, 2.2, poleX + (kx > 0 ? -0.4 : 0.4), 3.6, -13, 0xffffff, false);
    });

    const pgSign = makeSignSprite('下操場 ⚽\nLower Playground', '#f0fdf4', '#14532d', '#16a34a', 7.2, 1.9);
    pgSign.position.set(0, 5.2, -21);
    scene.add(pgSign);

    // Bouncing 3D Basketball for Playground Action Mission!
    const basketball = new THREE.Mesh(
      new THREE.SphereGeometry(0.52, 12, 12),
      new THREE.MeshLambertMaterial({ color: 0xf97316 })
    );
    basketball.position.set(5, 0.8, -13);
    basketball.castShadow = true;
    basketball.userData = { isBall: true };
    scene.add(basketball);

    // ---------- NORTHMOST: 階梯 & 上操場 (Upper Track Field) ----------
    addSolidBox(44, 1.2, 3.2, 0, 0.6, -24.5, 0xe2e8f0, false);
    const upperTrack = new THREE.Mesh(
      new THREE.PlaneGeometry(76, 15),
      new THREE.MeshLambertMaterial({ color: 0xd9534f })
    );
    upperTrack.rotation.x = -Math.PI / 2;
    upperTrack.position.set(0, 1.22, -35);
    scene.add(upperTrack);
    const upperGrass = new THREE.Mesh(
      new THREE.PlaneGeometry(60, 9.5),
      new THREE.MeshLambertMaterial({ color: 0x6ec05b })
    );
    upperGrass.rotation.x = -Math.PI / 2;
    upperGrass.position.set(0, 1.25, -35);
    scene.add(upperGrass);
    const upSign = makeSignSprite('上操場\nUpper Track', '#fff1f2', '#991b1b', '#ef4444', 5.8, 1.5);
    upSign.position.set(0, 4.5, -35);
    scene.add(upSign);

    // Decorative Perimeter Trees
    for (let tx = -64; tx <= 64; tx += 12) {
      scene.add(createLowPolyTree(tx, -45, 1.15));
      if (Math.abs(tx) > 10) scene.add(createLowPolyTree(tx, 48, 0.95));
    }

    // Fluttering Butterflies around Butterfly Pavilion & Butterfly Ecological Garden
    const bfColors = [0xfacc15, 0x38bdf8, 0xf472b6, 0xfb923c, 0xa855f7];
    for (let i = 0; i < 12; i++) {
      const inGarden = i < 6;
      const cx = inGarden ? -62 : 58;
      const cz = inGarden ? 36 : 18;
      const bf = createButterflyMesh(bfColors[i % bfColors.length], 0.9);
      const basePos = new THREE.Vector3(
        cx + (Math.random() - 0.5) * 11,
        1.8 + Math.random() * 1.8,
        cz + (Math.random() - 0.5) * 10
      );
      bf.position.copy(basePos);
      scene.add(bf);
      butterflies.push({ mesh: bf, giant: false, basePos, radius: 1.5 + Math.random() * 2, speed: 0.8 + Math.random() * 0.9 });
    }

    // ---------- SPAWN ALL 10 QUEST NPCs ----------
    const npcConfigs = [
      { questId: 'gate', x: 2.4, z: 42.5, shirt: 0x3b82f6, hair: 0xd97706 },
      { questId: 'corridor', x: 2.8, z: 18, shirt: 0x8b5cf6, hair: 0x1f2937 },
      { questId: 'library', x: -7.5, z: 6.2, shirt: 0x0284c7, hair: 0x451a03 },
      { questId: 'butterfly_pavilion', x: 54.5, z: 18, shirt: 0x9333ea, hair: 0x374151 },
      { questId: 'butterfly_garden', x: -57.5, z: 36, shirt: 0x16a34a, hair: 0x1f2937 },
      { questId: 'farm', x: 53.5, z: 4, shirt: 0x65a30d, hair: 0x9ca3af },
      { questId: 'playground', x: -5, z: -13, shirt: 0xea580c, hair: 0x111827 },
      { questId: 'health_center', x: -38.5, z: 18, shirt: 0xf43f5e, hair: 0x1f2937 },
      { questId: 'classroom', x: 20, z: 15.2, shirt: 0xf59e0b, hair: 0x292524 },
      { questId: 'activity_center', x: 24, z: 7.5, shirt: 0x1e3a8a, hair: 0x4b5563 }
    ];

    npcConfigs.forEach(cfg => {
      const q = window.NanheData.QUESTS[cfg.questId];
      const npc = createCharacter({ shirtColor: cfg.shirt, hairColor: cfg.hair });
      npc.position.set(cfg.x, 0, cfg.z);
      scene.add(npc);

      const tag = makeSignSprite(`${q.npcAvatar} ${q.npcName}`, '#ffffff', '#0f172a', '#2e9e5b', 4.6, 1.2);
      tag.position.y = 3.25;
      npc.add(tag);

      const marker = makeSignSprite('❗ 任務', '#fef08a', '#92400e', '#f59e0b', 2.4, 0.9);
      marker.position.y = 4.35;
      npc.add(marker);

      npc.userData.isNPC = true;
      npc.userData.questId = cfg.questId;
      npc.userData.marker = marker;
      npcs.push(npc);
    });

    const officeGuide = createCharacter({shirtColor: 0x25637b});
    officeGuide.position.set(-39, 0, 1.5);
    const guideTag = makeSignSprite('陳主任 Director Chen', '#ffffff', '#0f172a', '#2e9e5b', 4.6, 1.2);
    guideTag.position.y = 3.25;
    officeGuide.add(guideTag);
    officeGuide.userData.isNPC = true;
    officeGuide.userData.surnameLabel = '陳主任';
    officeGuide.userData.greeting = '陳主任：你好！Welcome to our school! 要找校園任務，可以打開右上角的地圖。';
    scene.add(officeGuide);
    npcs.push(officeGuide);

    // ---------- SPAWN 3D COLLECTIBLE ITEMS IN THEIR ZONES ----------
    const itemSpawns = [
      // Library books
      { itemId: 'blue_book', x: -14.8, y: 0.95, z: 8.2 },
      { itemId: 'red_book', x: -12.2, y: 1.05, z: 6.2 },
      { itemId: 'green_book', x: -9.8, y: 1.05, z: 6.2 },
      { itemId: 'animal_book', x: -14.8, y: 0.95, z: 4.5 },

      // Butterfly Ecological Garden flowers (4 yellow, 2 red, 2 purple)
      { itemId: 'yellow_flower', x: -65, y: 0.15, z: 31 },
      { itemId: 'yellow_flower', x: -61, y: 0.15, z: 34 },
      { itemId: 'yellow_flower', x: -66, y: 0.15, z: 39 },
      { itemId: 'yellow_flower', x: -60, y: 0.15, z: 41 },
      { itemId: 'red_flower', x: -64, y: 0.15, z: 36 },
      { itemId: 'red_flower', x: -59, y: 0.15, z: 31 },
      { itemId: 'purple_flower', x: -66, y: 0.15, z: 34 },
      { itemId: 'purple_flower', x: -62, y: 0.15, z: 43 },

      // Hetong Farm vegetables (carrots, tomatoes, cabbages)
      { itemId: 'carrot', x: 55.5, y: 0.55, z: 0 },
      { itemId: 'carrot', x: 58.5, y: 0.55, z: 0 },
      { itemId: 'carrot', x: 61.5, y: 0.55, z: 0 },
      { itemId: 'tomato', x: 55.5, y: 0.55, z: 4 },
      { itemId: 'tomato', x: 58.5, y: 0.55, z: 4 },
      { itemId: 'tomato', x: 61.5, y: 0.55, z: 4 },
      { itemId: 'cabbage', x: 57, y: 0.55, z: 8 },
      { itemId: 'cabbage', x: 60.5, y: 0.55, z: 8 },

      // Health Center items
      { itemId: 'ice_pack', x: -42.5, y: 0.35, z: 18.8 },
      { itemId: 'band_aid', x: -40.0, y: 0.35, z: 16.0 },
      { itemId: 'water_bottle', x: -44.2, y: 0.35, z: 18.8 },

      // Classroom stationery on desks
      { itemId: 'pencil', x: 16.5, y: 1.05, z: 17.2 },
      { itemId: 'ruler', x: 20.0, y: 1.05, z: 17.2 },
      { itemId: 'notebook', x: 23.5, y: 1.05, z: 17.2 },
      { itemId: 'eraser', x: 18.2, y: 1.05, z: 19.2 }
    ];

    itemSpawns.forEach(sp => {
      const mesh = createCollectibleMesh(sp.itemId, sp.x, sp.y, sp.z);
      scene.add(mesh);
      collectibles.push(mesh);
    });

    // ---------- Player & Companion Leo ----------
    const player = createCharacter({
      shirtColor: 0x2e9e5b,
      pantsColor: 0x1e3a8a,
      hasCap: true,
      capColor: 0xf59e0b,
      hasBackpack: true
    });
    player.position.set(0, 0, 44.5);
    scene.add(player);

    const leoCompanion = createCharacter({
      shirtColor: 0x3b82f6,
      pantsColor: 0x334155,
      hairColor: 0xd97706
    });
    leoCompanion.position.set(2.4, 0, 42.5);
    leoCompanion.visible = false; // Appears after Gate quest completes!
    const leoTag = makeSignSprite('👦 Leo (小夥伴)', '#eff6ff', '#1d4ed8', '#3b82f6', 4.2, 1.1);
    leoTag.position.y = 3.2;
    leoCompanion.add(leoTag);
    scene.add(leoCompanion);

    // ---------- Golden Waypoint Beacon ----------
    const beaconGroup = new THREE.Group();
    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(1.1, 1.5, 16, 16, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0xfacc15,
        transparent: true,
        opacity: 0.24,
        side: THREE.DoubleSide,
        depthWrite: false
      })
    );
    beam.position.y = 8;
    const beaconRing = new THREE.Mesh(
      new THREE.RingGeometry(1.6, 2.2, 24),
      new THREE.MeshBasicMaterial({ color: 0xfacc15, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
    );
    beaconRing.rotation.x = -Math.PI / 2;
    beaconRing.position.y = 0.16;
    beaconGroup.add(beam, beaconRing);
    beaconGroup.position.set(0, 0, 46);
    scene.add(beaconGroup);

    return {
      player,
      leoCompanion,
      npcs,
      collectibles,
      butterflies,
      clouds,
      basketball,
      beaconGroup,
      colliders,
      makeSignSprite
    };
  }

  function setPlayerAvatar(scene, previous, style) {
    if (style !== 'girl') return previous;
    const model = createCharacter({
      shirtColor: 0x8b5cf6, pantsColor: 0x37306b, hairColor: 0x402718,
      longHair: true, hasBackpack: true, backpackColor: 0x14b8a6
    });
    model.position.copy(previous.position);
    model.quaternion.copy(previous.quaternion);
    scene.remove(previous);
    previous.traverse(mesh => {
      mesh.geometry?.dispose();
      mesh.material?.dispose();
    });
    scene.add(model);
    return model;
  }

  return { buildCampus, setPlayerAvatar };
})();
