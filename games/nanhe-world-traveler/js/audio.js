/**
 * js/audio.js
 * 《從南和出發——世界旅行家》
 * Web Audio API 冒險音效與隨遊戲提供的語音音檔
 */
(function () {
  class TravelAudio {
    constructor() {
      this.enabled = true;
      this.sequence = 0;
      this.ctx = null;
    }

    ensureContext() {
      if (!this.enabled) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        try { if (AudioCtx) this.ctx = new AudioCtx(); } catch (_) { return null; }
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    toggle() {
      this.enabled = !this.enabled;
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

    note(text) {
      const box=document.getElementById("voice-note");
      box.textContent=text;
      box.hidden=false;
      clearTimeout(this.timer);
      this.timer=setTimeout(()=>box.hidden=true,3100);
    }

    playClip(name) {
      this.stop();
      const sequence = this.sequence;
      const audio = this.clip = new Audio("data/" + name);
      const announce = (text) => {
        if (sequence === this.sequence) this.note(text);
      };
      let failed = false;
      const reportError = () => {
        if (failed) return;
        failed = true;
        announce("這段語音載入失敗，請再點一次。");
      };
      audio.addEventListener("playing", () => announce("正在播放語音"), { once: true });
      audio.addEventListener("ended", () => announce("播放完畢，可再點一次重播。"), { once: true });
      audio.addEventListener("error", reportError, { once: true });
      this.note("正在載入語音…");
      audio.play().catch(reportError);
    }

    stop() {
      this.sequence++;
      if (this.clip) {
        this.clip.pause();
        this.clip = null;
      }
      clearTimeout(this.timer);
      document.getElementById("voice-note").hidden = true;
    }
  }

  window.TravelAudio = new TravelAudio();
})();
