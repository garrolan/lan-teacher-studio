/* Local English MP3s and synthesized game effects. No microphone or cloud speech. */
window.NanheAudio = (() => {
  const audio = new Audio();
  audio.preload = 'metadata';
  let audioCtx, effectsBus;
  let enabled = localStorageValue('nanhe_en_sound') !== 'off';
  const initial = localStorageValue('nanhe_en_volume');
  let volume = initial === null ? .76 : Math.max(0, Math.min(1, Number(initial) || 0));
  let generation = 0;
  let pending = null;
  const source = new URL('../audio/',document.currentScript.src);
  function localStorageValue(key,value) {
    try { return value === undefined ? localStorage.getItem(key) : localStorage.setItem(key,value); }
    catch { return null; }
  }
  function initAudioContext() {
    try {
      if (!audioCtx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        audioCtx = new AC();
        effectsBus = audioCtx.createGain();
        effectsBus.gain.value = volume * .64;
        effectsBus.connect(audioCtx.destination);
      }
      if(audioCtx.state==='suspended') audioCtx.resume().catch(()=>{});
    } catch {}
  }
  function stop() {
    ++generation;
    audio.pause();
    if(pending){const settle=pending;pending=null;settle(false);}
  }
  function report(message, problem=false) {
    document.dispatchEvent(new CustomEvent('nanhe-audio',{detail:{message,problem}}));
  }
  function speak(text, speed='normal') {
    stop();
    if (!enabled || volume===0) {
      report('語音已靜音，可查看字幕。',true);
      return Promise.resolve(false);
    }
    const id=window.NanheAudioIndex?.[text];
    if(!id){report('這句語音未載入，請查看字幕。',true);return Promise.resolve(false);}
    const own = generation;
    return new Promise(resolve=>{
      pending=resolve;
      const finish=(success,message)=>{
        if(own!==generation || pending!==resolve)return;
        pending=null;
        if(message) report(message,!success);
        resolve(success);
      };
      audio.onended=()=>finish(true,'可按播放重聽');
      audio.onerror=()=>finish(false,'語音載入失敗，可查看字幕。');
      audio.volume=volume;
      audio.src=new URL(id+'.mp3',source).href;
      audio.playbackRate=speed==='low'||speed==='slow' ? .79 : 1;
      audio.preservesPitch=true;
      audio.play().then(()=>{
        if(own===generation && pending===resolve) report(audio.playbackRate<1?'正在慢速播放':'正在播放英語');
      }).catch(e=>finish(false,e.name==='NotAllowedError'?'請點播放按鈕啟用聲音。':'此裝置無法播放語音，可查看字幕。'));
    });
  }
  function setVolume(value) {
    volume = Math.max(0,Math.min(1,Number(value)||0));
    audio.volume=volume;
    if(effectsBus)effectsBus.gain.value=volume*.64;
    localStorageValue('nanhe_en_volume',String(volume));
  }
  function setEnabled(value) {
    enabled=value;
    localStorageValue('nanhe_en_sound',enabled?'on':'off');
    if(!enabled)stop();
  }
  function playTone(freq, duration, type = 'sine', volume = 0.14, delay = 0) {
    if (!enabled) return;
    initAudioContext();
    if (!audioCtx) return;
    const now = audioCtx.currentTime + delay;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(effectsBus);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playPickup() {
    playTone(587.33, 0.11, 'triangle', 0.16, 0);
    playTone(880.0, 0.16, 'triangle', 0.16, 0.09);
  }

  function playSuccess() {
    playTone(523.25, 0.12, 'triangle', 0.16, 0);
    playTone(659.25, 0.12, 'triangle', 0.16, 0.10);
    playTone(783.99, 0.14, 'triangle', 0.16, 0.20);
    playTone(1046.5, 0.30, 'triangle', 0.18, 0.32);
  }

  function playWrong() {
    playTone(260, 0.14, 'sawtooth', 0.09, 0);
    playTone(210, 0.18, 'sawtooth', 0.09, 0.12);
  }

  function playJump() {
    if (!enabled) return;
    initAudioContext();
    if (!audioCtx) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(280, now);
    osc.frequency.exponentialRampToValueAtTime(560, now + 0.14);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(gain);
    gain.connect(effectsBus);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  function playStep() {
    playTone(140 + Math.random() * 40, 0.04, 'sine', 0.03, 0);
  }

  function playClick() {
    playTone(520, 0.06, 'sine', 0.09, 0);
  }


  return {speak,stop,initAudioContext,setEnabled,isEnabled:()=>enabled,setVolume,getVolume:()=>volume,
    playPickup,playSuccess,playWrong,playJump,playStep,playClick};
})();
