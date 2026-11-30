// Lullock's close: after the ninth piece the night deepens once more and a
// breathing circle appears — in for four seconds as it grows, out for six as
// it shrinks, three rounds — then "Good night." and a quiet way to go again.
(function () {
  'use strict';
  var L = window.Lullock;
  var C = L.config;

  function sleep(ms) {
    return new Promise(function (resolve) { window.setTimeout(resolve, ms); });
  }

  function overlay() { return document.getElementById('breathe'); }
  function circle() { return document.getElementById('breath-circle'); }
  function text() { return document.getElementById('breath-text'); }

  function runBreathing(fast) {
    if (L.state.finished) return Promise.resolve();
    L.state.finished = true;
    var inMs = fast ? 250 : C.breathInMs;
    var outMs = fast ? 250 : C.breathOutMs;
    var waitMs = fast ? 200 : 1200;
    var growSeconds = fast ? 0.25 : C.breathInMs / 1000;
    var shrinkSeconds = fast ? 0.25 : C.breathOutMs / 1000;

    overlay().classList.add('show');
    document.getElementById('dim').style.opacity = String(C.dimFinal);
    L.audio.setLevel(1);
    L.log('breathing begins');

    var chain = sleep(waitMs);
    var round;
    for (round = 1; round <= C.breathCycles; round++) {
      chain = chain.then(makeRound(round, inMs, outMs, growSeconds, shrinkSeconds));
    }
    return chain.then(function () {
      text().textContent = 'Good night.';
      circle().style.opacity = '0.25';
      document.getElementById('again-btn').classList.add('show');
      L.log('breathing complete, good night shown');
    });
  }

  function makeRound(round, inMs, outMs, growSeconds, shrinkSeconds) {
    return function () {
      text().textContent = 'Breathe in';
      circle().style.transitionDuration = growSeconds + 's';
      circle().style.transform = 'scale(' + C.breathGrow + ')';
      return sleep(inMs).then(function () {
        text().textContent = 'Breathe out';
        circle().style.transitionDuration = shrinkSeconds + 's';
        circle().style.transform = 'scale(1)';
        return sleep(outMs);
      }).then(function () {
        L.log('breath cycle ' + round + ' done');
      });
    };
  }

  // Clears the close and the board for a fresh session.
  function resetSession() {
    L.pieces.reset();
    L.state.placed = 0;
    L.state.finished = false;
    L.updateDim();
    L.audio.setLevel(0);
    overlay().classList.remove('show');
    document.getElementById('again-btn').classList.remove('show');
    text().textContent = '';
    circle().style.opacity = '1';
    circle().style.transform = 'scale(1)';
  }

  L.breathing = {
    run: runBreathing,
    reset: resetSession,
  };
})();
