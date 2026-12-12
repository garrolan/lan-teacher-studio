/**
 * js/scene_campus.js
 * 第一層：南和國小旅行基地（參考真實南和國小校園配置與既有 3D 遊戲視覺風格）
 * - 開闊無遮擋低多邊形 3D 建築風格
 * - 下操場中央：神祕 3D 地球儀傳送台（觸發第二層 3D 互動地球）
 * - 東側庭園：世界旅行展示館（動態陳列玩家收集到的各國紀念品）
 * - 中廊左右：臺灣家鄉文化站 & 跨國比較任務站
 * - 提供共用低多邊形角色與立牌工廠供第三層各國場景使用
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

  function makeSignSprite(text, bgColor, textColor, scaleX, scaleY) {
    const canvas = document.createElement("canvas");
    canvas.width = 860;
    canvas.height = 152;
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = bgColor || "rgba(255,255,255,0.96)";
    ctx.strokeStyle = "#1d3557";
    ctx.lineWidth = 10;
    roundRect(ctx, 12, 12, 836, 128, 34);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = textColor || "#1d3557";
    let fontSize = 52;
    ctx.font = `bold ${fontSize}px 'Microsoft JhengHei', 'PingFang TC', sans-serif`;
    const maxTextWidth = 776;
    while (ctx.measureText(text).width > maxTextWidth && fontSize > 28) {
      fontSize -= 2;
      ctx.font = `bold ${fontSize}px 'Microsoft JhengHei', 'PingFang TC', sans-serif`;
    }
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, 430, 78);

    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: true, depthWrite:false });
    const sprite = new THREE.Sprite(mat);
    sprite.scale.set(scaleX || 6.4, scaleY || 1.28, 1);
    sprite.renderOrder = 10;
    sprite.userData.sign = text;
    return sprite;
  }

  function createTree(x, z, scale, foliageColor1, foliageColor2) {
    const g = new THREE.Group();
    const s = scale || 1;
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24 * s, 0.34 * s, 1.9 * s, 8),
      new THREE.MeshLambertMaterial({ color: 0x8d6346 })
    );
    trunk.position.y = 0.95 * s;
    trunk.castShadow = true;
    g.add(trunk);

    const c1 = new THREE.Mesh(
      new THREE.SphereGeometry(1.3 * s, 10, 8),
      new THREE.MeshLambertMaterial({ color: foliageColor1 || 0x52b765 })
    );
    c1.position.set(0, 2.4 * s, 0);
    c1.castShadow = true;
    g.add(c1);

    const c2 = new THREE.Mesh(
      new THREE.SphereGeometry(0.95 * s, 9, 8),
      new THREE.MeshLambertMaterial({ color: foliageColor2 || 0x74d680 })
    );
    c2.position.set(0.58 * s, 2.85 * s, 0.25 * s);
    g.add(c2);

    g.position.set(x, 0, z);
    return g;
  }

  /** 共用可愛低多邊形角色（玩家小旅行家 / 師長 / 各國居民夥伴） */
  function createCharacter(opts) {
    const options = opts || {};
    const root = new THREE.Group();
    const bodyGroup = new THREE.Group();
    root.add(bodyGroup);

    const shirtColor = options.shirtColor || 0x2563eb;
    const pantsColor = options.pantsColor || 0x1e3a5f;
    const skinColor = options.skinColor || 0xffd6b0;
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

    if (options.isPlayer) {
      // 旅行後背包與探險遮陽帽
      const bag = new THREE.Mesh(
        new THREE.BoxGeometry(0.5, 0.56, 0.26),
        new THREE.MeshLambertMaterial({ color: 0xf59e0b })
      );
      bag.position.set(0, 1.08, -0.35);
      bag.castShadow = true;
      bodyGroup.add(bag);

      const capTop = new THREE.Mesh(
        new THREE.CylinderGeometry(0.36, 0.38, 0.16, 14),
        new THREE.MeshLambertMaterial({ color: 0x0ea5e9 })
      );
      capTop.position.y = 1.97;
      const capBrim = new THREE.Mesh(
        new THREE.CylinderGeometry(0.46, 0.46, 0.05, 14),
        new THREE.MeshLambertMaterial({ color: 0xfbbf24 })
      );
      capBrim.position.y = 1.9;
      bodyGroup.add(capTop, capBrim);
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

    const eyeGeo = new THREE.SphereGeometry(0.058, 9, 8);
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x1d2530 });
    const eyeL = new THREE.Mesh(eyeGeo, eyeMat);
    eyeL.position.set(-0.12, 1.7, 0.31);
    const eyeR = new THREE.Mesh(eyeGeo, eyeMat);
    eyeR.position.set(0.12, 1.7, 0.31);
    bodyGroup.add(eyeL, eyeR);
    // Round cheeks, boots, catchlights, ears and a stitched travel pack
    function pebble(base,x,y,z,w,h,d,color){
      const m=new THREE.Mesh(new THREE.SphereGeometry(1,12,8),new THREE.MeshLambertMaterial({color}));
      m.position.set(x,y,z);m.scale.set(w,h,d);base.add(m);return m;
    }
    head.scale.setScalar(1.19);
    hair.scale.set(1.18,1.15,1.18);
    hair.position.y=1.81;
    for(let k of [-1,1]){
      pebble(bodyGroup,k*.39,1.65,0,.077,.09,.08,skinColor);
      pebble(bodyGroup,k*.21,1.60,.34,.068,.036,.024,0xf28472);
      pebble(bodyGroup,k*.135-.015,1.711,.435,.017,.017,.016,0xffffff);
      pebble(k===-1?leftLeg:rightLeg,0,-.23,.05,.178,.12,.235,0x263d5b);
      pebble(k===-1?leftLeg:rightLeg,0,-.288,.07,.18,.061,.23,0xfff4d2);
    }
    eyeL.position.set(-.135,1.69,.385);eyeR.position.set(.135,1.69,.385);
    const smile=new THREE.Mesh(new THREE.TorusGeometry(.066,.014,5,14,Math.PI),eyeMat);
    smile.rotation.z=Math.PI;smile.position.set(0,1.61,.411);bodyGroup.add(smile);
    if(options.isPlayer){
      pebble(bodyGroup,0,2.01,0,.46,.235,.45,0x0e8296);
      pebble(bodyGroup,0,1.972,0,.56,.06,.56,0xffb827);
      pebble(bodyGroup,0,1.07,-.4,.355,.36,.19,0xff8639);
      pebble(bodyGroup,0,1.05,-.576,.135,.135,.023,0xfffae5);
      pebble(bodyGroup,0,1.05,-.601,.085,.085,.015,0x159eae);
      pebble(bodyGroup,0,2.24,0,.078,.061,.078,0xffce36);
      bodyGroup.scale.setScalar(1.17);
    }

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

    for(const arm of [leftArmPivot,rightArmPivot])pebble(arm,0,-.53,0,.108,.13,.105,skinColor);
    if (options.label) {
      const tag = makeSignSprite(
        options.label,
        options.isAdult ? "rgba(255, 248, 220, 0.96)" : "rgba(236, 253, 245, 0.96)",
        "#1d3557",
        3.9,
        0.9
      );
      tag.position.y = 2.78;
      root.add(tag);
    }

    return { root, bodyGroup, leftLeg, rightLeg, leftArmPivot, rightArmPivot, head };
  }

  /** 建立南和國小旅行基地（第一層世界） */
  function buildCampusScene(parentGroup) {
    const interactiveList = [];
    const animated = { globeMesh: null, globeRing: null, galleryExhibits: {}, portals: [] };

    // 1. 寬闊草地與校園道路（竹16）
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(170, 130),
      new THREE.MeshLambertMaterial({ color: 0x99d98c })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    parentGroup.add(ground);

    const road = new THREE.Mesh(
      new THREE.PlaneGeometry(160, 8),
      new THREE.MeshLambertMaterial({ color: 0x7b8894 })
    );
    road.rotation.x = -Math.PI / 2;
    road.position.set(0, 0.02, 37);
    parentGroup.add(road);

    for (let i = -3; i <= 3; i++) {
      const stripe = new THREE.Mesh(
        new THREE.PlaneGeometry(1.1, 4.8),
        new THREE.MeshBasicMaterial({ color: 0xffffff })
      );
      stripe.rotation.x = -Math.PI / 2;
      stripe.position.set(i * 2.1, 0.04, 36.5);
      parentGroup.add(stripe);
    }

    const plaza = new THREE.Mesh(
      new THREE.PlaneGeometry(70, 38),
      new THREE.MeshLambertMaterial({ color: 0xdac49c })
    );
    plaza.rotation.x = -Math.PI / 2;
    plaza.position.set(4, 0.03, 6);
    plaza.receiveShadow = true;
    parentGroup.add(plaza);

    // 2. 下操場（旅行基地核心）
    const lowerCourt = new THREE.Mesh(
      new THREE.BoxGeometry(46, 0.08, 15.5),
      new THREE.MeshLambertMaterial({ color: 0x4cb69e })
    );
    lowerCourt.position.set(0, 0.04, -6);
    lowerCourt.receiveShadow = true;
    parentGroup.add(lowerCourt);

    const lineMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const topLine = new THREE.Mesh(new THREE.PlaneGeometry(44, 0.25), lineMat);
    topLine.rotation.x = -Math.PI / 2;
    topLine.position.set(0, 0.1, -13);
    const botLine = topLine.clone();
    botLine.position.set(0, 0.1, 1);
    parentGroup.add(topLine, botLine);

    // ★ 神祕 3D 地球儀傳送台（下操場正中央！）
    const pedestalGroup = new THREE.Group();
    pedestalGroup.position.set(0, 0, -6);

    const pBase = new THREE.Mesh(
      new THREE.CylinderGeometry(3.2, 3.6, 0.45, 24),
      new THREE.MeshLambertMaterial({ color: 0x1e3a8a })
    );
    pBase.position.y = 0.22;
    const pGlowRing = new THREE.Mesh(
      new THREE.RingGeometry(3.3, 3.9, 36),
      new THREE.MeshBasicMaterial({ color: 0xfbbf24, side: THREE.DoubleSide, transparent: true, opacity: 0.9 })
    );
    pGlowRing.rotation.x = -Math.PI / 2;
    pGlowRing.position.y = 0.12;

    const pStand = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 0.85, 1.3, 14),
      new THREE.MeshLambertMaterial({ color: 0xf59e0b })
    );
    pStand.position.y = 1.0;

    // 旋轉迷你 3D 地球儀
    const miniGlobeGroup = new THREE.Group();
    miniGlobeGroup.position.y = 2.65;
    const miniOcean = new THREE.Mesh(
      new THREE.SphereGeometry(1.15, 20, 16),
      new THREE.MeshLambertMaterial({ color: 0x2563eb, emissive: 0x1d4ed8, emissiveIntensity: 0.22 })
    );
    miniGlobeGroup.add(miniOcean);
    miniOcean.material = new THREE.MeshPhongMaterial({...TravelGlobe.globeMaps(),bumpScale:.025});
    const orbitRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.58, 0.06, 8, 32),
      new THREE.MeshBasicMaterial({ color: 0xfde047 })
    );
    orbitRing.rotation.x = Math.PI / 3;
    miniGlobeGroup.add(orbitRing);

    const globeSign = makeSignSprite("🌍 南和國小・下操場", "#fffbeb", "#92400e", 7.6, 1.45);
    globeSign.position.set(0, 4.75, 0);

    pedestalGroup.add(pBase, pGlowRing, pStand, miniGlobeGroup, globeSign);
    parentGroup.add(pedestalGroup);
    animated.globeMesh = miniGlobeGroup;
    animated.globeRing = pGlowRing;

    interactiveList.push({
      id: "campus_globe",
      type: "globe",
      x: 0, z: -6, radius: 5.2,
      prompt: "開啟神祕 3D 地球儀・選擇國家出發",
      label: "神祕 3D 地球儀"
    });

    // 3. 上操場跑道與中央階梯（參考真實南和地形高差）
    const wallMat = new THREE.MeshLambertMaterial({ color: 0xc5ccd3 });
    const leftRetain = new THREE.Mesh(new THREE.BoxGeometry(20, 2.2, 2.0), wallMat);
    leftRetain.position.set(-13, 1.1, -16.8);
    const rightRetain = new THREE.Mesh(new THREE.BoxGeometry(20, 2.2, 2.0), wallMat);
    rightRetain.position.set(13, 1.1, -16.8);
    parentGroup.add(leftRetain, rightRetain);

    for (let s = 0; s < 6; s++) {
      const step = new THREE.Mesh(
        new THREE.BoxGeometry(6.4, 0.38, 0.55),
        new THREE.MeshLambertMaterial({ color: 0xe8edf2 })
      );
      step.position.set(0, 0.2 + s * 0.38, -15.6 - s * 0.5);
      parentGroup.add(step);
    }

    const upperBase = new THREE.Mesh(
      new THREE.BoxGeometry(56, 2.3, 15),
      new THREE.MeshLambertMaterial({ color: 0x8cc97b })
    );
    upperBase.position.set(0, 1.15, -25.5);
    parentGroup.add(upperBase);

    const track = new THREE.Mesh(
      new THREE.BoxGeometry(48, 0.14, 10.5),
      new THREE.MeshLambertMaterial({ color: 0xde7259 })
    );
    track.position.set(0, 2.34, -25.5);
    parentGroup.add(track);

    const infield = new THREE.Mesh(
      new THREE.BoxGeometry(38, 0.16, 6.2),
      new THREE.MeshLambertMaterial({ color: 0x6ec46b })
    );
    infield.position.set(0, 2.36, -25.5);
    parentGroup.add(infield);

    const upperSign = makeSignSprite("🏃 上操場跑道", "#ffffff", "#1d3557", 4.6, 1.05);
    upperSign.position.set(0, 5.2, -28.5);
    parentGroup.add(upperSign);

    // 4. 教學大樓・中廊穿堂（開頂低矮牆，絕不擋視角）
    const floorMat1F = new THREE.MeshLambertMaterial({ color: 0xfbf4e6 });
    const wallCream = new THREE.MeshLambertMaterial({ color: 0xffecc2 });
    const wallTrim = new THREE.MeshLambertMaterial({ color: 0x5aa9e6 });

    const mainSlab1F = new THREE.Mesh(new THREE.BoxGeometry(52, 0.2, 9.0), floorMat1F);
    mainSlab1F.position.set(0.5, 0.1, 14.5);
    mainSlab1F.receiveShadow = true;
    parentGroup.add(mainSlab1F);

    const backWall1F = new THREE.Mesh(new THREE.BoxGeometry(52, 1.45, 0.35), wallCream);
    backWall1F.position.set(0.5, 0.72, 18.9);
    const backTrim = new THREE.Mesh(new THREE.BoxGeometry(52.2, 0.22, 0.45), wallTrim);
    backTrim.position.set(0.5, 1.5, 18.9);
    parentGroup.add(backWall1F, backTrim);

    [-19, -11.5, -4.2, 4.2, 11.5, 19].forEach((wx) => {
      const div = new THREE.Mesh(new THREE.BoxGeometry(0.26, 1.1, 7.6), wallCream);
      div.position.set(wx, 0.55, 14.8);
      parentGroup.add(div);
    });

    const signHall = makeSignSprite("🏫 教學大樓・南和旅行中心", "#ffffff", "#1d3557", 6.2, 1.18);
    signHall.position.set(0, 3.7, 14.5);
    parentGroup.add(signHall);

    // 5. 西側行政樓
    const adminSlab = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.2, 22), floorMat1F);
    adminSlab.position.set(-30, 0.1, -1);
    const adminBack = new THREE.Mesh(new THREE.BoxGeometry(0.35, 1.5, 22), wallCream);
    adminBack.position.set(-33.5, 0.75, -1);
    const adminTrim = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.22, 22.2), wallTrim);
    adminTrim.position.set(-33.5, 1.55, -1);
    parentGroup.add(adminSlab, adminBack, adminTrim);

    const signOffice = makeSignSprite("🏢 行政樓・校長室", "#fff8e6", "#8c5400", 4.8, 1.05);
    signOffice.position.set(-29.5, 3.6, -2.5);
    parentGroup.add(signOffice);

    // 6. 世界旅行展示館（東側開放式展台，動態顯示收集到的紀念品！）
    const galleryGroup = new THREE.Group();
    galleryGroup.position.set(22, 0, 2.5);

    const gFloor = new THREE.Mesh(
      new THREE.BoxGeometry(11.5, 0.22, 9.5),
      new THREE.MeshLambertMaterial({ color: 0xfef9c3 })
    );
    gFloor.position.y = 0.11;
    galleryGroup.add(gFloor);

    const gBorder = new THREE.Mesh(
      new THREE.BoxGeometry(11.8, 0.12, 9.8),
      new THREE.MeshLambertMaterial({ color: 0xf59e0b })
    );
    gBorder.position.y = 0.06;
    galleryGroup.add(gBorder);

    const gSign = makeSignSprite("🏛️ 南和世界旅行展示館（我的收藏）", "#fef3c7", "#92400e", 6.8, 1.25);
    gSign.position.set(0, 4.1, -3.5);
    galleryGroup.add(gSign);

    const countries = window.WORLD_DATA.COUNTRIES;
    countries.forEach((c, idx) => {
      const col = idx % 3;
      const row = Math.floor(idx / 3);
      const px = (col - 1) * 3.3;
      const pz = (row - 0.5) * 3.6;

      const stand = new THREE.Mesh(
        new THREE.CylinderGeometry(0.7, 0.85, 0.9, 12),
        new THREE.MeshLambertMaterial({ color: 0xffffff })
      );
      stand.position.set(px, 0.55, pz);
      galleryGroup.add(stand);

      // 收藏後會發光旋轉的 3D 紀念品模型
      const exhibit = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.55, 0),
        new THREE.MeshLambertMaterial({
          color: c.souvenir.color,
          emissive: c.souvenir.color,
          emissiveIntensity: 0.35
        })
      );
      exhibit.position.set(px, 1.55, pz);
      exhibit.visible = false;
      galleryGroup.add(exhibit);

      const plaque = makeSignSprite(`${c.flag} ${c.name}`, "#ffffff", "#1e293b", 2.3, 0.62);
      plaque.position.set(px, 2.45, pz);
      galleryGroup.add(plaque);

      animated.galleryExhibits[c.souvenir.id] = exhibit;
    });
    parentGroup.add(galleryGroup);

    interactiveList.push({
      id: "campus_gallery",
      type: "gallery",
      x: 22, z: 2.5, radius: 6.2,
      prompt: "參觀南和世界旅行展示館・查看護照與圖鑑",
      label: "世界旅行展示館"
    });

    // 7. 司令台、校園花園、校門口圓環、和童農場、蝴蝶館
    const stage = new THREE.Mesh(
      new THREE.BoxGeometry(7.0, 0.65, 3.4),
      new THREE.MeshLambertMaterial({ color: 0xe6d7c0 })
    );
    stage.position.set(0, 0.32, 4.8);
    parentGroup.add(stage);

    const gardenBed = new THREE.Mesh(
      new THREE.CylinderGeometry(4.2, 4.5, 0.4, 18),
      new THREE.MeshLambertMaterial({ color: 0x6ac46d })
    );
    gardenBed.scale.set(1.5, 1, 0.75);
    gardenBed.position.set(-16, 0.2, 5.5);
    parentGroup.add(gardenBed);

    const roundabout = new THREE.Mesh(
      new THREE.CylinderGeometry(4.2, 4.5, 0.45, 20),
      new THREE.MeshLambertMaterial({ color: 0x70c774 })
    );
    roundabout.position.set(0, 0.22, 25.5);
    parentGroup.add(roundabout);

    const gatePillarL = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.8, 1.1), wallCream);
    gatePillarL.position.set(-4.8, 1.4, 32.5);
    const gatePillarR = gatePillarL.clone();
    gatePillarR.position.x = 4.8;
    parentGroup.add(gatePillarL, gatePillarR);

    const gateSign = makeSignSprite("🏫 南和國小校門口（旅行起點）", "#ffffff", "#1d3557", 6.2, 1.15);
    gateSign.position.set(0, 4.0, 32.5);
    parentGroup.add(gateSign);

    // 東側和童農場與蝴蝶館
    for (let i = 0; i < 3; i++) {
      const bed = new THREE.Mesh(
        new THREE.BoxGeometry(5.2, 0.5, 1.6),
        new THREE.MeshLambertMaterial({ color: 0x8f623c })
      );
      bed.position.set(38, 0.25, 1.8 + i * 2.5);
      const greens = new THREE.Mesh(
        new THREE.BoxGeometry(4.6, 0.32, 1.15),
        new THREE.MeshLambertMaterial({ color: 0x5cc464 })
      );
      greens.position.set(38, 0.6, 1.8 + i * 2.5);
      parentGroup.add(bed, greens);
    }
    const farmSign = makeSignSprite("🌱 和童農場", "#e6f9f1", "#126e4a", 3.8, 0.95);
    farmSign.position.set(38, 3.3, 4.3);
    parentGroup.add(farmSign);

    const bHouse = new THREE.Mesh(
      new THREE.BoxGeometry(6.0, 2.1, 5.5),
      new THREE.MeshLambertMaterial({ color: 0xffd6e0 })
    );
    bHouse.position.set(38, 1.05, 14.2);
    parentGroup.add(bHouse);
    const bSign = makeSignSprite("🦋 蝴蝶館", "#fff0f5", "#9d174d", 3.8, 0.95);
    bSign.position.set(38, 3.6, 14.2);
    parentGroup.add(bSign);

    // 外圍樹木
    [
      [-26, 24, 1.05], [-13, 28, 0.95], [13, 28, 0.95], [26, 24, 1.1],
      [-28, -15, 1.0], [26, -15, 1.0], [-37, -14, 1.05], [37, -18, 1.0]
    ].forEach(([tx, tz, sc]) => {
      parentGroup.add(createTree(tx, tz, sc));
    });

    // Hills and a ring of orchard trees beyond the upper field
    for(let i=-5;i<=5;i++){
      const hill=new THREE.Mesh(new THREE.IcosahedronGeometry(1,1),new THREE.MeshLambertMaterial({color:i%2?0x65ab98:0x609d91}));
      hill.scale.set(12,7+4*Math.cos(i*2),8);hill.position.set(i*10,1,-45+Math.sin(i)*4);parentGroup.add(hill);
      parentGroup.add(createTree(i*5,-32,1+Math.cos(i)*.23));
    }
    for(let k of [-1,1])for(let i=0;i<4;i++)parentGroup.add(createTree(k*(15+i*2),-14,1.25));
    // 8. 校園 NPC（嚴格使用通用稱謂）
    const npcChars = [];
    window.QUEST_DATA.CAMPUS_NPCS.forEach((npc) => {
      const char = createCharacter({
        isAdult: npc.isAdult,
        shirtColor: npc.shirtColor,
        accentColor: npc.accentColor,
        label: `${npc.label}`
      });
      char.root.position.set(npc.x, npc.y, npc.z);
      parentGroup.add(char.root);
      char.root.rotation.y=-npc.x*.045;
      npcChars.push({ cfg: npc, char });

      interactiveList.push({
        id: `npc_${npc.id}`,
        type: "campus_npc",
        npc,
        x: npc.x, z: npc.z, radius: 3.6,
        prompt: `與【${npc.label}】對話（${npc.role}）`,
        label: npc.label
      });
    });

    return {
      interactiveList,
      npcChars,
      animated,
      bounds: { minX: -36, maxX: 41, minZ: -31, maxZ: 33 },
      getGroundY(x, z) {
        if (z < -18.5 && x > -28 && x < 28) return 2.35;
        if (z >= -18.5 && z <= -15.2 && Math.abs(x) < 3.6) {
          const t = (-15.2 - z) / 3.3;
          return Math.max(0, Math.min(2.35, t * 2.35));
        }
        return 0;
      },
      update(dt, elapsed, collectedSouvenirs) {
        if (animated.globeMesh) {
          animated.globeMesh.rotation.y += dt * 0.65;
          animated.globeMesh.position.y = 2.65 + Math.sin(elapsed * 2.4) * 0.14;
        }
        if (animated.globeRing) {
          const s = 1 + Math.sin(elapsed * 3.0) * 0.06;
          animated.globeRing.scale.set(s, s, 1);
        }
        Object.keys(animated.galleryExhibits).forEach((suvId) => {
          const mesh = animated.galleryExhibits[suvId];
          const owned = collectedSouvenirs && collectedSouvenirs.includes(suvId);
          mesh.visible = Boolean(owned);
          if (owned) {
            mesh.rotation.y += dt * 1.6;
            mesh.position.y = 1.55 + Math.sin(elapsed * 3 + mesh.position.x) * 0.1;
          }
        });
        npcChars.forEach((n, idx) => {
          n.char.bodyGroup.position.y = Math.sin(elapsed * 2.2 + idx) * 0.03;
        });
      }
    };
  }

  window.TravelCampus = {
    makeSignSprite,
    createTree,
    createCharacter,
    buildCampusScene
  };
})();
