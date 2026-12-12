/* Simplified public map drawn from the same coordinates as the walkable campus. */
window.NanheMap = (() => {
  function draw(canvas,{player,heading=0,floor,next,done,showTarget=true}) {
    const ctx=canvas.getContext('2d');
    const w=canvas.width,h=canvas.height;
    const large=w>300;
    const x=v=>(v+63)*w/125,z=v=>(v+43)*h/84;
    ctx.clearRect(0,0,w,h);
    ctx.fillStyle='#e8f1dc';ctx.fillRect(0,0,w,h);
    function area(a,b,c,d,color,radius=0){
      ctx.fillStyle=color;
      ctx.beginPath();
      ctx.roundRect(x(a),z(b),x(a+c)-x(a),z(b+d)-z(b),radius*(large?2.7:1));
      ctx.fill();
    }
    function text(label,xx,zz,color='#254852',size=16){
      if(!large)return;
      ctx.fillStyle=color;ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.font='800 '+size+'px "Microsoft JhengHei",sans-serif';ctx.fillText(label,x(xx),z(zz));
    }
    area(-59,-39,118,78,'#f5e9cb',4);
    area(-32,-39,64,14,'#c86a55',8);area(-27,-36.8,54,9.6,'#aad180',6);
    area(-27,-21,54,13,'#7bc5d3',1);area(-16,-23.8,32,2.6,'#ddd1b2');
    area(-54,-37,6,36,'#bbc7c1',1);area(-38,-21,10,22,'#d99a81',1);
    area(-58,-4,11,20,'#a2b5bf',1);area(-47,20,8,12,'#efc68a',1);
    area(-57.5,17,9,17,'#a4d480',2);
    area(40,-39,18,16,'#8dcec3',2);
    area(31,-20,13,12,'#cfa8dc',4);area(49,-20,10,11,'#d99a81',1);
    area(45,-7,12,10,'#9cc166',1);area(48,5,10,8,'#e3938a',1);
    area(-38,.7,35.2,10.7,'#efb989',1);area(2.8,.7,35.2,10.7,'#efb989',1);
    area(-38,11.4,76,3.9,floor===2?'#f2c650':'#f5ddb5');
    area(-2.8,.7,5.6,14.6,'#fff1cc',1);
    area(-38,15,29,18,'#b9d88b',8);area(9,15,29,18,'#b9d88b',8);
    area(-5.5,16.5,11,11,'#a5c973',5);area(-5,35.4,10,4,'#e7af6e',1);
    area(42,22,8,8,'#65a868',4);
    const points=[['上操場',0,-31.5],['下操場',4.5,-14.5],['坡道',-49,-26],['水生池',49,-32],['遊戲區',37.5,-15],
      ['廚房',54.5,-15],['和童農場',51,-3],['蝴蝶館',53,8.6],['蝴蝶生態園',-52.5,27.5,'#254852',11],
      ['里民活動中心',-43,25,'#254852',10],['行政大樓',-33,-6,'#254852',12],['圓環',0,22],['前庭',21,27],
      ['校門',0,37.1],['健康中心 · 1F',-31.7,6.9,'#254852',12],['圖書室 · 2F',-8.8,6.6,'#254852',12],
      ['中廊',0,2,'#254852',12],['教室 · 1F',18,8.5,'#254852',12],['活動中心 · 2F',24,3.5,'#254852',12]];
    points.forEach(p=>text(...p));
    text('↑ 北',-58,-39,'#163f58',17);
    Object.values(NanheData.ZONES).forEach(spot=>{
      if(spot.floor!==floor && !large)return;
      const isNext=showTarget && spot.id===next;
      ctx.beginPath();ctx.arc(x(spot.pos.x),z(spot.pos.z),isNext?5:large?3.4:2.6,0,Math.PI*2);
      ctx.fillStyle=done.includes(spot.id)?'#338556':isNext?'#e59c00':'#87684a';
      ctx.fill();ctx.strokeStyle='#fff9e5';ctx.lineWidth=1.2;ctx.stroke();
    });
    if(!player)return;
    ctx.save();ctx.translate(x(player.x),z(player.z));ctx.rotate(-heading);
    ctx.beginPath();ctx.moveTo(0,-8);ctx.lineTo(-5.6,4.5);ctx.lineTo(0,2.2);ctx.lineTo(5.6,4.5);ctx.closePath();
    ctx.fillStyle='#12659e';ctx.strokeStyle='#fff';ctx.lineWidth=1.6;ctx.fill();ctx.stroke();ctx.restore();
  }
  return {draw};
})();
