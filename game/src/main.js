// Lullock boot: draws the night, cuts it into pieces, fits the page to the
// window and wires the Begin button. Also holds the session's state, the
// dimming that follows each lock, the self-test (?selftest=1) and the staged
// scenes (?shot=start|mid|breathe) the screenshots are taken from.
(function () {
  'use strict';
  var L = window.Lullock;
  var C = L.config;

  var params = new URLSearchParams(window.location.search);
  var TEST = params.has('selftest');
  var SHOT = params.get('shot');

  L.state = {
    placed: 0,
    total: C.columns * C.rows,
    started: false,
    finished: false,
    scale: 1,
  };

  function $(id) { return document.getElementById(id); }

  function sleep(ms) {
    return new Promise(function (resolve) { window.setTimeout(resolve, ms); });
  }

  function log() {
    if (!TEST) return;
    var args = Array.prototype.slice.call(arguments);
    args.unshift('[lullock]');
    console.log.apply(console, args);
  }
  L.log = log;

  function progress() {
    return L.state.placed / L.state.total;
  }

  // The veil over the board deepens a step with every locked piece.
  function updateDim() {
    $('dim').style.opacity = (progress() * C.dimMax).toFixed(3);
  }
  L.updateDim = updateDim;

  // What happens when a piece locks: count it, dim and quiet a step, chime,
  // and when the board is whole, open the breathing close.
  function afterLock(record, opts) {
    L.state.placed++;
    updateDim();
    L.audio.setLevel(progress());
    if (!opts.instant) L.audio.chime();
    log('locked piece', record.index, 'placed', L.state.placed + '/' + L.state.total,
      'dim', $('dim').style.opacity);
    if (L.state.placed === L.state.total) {
      window.setTimeout(function () { L.breathing.run(TEST); }, TEST ? 100 : 1500);
    }
  }
  L.afterLock = afterLock;

  function fit() {
    var availW = window.innerWidth - 24;
    var availH = window.innerHeight - 16;
    var s = Math.min(1, availW / 884, availH / 520);
    L.state.scale = s;
    $('scaler').style.transform = 'scale(' + s + ')';
  }
  window.addEventListener('resize', fit);

  function begin() {
    if (L.state.started) return;
    L.state.started = true;
    $('begin').classList.add('hidden');
    L.audio.ensure();
    L.audio.resume();
    log('session started');
  }
  L.begin = begin;

  function paintTwoFrames() {
    return new Promise(function (resolve) {
      var painted = 0;
      function paint() {
        painted += 1;
        if (painted < 2) window.requestAnimationFrame(paint);
        else resolve();
      }
      window.requestAnimationFrame(paint);
    });
  }

  // Stages a scene for a screenshot, then raises window.__shotReady.
  function stageShot(name) {
    begin();
    if (name === 'start') {
      return sleep(1400).then(paintTwoFrames).then(function () {
        window.__shotReady = true;
      });
    }
    if (name === 'mid') {
      // Five pieces home, the night visibly dimmed, the rest still turning.
      var veil = $('dim');
      veil.style.transition = 'none';
      var settled = L.pieces.all.slice(0, 5);
      settled.forEach(function (record) { L.pieces.lock(record, { instant: true }); });
      veil.style.opacity = (progress() * C.dimMax).toFixed(3);
      return sleep(700).then(function () { window.__shotReady = true; });
    }
    if (name === 'breathe') {
      L.pieces.all.forEach(function (record) { L.pieces.lock(record, { instant: true }); });
      return L.breathing.run(true).then(function () {
        return sleep(2200);
      }).then(function () {
        window.__shotReady = true;
      });
    }
    return Promise.resolve();
  }

  // Self-test (?selftest=1): starts, locks all nine, checks the dim and the
  // breathing close, and writes the verdict into the document title.
  function selftest() {
    function fail(msg) {
      document.title = 'SELFTEST FAIL: ' + msg;
      console.error('[selftest] FAIL', msg);
    }
    begin();
    sleep(300).then(function () {
      if (!L.state.started) return fail('begin() did not start');
      if (L.pieces.all.length !== 9) return fail('expected 9 pieces, got ' + L.pieces.all.length);
      var chain = Promise.resolve();
      L.pieces.all.forEach(function (record) {
        chain = chain.then(function () {
          L.pieces.lock(record, { instant: true });
          return sleep(60);
        });
      });
      return chain;
    }).then(function () {
      if (L.state.placed !== 9) return fail('placed=' + L.state.placed);
      var dim = parseFloat($('dim').style.opacity);
      if (Math.abs(dim - C.dimMax) > 0.01) return fail('dim=' + dim + ' expected ' + C.dimMax);
      return sleep(3500);
    }).then(function () {
      if (!L.state.finished) return fail('breathing did not finish');
      if ($('breath-text').textContent.indexOf('Good night') === -1) {
        return fail('final text=' + JSON.stringify($('breath-text').textContent));
      }
      if (!$('again-btn').classList.contains('show')) return fail('again button not shown');
      document.title = 'SELFTEST PASS';
      console.log('[selftest] PASS placed=9 dim=0.55 breathing=3 cycles good-night shown');
    }).catch(function (err) {
      fail(err && err.message ? err.message : String(err));
    });
  }

  // ---- boot ----
  var scene = L.drawNightScene();
  if (scene) {
    $('ghost').style.backgroundImage = 'url(' + scene.toDataURL('image/png') + ')';
  }
  L.pieces.build(scene, $('play'));
  fit();

  $('begin-btn').addEventListener('click', begin);
  $('again-btn').addEventListener('click', function () { L.breathing.reset(); });
  $('sound-btn').addEventListener('click', function () {
    var on = !L.audio.isOn();
    L.audio.setOn(on, progress());
    this.textContent = on ? 'sound · on' : 'sound · off';
  });
  document.addEventListener('contextmenu', function (event) {
    if (event.target.closest && event.target.closest('#play')) event.preventDefault();
  });

  log('booted, pieces', L.pieces.all.length);
  if (TEST) window.setTimeout(selftest, 400);
  else if (SHOT) stageShot(SHOT);

  // Debug hooks (harmless in normal use).
  window.__lullock = {
    state: L.state,
    pieces: L.pieces.all,
    lockPiece: function (record, opts) { L.pieces.lock(record, opts); },
    begin: begin,
  };
})();
