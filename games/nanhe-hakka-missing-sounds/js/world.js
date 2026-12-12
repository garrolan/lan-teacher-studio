'use strict';
// Walkable landmarks measured in the same XZ frame as the V2 campus model.
// Dialogues at upstairs rooms meet at the foot of each staircase.
function buildWalk(canvas,data,events){
 const probe=document.createElement('canvas').getContext('webgl2');
 const ext=probe?.getExtension('WEBGL_debug_renderer_info');
 const software=ext&&/swiftshader|llvmpipe|basic render/i.test(probe.getParameter(ext.UNMASKED_RENDERER_WEBGL));
 probe?.getExtension('WEBGL_lose_context')?.loseContext();
 const gl=canvas.getContext('webgl2',{alpha:false,antialias:!software,powerPreference:'high-performance'})||canvas.getContext('webgl',{alpha:false,antialias:true});
 if(!gl)throw Error('WebGL');
 const renderer=new T.WebGLRenderer({canvas,context:gl}),scene=new T.Scene(),camera=new T.PerspectiveCamera(48,1,.08,405);
 const debug=gl.getExtension('WEBGL_debug_renderer_info');
 const lite=!!(debug&&/swiftshader|llvmpipe|basic render/i.test(gl.getParameter(debug.UNMASKED_RENDERER_WEBGL)))||navigator.deviceMemory<=3||navigator.hardwareConcurrency<4;
 const campus=makeCampus(scene,renderer,lite);
 let eco=lite,manual=false,playing=false,paused=false,yaw=0,pitch=.31,zoom=7,route=[],arrival=null,aim=null;
 let stride=0,jump=0,vy=0,elapsed=0,last=0,run=false,joyX=0,joyY=0,acc=0,f=0,since=0,nextStep=0;
 const keys=new Set(),hero=new T.Group(),people=[],things=[],models={},ray=new T.Raycaster(),pointer=new T.Vector2();
 const stations=[
 // guide, side conversation, sound stand
 [[1.65,32.3],[-2.3,31.8],[.04,29.6]],
 [[.9,9.6],null,[-1.65,8]],
 [[-8,9.47],[-11.25,9.3],[-5.3,8.3]],
 [[10,9.45],[5.36,9.2],[12,8.48]],
 [[-34,12.35],[-30.9,12.4],[-36.3,13.45]],
 [[51,14.4],[-52,24.25],[54.7,14.53]],
 [[45,-2.25],[44.7,1.34],[41.6,-.77]],
 [[1.6,-12],[6.5,-12],[-4,-10.5]],
 [[-8.5,-3.7],[-12,-3.53],[-5.15,-3.55]],
 [[10,-3.54],null,[13,-3.5]]
 ];
 const zones=data.zones;
 const floor=(x,z)=>abs(x)>2.78&&abs(x)<38.3&&z>.6&&z<11.4?.3:z<=-21?clamp((-z-20.86)*.75+.2,.2,2.46):z>=-21&&z<-7.5&&abs(x)<27?.18:abs(x)>7&&abs(x)<39&&z>14&&z<34?.135:.03;
 const palette=[0x155170,0xe8683c,0x5797ae,0x296752,0xf4f1df,0xe79421,0x528c40,0x2e85b0,0xed706b,0xa75368];
 const paintMat=new T.MeshLambertMaterial({vertexColors:true});
 const sphere=new T.SphereGeometry(1,16,12),small=new T.SphereGeometry(1,9,6),cube=new T.BoxGeometry(),rod=new T.CylinderGeometry(1,1,1,16),torus=new T.TorusGeometry(.92,.08,6,22);
 // Merge each articulated piece separately, keeping the silhouette smooth at walking distance.
 function piece(parent,fn){
   const ps=[],ns=[],cs=[],idx=[],o=new T.Object3D(),n=new T.Matrix3(),col=new T.Color(),v=new V();
   function add(x,y,z,w,h,d,c,rz=0,g=small,rx=0,ry=0){
     o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(rx,ry,rz);o.updateMatrix();n.getNormalMatrix(o.matrix);col.set(c);
     const b=ps.length/3;
     for(let i=0;i<g.attributes.position.count;i++){
       v.fromBufferAttribute(g.attributes.position,i).applyMatrix4(o.matrix);ps.push(v.x,v.y,v.z);
       v.fromBufferAttribute(g.attributes.normal,i).applyMatrix3(n).normalize();ns.push(v.x,v.y,v.z);cs.push(col.r,col.g,col.b)
     }
     for(let i of g.index.array)idx.push(b+i)
   }
   fn(add);
   const geo=new T.BufferGeometry();
   for(const [k,a] of [['position',ps],['normal',ns],['color',cs]])geo.setAttribute(k,new T.Float32BufferAttribute(a,3));
   geo.setIndex(idx);const m=new T.Mesh(geo,paintMat);parent.add(m);return m
 }
 const black=0x2a2031,white=0xfff8e4,gold=0xffb420,red=0xe83d33,turq=0x078e93;
 function petal(a,x,y,z,s,c=red){
   for(let i=0;i<5;i++){let r=i*TAU/5;a(x+s*sin(r),y+s*cos(r),z,s*.71,s*.92,s*.48,c,-r)}
   a(x,y,z+s*.44,s*.79,s*.79,s*.42,gold)
 }
 const shadowMap=ink(paint(64,64,g=>{const t=g.createRadialGradient(32,32,0,32,32,32);t.addColorStop(0,'#38243a90');t.addColorStop(.63,'#49332955');t.addColorStop(1,'#39213500');g.fillStyle=t;g.fillRect(0,0,64,64)}));
 function shadow(obj,size=1.45){
   const sh=new T.Mesh(new T.PlaneGeometry(size,size*.78),new T.MeshBasicMaterial({map:shadowMap,transparent:true,depthWrite:false}));
   sh.rotation.x=-PI/2;sh.position.y=.024;obj.add(sh);return sh
 }
 function character(index,style=0){
   const mine=index<0,student=index>=10||index===5||index===8,adult=!mine&&!student;
   const shirt=mine?(style?0xe64548:turq):palette[index%10],skin=[0xffc48c,0xf8af7b,0xffcf9c][(index+4)%3];
   const hair=mine?0x42283a:[0x413140,0x613735,0x29253a,0x724335][index%4];
   const hat=mine?!style:index===7||index===6||index===15,buns=mine?style:index%3===1||index===4;
   const obj=new T.Group(),body=new T.Group(),arms=[],legs=[];
   obj.add(body);shadow(obj);
   const trunk=piece(body,a=>{
     a(0,.73,0,.304,.39,.224,shirt,0,sphere);a(0,.52,0,.3,.17,.22,0x1f354c);
     for(let side of [-1,1]){
       a(.083*side,1,.17,.111,.069,.059,white,.44*side);
       a(.174*side,.829,.158,.036,.209,.044,mine?gold:white,-side*.18)
     }
     a(0,.889,.207,.055,.059,.026,red);
     for(let i=0;i<2;i++)a(0,.78-i*.093,.224,.02,.02,.012,white);
     if(mine||student){
       a(0,.78,-.216,.306,.362,.166,0x914139);
       a(0,.797,-.246,.295,.332,.145,0xffa12d);
       a(0,.67,-.357,.225,.142,.067,red);
       a(0,.88,-.363,.238,.143,.06,0xffca48);
       petal(a,0,.896,-.425,.054,white)
     }
   });
   const head=piece(body,a=>{
     a(0,.06,0,.502,.508,.448,hair,0,sphere);
     a(0,-.041,.054,.474,.453,.434,skin,0,sphere);
     for(let s of [-1,1]){
       a(.46*s,-.087,.019,.107,.128,.083,skin);
       a(.471*s,-.087,.067,.075,.082,.041,0xef9272);
       a(.295*s,-.15,.384,.089,.043,.022,0xf17c68,0,small,0,s*.53);
       a(.418*s,.104,.169,.092,.207,.114,hair,.26*s);
       a(.183*s,.121,.448,.081,.023,.021,hair,-s*.13);
       if(buns){a(.442*s,.306,-.083,.226,.229,.226,hair,0,sphere);petal(a,.458*s,.368,.115,.079)}
       if(!mine&&[0,3,8,17].includes(index))a(s*.177,-.021,.493,.144,.146,.164,0x173d51,0,torus);
     }
     for(let i=0;i<5;i++)a((i-2)*.164,.267-abs(i-2)*.018,.384-abs(i-2)*.049,.11,.173,.065,hair,.57);
     a(0,-.103,.488,.034,.024,.023,0xf39d75);
     for(let i=-4;i<=4;i++)a(i*.021,-.221+.003*i*i,.457-.0004*i*i,.018,.017,.012,0x923739);
     if(hat){
       const hc=mine?0xffa914:index===6?0xebbf5f:0x197fa3;
       a(0,.332,0,.56,.296,.513,hc,0,sphere);
       a(0,.29,.322,.558,.061,.371,hc,-.035,sphere,.067);
       a(0,.627,0,.073,.044,.074,red);petal(a,0,.451,.48,.069)
     }
     if(index===4){a(0,.475,0,.432,.17,.35,white);a(0,.494,.356,.14,.047,.04,0x199f82,0,cube);a(0,.494,.356,.046,.115,.042,0x199f82,0,cube)}
     if(mine)for(let s of [-1,1]){a(.522*s,-.058,0,.108,.193,.181,turq);a(.585*s,-.06,0,.076,.143,.129,gold)}
   });
   const eyes=piece(head,a=>{for(let s of [-1,1]){
     a(s*.174,0,.461,.056,.085,.042,black);a(s*.174-.012,.028,.5,.018,.026,.01,0xffffff)
   }});eyes.position.y=-.026;
   for(let s of [-1,1]){
     let arm=piece(body,a=>{
       a(0,-.095,0,.115,.168,.121,shirt);a(0,-.262,0,.085,.164,.089,skin);a(0,-.386,0,.104,.123,.102,skin);
       a(0,-.198,0,.109,.033,.115,white)
     });arm.position.set(s*.277,.927,0);arms.push(arm);
     let leg=piece(body,a=>{
       a(0,-.116,0,.123,.173,.118,0x293957);
       a(0,-.293,0,.091,.139,.096,white);
       a(0,-.397,.039,.139,.117,.19,shirt);
       a(0,-.449,.04,.143,.063,.193,white);
       a(0,-.355,.185,.079,.022,.045,gold)
     });leg.position.set(s*.148,.51,0);legs.push(leg)
   }
   obj.scale.setScalar(adult?1.12:1);
   function pose(t,step,wave,leap=0){
     const swing=sin(stride)*step;
     body.position.y=leap+(.016+.016*sin(t*3.1+index))+.064*abs(swing);
     body.rotation.z=.03*swing;
     head.position.y=1.485+.022*sin(t*3.1+index);
     head.rotation.z=.06*sin(t*1.6+index);head.rotation.y=.115*sin(t*1.37);
     eyes.scale.y=sin(t*1.96+index*31)>.989?.08:1;
     for(let i=0;i<2;i++){
       const s=i?1:-1;legs[i].rotation.x=s*(leap?.44:swing*.75);
       arms[i].rotation.x=-s*swing*.79-(leap?.72:0);
       arms[i].rotation.z=s*(i&&wave?2.28+.32*sin(t*7):.24+.065*sin(t*2)+min(1,leap))
     }
   }
   pose(0,0,false);return {obj,pose}
 }
 const player=[character(-1),character(-1,1)];hero.add(...player.map(x=>x.obj));scene.add(hero);
 let avatar=0;function choose(i){avatar=i;player.forEach((p,j)=>p.obj.visible=j===i)}
 choose(0);
 function place(label,x,z,kind,zone,id,obj){
   const p=new T.Group();p.position.set(x,floor(x,z),z);p.add(obj);scene.add(p);
   const item={label,x,z,kind,zone,id,p,obj};things.push(item);p.userData.hit=item;return item
 }
 function npc(def,zone,pos,i,kind){
   const c=character(i),item=place(def.title,...pos,kind,zone,def.id,c.obj);
   people.push(Object.assign(item,c,{face:zone===8||zone===9?PI:zone===6?-PI/2:0}))
 }
 function artifact(id,on=false){
   const obj=new T.Group();
   piece(obj,a=>{
     if(id==='bid'){
       a(0,0,0,.078,1,.078,gold,-.48,rod);a(.26,.49,0,.075,.18,.075,0xe86855,-.48,rod);a(-.27,-.52,0,.057,.18,.057,black,-.48)
     }else if(id==='chag'){
       a(0,0,0,1.28,.34,.092,0xffcd4c,.2,cube);
       for(let j=-5;j<=5;j++)a(j*.1-.022,j*.02+.1,.05,.025,j%2?.089:.14,.01,0x723626,.2,cube)
     }else if(id==='pu_er'){
       a(0,0,0,.78,.97,.15,0x178dac,-.1,cube);a(0,.17,.085,.53,.32,.04,white,-.1,cube);petal(a,.027,.16,.13,.062)
     }else if(id==='go_li_coi'){
       a(0,.11,0,.53,.54,.5,0xa5d349);
       for(let j=0;j<8;j++)a(.37*sin(j*.785),0,.37*cos(j*.785),.253,.478,.22,j%2?0x76b12c:0x4e9a42,-.48*sin(j*.785))
     }else if(id==='kio_er'||id==='coi_teu'){
       a(0,-.03,0,.29,.531,.3,id==='kio_er'?0x812e9f:white,-.25,sphere);a(.12,.416,0,.191,.13,.18,0x579e30);
       for(let s of [-1,1])a(.12+s*.13,.579,0,.088,id==='kio_er'?.14:.32,.105,0x469333,-s*.5)
     }else if(id==='zo_pien'||id==='rhiu'){
       a(0,0,0,1.42,.83,.97,0xc74c24,0,cube);a(0,.43,0,.5,1.43,.49,gold,PI/2,rod);
       for(let i of [-1,1])a(.51*i,.04,0,.128,.93,1,gold,0,cube);
       a(0,.16,.53,.32,.3,.1,gold,0,cube);a(0,.16,.59,.062,.092,.03,black)
     }else{
       a(0,0,0,.43,.56,.431,on?0xff9d13:0xc13b36,0,sphere);for(let s of [-1,1])a(0,s*.496,0,.25,.113,.25,gold,0,rod);
       petal(a,0,0,.424,.116,on?red:white);a(0,-.68,0,.046,.283,.046,gold,0,rod)
     }
   });return obj
 }
 zones.forEach((z,i)=>{
   const [main,friend,lantern]=stations[i];npc(z.npc,i,main,i,'main');
   const d=data.dialogueNpcs.find(a=>a.zoneId===z.id);
   if(d)npc(d,i,friend,10+data.dialogueNpcs.indexOf(d),'friend');
   const lamp=place('花燈詞卡',...lantern,'stand',i,z.id,artifact('lamp'));lamp.lit=artifact('lamp',true);lamp.obj.add(lamp.lit);lamp.lit.scale.setScalar(1.035);lamp.lit.visible=false
 });
 const items=[['bid',5.25,6],['chag',8.25,6],['pu_er',11.25,6],['coi_teu',47.8,-5.2],['go_li_coi',47.8,-2],['kio_er',47.8,1.22],['zo_pien',-21.9,-14],['rhiu',21.9,-14]];
 for(const [id,x,z] of items)place('聽聽看',x,z,'prop',z===-14?7:x>40?6:3,id,artifact(id));
 // Block footprints at walking height. The centre passage is open below the bridge.
 const obstacles=campus.cover.filter(b=>!(b.z===6||b.z===22&&b.x===0));
 const wall=(x,z,w,d,top=5)=>obstacles.push({x,z,a:w/2,b:d/2,top});
 for(let s of [-1,1]){
   wall(s*25.54,6,25.36,10.6,9);wall(s*3.31,6,1.1,10.66,9);
   wall(s*8,2.14,9,2.8,9);wall(s*4.5,34.75,1.1,4.5);
   for(let j=0;j<3;j++)wall(s*(5.25+j*3),5.66,1.72,1.97,1.1);
 }
 wall(51.5,-2,12.9,10.35,1.3);wall(-22,-4,12.5,6.76,1.32);
 wall(50,-31,15,13,3.35);wall(-52,-6,5.4,31,2);
 wall(46,26,5.4,5.4,7);wall(-52,22,4.42,.22,2.5);
 const blocked=(x,z,pad=.36)=>{
   if(abs(x)>58.45||z< -38.72||z>38.13||hypot(x,z-22)<5.7+pad||z< -20.6&&z> -24&&abs(x)>16.1)return true;
   for(let b of obstacles)if(abs(x-b.x)<b.a+pad&&abs(z-b.z)<b.b+pad)return true;
   return false
 };
 function clear(x,z,u,v){
   const n=Math.ceil(hypot(x-u,z-v)*4);
   for(let i=1;i<=n;i++)if(blocked(mix(x,u,i/n),mix(z,v,i/n)))return false;return true
 }
 // Flood the walkable grid backwards from a safe point, then remove redundant turns.
 const W=119,H=79,grid=new Uint8Array(W*H);
 const pos=i=>[i%W-59,Math.floor(i/W)-39];
 for(let i=0;i<grid.length;i++){const [x,z]=pos(i);grid[i]=!blocked(x,z,.51)}
 function closest(x,z,sight){
   let best=Infinity,out=-1;
   for(let i=0;i<grid.length;i++)if(grid[i]){
     let [a,b]=pos(i),d=(a-x)**2+(b-z)**2;
     if(d<best&&(!sight||clear(x,z,a,b))){best=d;out=i}
   }
   return out
 }
 const loc=hero.position;
 function path(x,z){
   if(clear(loc.x,loc.z,x,z))return [[x,z]];
   const start=closest(loc.x,loc.z,true),end=closest(x,z,false);if(start<0||end<0)return [];
   const from=new Int32Array(grid.length).fill(-1),q=[end];from[end]=end;
   for(let i=0;i<q.length&&from[start]<0;i++)for(let j of [q[i]+1,q[i]-1,q[i]+W,q[i]-W]){
     if(grid[j]&&from[j]<0){from[j]=q[i];q.push(j)}
   }
   if(from[start]<0)return [];
   const pts=[];for(let j=start;j!==end;j=from[j])pts.push(pos(j));pts.push(pos(end));
   if(clear(...pos(end),x,z))pts.push([x,z]);
   const result=[];let a=loc.x,b=loc.z;
   for(let i=0;i<pts.length;){let j=pts.length-1;while(j>i&&!clear(a,b,...pts[j]))j--;[a,b]=pts[j];result.push([a,b]);i=j+1}
   return result
 }
 const spots=[[0,36.6],[0,12.63],[-8,12.58],[9,12.6],[-34,15.35],[51,17.7],[41,-2.36],[0,-8.4],[-8.5,-7.15],[10,-7.35]];
 const main=i=>things.find(t=>t.zone===i&&t.kind==='main');
 const dist=t=>hypot(loc.x-t.x,loc.z-t.z);
 function near(){return things.filter(t=>dist(t)<(t.kind==='main'?5.28:3.45)).sort((a,b)=>dist(a)-dist(b))[0]}
 function reset(){keys.clear();joyX=joyY=0}
 function cancel(){route=[];arrival=null}
 function go(x,z,callback){
   route=path(x,z);
   if(!route.length)return events.message('這裡走不到，換個位置試試。');
   arrival=callback
 }
 function walk(t,call=true){
   let [x,z]=t.kind==='main'?spots[t.zone]:t.zone===6&&t.kind==='prop'?[44.4,t.z]:[t.x,t.z+(t.zone===8||t.zone===9?-2:2)];
   if(t.kind==='prop'&&t.zone===7)z=t.z+2;
   go(x,z,()=>{if(dist(t)>5.3){events.message('靠近一點，再試一次。');return}
     yaw=Math.atan2(loc.x-t.x,loc.z-t.z);hero.rotation.y=yaw+PI;if(call)events.use(t)})
 }
 function visit(i){
   cancel();reset();playing=true;paused=false;const [x,z]=spots[i];loc.set(x,floor(x,z),z);
   yaw=i===6?-PI/2:i>=8?PI:0;pitch=.29;zoom=7;jump=vy=0;hero.rotation.y=yaw+PI;
   events.zone(i)
 }
 function leap(){if(!jump&&!vy&&playing&&!paused){vy=6.5;events.jump()}}
 function quality(low,user=true){
   manual=user;eco=low;renderer.shadowMap.enabled=!eco;renderer.shadowMap.needsUpdate=true;resize()
 }
 function resize(){
   camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
   renderer.setPixelRatio(min(devicePixelRatio,eco?(software?.84:1):1.6,sqrt((eco?software?660000:885000:2320000)/(innerWidth*innerHeight))));
   renderer.setSize(innerWidth,innerHeight,false)
 }
 addEventListener('resize',resize);resize();
 let drag=null;
 canvas.onpointerdown=e=>{if(playing&&!paused&&!drag){canvas.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,pitch}}};
 canvas.onpointermove=e=>{
   if(drag?.id!==e.pointerId)return;
   yaw=drag.yaw-(e.clientX-drag.x)*.006;pitch=clamp(drag.pitch+(e.clientY-drag.y)*.004,.064,1.13)
 };
 canvas.oncontextmenu=e=>e.preventDefault();
 canvas.onpointercancel=()=>drag=null;
 canvas.onpointerup=e=>{
   if(drag?.id!==e.pointerId)return;
   const d=drag;drag=null;
   if(paused||hypot(e.clientX-d.x,e.clientY-d.y)>8||e.button>0)return;
   pointer.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2);ray.setFromCamera(pointer,camera);
   const h=ray.intersectObjects(things.filter(t=>t.p.visible).map(t=>t.p),true)[0];
   if(h){
     let obj=h.object;while(!obj.userData.hit)obj=obj.parent;
     const t=obj.userData.hit;
     if(dist(t)<5.3)events.use(t);else walk(t);return
   }
   const v=ray.ray.intersectPlane(new T.Plane(new V(0,1,0),-loc.y),new V());
   if(v&&abs(v.x)<60&&abs(v.z)<40)go(v.x,v.z)
 };
 canvas.onwheel=e=>{zoom=clamp(zoom+e.deltaY*.006,3.3,13)};
 addEventListener('keyup',e=>keys.delete(e.code));
 addEventListener('blur',()=>{reset();drag=null;events.blur()});
 const trail=[];
 for(let i=0;i<12;i++){
   let m=new T.Mesh(new T.RingGeometry(.09,.178,12),new T.MeshBasicMaterial({color:0xfff297,side:T.DoubleSide}));
   scene.add(m);m.rotation.x=-PI/2;trail.push(m)
 }
 const halo=new T.Mesh(new T.RingGeometry(.84,.94,48),new T.MeshBasicMaterial({color:0xffcb32,transparent:true,opacity:.89,side:T.DoubleSide}));
 halo.rotation.x=-PI/2;scene.add(halo);
 const music=[];
 for(let i=0;i<12;i++){
   const g=new T.Group();piece(g,a=>{
     const c=[0xffb000,0xfa4858,0x0da2a3][i%3];
     a(0,0,0,.123,.092,.076,c,.21);a(.089,.172,0,.04,.377,.056,c,0,cube);a(.166,.341,0,.18,.066,.057,c,-.2,cube)
   });music.push(g);scene.add(g)
 }
 const cursor=new V();
 function project(t){
   cursor.set(t.x,floor(t.x,t.z)+2.85+.083*sin(elapsed*3),t.z).project(camera);
   return [(.5+.5*cursor.x)*innerWidth,(.5-.5*cursor.y)*innerHeight,cursor.z<1&&cursor.z>0]
 }
 function motion(dt){
   const down=(a,b)=>+(keys.has(a)||keys.has(b));
   let x=down('KeyD','ArrowRight')-down('KeyA','ArrowLeft')+joyX,z=down('KeyS','ArrowDown')-down('KeyW','ArrowUp')+joyY;
   let dx=x*cos(yaw)+z*sin(yaw),dz=z*cos(yaw)-x*sin(yaw),amt=hypot(x,z);
   if(amt>.09)cancel();
   if(route.length){
     const [tx,tz]=route[0];dx=tx-loc.x;dz=tz-loc.z;amt=hypot(dx,dz);
     if(amt<.16){
       route.shift();if(!route.length){const cb=arrival;arrival=null;cb?.()}
       return 0
     }
     if(!drag)yaw+=Math.atan2(sin(Math.atan2(-dx,-dz)-yaw),cos(Math.atan2(-dx,-dz)-yaw))*min(1,dt*5.5)
   }
   if(vy||jump){vy-=16*dt;jump=max(0,jump+vy*dt);if(!jump)vy=0}
   if(amt<.09)return 0;
   const speed=route.length?9.8:run||keys.has('ShiftLeft')||keys.has('ShiftRight')?8.7:5.1;
   const step=route.length?min(amt,speed*dt):min(amt,1)*speed*dt;
   dx*=step/amt;dz*=step/amt;hero.rotation.y=Math.atan2(dx,dz);
   let prevX=loc.x,prevZ=loc.z;
   for(let i=0;i<4;i++){
     if(!blocked(loc.x+dx/4,loc.z))loc.x+=dx/4;
     if(!blocked(loc.x,loc.z+dz/4))loc.z+=dz/4
   }
   const moved=hypot(loc.x-prevX,loc.z-prevZ);
   if(route.length&&moved<.0001&&dt>.003){cancel();events.message('前面有障礙物，試試地圖選站。')}
   loc.y=floor(loc.x,loc.z);stride+=moved*2.32;
   if(elapsed>nextStep&&!jump){events.step();nextStep=elapsed+.31}
   return moved>.001?1:0
 }
 function frame(ms){
   requestAnimationFrame(frame);
   if(document.hidden||paused&&ms-last<130||!playing&&ms-last<32)return;
   const dt=min(.085,(ms-last)/1000);last=ms;elapsed+=dt;
   let move=0;
   if(!playing){
     const vertical=camera.aspect<.92;
     camera.position.set(.12*sin(elapsed*.42),vertical?2.47:2.33,44.52);
     camera.lookAt(0,vertical?1.03:.56,32);
     const size=vertical?.85:1.12;
     hero.scale.setScalar(size);hero.visible=true;
     loc.set(vertical?0:camera.aspect*1.04,.05,vertical?38.85:39.5);
     hero.rotation.y=vertical?-.16:-.36;
   }else{
     hero.scale.setScalar(1);
     if(!paused)move=motion(dt);
     const y=loc.y+1.27+jump*.47,sy=sin(yaw)*cos(pitch),cy=cos(yaw)*cos(pitch),rise=sin(pitch);
     let length=zoom;
     for(let d=.42;d<zoom;d+=.22){
       let x=loc.x+sy*d,z=loc.z+cy*d,h=y+rise*d;
       if(abs(x)<3&&z>0&&z<12&&h>3.86||abs(x)>2.8&&abs(x)<38.5&&z>.5&&z<11.5&&h>3.82||
       obstacles.some(b=>h<b.top+.18&&abs(x-b.x)<b.a+.13&&abs(z-b.z)<b.b+.13)){length=max(1.18,d-.22);break}
     }
     camera.position.set(loc.x+sy*length,y+rise*length,loc.z+cy*length);
     camera.lookAt(loc.x,y,loc.z);hero.visible=length>1.83;
     if(!paused&&!manual&&!eco){
       f++;if(!since)since=ms;
       if(ms-since>3900){if(f*1000/(ms-since)<26)quality(true,false);f=0;since=ms}
     }else{since=0;f=0}
   }
   player[avatar].pose(elapsed,move,!playing||(!move&&elapsed%7<1.37),jump);
   for(let item of things){
     const d=dist(item);item.p.visible=playing&&(d<(eco?15:35)||item===aim&&d<53);
     if(!item.p.visible)continue;
     if(item.pose){
       item.obj.rotation.y=d<7?Math.atan2(loc.x-item.x,loc.z-item.z):item.face;
       item.pose(elapsed,0,d<7&&sin(elapsed*2)>.02)
     }else{
       item.obj.rotation.y=Math.atan2(loc.x-item.x,loc.z-item.z);
       item.obj.position.y=(item.kind==='stand'?1.48:item.zone===7?.46:1.56)+.078*sin(elapsed*2.9+item.x)
     }
   }
   halo.visible=playing&&!!aim;
   if(aim)halo.position.set(aim.x,floor(aim.x,aim.z)+.052,aim.z);
   for(let i=0;i<trail.length;i++){
     let dot=trail[i];dot.visible=!!route.length;
     if(dot.visible){
       const [tx,tz]=route[0],d=min(1,(.4+i*.79+(elapsed*1.5)% .79)/max(.01,hypot(tx-loc.x,tz-loc.z)));
       const x=mix(loc.x,tx,d),z=mix(loc.z,tz,d);dot.position.set(x,floor(x,z)+.056,z);dot.visible=d<1
     }
   }
   music.forEach((m,i)=>{
     m.visible=playing?!!aim&&dist(aim)<22&&i<5:i<7;
     if(!m.visible)return;
     const a=i*2.4+elapsed*.52,b=(i*.323+elapsed*.21)%1;
     m.position.set((playing?aim.x:loc.x)+cos(a)*(playing?.98:1.38),playing?floor(aim.x,aim.z)+.58+b*2.2:.47+b*2.69,(playing?aim.z:loc.z-1.14)+sin(a)*.5);
     m.rotation.set(.04,playing?yaw:0,sin(a)*.31);m.scale.setScalar(sin(b*PI)*(playing?.74:1))
   });
   campus.animate(elapsed,camera);renderer.render(scene,camera);
   if(playing&&!paused&&(acc+=dt)>.072){events.frame();acc=0}
 }
 requestAnimationFrame(frame);
 return {things,loc,keys,main,dist,project,choose,near,visit,walk,leap,quality,reset,cancel,spots,
   title(){playing=false;paused=false;hero.visible=true;aim=null;cancel();reset()},
   light(wins){for(const item of things)if(item.lit)item.lit.visible=wins.has(zones[item.zone].id)},
   face(t){yaw=Math.atan2(loc.x-t.x,loc.z-t.z);pitch=dist(t)>13?.17:.31;hero.rotation.y=yaw+PI},
   set aim(t){aim=t},get aim(){return aim},set paused(v){paused=v;reset();drag=null},
   get eco(){return eco},get lite(){return lite},get yaw(){return yaw},get routing(){return !!route.length},
   set run(v){run=v},get run(){return run},stick(x,y){joyX=x;joyY=y}
 }
}
