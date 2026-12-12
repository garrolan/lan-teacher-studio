'use strict';
// One native speech channel. The browser changes playback speed, never the files.
function makeSound(report){
 const voice=new Audio();voice.preload='auto';voice.preservesPitch=true;
 let ctx,fx=true,volume=.92,playing=0,tail=0;
 function stop(){playing++;voice.pause();document.body.classList.remove('listening');clearTimeout(tail)}
 function enable(){
   if(!ctx&&window.AudioContext)ctx=new AudioContext();
   if(ctx?.state==='suspended')ctx.resume().catch(()=>{});
 }
 function say(word,rate=1,done,preview){
   stop();const id=playing;
   const clear=()=>{if(id===playing){document.body.classList.remove('listening');done?.()}};
   let failed=false;
   const fail=()=>{if(id!==playing||failed)return;failed=true;document.body.classList.remove('listening');report(preview?'試聽檔無法播放，請改用 MP3 或 WAV。':'這段原音暫時無法播放。可重聽或開啟文字提示。',word)};
   voice.onerror=null;voice.onended=null;voice.src=preview||word.audio.hailu;
   voice.volume=volume;voice.playbackRate=rate;voice.onended=clear;voice.onerror=fail;
   voice.onplaying=()=>{if(id===playing)document.body.classList.add('listening')};
   voice.play().catch(fail);
 }
 function tone(freq,delay,span,v,type='sine'){
   if(!fx||!ctx||!volume||!voice.paused)return;
   const t=ctx.currentTime+delay,osc=ctx.createOscillator(),gain=ctx.createGain();
   osc.type=type;osc.frequency.value=freq;gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(v*volume,t+.017);
   gain.gain.exponentialRampToValueAtTime(.0001,t+span);
   osc.connect(gain).connect(ctx.destination);osc.start(t);osc.stop(t+span+.02)
 }
 function cue(name){
   const notes={start:[523,659,784],good:[659,880],jump:[350,495],step:[120],end:[523,587,659,784,880,1047,1319],find:[784,1047]}[name]||[440];
   notes.forEach((n,i)=>tone(n,i*.115,name==='step'?.09:.35,name==='step'?.024:.065))
 }
 function chime(){if(voice.paused){tone(988,0,.57,.016);tone(1318,.23,.55,.014)}}
 return {stop,say,enable,cue,chime,get fx(){return fx},set fx(v){fx=v},get volume(){return volume},set volume(v){volume=v;voice.volume=v}};
}
