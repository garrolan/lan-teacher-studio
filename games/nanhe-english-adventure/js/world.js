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

  const createCharacter = window.NanheCharacter.create;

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

  function buildCampus(scene, renderer) {
    const campus = makeCampus(scene, renderer);
    const npcs = [], collectibles = [], butterflies = [], clouds = [];
    const colliders = [];
    const solid = (x,z,w,d) => colliders.push({minX:x-w/2,maxX:x+w/2,minZ:z-d/2,maxZ:z+d/2});
    solid(-20.52,6,35.4,10.6);
    solid(20.52,6,35.4,10.6);
    solid(-33,-10.2,10.1,21.6);
    solid(-43,26,8.5,12.6);
    solid(53,9,10.5,8.1);
    solid(54,-14.8,9.8,11.6);
    solid(49,-31,18,16);
    solid(46,26,2.4,2.4);
    solid(0,22,9,9);
    solid(-22,-4,10.8,5.1);
    solid(0,-24.6,12,2.1);
    solid(36,-14,4,3);
    solid(-43,38,77.2,.65);
    solid(43,38,77.2,.65);
    solid(-4.85,37,1.95,2); solid(4.85,37,1.95,2);
    for(const x of [-25,25]) solid(x,-14.68,1,1);
    // The model has distinct terraces. Crossing their edge is restricted to stairs/ramp.
    function ground(x,z){
      if(x < -46.5 && x > -53.5)
        return THREE.MathUtils.clamp((-z-20)*.14,0,2.25);
      if(Math.abs(x)<16.4 && z < -20.9 && z > -24.15)
        return Math.min(2.25,Math.floor((-z-20.85)/.38+1)*.27);
      return z < -23.4 && Math.abs(x)<48 ? 2.25 : 0;
    }
    function walkable(x,z,floor,from){
      if(floor===2) return x>=-37.2 && x<=37.2 && z>=11.52 && z<=14.95;
      if(x < -60 || x > 59 || z < -40.35 || z > 38.7) return false;
      if((x < -56 || x > 55) && z < -22) return false;
      if(Math.abs(x)>16.4 && Math.abs(x)<=48 && z < -20.9 && z > -24.2) return false;
      if(from && Math.abs(ground(x,z)-ground(from.x,from.z))>1.05) return false;
      return !colliders.some(c=>x+.39>c.minX && x-.39<c.maxX && z+.39>c.minZ && z-.39<c.maxZ);
    }
    const tag = (label,x,y,z,w=5) => {
      const sign=makeSignSprite(label,'#fff9eb','#244958','#edb951',w,1.1);
      sign.position.set(x,y,z);
      scene.add(sign);
    };
    tag('↑ 2F　樓梯 Stairs',-.15,3.3,7.8,4.3);
    tag('↓ 1F　樓梯 Stairs',0,7.36,13.36,4.3);
    tag('上操場 Upper Track',-14,4.37,-31,6.2);
    tag('下操場 Lower Playground',7,3.9,-19.3,6);
    tag('水生池 Aquatic Pond',49,5.15,-27.45);
    tag('圓環 Roundabout',0,2.88,22);
    tag('前庭 Courtyard',-21,2.27,30);
    tag('前庭 Courtyard',21,2.27,30);
    for (const [x,y,z,dir] of [[0,.12,7.8,'2F'],[0,4.22,13.35,'1F']]){
      const ring = new THREE.Mesh(new THREE.RingGeometry(.73,.89,32),
        new THREE.MeshBasicMaterial({color:0xf3a735,side:THREE.DoubleSide}));
      ring.rotation.x=-Math.PI/2;
      ring.position.set(x,y,z);
      scene.add(ring);
    }

    const basketball = new THREE.Mesh(new THREE.SphereGeometry(.5,20,16),
      new THREE.MeshStandardMaterial({color:0xff8029,roughness:.78}));
    const seamMat=new THREE.MeshBasicMaterial({color:0x803d21});
    for(const [x,y] of [[0,0],[Math.PI/2,0],[0,Math.PI/2]]) {
      const seam = new THREE.Mesh(new THREE.TorusGeometry(.5,.015,5,32),seamMat);
      seam.rotation.set(x,y,0);
      basketball.add(seam);
    }
    basketball.position.set(5,.8,-14.68);
    basketball.userData.isBall=true;
    scene.add(basketball);

    const colors=[0xfbd66d,0x55bbdf,0xe79dc8,0xe7a366];
    for(const [cx,cz] of [[-53,25],[53,14],[0,22]]) for(let i=0;i<4;i++){
      const mesh=createButterflyMesh(colors[i],.71);
      const basePos=new THREE.Vector3(cx+(i-1.5)*2.0,2.1+i*.21,cz+(i%2)*2);
      scene.add(mesh);
      butterflies.push({mesh,basePos,radius:1+i*.37,speed:.7+i*.09});
    }
    const butterfly=createButterflyMesh(0x52b6eb,2.8);
    butterfly.position.set(56.4,3.55,14.4);
    scene.add(butterfly);
    butterflies.push({mesh:butterfly,giant:true});
    // ---------- SPAWN ALL 10 QUEST NPCs ----------
    const npcConfigs = [
      { questId: 'gate', shirt: 0x3b82f6, hair: 0xd97706 },
      { questId: 'corridor', shirt: 0x8b5cf6, hair: 0x1f2937 },
      { questId: 'library', shirt: 0x0284c7, hair: 0x451a03 },
      { questId: 'butterfly_pavilion', shirt: 0x9333ea, hair: 0x374151 },
      { questId: 'butterfly_garden', shirt: 0x16a34a, hair: 0x1f2937 },
      { questId: 'farm', shirt: 0x65a30d, hair: 0x9ca3af },
      { questId: 'playground', shirt: 0xea580c, hair: 0x111827 },
      { questId: 'health_center', shirt: 0xf43f5e, hair: 0x1f2937 },
      { questId: 'classroom', shirt: 0xf59e0b, hair: 0x292524 },
      { questId: 'activity_center', shirt: 0x1e3a8a, hair: 0x4b5563 }
    ];

    npcConfigs.forEach(cfg => {
      const q = window.NanheData.QUESTS[cfg.questId];
      const {pos, floor} = window.NanheData.ZONES[cfg.questId];
      const npc = createCharacter({shirtColor:cfg.shirt,hairColor:cfg.hair,adult:cfg.questId !== 'gate',
        longHair:['library','health_center','classroom'].includes(cfg.questId)});
      npc.position.set(pos.x, floor === 2 ? 4.15 : ground(pos.x,pos.z), pos.z);
      npc.userData.floor = floor;
      npc.rotation.y = .12;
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

    const officeGuide = createCharacter({shirtColor: 0x25637b, adult: true});
    officeGuide.position.set(-29, 0, -15);
    officeGuide.userData.floor = 1;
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
      ['blue_book',-11.2,13.65,2], ['red_book',-13.3,13.65,2],
      ['green_book',-15.4,13.65,2], ['animal_book',-17.5,13.65,2],
      ['yellow_flower',-51.8,20.2], ['yellow_flower',-53.4,23.6],
      ['yellow_flower',-55.2,26.6], ['yellow_flower',-54.7,29.3],
      ['red_flower',-51.1,27.5], ['red_flower',-55.4,30.8],
      ['purple_flower',-54.7,21.1], ['purple_flower',-51.6,30.8],
      ['carrot',46.5,1], ['carrot',48.8,-4], ['carrot',46.2,-5.5],
      ['tomato',51.2,.9], ['tomato',54,-1], ['tomato',54,-4.8],
      ['cabbage',55.7,1.5], ['cabbage',52.8,-5.5],
      ['ice_pack',-34,14.1], ['band_aid',-32,14.1], ['water_bottle',-36.5,14.1],
      ['pencil',10,14.1], ['ruler',12.5,14.1], ['notebook',15,14.1], ['eraser',17.5,14.1]
    ];
    itemSpawns.forEach(([id,x,z,floor=1]) => {
      const y = (floor===2 ? 4.15 : ground(x,z)) + .78;
      const mesh = createCollectibleMesh(id, x, y, z);
      mesh.userData.floor = floor;
      scene.add(mesh);
      collectibles.push(mesh);
    });

    // ---------- Player & Companion Leo ----------
    const player = createCharacter({
      uniform:true, shirtColor: 0xffcb36,
      pantsColor: 0x1e3a8a,
      hasCap: true,
      capColor: 0xf59e0b,
      hasBackpack: true
    });
    player.position.set(0, 0, 37.2);
    scene.add(player);

    const leoCompanion = createCharacter({
      shirtColor: 0x3b82f6,
      pantsColor: 0x334155,
      hairColor: 0xd97706
    });
    leoCompanion.position.set(2.4, 0, 34.3);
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
      colliders, campus, ground, walkable,
      makeSignSprite
    };
  }

  function setPlayerAvatar(scene, previous, style) {
    const nextStyle = style === 'girl' ? 'girl' : 'boy';
    const currentStyle = previous.userData.avatarStyle || 'boy';
    if (currentStyle === nextStyle) return previous;
    const model = nextStyle === 'girl'
      ? createCharacter({
          uniform:true, shirtColor: 0x3d7dbd, pantsColor: 0x2b4367, hairColor: 0x402718,
          longHair: true, hasBackpack: true, backpackColor: 0x14b8a6
        })
      : createCharacter({
          uniform:true, shirtColor: 0xffcb36, pantsColor: 0x1e3a8a,
          hasCap: true, capColor: 0xf59e0b, hasBackpack: true
        });
    model.userData.avatarStyle = nextStyle;
    model.position.copy(previous.position);
    model.quaternion.copy(previous.quaternion);
    scene.remove(previous);
    scene.add(model);
    return model;
  }

  return { buildCampus, setPlayerAvatar };
})();
