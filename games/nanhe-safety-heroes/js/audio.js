/**
 * js/audio.js
 * Friendly, non-scary Web Audio API sound effects + zh-TW Campus Broadcast TTS
 */
(function () {
  class SafetyAudio {
    constructor() {
      this.enabled = true;
      this.ctx = null;
      this.rumbleNodes = null;
    }

    ensureContext() {
      if (!this.enabled) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    toggle() {
      this.enabled = !this.enabled;
      if (!this.enabled) {
        this.stopRumble();
        if (window.speechSynthesis) window.speechSynthesis.cancel();
      }
      return this.enabled;
    }

    /** Friendly 4-note school broadcast chime (叮咚叮咚) */
    playBroadcastChime() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const notes = [523.25, 659.25, 783.99, 659.25]; // C5 E5 G5 E5
      const now = ctx.currentTime;
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, now + idx * 0.16);
        gain.gain.setValueAtTime(0.001, now + idx * 0.16);
        gain.gain.exponentialRampToValueAtTime(0.16, now + idx * 0.16 + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.16 + 0.28);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.16);
        osc.stop(now + idx * 0.16 + 0.3);
      });
    }

    /** Gentle earthquake alert chime (clear but non-scary) */
    playAlertTone() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      for (let i = 0; i < 3; i++) {
        const t = now + i * 0.32;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(660, t);
        osc.frequency.linearRampToValueAtTime(880, t + 0.14);
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.exponentialRampToValueAtTime(0.14, t + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.26);
      }
    }

    /** Soft low-frequency rumble while shaking (gentle, never loud/harsh) */
    startRumble() {
      const ctx = this.ensureContext();
      if (!ctx || this.rumbleNodes) return;
      const osc = ctx.createOscillator();
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      const mainGain = ctx.createGain();

      osc.type = "sine";
      osc.frequency.value = 62;
      lfo.type = "sine";
      lfo.frequency.value = 5.5;
      lfoGain.gain.value = 14;
      mainGain.gain.setValueAtTime(0.001, ctx.currentTime);
      mainGain.gain.linearRampToValueAtTime(0.075, ctx.currentTime + 0.4);

      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      osc.connect(mainGain);
      mainGain.connect(ctx.destination);

      osc.start();
      lfo.start();
      this.rumbleNodes = { osc, lfo, mainGain };
    }

    stopRumble() {
      if (!this.rumbleNodes || !this.ctx) return;
      const { osc, lfo, mainGain } = this.rumbleNodes;
      const now = this.ctx.currentTime;
      try {
        mainGain.gain.cancelScheduledValues(now);
        mainGain.gain.linearRampToValueAtTime(0.0001, now + 0.25);
        setTimeout(() => {
          try { osc.stop(); lfo.stop(); } catch (_) {}
        }, 280);
      } catch (_) {}
      this.rumbleNodes = null;
    }

    /** Positive reinforcement chime */
    playSuccess() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(f, now + i * 0.08);
        gain.gain.setValueAtTime(0.001, now + i * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.12, now + i * 0.08 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.24);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.08);
        osc.stop(now + i * 0.08 + 0.26);
      });
    }

    /** Gentle reminder tone (not harsh buzz) */
    playGentleReminder() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      [392, 349.23].forEach((f, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(f, now + i * 0.14);
        gain.gain.setValueAtTime(0.001, now + i * 0.14);
        gain.gain.exponentialRampToValueAtTime(0.11, now + i * 0.14 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.14 + 0.2);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.14);
        osc.stop(now + i * 0.14 + 0.22);
      });
    }

    /** Speak campus broadcast in Traditional Chinese (Taiwan) */
    speak(text) {
      if (!this.enabled || !window.speechSynthesis) return;
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = "zh-TW";
        utter.rate = 1.05;
        utter.pitch = 1.05;
        utter.volume = 0.85;
        window.speechSynthesis.speak(utter);
      } catch (_) {}
    }
  }

  window.SafetyAudio = new SafetyAudio();
})();
