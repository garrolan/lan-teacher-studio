/* =========================================================
   js/world.js — Low-Poly 3D Nanhe Elementary School (Hakka Edition)
   Reuses & adapts faithful Nanhe campus layout from existing 3D projects,
   adding Hakka cultural accents, clickable sound objects, glowing sound
   fragments, and playground direction treasure chests.
   ========================================================= */

window.HakkaWorld = (function () {
  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function makeSignSprite(text, bg = '#fffdf7', fg = '#1e3a5f', border = '#d9485f', scaleX = 6.5, scaleY = 1.8) {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 148;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = bg;
    roundRect(ctx, 8, 8, 496, 132, 28);
    ctx.fill();
    ctx.lineWidth = 10;
    ctx.strokeStyle = border;
    ctx.stroke();

    ctx.fillStyle = fg;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const lines = text.split('\n');
    if (lines.length === 1) {
      ctx.font = 'bold 42px "Microsoft JhengHei", "PingFang TC", sans-serif';
      ctx.fillText(lines[0], 256, 74);
    } else {
      ctx.font = 'bold 38px "Microsoft JhengHei", "PingFang TC", sans-serif';
      ctx.fillText(lines[0], 256, 48);
      ctx.font = 'bold 28px "Microsoft JhengHei", "Segoe UI", sans-serif';
      ctx.fillStyle = '#be123c';
      ctx.fillText(lines[1], 256, 100);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: true });
    const sprite = new THREE.Sprite(mat);
    sprite.scale.set(scaleX, scaleY, 1);
    return sprite;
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

  function createHakkaLantern(x, y, z) {
    const g = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.SphereGeometry(0.52, 10, 8),
      new THREE.MeshLambertMaterial({ color: 0xe11d48, emissive: 0x4c0519 })
    );
    body.scale.set(1, 0.85, 1);
    const capTop = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.28, 0.14, 8),
      new THREE.MeshLambertMaterial({ color: 0xfacc15 })
    );
    capTop.position.y = 0.45;
    const capBot = capTop.clone();
    capBot.position.y = -0.45;
    const tassel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.09, 0.42, 6),
      new THREE.MeshLambertMaterial({ color: 0xf59e0b })
    );
    tassel.position.y = -0.7;
    g.add(body, capTop, capBot, tassel);
    g.position.set(x, y, z);
    return g;
  }

  function createCharacter(options) {
    const {
      shirtColor = 0x1d4ed8, // Hakka indigo blue accent
      pantsColor = 0x1e293b,
      skinColor = 0xffdbac,
      hairColor = 0x2c1e16,
      hasCap = false,
      capColor = 0xe11d48,
      hasBackpack = false,
      longHair = false,
      backpackColor = 0xf59e0b
    } = options || {};

    const root = new THREE.Group();
    const legGeo = new THREE.BoxGeometry(0.32, 0.72, 0.32);
    const legMat = new THREE.MeshLambertMaterial({ color: pantsColor });
    const leftLeg = new THREE.Mesh(legGeo, legMat);
    leftLeg.position.set(-0.22, 0.36, 0);
    leftLeg.castShadow = true;
    const rightLeg = new THREE.Mesh(legGeo, legMat);
    rightLeg.position.set(0.22, 0.36, 0);
    rightLeg.castShadow = true;
    root.add(leftLeg, rightLeg);

    const body = new THREE.Mesh(
      new THREE.BoxGeometry(0.82, 0.92, 0.48),
      new THREE.MeshLambertMaterial({ color: shirtColor })
    );
    body.position.y = 1.18;
    body.castShadow = true;
    root.add(body);

    const armGeo = new THREE.BoxGeometry(0.24, 0.74, 0.24);
    const armMat = new THREE.MeshLambertMaterial({ color: shirtColor });
    const leftArm = new THREE.Mesh(armGeo, armMat);
    leftArm.position.set(-0.56, 1.16, 0);
    leftArm.castShadow = true;
    const rightArm = new THREE.Mesh(armGeo, armMat);
    rightArm.position.set(0.56, 1.16, 0);
    rightArm.castShadow = true;
    root.add(leftArm, rightArm);

    const head = new THREE.Mesh(
      new THREE.BoxGeometry(0.68, 0.68, 0.68),
      new THREE.MeshLambertMaterial({ color: skinColor })
    );
    head.position.y = 2.02;
    head.castShadow = true;
    root.add(head);

    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x111827 });
    const leftEye = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.11, 0.04), eyeMat);
    leftEye.position.set(-0.15, 2.05, 0.35);
    const rightEye = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.11, 0.04), eyeMat);
    rightEye.position.set(0.15, 2.05, 0.35);
    root.add(leftEye, rightEye);

    const hair = new THREE.Mesh(
      new THREE.BoxGeometry(0.74, 0.28, 0.74),
      new THREE.MeshLambertMaterial({ color: hairColor })
    );
    hair.position.y = 2.34;
    root.add(hair);

    if (longHair) {
      const longHairMat = new THREE.MeshLambertMaterial({ color: hairColor });
      const back = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.65, 0.20), longHairMat);
      back.position.set(0, 2.04, -0.32);
      const ponytail = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.52, 0.23), longHairMat);
      ponytail.position.set(0, 1.81, -0.47);
      const ribbon = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, 0.18), new THREE.MeshLambertMaterial({ color: 0xf43f5e }));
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

  function createSoundObjectMesh(objDef, vocabEntry) {
    const g = new THREE.Group();
    const color = objDef.color || 0xf59e0b;
    const shape = objDef.shape || 'crystal';

    if (shape === 'pencil') {
      const shaft = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.11, 1.15, 6),
        new THREE.MeshLambertMaterial({ color })
      );
      shaft.rotation.z = Math.PI / 2;
      const tip = new THREE.Mesh(
        new THREE.ConeGeometry(0.11, 0.25, 6),
        new THREE.MeshLambertMaterial({ color: 0x1e293b })
      );
      tip.rotation.z = -Math.PI / 2;
      tip.position.x = 0.7;
      g.add(shaft, tip);
    } else if (shape === 'ruler') {
      const ruler = new THREE.Mesh(
        new THREE.BoxGeometry(1.15, 0.1, 0.28),
        new THREE.MeshLambertMaterial({ color })
      );
      g.add(ruler);
    } else if (shape === 'book') {
      const cover = new THREE.Mesh(
        new THREE.BoxGeometry(0.72, 0.22, 0.92),
        new THREE.MeshLambertMaterial({ color })
      );
      const pages = new THREE.Mesh(
        new THREE.BoxGeometry(0.66, 0.16, 0.86),
        new THREE.MeshLambertMaterial({ color: 0xffffff })
      );
      pages.position.x = 0.04;
      g.add(cover, pages);
    } else if (shape === 'flower') {
      const stem = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06, 0.06, 0.75, 5),
        new THREE.MeshLambertMaterial({ color: 0x22c55e })
      );
      stem.position.y = 0.36;
      const bloom = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.38, 0),
        new THREE.MeshLambertMaterial({ color, flatShading: true })
      );
      bloom.position.y = 0.82;
      g.add(stem, bloom);
    } else if (shape === 'radish') {
      const root = new THREE.Mesh(
        new THREE.ConeGeometry(0.24, 0.85, 7),
        new THREE.MeshLambertMaterial({ color: 0xf8fafc })
      );
      root.rotation.x = Math.PI;
      root.position.y = 0.42;
      const leaf = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.28, 0),
        new THREE.MeshLambertMaterial({ color: 0x22c55e, flatShading: true })
      );
      leaf.position.y = 0.9;
      g.add(root, leaf);
    } else if (shape === 'cabbage') {
      const head = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.42, 0),
        new THREE.MeshLambertMaterial({ color, flatShading: true })
      );
      head.position.y = 0.36;
      g.add(head);
    } else if (shape === 'eggplant') {
      const body = new THREE.Mesh(
        new THREE.CylinderGeometry(0.16, 0.26, 0.8, 7),
        new THREE.MeshLambertMaterial({ color })
      );
      body.position.y = 0.42;
      const cap = new THREE.Mesh(
        new THREE.ConeGeometry(0.2, 0.22, 6),
        new THREE.MeshLambertMaterial({ color: 0x16a34a })
      );
      cap.position.y = 0.84;
      g.add(body, cap);
    } else if (shape === 'ricecake') {
      const plate = new THREE.Mesh(
        new THREE.CylinderGeometry(0.48, 0.42, 0.1, 10),
        new THREE.MeshLambertMaterial({ color: 0xffffff })
      );
      const cake = new THREE.Mesh(
        new THREE.BoxGeometry(0.55, 0.26, 0.45),
        new THREE.MeshLambertMaterial({ color })
      );
      cake.position.y = 0.18;
      g.add(plate, cake);
    } else if (shape === 'ball') {
      const ball = new THREE.Mesh(
        new THREE.SphereGeometry(0.52, 12, 12),
        new THREE.MeshLambertMaterial({ color })
      );
      g.add(ball);
    } else if (shape === 'lantern') {
      const lan = createHakkaLantern(0, 0.3, 0);
      g.add(lan);
    } else {
      // Glowing Sound Fragment Crystal
      const crystal = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.46, 0),
        new THREE.MeshLambertMaterial({ color, emissive: color, emissiveIntensity: 0.28, flatShading: true })
      );
      g.add(crystal);
    }

    // Soft glowing sound halo underneath
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.48, 0.66, 18),
      new THREE.MeshBasicMaterial({ color: 0xfacc15, side: THREE.DoubleSide, transparent: true, opacity: 0.82 })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = -0.35;
    g.add(ring);

    const iconLabel = vocabEntry ? `${vocabEntry.icon} 🔊` : '🔊';
    const tag = makeSignSprite(iconLabel, '#fffbeb', '#92400e', '#f59e0b', 2.2, 0.85);
    tag.position.y = 1.45;
    g.add(tag);

    g.position.set(objDef.x, objDef.y, objDef.z);
    g.userData = {
      isSoundObject: true,
      objectId: objDef.id,
      vocabId: objDef.vocabId,
      zone: objDef.zone,
      pickup: Boolean(objDef.pickup),
      baseY: objDef.y,
      phase: Math.random() * Math.PI * 2,
      ring,
      tag
    };
    return g;
  }

  function createTreasureChest(x, z, sideId) {
    const g = new THREE.Group();
    const base = new THREE.Mesh(
      new THREE.BoxGeometry(1.5, 0.9, 1.0),
      new THREE.MeshLambertMaterial({ color: 0x92400e })
    );
    base.position.y = 0.45;
    const lid = new THREE.Mesh(
      new THREE.BoxGeometry(1.56, 0.34, 1.06),
      new THREE.MeshLambertMaterial({ color: 0xd97706 })
    );
    lid.position.y = 1.05;
    const lock = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.3, 0.14),
      new THREE.MeshLambertMaterial({ color: 0xfacc15 })
    );
    lock.position.set(0, 0.85, 0.54);
    const label = makeSignSprite('🎁 聲音寶箱', '#fef3c7', '#92400e', '#f59e0b', 3.4, 0.95);
    label.position.y = 2.1;
    g.add(base, lid, lock, label);
    g.position.set(x, 0, z);
    g.userData = { isTreasureChest: true, sideId, lid };
    return g;
  }

  function buildCampus(scene, questData, vocabMap) {
    const colliders = [];
    const npcs = [];
    const soundObjects = [];
    const butterflies = [];
    const clouds = [];
    const treasureChests = [];

    // Warm sunny Hakka sky
    scene.background = new THREE.Color(0x9be2ff);
    scene.fog = new THREE.Fog(0x9be2ff, 115, 225);

    const hemi = new THREE.HemisphereLight(0xfffdf2, 0x5da458, 0.85);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xfff7dd, 0.95);
    sun.position.set(45, 70, 35);
    sun.castShadow = true;
    sun.shadow.mapSize.width = 1024;
    sun.shadow.mapSize.height = 1024;
    sun.shadow.camera.near = 10;
    sun.shadow.camera.far = 200;
    const d = 80;
    sun.shadow.camera.left = -d;
    sun.shadow.camera.right = d;
    sun.shadow.camera.top = d;
    sun.shadow.camera.bottom = -d;
    scene.add(sun);

    // Floating Clouds
    for (let i = 0; i < 10; i++) {
      const c = new THREE.Group();
      const mat = new THREE.MeshLambertMaterial({ color: 0xffffff });
      [[-1.6, 0, 0, 1.8], [0, 0.4, 0, 2.3], [1.8, 0, 0, 1.7]].forEach(([cx, cy, cz, r]) => {
        const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), mat);
        puff.position.set(cx, cy, cz);
        c.add(puff);
      });
      c.position.set(-70 + i * 16, 26 + (i % 3) * 4, -50 + (i % 4) * 32);
      scene.add(c);
      clouds.push(c);
    }

    function addSolidBox(w, h, dep, x, y, z, color, collide = true) {
      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(w, h, dep),
        new THREE.MeshLambertMaterial({ color })
      );
      mesh.position.set(x, y, z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      scene.add(mesh);
      if (collide) {
        colliders.push({
          minX: x - w / 2 - 0.5,
          maxX: x + w / 2 + 0.5,
          minZ: z - dep / 2 - 0.5,
          maxZ: z + dep / 2 + 0.5
        });
      }
      return mesh;
    }

    // Ground & Main Courtyard
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(210, 175),
      new THREE.MeshLambertMaterial({ color: 0x7bc96f })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    // Courtyard paved walkway
    const plaza = new THREE.Mesh(
      new THREE.PlaneGeometry(110, 32),
      new THREE.MeshLambertMaterial({ color: 0xe9dec9 })
    );
    plaza.rotation.x = -Math.PI / 2;
    plaza.position.set(0, 0.04, 34);
    plaza.receiveShadow = true;
    scene.add(plaza);

    // ---------- SCHOOL GATE (校門口) ----------
    addSolidBox(2.2, 4.8, 2.2, -5.8, 2.4, 46, 0xc2410c);
    addSolidBox(2.2, 4.8, 2.2, 5.8, 2.4, 46, 0xc2410c);
    addSolidBox(14.5, 1.2, 1.8, 0, 5.2, 46, 0x1d4ed8, false);
    scene.add(createHakkaLantern(-5.8, 5.1, 47.4));
    scene.add(createHakkaLantern(5.8, 5.1, 47.4));
    const gateSign = makeSignSprite('南和國小 校門口 🏫\n來尞・承蒙', '#fffdf7', '#1e3a5f', '#e11d48', 8.2, 2.1);
    gateSign.position.set(0, 7.2, 46);
    scene.add(gateSign);

    // Perimeter low walls
    addSolidBox(52, 1.8, 1.0, -34, 0.9, 46, 0xd6c7b2);
    addSolidBox(52, 1.8, 1.0, 34, 0.9, 46, 0xd6c7b2);

    // Giant Banyan Tree (大榕樹)
    const banyanBase = new THREE.Mesh(
      new THREE.CylinderGeometry(4.8, 5.2, 0.55, 16),
      new THREE.MeshLambertMaterial({ color: 0xc2b280 })
    );
    banyanBase.position.set(57, 0.28, 37);
    scene.add(banyanBase);
    scene.add(createLowPolyTree(57, 37, 2.35, 0x2e7d32));
    colliders.push({ minX: 54, maxX: 60, minZ: 34, maxZ: 40 });

    // ---------- MAIN SCHOOL BUILDING ----------
    const mainFloor = new THREE.Mesh(
      new THREE.BoxGeometry(96, 0.2, 20),
      new THREE.MeshLambertMaterial({ color: 0xfef3c7 })
    );
    mainFloor.position.set(0, 0.1, 12);
    mainFloor.receiveShadow = true;
    scene.add(mainFloor);

    // Central Corridor (中廊)
    const corridorFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(8, 22),
      new THREE.MeshLambertMaterial({ color: 0xf1f5f9 })
    );
    corridorFloor.rotation.x = -Math.PI / 2;
    corridorFloor.position.set(0, 0.22, 12);
    scene.add(corridorFloor);
    addSolidBox(10, 0.6, 20, 0, 5.2, 12, 0xf59e0b, false);
    const corSign = makeSignSprite('中廊\n南和好客庄通道', '#fffbeb', '#1e3a8a', '#3b82f6', 6.5, 1.8);
    corSign.position.set(0, 6.8, 21);
    scene.add(corSign);

    // Health Center (健康中心)
    addSolidBox(11, 4.2, 0.4, -41, 2.1, 13.5, 0xfce7f3);
    addSolidBox(0.4, 4.2, 8.5, -46.5, 2.1, 17.8, 0xfbcfe8);
    addSolidBox(11.4, 0.4, 9, -41, 4.3, 17.8, 0xf472b6, false);
    addSolidBox(2.4, 0.8, 1.4, -43.8, 0.5, 15.8, 0xffffff, false);
    const hcSign = makeSignSprite('健康中心 🏥\n護理師守護站', '#fff1f2', '#be123c', '#f43f5e', 6.5, 1.8);
    hcSign.position.set(-41, 5.8, 21.5);
    scene.add(hcSign);

    // Open-Front West Classroom (一甲／二甲教室) at x = -20, z = 18
    addSolidBox(14, 4.2, 0.4, -20, 2.1, 13.5, 0xfef9c3);
    addSolidBox(0.4, 4.2, 8.5, -27, 2.1, 17.8, 0xfde68a);
    addSolidBox(0.4, 4.2, 8.5, -13, 2.1, 17.8, 0xfde68a);
    addSolidBox(14.4, 0.4, 9, -20, 4.3, 17.8, 0xd97706, false);
    addSolidBox(6.5, 2.0, 0.15, -20, 2.4, 13.8, 0x166534, false);
    [-3.5, 0, 3.5].forEach(dx => {
      addSolidBox(2.0, 0.9, 1.2, -20 + dx, 0.55, 17.2, 0xd4a373, false);
    });
    const clsWestSign = makeSignSprite('教室 (一甲/二甲) 🎒\n坐・聽・四・五・十', '#fffbeb', '#92400e', '#d97706', 7.0, 1.85);
    clsWestSign.position.set(-20, 5.8, 21.5);
    scene.add(clsWestSign);

    // Open-Front Classroom (教室 三甲/四甲)
    addSolidBox(14, 4.2, 0.4, 20, 2.1, 13.5, 0xfef9c3);
    addSolidBox(0.4, 4.2, 8.5, 13, 2.1, 17.8, 0xfde68a);
    addSolidBox(0.4, 4.2, 8.5, 27, 2.1, 17.8, 0xfde68a);
    addSolidBox(14.4, 0.4, 9, 20, 4.3, 17.8, 0xea580c, false);
    addSolidBox(6.5, 2.0, 0.15, 20, 2.4, 13.8, 0x166534, false);
    [-3.5, 0, 3.5].forEach(dx => {
      addSolidBox(2.0, 0.9, 1.2, 20 + dx, 0.55, 17.2, 0xd4a373, false);
    });
    const clsSign = makeSignSprite('教室 (三甲/四甲) ✏️\n書・筆・尺・簿仔', '#fffbeb', '#9a3412', '#f97316', 7.0, 1.85);
    clsSign.position.set(20, 5.8, 21.5);
    scene.add(clsSign);

    // East classrooms block
    addSolidBox(16, 4.2, 8.5, 36, 2.1, 17.8, 0xfde68a);
    addSolidBox(16.4, 0.4, 9, 36, 4.3, 17.8, 0xd97706, false);

    // Library (圖書室)
    addSolidBox(13, 4.4, 0.4, -11, 2.2, 11.8, 0xe0f2fe);
    addSolidBox(0.4, 4.4, 9.5, -17.5, 2.2, 7.0, 0xbae6fd);
    addSolidBox(13.4, 0.45, 10, -11, 4.5, 7.0, 0x0284c7, false);
    [-15, -11, -7.5].forEach(bx => {
      addSolidBox(2.2, 2.6, 0.8, bx, 1.4, 10.6, 0x92400e, false);
    });
    addSolidBox(4.0, 0.9, 2.2, -11, 0.55, 6.2, 0xf59e0b, false);
    const libSign = makeSignSprite('圖書室 📚\n細人仔・月光・客家音', '#f0f9ff', '#0369a1', '#0284c7', 7.2, 1.85);
    libSign.position.set(-11, 6.0, 3.0);
    scene.add(libSign);

    // Art & Audio-Visual block
    addSolidBox(26, 4.4, 9.5, -31.5, 2.2, 7.0, 0xfecdd3);
    addSolidBox(26.4, 0.45, 10, -31.5, 4.5, 7.0, 0xe11d48, false);

    // Activity Center (活動中心)
    addSolidBox(28, 5.2, 0.4, 24, 2.6, 11.8, 0xfef08a);
    addSolidBox(0.4, 5.2, 9.5, 38, 2.6, 7.0, 0xfde047);
    addSolidBox(28.4, 0.5, 10, 24, 5.3, 7.0, 0xd97706, false);
    addSolidBox(14, 0.8, 3.6, 24, 0.5, 9.5, 0xb45309, false);
    const actSign = makeSignSprite('活動中心 🎤\n客家歌謠舞台', '#fefce8', '#854d0e', '#eab308', 6.8, 1.8);
    actSign.position.set(24, 6.8, 3.0);
    scene.add(actSign);

    // Admin Building (校長室・辦公室)
    addSolidBox(9, 4.6, 20, -44, 2.3, -10, 0xfef3c7);
    addSolidBox(9.4, 0.45, 20.5, -44, 4.7, -10, 0xb45309, false);
    const offSign = makeSignSprite('校長室・辦公室', '#fffbeb', '#78350f', '#d97706', 5.8, 1.4);
    offSign.position.set(-44, 6.2, -10);
    scene.add(offSign);

    // Butterfly Pavilion (蝴蝶館)
    const bpFloor = new THREE.Mesh(
      new THREE.BoxGeometry(14, 0.25, 12),
      new THREE.MeshLambertMaterial({ color: 0xfdf4ff })
    );
    bpFloor.position.set(58, 0.12, 18);
    scene.add(bpFloor);
    [[52, 13], [64, 13], [52, 23], [64, 23]].forEach(([px, pz]) => {
      addSolidBox(0.5, 4.6, 0.5, px, 2.3, pz, 0xc084fc);
    });
    addSolidBox(14.2, 0.4, 12.2, 58, 4.7, 18, 0xa855f7, false);
    addSolidBox(2.2, 1.1, 2.2, 58, 0.65, 18, 0xfef08a, false);
    const giantButterfly = createButterflyMesh(0x38bdf8, 2.8);
    giantButterfly.position.set(58, 2.1, 18);
    giantButterfly.rotation.x = 0.25;
    scene.add(giantButterfly);
    butterflies.push({ mesh: giantButterfly, giant: true, basePos: new THREE.Vector3(58, 2.1, 18) });
    const bpSign = makeSignSprite('蝴蝶館 🦋\n蝶・鳥仔・蜂仔・百花', '#faf5ff', '#7e22ce', '#a855f7', 7.4, 1.9);
    bpSign.position.set(58, 6.3, 18);
    scene.add(bpSign);

    // Hetong Farm (和童農場)
    const farmGround = new THREE.Mesh(
      new THREE.BoxGeometry(15, 0.16, 13),
      new THREE.MeshLambertMaterial({ color: 0xd9f99d })
    );
    farmGround.position.set(58, 0.08, 4);
    scene.add(farmGround);
    [0, 4, 8].forEach(zOff => {
      addSolidBox(11, 0.55, 2.2, 58, 0.3, zOff, 0x7c4a21, false);
    });
    const farmSign = makeSignSprite('和童農場 🥕\n菜頭・高麗菜・菜頭粄', '#f7fee7', '#3f6212', '#65a30d', 7.4, 1.9);
    farmSign.position.set(58, 4.6, 4);
    scene.add(farmSign);

    // Kitchen & Aquatic Pond & Butterfly Ecological Garden
    addSolidBox(12, 4.0, 11, 58, 2.0, -12, 0xfef9c3);
    addSolidBox(12.4, 0.4, 11.4, 58, 4.1, -12, 0xeab308, false);
    addSolidBox(15, 0.6, 12, 55, 0.3, -30, 0x94a3b8, false);
    const pondWater = new THREE.Mesh(
      new THREE.PlaneGeometry(13.5, 10.5),
      new THREE.MeshLambertMaterial({ color: 0x38bdf8 })
    );
    pondWater.rotation.x = -Math.PI / 2;
    pondWater.position.set(55, 0.62, -30);
    scene.add(pondWater);

    const bgGrass = new THREE.Mesh(
      new THREE.BoxGeometry(15, 0.14, 18),
      new THREE.MeshLambertMaterial({ color: 0x4ade80 })
    );
    bgGrass.position.set(-62, 0.08, 36);
    scene.add(bgGrass);
    const bgSign = makeSignSprite('蝴蝶生態園 🌼\n百花・樹仔', '#f0fdf4', '#166534', '#22c55e', 6.8, 1.8);
    bgSign.position.set(-62, 4.6, 36);
    scene.add(bgSign);

    // Lower Playground (下操場)
    const court = new THREE.Mesh(
      new THREE.PlaneGeometry(66, 18),
      new THREE.MeshLambertMaterial({ color: 0x2f9e6b })
    );
    court.rotation.x = -Math.PI / 2;
    court.position.set(0, 0.06, -13);
    court.receiveShadow = true;
    scene.add(court);

    const centerRing = new THREE.Mesh(
      new THREE.RingGeometry(3.4, 3.7, 28),
      new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide })
    );
    centerRing.rotation.x = -Math.PI / 2;
    centerRing.position.set(0, 0.08, -13);
    scene.add(centerRing);

    [-28, 28].forEach(kx => {
      const key = new THREE.Mesh(
        new THREE.PlaneGeometry(7, 6),
        new THREE.MeshLambertMaterial({ color: 0xd96b43 })
      );
      key.rotation.x = -Math.PI / 2;
      key.position.set(kx, 0.07, -13);
      scene.add(key);
      const poleX = kx > 0 ? 32 : -32;
      addSolidBox(0.35, 4.2, 0.35, poleX, 2.1, -13, 0x334155, false);
      addSolidBox(0.18, 1.4, 2.2, poleX + (kx > 0 ? -0.4 : 0.4), 3.6, -13, 0xffffff, false);
    });

    const pgSign = makeSignSprite('下操場 🏀\n左片・右・走・跳・拍球', '#f0fdf4', '#14532d', '#16a34a', 7.4, 1.9);
    pgSign.position.set(0, 5.2, -21);
    scene.add(pgSign);

    // Playground Direction Treasure Chests (Left / Right)
    const leftChest = createTreasureChest(-22, -13, 'zo_pien');
    const rightChest = createTreasureChest(22, -13, 'rhiu');
    scene.add(leftChest, rightChest);
    treasureChests.push(leftChest, rightChest);

    // Upper Track (上操場)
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

    // Perimeter Trees
    for (let tx = -64; tx <= 64; tx += 12) {
      scene.add(createLowPolyTree(tx, -45, 1.15));
      if (Math.abs(tx) > 10) scene.add(createLowPolyTree(tx, 48, 0.95));
    }

    // Fluttering Butterflies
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

    // ---------- SPAWN ZONE NPCs (Generic School Titles Only) ----------
    (questData.zones || []).forEach(zone => {
      const cfg = zone.npc;
      if (!cfg) return;
      const npc = createCharacter({ shirtColor: cfg.shirtColor, hairColor: cfg.hairColor });
      npc.position.set(cfg.pos.x, 0, cfg.pos.z);
      scene.add(npc);

      const tag = makeSignSprite(`${cfg.avatar} ${cfg.title}`, '#ffffff', '#0f172a', '#e11d48', 4.4, 1.2);
      tag.position.y = 3.25;
      npc.add(tag);

      const marker = makeSignSprite('🎵 任務', '#fef08a', '#92400e', '#f59e0b', 2.4, 0.9);
      marker.position.y = 4.35;
      npc.add(marker);

      npc.userData = {
        isNPC: true,
        npcId: cfg.id,
        zoneId: zone.id,
        title: cfg.title,
        role: cfg.role,
        avatar: cfg.avatar,
        marker
      };
      npcs.push(npc);
    });

    // Everyday Dialogue NPCs (日常情境對話角色)
    (questData.dialogueNpcs || []).forEach(d => {
      const npc = createCharacter({ shirtColor: d.shirtColor, hairColor: d.hairColor });
      npc.position.set(d.pos.x, 0, d.pos.z);
      scene.add(npc);
      const tag = makeSignSprite(`${d.avatar} ${d.title}`, '#f0f9ff', '#0369a1', '#0284c7', 4.4, 1.2);
      tag.position.y = 3.25;
      npc.add(tag);
      const marker = makeSignSprite('💬 對話', '#e0f2fe', '#0369a1', '#38bdf8', 2.4, 0.9);
      marker.position.y = 4.35;
      npc.add(marker);
      npc.userData = {
        isNPC: true,
        isDialogueNpc: true,
        npcId: d.id,
        zoneId: d.zoneId,
        title: d.title,
        role: d.role,
        avatar: d.avatar,
        dialogueDef: d,
        marker
      };
      npcs.push(npc);
    });

    // ---------- SPAWN CLICKABLE 3D SOUND OBJECTS ----------
    (questData.worldObjects || []).forEach(objDef => {
      const mesh = createSoundObjectMesh(objDef, vocabMap.get(objDef.vocabId));
      scene.add(mesh);
      soundObjects.push(mesh);
    });

    // ---------- PLAYER CHARACTER ----------
    const player = createCharacter({
      shirtColor: 0x1d4ed8,
      pantsColor: 0x1e293b,
      hasCap: true,
      capColor: 0xe11d48,
      hasBackpack: true,
      backpackColor: 0xf59e0b
    });
    player.position.set(0, 0, 48);
    scene.add(player);

    // ---------- GOLDEN WAYPOINT BEACON ----------
    const beaconGroup = new THREE.Group();
    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(1.0, 1.4, 15, 16, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0xfacc15,
        transparent: true,
        opacity: 0.24,
        side: THREE.DoubleSide,
        depthWrite: false
      })
    );
    beam.position.y = 7.5;
    const beaconRing = new THREE.Mesh(
      new THREE.RingGeometry(1.5, 2.1, 24),
      new THREE.MeshBasicMaterial({ color: 0xfacc15, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
    );
    beaconRing.rotation.x = -Math.PI / 2;
    beaconRing.position.y = 0.16;
    beaconGroup.add(beam, beaconRing);
    beaconGroup.position.set(2.6, 0, 42.5);
    scene.add(beaconGroup);

    return {
      player,
      npcs,
      soundObjects,
      butterflies,
      clouds,
      treasureChests,
      beaconGroup,
      colliders,
      makeSignSprite
    };
  }

  function setPlayerAvatar(scene, previous, style) {
    const opts = style === 'girl'
      ? { shirtColor: 0xe11d48, pantsColor: 0x1e3a8a, hairColor: 0x402718, longHair: true, hasBackpack: true, backpackColor: 0xf59e0b }
      : { shirtColor: 0x1d4ed8, pantsColor: 0x1e293b, hasCap: true, capColor: 0xe11d48, hasBackpack: true, backpackColor: 0xf59e0b };
    const model = createCharacter(opts);
    model.position.copy(previous.position);
    model.quaternion.copy(previous.quaternion);
    scene.remove(previous);
    previous.traverse(mesh => {
      if (mesh.geometry) mesh.geometry.dispose();
      if (mesh.material) mesh.material.dispose();
    });
    scene.add(model);
    return model;
  }

  return { buildCampus, setPlayerAvatar };
})();
