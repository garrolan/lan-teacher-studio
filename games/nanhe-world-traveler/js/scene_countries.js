/**
 * js/scene_countries.js
 * 第三層：各國微型 3D 探索場景（日本、英國、埃及、澳洲、菲律賓）
 * - 每國採象徵性微縮設計、專屬色彩氛圍、代表地標與現代生活元素並重
 * - 不混搭不相干文化元素，角色設定不採刻板印象
 * - 每個場景皆含「回到 3D 地球 / 南和基地」傳送門
 */
(function () {
  const { makeSignSprite, createTree, createCharacter } = window.TravelCampus;

  function box(group,x,y,z,w,h,d,color){
    const obj=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshLambertMaterial({color}));
    obj.position.set(x,y,z);group.add(obj);return obj;
  }
  function starShape(){
    const star=new THREE.Shape();
    for(let i=0;i<10;i++){
      const r=i%2?.30:.68,a=i*Math.PI/5;
      star[i?"lineTo":"moveTo"](Math.sin(a)*r,Math.cos(a)*r);
    }
    star.closePath();
    return new THREE.ExtrudeGeometry(star,{depth:.1,bevelThickness:.035,bevelSize:.025,bevelSegments:2});
  }
  function awning(group,h,color){
    for(const side of [-1,1]){
      box(group,side*2.94,h/2,1.86,.16,h,.16,0x734b3b);
      box(group,side*2.94,h/2,-1.86,.16,h,.16,0x734b3b);
    }
    for(let i=-5;i<=5;i++){
      const c=i%2?color:0xffecbb;
      box(group,i*.62,h,0,.62,.14,5.64,c);
      box(group,i*.62,h-.24,2.8,.62,.5,.12,c);
    }
    for(let i=-3;i<=3;i++)box(group,-3.42,h-.24,i*.8,.12,.5,.80,i%2?color:0xffecbb);
  }
  /** 建立共用「返回 3D 地球／南和」發光傳送門 */
  function createReturnPortal(x, z, labelText) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);g.userData.portal=true;

    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(2.2, 2.5, 0.35, 20),
      new THREE.MeshLambertMaterial({ color: 0x1e3a8a })
    );
    base.position.y = 0.18;

    const arch = new THREE.Mesh(
      new THREE.TorusGeometry(1.75, 0.18, 10, 28, Math.PI),
      new THREE.MeshLambertMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.4 })
    );
    arch.position.y = 1.7;

    const vortex = new THREE.Mesh(
      new THREE.CircleGeometry(1.55, 24),
      new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.45, side: THREE.DoubleSide })
    );
    vortex.position.y = 1.75;

    const sign = makeSignSprite(labelText || "🌍 返回 3D 地球 / 南和基地", "#e0f2fe", "#0c4a6e", 6.2, 1.15);
    sign.position.set(0, 4.3, 0);

    g.add(base, arch, vortex, sign);
    return { group: g, vortex };
  }

  /** 建立 NPC 與互動光圈 */
  function addCountrySpots(parentGroup, country, interactiveList, animatedRings) {
    const npcChars = [];
    country.spots.forEach((spot) => {
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(1.2, 1.65, 24),
        new THREE.MeshBasicMaterial({ color: 0xfbbf24, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
      );
      ring.rotation.x = -Math.PI / 2;
      const level=spot.taskId==="jp_transport"?.6:0;
      ring.position.set(spot.x, level+.12, spot.z);
      parentGroup.add(ring);
      animatedRings.push(ring);

      const char = createCharacter({
        isAdult: !spot.npcTitle.includes("小學生"),
        shirtColor: spot.npcColor,
        accentColor: 0xfde047,
        label: `${spot.icon} ${spot.npcTitle}`
      });
      char.root.position.set(spot.x, level, spot.z);
      char.root.rotation.y = -Math.atan2(spot.x,8-spot.z);
      parentGroup.add(char.root);
      npcChars.push(char);

      interactiveList.push({
        id: spot.id,
        type: "country_spot",
        countryId: country.id,
        spot,
        x: spot.x, z: spot.z, radius: 4.2,
        prompt: `探索【${spot.name}】與 ${spot.npcTitle} 互動`,
        label: spot.name
      });
    });
    return npcChars;
  }

  // =========================================================================
  // 1. 日本微縮場景（櫻花、富士山遠景、新幹線車站、便利商店、夏祭燈籠）
  // =========================================================================
  function buildJapanScene(parentGroup, country) {
    const interactiveList = [];
    const animatedRings = [];
    let trainMesh = null;

    // 地面與石板廣場
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(120, 120),
      new THREE.MeshLambertMaterial({ color: 0x86efac })
    );
    ground.rotation.x = -Math.PI / 2;
    parentGroup.add(ground);

    const townPlaza = new THREE.Mesh(
      new THREE.PlaneGeometry(46, 42),
      new THREE.MeshLambertMaterial({ color: 0xc4bba5 })
    );
    townPlaza.rotation.x = -Math.PI / 2;
    townPlaza.position.set(0, 0.03, -2);
    parentGroup.add(townPlaza);

    // 遠景富士山（白雪山頂＋青藍山體）
    const fujiGroup = new THREE.Group();
    fujiGroup.position.set(0, 0, -40);
    const fujiBase = new THREE.Mesh(
      new THREE.ConeGeometry(18, 15, 24),
      new THREE.MeshLambertMaterial({ color: 0x3b82f6 })
    );
    fujiBase.position.y = 7.5;
    const fujiSnow = new THREE.Mesh(
      new THREE.ConeGeometry(6.6, 5.5, 24),
      new THREE.MeshLambertMaterial({ color: 0xffffff })
    );
    fujiSnow.position.y = 12.4;
    fujiGroup.add(fujiBase, fujiSnow);
    parentGroup.add(fujiGroup);

    // 中央夏祭燈籠與朱紅鳥居
    const torii = new THREE.Group();
    torii.position.set(0, 0, -18.5);
    const redMat = new THREE.MeshLambertMaterial({ color: 0xdc2626 });
    const pL = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 5.2, 10), redMat);
    pL.position.set(-2.6, 2.6, 0);
    const pR = pL.clone();
    pR.position.x = 2.6;
    const beamTop = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.48, 0.65), redMat);
    beamTop.position.y = 5.2;
    const beamSub = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.34, 0.45), redMat);
    beamSub.position.y = 4.2;
    torii.add(pL, pR, beamTop, beamSub);
    // 節慶燈籠串
    for (let i = -2; i <= 2; i++) {
      const lantern = new THREE.Mesh(
        new THREE.SphereGeometry(0.38, 10, 8),
        new THREE.MeshLambertMaterial({ color: i % 2 === 0 ? 0xfef08a : 0xfb7185, emissive: 0xf59e0b, emissiveIntensity: 0.3 })
      );
      lantern.position.set(i * 1.15, 3.6, 0.6);
      torii.add(lantern);
    }
    const matsuriSign = makeSignSprite("🏮 夏祭燈籠與鳥居廣場", "#fff1f2", "#be123c", 5.2, 1.05);
    matsuriSign.position.set(0, 6.6, 0);
    torii.add(matsuriSign);
    parentGroup.add(torii);

    // 左側：新幹線鐵道與高架月台
    const railBed = new THREE.Mesh(
      new THREE.BoxGeometry(4.2, 0.35, 34),
      new THREE.MeshLambertMaterial({ color: 0x64748b })
    );
    railBed.position.set(-19.5, 0.18, -6);
    parentGroup.add(railBed);

    const platform = new THREE.Mesh(
      new THREE.BoxGeometry(4.4, 0.6, 16),
      new THREE.MeshLambertMaterial({ color: 0xe2e8f0 })
    );
    platform.position.set(-14.8, 0.3, -6);
    parentGroup.add(platform);

    // 新幹線白色流線車廂＋藍條紋
    trainMesh = new THREE.Group();
    const tBody = new THREE.Mesh(
      new THREE.BoxGeometry(2.2, 1.9, 12),
      new THREE.MeshLambertMaterial({ color: 0xffffff })
    );
    tBody.position.y = 1.25;
    const tStripe = new THREE.Mesh(
      new THREE.BoxGeometry(2.28, 0.35, 12.05),
      new THREE.MeshLambertMaterial({ color: 0x2563eb })
    );
    tStripe.position.y = 1.0;
    const tNose = new THREE.Mesh(
      new THREE.ConeGeometry(1.1, 2.8, 12),
      new THREE.MeshLambertMaterial({ color: 0xffffff })
    );
    tNose.rotation.x = Math.PI / 2;
    tNose.position.set(0, 1.05, 7.2);
    trainMesh.add(tBody, tStripe, tNose);
    for(let i=-4;i<=4;i++)box(trainMesh,0,1.62,i*1.22,2.28,.52,.84,0x1d4056);
    box(trainMesh,0,1.6,5.99,1.65,.54,.31,0x245674);
    box(torii,0,5.55,0,8,.22,.76,0x362f39);
    for(let side of [-1,1]){
      box(torii,side*2.6,.4,0,.75,.8,.75,0x313947);
      for(let i=0;i<4;i++)parentGroup.add(createTree(side*(6+i*1.8),-18+.35*i,1.1+Math.sin(i)*.2,0xff90b5,0xffbfd4));
    }
    trainMesh.position.set(-19.5, 0.3, -6);
    parentGroup.add(trainMesh);

    const stSign = makeSignSprite("🚅 新幹線車站", "#eff6ff", "#1d4ed8", 4.6, 1.0);
    stSign.position.set(-15, 4.0, -9);
    parentGroup.add(stSign);

    // 右側：24 小時便利商店（Konbini）
    const konbini = new THREE.Group();
    konbini.position.set(17, 0, -6);
    const kWall = new THREE.Mesh(
      new THREE.BoxGeometry(6.8, 2.8, 5.2),
      new THREE.MeshLambertMaterial({ color: 0xffffff })
    );
    kWall.position.y = 1.4;
    const kStripe1 = new THREE.Mesh(new THREE.BoxGeometry(7.0, 0.4, 5.4), new THREE.MeshLambertMaterial({ color: 0x10b981 }));
    kStripe1.position.y = 2.65;
    const kStripe2 = new THREE.Mesh(new THREE.BoxGeometry(7.0, 0.25, 5.4), new THREE.MeshLambertMaterial({ color: 0xf97316 }));
    kStripe2.position.y = 2.32;
    const kSign = makeSignSprite("🏪 24小時便利商店", "#ecfdf5", "#047857", 5.0, 1.0);
    kSign.position.set(0, 4.3, 0);
    konbini.add(kWall, kStripe1, kStripe2, kSign);
    parentGroup.add(konbini);

    // 右前方：日圓與語言交流亭
    const yenBooth = new THREE.Mesh(
      new THREE.BoxGeometry(4.2, 2.1, 3.6),
      new THREE.MeshLambertMaterial({ color: 0xf3e8ff })
    );
    yenBooth.position.set(14.5, 1.05, 9.5);
    parentGroup.add(yenBooth);
    const ySign = makeSignSprite("💴 日圓與語言交流亭", "#f5f3ff", "#6d28d9", 4.8, 1.0);
    ySign.position.set(14.5, 3.6, 9.5);
    parentGroup.add(ySign);

    // 粉嫩櫻花樹點綴四周
    [[-10, -19], [10, -19], [-18, 8], [21, 5], [-8, 14], [9, -15]].forEach(([tx, tz]) => {
      parentGroup.add(createTree(tx, tz, 1.05, 0xf9a8d4, 0xfbcfe8));
    });

    const portal = createReturnPortal(-6, 16, "🌍 返回 3D 地球 / 南和基地");
    parentGroup.add(portal.group);
    interactiveList.push({
      id: "return_portal",
      type: "return_globe",
      x: -6, z: 16, radius: 3.8,
      prompt: "搭乘傳送門返回 3D 地球或南和國小",
      label: "返回傳送門"
    });

    const npcChars = addCountrySpots(parentGroup, country, interactiveList, animatedRings);

    return {
      interactiveList,
      bounds: { minX: -22, maxX: 22, minZ: -20, maxZ: 18 },
      getGroundY: (x,z)=>Math.abs(x+14.8)<2.2 && Math.abs(z+6)<8?.6:0,
      update(dt, elapsed) {
        if (trainMesh) {
          trainMesh.position.z = -6 + Math.sin(elapsed * 0.7) * 8.5;
        }
        portal.vortex.rotation.z += dt * 1.4;
        animatedRings.forEach((r, i) => {
          const s = 1 + Math.sin(elapsed * 3 + i) * 0.1;
          r.scale.set(s, s, 1);
        });
        npcChars.forEach((c, i) => {
          c.bodyGroup.position.y = Math.sin(elapsed * 2.2 + i) * 0.03;
        });
      }
    };
  }

  // =========================================================================
  // 2. 英國微縮場景（泰晤士河、伊莉莎白塔大笨鐘、紅色雙層巴士、地鐵站、多元市集）
  // =========================================================================
  function buildUKScene(parentGroup, country) {
    const interactiveList = [];
    const animatedRings = [];

    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(120, 120),
      new THREE.MeshLambertMaterial({ color: 0x70c999 })
    );
    ground.rotation.x = -Math.PI / 2;
    parentGroup.add(ground);

    // 倫敦石磚街道
    const street = new THREE.Mesh(
      new THREE.PlaneGeometry(46, 40),
      new THREE.MeshLambertMaterial({ color: 0xd6d3d1 })
    );
    street.rotation.x = -Math.PI / 2;
    street.position.set(0, 0.03, -1);
    parentGroup.add(street);

    // 泰晤士河（後方藍色水道）
    const thames = new THREE.Mesh(
      new THREE.PlaneGeometry(110, 14),
      new THREE.MeshLambertMaterial({ color: 0x0284c7 })
    );
    thames.rotation.x = -Math.PI / 2;
    thames.position.set(0, 0.05, -26);
    parentGroup.add(thames);

    // 遠景倫敦塔橋雙塔剪影
    [-9, 9].forEach((bx) => {
      const tower = new THREE.Mesh(
        new THREE.BoxGeometry(2.6, 9, 2.6),
        new THREE.MeshLambertMaterial({ color: 0xcbd5e1 })
      );
      tower.position.set(bx, 4.5, -28);
      const roof = new THREE.Mesh(
        new THREE.ConeGeometry(1.9, 2.4, 4),
        new THREE.MeshLambertMaterial({ color: 0x1d4ed8 })
      );
      roof.rotation.y = Math.PI / 4;
      roof.position.set(bx, 10.2, -28);
      parentGroup.add(tower, roof);
    });
    const bridgeWalk = new THREE.Mesh(
      new THREE.BoxGeometry(18, 0.8, 1.4),
      new THREE.MeshLambertMaterial({ color: 0x38bdf8 })
    );
    bridgeWalk.position.set(0, 7.2, -28);
    parentGroup.add(bridgeWalk);
    box(parentGroup,0,1.7,-28,48,.4,2,0x22738d);
    for(let side of [-1,1]){
      for(let i=0;i<=5;i++)box(parentGroup,side*9,2.2+i*1.26,-26.68,1.15,.64,.09,0x647c86);
      for(let i=0;i<8;i++){
        const h=.54+5.5*Math.pow(1-i/8,2);
        box(parentGroup,side*(10.4+i*1.4),1.85+h*.5,-27.5,.10,h,.12,0x157a96);
        box(parentGroup,side*(10.4+i*1.4),1.85+h,-27.5,1.84,.20,.22,0x0b6083).rotation.z=-side*(8-i)*.094;
      }
    }

    // 伊莉莎白塔（大笨鐘 Big Ben）
    const bigBen = new THREE.Group();
    bigBen.position.set(0, 0, -18.5);
    const bTower = new THREE.Mesh(
      new THREE.BoxGeometry(3.2, 11.5, 3.2),
      new THREE.MeshLambertMaterial({ color: 0xe6ccb2 })
    );
    bTower.position.y = 5.75;
    const clockFace = new THREE.Mesh(
      new THREE.CircleGeometry(1.15, 20),
      new THREE.MeshBasicMaterial({ color: 0xffffff })
    );
    clockFace.position.set(0, 8.6, 1.66);
    const clockRing = new THREE.Mesh(
      new THREE.RingGeometry(1.1, 1.3, 20),
      new THREE.MeshBasicMaterial({ color: 0xb45309 })
    );
    clockRing.position.set(0, 8.6, 1.67);
    const bSpire = new THREE.Mesh(
      new THREE.ConeGeometry(2.3, 4.2, 4),
      new THREE.MeshLambertMaterial({ color: 0x334155 })
    );
    bSpire.rotation.y = Math.PI / 4;
    bSpire.position.y = 13.6;
    const bSign = makeSignSprite("🕰️ 伊莉莎白塔（大笨鐘）", "#eff6ff", "#1e3a8a", 5.4, 1.05);
    bSign.position.set(0, 16.5, 0);
    bigBen.add(bTower, clockFace, clockRing, bSpire, bSign);
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6;
      box(bigBen,Math.sin(a)*.98,8.6+Math.cos(a)*.98,1.71,.075,.17,.05,0x233852).rotation.z=-a;
    }
    box(bigBen,.32,8.8,1.76,.85,.09,.05,0x19354e).rotation.z=.55;
    box(bigBen,-.21,8.76,1.78,.60,.10,.05,0x19354e).rotation.z=-.64;
    for(let y of [1,6.5,10.6,11.5])box(bigBen,0,y,0,3.63,.28,3.63,0xb07241);
    for(let x of [-1.1,-.55,0,.55,1.1])box(bigBen,x,3.9,1.665,.26,4.2,.06,0x705445);

    bigBen.scale.setScalar(.855);parentGroup.add(bigBen);

    // 左側：經典紅色雙層巴士 + 倫敦地鐵標誌
    const bus = new THREE.Group();
    bus.position.set(-16.5, 0, -6);
    const busMat = new THREE.MeshLambertMaterial({ color: 0xdc2626 });
    const lowerDeck = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.6, 6.8), busMat);
    lowerDeck.position.y = 1.1;
    const upperDeck = new THREE.Mesh(new THREE.BoxGeometry(2.75, 1.5, 6.6), busMat);
    upperDeck.position.y = 2.65;
    const winBand = new THREE.Mesh(
      new THREE.BoxGeometry(2.84, 0.65, 5.8),
      new THREE.MeshLambertMaterial({ color: 0xbae6fd })
    );
    winBand.position.y = 2.7;
    bus.add(lowerDeck, upperDeck, winBand);
    [[-1.3, -2.1], [1.3, -2.1], [-1.3, 2.1], [1.3, 2.1]].forEach(([wx, wz]) => {
      const wheel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.45, 0.45, 0.35, 12),
        new THREE.MeshLambertMaterial({ color: 0x1e293b })
      );
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(wx, 0.45, wz);
      bus.add(wheel);
    });
    const busSign = makeSignSprite("🚌 紅色雙層巴士 & 倫敦地鐵", "#fef2f2", "#991b1b", 5.6, 1.05);
    busSign.position.set(0, 4.7, 0);
    bus.add(busSign);
    for(let y of [1.6,2.94])for(let i=-2;i<=2;i++)box(bus,0,y,i*1.2,2.87,.65,.93,0x243e56);
    box(bus,0,1.4,3.43,2.48,.9,.12,0x234057);
    box(bus,0,2.71,3.36,2.43,.8,.12,0x234057);
    for(let x of [-1,1])box(bus,x,.69,3.45,.42,.26,.1,0xffdaa0);
    parentGroup.add(bus);

    // 右側：多元美食市集棚架
    const market = new THREE.Group();
    market.position.set(17, 0, -5);
    const mBase = new THREE.Mesh(
      new THREE.BoxGeometry(6.2, 1.4, 4.2),
      new THREE.MeshLambertMaterial({ color: 0xfef3c7 })
    );
    mBase.position.y = 0.7;
    const mRoof = new THREE.Mesh(
      new THREE.BoxGeometry(6.8, 0.4, 4.8),
      new THREE.MeshLambertMaterial({ color: 0xd97706 })
    );
    mRoof.position.y = 3.0;
    const mSign = makeSignSprite("🫖 倫敦多元美食市集", "#fffbeb", "#92400e", 5.0, 1.0);
    mSign.position.set(0, 4.4, 0);
    market.add(mBase, mRoof, mSign);
    awning(market,3.23,0xdf4743);parentGroup.add(market);

    // 右前方：科學與英鎊博物館亭 + 紅色電話亭裝飾
    const sciPavilion = new THREE.Mesh(
      new THREE.BoxGeometry(4.6, 2.4, 3.8),
      new THREE.MeshLambertMaterial({ color: 0xe0f2fe })
    );
    sciPavilion.position.set(14, 1.2, 9.5);
    parentGroup.add(sciPavilion);
    const sSign = makeSignSprite("🔬 免費公立博物館 & 英鎊亭", "#f0fdfa", "#115e59", 5.4, 1.0);
    sSign.position.set(14, 3.9, 9.5);
    parentGroup.add(sSign);

    // 公園綠樹
    [[-11, -17], [11, -17], [-19, 8], [21, 5], [-10, 14]].forEach(([tx, tz]) => {
      parentGroup.add(createTree(tx, tz, 1.05, 0x16a34a, 0x4ade80));
    });

    const portal = createReturnPortal(-6, 16, "🌍 返回 3D 地球 / 南和基地");
    parentGroup.add(portal.group);
    interactiveList.push({
      id: "return_portal",
      type: "return_globe",
      x: -6, z: 16, radius: 3.8,
      prompt: "搭乘傳送門返回 3D 地球或南和國小",
      label: "返回傳送門"
    });

    const npcChars = addCountrySpots(parentGroup, country, interactiveList, animatedRings);

    return {
      interactiveList,
      bounds: { minX: -22, maxX: 22, minZ: -20, maxZ: 18 },
      getGroundY: () => 0,
      update(dt, elapsed) {
        portal.vortex.rotation.z += dt * 1.4;
        animatedRings.forEach((r, i) => {
          const s = 1 + Math.sin(elapsed * 3 + i) * 0.1;
          r.scale.set(s, s, 1);
        });
        npcChars.forEach((c, i) => {
          c.bodyGroup.position.y = Math.sin(elapsed * 2.2 + i) * 0.03;
        });
      }
    };
  }

  // =========================================================================
  // 3. 埃及微縮場景（吉薩金字塔、尼羅河三角帆船、開羅市集、現代太陽能園區）
  // =========================================================================
  function buildEgyptScene(parentGroup, country) {
    const interactiveList = [];
    const animatedRings = [];
    let boatMesh = null;

    // 金色沙漠地面
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(130, 130),
      new THREE.MeshLambertMaterial({ color: 0xeac284 })
    );
    ground.rotation.x = -Math.PI / 2;
    parentGroup.add(ground);

    // 尼羅河藍色河道（左側綠洲帶）
    const nileWater = new THREE.Mesh(
      new THREE.PlaneGeometry(10, 80),
      new THREE.MeshLambertMaterial({ color: 0x0284c7 })
    );
    nileWater.rotation.x = -Math.PI / 2;
    nileWater.position.set(-22, 0.04, -4);
    parentGroup.add(nileWater);

    // 尼羅河兩岸翠綠農田綠洲
    const oasis = new THREE.Mesh(
      new THREE.PlaneGeometry(5.5, 76),
      new THREE.MeshLambertMaterial({ color: 0x4ade80 })
    );
    oasis.rotation.x = -Math.PI / 2;
    oasis.position.set(-14.5, 0.03, -4);
    parentGroup.add(oasis);

    // 白色三角帆船（Felucca）
    boatMesh = new THREE.Group();
    const hull = new THREE.Mesh(
      new THREE.BoxGeometry(1.6, 0.55, 4.2),
      new THREE.MeshLambertMaterial({ color: 0x92400e })
    );
    hull.position.y = 0.35;
    const mast = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.06, 3.8, 6),
      new THREE.MeshLambertMaterial({ color: 0x78350f })
    );
    mast.position.y = 2.1;
    const sail = new THREE.Mesh(
      new THREE.ConeGeometry(1.4, 3.4, 3),
      new THREE.MeshLambertMaterial({ color: 0xffffff })
    );
    sail.position.set(0, 2.3, 0.2);
    boatMesh.add(hull, mast, sail);
    boatMesh.position.set(-21.5, 0.05, -4);
    parentGroup.add(boatMesh);

    const nileSign = makeSignSprite("⛵ 尼羅河綠洲與三角帆船", "#e0f2fe", "#0369a1", 5.4, 1.05);
    nileSign.position.set(-16.5, 4.2, -7);
    parentGroup.add(nileSign);

    // 吉薩金字塔群（正後方壯觀微縮三座金字塔）
    const pyrMat = new THREE.MeshLambertMaterial({ color: 0xde9f57 });
    const pyr1 = new THREE.Mesh(new THREE.ConeGeometry(9.5, 9.8, 4), pyrMat);
    pyr1.rotation.y = Math.PI / 4;
    pyr1.position.set(0, 4.9, -28);
    const pyr2 = new THREE.Mesh(new THREE.ConeGeometry(6.8, 7.2, 4), new THREE.MeshLambertMaterial({ color: 0xeab308 }));
    pyr2.rotation.y = Math.PI / 4;
    pyr2.position.set(-11, 3.6, -32);
    const pyr3 = new THREE.Mesh(new THREE.ConeGeometry(5.0, 5.4, 4), new THREE.MeshLambertMaterial({ color: 0xf59e0b }));
    pyr3.rotation.y = Math.PI / 4;
    pyr3.position.set(10, 2.7, -30);
    parentGroup.add(pyr1, pyr2, pyr3);

    for(let [x,z,r,h] of [[0,-28,9.5,9.8],[-11,-32,6.8,7.2],[10,-30,5,5.4]]){
      for(let j=1;j<=10;j++){
        const side=Math.SQRT2*r*(1-j/11)+.22;
        box(parentGroup,x,h*j/11,z,side,.105,side,0xc68a43);
      }
    }
    for(let x of [-16,-12,-9]){
      box(parentGroup,x,1.9,-16,.36,3.8,.36,0x915439);
      for(let i=0;i<6;i++){
        const a=i*Math.PI/3;
        const leaf=box(parentGroup,x+Math.sin(a),3.8,-16+Math.cos(a),.56,.16,2.55,0x299460);
        leaf.rotation.order="YXZ";leaf.rotation.set(.24,a,0);
      }
    }
    const pyrSign = makeSignSprite("🔺 吉薩金字塔與幾何廣場", "#fef3c7", "#92400e", 5.6, 1.05);
    pyrSign.position.set(0, 11.4, -26);
    parentGroup.add(pyrSign);

    // 右側：開羅香料與庫沙里美食市集
    const bazaar = new THREE.Group();
    bazaar.position.set(17, 0, -5);
    const bzWall = new THREE.Mesh(
      new THREE.BoxGeometry(6.4, 2.4, 4.8),
      new THREE.MeshLambertMaterial({ color: 0xfef3c7 })
    );
    bzWall.position.y = 1.2;
    const bzCanopy = new THREE.Mesh(
      new THREE.BoxGeometry(7.0, 0.32, 5.4),
      new THREE.MeshLambertMaterial({ color: 0xea580c })
    );
    bzCanopy.position.y = 2.65;
    const bzSign = makeSignSprite("🍲 開羅庫沙里與香料市集", "#fff7ed", "#9a3412", 5.4, 1.05);
    bzSign.position.set(0, 4.2, 0);
    bazaar.add(bzWall, bzCanopy, bzSign);
    awning(bazaar,2.85,0x00838b);parentGroup.add(bazaar);

    // 右前方：現代埃及太陽能發電園區 & 開羅地鐵標牌（打破刻板印象！）
    const solarGroup = new THREE.Group();
    solarGroup.position.set(14, 0, 9.5);
    for (let i = -1; i <= 1; i++) {
      const panel = new THREE.Mesh(
        new THREE.BoxGeometry(2.1, 0.14, 1.4),
        new THREE.MeshLambertMaterial({ color: 0x1d4ed8, emissive: 0x1e40af, emissiveIntensity: 0.25 })
      );
      panel.rotation.x = 0.45;
      panel.position.set(i * 2.5, 1.15, 0);
      const leg = new THREE.Mesh(
        new THREE.CylinderGeometry(0.1, 0.1, 1.1, 6),
        new THREE.MeshLambertMaterial({ color: 0x64748b })
      );
      leg.position.set(i * 2.5, 0.55, 0);
      solarGroup.add(panel, leg);
    }
    const solSign = makeSignSprite("☀️ 現代太陽能園區 & 開羅地鐵", "#ecfdf5", "#065f46", 5.8, 1.05);
    solSign.position.set(0, 3.6, 0);
    solarGroup.add(solSign);
    parentGroup.add(solarGroup);

    // 尼羅河岸椰棗樹
    [[-13.5, -14], [-13.5, 2], [-13.5, 11], [11, -17]].forEach(([tx, tz]) => {
      parentGroup.add(createTree(tx, tz, 1.1, 0x22c55e, 0x86efac));
    });

    const portal = createReturnPortal(-6, 16, "🌍 返回 3D 地球 / 南和基地");
    parentGroup.add(portal.group);
    interactiveList.push({
      id: "return_portal",
      type: "return_globe",
      x: -6, z: 16, radius: 3.8,
      prompt: "搭乘傳送門返回 3D 地球或南和國小",
      label: "返回傳送門"
    });

    const npcChars = addCountrySpots(parentGroup, country, interactiveList, animatedRings);

    return {
      interactiveList,
      bounds: { minX: -17, maxX: 22, minZ: -20, maxZ: 18 },
      getGroundY: () => 0,
      update(dt, elapsed) {
        if (boatMesh) {
          boatMesh.position.z = -4 + Math.sin(elapsed * 0.55) * 6.0;
          boatMesh.rotation.z = Math.sin(elapsed * 1.8) * 0.06;
        }
        portal.vortex.rotation.z += dt * 1.4;
        animatedRings.forEach((r, i) => {
          const s = 1 + Math.sin(elapsed * 3 + i) * 0.1;
          r.scale.set(s, s, 1);
        });
        npcChars.forEach((c, i) => {
          c.bodyGroup.position.y = Math.sin(elapsed * 2.2 + i) * 0.03;
        });
      }
    };
  }

  // =========================================================================
  // 4. 澳洲微縮場景（雪梨歌劇院白帆、港灣渡輪、大堡礁珊瑚灣、尤加利防曬公園、太陽能創新站）
  // =========================================================================
  function buildAustraliaScene(parentGroup, country) {
    const interactiveList = [];
    const animatedRings = [];
    let ferryMesh = null;
    let fishPivot = null;

    // 溫暖沙灘與草原地面
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(130, 130),
      new THREE.MeshLambertMaterial({ color: 0xe9c46a })
    );
    ground.rotation.x = -Math.PI / 2;
    parentGroup.add(ground);

    const parkLawn = new THREE.Mesh(
      new THREE.PlaneGeometry(46, 38),
      new THREE.MeshLambertMaterial({ color: 0x70c999 })
    );
    parkLawn.rotation.x = -Math.PI / 2;
    parkLawn.position.set(2, 0.03, 0);
    parentGroup.add(parkLawn);

    // 碧藍雪梨港灣與大堡礁海洋（後方與左側）
    const harbour = new THREE.Mesh(
      new THREE.PlaneGeometry(120, 22),
      new THREE.MeshLambertMaterial({ color: 0x06b6d4 })
    );
    harbour.rotation.x = -Math.PI / 2;
    harbour.position.set(0, 0.05, -28);
    parentGroup.add(harbour);

    const reefWater = new THREE.Mesh(
      new THREE.PlaneGeometry(14, 52),
      new THREE.MeshLambertMaterial({ color: 0x22d3ee })
    );
    reefWater.rotation.x = -Math.PI / 2;
    reefWater.position.set(-22, 0.05, -4);
    parentGroup.add(reefWater);

    // 象徵性雪梨歌劇院（白帆貝殼造型！）
    const operaGroup = new THREE.Group();
    operaGroup.position.set(0, 0, -21.5);
    const podium = new THREE.Mesh(
      new THREE.BoxGeometry(14, 1.3, 6.5),
      new THREE.MeshLambertMaterial({ color: 0xe2e8f0 })
    );
    podium.position.y = 0.65;
    operaGroup.add(podium);

    const sailMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
    [
      [-3.8, 3.2, 0.2, 2.2, 4.4, -0.25],
      [-1.0, 3.8, -0.2, 2.6, 5.6, -0.18],
      [2.2, 3.4, 0.2, 2.3, 4.8, 0.18],
      [4.6, 2.6, 0.4, 1.7, 3.5, 0.28]
    ].forEach(([sx, sy, sz, rad, h, rotZ]) => {
      // Curving shells with a fan of roof ribs
      const sail=new THREE.Group();sail.position.set(sx,1.33,sz);operaGroup.add(sail);
      const vertices=[],indices=[];
      for(let j=0;j<=12;j++)for(let k=0;k<=12;k++){
        const v=j/12,u=k/12*Math.PI,s=Math.cos(v*Math.PI/2);
        vertices.push(rad*(Math.cos(u)*s+rotZ*v*2.4),h*v,rad*(Math.sin(u)*s*1.35-v*.65));
        if(j&&k){let i=j*13+k;indices.push(i-14,i-13,i,i-14,i,i-1)}
      }
      const geo=new THREE.BufferGeometry();
      geo.setAttribute("position",new THREE.Float32BufferAttribute(vertices,3));geo.setIndex(indices);geo.computeVertexNormals();
      sailMat.side=THREE.DoubleSide;sail.add(new THREE.Mesh(geo,sailMat));
      for(let i=0;i<=12;i+=3){
        const pts=[];for(let j=0;j<=12;j++)pts.push(new THREE.Vector3().fromBufferAttribute(geo.attributes.position,j*13+i));
        sail.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),12,.04,5),new THREE.MeshLambertMaterial({color:0xccdee6})));
      }
      box(sail,0,.67,-.25,rad*1.75,1.34,.18,0x284f67);
    });
    const operaSign = makeSignSprite("🎭 雪梨歌劇院白帆廣場", "#f0f9ff", "#0369a1", 5.6, 1.1);
    operaSign.position.set(0, 7.6, 0);
    operaGroup.add(operaSign);
    for(let i=0;i<3;i++)box(operaGroup,0,.20+i*.31,3.85-i*.21,11,.31,.68,0xcaae93);
    parentGroup.add(operaGroup);

    // 港灣渡輪（會左右巡航）
    ferryMesh = new THREE.Group();
    const fHull = new THREE.Mesh(
      new THREE.BoxGeometry(4.4, 0.9, 1.8),
      new THREE.MeshLambertMaterial({ color: 0x15803d })
    );
    fHull.position.y = 0.5;
    const fCabin = new THREE.Mesh(
      new THREE.BoxGeometry(2.8, 0.9, 1.4),
      new THREE.MeshLambertMaterial({ color: 0xfef08a })
    );
    fCabin.position.y = 1.3;
    ferryMesh.add(fHull, fCabin);
    ferryMesh.position.set(0, 0.1, -30);
    parentGroup.add(ferryMesh);

    // 左側：大堡礁繽紛珊瑚叢與游動熱帶魚
    const coralColors = [0xfb7185, 0xf97316, 0xa855f7, 0xfacc15];
    [
      [-19, -9], [-21, -5], [-19.5, -1], [-22, 3], [-19, 6]
    ].forEach(([cx, cz], idx) => {
      const coral = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.95, 0),
        new THREE.MeshLambertMaterial({ color: coralColors[idx % coralColors.length] })
      );
      coral.position.set(cx, 0.55, cz);
      parentGroup.add(coral);
    });
    fishPivot = new THREE.Group();
    fishPivot.position.set(-20.5, 0.9, -4);
    for (let i = 0; i < 4; i++) {
      const ang = (i / 4) * Math.PI * 2;
      const fish = new THREE.Mesh(
        new THREE.ConeGeometry(0.28, 0.8, 6),
        new THREE.MeshLambertMaterial({ color: i % 2 === 0 ? 0xf97316 : 0xfef08a })
      );
      fish.rotation.z = Math.PI / 2;
      fish.position.set(Math.cos(ang) * 2.2, 0, Math.sin(ang) * 2.2);
      fishPivot.add(fish);
    }
    parentGroup.add(fishPivot);
    const reefSign = makeSignSprite("🐠 大堡礁珊瑚保育灣", "#ecfeff", "#0e7490", 5.2, 1.05);
    reefSign.position.set(-16.5, 4.1, -7);
    parentGroup.add(reefSign);

    // 右側：尤加利生態與校園防曬遮陽亭
    const shadeGroup = new THREE.Group();
    shadeGroup.position.set(17.5, 0, -5);
    const shadeRoof = new THREE.Mesh(
      new THREE.ConeGeometry(3.8, 1.4, 4),
      new THREE.MeshLambertMaterial({ color: 0x0284c7 })
    );
    shadeRoof.rotation.y = Math.PI / 4;
    shadeRoof.position.y = 3.2;
    shadeGroup.add(shadeRoof);
    [[-2, -2], [2, -2], [-2, 2], [2, 2]].forEach(([px, pz]) => {
      const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.1, 0.1, 2.7, 6),
        new THREE.MeshLambertMaterial({ color: 0x92400e })
      );
      pole.position.set(px, 1.35, pz);
      shadeGroup.add(pole);
    });
    const parkSign = makeSignSprite("🐨 尤加利生態與防曬公園", "#f0fdf4", "#15803d", 5.6, 1.05);
    parkSign.position.set(0, 4.9, 0);
    shadeGroup.add(parkSign);
    parentGroup.add(shadeGroup);

    // 右前方：澳幣與屋頂太陽能創新站
    const techHouse = new THREE.Group();
    techHouse.position.set(14.5, 0, 9.5);
    const tWall = new THREE.Mesh(
      new THREE.BoxGeometry(5.2, 2.3, 4.0),
      new THREE.MeshLambertMaterial({ color: 0xffffff })
    );
    tWall.position.y = 1.15;
    const tSolar = new THREE.Mesh(
      new THREE.BoxGeometry(4.6, 0.16, 2.6),
      new THREE.MeshLambertMaterial({ color: 0x1d4ed8, emissive: 0x1e40af, emissiveIntensity: 0.25 })
    );
    tSolar.rotation.x = 0.28;
    tSolar.position.set(0, 2.65, 0);
    const tSign = makeSignSprite("💡 澳幣與屋頂太陽能創新站", "#fffbeb", "#92400e", 5.8, 1.05);
    tSign.position.set(0, 4.4, 0);
    techHouse.add(tWall, tSolar, tSign);
    parentGroup.add(techHouse);

    // 銀綠尤加利樹點綴
    [[11, -15], [21, 3], [19, -12], [-10, 13], [9, 14]].forEach(([tx, tz]) => {
      parentGroup.add(createTree(tx, tz, 1.15, 0x34d399, 0x70c999));
    });

    const portal = createReturnPortal(-6, 16, "🌍 返回 3D 地球 / 南和基地");
    parentGroup.add(portal.group);
    interactiveList.push({
      id: "return_portal",
      type: "return_globe",
      x: -6, z: 16, radius: 3.8,
      prompt: "搭乘傳送門返回 3D 地球或南和國小",
      label: "返回傳送門"
    });

    const npcChars = addCountrySpots(parentGroup, country, interactiveList, animatedRings);

    return {
      interactiveList,
      bounds: { minX: -17, maxX: 22, minZ: -19, maxZ: 18 },
      getGroundY: () => 0,
      update(dt, elapsed) {
        if (ferryMesh) ferryMesh.position.x = Math.sin(elapsed * 0.45) * 14;
        if (fishPivot) fishPivot.rotation.y += dt * 1.1;
        portal.vortex.rotation.z += dt * 1.4;
        animatedRings.forEach((r, i) => {
          const s = 1 + Math.sin(elapsed * 3 + i) * 0.1;
          r.scale.set(s, s, 1);
        });
        npcChars.forEach((c, i) => {
          c.bodyGroup.position.y = Math.sin(elapsed * 2.2 + i) * 0.03;
        });
      }
    };
  }

  // =========================================================================
  // 5. 菲律賓微縮場景（巴拿威梯田遠景、星形竹燈廣場、彩繪吉普尼、Halo-Halo 攤、眼鏡猴雨林）
  // =========================================================================
  function buildPhilippinesScene(parentGroup, country) {
    const interactiveList = [];
    const animatedRings = [];
    const starLanterns = [];

    // 熱帶島嶼綠地與沙灘廣場
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(130, 130),
      new THREE.MeshLambertMaterial({ color: 0x84cc16 })
    );
    ground.rotation.x = -Math.PI / 2;
    parentGroup.add(ground);

    const plaza = new THREE.Mesh(
      new THREE.PlaneGeometry(46, 40),
      new THREE.MeshLambertMaterial({ color: 0xe9d8a6 })
    );
    plaza.rotation.x = -Math.PI / 2;
    plaza.position.set(0, 0.03, -1);
    parentGroup.add(plaza);

    // 遠景：巴拿威翠綠梯田山丘（層層階梯感）
    const terraceColors = [0x15803d, 0x16a34a, 0x22c55e, 0x4ade80];
    for (let i = 0; i < 4; i++) {
      const step = new THREE.Mesh(
        new THREE.CylinderGeometry(21-i*2,22-i*2,1.82,28),
        new THREE.MeshLambertMaterial({ color: terraceColors[i] })
      );
      step.scale.z=.49;step.position.set(Math.sin(i)*1.8, 0.9 + i * 1.7, -35 - i * 1.5);
      parentGroup.add(step);
      const pond=new THREE.Mesh(new THREE.CylinderGeometry(20.75-2*i,20.75-2*i,.09,28),new THREE.MeshPhongMaterial({color:0x67c7aa}));
      pond.position.copy(step.position);pond.scale.z=.49;pond.position.y+=.931;parentGroup.add(pond);
      for(let j=-3;j<=3;j++)box(parentGroup,j*1.5,1.94+i*1.7,-26-i*2.5,.08,.32,.35,0xb7d458);
    }

    // 中央後方：星形竹燈（Parol）與 Bayanihan 節慶廣場
    for(let i=-4;i<=4;i++){
      const hill=new THREE.Mesh(new THREE.IcosahedronGeometry(1,1),new THREE.MeshLambertMaterial({color:i%2?0x3d9b79:0x327f74}));
      hill.position.set(i*10,0,-52);hill.scale.set(13,10+5*Math.abs(Math.sin(i*2)),10);parentGroup.add(hill);
    }
    const parolGroup = new THREE.Group();
    parolGroup.position.set(0, 0, -18);
    const archMat = new THREE.MeshLambertMaterial({ color: 0xd97706 });
    const postL = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 5.2, 8), archMat);
    postL.position.set(-3.4, 2.6, 0);
    const postR = postL.clone();
    postR.position.x = 3.4;
    const bar = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.3, 0.3), archMat);
    bar.position.y = 5.1;
    parolGroup.add(postL, postR, bar);

    const starCols = [0xfef08a, 0xf472b6, 0x38bdf8];
    [-2.0, 0, 2.0].forEach((sx, idx) => {
      const star = new THREE.Mesh(
        starShape(),
        new THREE.MeshLambertMaterial({ color: starCols[idx], emissive: starCols[idx], emissiveIntensity: 0.4 })
      );
      star.position.set(sx, 4.15, 0);
      const halo = new THREE.Mesh(
        new THREE.TorusGeometry(0.76, 0.06, 6, 18),
        new THREE.MeshBasicMaterial({ color: 0xffffff })
      );
      halo.position.set(sx, 4.15, 0);
      parolGroup.add(star, halo);
      starLanterns.push(star);
    });
    const parolSign = makeSignSprite("⭐ 星形竹燈與梯田廣場", "#fdf2f8", "#be185d", 5.6, 1.05);
    parolSign.position.set(0, 6.6, 0);
    parolGroup.add(parolSign);
    parentGroup.add(parolGroup);

    // 左側：繽紛彩繪吉普尼（Jeepney）
    const jeepney = new THREE.Group();
    jeepney.position.set(-16.5, 0, -5);
    const jBody = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 1.8, 6.2),
      new THREE.MeshLambertMaterial({ color: 0x9333ea })
    );
    jBody.position.y = 1.25;
    const jStripe1 = new THREE.Mesh(
      new THREE.BoxGeometry(2.68, 0.38, 6.26),
      new THREE.MeshLambertMaterial({ color: 0xfacc15 })
    );
    jStripe1.position.y = 1.05;
    const jStripe2 = new THREE.Mesh(
      new THREE.BoxGeometry(2.68, 0.28, 6.26),
      new THREE.MeshLambertMaterial({ color: 0xec4899 })
    );
    jStripe2.position.y = 1.5;
    const jHood = new THREE.Mesh(
      new THREE.BoxGeometry(2.4, 1.0, 1.6),
      new THREE.MeshLambertMaterial({ color: 0x06b6d4 })
    );
    jHood.position.set(0, 0.9, 3.8);
    jeepney.add(jBody, jStripe1, jStripe2, jHood);
    [[-1.25, -1.8], [1.25, -1.8], [-1.25, 2.2], [1.25, 2.2]].forEach(([wx, wz]) => {
      const wheel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.45, 0.45, 0.35, 12),
        new THREE.MeshLambertMaterial({ color: 0x1e293b })
      );
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(wx, 0.45, wz);
      jeepney.add(wheel);
    });
    const jSign = makeSignSprite("🚐 彩繪吉普尼與電動巴士站", "#faf5ff", "#6b21a8", 5.8, 1.05);
    jSign.position.set(0, 4.1, 0);
    jeepney.add(jSign);
    for(let i=-2;i<=2;i++)box(jeepney,0,1.81,i*1.08,2.96,.72,.77,0x264555);
    box(jeepney,0,2.54,0,3.14,.21,6.8,0xff6755);
    box(jeepney,0,1.85,3,2.58,.76,.16,0x244457);
    box(jeepney,0,.98,4.68,2.55,.48,.15,0x37506c);
    for(let x of [-1,1])box(jeepney,x,1.05,4.8,.33,.29,.14,0xffdf7b);
    parentGroup.add(jeepney);

    // 右側：Halo-Halo 熱帶美食攤
    const stall = new THREE.Group();
    stall.position.set(17, 0, -5);
    const sCounter = new THREE.Mesh(
      new THREE.BoxGeometry(6.0, 1.4, 4.0),
      new THREE.MeshLambertMaterial({ color: 0xfffbeb })
    );
    sCounter.position.y = 0.7;
    const sAwning = new THREE.Mesh(
      new THREE.BoxGeometry(6.6, 0.42, 4.6),
      new THREE.MeshLambertMaterial({ color: 0xf59e0b })
    );
    sAwning.position.y = 3.0;
    // 彩色刨冰裝飾球
    [[-1.4, 0xf472b6], [0, 0xa855f7], [1.4, 0x38bdf8]].forEach(([bx, col]) => {
      const bowl = new THREE.Mesh(
        new THREE.SphereGeometry(0.42, 10, 8),
        new THREE.MeshLambertMaterial({ color: col })
      );
      bowl.position.set(bx, 1.75, 0.5);
      stall.add(bowl);
    });
    const sSign = makeSignSprite("🍧 Halo-Halo 熱帶美食攤", "#fffbeb", "#b45309", 5.4, 1.05);
    sSign.position.set(0, 4.4, 0);
    stall.add(sCounter, sAwning, sSign);
    awning(stall,3.23,0xd34272);parentGroup.add(stall);

    // 右前方：眼鏡猴雨林與禮貌語言亭
    const ecoPav = new THREE.Mesh(
      new THREE.BoxGeometry(4.8, 2.2, 3.8),
      new THREE.MeshLambertMaterial({ color: 0xdcfce7 })
    );
    ecoPav.position.set(14.5, 1.1, 9.5);
    parentGroup.add(ecoPav);
    const eSign = makeSignSprite("🐒 眼鏡猴雨林與禮貌語言亭", "#f0fdf4", "#166534", 5.8, 1.05);
    eSign.position.set(14.5, 3.9, 9.5);
    parentGroup.add(eSign);

    // 熱帶闊葉樹點綴
    [[-10, -16], [10, -16], [-19, 8], [21, 5], [-10, 14]].forEach(([tx, tz]) => {
      parentGroup.add(createTree(tx, tz, 1.15, 0x16a34a, 0x86efac));
    });

    const portal = createReturnPortal(-6, 16, "🌍 返回 3D 地球 / 南和基地");
    parentGroup.add(portal.group);
    interactiveList.push({
      id: "return_portal",
      type: "return_globe",
      x: -6, z: 16, radius: 3.8,
      prompt: "搭乘傳送門返回 3D 地球或南和國小",
      label: "返回傳送門"
    });

    const npcChars = addCountrySpots(parentGroup, country, interactiveList, animatedRings);

    return {
      interactiveList,
      bounds: { minX: -22, maxX: 22, minZ: -19, maxZ: 18 },
      getGroundY: () => 0,
      update(dt, elapsed) {
        starLanterns.forEach((st, i) => {
          st.rotation.z = Math.sin(elapsed*1.35+i)*.18;
        });
        portal.vortex.rotation.z += dt * 1.4;
        animatedRings.forEach((r, i) => {
          const s = 1 + Math.sin(elapsed * 3 + i) * 0.1;
          r.scale.set(s, s, 1);
        });
        npcChars.forEach((c, i) => {
          c.bodyGroup.position.y = Math.sin(elapsed * 2.2 + i) * 0.03;
        });
      }
    };
  }

  function buildCountryScene(countryId, parentGroup) {
    const country = window.WORLD_DATA.getCountry(countryId);
    if (countryId === "japan") return buildJapanScene(parentGroup, country);
    if (countryId === "uk") return buildUKScene(parentGroup, country);
    if (countryId === "egypt") return buildEgyptScene(parentGroup, country);
    if (countryId === "australia") return buildAustraliaScene(parentGroup, country);
    if (countryId === "philippines") return buildPhilippinesScene(parentGroup, country);
    return null;
  }

  window.TravelCountries = {
    buildCountryScene
  };
})();
