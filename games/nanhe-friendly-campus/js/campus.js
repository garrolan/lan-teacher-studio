// 南和國小校園平面圖 V2 ・ 3D 比例示意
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
    ctx.font = "bold 68px 'Microsoft JhengHei', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, 320, 74, 576);

    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
    const sprite = new THREE.Sprite(mat);
    sprite.scale.set(scaleX || 6.2, scaleY || 1.4, 1);
    sprite.renderOrder = 10;
    return sprite;
  }

  // Shared shapes and vertex colours keep each static cluster to a single draw call.
  const geo = {
    ball:new THREE.SphereGeometry(1,12,9), leaf:new THREE.SphereGeometry(1,8,5),
    box:new THREE.BoxGeometry(1,1,1), tube:new THREE.CylinderGeometry(1,1,1,16),
    roof:new THREE.CylinderGeometry(.63,1,1,4,1,false,Math.PI/4),
    cone:new THREE.ConeGeometry(1,1,12)
  };
  const paint=new THREE.MeshLambertMaterial({vertexColors:true});
  function group(parent,x=0,y=0,z=0) {
    const g=new THREE.Group(); g.position.set(x,y,z); parent.add(g); return g;
  }
  function batch(parent) {
    const positions=[],normals=[],colors=[],index=[];
    const transform=new THREE.Matrix4(), q=new THREE.Quaternion(), rot=new THREE.Euler();
    const normal=new THREE.Matrix3(), v=new THREE.Vector3(), c=new THREE.Color();
    function add(shape,color,x,y,z,w,h,d,rz=0,rx=0,ry=0) {
      const g=geo[shape], a=g.attributes, base=positions.length/3;
      q.setFromEuler(rot.set(rx,ry,rz));
      transform.makeRotationFromQuaternion(q).scale(v.set(w,h,d)).setPosition(x,y,z);
      normal.getNormalMatrix(transform); c.set(color);
      for(let i=0;i<a.position.count;i++) {
        v.fromBufferAttribute(a.position,i).applyMatrix4(transform); positions.push(v.x,v.y,v.z);
        v.fromBufferAttribute(a.normal,i).applyNormalMatrix(normal); normals.push(v.x,v.y,v.z);
        colors.push(c.r,c.g,c.b);
      }
      for(let i=0;i<g.index.count;i++) index.push(g.index.array[i]+base);
    }
    add.finish=()=>{
      const g=new THREE.BufferGeometry();
      for(const [key,arr] of [['position',positions],['normal',normals],['color',colors]])
        g.setAttribute(key,new THREE.Float32BufferAttribute(arr,3));
      g.setIndex(index);
      const m=new THREE.Mesh(g,paint);parent.add(m);return m;
    };
    return add;
  }
  function createCharacter(o={}) {
    const root=new THREE.Group(), bodyGroup=group(root), adult=o.isAdult, me=o.isPlayer;
    const hair=o.hairColor||0x553335, skin=0xffcb9c, coat=o.shirtColor||0x2284ed;
    const yellow=0xffb51e, white=0xfffaf0, ink=0x361e31;
    const a=batch(bodyGroup);
    a('ball',coat,0,.85,0,.42,.49,.33);
    a('tube',0x283c64,0,.54,0,.36,.2,.31);
    a('ball',skin,0,1.27,0,.21,.2,.2);
    for(const s of [-1,1]) {
      a('ball',me?yellow:white,s*.21,1.11,.244,.09,.19,.06,s*.52);
      if(me) a('ball',0xfb693d,s*.35,.9,.154,.055,.33,.075,s*.1);
    }
    a('ball',adult?o.accentColor:0xff624f,0,1.02,.324,.095,.105,.06);
    if(me) {
      a('ball',0xea5937,0,.89,-.318,.405,.428,.23);
      a('ball',yellow,0,.79,-.48,.325,.246,.128);
      a('ball',white,0,1.13,-.495,.107,.107,.044);
      a('ball',0x347bc7,0,1.13,-.53,.059,.059,.022);
    }
    a.finish();
    const head=group(bodyGroup,0,1.8,0), h=batch(head), eyes=group(head), e=batch(eyes);
    h('ball',hair,0,.084,-.11,.697,.719,.624);
    h('ball',skin,0,0,.064,.671,.642,.61);
    for(const s of [-1,1]) {
      h('ball',skin,s*.637,-.052,.06,.135,.164,.115);
      h('ball',0xf78979,s*.373,-.175,.538,.115,.055,.029,0,0,s*.52);
      h('ball',hair,s*.57,.155,.224,.113,.231,.139,s*.17);
      h('ball',hair,s*.238,.188,.616,.088,.021,.022,-s*.14);
      e('ball',ink,s*.225,0,.633,.078,.117,.048);
      e('ball',0xffffff,s*.225-.019,.04,.678,.029,.032,.018);
      if(o.glasses) {
        for(let i=0;i<16;i++){
          const t=i*Math.PI/8;
          h('ball',0x4e445b,s*.232+.172*Math.cos(t),-.022+.158*Math.sin(t),.689,.041,.024,.022,t+Math.PI/2);
        }
        h('box',ink,0,-.02,.689,.122,.024,.024);
      }
    }
    eyes.position.y=-.015;
    for(let i=-5;i<=5;i++)h('ball',ink,i*.021,-.221+.0021*i*i,.64,.02,.014,.018,i*.18);
    for(let i=-2;i<=2;i++)h('ball',hair,i*.213,.359+.029*Math.abs(i),.514-.044*i*i,.161,.176,.123,-.48);
    if(me){
      h('ball',yellow,0,.445,-.036,.76,.47,.698);
      h('ball',0xffd738,0,.375,.48,.771,.093,.507,0,-.08);
      h('ball',0xf05e34,0,.912,-.032,.113,.073,.111);
      h('ball',white,0,.619,.615,.134,.134,.044);
      for(const s of [-1,1])h('ball',0x099f90,.045*s,.635,.662,.04,.076,.02,-s*.5);
    }else if(o.style===1){
      for(const s of [-1,1]) {
        h('ball',hair,s*.64,.21,-.183,.234,.24,.272);
        h('ball',0xffce27,s*.626,.3,.046,.092,.095,.104);
      }
    }else if(o.style===2){
      h('ball',hair,0,.64,-.282,.302,.276,.327);
      h('ball',coat,.267,.59,.306,.15,.116,.088);
    }else if(o.style===3){
      h('box',0xffffff,0,.594,.321,.81,.332,.399);
      h('ball',0xf56a83,0,.6,.535,.094,.094,.036);
    }else h('ball',hair,0,.719,.074,.125,.217,.072,-.63);
    h.finish();e.finish();
    function limb(s,arm){
      const joint=group(bodyGroup,s*(arm?.41:.198),arm?1.093:.57,0), l=batch(joint);
      if(arm){
        l('ball',coat,0,-.148,0,.138,.222,.142);
        l('ball',skin,0,-.398,0,.123,.168,.126);
        joint.rotation.z=s*.19;
      }else{
        l('tube',0x304363,0,-.152,0,.148,.343,.143);
        l('tube',white,0,-.335,0,.128,.142,.128);
        l('ball',me?0xe64732:coat,0,-.432,.053,.168,.131,.213);
        l('ball',white,0,-.503,.066,.176,.065,.223);
      }
      l.finish();return joint;
    }
    const leftLeg=limb(-1,false),rightLeg=limb(1,false),leftArmPivot=limb(-1,true),rightArmPivot=limb(1,true);
    const shade=new THREE.Mesh(new THREE.CircleGeometry(.61,20),new THREE.MeshBasicMaterial({color:0x325061,transparent:true,opacity:.21,depthWrite:false}));
    shade.rotation.x=-Math.PI/2;shade.position.y=.135;root.add(shade);
    root.scale.setScalar(adult?1.07:me?1:.91);
    let tag;
    if(o.label){
      tag=makeSignSprite(o.label,adult?'#fff9dc':'#f1fffb','#173d4a',3.25,.79);
      tag.position.y=3.22;root.add(tag);
    }
    function pose(t,greet,walk=0,jump=0) {
      const wave=greet?1:0;
      eyes.scale.y=t%3.72<.125?.084:1;
      head.rotation.z=.05*Math.sin(t*2)+wave*.094;
      head.rotation.x=.043*Math.sin(t*2.7);
      bodyGroup.position.y=.022*Math.sin(t*3)+Math.abs(walk)*.127;
      rightArmPivot.rotation.z=.19+wave*(1.91+.32*Math.sin(6.2*t))+jump*.52;
      leftArmPivot.rotation.z=-.19-jump*.52;
      shade.visible=jump<.05;
    }
    return {root,bodyGroup,leftLeg,rightLeg,leftArmPivot,rightArmPivot,head,tag,pose};
  }

  function buildFriendlyCampus(scene) {
    const FW=window.CAMPUS_FRAMEWORK;
    const signs=[], structures=[], flyers=[];
    function sign(text,x,y,z,w=4.6) {
      const tag=makeSignSprite(text,'#fffdef','#14586a',w,w*.24);
      tag.position.set(x,y,z);scene.add(tag); signs.push(tag);
    }
    function building(x,z,w,d,color,roof,label) {
      const b=batch(scene), tall=d>=6?4.6:3.1;
      b('box',color,x,tall/2,z,w,tall,d);
      b('box',0xfffaf2,x,tall+.04,z,w+.52,.27,d+.5);
      b('roof',roof,x,tall+.73,z,(w+1)*.71,1.2,(d+1)*.71);
      b('box',0xffc75e,x,tall+1.35,z,w*.66,.17,d*.67);
      const n=Math.floor(w/2.35);
      for(const s of [-1,1]){
        const f=z+s*(d/2+.04);
        if(w>14){
          const side=x+s*(w/2+.045);
          for(const dy of [1.39,3.54])for(const dz of [-2.32,0,2.32]){
            b('box',0xfff8df,side,dy,z+dz,.155,1.76,1.96);
            b('box',0x4e9fb9,side+s*.11,dy,z+dz,.083,1.47,1.73);
            b('box',0xfff8df,side+s*.16,dy,z+dz,.052,1.55,.113);
          }
        }
        for(let i=0;i<n;i++){
          const px=x-w/2+w*(i+.5)/n;
          for(const y of tall>4?[1.36,3.51]:[1.55]){
            b('box',0xfff5d9,px,y,f,1.91,1.58,.124);
            b('box',0x3686aa,px,y,f+s*.092,1.63,1.32,.085);
            b('box',0x83dcf2,px,y+.17,f+s*.14,1.58,.91,.04);
            b('box',0xfffaf2,px,y,f+s*.18,.072,1.44,.041);
          }
        }
        if(tall>4)b('box',roof,x,2.45,f,w+.25,.22,.66);
      }
      const mesh=b.finish();structures.push({mesh,x,z,w,d});
      if(label)sign(label,x,tall+1.94,z);
    }
    // V2 map coordinates. The gate opens north through the middle corridor.
    const a=batch(scene);
    function tile(color,x,z,w,d,y=.021){a('box',color,x,y-.06,z,w,.12,d)}
    function oval(color,x,z,w,d,y=.06) {a('tube',color,x,y-.05,z,w,.1,d)}
    tile(0x86cf69,0,0,310,250,0);
    tile(0xe6d5ad,2,7,89,51);
    tile(0xede3c9,0,18,7,30,.042);
    for(let i=-10;i<=10;i++)tile(0xd7caa8,i*3.65,6.8,.052,9,.035);
    for(let i=0;i<6;i++)tile(0xd7caa8,0,3.3+i*1.34,76,.05,.038);
    tile(0x5b7794,0,37,122,8);
    for(const s of [-1,1])for(let j=0;j<7;j++)tile(0xffffff,10*s,33.73+j*1.09,3.9,.62,.041);
    // Green basketball court and backboards
    tile(0x24ae90,0,-6,46,16,.072);
    tile(0xfafbe9,0,-6,.135,14,.089);
    oval(0xffffeb,0,-6,2.96,2.96,.088);oval(0x24ae90,0,-6,2.79,2.79,.097);
    for(const s of [-1,1]){
      tile(0xffffff,0,-6+s*7,44,.16,.09);tile(0xffffff,22*s,-6,.16,14,.09);
      tile(0xffffff,s*19.9,-6,4.15,4.29,.09);tile(0xf08364,s*19.9,-6,3.9,4,.105);
      a('tube',0x0f777f,s*22.8,1.58,-6,.123,3.16,.123);
      a('box',0xffffef,s*22.46,3.04,-6,.18,1.43,2.34);
      a('tube',0xff573a,s*21.96,2.79,-6,.48,.107,.48);
    }
    sign('下操場',9.9,2.95,-12.84,3.62);
    // Raised running track, two end curves and centre stairs
    for(const s of [-1,1])a('box',0xb8c1b1,s*15.5,1.13,-17,24,2.26,1.97);
    a('box',0xbed48c,0,1.18,-25.48,55,2.36,15.2);
    for(let i=0;i<7;i++)a('box',i%2?0xf5eed7:0xe2d6b7,0,.174+i*.34,-15.42-i*.467,7,.35,.5);
    for(let i=0;i<4;i++){
      const r=6.65-i*.62,y=2.379+i*.009;
      for (const [color,rad,dy] of [[0xfff8d5,r,.001],[i===3?0x86d453:0xeb674e,r-.102,.005]]){
        tile(color,0,-25,35.9,rad*2,y+dy);
        for(const s of [-1,1])oval(color,s*17.94,-25,rad,rad,y+dy+.001);
      }
    }
    sign('上操場',0,5.21,-28,3.83);
    for(let i=0;i<18;i++)a('box',0xf4e4c5,-32,.065*(i+1),-14-i*.85,6,.13*(i+1),.89);
    tile(0x8699a2,-37,1,7,28);
    for(let i=0;i<8;i++)tile(0xffffff,-37,-11+i*3.3,5.6,.13,.052);
    sign('西側坡道',-32,3,-14,4.8);
    building(-16.5,14.3,27.4,8.4,0xffd586,0x1694ab,'視聽教室・圖書室');
    building(16,14.3,26.4,8.4,0xffd586,0x1694ab,'活動中心');
    building(-27.9,-1.7,6.9,20.8,0xffcf80,0xed7950,'行政樓');
    sign('健康中心',-26,3.33,19.4);
    sign('中廊',0,3.8,15.8,3.25);
    for(const s of [-1,1]){
      for(let j=0;j<3;j++){
        tile(0x85c966,s*(7.8+j*8.9),21.4,6.4,1.3,.05);
        tile(0xfde597,s*1.85,13+j*1.65,.176,1.2,.063);
      }
      a('box',0xf59d58,s*4.76,1.61,31.5,.98,3.22,1.14);
      a('box',0x207e89,s*4.76,3.31,31.5,1.23,.27,1.37);
      a('ball',0xffce46,s*4.76,3.8,31.5,.342,.342,.342);
      a('box',0xfff4cb,s*22.5,.539,31.6,34.3,1.06,.41);
      oval(0x8bd568,s*17.9,25.54,10.8,4.51);
      oval(0x76c762,s*17.9,25.54,10,4,.082);
    }
    oval(0xffffff,0,25.1,4.9,4.9,.05);oval(0x51ae64,0,25.1,4.33,4.33,.084);
    sign('南和國小・校門口',0,4.1,31.53,6.1);
    // Stage and garlands on the south edge of the court.
    a('box',0xc47742,0,.17,2.07,7.5,.34,1.58);
    a('box',0xffbe65,0,.36,2.07,7.69,.12,1.72);
    for(const s of [-1,1]){
      a('tube',0x237d7c,s*3.64,2.17,1.42,.081,4.34,.081);
      a('ball',0xffbe33,s*3.64,4.45,1.42,.164,.164,.164);
    }
    a('box',0xf4b34b,0,4.14,1.42,7.36,.07,.07);
    const tones=[0xff6561,0xffb524,0x24c1c8,0xff88af,0x6d66dc];
    for(let i=0;i<11;i++)a('cone',tones[i%5],-3.29+i*.66,3.85,1.42,.29,.55,.123,Math.PI);
    sign('友善小舞台',-3.68,3.37,1.43,4.28);
    // East strip from the pond to the butterfly hall
    building(40.73,-6.66,6.44,9.51,0xffedb9,0xeca047,'午餐廚房');
    building(41,14.5,6.49,5.99,0xffb5b8,0xcc658a,'蝴蝶館');
    for(const s of [-1,1]) {
      a('ball',0x6358c8,37.677,1.89,14.5+s*.57,.1,.86,.53,0,s*.46);
      a('ball',0xff9d22,37.63,1,14.5+s*.55,.114,.552,.409);
      a('ball',0x73e6f3,37.58,2,14.5+s*.63,.075,.45,.274);
    }
    for(let j=0;j<3;j++){
      a('box',0x965637,40.86,.25,2+j*2.83,6.37,.45,2.04);
      for(let k=0;k<7;k++)for(let s of [-1,1])a('leaf',s<0?0x92cf37:0x4aa343,38.28+k*.85,.64,2+j*2.83+s*.418,.411,.391,.38);
    }
    sign('和童農場',41,3.5,4.7);
    oval(0x86d5dc,30.22,-5.43,5.42,7.11);
    for(const s of [-1,1])for(const t of [-1,1])a('tube',0xffbc2d,31+s,1.34,-7+t,.135,2.68,.135);
    a('roof',0xff5340,31,3.11,-7,2.24,1.08,2.24);
    a('box',0xf89921,31,1.56,-7,2.27,.24,2.27);
    a('box',0x238cf1,31,.94,-3.96,1.72,.22,4.68,0,.36);
    for(let i=0;i<5;i++)a('box',0xf6634c,32.16,i*.32+.17,-7,.18,.145,1.57);
    sign('遊戲器材區',31,4.24,-7);
    tile(0x86cc74,36,-17,16,6.2);
    oval(0x529d96,36,-17,6.8,2.91,.087);oval(0x40c9ec,36,-17,6.37,2.61,.123);
    for(let j=0;j<6;j++)oval(0x62b84c,32+j*1.57,-17+Math.sin(j)*1.62,.6,.49,.156);
    sign('水生池',36,3.04,-17);
    building(-33.23,25.5,5.61,6.54,0xffe6b7,0xe97849,'里民活動中心');
    sign('蝴蝶生態園',-39,3.43,25.13,5.33);
    oval(0x54b54d,-16.5,4.49,6.64,2.33,.074);sign('花園',-18.33,2.26,4.61,3.42);
    a.finish();

    // Canopies, low flower beds and tiny butterflies.
    const g=batch(scene);
    function tree(x,z,s=1,pink=false,y=0){
      g('tube',0x98704e,x,y+1.4*s,z,.315*s,2.8*s,.315*s);
      g('leaf',pink?0xf392a8:0x299f62,x,y+3.24*s,z,1.86*s,1.91*s,1.69*s);
      g('leaf',pink?0xffb0bc:0x69c94c,x+.76*s,y+3.51*s,z+.36*s,1.39*s,1.38*s,1.41*s);
      g('leaf',pink?0xffc6ce:0x98d949,x-.35*s,y+4.49*s,z+.19*s,1.34*s,1.28*s,1.38*s);
      g('tube',0x6faa56,x,y+.066,z,1.69*s,.046,1.35*s);
    }
    for(let i=-9;i<=9;i++){
      tree(i*4.7,-35,1.03+Math.sin(i)*.19,i%4===0,1.2);
      if(Math.abs(i)>1)tree(i*4.6,32.5,.76,i%3===0);
      if(Math.abs(i)>3)continue;
      for(const side of [-1,1])tree(side*46,i*7.2,1.04+Math.cos(i)*.25,i%3===1);
    }
    for(let s of [-1,1]) {
      for(let x of [8,13.7,19.4,24])tree(s*x,-15,.69,x===13.7);
      for(let x of [9,15,22])tree(s*x,28.1,.86,x===15);
      for(let x of [8.2,20.8])tree(s*x,3.55,.72,true);
    }
    tree(36,25.5,2);
    sign('大榕樹',36,4.4,28);
    for(let i=0;i<15;i++){
      const t=i*Math.PI*2/15;
      g('tube',0x835f48,36+Math.cos(t)*1.7,2.42,25.5+Math.sin(t)*1.7,.097,4.84,.097,.187*Math.sin(t));
    }
    function flower(x,z,i){
      g('leaf',i%2?0x369954:0x65bb48,x,.23,z,.43,.29,.38);
      g('leaf',tones[i%5],x,.51,z,.246,.208,.246);
      g('leaf',0xffec75,x,.628,z+.093,.122,.112,.117);
    }
    for(let i=0;i<26;i++) {
      const t=i*Math.PI/13;
      flower(3.66*Math.cos(t),25.1+3.66*Math.sin(t),i);
      flower(-16.6+5.89*Math.cos(t),4.43+1.77*Math.sin(t),i);
      flower(-39+1.47*Math.cos(t),25.31+3.61*Math.sin(t),i);
      for(const s of [-1,1])flower(s*(5.7+.88*i),9.61,i);
    }
    for(let i=0;i<16;i++){
      const t=i*Math.PI/8, x=78*Math.cos(t),z=72*Math.sin(t);
      g('leaf',i%2?0x62bd99:0x70c2bc,x,-.5,z,27,15+7*Math.sin(i*5),26);
      for(let j=-1;j<=1;j++)g('leaf',0xffffff,x*.79+j*3.9,16+3*Math.cos(i*7),z*.79,5,j?2.57:4.17,3);
    }
    g.finish();
    for(const [i,[x,z]] of [[-1,7],[2.1,7.5],[-14.7,4],[36,14.6],[-38,25],[32,-12]].entries()){
      const f=group(scene,x,2,z), wings=[];
      for(const s of [-1,1]) {
        const wing=group(f), b=batch(wing);
        b('ball',0x333357,s*.167,0,0,.171,.212,.035,-s*.54);
        b('ball',i%2?0xff942e:0x36d6e5,s*.167,.02,.023,.125,.159,.025,-s*.54);
        b('ball',0xffdf51,s*.128,-.151,0,.107,.111,.035);
        b('ball',0xffffff,s*.207,.086,.05,.049,.047,.012);
        b.finish();wings.push(wing);
      }
      flyers.push({f,wings,x,z});
    }
    // Keep signs at a readable angular size and avoid labels over faces.
    const projection=new THREE.Vector3(), camPos=new THREE.Vector3();
    function animateLife(camera,player,t,title){
      const occupied=[], aspect=camera.aspect;
      function label(tag,world,limit){
        projection.copy(world).project(camera);
        camPos.copy(world).applyMatrix4(camera.matrixWorldInverse);
        const depth=-camPos.z;
        const h=Math.min(.116,limit/depth);
        const w=h*tag.scale.x/tag.scale.y/aspect;
        const {x,y}=projection;
        tag.visible=!title&&depth>5&&depth<32&&Math.abs(x)<1-w*.29&&Math.abs(y)<.925&&
          !(Math.abs(x)<w*.5+.082/aspect&&y<.192&&y>-.244)&&
          !occupied.some(r=>Math.abs(x-r.x)<(w+r.w)*.48&&Math.abs(y-r.y)<(h+r.h)*.51);
        if(!tag.visible)return;
        const ratio=tag.scale.x/tag.scale.y;
        tag.scale.set(h*depth*.4663*ratio,h*depth*.4663,1);
        occupied.push({x,y,w,h});
      }
      for(const {mesh,x,z,w,d} of structures) {
        const cx=camera.position.x-player.x,cz=camera.position.z-player.z;
        const u=THREE.MathUtils.clamp(((x-player.x)*cx+(z-player.z)*cz)/(cx*cx+cz*cz||1),0,1);
        const near=Math.abs(x-player.x-cx*u)<w/2+4.15&&Math.abs(z-player.z-cz*u)<d/2+3.5;
        mesh.scale.y=!title&&near&&u>.05?.105:1;
      }
      npcList.forEach(({char,cfg},i)=>{
        const dx=player.x-cfg.x,dz=player.z-cfg.z,dist=Math.hypot(dx,dz);
        char.root.rotation.y=dist<11?Math.atan2(dx,dz):.19*Math.sin(t+i);
        char.pose(t+i*.92,dist<6);
        char.tag.getWorldPosition(camPos);
        label(char.tag,camPos.clone(),1.82);
      });
      for(const tag of signs)label(tag,tag.position,2.29);
      flyers.forEach(({f,wings,x,z},i)=>{
        const u=t*1.14+i*3;
        f.position.set(x+Math.cos(u)*.48,2.06+.41*Math.sin(1.5*u),z+.42*Math.sin(u));
        f.rotation.z=.42*Math.cos(u);wings[0].rotation.y=Math.sin(u*11)*1.07;wings[1].rotation.y=-wings[0].rotation.y;
      });
    }

    // 9. CAMPUS NPCs (校長、教導主任、總務主任、老師、護理師 + 虛擬小夥伴)
    const npcMap = {};
    const npcList = FW.CAMPUS_NPCS.map((cfg,i) => {
      const char = createCharacter({
        isAdult: cfg.isAdult,
        shirtColor: cfg.shirtColor,
        accentColor: cfg.accentColor,
        label: cfg.label, style:[2,0,0,3,0,1,2,0][i], glasses:i===4||i===1,
        hairColor:[0x76412b,0x513339,0x293452,0x713635,0x68585a,0x782e43,0x9c5036,0x34283c][i]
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
      if (pickupSign) { pickupGroup.remove(pickupSign); pickupSign.material.map.dispose(); pickupSign.material.dispose(); }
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
        const old=clueGroup.children[0];
        old.traverse(part=>{
          if(part.isMesh)part.geometry.dispose();
          if(part.material){part.material.map?.dispose();part.material.dispose();}
        });
        clueGroup.remove(old);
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
          scene.remove(p.mesh); p.mesh.geometry.dispose(); p.mesh.material.dispose();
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
      animateLife,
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
