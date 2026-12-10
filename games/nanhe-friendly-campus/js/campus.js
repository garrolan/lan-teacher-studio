/**
 * js/campus.js
 * Unobstructed, Open-Air 3D Nanhe Elementary School Campus (Three.js r128)
 * - No tall walls or pillars blocking camera line-of-sight!
 * - Auto-fading / low cutaway architecture so the player is ALWAYS clearly visible.
 * - Dynamic single-target 3D Objective Beacon + Ground Guiding Star Trail + 3D Item Pickups + Particle Bursts.
 */
(function () {
  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  /** Large, bold, ultra-readable 3D sign sprite */
  function makeSignSprite(text, bgColor, textColor, scaleX, scaleY) {
    const canvas = document.createElement("canvas");
    canvas.width = 640;
    canvas.height = 144;
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = bgColor || "rgba(255,255,255,0.96)";
    ctx.strokeStyle = "#1d3557";
    ctx.lineWidth = 10;
    roundRect(ctx, 10, 10, 620, 124, 32);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = textColor || "#1d3557";
    ctx.font = "bold 58px 'Microsoft JhengHei', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, 320, 74);

    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
    const sprite = new THREE.Sprite(mat);
    sprite.scale.set(scaleX || 6.2, scaleY || 1.4, 1);
    sprite.renderOrder = 10;
    return sprite;
  }

  function createTree(x, z, scale) {
    const g = new THREE.Group();
    const s = scale || 1;
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.26 * s, 0.36 * s, 1.9 * s, 8),
      new THREE.MeshLambertMaterial({ color: 0x8d6346 })
    );
    trunk.position.y = 0.95 * s;
    trunk.castShadow = true;
    g.add(trunk);

    const c1 = new THREE.Mesh(
      new THREE.SphereGeometry(1.3 * s, 10, 8),
      new THREE.MeshLambertMaterial({ color: 0x52b765 })
    );
    c1.position.set(0, 2.4 * s, 0);
    c1.castShadow = true;
    g.add(c1);

    const c2 = new THREE.Mesh(
      new THREE.SphereGeometry(0.95 * s, 9, 8),
      new THREE.MeshLambertMaterial({ color: 0x74d680 })
    );
    c2.position.set(0.58 * s, 2.85 * s, 0.25 * s);
    g.add(c2);

    g.position.set(x, 0, z);
    return g;
  }

  /** Cute articulated 3D character (Friendly Scout or Campus NPC) */
  function createCharacter(opts) {
    const options = opts || {};
    const root = new THREE.Group();
    const bodyGroup = new THREE.Group();
    root.add(bodyGroup);

    const shirtColor = options.shirtColor || 0x3b82f6;
    const pantsColor = options.pantsColor || 0x1e3a5f;
    const skinColor = 0xffd6b0;
    const hairColor = options.hairColor || 0x2d2424;

    const legGeo = new THREE.CylinderGeometry(0.15, 0.14, 0.65, 8);
    const legMat = new THREE.MeshLambertMaterial({ color: pantsColor });
    const leftLeg = new THREE.Mesh(legGeo, legMat);
    leftLeg.position.set(-0.18, 0.34, 0);
    leftLeg.castShadow = true;
    const rightLeg = new THREE.Mesh(legGeo, legMat);
    rightLeg.position.set(0.18, 0.34, 0);
    rightLeg.castShadow = true;
    bodyGroup.add(leftLeg, rightLeg);

    const torso = new THREE.Mesh(
      new THREE.CylinderGeometry(0.29, 0.33, 0.8, 10),
      new THREE.MeshLambertMaterial({ color: shirtColor })
    );
    torso.position.y = 1.04;
    torso.castShadow = true;
    bodyGroup.add(torso);

    // Friendly Backpack for student scout
    if (options.isPlayer) {
      const bag = new THREE.Mesh(
        new THREE.BoxGeometry(0.48, 0.54, 0.25),
        new THREE.MeshLambertMaterial({ color: 0xffb703 })
      );
      bag.position.set(0, 1.08, -0.34);
      bag.castShadow = true;
      bodyGroup.add(bag);

      // Cute explorer cap brim
      const cap = new THREE.Mesh(
        new THREE.CylinderGeometry(0.37, 0.37, 0.14, 14),
        new THREE.MeshLambertMaterial({ color: 0xff9f1c })
      );
      cap.position.y = 1.95;
      bodyGroup.add(cap);
    }

    if (options.isAdult) {
      const scarf = new THREE.Mesh(
        new THREE.TorusGeometry(0.27, 0.065, 6, 14),
        new THREE.MeshLambertMaterial({ color: options.accentColor || 0xffd166 })
      );
      scarf.rotation.x = Math.PI / 2;
      scarf.position.y = 1.4;
      bodyGroup.add(scarf);
    }

    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.35, 12, 10),
      new THREE.MeshLambertMaterial({ color: skinColor })
    );
    head.position.y = 1.68;
    head.castShadow = true;
    bodyGroup.add(head);

    const hair = new THREE.Mesh(
      new THREE.SphereGeometry(0.37, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55),
      new THREE.MeshLambertMaterial({ color: hairColor })
    );
    hair.position.y = 1.73;
    bodyGroup.add(hair);

    const eyeGeo = new THREE.SphereGeometry(0.045, 6, 6);
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x1d2530 });
    const eyeL = new THREE.Mesh(eyeGeo, eyeMat);
    eyeL.position.set(-0.12, 1.7, 0.31);
    const eyeR = new THREE.Mesh(eyeGeo, eyeMat);
    eyeR.position.set(0.12, 1.7, 0.31);
    bodyGroup.add(eyeL, eyeR);

    const armGeo = new THREE.CylinderGeometry(0.095, 0.085, 0.58, 8);
    const armMat = new THREE.MeshLambertMaterial({ color: shirtColor });

    const leftArmPivot = new THREE.Group();
    leftArmPivot.position.set(-0.38, 1.34, 0);
    const leftArm = new THREE.Mesh(armGeo, armMat);
    leftArm.position.y = -0.24;
    leftArmPivot.add(leftArm);

    const rightArmPivot = new THREE.Group();
    rightArmPivot.position.set(0.38, 1.34, 0);
    const rightArm = new THREE.Mesh(armGeo, armMat);
    rightArm.position.y = -0.24;
    rightArmPivot.add(rightArm);
    bodyGroup.add(leftArmPivot, rightArmPivot);

    if (options.label) {
      const tag = makeSignSprite(
        options.label,
        options.isAdult ? "rgba(255, 248, 220, 0.96)" : "rgba(236, 253, 245, 0.96)",
        "#1d3557",
        3.8,
        0.9
      );
      tag.position.y = 2.75;
      root.add(tag);
    }

    return { root, bodyGroup, leftLeg, rightLeg, leftArmPivot, rightArmPivot, head };
  }

  /**
   * Build the Unobstructed Open-Air 3D Nanhe Elementary School Campus
   */
  function buildFriendlyCampus(scene) {
    const FW = window.CAMPUS_FRAMEWORK;
    const trees = [];

    // 1. Wide Bright Lawn & Courtyard
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(170, 130),
      new THREE.MeshLambertMaterial({ color: 0x99d98c })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    // Front Road (竹16)
    const road = new THREE.Mesh(
      new THREE.PlaneGeometry(160, 8),
      new THREE.MeshLambertMaterial({ color: 0x7b8894 })
    );
    road.rotation.x = -Math.PI / 2;
    road.position.set(0, 0.02, 37);
    scene.add(road);

    // Zebra Crosswalk at Front Gate
    for (let i = -3; i <= 3; i++) {
      const stripe = new THREE.Mesh(
        new THREE.PlaneGeometry(1.1, 4.8),
        new THREE.MeshBasicMaterial({ color: 0xffffff })
      );
      stripe.rotation.x = -Math.PI / 2;
      stripe.position.set(i * 2.1, 0.04, 36.5);
      scene.add(stripe);
    }

    // Paved Central Courtyard
    const plaza = new THREE.Mesh(
      new THREE.PlaneGeometry(114, 58),
      new THREE.MeshLambertMaterial({ color: 0xf1ece1 })
    );
    plaza.rotation.x = -Math.PI / 2;
    plaza.position.set(4, 0.03, 6);
    plaza.receiveShadow = true;
    scene.add(plaza);

    // 2. LOWER PLAYGROUND (下操場 — Wide Open Heart of Campus)
    const lowerCourt = new THREE.Mesh(
      new THREE.BoxGeometry(46, 0.08, 15.5),
      new THREE.MeshLambertMaterial({ color: 0x43b588 })
    );
    lowerCourt.position.set(0, 0.04, -6);
    lowerCourt.receiveShadow = true;
    scene.add(lowerCourt);

    const lineMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const topLine = new THREE.Mesh(new THREE.PlaneGeometry(44, 0.25), lineMat);
    topLine.rotation.x = -Math.PI / 2;
    topLine.position.set(0, 0.1, -13);
    const botLine = topLine.clone();
    botLine.position.set(0, 0.1, 1);
    scene.add(topLine, botLine);

    const centerRing = new THREE.Mesh(
      new THREE.RingGeometry(2.6, 3.0, 32),
      new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide })
    );
    centerRing.rotation.x = -Math.PI / 2;
    centerRing.position.set(0, 0.11, -6);
    scene.add(centerRing);

    const lowerSign = makeSignSprite("🌈 下操場友善廣場", "#e6f9f1", "#0f6e4b", 5.8, 1.25);
    lowerSign.position.set(0, 4.2, -12.8);
    scene.add(lowerSign);

    // Health Station (健康守護站 — Open Pavilion, low translucent roof so it never blocks)
    const aidGroup = new THREE.Group();
    const aidPad = new THREE.Mesh(
      new THREE.BoxGeometry(4.4, 0.14, 4.4),
      new THREE.MeshLambertMaterial({ color: 0xfff0f3 })
    );
    aidPad.position.y = 0.07;
    aidGroup.add(aidPad);
    const aidRoof = new THREE.Mesh(
      new THREE.ConeGeometry(2.4, 1.1, 4),
      new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 })
    );
    aidRoof.rotation.y = Math.PI / 4;
    aidRoof.position.y = 3.1;
    aidGroup.add(aidRoof);
    [[-1.5, -1.5], [1.5, -1.5], [-1.5, 1.5], [1.5, 1.5]].forEach(([px, pz]) => {
      const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.08, 2.5, 6),
        new THREE.MeshLambertMaterial({ color: 0xe63946 })
      );
      pole.position.set(px, 1.25, pz);
      aidGroup.add(pole);
    });
    const aidSign = makeSignSprite("🏥 健康守護站", "#ffeef0", "#c1121f", 4.4, 1.0);
    aidSign.position.set(0, 4.4, 0);
    aidGroup.add(aidSign);
    aidGroup.position.set(-19.5, 0, -6);
    scene.add(aidGroup);

    // 3. UPPER PLAYGROUND (上操場) + Central Stairs
    const wallMat = new THREE.MeshLambertMaterial({ color: 0xc5ccd3 });
    const leftRetain = new THREE.Mesh(new THREE.BoxGeometry(20, 2.2, 2.0), wallMat);
    leftRetain.position.set(-13, 1.1, -16.8);
    const rightRetain = new THREE.Mesh(new THREE.BoxGeometry(20, 2.2, 2.0), wallMat);
    rightRetain.position.set(13, 1.1, -16.8);
    scene.add(leftRetain, rightRetain);

    for (let s = 0; s < 6; s++) {
      const step = new THREE.Mesh(
        new THREE.BoxGeometry(6.4, 0.38, 0.55),
        new THREE.MeshLambertMaterial({ color: 0xe8edf2 })
      );
      step.position.set(0, 0.2 + s * 0.38, -15.6 - s * 0.5);
      scene.add(step);
    }

    const upperBase = new THREE.Mesh(
      new THREE.BoxGeometry(56, 2.3, 15),
      new THREE.MeshLambertMaterial({ color: 0x8cc97b })
    );
    upperBase.position.set(0, 1.15, -25.5);
    scene.add(upperBase);

    const track = new THREE.Mesh(
      new THREE.BoxGeometry(48, 0.14, 10.5),
      new THREE.MeshLambertMaterial({ color: 0xde7259 })
    );
    track.position.set(0, 2.34, -25.5);
    scene.add(track);

    const infield = new THREE.Mesh(
      new THREE.BoxGeometry(38, 0.16, 6.2),
      new THREE.MeshLambertMaterial({ color: 0x6ec46b })
    );
    infield.position.set(0, 2.36, -25.5);
    scene.add(infield);

    const upperSign = makeSignSprite("🏃 上操場跑道", "#ffffff", "#1d3557", 4.8, 1.05);
    upperSign.position.set(0, 5.2, -28.5);
    scene.add(upperSign);

    // 4. MAIN TEACHING BUILDING (教學大樓 — Open Cutaway Diorama Style!)
    // Low dollhouse walls (height 1.35m) so camera NEVER gets blocked from ANY angle!
    const floorMat1F = new THREE.MeshLambertMaterial({ color: 0xfbf4e6 });
    const wallCream = new THREE.MeshLambertMaterial({ color: 0xffecc2 });
    const wallTrim = new THREE.MeshLambertMaterial({ color: 0x5aa9e6 });

    const mainSlab1F = new THREE.Mesh(new THREE.BoxGeometry(52, 0.2, 9.0), floorMat1F);
    mainSlab1F.position.set(0.5, 0.1, 14.5);
    mainSlab1F.receiveShadow = true;
    scene.add(mainSlab1F);

    // Low cutaway back wall (1.45m high — shows building shape without EVER blocking view!)
    const backWall1F = new THREE.Mesh(new THREE.BoxGeometry(52, 1.45, 0.35), wallCream);
    backWall1F.position.set(0.5, 0.72, 18.9);
    const backTrim = new THREE.Mesh(new THREE.BoxGeometry(52.2, 0.22, 0.45), wallTrim);
    backTrim.position.set(0.5, 1.5, 18.9);
    scene.add(backWall1F, backTrim);

    // Low room dividers (1.1m high, clear open middle hallway!)
    [-19, -11.5, -4.2, 4.2, 11.5, 19].forEach((wx) => {
      const div = new THREE.Mesh(new THREE.BoxGeometry(0.26, 1.1, 7.6), wallCream);
      div.position.set(wx, 0.55, 14.8);
      scene.add(div);
    });

    // Cute colorful classroom desks inside 1F (open-top dollhouse view!)
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 2; c++) {
        const desk = new THREE.Mesh(
          new THREE.BoxGeometry(1.5, 0.7, 1.0),
          new THREE.MeshLambertMaterial({ color: 0xe8ba7b })
        );
        desk.position.set(6.2 + r * 2.5, 0.45, 13.5 + c * 2.4);
        scene.add(desk);
      }
    }

    const signHall = makeSignSprite("🏫 教學大樓・中廊穿堂", "#ffffff", "#1d3557", 5.8, 1.15);
    signHall.position.set(0, 3.6, 14.5);
    scene.add(signHall);

    // 5. WEST ADMIN BUILDING (行政樓 — Low Cutaway Style so camera never blocks!)
    const adminSlab = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.2, 22), floorMat1F);
    adminSlab.position.set(-30, 0.1, -1);
    const adminBack = new THREE.Mesh(new THREE.BoxGeometry(0.35, 1.5, 22), wallCream);
    adminBack.position.set(-33.5, 0.75, -1);
    const adminTrim = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.22, 22.2), wallTrim);
    adminTrim.position.set(-33.5, 1.55, -1);
    scene.add(adminSlab, adminBack, adminTrim);

    const signOffice = makeSignSprite("🏢 行政樓・辦公室", "#fff8e6", "#8c5400", 5.0, 1.05);
    signOffice.position.set(-29.5, 3.6, -2.5);
    scene.add(signOffice);

    // 6. STAGE (司令台), GARDEN (花園), FRONT GATE & ROUNDABOUT (校門口圓環)
    const stage = new THREE.Mesh(
      new THREE.BoxGeometry(7.0, 0.65, 3.4),
      new THREE.MeshLambertMaterial({ color: 0xe6d7c0 })
    );
    stage.position.set(0, 0.32, 4.8);
    stage.castShadow = true;
    scene.add(stage);
    const stageSign = makeSignSprite("🎭 友善小舞台", "#fff4e6", "#9c4221", 4.2, 0.95);
    stageSign.position.set(0, 3.3, 4.8);
    scene.add(stageSign);

    const gardenBed = new THREE.Mesh(
      new THREE.CylinderGeometry(4.2, 4.5, 0.4, 18),
      new THREE.MeshLambertMaterial({ color: 0x6ac46d })
    );
    gardenBed.scale.set(1.5, 1, 0.75);
    gardenBed.position.set(-15, 0.2, 5.5);
    scene.add(gardenBed);
    // Colorful flowers in garden
    const flowerColors = [0xff6b8b, 0xffd166, 0x9b5de5, 0x4cc9f0];
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2;
      const fl = new THREE.Mesh(
        new THREE.SphereGeometry(0.28, 8, 6),
        new THREE.MeshLambertMaterial({ color: flowerColors[i % flowerColors.length] })
      );
      fl.position.set(-15 + Math.cos(ang) * 3.8, 0.55, 5.5 + Math.sin(ang) * 2.0);
      scene.add(fl);
    }
    const gardenSign = makeSignSprite("🌸 校園小花園", "#fff0f6", "#a61e4d", 4.2, 0.95);
    gardenSign.position.set(-15, 3.2, 5.5);
    scene.add(gardenSign);

    const roundabout = new THREE.Mesh(
      new THREE.CylinderGeometry(4.2, 4.5, 0.45, 20),
      new THREE.MeshLambertMaterial({ color: 0x70c774 })
    );
    roundabout.position.set(0, 0.22, 25.5);
    scene.add(roundabout);

    const gatePillarL = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.8, 1.1), wallCream);
    gatePillarL.position.set(-4.8, 1.4, 32.5);
    const gatePillarR = gatePillarL.clone();
    gatePillarR.position.x = 4.8;
    scene.add(gatePillarL, gatePillarR);

    const gateSign = makeSignSprite("🏫 南和國小校門口", "#ffffff", "#1d3557", 5.6, 1.15);
    gateSign.position.set(0, 4.0, 32.5);
    scene.add(gateSign);

    // 7. EAST CAMPUS: PLAYGROUND EQUIPMENT, KITCHEN, HETONG FARM, BUTTERFLY HOUSE
    const playPad = new THREE.Mesh(
      new THREE.CylinderGeometry(5.0, 5.0, 0.12, 18),
      new THREE.MeshLambertMaterial({ color: 0xffe699 })
    );
    playPad.position.set(31, 0.06, -6);
    scene.add(playPad);

    const slideTower = new THREE.Mesh(
      new THREE.BoxGeometry(2.1, 2.4, 2.1),
      new THREE.MeshLambertMaterial({ color: 0x4ea8de })
    );
    slideTower.position.set(31, 1.2, -6.5);
    const slideChute = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 0.2, 3.0),
      new THREE.MeshLambertMaterial({ color: 0xff7b54 })
    );
    slideChute.position.set(31, 1.0, -4.4);
    slideChute.rotation.x = 0.55;
    scene.add(slideTower, slideChute);
    const playSign = makeSignSprite("🎡 遊戲器材區", "#fff9db", "#9c5900", 4.2, 0.95);
    playSign.position.set(31, 3.8, -6);
    scene.add(playSign);

    const kitchen = new THREE.Mesh(
      new THREE.BoxGeometry(6.8, 2.2, 8.4),
      new THREE.MeshLambertMaterial({ color: 0xf9e5c8 })
    );
    kitchen.position.set(42, 1.1, -8);
    scene.add(kitchen);
    const kitchenSign = makeSignSprite("🍳 營養午餐廚房", "#ffffff", "#1d3557", 4.6, 1.0);
    kitchenSign.position.set(42, 3.8, -8);
    scene.add(kitchenSign);

    for (let i = 0; i < 3; i++) {
      const bed = new THREE.Mesh(
        new THREE.BoxGeometry(5.6, 0.55, 1.7),
        new THREE.MeshLambertMaterial({ color: 0x8f623c })
      );
      bed.position.set(41.2, 0.28, 1.8 + i * 2.6);
      scene.add(bed);
      const greens = new THREE.Mesh(
        new THREE.BoxGeometry(5.0, 0.35, 1.2),
        new THREE.MeshLambertMaterial({ color: 0x5cc464 })
      );
      greens.position.set(41.2, 0.65, 1.8 + i * 2.6);
      scene.add(greens);
    }
    const farmSign = makeSignSprite("🌱 和童農場", "#e6f9f1", "#126e4a", 4.2, 1.0);
    farmSign.position.set(41.2, 3.5, 4.5);
    scene.add(farmSign);

    const bHouse = new THREE.Mesh(
      new THREE.BoxGeometry(6.2, 2.1, 5.8),
      new THREE.MeshLambertMaterial({ color: 0xffd6e0 })
    );
    bHouse.position.set(41.5, 1.05, 14.5);
    scene.add(bHouse);
    const bSign = makeSignSprite("🦋 蝴蝶館", "#fff0f5", "#9d174d", 4.0, 1.0);
    bSign.position.set(41.5, 3.7, 14.5);
    scene.add(bSign);

    // 8. TREES (placed around outer perimeter so they never block central sightlines!)
    const treeCoords = [
      [-26, 24, 1.05], [-13, 28, 0.95], [13, 28, 0.95], [26, 24, 1.1],
      [-28, -15, 1.0], [26, -15, 1.0], [-37, -14, 1.05], [37, -18, 1.0]
    ];
    treeCoords.forEach(([tx, tz, sc]) => {
      const tree = createTree(tx, tz, sc);
      scene.add(tree);
      trees.push(tree);
    });

    // 9. CAMPUS NPCs (校長、教導主任、總務主任、老師、護理師 + 虛擬小夥伴)
    const npcMap = {};
    const npcList = FW.CAMPUS_NPCS.map((cfg) => {
      const char = createCharacter({
        isAdult: cfg.isAdult,
        shirtColor: cfg.shirtColor,
        accentColor: cfg.accentColor,
        label: cfg.label
      });
      char.root.position.set(cfg.x, cfg.y, cfg.z);
      scene.add(char.root);
      const entry = { cfg, char };
      npcMap[cfg.id] = entry;
      return entry;
    });

    // 10. SINGLE FOCUSED OBJECTIVE BEACON (Huge clear golden ring + bouncing diamond!)
    const beaconGroup = new THREE.Group();
    const bRing = new THREE.Mesh(
      new THREE.RingGeometry(1.3, 1.85, 32),
      new THREE.MeshBasicMaterial({ color: 0xffb703, side: THREE.DoubleSide, transparent: true, opacity: 0.92 })
    );
    bRing.rotation.x = -Math.PI / 2;
    bRing.position.y = 0.16;
    const bBeam = new THREE.Mesh(
      new THREE.CylinderGeometry(1.15, 1.15, 5.5, 20, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.2, side: THREE.DoubleSide })
    );
    bBeam.position.y = 2.8;
    const bArrow = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.65, 0),
      new THREE.MeshLambertMaterial({ color: 0xff7b00, emissive: 0xff9f1c, emissiveIntensity: 0.5 })
    );
    bArrow.position.y = 4.2;
    beaconGroup.add(bRing, bBeam, bArrow);
    beaconGroup.visible = false;
    scene.add(beaconGroup);

    // 11. 3D ITEM PICKUP CHEST/GIFT (Shown during Step B of A→B→C Quest!)
    const pickupGroup = new THREE.Group();
    const pBox = new THREE.Mesh(
      new THREE.BoxGeometry(1.2, 0.85, 1.0),
      new THREE.MeshLambertMaterial({ color: 0xff9f1c, emissive: 0xff9f1c, emissiveIntensity: 0.25 })
    );
    pBox.position.y = 0.65;
    const pRibbon = new THREE.Mesh(
      new THREE.BoxGeometry(1.26, 0.9, 0.25),
      new THREE.MeshBasicMaterial({ color: 0xffffff })
    );
    pRibbon.position.y = 0.65;
    const pStar = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.45, 0),
      new THREE.MeshBasicMaterial({ color: 0xffe066 })
    );
    pStar.position.y = 1.85;
    pickupGroup.add(pBox, pRibbon, pStar);
    pickupGroup.visible = false;
    scene.add(pickupGroup);
    let pickupSign = null;

    function setPickupVisual(visible, x, y, z, label) {
      pickupGroup.visible = visible;
      if (!visible) return;
      pickupGroup.position.set(x, y, z);
      if (pickupSign) pickupGroup.remove(pickupSign);
      pickupSign = makeSignSprite(`🎁 ${label}`, "#fff9db", "#9c4221", 4.8, 1.05);
      pickupSign.position.y = 2.95;
      pickupGroup.add(pickupSign);
    }

    // 12. GROUND GUIDING STAR TRAIL (Leads player smoothly to current objective!)
    const trailDots = [];
    const trailMat = new THREE.MeshBasicMaterial({ color: 0xffb703, transparent: true, opacity: 0.85 });
    const trailGeo = new THREE.SphereGeometry(0.26, 8, 6);
    for (let i = 0; i < 10; i++) {
      const dot = new THREE.Mesh(trailGeo, trailMat);
      dot.visible = false;
      scene.add(dot);
      trailDots.push(dot);
    }

    function updateGuideTrail(fromPos, toPos, elapsed) {
      if (!toPos) {
        trailDots.forEach((d) => (d.visible = false));
        return;
      }
      const dist = fromPos.distanceTo(toPos);
      if (dist < 3.2) {
        trailDots.forEach((d) => (d.visible = false));
        return;
      }
      trailDots.forEach((dot, i) => {
        const t = ((i + 0.5) / trailDots.length + (elapsed * 0.22) % (1 / trailDots.length));
        const clampedT = Math.min(0.95, t);
        dot.position.lerpVectors(fromPos, toPos, clampedT);
        dot.position.y += 0.35 + Math.sin(elapsed * 5 + i) * 0.14;
        dot.visible = true;
      });
    }

    // 13. MULTI-CLUE 3D ORBS (for clue_search missions!)
    const clueGroup = new THREE.Group();
    scene.add(clueGroup);
    let clueOrbs = [];

    function setClueOrbs(clues) {
      while (clueGroup.children.length > 0) {
        clueGroup.remove(clueGroup.children[0]);
      }
      clueOrbs = [];
      if (!clues || !clues.length) return;
      clues.forEach((loc, idx) => {
        const g = new THREE.Group();
        g.position.set(loc.x, loc.y, loc.z);
        const orb = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.62, 1),
          new THREE.MeshLambertMaterial({ color: 0xffd166, emissive: 0xff9f1c, emissiveIntensity: 0.45 })
        );
        orb.position.y = 1.45;
        const ring = new THREE.Mesh(
          new THREE.RingGeometry(0.85, 1.25, 24),
          new THREE.MeshBasicMaterial({ color: 0xffb703, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
        );
        ring.rotation.x = -Math.PI / 2;
        ring.position.y = 0.16;
        const tag = makeSignSprite(`🔍 ${loc.label}`, "#fff9db", "#9c4221", 5.2, 1.05);
        tag.position.y = 2.85;
        g.add(orb, ring, tag);
        clueGroup.add(g);
        clueOrbs.push({ idx, loc, group: g, orb, collected: false });
      });
    }

    // 14. 3D CELEBRATION SPARKLE PARTICLES
    const particles = [];
    function spawnBurst(pos, colorHex) {
      const col = colorHex || 0xffd166;
      for (let i = 0; i < 18; i++) {
        const m = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.2, 0),
          new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? col : 0x4cc9f0 })
        );
        m.position.set(pos.x, pos.y + 1.2, pos.z);
        const angle = Math.random() * Math.PI * 2;
        const speed = 2.5 + Math.random() * 4.0;
        scene.add(m);
        particles.push({
          mesh: m,
          vx: Math.cos(angle) * speed,
          vy: 3.5 + Math.random() * 4.0,
          vz: Math.sin(angle) * speed,
          life: 1.0
        });
      }
    }

    function updateParticles(dt) {
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life -= dt * 1.15;
        if (p.life <= 0) {
          scene.remove(p.mesh);
          particles.splice(i, 1);
        } else {
          p.vy -= 9.5 * dt;
          p.mesh.position.x += p.vx * dt;
          p.mesh.position.y = Math.max(0.2, p.mesh.position.y + p.vy * dt);
          p.mesh.position.z += p.vz * dt;
          p.mesh.scale.setScalar(p.life);
          p.mesh.rotation.y += dt * 6;
        }
      }
    }

    return {
      trees,
      npcList,
      npcMap,
      beaconGroup,
      bArrow,
      bRing,
      pickupGroup,
      pStar,
      setPickupVisual,
      setClueOrbs,
      getClueOrbs: () => clueOrbs,
      updateGuideTrail,
      spawnBurst,
      updateParticles
    };
  }

  window.HeroCampus = {
    createCharacter,
    buildFriendlyCampus
  };
})();
