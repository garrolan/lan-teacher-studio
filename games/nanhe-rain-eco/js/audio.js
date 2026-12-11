/* =========================================================
   js/audio.js — Lightweight Web Audio API Synthesizer
   No external audio files required; graceful mute toggle.
   ========================================================= */

window.NanheAudio = (function () {
  let ctx = null;
  let muted = false;
  let rainNode = null;
  let rainGain = null;

  function ensureCtx() {
    if (muted) return null;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playTone(freq, duration = 0.14, type = "sine", gainVal = 0.08, delay = 0) {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime + delay;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(gainVal, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playClick() {
    playTone(520, 0.07, "triangle", 0.07);
  }

  function playPlace() {
    playTone(440, 0.09, "triangle", 0.08, 0);
    playTone(660, 0.12, "sine", 0.08, 0.055);
  }

  function playRemove() {
    playTone(420, 0.08, "triangle", 0.06, 0);
    playTone(300, 0.10, "triangle", 0.05, 0.05);
  }

  function playWater() {
    playTone(587, 0.11, "sine", 0.07, 0);
    playTone(784, 0.13, "sine", 0.07, 0.08);
    playTone(1046, 0.16, "sine", 0.06, 0.16);
  }

  function playDomino(stepIndex = 0) {
    const scale = [523.25, 587.33, 659.25, 783.99, 880.0];
    const freq = scale[stepIndex % scale.length];
    playTone(freq, 0.18, "sine", 0.08);
  }

  function playSuccess() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => playTone(n, 0.24, "triangle", 0.08, i * 0.09));
  }

  function startRain() {
    const c = ensureCtx();
    if (!c) return;
    stopRain();
    try {
      const bufferSize = c.sampleRate * 2;
      const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
      const data = buffer.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        data[i] = (lastOut + 0.06 * white) / 1.06;
        lastOut = data[i];
      }
      const src = c.createBufferSource();
      src.buffer = buffer;
      src.loop = true;

      const filter = c.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = 950;
      filter.Q.value = 0.7;

      const g = c.createGain();
      g.gain.setValueAtTime(0.001, c.currentTime);
      g.gain.linearRampToValueAtTime(0.08, c.currentTime + 0.5);

      src.connect(filter);
      filter.connect(g);
      g.connect(c.destination);
      src.start();
      rainNode = src;
      rainGain = g;
    } catch (e) {
      // Ignore audio errors on restricted devices
    }
  }

  function stopRain() {
    if (rainNode && rainGain && ctx) {
      try {
        rainGain.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + 0.35);
        const oldNode = rainNode;
        setTimeout(() => {
          try { oldNode.stop(); } catch (e) {}
        }, 400);
      } catch (e) {}
    }
    rainNode = null;
    rainGain = null;
  }

  function toggleMute() {
    muted = !muted;
    if (muted) stopRain();
    return muted;
  }

  function isMuted() {
    return muted;
  }

  return {
    playClick,
    playPlace,
    playRemove,
    playWater,
    playDomino,
    playSuccess,
    startRain,
    stopRain,
    toggleMute,
    isMuted
  };
})();
