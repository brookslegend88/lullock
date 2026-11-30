// Lullock sound: everything is synthesised with WebAudio, no audio files.
// A low brown-noise wash under a soft three-note pad, both fading as pieces
// lock; a quiet two-note chime answers each lock. Nothing here can break the
// game: every call is guarded, and a missing AudioContext just means silence.
(function () {
  'use strict';
  var L = window.Lullock;
  var C = L.config;

  var audio = null; // { ctx, master } once built, false when unavailable
  var soundOn = true;

  function targetGain(progress) {
    var base = soundOn ? C.gainStart : 0;
    return base * (1 - progress * C.gainFall);
  }

  function buildNoise(ctx, master) {
    var length = ctx.sampleRate * 2;
    var buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    var data = buffer.getChannelData(0);
    var last = 0;
    var i, white;
    for (i = 0; i < length; i++) {
      white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3.2;
    }
    var source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    var lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.value = C.noiseLowpassHz;
    var level = ctx.createGain();
    level.gain.value = C.noiseLevel;
    source.connect(lowpass);
    lowpass.connect(level);
    level.connect(master);
    source.start();
  }

  function buildPad(ctx, master) {
    C.padTones.forEach(function (tone) {
      var osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = tone.hz;
      var level = ctx.createGain();
      level.gain.value = tone.level;
      osc.connect(level);
      level.connect(master);
      osc.start();
    });
  }

  // Builds the audio graph on first use (after the Begin click, so the
  // browser's autoplay rule is satisfied).
  function ensureAudio() {
    if (audio || audio === false) return;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) { audio = false; return; }
      var ctx = new AC();
      var master = ctx.createGain();
      master.gain.value = targetGain(0);
      master.connect(ctx.destination);
      buildNoise(ctx, master);
      buildPad(ctx, master);
      audio = { ctx: ctx, master: master };
    } catch (err) {
      audio = false;
    }
  }

  function resumeAudio() {
    if (audio && audio.ctx.state === 'suspended') {
      try { audio.ctx.resume(); } catch (err) { /* silence is fine */ }
    }
  }

  // Ease the master gain toward where the session's progress says it is.
  function setLevel(progress) {
    if (!audio) return;
    try {
      audio.master.gain.setTargetAtTime(
        targetGain(progress), audio.ctx.currentTime, 1.2);
    } catch (err) { /* audio must never break the game */ }
  }

  function setLevelNow(progress) {
    if (!audio) return;
    try {
      audio.master.gain.setTargetAtTime(
        targetGain(progress), audio.ctx.currentTime, 0.4);
    } catch (err) { /* ignore */ }
  }

  // The soft two-note answer to a locked piece.
  function chime() {
    if (!audio || !soundOn) return;
    try {
      var ctx = audio.ctx;
      var t = ctx.currentTime;
      C.chimeNotes.forEach(function (note) {
        var osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.value = note.hz;
        var gain = ctx.createGain();
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.linearRampToValueAtTime(note.level, t + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.8);
        osc.connect(gain);
        gain.connect(audio.master);
        osc.start(t);
        osc.stop(t + 2);
      });
    } catch (err) { /* ignore */ }
  }

  function isSoundOn() { return soundOn; }

  function setSoundOn(on, progress) {
    soundOn = on;
    if (audio) setLevelNow(progress);
  }

  L.audio = {
    ensure: ensureAudio,
    resume: resumeAudio,
    setLevel: setLevel,
    chime: chime,
    isOn: isSoundOn,
    setOn: setSoundOn,
  };
})();
