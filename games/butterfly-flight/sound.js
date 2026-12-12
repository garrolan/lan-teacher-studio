// Original pentatonic music, filtered wind, birds and cues. All synthesis stays on-device.
const audioEngine=(()=>{
  let ac,master,wind,music,step=0,volume=.42,ambience=true,bgm=true,silent=false;
  function levels(){
    if(!ac)return;
    for(let [gain,value] of [[master,silent?0:volume],[wind,ambience?.042:0],[music,bgm?.48:0]])
      gain.gain.setTargetAtTime(value,ac.currentTime,.025)
  }
  function note(hz,t,dur,amp=.22,type='sine',bus=master,to=hz){
    if(!ac||silent||ac.state!=='running')return;
    const osc=ac.createOscillator(),gain=ac.createGain(),s=ac.currentTime+t;
    osc.frequency.setValueAtTime(hz,s);osc.frequency.exponentialRampToValueAtTime(to,s+dur*.72);osc.type=type;
    gain.gain.setValueAtTime(.0001,s);gain.gain.exponentialRampToValueAtTime(amp,s+.018);gain.gain.exponentialRampToValueAtTime(.0001,s+dur);
    osc.connect(gain).connect(bus);osc.start(s);osc.stop(s+dur+.03);
  }
  function start(){
    if(!window.AudioContext&&!window.webkitAudioContext)return;
    if(ac){if(ac.state==='suspended')ac.resume();return}
    ac=new (window.AudioContext||window.webkitAudioContext)();master=ac.createGain();master.connect(ac.destination);
    music=ac.createGain();music.connect(master);wind=ac.createGain();wind.connect(master);
    const windBuf=ac.createBuffer(1,ac.sampleRate*4,ac.sampleRate),d=windBuf.getChannelData(0);
    for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(.6+.39*sin(i*TAU/d.length));
    let src=ac.createBufferSource(),lp=ac.createBiquadFilter();src.buffer=windBuf;src.loop=true;lp.frequency.value=700;src.connect(lp).connect(wind);src.start();
    levels();ac.resume();
    setInterval(()=>{
      if(document.hidden||silent)return;
      const f=[0,4,7,12,9,7,4,2,0,7,9,16,14,12,9,7,5,9,12,16,12,9,7,4,2,7,11,14,9,7,4,2][step%32];
      if(step%4===0)note([130.81,110,87.31,98][(step>>3)%4],0,2.1,.19,'sine',music);
      note(261.63*2**(f/12),0,1.22,.115,'triangle',music);
      if(ambience&&step%23===6)for(let j=0;j<3;j++)note(1800+j*160,j*.163,.16,.043,'sine',master,3100-j*90);
      step++
    },424)
  }
  const cues={tap:[880],go:[440,554,659,880],miss:[330,247],bloom:[932,1175,1397],lock:[392,523,659],right:[660,880,1108,1319],win:[523,659,784,1046,1318,1175,1318,1568]};
  function play(name){start();cues[name].forEach((f,i)=>note(f,i*(name==='win'?.135:.082),.61,.26))}
  document.addEventListener('visibilitychange',()=>{if(ac){if(document.hidden)ac.suspend();else ac.resume()}});
  return {start,play,get values(){return {volume,ambience,bgm,silent}},set(k,v){start();if(k==='volume')volume=v;if(k==='bgm')bgm=v;if(k==='ambience')ambience=v;if(k==='silent')silent=v;levels()}}
})();
