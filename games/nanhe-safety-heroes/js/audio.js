// 不送文字到自建服務。只選裝置標為 localService 的語音。
const voices=(()=>{
 let ctx,enabled=true,synth=window.speechSynthesis,heard=[],pool=[]
 function sync(){pool=synth?.getVoices().filter(v=>v.localService)||[]}
 sync()
 synth?.addEventListener('voiceschanged',sync)
 function stop(){synth?.cancel();heard.length=0}
 function ding(type='ok'){
   if(!enabled)return
   try{
    ctx ||=new (window.AudioContext||window.webkitAudioContext)()
    if(ctx.state==='suspended')ctx.resume().catch(()=>{})
    const notes={ok:[659,880],again:[392,330],start:[523,659,784],win:[523,659,784,1047,1319],tap:[740],quake:[440,440]}[type]
    notes.forEach((hz,i)=>{
     let o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+i*.105
     o.type='sine';o.frequency.value=hz;g.gain.setValueAtTime(.001,t)
     g.gain.exponentialRampToValueAtTime(.105,t+.016)
     g.gain.exponentialRampToValueAtTime(.0001,t+.39)
     o.connect(g);g.connect(ctx.destination);o.start(t);o.stop(t+.43)
    })
   }catch{}
 }
 function say(zh,en){
  stop()
  if(!enabled||!synth)return
  sync()
  for(let [text,lang] of [[zh,'zh-TW'],[en,'en-US']]){
   if(!text)continue
   const v=pool.find(v=>v.lang===lang)||pool.find(v=>v.lang.startsWith(lang.slice(0,2))&&!v.lang.includes('HK'))
   if(!v)continue
   const u=new SpeechSynthesisUtterance(text)
   u.lang=v.lang;u.voice=v;u.rate=.96;u.pitch=1.06
   heard.push(u);synth.speak(u)
  }
 }
 return {say,ding,stop,get hasChinese(){return pool.some(v=>v.lang.startsWith("zh"))},get enabled(){return enabled},toggle(){enabled=!enabled;stop();if(enabled)ding('tap');else ctx?.suspend().catch(()=>{})}}
})()

