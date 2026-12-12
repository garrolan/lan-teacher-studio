// Natural Earth 1:50m. SphereGeometry u=0 at 180°W, u=.5 at Greenwich.
(function(){
  const R=5, rad=Math.PI/180, V=THREE.Vector3, {COUNTRIES}=WORLD_DATA;
  function unit(c){
    const a=c.lat*rad, b=c.lon*rad;
    return new V(Math.cos(a)*Math.cos(b),Math.sin(a),-Math.cos(a)*Math.sin(b));
  }
  function orientation(lat,lon){
    return {rotX:lat*rad,rotY:-(90+lon)*rad};
  }
  let maps;
  function globeMaps(){
    if(maps)return maps;
    const canvas=document.createElement("canvas");
    canvas.width=3072;canvas.height=1536;
    const ctx=canvas.getContext("2d"),scale=canvas.width/3600;
    ctx.scale(scale,scale);
    const path=new Path2D();
    for(const ring of LAND){
      path.moveTo(ring[0],ring[1]);
      for(let i=2;i<ring.length;i+=2)path.lineTo(ring[i],ring[i+1]);
      path.closePath();
    }
    const gradient=(colors)=>{
      const g=ctx.createLinearGradient(0,0,0,1800);
      colors.forEach(([t,c])=>g.addColorStop(t,c));return g;
    };
    ctx.fillStyle=gradient([[0,"#d6faff"],[.18,"#287dc0"],[.49,"#11b4c4"],[.75,"#2587c4"],[1,"#c3edff"]]);
    ctx.fillRect(0,0,3600,1800);
    ctx.lineJoin="round";
    for(let [w,color] of [[22,"#55def360"],[10,"#86f7ed99"],[4,"#e3ffff"]]){
      ctx.strokeStyle=color;ctx.lineWidth=w;ctx.stroke(path);
    }
    ctx.fillStyle=gradient([[0,"#faffff"],[.09,"#dcf3c7"],[.22,"#91d496"],[.34,"#eed881"],[.45,"#76db89"],[.52,"#51c68c"],[.64,"#f3c97c"],[.8,"#91db98"],[.87,"#eefeff"],[1,"#fff"]]);
    ctx.strokeStyle="#318d79";ctx.lineWidth=2;ctx.stroke(path);ctx.fill(path,"evenodd");
    ctx.save();ctx.clip(path,"evenodd");
    for(const [x,y,r] of [[3010,660,320],[3200,510,240],[2640,660,120],[1800,410,220],[945,562,240]]){
      let g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,"#74cf83");g.addColorStop(1,"#74cf8300");
      ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);
    }
    ctx.restore();
    for(let i=0;i<3600;i+=150){
      ctx.strokeStyle="#ffffff45";ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(i,0);ctx.lineTo(i,1800);
      if(i<1800){ctx.moveTo(0,i);ctx.lineTo(3600,i)}
      ctx.stroke();
    }
    ctx.setLineDash([18,12]);ctx.lineWidth=3;ctx.strokeStyle="#fff5bd";ctx.beginPath();ctx.moveTo(0,900);ctx.lineTo(3600,900);ctx.stroke();
    const height=document.createElement("canvas");height.width=1536;height.height=768;
    const h=height.getContext("2d");h.scale(height.width/3600,height.width/3600);h.fillStyle="#000";h.fillRect(0,0,3600,1800);
    h.fillStyle="#fff";h.fill(path,"evenodd");
    return maps={map:new THREE.CanvasTexture(canvas),bumpMap:new THREE.CanvasTexture(height)};
  }
  function planeModel(){
    const g=new THREE.Group();
    function pod(x,y,z,a,b,c,color){
      const m=new THREE.Mesh(new THREE.SphereGeometry(1,16,10),new THREE.MeshPhongMaterial({color}));
      m.position.set(x,y,z);m.scale.set(a,b,c);g.add(m);return m;
    }
    pod(0,0,0,.105,.105,.47,0xfffaf1);pod(0,.05,.27,.084,.071,.10,0x19496b);
    pod(0,0,.03,.51,.034,.105,0xffc331);pod(0,.03,-.31,.22,.026,.06,0xff6244);
    pod(0,.10,-.33,.032,.13,.065,0xff6244).rotation.x=-.35;
    for(let x of [-.23,.23])pod(x,-.045,.055,.05,.05,.13,0x155d7a);
    return g;
  }
  function buildGlobeScene(parent){
    const globePivot=new THREE.Group();parent.add(globePivot);
    const earthMesh=new THREE.Mesh(new THREE.SphereGeometry(R,112,72),
      new THREE.MeshPhongMaterial({...globeMaps(),bumpScale:.10,shininess:24,specular:0x0c2235,emissive:0x05203c}));
    globePivot.add(earthMesh);
    const rim=new THREE.Mesh(new THREE.SphereGeometry(R*1.024,72,52),
      new THREE.MeshBasicMaterial({side:THREE.BackSide,color:0x99faff,transparent:true,opacity:.62,depthWrite:false}));
    globePivot.add(rim);
    const ring=new THREE.Mesh(new THREE.TorusGeometry(6.18,.018,6,120),new THREE.MeshBasicMaterial({color:0xffffff}));
    ring.rotation.set(1.12,-.44,.02);parent.add(ring);
    const liner=planeModel();ring.add(liner);liner.scale.setScalar(1.65);
    const pins=COUNTRIES.map((c,i)=>{
      const anchor=new THREE.Group();anchor.position.copy(unit(c).multiplyScalar(R));
      anchor.quaternion.setFromUnitVectors(new V(0,1,0),unit(c));globePivot.add(anchor);
      const dot=new THREE.Mesh(new THREE.SphereGeometry(.105,14,9),new THREE.MeshPhongMaterial({color:i?0xff6549:0xffc025,emissive:0x691c12}));
      dot.position.y=.095;
      const base=new THREE.Mesh(new THREE.TorusGeometry(.14,.027,6,24),new THREE.MeshBasicMaterial({color:0xffffff}));
      base.rotation.x=Math.PI/2;base.position.y=.025;
      anchor.add(dot,base);return {anchor,dot,base,c};
    });
    const jet=planeModel();globePivot.add(jet);let line,curve,departure;
    function route(from,to){
      const a=unit(from),b=unit(to),angle=a.angleTo(b);
      if(line){globePivot.remove(line);line.geometry.dispose();line.material.dispose();line=null}
      jet.visible=angle>1e-5;curve=null;
      if(!jet.visible)return 0;
      const points=[];
      for(let n=0;n<=64;n++){
        const t=n/64;
        points.push(a.clone().multiplyScalar(Math.sin((1-t)*angle)).addScaledVector(b,Math.sin(t*angle))
          .normalize().multiplyScalar(R+.10+Math.min(.95,angle)*Math.sin(Math.PI*t)));
      }
      curve=new THREE.CatmullRomCurve3(points);
      line=new THREE.Mesh(new THREE.TubeGeometry(curve,72,.032,6,false),new THREE.MeshBasicMaterial({color:0xffda4c}));
      globePivot.add(line);departure=performance.now();
      jet.scale.setScalar(Math.min(.94,.35+angle*.55));
      return Math.round(6371*angle);
    }
    const start=orientation(COUNTRIES[0].lat,COUNTRIES[0].lon);
    globePivot.rotation.set(start.rotX,start.rotY,0);
    return {globePivot,earthMesh,pins,route,getTargetRotationFor:orientation,
      update(dt,time,cover){
        ring.visible=cover;jet.visible=!!curve&&!cover;if(line)line.visible=!cover;
        pins.forEach(({base,anchor,c},i)=>{anchor.visible=!cover||!i;base.scale.setScalar(1.1+.18*Math.sin(time*3+i))});
        if(cover){
          const t=.34+time*.23;
          liner.position.set(6.18*Math.cos(t),6.18*Math.sin(t),0);
          liner.quaternion.setFromUnitVectors(new V(0,0,1),new V(-Math.sin(t),Math.cos(t),0));
        }else if(curve){
          const t=Math.min(1,((performance.now()-departure)%4400)/3300);
          jet.position.copy(curve.getPoint(t));jet.up.copy(jet.position).normalize();
          jet.quaternion.setFromRotationMatrix(new THREE.Matrix4().lookAt(curve.getPoint(t).add(curve.getTangent(t)),jet.position,jet.up));
        }
      }};
  }
  window.TravelGlobe={buildGlobeScene,globeMaps};
})();
