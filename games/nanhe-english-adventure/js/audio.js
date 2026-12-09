/* =========================================================
   js/audio.js — Sound Effects, English TTS & Speech Recognition
   ========================================================= */

window.NanheAudio = (function () {
  let enabled = true;
  let audioCtx = null;
  let preferredVoice = null;
  let recognition = null;

  function initAudioContext() {
    if (!audioCtx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) audioCtx = new AudioCtx();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
  }

  function loadVoices() {
    if (!('speechSynthesis' in window)) return;
    const voices = window.speechSynthesis.getVoices();
    if (!voices || !voices.length) return;
    preferredVoice =
      voices.find(v => v.lang === 'en-US' && /Google|Natural|Aria|Jenny|Samantha/i.test(v.name)) ||
      voices.find(v => v.lang === 'en-US') ||
      voices.find(v => v.lang && v.lang.startsWith('en')) ||
      voices[0];
  }

  if ('speechSynthesis' in window) {
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
  }

  function speak(text, difficulty = 'low') {
    if (!enabled || !text || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      if (!preferredVoice) loadVoices();
      const voices = window.speechSynthesis.getVoices();
      const mandarin = voices.find(v => /^zh[-_]TW$/i.test(v.lang)) ||
        voices.find(v => /^zh(?:[-_]|$)/i.test(v.lang) && !/Cantonese|Hong Kong/i.test(v.name) && !/[-_]HK$/i.test(v.lang));
      const rate = difficulty === 'low' ? 0.82 : difficulty === 'mid' ? 0.95 : 1.02;
      function enqueue(line, voice, lang) {
        if (!/[\p{L}\p{N}]/u.test(line)) return;
        const utter = new SpeechSynthesisUtterance(line.trim());
        if (voice) utter.voice = voice;
        utter.lang = lang;
        utter.rate = rate;
        utter.pitch = 1.05;
        window.speechSynthesis.speak(utter);
      }
      // The visible text and speaking-recognition targets stay unchanged.
      const schoolName = /(\bNan[\s-]*he\b|南和)/gi;
      if (mandarin) {
        text.split(schoolName).forEach((segment, index) => {
          if (index % 2) enqueue('南和', mandarin, mandarin.lang);
          else enqueue(segment, preferredVoice, 'en-US');
        });
      } else {
        // English-only device: use two phonetic syllables instead of reading "he" as /hiː/.
        enqueue(text.replace(schoolName, 'Nahn Huh'), preferredVoice, 'en-US');
      }
    } catch (e) {
      // Ignore speech synthesis errors on restricted environments
    }
  }

  function stopSpeak() {
    if ('speechSynthesis' in window) {
      try { window.speechSynthesis.cancel(); } catch (e) {}
    }
  }

  // Synthesized Web Audio SFX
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
    gain.connect(audioCtx.destination);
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
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  function playStep() {
    playTone(140 + Math.random() * 40, 0.04, 'sine', 0.03, 0);
  }

  function playClick() {
    playTone(520, 0.06, 'sine', 0.09, 0);
  }

  function isSpeechRecognitionSupported() {
    return !!(window.SpeechRecognition || window.webkitSpeechRecognition);
  }

  function startListening(targetPhrase, onResult, onStatus) {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      onStatus('此瀏覽器不支援麥克風辨識，可直接點擊下方選項完成！');
      return;
    }
    try {
      if (recognition) {
        try { recognition.abort(); } catch (e) {}
      }
      recognition = new SR();
      recognition.lang = 'en-US';
      recognition.interimResults = false;
      recognition.maxAlternatives = 3;
      onStatus('🎙️ 正在聆聽... 請唸出英語句子！');

      recognition.onresult = (event) => {
        const transcript = (event.results[0][0].transcript || '').trim();
        const cleanTarget = targetPhrase.toLowerCase().replace(/[^a-z0-9\s]/g, '');
        const cleanSpoken = transcript.toLowerCase().replace(/[^a-z0-9\s]/g, '');
        const targetWords = cleanTarget.split(/\s+/).filter(Boolean);
        const matched = targetWords.filter(w => cleanSpoken.includes(w)).length;
        const score = targetWords.length ? matched / targetWords.length : 1;
        onResult(transcript, score >= 0.5);
      };
      recognition.onerror = () => {
        onStatus('沒有聽到聲音或未授權麥克風，可再試一次或直接點擊下方選項。');
      };
      recognition.onend = () => {};
      recognition.start();
    } catch (e) {
      onStatus('無法啟動麥克風，可直接點擊下方選項繼續。');
    }
  }

  function setEnabled(val) {
    enabled = !!val;
    if (!enabled) stopSpeak();
  }

  function isEnabled() {
    return enabled;
  }

  return {
    speak,
    stopSpeak,
    playPickup,
    playSuccess,
    playWrong,
    playJump,
    playStep,
    playClick,
    isSpeechRecognitionSupported,
    startListening,
    setEnabled,
    isEnabled
  };
})();
