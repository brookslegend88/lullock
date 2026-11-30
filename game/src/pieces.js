// Lullock pieces: the nine slices of the night scene, their tray homes and
// their slots on the board. A piece is a record holding its element, where it
// belongs and where it rests; the DOM element is only its face.
(function () {
  'use strict';
  var L = window.Lullock;
  var C = L.config;

  var pieces = [];

  function shuffledOrder(count, seed) {
    var order = [];
    var i, j, tmp;
    for (i = 0; i < count; i++) order.push(i);
    var rnd = L.createRng(seed);
    for (i = order.length - 1; i > 0; i--) {
      j = Math.floor(rnd() * (i + 1));
      tmp = order[i];
      order[i] = order[j];
      order[j] = tmp;
    }
    return order;
  }

  function tileCanvas(scene, col, row) {
    var tile = document.createElement('canvas');
    tile.width = C.tileWidth;
    tile.height = C.tileHeight;
    var ctx = tile.getContext('2d');
    if (ctx) {
      ctx.drawImage(scene,
        col * C.tileWidth, row * C.tileHeight, C.tileWidth, C.tileHeight,
        0, 0, C.tileWidth, C.tileHeight);
    }
    return tile;
  }

  function trayHome(slot) {
    var col = slot % 2;
    var row = Math.floor(slot / 2);
    return {
      x: C.trayX + C.trayPadX + col * C.trayGapX,
      y: C.trayPadY + row * C.trayGapY,
    };
  }

  // Cuts the scene into nine pieces and rests them in the tray, each turning
  // slowly at its own starting angle.
  function buildPieces(scene, playEl) {
    var total = C.columns * C.rows;
    var order = shuffledOrder(total, C.shuffleSeed);
    var rnd = L.createRng(C.shuffleSeed + 1);
    order.forEach(function (index, slot) {
      var col = index % C.columns;
      var row = Math.floor(index / C.columns);
      var spinner = document.createElement('div');
      spinner.className = 'rot';
      spinner.style.animationDelay = (-Math.floor(rnd() * C.spinSeconds)) + 's';
      spinner.appendChild(tileCanvas(scene, col, row));

      var el = document.createElement('div');
      el.className = 'piece';
      el.dataset.index = String(index);
      el.appendChild(spinner);

      var home = trayHome(slot);
      var record = {
        el: el,
        spinner: spinner,
        index: index,
        home: home,
        slot: { x: col * C.tileWidth, y: row * C.tileHeight },
        locked: false,
        drag: null,
      };
      el.style.left = home.x + 'px';
      el.style.top = home.y + 'px';
      el.style.transform = 'scale(' + C.trayScale + ')';
      el.style.transformOrigin = 'center center';
      playEl.appendChild(el);
      pieces.push(record);
      L.input.attach(record);
    });
    return pieces;
  }

  function placeElement(record, x, y, scale) {
    record.el.style.left = x + 'px';
    record.el.style.top = y + 'px';
    record.el.style.transform = 'scale(' + scale + ')';
  }

  // Glides a piece home to its slot, stops its turning for good and warms it
  // with a glow. The session is told, so it can dim, quiet and count.
  function lockPiece(record, opts) {
    opts = opts || {};
    if (record.locked) return;
    record.locked = true;
    record.el.classList.add('locked');
    record.el.style.transition = opts.instant ? 'none' : 'left .45s ease, top .45s ease, transform .45s ease';
    placeElement(record, record.slot.x, record.slot.y, 1);
    record.spinner.style.transition = '';
    record.spinner.style.animation = 'none';
    record.spinner.style.transform = 'rotate(0deg)';
    L.afterLock(record, opts);
  }

  // Sends a piece drifting back to its tray home and sets it turning again.
  function sendHome(record) {
    var spinner = record.spinner;
    record.el.style.transition = 'left .6s ease, top .6s ease, transform .6s ease';
    placeElement(record, record.home.x, record.home.y, C.trayScale);
    window.setTimeout(function () {
      spinner.style.transition = '';
      spinner.style.transform = '';
      spinner.style.animation = '';
      spinner.style.animationDelay = (-Math.floor(Math.random() * C.spinSeconds)) + 's';
    }, 650);
  }

  // Returns every piece to the tray and sets it turning, for a fresh session.
  function resetPieces() {
    pieces.forEach(function (record) {
      record.locked = false;
      record.el.classList.remove('locked');
      var spinner = record.spinner;
      spinner.style.animation = '';
      spinner.style.transform = '';
      spinner.style.animationDelay = (-Math.floor(Math.random() * C.spinSeconds)) + 's';
      record.el.style.transition = 'left .6s ease, top .6s ease, transform .6s ease';
      placeElement(record, record.home.x, record.home.y, C.trayScale);
    });
  }

  L.pieces = {
    all: pieces,
    build: buildPieces,
    lock: lockPiece,
    sendHome: sendHome,
    reset: resetPieces,
  };
})();
