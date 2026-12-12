// Original low-poly dioramas. One WebGL renderer. Static meshes are batched per scene.
function makeCampus(canvas){
 const T=window.THREE,fallback=document.getElementById('fallback')
 let renderer
 try{renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});renderer.outputEncoding=T.sRGBEncoding}catch{}
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 const compact=()=>innerWidth<900||matchMedia('(pointer:coarse)').matches
 let timer=null,paused=false,last=0,clock=0,poseName='',view='',turn=0,actor,stage,cam,light,story,base,cast=[],friends=[],teacher,walk,playing=false,react=0,reactAt=0
 let width=0,height=0,sceneLife=0
 const PI=Math.PI,sin=Math.sin,cos=Math.cos
 const ink=0x362238,skin=0xffc59a,chocolate=0x502d2a,white=0xfffcf0,orange=0xff642b,gold=0xffbf15,navy=0x17446a,blue=0x159bee,wood=0xde8a4e,mint=0x14b796,grass=0x8fcf54
 let shapes={},mats={},owned=[],textures=[]
 function group(p,x=0,y=0,z=0){
  const g=new T.Group();p.add(g);g.position.set(x,y,z);return g
 }
 function shape(k){
  if(shapes[k])return shapes[k]
  return shapes[k]=k==='b'?new T.BoxGeometry():k==='s'?new T.SphereGeometry(1,24,16):k==='m'?new T.SphereGeometry(1,12,9):k==='c'?new T.CylinderGeometry(1,1,1,16):k==='p'?new T.ConeGeometry(1,1,12):new T.DodecahedronGeometry(1)
 }
 function mat(c){
  if(typeof c==='object')return c
  return mats[c]||=new T.MeshStandardMaterial({color:new T.Color(c).convertSRGBToLinear(),roughness:.86})
 }
 function mesh(p,k,c,x,y,z,w,h,d){
  const m=new T.Mesh(shape(k),mat(c));p.add(m);m.position.set(x,y,z);m.scale.set(w,h,d);m.castShadow=true;m.receiveShadow=true;return m
 }
 const box=(p,c,x,y,z,w,h,d)=>mesh(p,'b',c,x,y,z,w,h,d)
 const ball=(p,c,x,y,z,w,h=w,d=w)=>mesh(p,'s',c,x,y,z,w,h,d)
 const bead=(p,c,x,y,z,w,h=w,d=w)=>mesh(p,'m',c,x,y,z,w,h,d)
 const leaf=(p,c,x,y,z,w,h=w,d=w)=>mesh(p,'l',c,x,y,z,w,h,d)
 const cyl=(p,c,x,y,z,r,h)=>mesh(p,'c',c,x,y,z,r,h,r)
 function rod(p,c,a,b,r){
  const d=new T.Vector3(...b).sub(new T.Vector3(...a))
  let m=cyl(p,c,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,d.length())
  m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return m
 }
 function batch(p){
  p.updateWorldMatrix(true,true)
  const inv=p.matrixWorld.clone().invert(),matrix=new T.Matrix4(),nmat=new T.Matrix3(),v=new T.Vector3()
  let pos=[],norm=[],rgb=[],idx=[],used=[]
  p.traverse(o=>{
   if(!o.isMesh||o.material.map||o.material.transparent||o.material.vertexColors)return
   const g=o.geometry,{position,normal}=g.attributes,offset=pos.length/3
   matrix.multiplyMatrices(inv,o.matrixWorld);nmat.getNormalMatrix(matrix)
   const {r,g:green,b}=o.material.color
   for(let j=0;j<position.count;j++){
    v.fromBufferAttribute(position,j).applyMatrix4(matrix);pos.push(v.x,v.y,v.z)
    v.fromBufferAttribute(normal,j).applyNormalMatrix(nmat);norm.push(v.x,v.y,v.z)
    rgb.push(r,green,b);if(!g.index)idx.push(j+offset)
   }
   if(g.index)for(let id of g.index.array)idx.push(id+offset)
   used.push(o)
  })
  if(!pos.length)return
  for(const m of used)m.parent.remove(m)
  const g=new T.BufferGeometry()
  for(const [key,data] of [['position',pos],['normal',norm],['color',rgb]])g.setAttribute(key,new T.Float32BufferAttribute(data,3))
  g.setIndex(idx);owned.push(g)
  let m=new T.Mesh(g,mats.batch||=new T.MeshStandardMaterial({vertexColors:true,roughness:.89}))
  m.castShadow=true;m.receiveShadow=true;p.add(m);return m
 }
 function sign(p,str,x,y,z,w,h,bg='#fff9df',fg='#153d51',angle=0){
  const c=document.createElement('canvas');c.width=512;c.height=Math.max(60,Math.round(c.width*h/w))
  const ctx=c.getContext('2d');ctx.fillStyle=bg;ctx.fillRect(0,0,c.width,c.height)
  ctx.font='bold '+Math.min(c.height*.74,470/str.length)+'px Microsoft JhengHei, sans-serif'
  ctx.fillStyle=fg;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(str,256,c.height*.52)
  const map=new T.CanvasTexture(c);map.encoding=T.sRGBEncoding;textures.push(map)
  const g=new T.PlaneGeometry(w,h);owned.push(g)
  const m=new T.Mesh(g,new T.MeshBasicMaterial({map}));textures.push(m.material)
  p.add(m);m.position.set(x,y,z);m.rotation.y=angle;return m
 }
 function shade(p,x,z,w,d,y=.012,opacity=.17){
  const key='shadow'+opacity
  if(!mats[key]){
   const c=document.createElement('canvas');c.width=c.height=64;const ctx=c.getContext('2d')
   let g=ctx.createRadialGradient(32,32,1,32,32,32)
   g.addColorStop(0,'#0f253b');g.addColorStop(.52,'#0f253baa');g.addColorStop(1,'#0f253b00')
   ctx.fillStyle=g;ctx.fillRect(0,0,64,64)
   const map=new T.CanvasTexture(c);textures.push(map)
   mats[key]=new T.MeshBasicMaterial({transparent:true,opacity,map,depthWrite:false})
  }
  const g=new T.PlaneGeometry(w,d);owned.push(g)
  const m=new T.Mesh(g,mats[key]);p.add(m);m.rotation.x=-PI/2;m.position.set(x,y,z);return m
 }
 function child(p,adult=false,style=0){
  const root=group(p),body=group(root),head=group(root),face=group(head),eyes=group(head,0,-.045,0),legs=[],arms=[]
  let jacket=adult?0xf5714b:[blue,0xe75672,0x735ada,0x27afa1,0xfc9332][style%5]
  const hair=adult?0x402839:chocolate
  ball(face,hair,0,.055,-.06,.675,.651,.60)
  ball(face,skin,0,-.062,.043,.641,.575,.583)
  for(let side of [-1,1]){
   ball(face,skin,side*.62,-.124,.05,.115,.14,.105)
   ball(face,0xff9e7e,side*.661,-.125,.102,.05,.068,.063)
   ball(face,hair,side*.567,.095,.195,.081,.218,.14).rotation.z=side*-.2
   ball(face,0xff8c7d,side*.397,-.196,.482,.106,.055,.022).rotation.y=side*.61
   ball(eyes,ink,side*.251,0,.577,.061,.094,.045)
   bead(eyes,white,side*.251-.012,.033,.619,.019)
   ball(face,hair,side*.248,.108,.535,.067,.014,.024).rotation.z=-side*.22
   if(adult)ball(face,hair,side*.55,-.075,-.24,.2,.45,.29)
  }
  for(let j=-2;j<=2;j++)ball(face,hair,j*.21,.312+.03*cos(j*3),.49-j*j*.038,.144,.192+.021*sin(j),.122).rotation.z=.35
  ball(face,0xffae80,0,-.13,.618,.044,.032,.034)
  const smile=group(head,0,-.24,.592)
  ball(smile,0x7b3433,0,0,0,.094,.069,.024)
  ball(smile,0xff7871,0,-.032,.021,.066,.029,.009)
  if(!adult){
   ball(face,gold,0,.375,-.015,.733,.44,.676)
   ball(face,0xe88c10,0,.815,-.02,.079,.042,.075)
   ball(face,0xf09b0c,0,.311,.39,.742,.077,.513)
   ball(face,0xffce27,0,.342,.399,.742,.077,.522)
   ball(face,0xfffaf0,0,.562,.618,.137,.135,.037).rotation.x=-.28
   for(let s of [-1,1])ball(face,0x039c76,s*.038,.568,.655,.035,.068,.018).rotation.z=-s*.66
  }else ball(face,hair,.33,.53,-.21,.31)
  batch(face);batch(eyes);batch(smile)
  ball(body,jacket,0,.03,0,.383,.428,.277)
  ball(body,navy,0,-.235,0,.363,.178,.247)
  ball(body,white,0,.294,0,.318,.099,.28)
  ball(body,skin,0,.377,0,.21,.16,.19)
  for(let s of [-1,1]){
   if(!adult)ball(body,orange,s*.252,.107,.134,.057,.265,.089).rotation.z=s*-.09
   ball(body,white,s*.098,.228,.239,.112,.053,.041).rotation.z=s*.54
  }
  ball(body,gold,0,.154,.275,.054,.059,.033)
  if(!adult){
   ball(body,orange,0,.053,-.267,.391,.412,.188)
   box(body,0xf04f23,0,-.015,-.41,.52,.34,.066)
   ball(body,0xffb430,0,.067,-.43,.273,.061,.022)
  }
  batch(body)
  for(const s of [-1,1]){
   const leg=group(root,s*.177,.655,0)
   cyl(leg,navy,0,-.101,0,.137,.22)
   ball(leg,skin,0,-.297,0,.113,.185,.115)
   cyl(leg,white,0,-.41,0,.119,.15)
   ball(leg,adult?navy:orange,0,-.523,.042,.154,.125,.208)
   ball(leg,white,0,-.589,.042,.158,.066,.213)
   batch(leg);legs.push(leg)
   const arm=group(root)
   ball(arm,jacket,0,-.069,0,.151,.181,.153)
   ball(arm,skin,0,-.302,0,.106,.226,.11)
   ball(arm,skin,0,-.52,0,.133,.147,.13)
   batch(arm);arms.push(arm)
  }
  const shadow=shade(root,0,0,1.9,1.26,.042,.42)
  const safeArms=adult||style?[]:[-1,1].map(s=>{
   const node=group(root)
   const upper=cyl(node,jacket,0,0,0,.137,1),lower=cyl(node,skin,0,0,0,.111,1)
   const elbow=ball(node,skin,0,0,0,.125),hand=ball(node,skin,0,0,0,.151,.168,.146)
   return {node,upper,lower,elbow,hand}
  })
  const c={root,head,eyes,smile,body,arms,legs,shadow,adult,safeArms}
  cast.push(c);return c
 }
 function segment(obj,start,end){
  const vec=end.clone().sub(start)
  obj.position.lerpVectors(start,end,.5);obj.scale.y=vec.length()
  obj.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),vec.normalize())
 }
 function animateKid(c,state,t,isMe=false){
  const {head,eyes,body,legs,arms,smile}=c
  const low=['drop','cover','hold'].includes(state),duck=state==='drop',under=low&&story?.desk&&!duck
  const moving=state==='walk'||state==='stairs'
  const alert=state==='alert'||low
  let happy=['wave','intro'].includes(state),a=isMe&&clock-reactAt<.56?(clock-reactAt)/.56:1
  const nod=sin(PI*a)*react
  const lift=reduced?0:moving?Math.abs(sin(t*8))*.055:sin(t*2.6)*.014
  body.position.set(0,(low?.52:.939)+lift,low?-.24:0);body.rotation.x=low?1.08:0
  head.position.set(0,(low?(duck?.98:.738):1.852)+lift,low?.24:0)
  head.rotation.set((low?(under?.25:.49):-.022)+Math.max(0,nod)*.13,Math.min(0,nod)*sin(a*12)*.34,happy?-.09+sin(t*2)*.035:0)
  eyes.scale.y=(t%3.9<.13||low)?.12:1
  smile.scale.set(alert?.48:1,alert?.59:1,happy?1.1:1)
  for(const [i,s] of [-1,1].entries()){
   const leg=legs[i],arm=arms[i]
   leg.position.set(s*.177,low?.26:.655,low?-.37:0)
   leg.rotation.x=low?1.25:moving?s*.58*sin(t*8):0
   arm.position.set(s*(low?.366:.374),low?.537:1.116+lift,low?.01:0)
   arm.rotation.order='ZXY'
   arm.rotation.set(moving?s*.41*sin(t*8):-.06,0,s*.23)
   arm.scale.setScalar(1)
   if(happy&&s===1)arm.rotation.z=2.37+.32*sin(t*5)
   if(duck){arm.rotation.x=-.7;arm.rotation.z=s*.18}
   if(!c.safeArms.length)continue
   const A=c.safeArms[i],V=T.Vector3
   const guarded=low&&!duck||state==='guard'||moving
   arm.visible=!guarded;A.node.visible=guarded
   if(!guarded)continue
   const top=head.position.y
   let joint=new V(s*.783,top-.105,low?.56:.29),palm=new V(s*.611,top+.162,low?.28:.094)
   if(under&&state==='hold'&&s===-1){
    joint.set(-.752,.43,.769)
    palm.set(-.31,.485,1.226)
   }else if((state==='stairs'||(view==='path'&&legData[1]==='stair'))&&s===-1){
    joint.set(-.56,.779,.08);palm.set(-.72,1.09,.02)
   }
   A.hand.position.copy(palm);A.elbow.position.copy(joint)
   segment(A.upper,arm.position,joint);segment(A.lower,joint,palm)
  }
 }
 function tree(p,x,z,k=1){
  const g=group(p,x,0,z);g.scale.setScalar(k)
  cyl(g,0x99583c,0,1.36,0,.23,2.72)
  for(let s of [-1,1])rod(g,0x99583c,[0,1.38,0],[.85*s,2.51,0],.128)
  leaf(g,0x259957,0,2.95,0,1.55,1.52,1.38)
  leaf(g,0x62bf49,-.68,3.2,.15,1.14,1.28,1.26)
  leaf(g,0x94d93f,.42,4.02,-.2,1.24,1.27,1.35)
  leaf(g,0x45b463,1,3.05,.31,1.04)
 }
 function flowers(p,x,y,z,n=8){
  const colors=[0xff6754,0xffc828,0xfffdec,0xff8495]
  for(let j=0;j<n;j++){
   let a=x+j*.39,h=y+.24+.075*cos(j*4)
   leaf(p,j%2?0x39a953:0x78ca45,a,y+.08,z,.35,.32,.33)
   bead(p,colors[j%4],a,h+.18,z-.086,.144)
   bead(p,gold,a,h+.204,z-.207,.062)
  }
 }
 function scenery(p){
  for(const s of [-1,1]){
   for(let j=-4;j<=4;j++){
    let pos=j*18,level=13+cos(j*1.3)*5
    bead(p,j%2?0x6ac6ae:0x68bcb1,pos,-5,s*51,22,level+4,15)
    for(let i=-1;i<2;i++)bead(p,0xfffffd,pos+2.6*i,14+4*cos(j*2),s*45,3+i*.5,i===0?2.4:1.55,2)
   }
  }
 }
 function facade(p,x,z,count,step=4.8){
  const g=group(p,x,0,z)
  let size=step*count
  box(g,0xffdda0,0,3.66,1.4,size,7.32,2.8)
  for(let j=0;j<2;j++){
   const y=j*3.6
   box(g,0xffa85a,0,y+.22,-.09,size,.44,.2)
   for(let i=0;i<count;i++){
    let a=(i+.5)*step-size/2
    box(g,white,a,y+1.92,-.1,step*.79,2.23,.25)
    for(let k=-1;k<=1;k++){
     box(g,0x368caa,a+k*step*.24,y+1.92,-.26,step*.218,1.98,.08)
     box(g,0x88dcf2,a+k*step*.24,y+1.65,-.305,step*.21,1.22,.035)
    }
    box(g,white,a-step*.48,y+1.8,-.84,.32,3.6,1.75)
   }
   box(g,0xfff2db,0,y+3.43,-.32,size+.25,.32,3)
   if(j){
    box(g,0x2ca890,0,y+.79,-1.59,size,.16,.17)
    for(let k=0;k<count*6;k++)box(g,white,k*step/6-size/2,y+.34,-1.59,.07,.88,.08)
   }
  }
  box(g,0xee602f,0,7.45,.32,size+.8,.47,4.8)
  box(g,0xf78135,0,7.9,.4,size+.48,.48,3.33)
  box(g,0xfc9a46,0,8.24,.4,size,.33,1.9)
 }
 function campus(p,opening=false){
  scenery(p)
  box(p,0xa3da65,0,-.32,0,106,.5,87)
  box(p,0xffe6ba,1,-.083,5,82,.11,36)
  box(p,0x38b699,0,-.023,0,43,.05,15.2)
  for(const s of [-1,1]){
   box(p,white,s*20.6,.01,0,.09,.018,13.8)
   box(p,white,0,.01,s*6.87,41.3,.018,.1)
   box(p,0xf17c57,s*18.58,.007,0,3.98,.013,4.82)
   for(const m of [-1,1])box(p,white,s*18.58,.017,m*2.41,3.98,.02,.095)
   cyl(p,navy,s*21,.0+1.68,1.5,.108,3.36)
   box(p,white,s*21,3.91,1.5,.15,1.71,2.9)
   box(p,orange,s*20.6,3.42,1.5,.77,.104,.94)
   box(p,0xb7a59a,s*14.35,.77,-8.84,17.6,1.58,1.5)
   box(p,0xecd8bd,s*14.35,1.57,-8.84,17.6,.17,1.63)
  }
  box(p,white,0,.01,0,.11,.019,13.8)
  for(let j=0;j<48;j++){
   let a=j*PI/24;box(p,white,2.95*sin(a),.01,2.95*cos(a),.41,.016,.085).rotation.y=a
  }
  for(let n=0;n<8;n++)box(p,n%2?0xd2c1ac:0xe8d5bc,0,.1+n*.2,-7.79-n*.38,11,.2,.4)
  box(p,grass,0,.8,-19.6,51,1.6,18.4)
  for(let k=0;k<3;k++)bead(p,[0xef754d,white,0x7ac347][k],0,1.61+k*.03,-19,23-k*1.58,.026,8.1-k*1.5)
  for(let i=-7;i<=7;i++)tree(p,i*4.15,-27,1.16+.26*cos(7*i))
  // Field-facing two-storey school wing, central passage and two stairs.
  facade(p,-17.1,16.6,6,4.83);facade(p,18,16.6,6,5.13)
  box(p,0xffdb84,-.5,5.55,17.8,4.47,3.67,3.4)
  box(p,0x008e86,-.5,7.65,16,6.8,.49,3.9)
  box(p,0xe9a96e,-.5,.33,9.22,5.5,.66,2)
  box(p,white,-.5,.69,9.22,5.65,.11,2.05)
  sign(p,'南和國小',-.5,5.68,15.99,5.2,1.58,'#fff9dd','#155763',PI)
  for(const s of [-1,1]){
   const x=s===1?4.9:-6
   for(let i=0;i<12;i++)box(p,i%2?0xe6d9c6:0xf1e7d3,x,3.6-(i+.5)*.3,15.1-i*.34,2.45,.31,.36)
   for(const d of [-1,1]){
    rod(p,0x227d98,[x+d*1.11,4.57,15.26],[x+d*1.11,1,11.08],.072)
    for(let i=0;i<4;i++)cyl(p,0x227d98,x+d*1.11,4.08-i*1.18,15.26-i*1.38,.048,1.08)
   }
  }
  const wing=group(p,-28,0,0);wing.rotation.y=-PI/2;facade(wing,0,0,4,4.5)
  for(let j=0;j<8;j++)tree(p,32+cos(j),j*3-14,.9)
  for(let x of [-25,-20,-15,12,19,25,30])tree(p,x,10.2,1.08+.22*sin(x))
  for(let x of [-22,-18,13,17,23])flowers(p,x,.06,9.31,7)
  box(p,0xffdd96,37,2.07,-2,6,4.16,10)
  box(p,0xe37550,37,4.33,-2,6.7,.45,10.4)
  for(let i=0;i<4;i++)box(p,0x965735,36+i*1.4,.21,10,1.13,.44,4.4)
  box(p,gold,26,1.7,0,2,.19,2)
  for(let s of [-1,1])for(let d of [-1,1])cyl(p,orange,26+s*.83,1.64,d*.82,.08,3.25)
  mesh(p,'p',0xec5046,26,3.72,0,1.72,1.3,1.72)
  box(p,blue,26,1,2.09,1.31,.13,3.25).rotation.x=.55
  if(opening){
   tree(p,2.3,9.6,1.25);tree(p,10,10.35,1.3)
   for(let s of [-1,1])flowers(p,s*3.4-.8,.1,1.1,6)
  }
 }
 function pot(p,x,y,z,k=1){
  let g=group(p,x,y,z);g.scale.setScalar(k)
  cyl(g,0xd8673b,0,.24,0,.34,.48);cyl(g,0xff944f,0,.47,0,.399,.124)
  for(let s=-2;s<=2;s++)bead(g,s%2?0x43ab53:0x7dc640,s*.183,.86,.063*cos(s*3),.155,.54,.14).rotation.z=-s*.47
 }
 function desk(p,x,z,main){
  const g=group(p,x,0,z)
  for(let s of [-1,1])for(let d of [-1,1]){
   box(g,0x955023,s*1.06,.817,d*.721,.136,1.634,.136)
   box(g,0x664439,s*1.06,.065,d*.721,.167,.13,.166)
  }
  box(g,wood,0,1.712,0,2.44,.168,1.85)
  box(g,0xffc66b,0,1.782,0,2.49,.093,1.899)
  for(let j=0;j<19;j++)box(g,j%2?0xf7b860:0xffcf77,.57*sin(j*8),1.8298,-.831+j*.093,.71+.32*cos(j*2),.002,.012)
  shade(g,0,0,4,2.8)
  if(main&&story.scene!=='science'){
   box(g,story.scene==='library'?mint:0xf3674c,.36,1.875,-.2,.97,.094,.723).rotation.y=-.19
   box(g,white,.36,1.927,-.2,.895,.025,.65).rotation.y=-.19
   for(let i=0;i<3;i++)box(g,[gold,blue,orange][i],-.67+i*.091,1.86,.02,.065,.069,.63).rotation.y=.25
  }
 }
 function room(p,kind){
  const hall=kind==='hall'
  box(p,0xc58554,0,-.12,0,21,.23,14)
  for(let j=0;j<18;j++)for(let k=0;k<5;k++)box(p,hall?0xffe8b9:[0xf7c785,0xffd69c,0xfbd093][(j+k)%3],k*4.25-8.45+(j%2)*1.66,0,j*.76-6.54,4.23,.01,.744)
  box(p,0xfff0ce,0,3.12,-5.22,23,6.3,.3)
  box(p,0xa4dcbe,0,.73,-5,22,1.55,.15)
  box(p,0x4caf93,0,1.5,-4.97,22,.12,.21)
  for(let i=0;i<4;i++){
   let x=i*3.26-2.94
   box(p,white,x,3.18,-4.97,3.22,3.1,.23)
   box(p,0x88dbff,x,3.18,-4.84,2.96,2.89,.07)
   bead(p,0x5bb765,x-.4,2.12,-4.76,.97,.64,.08)
   bead(p,0x95d956,x+.67,2.21,-4.77,.74,.85,.08)
   box(p,white,x,3.18,-4.69,.103,2.91,.12);box(p,white,x,3.9,-4.66,2.96,.11,.12)
   box(p,0xf9b754,x,1.69,-4.75,3.24,.16,.47)
  }
  box(p,0xfff2d4,-1.23,2.6,-4.41,.49,5.22,.64)
  pot(p,-1.37,0,-3.78,1.46);pot(p,4.18,0,-3.38,1.37)
  box(p,0xac6233,.77,3,-4.52,4.32,2.1,.16)
  box(p,0x096953,.77,3,-4.41,4.1,1.92,.12)
  sign(p,story.name,.77,3.27,-4.331,3.6,.78,'#096953','#fffde1')
  sign(p,story.en,.77,2.57,-4.331,3.5,.476,'#096953','#ffe57d')
  box(p,0xe3a655,.77,2,-4.32,4.35,.11,.32)
  for(let i=0;i<4;i++)box(p,[white,gold,0xfba6ac,white][i],i*.42+.58,2.11,-4.18,.31,.068,.076)
  for(let i=-3;i<5;i++){
   const x=i*1.33
   mesh(p,'p',[mint,gold,0xfa735a,blue][(i+4)%4],x,4.58+.016*x*x,-3.92,.36,.68,.05).rotation.z=PI
   rod(p,0x916344,[x-.7,4.93+.016*(x-.7)**2,-3.92],[x+.7,4.93+.016*(x+.7)**2,-3.92],.022)
  }
  if(kind==='library'||kind==='science'){
   for(const x of [-3.57,5.36]){
    box(p,wood,x,1.97,-3.49,2.72,3.94,.766)
    for(let k=0;k<4;k++){
     box(p,0xffc479,x,.19+k*.927,-3,2.8,.136,.5)
     for(let n=0;n<9;n++){
      let a=x-1.11+n*.275,y=.265+k*.927
      let h=.5+.24*Math.abs(sin(n+3*k)),c=[blue,0xfd7455,gold,mint,white,0x9392df][(n+k)%6]
      if(kind==='library'){
       box(p,c,a,y+h/2,-3,.228,h,.397)
       box(p,white,a,y+.11,-2.79,.208,.044,.03)
      }else if(n%2===0){
       cyl(p,c,a,y+.194,-3,.184,.379);cyl(p,white,a,y+.455,-3,.092,.17)
      }
     }
    }
   }
   if(kind==='science'){
    ball(p,blue,2.65,1.97,-2.15,.641)
    for(let i=0;i<4;i++)bead(p,grass,2.65+cos(i*2)*.324,2+sin(i*2)*.33,-1.675,.165,.21,.085)
    cyl(p,navy,2.65,.75,-2.15,.072,1.57);cyl(p,navy,2.65,.09,-2.15,.53,.16)
   }
  }else if(hall){
   for(let i of [-5,-2.8,3.6,5.8]){
    box(p,0xffe6aa,i,2.62,-2,.53,5.24,.58)
    box(p,0xe38447,i,.56,-2,.59,1.16,.6)
   }
   for(let x of [-3.8,3.8]){
    cyl(p,navy,x,4.5,-.55,.045,1.2)
    mesh(p,'p',gold,x,3.93,-.55,.49,.48,.49);bead(p,white,x,3.67,-.55,.16)
   }
  }else if(kind==='activity'){
   for(let i=0;i<6;i++){
    for(let s of [-1,1])box(p,i%2?0xc83045:0xf15765,s*(3.25+i*.42),2.7,-3,.44,5.4,.53)
   }
   for(let x of [-2.58,2.58]){cyl(p,navy,x,4.66,-2.92,.044,1.13);box(p,navy,x,4.15,-2.9,.616,.45,.41)}
   box(p,0xa4643d,0,.22,-3.6,9,.44,2.65)
  }else{
   desk(p,-3.55,-2.11);desk(p,3.5,-2.25)
   for(let i of [0,1,2])box(p,[mint,gold,orange][i],-3.32,1.91+i*.15,-2.2,.9,.14,.69).rotation.y=i*.13
  }
  if(!hall)desk(p,1,.02,true)
 }
 function farm(p){
  scenery(p);box(p,0xb4d65a,0,-.1,0,62,.2,60)
  box(p,0xf9d894,0,-.014,0,4.8,.043,15)
  for(let s of [-1,1]){
   for(let j=0;j<3;j++){
    let x=s*(3.12+j*1.8)
    box(p,wood,x,.23,-1,1.52,.46,11)
    box(p,0x955129,x,.468,-1,1.29,.073,10.82)
    for(let k=0;k<14;k++){
     let z=k*.749-6
     leaf(p,0x36a044,x,.77,z,.37)
     for(let d of [-1,1])leaf(p,0x84ce42,x+.23*d,.87,z,.2,.37,.28).rotation.z=-d*.8
     if(k%3===0)bead(p,orange,x,.959,z+.219,.18)
    }
   }
   for(let k=0;k<6;k++)tree(p,s*(3+k*1.84),-11+sin(k*7),1.34)
  }
  for(let x of [-4,-1])cyl(p,wood,x,1.9,-6,.111,3.8)
  box(p,0x8d562d,-2.5,3.7,-6,3.88,.21,1.59)
  box(p,0xffdc8a,-2.5,2.52,-5.72,3.62,1.24,.2)
  sign(p,'和童農場',-2.5,2.55,-5.605,3.52,1.06)
 }
 let legData,walkingPoints,walkLen
 function corridor(p,kind,points){
  scenery(p)
  box(p,grass,0,-.33,0,100,.4,100)
  for(let j=-5;j<6;j++)tree(p,j*4.9,-14+sin(j*5),1.17)
  for(let j=-4;j<5;j++)tree(p,-14,j*4,1)
  for(let i=1;i<points.length;i++){
   const a=points[i-1],b=points[i],f=b.clone().sub(a),len=Math.hypot(f.x,f.z)
   const g=group(p,a.x,a.y,a.z);g.rotation.y=Math.atan2(-f.x,-f.z)
   const stair=kind==='stair'
   if(stair){
    for(let j=0;j<14;j++){
     const h=-f.y/14
     box(g,0xffecd3,0,-h*(j+.5),-(j+.5)*len/14,2.5,h,len/14+.01)
     box(g,0xffb751,0,-h*j+.004,-(j+.899)*len/14,2.5,.022,.059)
    }
    for(const s of [-1,1]){
     rod(g,0x07719b,[s*1.08,1.12,0],[s*1.08,f.y+1.12,-len],.084)
     for(let n=0;n<=7;n++)cyl(g,navy,s*1.08,.56+f.y*n/7,-len*n/7,.049,1.12)
    }
    box(g,0xffe1ae,0,f.y-.11,-len-2,6,.22,4);box(g,0xffe1ae,0,-.11,2,6,.22,4)
    box(g,0xfad99a,-3,1,-len/2,1.1,9,len+2)
    sign(g,'1F',0,f.y+.02,-len-2,1.6,.72).rotation.x=-PI/2
   }else{
    box(g,0xffe5b9,0,-.151,-len/2,4.4,.32,len+4)
    const cut=points.length>2
    if(len>5||!cut)box(g,0xffdd9c,-2.34,1,-len/2,.33,5.6,cut?len-4:len+3)
    if(a.y>1)box(g,0xffe8bc,0,-2.1,-len/2,4.33,3.9,len+4)
    for(let j=cut?2.8:0;j<(cut?len-2.6:len);j+=2.66){
     box(g,white,-2.12,1.95,-j,.23,1.99,2.29)
     box(g,0x6cd6f0,-1.98,1.95,-j,.064,1.75,2.02)
     box(g,white,-1.92,1.95,-j,.06,1.78,.12)
     box(g,0xf2b266,-2.02,1.71,-j-1.17,.24,3.45,.23)
    }
    if(a.y>1&&(!cut||len>4)){
     box(g,0x409ab5,2,1,-len/2,.16,.183,len+1)
     for(let j=0;j<len;j+=.54)cyl(g,white,2,.51,-j,.054,1.02)
    }
    if(!cut)sign(g,story.name,-1.77,2.98,-.5,2.44,.81,'#087e76','#fff',PI/2)
   }
  }
 }
 function clear(){
  if(light?.shadow.map)light.shadow.map.dispose()
  for(let thing of [...Object.values(mats),...owned,...textures,...Object.values(shapes)])thing.dispose()
  shapes={};mats={};textures=[];owned=[];cast=[];friends=[];actor=null;teacher=null;sceneLife=0
 }
 function show(name){
  timer=null;walk=null;playing=false;view=name;turn=0;story=l;poseName=name==='intro'?'intro':'idle';react=0
  if(!renderer){
   canvas.hidden=true;fallback.hidden=false
   fallback.innerHTML='<div>圖文演練 · 此裝置無法顯示 3D</div>'+campusDiagram(l)
   return
  }
  clear()
  stage=new T.Scene();cam=new T.PerspectiveCamera(40,1,.065,124);base=group(stage)
  stage.fog=new T.FogExp2(0xa4e7ff,.0082)
  stage.add(new T.HemisphereLight(0xf3fbff,0xffebe7,.656))
  light=new T.DirectionalLight(0xfff5e4,.835)
  light.castShadow=true;stage.add(light,light.target)
  const d=['intro','court','line'].includes(name)?9:name==='path'?14:6
  Object.assign(light.shadow.camera,{left:-d,right:d,top:d,bottom:-d,near:.5,far:60})
  light.shadow.camera.updateProjectionMatrix()
  light.shadow.normalBias=.022;light.shadow.bias=-.00028
  light.shadow.mapSize.setScalar(compact()?768:1536)
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
  const rim=new T.DirectionalLight(0xa6e6ff,.205);rim.position.set(-3,4,-5);stage.add(rim)
  actor=child(stage)
  if(name==='intro'){
   campus(base,true)
   actor.root.rotation.y=PI-.095
  }else if(name==='path'){
   if(legData[1]==='out')campus(base)
   else corridor(base,legData[1],walkingPoints)
   setWalkPos(0)
  }else if(name==='court'||name==='line'){
   campus(base)
   actor.root.rotation.y=-.21
   if(name==='court'){
    actor.root.position.x=10
    ball(base,orange,11.41,.364,.14,.36)
    box(base,ink,11.41,.364,.14,.023,.64,.36)
   }else{
    actor.root.position.x=-.92
    teacher=child(stage,true);teacher.root.position.set(1.16,.016,-.44);teacher.root.rotation.y=-.35;teacher.root.scale.setScalar(1.17)
    cyl(base,wood,2.68,1.43,-1,.06,2.86)
    box(base,0xfc5a47,3.31,2.5,-1,1.28,.86,.082)
    sign(base,'集合',3.31,2.51,-.95,1.22,.76,'#fc5a47','#ffffff')
    for(let j=0;j<4;j++){
     const f=child(stage,false,j+1)
     f.root.position.set(-3.12+j*1.37,.018,-2.41);f.root.scale.setScalar(.8);f.root.visible=false;friends.push(f)
    }
   }
  }else if(name==='farm'){
   farm(base);actor.root.rotation.y=.2
  }else{
   room(base,name);actor.root.position.set(story.desk?-.99:0,.016,.14);actor.root.rotation.y=.24
  }
  batch(base)
  resize();draw(0)
 }
 function setLeg(st,n){
  legData=st.legs[n]
  if(renderer){
   const pts=legData[2],origin=pts[0],out=legData[1]==='out',stairs=legData[1]==='stair'
   walkingPoints=pts.map(([x,y,h],i)=>{
    const dx=x-origin[0],dz=y-origin[1],scale=stairs?5.8/Math.hypot(pts[1][0]-origin[0],pts[1][1]-origin[1]):.074
    return out?new T.Vector3((x-486)/10.4,.04,(y-230)/10):new T.Vector3(dx*scale,h*3.6+.02,dz*scale)
   })
   walkLen=walkingPoints.slice(1).reduce((v,p,i)=>v+p.distanceTo(walkingPoints[i]),0)
  }
  show('path');poseName='guard'
 }
 function setWalkPos(v){
  const pts=walkingPoints
  let remaining=v*walkLen
  for(let i=1;i<pts.length;i++){
   const a=pts[i-1],b=pts[i],len=a.distanceTo(b)
   if(remaining<=len||i===pts.length-1){
    const f=Math.min(1,remaining/len)
    actor.root.position.lerpVectors(a,b,f)
    actor.root.rotation.y=Math.atan2(b.x-a.x,b.z-a.z)
    if(legData[1]==='stair'){
     actor.root.position.y=a.y+(b.y-a.y)*Math.floor(f*14)/14
     actor.root.position.x+=cos(actor.root.rotation.y)*-.36
     actor.root.position.z+=sin(actor.root.rotation.y)*.36
    }
    return
   }
   remaining-=len
  }
 }
 function camera(){
  const a=width/height,loc=actor.root.position
  let x=0,y=1.48,z=0,angle=turn,tilt=.18,span=Math.max(5.4,5.6/a),cx=.5,cy=.5
  if(view==='intro'){
   const narrow=innerHeight>=innerWidth||innerWidth<=710&&innerHeight>=560
   angle=PI-.27;tilt=-.005;y=1.32
   if(narrow){cx=.752;cy=.56;span=Math.max(3.79,5.26/a);tilt=.004}
   else{
    const covered=document.getElementById('sheet').getBoundingClientRect().width
    cx=(width-covered)*.487/width;cy=.699;span=Math.max(5.14,5.13/a)
   }
  }else if(view==='path'){
   const stair=legData[1]==='stair'
   x=loc.x;z=loc.z;y=loc.y+1.12;span=Math.max(6.2,6.4/a)
   angle=actor.root.rotation.y+(legData[1]==='out'?.54+turn:(stair?-.94:-.56)+Math.min(.43,Math.max(-.43,turn)));tilt=stair?.35:.297
  }else if(view==='line'){
   span=Math.max(5.66,8.3/a);tilt=.245
   if(app.className==='result'){
    span*=1.29;
    if(innerWidth>innerHeight&&innerWidth>710)cx=(width-document.getElementById('sheet').offsetWidth)*.47/width
    else cy=.443
   }
  }else if(view==='court'||view==='farm'){
   x=loc.x;tilt=.117;y=1.5;span=Math.max(5.42,6.5/a)
  }else{
   let low=['cover','hold','drop'].includes(poseName)
   angle=turn-.11;tilt=low?.052:.184
   span=low?Math.max(3.48,4.9/a):Math.max(4.9,5.56/a)
   y=low?1:1.61;x=low&&story.desk&&poseName!=='drop'?.63:0
   if(view==='hall'&&!low){span*=1.23;y=1.91}
  }
  const dist=span/(2*Math.tan(cam.fov*PI/360))
  cam.position.set(x+sin(angle)*cos(tilt)*dist,y+dist*sin(tilt),z+cos(angle)*cos(tilt)*dist)
  cam.lookAt(x,y,z);cam.setViewOffset(width,height,width*(.5-cx),height*(.5-cy),width,height)
  light.position.set(x-6,y+11,z+(view==='intro'?-6:5))
  light.target.position.set(x,0,z)
 }
 function resize(){
  if(!renderer)return
  width=Math.max(1,canvas.clientWidth);height=Math.max(1,canvas.clientHeight)
  const dpi=Math.min(devicePixelRatio,compact()?1.45:1.8,Math.sqrt(1900000/(width*height)))
  renderer.setPixelRatio(dpi);renderer.setSize(width,height,false)
 }
 function draw(dt){
  if(!renderer||!stage)return
  let under=story.desk&&['cover','hold'].includes(poseName)
  if(story.desk&&!['path','intro','line'].includes(view)){
   let dest=under?.888:-.99
   const t=reduced||!under?1:Math.min(1,dt*12)
   actor.root.position.x+=(dest-actor.root.position.x)*t
   actor.root.rotation.y=under?-.603:.239
   actor.root.position.z=under?-.16:.14
  }
  for(let [n,c] of cast.entries())if(c.root.visible)animateKid(c,c===actor?(playing?legData[1]==='stair'?'stairs':'walk':poseName):c===teacher?'wave':'idle',reduced?1:clock+n*.745,c===actor)
  camera()
  renderer.render(stage,cam)
  canvas.dataset.frames=String(++sceneLife)
 }
 function tick(ms){
  requestAnimationFrame(tick)
  if(paused||document.hidden){last=ms;return}
  const hz=playing?60:compact()||view==='intro'?30:60
  if(ms-last<1000/hz-1.2)return
  const dt=Math.min(.08,(ms-last)*.001);last=ms;clock+=dt
  const item=timer||(playing?walk:null)
  if(item){
   item.v=Math.min(1,item.v+dt/item.duration)
   if(playing&&renderer)setWalkPos(item.v)
   item.update(item.v)
   if(item.v>=1){timer=null;walk=null;playing=false;item.done()}
  }
  draw(dt)
 }
 let drag
 canvas.onpointerdown=e=>{if(view==='intro'||drag)return;drag={x:e.clientX,v:turn,id:e.pointerId};canvas.setPointerCapture(e.pointerId)}
 canvas.onpointermove=e=>{if(e.pointerId!==drag?.id)return;turn=Math.max(-1.13,Math.min(1.13,drag.v-(e.clientX-drag.x)*.007))}
 canvas.onlostpointercapture=()=>drag=null
 new ResizeObserver(resize).observe(canvas)
 requestAnimationFrame(tick)
 return {ok:!!renderer,show,resize,reset:()=>turn=0,react:good=>{react=good?1:-1;reactAt=clock},
  pose:n=>{poseName=n;turn=0},line:n=>friends.forEach((f,i)=>f.root.visible=i<n),
  pause:v=>{paused=v},wait:(duration,update,done)=>timer={duration,update,done,v:0},
  leg:setLeg,journey:(coords,update,done)=>{walk={duration:Math.min(6,Math.max(2.6,(walkLen||7)/2.63)),update,done,v:0}},
  move:g=>{playing=!!walk&&g},moving:()=>playing}
}


