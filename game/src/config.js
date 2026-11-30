// Lullock tuning: every number and colour in one place, so the feel of the
// session can be read at a glance. The playfield is a fixed 864 by 402 area
// (a 600 by 402 board beside a 240 wide tray); the page scales it to fit the
// window, so no rule below depends on the screen size.
(function () {
  'use strict';
  window.Lullock = window.Lullock || {};
  var L = window.Lullock;

  L.config = {
    // Board and pieces: a 3 by 3 puzzle of one moonlit night scene.
    boardWidth: 600,
    boardHeight: 402,
    columns: 3,
    rows: 3,
    tileWidth: 200,
    tileHeight: 134,
    trayX: 624,
    trayWidth: 240,
    trayScale: 0.5,
    trayGapX: 118,
    trayGapY: 78,
    trayPadX: 14,
    trayPadY: 8,

    // The slow turn: one full rotation every two minutes, each piece starting
    // at a different angle so the tray never looks in step.
    spinSeconds: 120,

    // A drop counts as home when the piece centre lands this close (pixels)
    // to its slot centre.
    snapDistance: 55,

    // The night deepens with every placed piece: the veil reaches 0.55 by the
    // last piece, and 0.82 under the breathing close.
    dimMax: 0.55,
    dimFinal: 0.82,
    dimEaseSeconds: 1.4,

    // The room quiets with the light: the master gain starts at 0.9 and falls
    // to a fifth of that by the last piece.
    gainStart: 0.9,
    gainFall: 0.8,
    noiseLowpassHz: 320,
    noiseLevel: 0.05,
    padTones: [
      { hz: 110, level: 0.016 },
      { hz: 164.81, level: 0.011 },
      { hz: 220, level: 0.007 },
    ],
    chimeNotes: [
      { hz: 523.25, level: 0.09 },
      { hz: 783.99, level: 0.045 },
    ],

    // The breathing close: three slow rounds, in for 4 s, out for 6 s.
    breathCycles: 3,
    breathInMs: 4000,
    breathOutMs: 6000,
    breathGrow: 1.55,

    // The board's guide: only a whisper of the finished scene, so placing a
    // piece stays a real (but easy) puzzle.
    ghostOpacity: 0.13,

    // Deterministic seeds, so the night sky and the tray order are the same
    // every session.
    skySeed: 20261130,
    shuffleSeed: 7,
  };

  L.palette = {
    ink: '#d7daf0',
    inkDim: '#9aa0c2',
    background: '#0b0e22',
    panel: '#12162f',
    board: '#10142e',
    skyTop: '#0e1330',
    skyMid: '#232a55',
    skyLow: '#4a3560',
    dusk: '#6e4a63',
    duskDeep: '#3a2c50',
    star: '#e8ecff',
    moon: '#f2e7c9',
    moonShade: 'rgba(198, 188, 158, 0.55)',
    moonGlow: 'rgba(245, 234, 208, 0.34)',
    hillFar: '#1d2342',
    hillNear: '#131830',
    house: '#141a36',
    windowWarm: '#ffca7a',
    windowGlow: 'rgba(255, 202, 122, 0.5)',
    pine: '#0b0f22',
    lakeTop: '#1a2142',
    lakeBottom: '#0c1024',
    reflection: 'rgba(245, 234, 208, 0.10)',
    firefly: 'rgba(190, 255, 180, 0.55)',
    lockGlow: 'rgba(255, 226, 160, 0.55)',
    lockHalo: 'rgba(255, 214, 130, 0.28)',
    veil: '#04050e',
  };
})();
