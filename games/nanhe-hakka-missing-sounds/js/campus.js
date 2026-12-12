// 南和校園 • 北向為 -Z，平面圖 V2 之相對位置。純模型與避障資料，不依賴遊戲流程。
'use strict';
const T=THREE, V=T.Vector3, PI=Math.PI, TAU=PI*2, {sin,cos,sqrt,hypot,abs,min,max,round}=Math;
const clamp=(v,l,h)=>min(h,max(l,v)), mix=(a,b,f)=>a+(b-a)*f;
function paint(w,h,fn){
  const c=document.createElement('canvas'); c.width=w;c.height=h;fn(c.getContext('2d'),w,h);return c;
}
function ink(c){let m=new T.CanvasTexture(c);m.anisotropy=4;return m}
function makeCampus(scene,renderer,light){
  let seed=1285;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296), r=(a,b)=>mix(a,b,rand()), one=a=>a[~~(rand()*a.length)];
  const root=new T.Group();scene.add(root);
  const cover=[],waves=[], clouds=[];
  const block=(x,z,w,d,top)=>cover.push({x,z,a:w/2,b:d/2,top});
  function altitude(x,z,margin=2.4){
    let floor= z < -22? 2.25:clamp((-20-z)*1.125,0,2.25);
    for(let i=0;i<cover.length;i++){
      const b=cover[i],d=max(abs(b.x-x)-b.a,abs(b.z-z)-b.b);
      if(d<margin)floor=max(floor,b.top*clamp(1-(d-.75)/margin,0,1));
    }
    return floor;
  }
  scene.background=new T.Color(0xfff4d4);
  scene.fog=new T.FogExp2(0xfff7da,.0039);
  const sky=new T.Mesh(new T.SphereGeometry(285,36,20),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 ray; void main(){ray=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec3 ray; void main(){vec3 v=normalize(ray);float f=smoothstep(-.045,.53,v.y);vec3 c=mix(vec3(.99,.974,.83),vec3(.24,.73,1.),pow(f,.48));c=mix(c,vec3(.14,.5,.95),smoothstep(.35,1.,v.y));c+=vec3(.65,.44,.18)*pow(max(0.,dot(v,normalize(vec3(-.57,.46,-.74)))),18.);gl_FragColor=vec4(c,1.);}'
  }));sky.renderOrder=-100;root.add(sky);
  const ambient=new T.HemisphereLight(0xfffaff,0xe3e0ff,.71);scene.add(ambient);
  const sun=new T.DirectionalLight(0xfff3df,.455);sun.position.set(-53,92,39);sun.castShadow=true;
  Object.assign(sun.shadow.camera,{left:-74,right:74,top:70,bottom:-70,near:5,far:205});
  sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.00037;sun.shadow.normalBias=.065;
  sun.shadow.mapSize.set(2048,2048);scene.add(sun);
  renderer.shadowMap.enabled=!light;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
  // Bake primitive transforms into indexed, vertex-coloured batches. One static shadow pass.
  const cube=new T.BoxGeometry(),ball=new T.IcosahedronGeometry(1,0),crown=new T.IcosahedronGeometry(1,1);
  const shapes={},o=new T.Object3D(),v=new V(),n=new V(),norm=new T.Matrix3(),col=new T.Color();
  let P=[],N=[],C=[],I=[],shade=true,shadows=true;
  function bake(){
    if(!P.length)return;
    const geo=new T.BufferGeometry();
    for(const [name,arr] of [['position',P],['normal',N],['color',C]])geo.setAttribute(name,new T.Float32BufferAttribute(arr,3));
    geo.setIndex(I);
    const m=new T.Mesh(geo,shade?new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}):new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
    if(shade&&!light)m.material.onBeforeCompile=shader=>{
      shader.vertexShader='varying vec3 tilePoint;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntilePoint=position;');
      shader.fragmentShader='varying vec3 tilePoint;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
        vec2 cell=tilePoint.xz*2.3;
        float grain=fract(sin(dot(floor(cell*6.),vec2(12.9898,78.233)))*43758.546);
        float height=tilePoint.y;
        float edge=min(fract(cell.x),fract(cell.y));
        if (height<.11 && height>=0. && abs(tilePoint.z-24.)<13. && abs(tilePoint.x)<39.) diffuseColor.rgb *= .97+.045*grain-.062*(1.-smoothstep(.0,.055,edge));
        else diffuseColor.rgb *= .975+.044*grain;
      `);
    };
    m.castShadow=shadows;m.receiveShadow=shade;root.add(m);P=[];N=[];C=[];I=[];
  }
  function part(g,x,y,z,w,h,d,c,ry=0,rx=0,rz=0,gradient=0){
    o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(rx,ry,rz,'YXZ');o.updateMatrix();norm.getNormalMatrix(o.matrix);col.set(c);
    const {position,normal}=g.attributes,ix=g.index,base=P.length/3;
    for(let j=0;j<position.count;j++){
      v.fromBufferAttribute(position,j);const f=gradient?v.y*gradient:0;
      v.applyMatrix4(o.matrix);n.fromBufferAttribute(normal,j).applyMatrix3(norm).normalize();
      P.push(v.x,v.y,v.z);N.push(n.x,n.y,n.z);
      C.push(max(0,col.r+f),max(0,col.g+f*.8),max(0,col.b+f*.23));
    }
    if(ix)for(let j=0;j<ix.count;j++)I.push(base+ix.getX(j));else for(let j=0;j<position.count;j++)I.push(base+j);
    if(P.length>(light?45000:115000))bake();
  }
  function box(x,y,z,w,h,d,c,ry,rx,rz){part(cube,x,y,z,w,h,d,c,ry,rx,rz)}
  function orb(x,y,z,w,h,d,c,smooth=false,rot=0,grad=0){part(smooth&&(!light||w>5)?crown:ball,x,y,z,w,h,d,c,rot,0,0,grad)}
  function pole(x,y,z,r,h,c,k=12,ratio=1,rx=0,rz=0){
    const id=k+'/'+ratio;part(shapes[id]??=new T.CylinderGeometry(ratio,1,1,k),x,y,z,r,h,r,c,0,rx,rz)
  }
  function ring(x,y,z,rad,size,c){part(shapes.ring??=new T.TorusGeometry(1,.02,5,64),x,y,z,rad,rad,size*50,c,0,PI/2)}
  function beam(a,b,size,c){
    const [x,y,z]=a,[j,k,l]=b,dx=j-x,dz=l-z;
    box((x+j)/2,(y+k)/2,(z+l)/2,size,hypot(dx,k-y,dz),size,c,Math.atan2(dx,dz),Math.atan2(hypot(dx,dz),k-y));
  }
  function decal(c,x,y,z,w,h,ry=0,rx=0){
    const a=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:ink(c),transparent:true,depthWrite:false,side:T.DoubleSide}));
    a.position.set(x,y,z);a.rotation.set(rx,ry,0,'YXZ');root.add(a);return a;
  }
  function sign(txt,x,y,z,w,h,bg='#145874',fg='#fff2b0',ry=0){
    const c=paint(768,Math.ceil(768*h/w),(g,W,H)=>{
      g.fillStyle=bg;g.fillRect(0,0,W,H);g.strokeStyle=fg;g.lineWidth=4;g.strokeRect(9,9,W-18,H-18);
      g.fillStyle=fg;g.font='900 '+min(H*.74,W/(txt.length+1))+'px "Noto Sans TC",sans-serif';g.textBaseline='middle';g.textAlign='center';g.fillText(txt,W/2,H*.49)
    });decal(c,x,y,z,w,h,ry)
  }
  // Sky banks and the overlapping green ridges behind the school.
  for(let layer=0;layer<2;layer++)for(let i=0;i<38;i++){
    let a=i*TAU/38,rad=layer?104:158;
    orb(sin(a)*rad,-6,cos(a)*rad,32,r(17,layer?29:49),25,one(layer?[0x6cb8a1,0x7dc497,0x82be88]:[0x7abed2,0x8bbccc]),true,a,.11)
  }
  bake();shade=false;shadows=false;
  for(let k=0;k<15;k++){
    const a=k*TAU/15;if(light&&k%2)continue;
    const c=paint(768,256,g=>{
      for(let i=0;i<58;i++){
        let x=r(94,665),scale=1-abs(x-375)/480,s=r(39,108)*scale, y=192-r(14,90)*scale;
        g.fillStyle=i<20?'#dff5ff':'#fffdf5';g.beginPath();g.ellipse(x,y,s*1.37,s*.65,0,0,TAU);g.fill()
      }
    });
    const cloud=decal(c,158*sin(a),r(32,73),158*cos(a),r(54,95),r(20,39),a+PI);
    cloud.material.fog=false;clouds.push([cloud,cloud.position.x]);
  }
  shade=true;
  // Warm paving, speckled lawn and dark contact wash around trees.
  const grass=0xa7d867,ivory=0xfff4da,tile=0xbd6252,wood=0x935039,teal=0x39757c;
  box(0,-.43,0,230,.8,195,grass);box(0,-.14,0,121,.28,80,0xf0d8b1);
  box(0,-.02,43.5,200,.1,8,0x84949c);
  for(let i=-9;i<=9;i++)box(i*8,.04,44,3,.03,.18,ivory);
  for(let i=-6;i<=6;i++)box(i*.87,.06,43,.53,.04,6.8,ivory);
  for(let j=0;j<25;j++)box(0,.012,10+j*1.2,13,.018,.052,0xe0b594);
  for(let j=-5;j<6;j++)box(j*1.2,.011,24,.055,.018,28,0xe0b594);
  const shadowTex=ink(paint(64,64,g=>{let f=g.createRadialGradient(32,32,0,32,32,32);f.addColorStop(0,'#24302596');f.addColorStop(.55,'#33593758');f.addColorStop(1,'#45654000');g.fillStyle=f;g.fillRect(0,0,64,64)}));
  const disks=[];
  function wash(x,z,w,d,y=.15){disks.push([x,y,z,w,d])}
  function ellipse(x,y,z,w,h,d,c){part(shapes.flat??=new T.CylinderGeometry(1,1,1,56),x,y,z,w,h,d,c)}
  for(let side of [-1,1]){
    ellipse(side*23,.045,24,16,.08,10,0xfaf1cf);ellipse(side*23,.09,24,15,.075,9,grass);
    for(let i=0;i<(light?145:460);i++){
      let a=rand()*TAU,l=sqrt(rand());box(side*23+14*l*cos(a),.131,24+8*l*sin(a),r(.07,.48),.005,.105,one([0x91ca54,0xc7e870,0xffefa0]),rand()*3)
    }
  }
  bake();shadows=true;
  function bush(x,y,z,s,c=one([0x65b34e,0x8ac948,0x499852,0x77bd49])){
    orb(x,y+s*.46,z,s,s*.8,s*.97,c,false,rand()*6,.22)
  }
  function tree(x,z,s=1,y=0,pink=false){
    const b=y+3.9*s;
    pole(x,y+s*2,z,s*.33,s*4,0x805338,8,.52);
    for(let j of [-1,1])pole(x+j*.48*s,b-1.1*s,z,s*.15,2.4*s,0x754630,6,.55,0,-j*.53);
    const c=pink?[0xff9291,0xffafa7,0xffccc0]:[0x43975a,0x68b64a,0x8bc849,0x9ec941];
    orb(x,b,z,2*s,1.75*s,2*s,c[0],true,rand(),.18);
    for(let j=0;j<(light?5:10);j++){
      let a=j*2.4,l=j>6?.84:1.65;
      orb(x+cos(a)*l*s,b+s*(j>6?1.3:r(-.42,.68)),z+sin(a)*l*s,s*r(.95,1.6),s*r(1,1.55),s*1.36,one(c),j%3===0,a,.18);
    }
    wash(x,z,s*6,s*5,y+.16);if(abs(x)<61&&abs(z)<40)block(x,z,1.12*s,1.12*s,y+6.35*s);
  }
  function palm(x,z,h){
    pole(x,h*.5,z,.25,h,0x906448,10,.67);pole(x,h-.7,z,.3,1.75,0x58834c);
    for(let j=0;j<12;j++){
      let a=j*2.4,t=j%3;
      for(let k=0;k<4;k++){
        let l=(k+.6)*.85;part(ball,x+sin(a)*l,h+sin(l*.84)*1.24-l*.28+t*.46,z+cos(a)*l,.52-k*.055,.17,.85,one([0x398447,0x7db536,0x52a64e]),a,.48-.94*cos(l*.84));
      }
    }
    block(x,z,.72,.72,h+1.3)
  }
  function flowers(x,y,z,count,radius=1){
    for(let i=0;i<count;i+=light?3:1){
      const a=rand()*TAU,b=sqrt(rand())*radius,xx=x+cos(a)*b,zz=z+sin(a)*b,h=r(.28,.75),s=r(.12,.255);
      const c=one([0xff6582,0xffb326,0xff5670,0xfff8e6,0xffcc26,0xc88aff]);
      part(ball,xx,y+h*.42,zz,.13,h*.75,.17,0x58a13f,a,0,.38);
      for(let k=0;k<5;k++)orb(xx+s*cos(k*1.256),y+h+.045,zz+s*sin(k*1.256),s,s*.68,s,c);
      orb(xx,y+h+.098,zz,s*.76,s*.69,s*.76,0xffda3a);
    }
  }
  for(let i=0;i<45;i+=light?3:1)tree(-85+3.85*i,r(-55,-46),r(1.1,2.4),0,i%13===0);
  for(let side of [-1,1])for(let i=0;i<24;i+=light?3:1)tree(side*r(64,72),i*4-43,r(1.1,2.2));
  for(let side of [-1,1]){
    bake();for(let i=0;i<9;i++)tree(side*(10+i*4.9),36,r(.76,1.15),0,i===2);
    for(let i=0;i<4;i++)tree(side*(14+i*6),17,r(.72,1.05),0,i===1);
    for(let i=0;i<3;i++)palm(side*(14.3+i*8.1),13.3,12.8+i%2*2);
    tree(side*29,26,1.5);tree(side*17,26,1.12,0,true);
    for(let i=0;i<25;i++)bush(side*(8+rand()*29),.14,r(28,30),r(.42,1.1));
    for(let i=0;i<7;i++)flowers(side*r(9,30),.14,r(19,32),10,1.74);
    for(let i=0;i<17;i++)bush(side*(6+i*3),0,37,.91);
    box(side*32,.59,38,54,1.18,.48,0xf1daac);box(side*32,1.23,38,54,.17,.66,tile);
    for(let i=0;i<10;i++)box(side*(5.6+i*5.9),1.2,38,.58,2.4,.65,ivory);
    for(let i=0;i<35;i++)pole(side*(6+i*1.5),1.73,38,.055,1,teal,6);
    box(side*32,2.17,38,54,.12,.12,teal);
    let x=side*4.85;
    box(x,1.98,37,1.6,4,1.65,0xbd6550);box(x,4.09,37,2,.22,2,ivory);box(x,4.32,37,2.19,.23,2.19,teal);box(x,4.7,37,.7,.6,.7,0xffcf56);pole(x,5.21,37,.66,.46,teal,4,.05);
    block(x,37,1.95,2,5.2);sign(side>0?'南和':'國小',x,2.17,37.84,1.26,.78);
    for(let i=0;i<11;i++)pole(side*(4+.1*i),1.35,37-i*.43,.075,2.7,0x294e56,6);
    for(let i=0;i<2;i++)box(side*4.55,.3+i*2.1,34.88,.16,.14,4.65,teal,-side*.23);
    for(let i=0;i<10;i++){let a=i*.29;flowers(side*(7.68+cos(a)*.78),.15,19+i*1.33,6,1.12)}
  }
  // Roundabout • two nested flower beds.
  pole(0,.22,22,5.6,.4,0xb7826e,64);pole(0,.47,22,5.69,.18,ivory,64);pole(0,.62,22,5.33,.16,0x71af3d,64);
  pole(0,.95,22,2.67,.68,0xf9dcac,48);pole(0,1.32,22,2.8,.11,ivory,48);
  for(let i=0;i<44;i++){
    let a=i*TAU/44; bush(4.5*cos(a),.66,22+4.5*sin(a),.62);flowers(4.42*cos(a),1.14,22+4.42*sin(a),4,.66);
    bush(2.02*cos(a),1.39,22+2.02*sin(a),.63);
  }
  flowers(0,1.88,22,32,1.88);block(0,22,9,9,1.7);


  // Two-storey school with exposed terracotta frame, pastel bays, covered walkway and courtyard stairs.
  const bayColors=[0xff9f92,0xffbb64,0xffdf60,0x91cf83,0x68c6da,0x92a7e5,0xd798d0];
  function windowPane(x,y,z,w,h,s){
    box(x,y,z,w,h,.15,0x30506a);box(x,y,z+s*.087,w-.18,h-.19,.04,0x6599ad);
    box(x,y-h*.28,z+s*.119,w-.19,h*.23,.03,0x9ed9e4);
    for(let j=-1;j<=1;j++)box(x+w*j*.32,y,z+s*.15,.075,h,.05,ivory);
    box(x,y+h*.16,z+s*.15,w,.083,.09,ivory);box(x,y-h*.5,z+s*.2,w+.18,.13,.49,ivory);
  }
  for(let side of [-1,1]){
    bake();let mid=side*20.52;
    block(mid,6,35.5,10,9.12);
    // Classrooms open to the gallery. The back wall and upper floor remain solid.
    box(mid,6.04,6,35.1,4,6.35,ivory);
    box(side*25.5,2,6,25,4,6.35,ivory);
    box(side*12.96,2,6,.16,4,6.35,ivory);
    box(side*8.2,1.9,3.04,8.8,3.62,.24,0xffe8bc);
    box(side*8.2,2.32,3.23,6.8,2.51,.17,wood);
    box(side*8.2,2.32,3.34,6.5,2.28,.11,0x16594b);
    sign(side<0?'一甲・二甲':'三甲・四甲',side*8.2,2.47,3.41,5.1,1.1,'#16594b','#fff4d2');
    sign(side<0?'早自習':'文具角',side*8.2,3.72,11.62,3.4,.74);
    for(let i=0;i<3;i++){
      let dx=side*(5.25+3*i);
      box(dx,1.03,6,1.67,.2,1.16,0xe59e59);
      for(let a of [-1,1])for(let b of [-1,1])box(dx+a*.67,.66,6+b*.43,.11,.71,.11,wood);
      box(dx,.56,5.12,1,.48,.61,tile);box(dx,.9,4.88,1,.94,.16,tile);
    }
    for(let j=0;j<7;j++){
      let x=side*(5.5+5*j),c=bayColors[side<0?6-j:j];
      for(let s of [-1,1]){
        const z=6+s*4.95;
        if(j>1||s<0)box(x,2.04,6+s*3.29,5,3.82,.25,c);
        for(let f of [0,1]){
          if(!f&&s>0&&j<2)continue;
          windowPane(x-.72,2.1+f*3.92,6+s*3.47,2.75,2.27,s);
          box(x+1.55,1.67+f*3.93,6+s*3.51,1.28,3.27,.15,teal);
          box(x+1.55,2.32+f*3.93,6+s*3.61,1,.98,.06,0x9dd7de);
          box(x+1.96,1.56+f*3.93,6+s*3.68,.13,.13,.13,0xffbf39);
        }
        for(let i of [-1,1]){
          if(j<2&&s>0&&x*side+i*side*2.35<12)continue;
          box(x+i*2.35,4.14,z,.34,8.2,.43,tile);
          box(x+i*2.35,.52,z,.48,1,.61,0x8c493c);
        }
        box(x,4.65,z,4.46,1,.3,0xffebc6);box(x,5.23,z,4.62,.17,.51,tile);
        box(x,7.85,z,4.64,.4,.36,tile);
        if(!light)for(let k=0;k<9;k++)box(x-2+k*.5,5.43,z,.042,.42,.046,teal);
        box(x,5.68,z,4.6,.075,.09,teal);
        for(let k=0;k<4;k++)box(x-1.7+k*1.1,6.79,z,.13,2.18,.17,ivory);
        if(j%2===1&&!light){
          box(x,4.8,z+s*.37,2.8,.47,.52,0xbf6441);
          for(let k=0;k<7;k++)bush(x-1.26+k*.42,4.96,z+s*.48,.36);
          flowers(x,5.08,z+s*.5,5,.7);
        }
      }
    }
    for(let f of [0,1,2]){
      box(mid,.15+f*4,6,35.5,.29,10.8,ivory);box(mid,.02+f*4,6,35.58,.16,11,tile)
    }
    if(!light)for(let j=0;j<36;j++)box(mid-17.5+j,8.32,6,.94,.12,10.6,0xf6c39a);
    for(let s of [-1,1])box(mid,8.67,6+s*5.27,35.55,.67,.3,0xffeed1);
    for(let s of [-1,1])box(mid,9.05,6+s*5.27,35.69,.14,.5,tile);
    // Gallery bunting
    for(let j=0;j<35;j++){
      let x=side*(3.5+j);pole(x,3.53-.3*sin(j/34*PI),11.56,.32,.48,bayColors[j%7],4,0,PI)
    }
    box(side*3.3,4.6,6,1,9.2,10.7,tile);box(side*3.28,4.6,11.39,.72,8.4,.06,ivory);
    box(side*3.34,9.27,6,1.44,.28,11.39,ivory);
    for(let i=0;i<22;i++){
      box(side*(4+i*.46),4-i*.18,-.48,.51,.26,2.1,0xffecd3);
    }
    for(let z of [-1.56,.57]){
      beam([side*3.7,4.94,z],[side*14,1.02,z],.17,tile);
      beam([side*3.7,4.33,z],[side*14,.41,z],.64,ivory)
    }
    block(side*8.6,-.4,10.5,2.6,4.7)
  }
  box(0,6.64,6,6.1,4.67,10.6,0xffefcd);box(0,9.2,6,7.8,.32,11.8,tile);
  box(0,9.5,6,8.14,.25,12.2,ivory);box(0,4.44,6,6.4,.27,11.7,tile);
  sign('南 和 國 小',0,6.15,11.37,5.7,1.4,'#fff3cf','#9e442e');
  windowPane(0,6.57,.6,4.9,3,-1);
  // Mosaic butterfly, original wall illustration.
  const motif=paint(512,300,(g,w,h)=>{
    g.translate(w/2,h*.54);for(let side of [-1,1]){
      g.save();g.scale(side,1);g.lineWidth=12;g.strokeStyle='#144565';
      for(let i=0;i<2;i++){
        g.fillStyle=i?'#ffb23e':'#29c1cb';g.beginPath();g.ellipse(i?76:100,i?54:-36,i?80:128,i?55:62,i?.48:-.56,0,TAU);g.fill();g.stroke();
        g.fillStyle='white';g.beginPath();g.arc(i?108:165,i?70:-74,i?14:18,0,TAU);g.fill()
      }
      g.beginPath();g.moveTo(0,-18);g.quadraticCurveTo(13,-88,56,-89);g.stroke();g.restore()
    }g.fillStyle='#144565';g.beginPath();g.ellipse(0,15,18,78,0,0,TAU);g.fill()
  });
  decal(motif,0,8,11.39,3.6,2.02);
  block(0,6,6.25,11.8,9.66);
  sign('圖書室',-10.55,6.34,11.42,3.1,1.02);
  sign('健康中心',-34,3.3,11.69,5,.95,'#147d68');
  sign('活動中心',19,6.34,11.42,5.7,1.14);
  sign('活動中心',18,6.34,.55,6,1.32,'#145874','#fff2b0',PI);
  sign('圖書室',-9,6.34,.55,5,1.32,'#145874','#fff2b0',PI);
  // Vermilion lanterns with a plum-blossom textile motif and swinging strands.
  const textile=paint(512,512,(g,w,h)=>{
    g.translate(w/2,h/2);
    for(let i=0;i<5;i++){g.rotate(TAU/5);g.fillStyle='#fff3cf';g.beginPath();g.ellipse(0,-121,83,112,0,0,TAU);g.fill();
      g.fillStyle='#ffb199';g.beginPath();g.ellipse(0,-80,48,63,0,0,TAU);g.fill()}
    g.fillStyle='#f3b321';g.beginPath();g.arc(0,0,58,0,TAU);g.fill()
  });
  for(let side of [-1,1])for(let [x,z,y,s] of [[3.55,37.3,3.54,1.15],[1.97,11.64,3.24,.89],[12.6,11.77,3.1,.78],[27.8,11.7,3.1,.78]]){
    x*=side;beam([x,4.05,z],[x+side*1.4,4.05,z],.11,wood);
    pole(x,y,z,.52*s,1.12*s,0xb82730,16);
    for(let i=0;i<14;i++)orb(x+sin(i*TAU/14)*.42*s,y,z+cos(i*TAU/14)*.42*s,.21*s,.58*s,.21*s,0xf03d36,true);
    for(let d of [-1,1])pole(x,y+d*.56*s,z,.39*s,.14,0xffbf38);
    pole(x,y-.84*s,z,.08,.48,0xf44923);decal(textile,x,y,z+.648*s,.67*s,.67*s);
  }
  for(let j=0;j<12;j++)box(-12+j*.26,5.44,11.43,.22,.72+.13*sin(j),.22,bayColors[j%7]);
  // West administration building and oval garden
  function hall(x,z,w,d,h,txt,c){bake();
    box(x,h/2,z,w,h,d,ivory);box(x,h+.2,z,w+.7,.43,d+.85,c);box(x,h-.23,z,w+.9,.21,d+1,ivory);
    block(x,z,w+.5,d+.6,h+.5);
    for(let i=-1;i<=1;i++)windowPane(x+i*w*.3,1.95,z+d/2,w*.22,2.18,1);
    for(let s of [-1,1])for(let i=0;i<d/2.64-1;i++){
      for(let f=0;f<(h>7?2:1);f++){
        box(x+s*(w/2+.04),2+f*3.75,z-d/2+1.9+i*2.65,.13,1.97,2.1,0x63a1b4);
        box(x+s*(w/2+.14),1+f*3.75,z-d/2+1.9+i*2.65,.35,.12,2.2,c)
      }
    }
    sign(txt,x,h-1.02,z+d/2+.19,min(w*.89,6.7),1.15)
  }
  hall(-33,-10.2,9.6,21,8.45,'行政大樓',tile);
  ellipse(-22,0,-4,6.3,.66,3.43,tile);ellipse(-22,.37,-4,6.4,.18,3.6,ivory);ellipse(-22,.53,-4,6,.16,3.14,grass);
  for(let i=0;i<29;i++){let a=i*TAU/29;bush(-22+4.7*cos(a),.59,-4+2.1*sin(a),.68);flowers(-22+4.7*cos(a),1,-4+2.1*sin(a),4,.62)}
  for(let i=0;i<4;i++)tree(16+i*6,-4.8,.86);
  hall(-43,26,8,12,4.87,'里民活動中心',0xda7a46);
  box(-48,.042,-5,15,.063,32,0x8e9b9f);
  for(let i=0;i<9;i++){
    let z=9-i*3.32;box(-48,.09,z,14,.023,.12,ivory);
    if(i%3){box(-52,.64,z+1.5,4,1.12,1.8,i%2?teal:ivory);box(-52,1.43,z+1.5,2.37,.75,1.68,0x486974)}
  }
  box(-50,1.11,-28,6,.41,16,0xe0c7a9,0,.144);
  for(let side of [-1,1])box(-50+side*3,1.83,-28,.27,1.26,16,ivory,0,.144);
  // Blue court, covered stage, track and stepped terrace.
  box(0,.052,-14.68,54,.09,13.9,0xce6351);box(0,.106,-14.68,51,.06,12.42,0x4cb4dc);
  box(0,.153,-14.68,.11,.02,12.37,ivory);ring(0,.163,-14.68,2.99,.074,ivory);
  for(let side of [-1,1]){
    box(0,.15,-14.68+side*6.1,51,.024,.109,ivory);box(side*25.45,.16,-14.68,.106,.023,12.23,ivory);
    box(side*22,.16,-14.68,6.6,.024,4.7,0xe07a5c);ring(side*18.7,.18,-14.68,2.36,.064,ivory);
    pole(side*26.32,1.93,-14.68,.14,3.7,teal);box(side*25.42,3.67,-14.68,2.03,.13,.15,teal);
    box(side*24.41,3.72,-14.68,.13,1.63,2.34,ivory);ring(side*23.91,3.27,-14.68,.47,.059,0xe85129);
    for(let i=0;i<8;i++)pole(side*23.91+cos(i*.785)*.43,2.97,-14.68+sin(i*.785)*.43,.022,.59,ivory,5);
    block(side*25,-14.68,2,2,4.5)
  }
  box(0,1.04,-32,96,2.22,17.55,0xc4ab90);box(0,2.16,-32,96,.16,17.5,0x94cb63);
  for(let j=0;j<8;j++)box(0,.2+j*.27,-21.1-j*.38,33,.27,.4,ivory);
  for(let j=0;j<8;j++)tree((j<4?-1:1)*(19+4.7*(j%4)),-23.77,.68,2.21);
  for(let j=0;j<7;j++){
    let rad=7.42-j*1.01,c=[0xbc5643,0x5f9edc,0xe5795c,0x9bd264][Math.floor((j+1)/2)];
    if(j%2)c=ivory;
    let rad2=rad+(j%2||!j?0:.89),y=2.266+j*.024;
    box(0,y,-31.52,48,.045,2*rad2,c);for(let s of [-1,1])pole(s*24,y,-31.52,rad2,.045,c,56)
  }
  for(let s of [-1,1])box(s*5.57,2.6,-24.6,.48,4.91,.6,tile);
  box(0,2.04,-25,11.3,3.83,.4,0x7ec8cd);box(0,5.02,-24.54,12,.42,2.15,ivory);
  decal(motif,0,3.55,-24.76,4.6,2.55);block(0,-24.6,12,2.1,5.23);
  // Pavilion, farm, kitchen, play equipment beneath a rainbow canopy.
  hall(54,-14.8,9.3,11,5.5,'校園廚房',0xe6a24f);
  hall(53,9,10,7.5,5.9,'蝴蝶館',0x428990);
  decal(motif,53,7.48,12.9,6.3,3.65);
  for(let j=0;j<4;j++){
    let x=48+j*2.68;box(x,.21,-2,2.13,.44,9,wood);
    for(let k=0;k<9;k++){bush(x,.45,-6+k,.61,j%2?0x7bbc51:0x469052);orb(x+.34,1.01,-6+k,.18,.23,.18,j%2?0xed733a:0xad6799)}
  }
  for(let side of [-1,1]){
    box(51,1,-2+side*5,12,.14,.16,wood);
    for(let j=0;j<8;j++)box(45.7+j*1.53,.76,-2+side*5,.14,1.5,.13,wood)
  }
  sign('和童農場',50,2.2,3.22,5,1.18,'#2f6e48');
  for(let i of [48,52])pole(i,1.14,3.18,.085,2.28,wood);
  ellipse(37,.051,-14,7.94,.08,6.64,0x6fcbcb);
  for(let side of [-1,1]){
    for(let l of [-1,1])pole(37+side*6,2.51,-14+l*3.94,.12,5.1,teal);
    pole(36+side*2,1.45,-14,.15,2.9,0xfed142);
  }
  for(let i=0;i<14;i++)box(37,5.08+sin((i+.5)*PI/14),-18+i*.616,12.6,.14,.71,bayColors[i%7],0,-.32*cos(i*PI/14));
  pole(36,3.71,-14,2.29,1.88,0xee6341,5,.06);box(36,2.22,-14,3.03,.29,2.58,0xffaa29);
  box(32.84,1.16,-14,4.66,.31,1.73,0x2986d7,0,0,.51);block(37,-14,12.6,8.5,6.33);
  // Southeast banyan and southwest butterfly garden
  tree(46,26,2.18);for(let j=0;j<18;j++){
    let a=j*TAU/18;beam([46+cos(a)*1.9,0,26+sin(a)*1.9],[46,5.7,26],.41,wood);
    pole(46+cos(a)*3.3,3.88,26+sin(a)*3.3,.055,7.6,0x90503d)
  }
  box(-53,.09,25,9,.18,18,0x7ebe4d);
  bake();for(let i=0;i<38;i++)flowers(r(-56,-50),.19,r(17,33),7,1.35);
  tree(-56,18,1.21);tree(-54,32,.96,0,true);
  sign('蝴蝶生態園',-52,1.97,22,5.17,1.16);
  for(let side of [-1,1])pole(-52+side*2.25,1.13,21.9,.11,2.26,wood);
  // School aquatic garden • masonry tubs, lotus pads, animated reflected highlights.
  box(49,1.08,-31,18,2.32,16,0xe2d7b8);
  for(let i=0;i<4;i++){
    let x=45+i%2*7.7,z=-34+Math.floor(i/2)*6.41;
    box(x,2.64,z,6.98,.9,5.61,0x848e8b);box(x,3.11,z,6.45,.08,5.06,0x36b4bf);
    for(let j=0;j<10;j++){
      let xx=x+r(-2.3,2.3),zz=z+r(-1.94,1.94);
      pole(xx,3.21,zz,r(.38,.71),.08,one([0x94d049,0x51a753]),12);
      if(j%3===0)for(let k=0;k<7;k++)part(ball,xx+.2*sin(k),3.42,zz+.2*cos(k),.14,.29,.19,0xffa8c3,k,.8)
    }
    const ripple=decal(paint(256,256,g=>{g.strokeStyle='#e0ffffc2';g.lineWidth=2.7;for(let j=0;j<45;j++){g.beginPath();g.ellipse(r(20,236),r(22,234),r(3,19),r(2,6),0,0,4);g.stroke()}}),x,3.176,z,5.81,4.72,0,-PI/2);
    waves.push([ripple,x])
  }
  tree(56,-24,1,2.2);tree(40,-36,.86,2.2);
  bake();
  const ao=new T.InstancedMesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false}),disks.length);
  disks.forEach(([x,y,z,w,d],i)=>{o.position.set(x,y,z);o.rotation.set(-PI/2,0,0);o.scale.set(w,d,1);o.updateMatrix();ao.setMatrixAt(i,o.matrix)});root.add(ao);
  function animate(t,cam){
    sky.position.copy(cam.position);
    for(let [a,x] of clouds)a.position.x=x+sin(t*.027)*8;
    for(let [a,x] of waves){a.position.x=x+sin(t*1.95)*.23;a.material.opacity=.58+.36*sin(t*2.4+x)}
  }
  return {root,altitude,animate,cover};
}
