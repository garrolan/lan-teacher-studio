/* =========================================================
   js/audio.js — Authentic Hakka Audio Engine & Warm Web Audio SFX
   - Plays ONLY verified Hakka MP3 files (Hailu primary, Sixian slot)
   - NEVER uses Mandarin TTS to impersonate Hakka
   - Supports teacher/reviewer in-session local audio replacement
   ========================================================= */

window.HakkaAudio = (function () {
  let enabled = true;
  let audioCtx = null;
  let currentAudio = null;
  let lastPlayedVocab = null;
  let dialect = 'hailu'; // 'hailu' | 'sixian'
  let playbackRate = 1.0;
  const customAudioMap = new Map(); // vocabId -> ObjectURL (for teacher proofing/replacement)

  function initAudioContext() {
    if (!audioCtx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) audioCtx = new AudioCtx();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
  }

  function setEnabled(val) {
    enabled = Boolean(val);
    if (!enabled) stopVocab();
  }

  function isEnabled() {
    return enabled;
  }

  function setDialect(d) {
    dialect = d === 'sixian' ? 'sixian' : 'hailu';
  }

  function getDialect() {
    return dialect;
  }

  function setPlaybackRate(rate) {
    playbackRate = Math.max(0.65, Math.min(1.25, Number(rate) || 1.0));
  }

  function registerCustomAudio(vocabId, objectUrl) {
    if (customAudioMap.has(vocabId)) {
      try { URL.revokeObjectURL(customAudioMap.get(vocabId)); } catch (e) {}
    }
    customAudioMap.set(vocabId, objectUrl);
  }

  function hasCustomAudio(vocabId) {
    return customAudioMap.has(vocabId);
  }

  function stopVocab() {
    if (currentAudio) {
      try {
        currentAudio.pause();
        currentAudio.currentTime = 0;
      } catch (e) {}
      currentAudio = null;
    }
  }

  /**
   * Play a verified Hakka vocabulary entry.
   * Returns a Promise resolving to { ok, usedDialect, fallbackNotice }
   */
  function playVocab(vocabEntry, opts) {
    if (!enabled || !vocabEntry) {
      return Promise.resolve({ ok: false, reason: 'disabled_or_missing' });
    }
    initAudioContext();
    stopVocab();
    lastPlayedVocab = vocabEntry;

    const rate = (opts && opts.rate) ? opts.rate : playbackRate;
    let src = null;
    let usedDialect = dialect;
    let fallbackNotice = '';

    if (customAudioMap.has(vocabEntry.id)) {
      src = customAudioMap.get(vocabEntry.id);
      usedDialect = 'custom_teacher';
    } else if (dialect === 'sixian' && vocabEntry.audio && vocabEntry.audio.sixian) {
      src = vocabEntry.audio.sixian;
      usedDialect = 'sixian';
    } else if (vocabEntry.audio && vocabEntry.audio.hailu) {
      src = vocabEntry.audio.hailu;
      if (dialect === 'sixian') {
        fallbackNotice = '此詞彙尚待匯入四縣腔音檔，已自動以海陸腔真人音檔播放。';
      }
      usedDialect = 'hailu';
    }

    if (!src) {
      // Never fake Hakka with Mandarin TTS! Play gentle chime instead.
      playGentleNote();
      return Promise.resolve({
        ok: false,
        usedDialect: 'none',
        fallbackNotice: '此詞彙尚未匯入客語音檔（待校對），不使用華語語音替代。'
      });
    }

    return new Promise(resolve => {
      const audio = new Audio(src);
      audio.playbackRate = rate;
      currentAudio = audio;
      audio.onended = () => {
        if (currentAudio === audio) currentAudio = null;
        resolve({ ok: true, usedDialect, fallbackNotice });
      };
      audio.onerror = () => {
        if (currentAudio === audio) currentAudio = null;
        playGentleNote();
        resolve({ ok: false, usedDialect, fallbackNotice: '音檔載入失敗，請確認音檔路徑。' });
      };
      const p = audio.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {
          resolve({ ok: false, usedDialect, fallbackNotice: '請先點擊畫面任意處以啟用音效播放。' });
        });
      }
    });
  }

  function replayLast(opts) {
    if (lastPlayedVocab) return playVocab(lastPlayedVocab, opts);
    return Promise.resolve({ ok: false });
  }

  // ---------- Warm Web Audio API SFX ----------
  function playTone(freq, duration, type = 'sine', volume = 0.12, delay = 0) {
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
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playGentleNote() {
    playTone(523.25, 0.16, 'triangle', 0.11, 0);
    playTone(659.25, 0.22, 'triangle', 0.10, 0.10);
  }

  // Pentatonic Hakka-inspired chime when collecting a Sound Fragment
  function playFragmentCollect() {
    playTone(523.25, 0.12, 'triangle', 0.14, 0);     // C5
    playTone(587.33, 0.12, 'triangle', 0.14, 0.08);  // D5
    playTone(783.99, 0.14, 'triangle', 0.15, 0.16);  // G5
    playTone(1046.5, 0.28, 'sine', 0.14, 0.25);      // C6
  }

  function playSuccess() {
    playTone(523.25, 0.13, 'triangle', 0.15, 0);
    playTone(659.25, 0.13, 'triangle', 0.15, 0.10);
    playTone(783.99, 0.15, 'triangle', 0.15, 0.20);
    playTone(1046.5, 0.34, 'triangle', 0.17, 0.32);
  }

  // Soft encouraging marimba tap (never harsh!)
  function playTryAgain() {
    playTone(392.0, 0.14, 'sine', 0.10, 0);
    playTone(329.63, 0.18, 'sine', 0.10, 0.11);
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
    osc.frequency.exponentialRampToValueAtTime(540, now + 0.13);
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.16);
  }

  function playStep() {
    playTone(165 + Math.random() * 25, 0.045, 'triangle', 0.035, 0);
  }

  return {
    setEnabled,
    isEnabled,
    setDialect,
    getDialect,
    setPlaybackRate,
    registerCustomAudio,
    hasCustomAudio,
    playVocab,
    replayLast,
    stopVocab,
    playFragmentCollect,
    playSuccess,
    playTryAgain,
    playJump,
    playStep
  };
})();
