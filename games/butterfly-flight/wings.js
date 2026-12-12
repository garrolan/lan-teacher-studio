// Original wing plates. Local origin is the thorax, +x points along the right wing.
function wingArt(id){
  return paint(512,602,(g,w,h)=>{
    const rose=id===1,blue=id===2,mormon=id===3,tiger=id===4;
    const paper='#fffde3',edge=['#211746','#18182a','#0c2637','#101731','#211b20'][id];
    function oval(x,y,a,b,rot,c){
      g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,rot,0,TAU);g.fill()
    }
    function fade(x,y,rad,...tones){
      let f=g.createRadialGradient(x,y,0,x,y,rad);
      tones.forEach((c,i)=>f.addColorStop(i/(tones.length-1),c));return f
    }
    const wing=['#8655ff','#464154','#163550','#2345a3','#ff922b'][id], shine=['#74cfff','#bcb4cd','#39fbee','#55a9fc','#ffe469'][id];
    function layer(path,draw){
      let p=new Path2D(path);g.fillStyle=edge;g.fill(p);g.save();g.clip(p);draw();g.restore();
      g.lineJoin='round';g.lineWidth=9;g.strokeStyle=edge;g.stroke(p);g.lineWidth=2.6;g.strokeStyle='#f8c988';g.stroke(p)
    }
    function shape(str,c){g.fillStyle=c;g.fill(new Path2D(str))}
    function vein(x,y,c,wide=4){
      g.strokeStyle=c;g.lineWidth=wide;g.beginPath();g.moveTo(8,298);g.quadraticCurveTo(x*.66,y*.35+193,x,y);g.stroke()
    }
    const tail=rose?'Q263 482 299 543 Q313 587 278 583 Q252 585 252 557 Q259 519 208 481':'Q220 528 181 504';
    layer('M10 290 Q210 214 361 284 Q391 348 355 373 Q360 418 318 418 Q306 465 259 454 '+tail+' Q134 526 116 493 Q75 501 65 462 Q31 459 26 403 Z',()=>{
      shape('M10 290 Q263 246 332 311 Q312 384 253 402 Q205 466 105 448 Q53 427 10 290',fade(118,351,196,rose?edge:shine,wing,edge));
      if(tiger)shape('M7 299 L343 292 Q327 383 244 401 Q228 444 187 438 Q100 479 46 413 Z',fade(48,309,312,'#ffda4f','#ff9125','#d3491b'));
      for(let j=0;j<7;j++){
        let a=.12+j*.238,x=23+cos(a)*293,y=295+sin(a)*171;
        if(rose||blue)oval(10+(x-25)*.74,292+(y-295)*.77,13+j*.66,38,-1.5+a*.94,rose&&j<5?paper:blue?'#40e4dc':wing);
        if(mormon||!id)vein(x*.84,298+(y-295)*.83,shine+'99',11);
        vein(x+12,y+4,edge,tiger?9:4);
        let xx=23+cos(a+.096)*318,yy=298+sin(a+.096)*181;
        oval(xx,yy,rose?18:10,rose?13:8,a,rose?'#ff3550':mormon?'#638cf1':paper);
        if(rose)oval(xx-3,yy-8,14,10,a,edge);
        oval(xx+cos(a)*16,yy+sin(a)*15,4,4,0,paper)
      }
      if(!id){oval(93,422,19,17,0,edge);oval(94,422,10,10,0,'#7e97ff');oval(98,419,4,5,0,paper)}
    });
    layer('M7 301 Q115 85 345 26 Q452 -4 478 42 Q497 81 441 145 Q441 177 403 198 Q404 223 361 243 Q343 273 299 277 Q267 307 186 300 Q106 316 7 301',()=>{
      shape('M11 296 Q143 89 356 50 Q408 37 408 67 Q344 232 261 254 L67 298Z',
        fade(122,238,293,rose?'#353144':shine,wing,edge));
      if(tiger)shape('M10 301 Q101 142 309 76 L333 104 Q281 152 257 223 L228 255Z',fade(53,287,320,'#ffc440','#ff8426','#d4491c'));
      if(mormon||!id||rose){
        for(let j=0;j<10;j++){
          let x=351-j*j*1.71,y=64+j*21;
          vein(x,y,rose?'#ddd0d444':mormon?'#4e9eff99':'#8b79ff88',j%2?6:11)
        }
      }
      if(blue)shape('M58 301 Q202 184 437 40 Q419 74 379 125 L166 293Z',fade(100,270,390,'#86ffe7','#1bd8cc','#68f7fb'));
      for(let [x,y] of [[384,36],[423,69],[400,118],[370,160],[348,200],[318,238],[260,265],[206,292]])vein(x,y,edge,tiger?8:3.3);
      if(!rose)for(let j=0;j<9;j++){
        let x=444-j*9-2.29*j*j,y=48+j*28;
        oval(x,y,13-j*.48,7.2,-.61,paper);oval(x-24,y-6,6,4,-.65,blue?'#67ffec':paper);
        if(tiger&&j<4)oval(x-60,y+2,18,10,-.69,paper)
      }
      if(!id)for(let i=0;i<5;i++)oval(309-i*21,106+26*i,12,8,-.62,'#e0deff');
      shape('M0 308 Q76 206 299 54 Q143 155 113 301Z',fade(8,300,169,edge,'#281e4700'));
    });
    let k=501;for(let i=0;i<1500;i++){
      k=16807*k%2147483647;let x=20+390*k/2147483647;k=16807*k%2147483647;
      let y=310-257*k/2147483647;if(y>300-x*.64&&y<300-x*.32)oval(x,y,1.55,.81,-.44,'#fff9dd77')
    }
  })
}
const plates=BUTTERFLIES.map((b,i)=>wingArt(i));
function portrait(i){
  return paint(420,249,(g,w,h)=>{
    g.translate(210,122);for(let s of [-1,1]){
      g.save();g.scale(s,1);g.drawImage(plates[i],0,-121,208,245);g.strokeStyle='#253050';g.lineWidth=4;g.beginPath();g.moveTo(0,-31);g.quadraticCurveTo(1,-67,26,-79);g.stroke();g.restore()
    }
    g.fillStyle=BUTTERFLIES[i].bodyColor;g.beginPath();g.ellipse(0,9,12,65,0,0,TAU);g.fill();g.beginPath();g.arc(0,-41,17,0,TAU);g.fill();
    for(let j of [-1,1]){g.fillStyle='#fffbe8';g.beginPath();g.arc(7*j,-45,4,0,TAU);g.fill()}
  })
}
function butterfly(i){
  const group=new T.Group(), wings=[], bf=BUTTERFLIES[i];
  const mat=new T.MeshBasicMaterial({map:ink(plates[i]),side:T.DoubleSide,transparent:true,alphaTest:.25});
  const ellipsoid=new T.SphereGeometry(1,16,10);
  function bulb(x,y,z,w,h,l,c){
    let b=new T.Mesh(ellipsoid,new T.MeshLambertMaterial({color:c}));group.add(b);b.scale.set(w,h,l);b.position.set(x,y,z);return b
  }
  bulb(0,0,.21,.109,.115,.63,bf.bodyColor);
  for(let j=0;j<6;j++)bulb(0,.014,.19+j*.093,.116-j*.005,.113-j*.005,.022,i===1?'#ff6474':bf.accent);
  bulb(0,.028,-.077,.17,.158,.274,bf.bodyColor);bulb(0,.065,-.376,.221,.225,.221,bf.bodyColor);
  for(let s of [-1,1]){
    let pivot=new T.Group(),geo=new T.PlaneGeometry(1.65,1.94,16,14);geo.rotateX(-PI/2);geo.translate(.825,0,0);
    const p=geo.attributes.position;
    for(let k=0;k<p.count;k++)p.setY(k,.116*sin(p.getX(k)*1.9)-.087*p.getZ(k)**2);
    let wing=new T.Mesh(geo,mat);wing.scale.x=s;pivot.position.set(.06*s,0,0);pivot.add(wing);group.add(pivot);wings.push(pivot);
    bulb(.127*s,.126,-.515,.092,.097,.094,0x12162c);
    bulb(.145*s,.179,-.566,.038,.038,.038,0xffffff);
    bulb(.17*s,.036,-.5,.046,.021,.033,0xff9488);
    const end=new V(s*.33,.32,-.86);
    group.add(new T.Mesh(new T.TubeGeometry(new T.QuadraticBezierCurve3(new V(.07*s,.19,-.47),new V(.12*s,.42,-.84),end),12,.015,6,false),new T.MeshBasicMaterial({color:0x27213b})));
    bulb(end.x,end.y,end.z,.035,.042,.065,0xffca51)
  }
  group.userData.flap=(phase,lift)=>wings.forEach((wing,j)=>{wing.rotation.z=(j?1:-1)*(.22+sin(phase)*lift);wing.rotation.x=.062*sin(phase+.87)});
  return group
}
