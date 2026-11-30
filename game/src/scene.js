// Lullock scene: the moonlit night the puzzle is cut from, drawn fresh on a
// canvas every session. A small seeded random source keeps the stars and the
// fireflies in the same places each time, so the scene is one fixed picture.
(function () {
  'use strict';
  var L = window.Lullock;
  var C = L.config;
  var P = L.palette;

  // A tiny deterministic generator (mulberry32): the same seed, the same sky.
  function createRng(seed) {
    var a = seed | 0;
    return function () {
      a = (a + 0x6d2b79f5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function disc(ctx, x, y, r) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 6.2832);
    ctx.fill();
  }

  function paintSky(ctx, rnd) {
    var sky = ctx.createLinearGradient(0, 0, 0, C.boardHeight);
    sky.addColorStop(0.0, P.skyTop);
    sky.addColorStop(0.45, P.skyMid);
    sky.addColorStop(0.72, P.skyLow);
    sky.addColorStop(0.86, P.dusk);
    sky.addColorStop(1.0, P.duskDeep);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, C.boardWidth, C.boardHeight);

    var i, sx, sy, sr;
    for (i = 0; i < 120; i++) {
      sx = rnd() * C.boardWidth;
      sy = rnd() * 250;
      sr = 0.5 + rnd() * 1.3;
      ctx.globalAlpha = 0.25 + rnd() * 0.75;
      ctx.fillStyle = P.star;
      disc(ctx, sx, sy, sr);
    }
    ctx.globalAlpha = 1;
  }

  function paintMoon(ctx) {
    var mx = 468, my = 92;
    var halo = ctx.createRadialGradient(mx, my, 10, mx, my, 130);
    halo.addColorStop(0, P.moonGlow);
    halo.addColorStop(1, 'rgba(245, 234, 208, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(mx - 130, my - 130, 260, 260);
    ctx.fillStyle = P.moon;
    disc(ctx, mx, my, 46);
    ctx.fillStyle = P.moonShade;
    disc(ctx, 452, 80, 8);
    disc(ctx, 482, 106, 6);
    disc(ctx, 470, 72, 4);
  }

  function paintHillsAndHouse(ctx) {
    // The far hill, carrying the little house.
    ctx.fillStyle = P.hillFar;
    ctx.beginPath();
    ctx.moveTo(0, 330);
    ctx.bezierCurveTo(120, 292, 220, 316, 330, 300);
    ctx.bezierCurveTo(430, 286, 520, 312, 600, 296);
    ctx.lineTo(600, C.boardHeight);
    ctx.lineTo(0, C.boardHeight);
    ctx.closePath();
    ctx.fill();

    // One small house, one warm window.
    ctx.fillStyle = P.house;
    ctx.fillRect(492, 268, 44, 30);
    ctx.beginPath();
    ctx.moveTo(486, 270);
    ctx.lineTo(514, 250);
    ctx.lineTo(542, 270);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = P.windowWarm;
    ctx.fillRect(508, 278, 10, 12);
    var glow = ctx.createRadialGradient(513, 284, 2, 513, 284, 26);
    glow.addColorStop(0, P.windowGlow);
    glow.addColorStop(1, 'rgba(255, 202, 122, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(513 - 26, 284 - 26, 52, 52);

    // The near hill in front of it.
    ctx.fillStyle = P.hillNear;
    ctx.beginPath();
    ctx.moveTo(0, 362);
    ctx.bezierCurveTo(140, 330, 260, 356, 400, 340);
    ctx.bezierCurveTo(490, 331, 550, 348, 600, 338);
    ctx.lineTo(600, C.boardHeight);
    ctx.lineTo(0, C.boardHeight);
    ctx.closePath();
    ctx.fill();
  }

  function paintPine(ctx, px, py, h) {
    ctx.beginPath();
    ctx.moveTo(px, py - h);
    ctx.lineTo(px - h * 0.32, py - h * 0.45);
    ctx.lineTo(px - h * 0.16, py - h * 0.45);
    ctx.lineTo(px - h * 0.42, py - h * 0.12);
    ctx.lineTo(px - h * 0.2, py - h * 0.12);
    ctx.lineTo(px - h * 0.5, py + h * 0.18);
    ctx.lineTo(px + h * 0.5, py + h * 0.18);
    ctx.lineTo(px + h * 0.2, py - h * 0.12);
    ctx.lineTo(px + h * 0.42, py - h * 0.12);
    ctx.lineTo(px + h * 0.16, py - h * 0.45);
    ctx.lineTo(px + h * 0.32, py - h * 0.45);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(px - 2, py + h * 0.18, 4, h * 0.16);
  }

  function paintLake(ctx, rnd) {
    var lake = ctx.createLinearGradient(0, 352, 0, C.boardHeight);
    lake.addColorStop(0, P.lakeTop);
    lake.addColorStop(1, P.lakeBottom);
    ctx.fillStyle = lake;
    ctx.fillRect(0, 352, C.boardWidth, 50);

    // The moon's reflection, broken into short strokes.
    ctx.strokeStyle = P.reflection;
    ctx.lineWidth = 2;
    var r, ry, rw;
    for (r = 0; r < 7; r++) {
      ry = 360 + r * 6;
      rw = 46 - r * 4;
      ctx.beginPath();
      ctx.moveTo(468 - rw / 2, ry);
      ctx.lineTo(468 + rw / 2, ry);
      ctx.stroke();
    }

    // Fireflies drifting low over the water.
    var f, fx, fy, fg;
    for (f = 0; f < 9; f++) {
      fx = 60 + rnd() * 420;
      fy = 300 + rnd() * 70;
      fg = ctx.createRadialGradient(fx, fy, 0, fx, fy, 7);
      fg.addColorStop(0, P.firefly);
      fg.addColorStop(1, 'rgba(190, 255, 180, 0)');
      ctx.fillStyle = fg;
      disc(ctx, fx, fy, 7);
    }
  }

  // Draws the whole night onto a fresh canvas and hands it back.
  function drawNightScene() {
    var canvas = document.createElement('canvas');
    canvas.width = C.boardWidth;
    canvas.height = C.boardHeight;
    var ctx = canvas.getContext('2d');
    if (!ctx) return null;
    var rnd = createRng(C.skySeed);
    paintSky(ctx, rnd);
    paintMoon(ctx);
    paintHillsAndHouse(ctx);
    ctx.fillStyle = P.pine;
    paintPine(ctx, 96, 352, 64);
    paintPine(ctx, 150, 358, 44);
    paintPine(ctx, 58, 360, 36);
    paintLake(ctx, rnd);
    return canvas;
  }

  L.createRng = createRng;
  L.drawNightScene = drawNightScene;
})();
