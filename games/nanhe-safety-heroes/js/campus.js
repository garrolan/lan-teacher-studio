/**
 * js/campus.js
 * Bright, friendly 3D Nanhe Elementary School Campus & Articulated Characters (Three.js r128)
 */
(function () {
  function makeSignSprite(text, bgColor, textColor, scaleX, scaleY) {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 128;
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = bgColor || "rgba(255,255,255,0.92)";
    ctx.strokeStyle = "#1d3557";
    ctx.lineWidth = 8;
    roundRect(ctx, 8, 8, 496, 112, 26);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = textColor || "#1d3557";
    ctx.font = "bold 52px 'Microsoft JhengHei', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, 256, 66);

    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true });
    const sprite = new THREE.Sprite(mat);
    sprite.scale.set(scaleX || 5.4, scaleY || 1.35, 1);
    return sprite;
  }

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

  function createTree(x, z, scale) {
    const g = new THREE.Group();
    const s = scale || 1;
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28 * s, 0.4 * s, 2.2 * s, 8),
      new THREE.MeshLambertMaterial({ color: 0x8d6346 })
    );
    trunk.position.y = 1.1 * s;
    trunk.castShadow = true;
    g.add(trunk);

    const leafMat = new THREE.MeshLambertMaterial({ color: 0x56b868 });
    const leafMat2 = new THREE.MeshLambertMaterial({ color: 0x6fd17d });
    const c1 = new THREE.Mesh(new THREE.SphereGeometry(1.45 * s, 10, 8), leafMat);
    c1.position.set(0, 2.7 * s, 0);
    c1.castShadow = true;
    g.add(c1);

    const c2 = new THREE.Mesh(new THREE.SphereGeometry(1.05 * s, 9, 8), leafMat2);
    c2.position.set(0.65 * s, 3.2 * s, 0.3 * s);
    g.add(c2);

    g.position.set(x, 0, z);
    return g;
  }

  function createDesk(x, y, z, colorTop) {
    const g = new THREE.Group();
    const topMat = new THREE.MeshLambertMaterial({ color: colorTop || 0xe7b97a });
    const legMat = new THREE.MeshLambertMaterial({ color: 0x6c7a89 });

    const top = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.14, 1.05), topMat);
    top.position.y = 0.92;
    top.castShadow = true;
    top.receiveShadow = true;
    g.add(top);

    const legGeo = new THREE.BoxGeometry(0.1, 0.9, 0.1);
    [[-0.7, -0.42], [0.7, -0.42], [-0.7, 0.42], [0.7, 0.42]].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(legGeo, legMat);
      leg.position.set(lx, 0.45, lz);
      g.add(leg);
    });

    g.position.set(x, y, z);
    return g;
  }

  function createBookshelf(x, y, z) {
    const g = new THREE.Group();
    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 2.6, 3.2),
      new THREE.MeshLambertMaterial({ color: 0xb67b4b })
    );
    frame.position.y = 1.3;
    frame.castShadow = true;
    g.add(frame);

    const bookColors = [0xff6b6b, 0x4ecdc4, 0xffd166, 0x5c7cfa, 0x51cf66];
    for (let row = 0; row < 3; row++) {
      for (let b = 0; b < 5; b++) {
        const book = new THREE.Mesh(
          new THREE.BoxGeometry(0.6, 0.52, 0.42),
          new THREE.MeshLambertMaterial({ color: bookColors[(row + b) % bookColors.length] })
        );
        book.position.set(0.32, 0.65 + row * 0.72, -1.0 + b * 0.5);
        g.add(book);
      }
    }
    g.position.set(x, y, z);
    return g;
  }

  /**
   * Build an articulated cute 3D student or teacher character
   */
  function createCharacter(opts) {
    const options = opts || {};
    const root = new THREE.Group();

    const bodyGroup = new THREE.Group();
    root.add(bodyGroup);

    const shirtColor = options.shirtColor || 0x3b9eff;
    const pantsColor = options.pantsColor || 0x2b4162;
    const skinColor = 0xffd6b0;
    const hairColor = options.hairColor || 0x2d2424;

    // Legs
    const legGeo = new THREE.CylinderGeometry(0.14, 0.13, 0.65, 8);
    const legMat = new THREE.MeshLambertMaterial({ color: pantsColor });
    const leftLeg = new THREE.Mesh(legGeo, legMat);
    leftLeg.position.set(-0.18, 0.34, 0);
    leftLeg.castShadow = true;
    bodyGroup.add(leftLeg);

    const rightLeg = new THREE.Mesh(legGeo, legMat);
    rightLeg.position.set(0.18, 0.34, 0);
    rightLeg.castShadow = true;
    bodyGroup.add(rightLeg);

    // Torso
    const torso = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.32, 0.78, 10),
      new THREE.MeshLambertMaterial({ color: shirtColor })
    );
    torso.position.y = 1.02;
    torso.castShadow = true;
    bodyGroup.add(torso);

    // Optional teacher high-vis vest
    if (options.isTeacher) {
      const vest = new THREE.Mesh(
        new THREE.CylinderGeometry(0.31, 0.34, 0.64, 10),
        new THREE.MeshLambertMaterial({ color: 0xffa62b })
      );
      vest.position.y = 1.03;
      bodyGroup.add(vest);
    }

    // Head
    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.33, 12, 10),
      new THREE.MeshLambertMaterial({ color: skinColor })
    );
    head.position.y = 1.66;
    head.castShadow = true;
    bodyGroup.add(head);

    // Hair cap
    const hair = new THREE.Mesh(
      new THREE.SphereGeometry(0.35, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55),
      new THREE.MeshLambertMaterial({ color: hairColor })
    );
    hair.position.y = 1.71;
    bodyGroup.add(hair);

    // Friendly eyes
    const eyeGeo = new THREE.SphereGeometry(0.04, 6, 6);
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x1d2530 });
    const eyeL = new THREE.Mesh(eyeGeo, eyeMat);
    eyeL.position.set(-0.11, 1.68, 0.29);
    const eyeR = new THREE.Mesh(eyeGeo, eyeMat);
    eyeR.position.set(0.11, 1.68, 0.29);
    bodyGroup.add(eyeL, eyeR);

    // Arms (pivoted at shoulder)
    const armGeo = new THREE.CylinderGeometry(0.09, 0.08, 0.58, 8);
    const armMat = new THREE.MeshLambertMaterial({ color: shirtColor });

    const leftArmPivot = new THREE.Group();
    leftArmPivot.position.set(-0.37, 1.32, 0);
    const leftArm = new THREE.Mesh(armGeo, armMat);
    leftArm.position.y = -0.24;
    leftArmPivot.add(leftArm);
    bodyGroup.add(leftArmPivot);

    const rightArmPivot = new THREE.Group();
    rightArmPivot.position.set(0.37, 1.32, 0);
    const rightArm = new THREE.Mesh(armGeo, armMat);
    rightArm.position.y = -0.24;
    rightArmPivot.add(rightArm);
    bodyGroup.add(rightArmPivot);

    // Backpack (student) — also moves overhead when protecting head!
    let backpack = null;
    if (!options.isTeacher) {
      backpack = new THREE.Mesh(
        new THREE.BoxGeometry(0.46, 0.52, 0.24),
        new THREE.MeshLambertMaterial({ color: options.bagColor || 0xff9f1c })
      );
      backpack.position.set(0, 1.06, -0.34);
      backpack.castShadow = true;
      bodyGroup.add(backpack);
    }

    if (options.label) {
      const tag = makeSignSprite(
        options.label,
        options.isTeacher ? "rgba(255, 243, 214, 0.96)" : "rgba(255, 255, 255, 0.92)",
        "#1d3557",
        2.9,
        0.78
      );
      tag.position.y = 2.48;
      root.add(tag);
    }

    return {
      root,
      bodyGroup,
      leftLeg,
      rightLeg,
      leftArmPivot,
      rightArmPivot,
      backpack,
      head
    };
  }

  /**
   * Build the full 3D Nanhe Elementary School Campus
   */
  function buildNanheCampus(scene) {
    const swayingProps = [];
    const colliders = []; // simple AABB colliders for exterior obstacles if needed
    const dynamicGroup = new THREE.Group();
    scene.add(dynamicGroup);

    // 1. Base Ground Lawn
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(160, 120),
      new THREE.MeshLambertMaterial({ color: 0x9bd688 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    // Front Road (竹16)
    const road = new THREE.Mesh(
      new THREE.PlaneGeometry(150, 8),
      new THREE.MeshLambertMaterial({ color: 0x7b8894 })
    );
    road.rotation.x = -Math.PI / 2;
    road.position.set(0, 0.02, 37);
    scene.add(road);

    // Paved Central Courtyard & Walkways
    const plaza = new THREE.Mesh(
      new THREE.PlaneGeometry(110, 56),
      new THREE.MeshLambertMaterial({ color: 0xe9e4d8 })
    );
    plaza.rotation.x = -Math.PI / 2;
    plaza.position.set(4, 0.03, 6);
    plaza.receiveShadow = true;
    scene.add(plaza);

    // =====================================================
    // 2. LOWER PLAYGROUND (下操場) — OFFICIAL ASSEMBLY AREA
    // =====================================================
    const lowerCourt = new THREE.Mesh(
      new THREE.BoxGeometry(46, 0.08, 15.5),
      new THREE.MeshLambertMaterial({ color: 0x3da87e })
    );
    lowerCourt.position.set(0, 0.04, -6);
    lowerCourt.receiveShadow = true;
    scene.add(lowerCourt);

    // Court white border lines
    const lineMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const topLine = new THREE.Mesh(new THREE.PlaneGeometry(44, 0.25), lineMat);
    topLine.rotation.x = -Math.PI / 2;
    topLine.position.set(0, 0.1, -13);
    const botLine = topLine.clone();
    botLine.position.set(0, 0.1, 1);
    scene.add(topLine, botLine);

    // Center Circle (Official Final Assembly Point)
    const centerRing = new THREE.Mesh(
      new THREE.RingGeometry(2.6, 3.0, 32),
      new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide })
    );
    centerRing.rotation.x = -Math.PI / 2;
    centerRing.position.set(0, 0.11, -6);
    scene.add(centerRing);

    const assemblyPad = new THREE.Mesh(
      new THREE.CircleGeometry(2.55, 32),
      new THREE.MeshBasicMaterial({ color: 0x24b47e })
    );
    assemblyPad.rotation.x = -Math.PI / 2;
    assemblyPad.position.set(0, 0.105, -6);
    scene.add(assemblyPad);

    const assemblySign = makeSignSprite("🚩 最終集合地點（下操場）", "#e6f9f1", "#0f6e4b", 7.4, 1.55);
    assemblySign.position.set(0, 4.8, -6);
    scene.add(assemblySign);

    // Command Center Tent (指揮中心 — East Center of Lower Playground)
    const cmdGroup = new THREE.Group();
    const tentRoof = new THREE.Mesh(
      new THREE.ConeGeometry(2.5, 1.3, 4),
      new THREE.MeshLambertMaterial({ color: 0xffb703 })
    );
    tentRoof.rotation.y = Math.PI / 4;
    tentRoof.position.y = 3.0;
    tentRoof.castShadow = true;
    cmdGroup.add(tentRoof);
    [[-1.4, -1.4], [1.4, -1.4], [-1.4, 1.4], [1.4, 1.4]].forEach(([px, pz]) => {
      const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.08, 2.4, 6),
        new THREE.MeshLambertMaterial({ color: 0xeeeeee })
      );
      pole.position.set(px, 1.2, pz);
      cmdGroup.add(pole);
    });
    const cmdSign = makeSignSprite("📢 指揮中心", "#fff6db", "#9c5900", 4.2, 1.05);
    cmdSign.position.set(0, 4.4, 0);
    cmdGroup.add(cmdSign);
    cmdGroup.position.set(11, 0, -6);
    scene.add(cmdGroup);

    // First Aid Station Tent (急救站 — West Side of Lower Playground)
    const aidGroup = new THREE.Group();
    const aidRoof = new THREE.Mesh(
      new THREE.ConeGeometry(2.2, 1.2, 4),
      new THREE.MeshLambertMaterial({ color: 0xffffff })
    );
    aidRoof.rotation.y = Math.PI / 4;
    aidRoof.position.y = 2.9;
    aidGroup.add(aidRoof);
    const crossH = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.28, 0.1), new THREE.MeshBasicMaterial({ color: 0xe63946 }));
    crossH.position.set(0, 2.4, 1.45);
    const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.1, 0.1), new THREE.MeshBasicMaterial({ color: 0xe63946 }));
    crossV.position.set(0, 2.4, 1.45);
    aidGroup.add(crossH, crossV);
    const aidSign = makeSignSprite("🏥 急救站", "#ffeef0", "#c1121f", 3.6, 0.95);
    aidSign.position.set(0, 4.2, 0);
    aidGroup.add(aidSign);
    aidGroup.position.set(-18, 0, -6);
    scene.add(aidGroup);

    // =====================================================
    // 3. RETAINING WALLS (護坡擋土牆) & UPPER PLAYGROUND (上操場)
    // =====================================================
    const wallMat = new THREE.MeshLambertMaterial({ color: 0xbec5cc });
    const leftRetain = new THREE.Mesh(new THREE.BoxGeometry(20, 2.4, 2.2), wallMat);
    leftRetain.position.set(-13, 1.2, -16.8);
    leftRetain.castShadow = true;
    const rightRetain = new THREE.Mesh(new THREE.BoxGeometry(20, 2.4, 2.2), wallMat);
    rightRetain.position.set(13, 1.2, -16.8);
    rightRetain.castShadow = true;
    scene.add(leftRetain, rightRetain);

    // Central Playground Stairs (操場階梯)
    for (let s = 0; s < 6; s++) {
      const step = new THREE.Mesh(
        new THREE.BoxGeometry(6, 0.4, 0.55),
        new THREE.MeshLambertMaterial({ color: 0xd9dee3 })
      );
      step.position.set(0, 0.2 + s * 0.4, -15.6 - s * 0.5);
      scene.add(step);
    }

    // Upper Playground Platform & Track
    const upperBase = new THREE.Mesh(
      new THREE.BoxGeometry(56, 2.4, 15),
      new THREE.MeshLambertMaterial({ color: 0x8cc97b })
    );
    upperBase.position.set(0, 1.2, -25.5);
    scene.add(upperBase);

    const track = new THREE.Mesh(
      new THREE.BoxGeometry(48, 0.14, 10.5),
      new THREE.MeshLambertMaterial({ color: 0xd96b52 })
    );
    track.position.set(0, 2.44, -25.5);
    scene.add(track);

    const infield = new THREE.Mesh(
      new THREE.BoxGeometry(38, 0.16, 6.2),
      new THREE.MeshLambertMaterial({ color: 0x6ec46b })
    );
    infield.position.set(0, 2.46, -25.5);
    scene.add(infield);

    const upperSign = makeSignSprite("🏃 上操場（撤離請走中央階梯）", "#ffffff", "#1d3557", 6.5, 1.25);
    upperSign.position.set(0, 5.4, -25.5);
    scene.add(upperSign);

    // =====================================================
    // 4. MAIN TEACHING BUILDING (教學大樓 1F & 2F — Open-Cutaway)
    // =====================================================
    const floorMat1F = new THREE.MeshLambertMaterial({ color: 0xf7efe0 });
    const floorMat2F = new THREE.MeshLambertMaterial({ color: 0xfdf5e6 });
    const wallCream = new THREE.MeshLambertMaterial({ color: 0xfff3d6 });
    const trimBlue = new THREE.MeshLambertMaterial({ color: 0x5aa9e6 });
    const pillarMat = new THREE.MeshLambertMaterial({ color: 0xf2d9b1 });

    // 1F Slab (West -25 to East +26, Z: 10 to 18.5)
    const mainSlab1F = new THREE.Mesh(new THREE.BoxGeometry(52, 0.18, 9.2), floorMat1F);
    mainSlab1F.position.set(0.5, 0.09, 14.2);
    mainSlab1F.receiveShadow = true;
    scene.add(mainSlab1F);

    // 2F Group (auto-hidden when player is inside 1F for unobstructed classroom view!)
    const upperFloorGroup = new THREE.Group();
    scene.add(upperFloorGroup);

    // 2F Slab (Leave an open cutaway above Central Hallway or clean walkable 2F floor)
    const mainSlab2FW = new THREE.Mesh(new THREE.BoxGeometry(22.5, 0.25, 8.8), floorMat2F);
    mainSlab2FW.position.set(-14.2, 4.38, 14.2);
    mainSlab2FW.receiveShadow = true;
    const mainSlab2FE = new THREE.Mesh(new THREE.BoxGeometry(23.5, 0.25, 8.8), floorMat2F);
    mainSlab2FE.position.set(14.0, 4.38, 14.2);
    mainSlab2FE.receiveShadow = true;
    upperFloorGroup.add(mainSlab2FW, mainSlab2FE);

    // Low cutaway back walls (South side z=18.5) with bright blue window strips
    const backWall1F = new THREE.Mesh(new THREE.BoxGeometry(52, 3.6, 0.35), wallCream);
    backWall1F.position.set(0.5, 1.8, 18.6);
    const backWall2F = new THREE.Mesh(new THREE.BoxGeometry(52, 2.2, 0.35), wallCream);
    backWall2F.position.set(0.5, 5.5, 18.6);
    scene.add(backWall1F);
    upperFloorGroup.add(backWall2F);

    // Room divider walls (low/clean so camera never gets blocked!)
    [-19, -12, -3.4, 3.4, 11.2, 18.5].forEach((wx) => {
      const div1 = new THREE.Mesh(new THREE.BoxGeometry(0.28, 3.2, 8.2), wallCream);
      div1.position.set(wx, 1.6, 14.2);
      scene.add(div1);
    });

    // Central Hallway Pillars (中廊結構柱 — shelter point for hallway scenario!)
    [[-2.2, 12.2], [2.2, 12.2], [-2.2, 16.5], [2.2, 16.5]].forEach(([px, pz]) => {
      const pil = new THREE.Mesh(new THREE.BoxGeometry(0.65, 4.4, 0.65), pillarMat);
      pil.position.set(px, 2.2, pz);
      pil.castShadow = true;
      scene.add(pil);
    });

    // 1F Classroom Interior (三甲教室 x: 3.6..11, z: 10.5..18)
    const blackboard = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 1.6, 4.2),
      new THREE.MeshLambertMaterial({ color: 0x265c42 })
    );
    blackboard.position.set(10.9, 1.8, 14.2);
    scene.add(blackboard);
    // Desks in 三甲教室
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 2; c++) {
        scene.add(createDesk(5.6 + r * 2.4, 0.18, 12.8 + c * 2.4, 0xe8ba7b));
      }
    }

    // 2F Library Interior (圖書室 x: -11..-3.6, y: 4.5, z: 10.5..18)
    const shelf1 = createBookshelf(-9.2, 4.5, 13.0);
    const shelf2 = createBookshelf(-9.2, 4.5, 16.2);
    upperFloorGroup.add(shelf1, shelf2);
    swayingProps.push({ obj: shelf1, baseRotZ: 0, amp: 0.06 });
    swayingProps.push({ obj: shelf2, baseRotZ: 0, amp: 0.07 });
    upperFloorGroup.add(createDesk(-5.2, 4.5, 13.0, 0x8ecae6));
    upperFloorGroup.add(createDesk(-5.2, 4.5, 15.6, 0x8ecae6));

    // 2F Activity Center / East Classroom (x: 4..18, y: 4.5)
    upperFloorGroup.add(createDesk(7.5, 4.5, 13.5, 0xf4a261));
    upperFloorGroup.add(createDesk(10.5, 4.5, 13.5, 0xf4a261));
    upperFloorGroup.add(createDesk(7.5, 4.5, 16.0, 0xf4a261));

    // Official West & East Staircases connecting 2F (z=11.4, y=4.5) down to 1F (z=8.4, y=0)
    function buildStaircase(x) {
      const g = new THREE.Group();
      const steps = 10;
      for (let i = 0; i < steps; i++) {
        const t = i / (steps - 1);
        const st = new THREE.Mesh(
          new THREE.BoxGeometry(1.9, 0.42, 0.42),
          new THREE.MeshLambertMaterial({ color: 0xe3e9ef })
        );
        st.position.set(x, 0.22 + t * 4.1, 8.4 + t * 3.0);
        g.add(st);
      }
      // Handrails (扶手)
      const railGeo = new THREE.BoxGeometry(0.1, 0.12, 5.4);
      const railL = new THREE.Mesh(railGeo, trimBlue);
      railL.position.set(x - 0.9, 2.8, 9.9);
      railL.rotation.x = Math.atan2(4.5, 3.0);
      const railR = railL.clone();
      railR.position.x = x + 0.9;
      g.add(railL, railR);
      scene.add(g);
    }
    buildStaircase(-2.2); // West staircase (from Library / 2F West)
    buildStaircase(2.4);  // East staircase (from 2F Activity Center)

    // Building Signs
    const signHall = makeSignSprite("中廊穿堂", "#ffffff", "#1d3557", 3.8, 0.95);
    signHall.position.set(0, 4.1, 10.2);
    const sign3A = makeSignSprite("1F 三甲教室", "#fff8e6", "#8c5400", 4.2, 0.95);
    sign3A.position.set(7.2, 3.8, 10.2);
    const signLib = makeSignSprite("2F 圖書室", "#e6f5ff", "#1c6fc2", 4.2, 0.95);
    signLib.position.set(-6.8, 7.6, 10.2);
    const signAct = makeSignSprite("2F 活動中心／教室", "#fff0eb", "#b84323", 5.2, 0.95);
    signAct.position.set(11.5, 7.6, 10.2);
    scene.add(signHall, sign3A, signLib, signAct);

    // =====================================================
    // 5. WEST ADMIN & SCIENCE BUILDING (行政樓 & 2F 自然教室)
    // =====================================================
    const adminSlab1F = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.18, 22), floorMat1F);
    adminSlab1F.position.set(-30, 0.09, -1);
    const adminSlab2F = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.25, 22), floorMat2F);
    adminSlab2F.position.set(-30, 4.38, -1);
    const adminBackWall = new THREE.Mesh(new THREE.BoxGeometry(0.35, 6.8, 22), wallCream);
    adminBackWall.position.set(-33.5, 3.4, -1);
    scene.add(adminSlab1F, adminSlab2F, adminBackWall);

    // Science Room lab tables (2F x:-30, z: 0..6)
    scene.add(createDesk(-29.2, 4.5, 1.5, 0xa8dadc));
    scene.add(createDesk(-29.2, 4.5, 4.4, 0xa8dadc));
    // Science Equipment Shelf (hazard!)
    const sciShelf = createBookshelf(-32.2, 4.5, 6.2);
    scene.add(sciShelf);
    swayingProps.push({ obj: sciShelf, baseRotZ: 0, amp: 0.065 });

    // Official North Staircase of Admin Building (2F z=-8 -> 1F z=-11)
    for (let i = 0; i < 10; i++) {
      const t = i / 9;
      const st = new THREE.Mesh(
        new THREE.BoxGeometry(2.2, 0.42, 0.42),
        new THREE.MeshLambertMaterial({ color: 0xe3e9ef })
      );
      st.position.set(-28.4, 0.22 + t * 4.1, -11.0 + t * 3.0);
      scene.add(st);
    }

    const signSci = makeSignSprite("2F 自然教室", "#e6f9f1", "#126e4a", 4.2, 0.95);
    signSci.position.set(-30, 7.6, 3.5);
    const signOffice = makeSignSprite("1F 辦公室・校長室", "#fff8e6", "#8c5400", 5.0, 0.95);
    signOffice.position.set(-26.2, 3.4, -4.0);
    scene.add(signSci, signOffice);

    // =====================================================
    // 6. STAGE (司令台) & GARDEN (花園) & FRONT ROUNDABOUT (圓環)
    // =====================================================
    const stage = new THREE.Mesh(
      new THREE.BoxGeometry(6.5, 0.9, 3.2),
      new THREE.MeshLambertMaterial({ color: 0xdfd3be })
    );
    stage.position.set(0, 0.45, 5.2);
    stage.castShadow = true;
    scene.add(stage);

    // Garden (花園)
    const gardenBed = new THREE.Mesh(
      new THREE.CylinderGeometry(4.2, 4.5, 0.45, 16),
      new THREE.MeshLambertMaterial({ color: 0x6ac46d })
    );
    gardenBed.scale.set(1.5, 1, 0.72);
    gardenBed.position.set(-15, 0.22, 5.8);
    scene.add(gardenBed);

    // Front Gate & Roundabout (校門口 & 圓環)
    const roundabout = new THREE.Mesh(
      new THREE.CylinderGeometry(4.2, 4.5, 0.5, 20),
      new THREE.MeshLambertMaterial({ color: 0x70c774 })
    );
    roundabout.position.set(0, 0.25, 25.5);
    scene.add(roundabout);

    const gatePillarL = new THREE.Mesh(new THREE.BoxGeometry(1.1, 3.4, 1.1), wallCream);
    gatePillarL.position.set(-4.5, 1.7, 32.5);
    const gatePillarR = gatePillarL.clone();
    gatePillarR.position.x = 4.5;
    scene.add(gatePillarL, gatePillarR);

    const gateSign = makeSignSprite("🏫 南和國小校門口", "#ffffff", "#1d3557", 5.6, 1.15);
    gateSign.position.set(0, 4.5, 32.5);
    scene.add(gateSign);

    // =====================================================
    // 7. EAST CAMPUS: PLAYGROUND EQUIPMENT, KITCHEN, HETONG FARM, BUTTERFLY HOUSE
    // =====================================================
    // Playground Equipment (遊戲器材區 x: 31, z: -6)
    const playPad = new THREE.Mesh(
      new THREE.CylinderGeometry(4.8, 4.8, 0.12, 18),
      new THREE.MeshLambertMaterial({ color: 0xffe699 })
    );
    playPad.position.set(31, 0.06, -6);
    scene.add(playPad);

    const slideTower = new THREE.Mesh(
      new THREE.BoxGeometry(2.2, 2.8, 2.2),
      new THREE.MeshLambertMaterial({ color: 0x4ea8de })
    );
    slideTower.position.set(31, 1.4, -6.5);
    const slideChute = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 0.2, 3.2),
      new THREE.MeshLambertMaterial({ color: 0xff7b54 })
    );
    slideChute.position.set(31, 1.2, -4.3);
    slideChute.rotation.x = 0.55;
    scene.add(slideTower, slideChute);

    // Kitchen (廚房 x: 42, z: -8)
    const kitchen = new THREE.Mesh(
      new THREE.BoxGeometry(7, 4.2, 9),
      new THREE.MeshLambertMaterial({ color: 0xf9e5c8 })
    );
    kitchen.position.set(42, 2.1, -8);
    kitchen.castShadow = true;
    scene.add(kitchen);
    const kitchenSign = makeSignSprite("🍳 廚房", "#ffffff", "#1d3557", 3.0, 0.85);
    kitchenSign.position.set(42, 5.2, -8);
    scene.add(kitchenSign);

    // Hetong Farm (和童農場 x: 41, z: 4.5)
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
    farmSign.position.set(41.2, 3.8, 4.5);
    scene.add(farmSign);

    // Butterfly House (蝴蝶館 x: 41.5, z: 14.5)
    const bHouse = new THREE.Mesh(
      new THREE.BoxGeometry(6.5, 3.8, 6.2),
      new THREE.MeshLambertMaterial({ color: 0xffd6e0 })
    );
    bHouse.position.set(41.5, 1.9, 14.5);
    bHouse.castShadow = true;
    scene.add(bHouse);
    const bSign = makeSignSprite("🦋 蝴蝶館", "#fff0f5", "#9d174d", 3.8, 0.95);
    bSign.position.set(41.5, 4.9, 14.5);
    scene.add(bSign);

    // =====================================================
    // 8. CHEERFUL TREES AROUND CAMPUS (sway gently in quake!)
    // =====================================================
    const treeCoords = [
      [-23, 22, 1.1], [-12, 26, 1.0], [12, 26, 1.0], [24, 24, 1.25], // Big banyan near east front
      [-24, 4, 0.95], [16, 4, 0.9], [24, 4, 0.9],
      [-25, -14, 1.0], [25, -14, 1.0], [-36, -15, 1.1], [36, -18, 1.0]
    ];
    treeCoords.forEach(([tx, tz, sc]) => {
      const tree = createTree(tx, tz, sc);
      scene.add(tree);
      swayingProps.push({ obj: tree, baseRotZ: 0, amp: 0.045 });
    });

    // =====================================================
    // 9. ASSEMBLY POINT CLASSMATES & COMMAND CENTER TEACHER
    // =====================================================
    const commandTeacher = createCharacter({
      isTeacher: true,
      shirtColor: 0x2b8be6,
      label: "📢 指揮中心師長"
    });
    commandTeacher.root.position.set(9.6, 0, -6);
    commandTeacher.root.rotation.y = -Math.PI / 2;
    scene.add(commandTeacher.root);

    // Friendly classmates lined up near assembly point
    const classmates = [];
    const cmPositions = [
      [-1.8, -7.8], [0, -7.8], [1.8, -7.8],
      [-1.8, -9.6], [1.8, -9.6]
    ];
    cmPositions.forEach(([cx, cz], idx) => {
      const cm = createCharacter({
        shirtColor: idx % 2 === 0 ? 0x56cfe1 : 0x72efdd,
        bagColor: idx % 2 === 0 ? 0xff7b54 : 0xffb703
      });
      cm.root.position.set(cx, 0, cz);
      scene.add(cm.root);
      classmates.push(cm);
    });

    // =====================================================
    // 10. DYNAMIC MARKERS (Shelter Beacon, Route Path, Guide Teacher, Blocked Debris)
    // =====================================================
    const shelterBeacon = new THREE.Group();
    const sRing = new THREE.Mesh(
      new THREE.RingGeometry(1.1, 1.55, 28),
      new THREE.MeshBasicMaterial({ color: 0x24b47e, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
    );
    sRing.rotation.x = -Math.PI / 2;
    sRing.position.y = 0.14;
    const sGlow = new THREE.Mesh(
      new THREE.CylinderGeometry(1.1, 1.1, 2.2, 20, 1, true),
      new THREE.MeshBasicMaterial({ color: 0x38d39f, transparent: true, opacity: 0.2, side: THREE.DoubleSide })
    );
    sGlow.position.y = 1.1;
    shelterBeacon.add(sRing, sGlow);
    shelterBeacon.visible = false;
    dynamicGroup.add(shelterBeacon);

    // Guiding Teacher (repositioned per scenario)
    const guideTeacher = createCharacter({
      isTeacher: true,
      shirtColor: 0x24b47e,
      label: "🦺 導護老師"
    });
    guideTeacher.root.visible = false;
    dynamicGroup.add(guideTeacher.root);

    // Blocked Path Barrier Prop (non-scary fallen flowerpots + yellow caution cones)
    const blockedProp = new THREE.Group();
    const barrierBar = new THREE.Mesh(
      new THREE.BoxGeometry(4.2, 0.35, 0.25),
      new THREE.MeshLambertMaterial({ color: 0xffb703 })
    );
    barrierBar.position.y = 0.85;
    blockedProp.add(barrierBar);
    [-1.6, 0, 1.6].forEach((ox) => {
      const cone = new THREE.Mesh(
        new THREE.ConeGeometry(0.32, 0.85, 8),
        new THREE.MeshLambertMaterial({ color: 0xf97352 })
      );
      cone.position.set(ox, 0.42, 0);
      blockedProp.add(cone);
    });
    const pot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.4, 0.28, 0.65, 10),
      new THREE.MeshLambertMaterial({ color: 0xc86d51 })
    );
    pot.rotation.z = Math.PI / 2.2;
    pot.position.set(0.6, 0.3, 0.65);
    blockedProp.add(pot);
    const blockSign = makeSignSprite("🚧 通道受阻・請聽師長改道", "#fff3ee", "#b83a1d", 4.6, 0.95);
    blockSign.position.set(0, 2.3, 0);
    blockedProp.add(blockSign);
    blockedProp.visible = false;
    dynamicGroup.add(blockedProp);

    // Route Waypoint Markers container
    const routeGroup = new THREE.Group();
    dynamicGroup.add(routeGroup);

    function setRouteMarkers(waypoints, visible) {
      while (routeGroup.children.length > 0) {
        routeGroup.remove(routeGroup.children[0]);
      }
      if (!visible || !waypoints || waypoints.length === 0) return;

      waypoints.forEach((wp, idx) => {
        const isFinal = idx === waypoints.length - 1;
        const ring = new THREE.Mesh(
          new THREE.RingGeometry(0.7, 1.05, 24),
          new THREE.MeshBasicMaterial({
            color: isFinal ? 0x24b47e : 0x2b8be6,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.85
          })
        );
        ring.rotation.x = -Math.PI / 2;
        ring.position.set(wp.x, wp.y + 0.16, wp.z);
        routeGroup.add(ring);

        // Floating diamond arrow
        const arrow = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.42, 0),
          new THREE.MeshLambertMaterial({ color: isFinal ? 0x24b47e : 0xffb703 })
        );
        arrow.position.set(wp.x, wp.y + 1.5, wp.z);
        arrow.userData.baseY = wp.y + 1.5;
        arrow.userData.isFloating = true;
        routeGroup.add(arrow);
      });
    }

    return {
      swayingProps,
      colliders,
      upperFloorGroup,
      shelterBeacon,
      guideTeacher,
      commandTeacher,
      classmates,
      blockedProp,
      routeGroup,
      setRouteMarkers
    };
  }

  window.NanheCampus = {
    createCharacter,
    buildNanheCampus
  };
})();
