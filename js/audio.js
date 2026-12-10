(function (global) {
  'use strict';

  var StarQuest = global.StarQuest || (global.StarQuest = {});

  var ctx = null;
  var unlocked = false;
  var cachedVoices = [];

  function getContext() {
    if (!ctx) {
      var AudioCtx = global.AudioContext || global.webkitAudioContext;
      if (AudioCtx) {
        try {
          ctx = new AudioCtx();
        } catch (e) {
          ctx = null;
        }
      }
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(function () {});
    }
    return ctx;
  }

  function unlock() {
    if (unlocked) return;
    unlocked = true;
    getContext();
    loadVoices();
  }

  function loadVoices() {
    if (!global.speechSynthesis || typeof global.speechSynthesis.getVoices !== 'function') {
      return;
    }
    cachedVoices = global.speechSynthesis.getVoices() || [];
  }

  if (global.speechSynthesis && typeof global.speechSynthesis.addEventListener === 'function') {
    global.speechSynthesis.addEventListener('voiceschanged', loadVoices);
  }

  function isSoundOn() {
    return StarQuest.Storage ? StarQuest.Storage.getSettings().soundOn : true;
  }

  function isVoiceOn() {
    return StarQuest.Storage ? StarQuest.Storage.getSettings().voiceOn : true;
  }

  function getSpeechRate() {
    return StarQuest.Storage ? StarQuest.Storage.getSettings().speechRate : 0.8;
  }

  function playTone(freq, duration, type, volume, delay, slideToFreq) {
    if (!isSoundOn()) return;
    var ac = getContext();
    if (!ac) return;

    var startTime = ac.currentTime + (delay || 0);
    var osc = ac.createOscillator();
    var gain = ac.createGain();

    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, startTime);
    if (slideToFreq) {
      osc.frequency.exponentialRampToValueAtTime(slideToFreq, startTime + duration);
    }

    var vol = volume || 0.14;
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(vol, startTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(ac.destination);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  function pickVoice(langPrefix) {
    if (!cachedVoices.length) loadVoices();
    var exact = cachedVoices.filter(function (v) {
      return v.lang && v.lang.toLowerCase().indexOf(langPrefix.toLowerCase()) === 0;
    });
    if (exact.length > 0) {
      // Prefer local / natural voices if available
      var preferred = exact.find(function (v) {
        return /google|natural|samantha|jenny|aria|mei-jia|hsiaochen/i.test(v.name);
      });
      return preferred || exact[0];
    }
    return null;
  }

  function speak(text, lang, rateOverride) {
    if (!isVoiceOn()) return;
    if (!text || !global.speechSynthesis || typeof global.SpeechSynthesisUtterance === 'undefined') {
      return;
    }
    try {
      global.speechSynthesis.cancel();
      var utter = new global.SpeechSynthesisUtterance(String(text));
      utter.lang = lang;
      utter.rate = typeof rateOverride === 'number' ? rateOverride : getSpeechRate();
      utter.pitch = 1.02;
      var voice = pickVoice(lang);
      if (voice) {
        utter.voice = voice;
      }
      global.speechSynthesis.speak(utter);
    } catch (e) {
      // Ignore synthesis errors on restricted browsers
    }
  }

  StarQuest.Audio = {
    unlock: unlock,

    playClick: function () {
      playTone(540, 0.06, 'sine', 0.08, 0, 620);
    },

    playFlip: function () {
      playTone(360, 0.08, 'triangle', 0.09, 0, 520);
    },

    playTileTap: function () {
      playTone(620, 0.07, 'triangle', 0.1, 0, 740);
    },

    playMatch: function () {
      playTone(523.25, 0.14, 'sine', 0.13, 0);
      playTone(659.25, 0.14, 'sine', 0.13, 0.09);
      playTone(783.99, 0.22, 'sine', 0.15, 0.18);
    },

    playMismatch: function () {
      playTone(270, 0.14, 'triangle', 0.1, 0, 210);
      playTone(210, 0.16, 'triangle', 0.09, 0.1, 175);
    },

    playWordComplete: function () {
      playTone(523.25, 0.11, 'triangle', 0.13, 0);
      playTone(659.25, 0.11, 'triangle', 0.13, 0.08);
      playTone(783.99, 0.12, 'triangle', 0.14, 0.16);
      playTone(1046.5, 0.26, 'sine', 0.15, 0.24);
    },

    playWin: function () {
      var notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      notes.forEach(function (n, idx) {
        playTone(n, idx === notes.length - 1 ? 0.36 : 0.13, 'triangle', 0.14, idx * 0.09);
      });
    },

    playUnlock: function () {
      playTone(587.33, 0.12, 'sine', 0.14, 0);
      playTone(880, 0.28, 'sine', 0.15, 0.1);
    },

    speakEn: function (text, rateOverride) {
      speak(text, 'en-US', rateOverride);
    },

    speakZh: function (text, rateOverride) {
      speak(text, 'zh-TW', typeof rateOverride === 'number' ? rateOverride : 0.95);
    }
  };
})(window);
