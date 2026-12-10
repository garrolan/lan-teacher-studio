/**
 * js/audio.js
 * 《從南和出發——世界旅行家》
 * Web Audio API 冒險音效 + 多語言問候語語音合成（Web Speech API）
 */
(function () {
  class TravelAudio {
    constructor() {
      this.enabled = true;
      this.ctx = null;
      this.voices = [];
      if (window.speechSynthesis) {
        const loadVoices = () => {
          this.voices = window.speechSynthesis.getVoices() || [];
        };
        loadVoices();
        window.speechSynthesis.onvoiceschanged = loadVoices;
      }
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
      if (!this.enabled && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
      return this.enabled;
    }

    playTap() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(640, now);
      gain.gain.setValueAtTime(0.07, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.09);
    }

    /** 傳送門起飛 / 切換世界音效 */
    playTravelPortal() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const notes = [392.0, 493.88, 587.33, 783.99, 1046.5];
      notes.forEach((f, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(f, now + i * 0.07);
        gain.gain.setValueAtTime(0.001, now + i * 0.07);
        gain.gain.exponentialRampToValueAtTime(0.13, now + i * 0.07 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.07 + 0.35);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.07);
        osc.stop(now + i * 0.07 + 0.38);
      });
    }

    /** 獲得護照印章 / 任務完成慶祝音效 */
    playStampSuccess() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      // Soft stamp thump
      const thump = ctx.createOscillator();
      const tGain = ctx.createGain();
      thump.type = "sine";
      thump.frequency.setValueAtTime(160, now);
      thump.frequency.exponentialRampToValueAtTime(60, now + 0.12);
      tGain.gain.setValueAtTime(0.18, now);
      tGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      thump.connect(tGain);
      tGain.connect(ctx.destination);
      thump.start(now);
      thump.stop(now + 0.15);

      // Cheerful arpeggio
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(f, now + 0.1 + i * 0.085);
        gain.gain.setValueAtTime(0.001, now + 0.1 + i * 0.085);
        gain.gain.exponentialRampToValueAtTime(0.14, now + 0.1 + i * 0.085 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1 + i * 0.085 + 0.28);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + 0.1 + i * 0.085);
        osc.stop(now + 0.1 + i * 0.085 + 0.3);
      });
    }

    playGentleTip() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      [440, 392].forEach((f, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(f, now + i * 0.13);
        gain.gain.setValueAtTime(0.001, now + i * 0.13);
        gain.gain.exponentialRampToValueAtTime(0.1, now + i * 0.13 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.13 + 0.2);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.13);
        osc.stop(now + i * 0.13 + 0.22);
      });
    }

    /**
     * 播放對應國家的問候語（支援 ja-JP, en-GB, ar-EG, en-AU, fil-PH, zh-TW）
     * 若裝置未安裝該語言聲線，會自動降級但仍保持播放並回傳狀態。
     */
    speakGreeting(text, lang) {
      this.playTap();
      if (!this.enabled || !window.speechSynthesis || !text) return false;
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        const targetLang = lang || "zh-TW";
        utter.lang = targetLang;
        utter.rate = 0.94;
        utter.pitch = 1.04;
        utter.volume = 0.95;

        const list = this.voices.length ? this.voices : (window.speechSynthesis.getVoices() || []);
        const base = targetLang.split("-")[0].toLowerCase();
        const exact = list.find((v) => v.lang && v.lang.toLowerCase() === targetLang.toLowerCase());
        const partial = list.find((v) => v.lang && v.lang.toLowerCase().startsWith(base));
        if (exact) utter.voice = exact;
        else if (partial) utter.voice = partial;

        window.speechSynthesis.speak(utter);
        return true;
      } catch (_) {
        return false;
      }
    }
  }

  window.TravelAudio = new TravelAudio();
})();
