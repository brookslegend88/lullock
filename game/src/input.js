// Lullock input: pointer dragging, mouse and touch alike. Picking a piece up
// eases it back to upright and grows it to full size under the pointer; letting
// go near its slot locks it, anywhere else sends it drifting home. Nothing
// can be lost and nothing can fail.
(function () {
  'use strict';
  var L = window.Lullock;
  var C = L.config;

  function readAngle(spinner) {
    try {
      var matrix = window.getComputedStyle(spinner).transform;
      if (!matrix || matrix === 'none') return 0;
      var values = matrix.replace(/^matrix\(|\)$/g, '').split(',').map(Number);
      return Math.atan2(values[1], values[0]) * 180 / Math.PI;
    } catch (err) {
      return 0;
    }
  }

  function pointerPoint(event) {
    var rect = document.getElementById('play').getBoundingClientRect();
    var scale = L.state.scale;
    return {
      x: (event.clientX - rect.left) / scale,
      y: (event.clientY - rect.top) / scale,
    };
  }

  function centreOf(record) {
    return {
      x: parseFloat(record.el.style.left) + C.tileWidth / 2,
      y: parseFloat(record.el.style.top) + C.tileHeight / 2,
    };
  }

  function slotCentre(record) {
    return {
      x: record.slot.x + C.tileWidth / 2,
      y: record.slot.y + C.tileHeight / 2,
    };
  }

  function attach(record) {
    var el = record.el;

    el.addEventListener('pointerdown', function (event) {
      if (!L.state.started || L.state.finished || record.locked) return;
      event.preventDefault();
      try { el.setPointerCapture(event.pointerId); } catch (err) { /* ignore */ }

      // Ease the slow turn back to upright before the drag begins.
      var angle = readAngle(record.spinner);
      record.spinner.style.animation = 'none';
      record.spinner.style.transform = 'rotate(' + angle + 'deg)';
      void record.spinner.offsetWidth; // reflow, so the easing below animates
      record.spinner.style.transition = 'transform .5s ease';
      record.spinner.style.transform = 'rotate(0deg)';

      // Centre the piece under the pointer at full size.
      var point = pointerPoint(event);
      el.style.transition = 'none';
      el.style.transform = 'scale(1)';
      el.style.left = (point.x - C.tileWidth / 2) + 'px';
      el.style.top = (point.y - C.tileHeight / 2) + 'px';
      el.classList.add('dragging');
      record.drag = { id: event.pointerId };
    });

    el.addEventListener('pointermove', function (event) {
      if (!record.drag || record.drag.id !== event.pointerId) return;
      var point = pointerPoint(event);
      el.style.left = (point.x - C.tileWidth / 2) + 'px';
      el.style.top = (point.y - C.tileHeight / 2) + 'px';
    });

    function finishDrag(event) {
      if (!record.drag) return;
      if (event.pointerId !== undefined && record.drag.id !== event.pointerId) return;
      record.drag = null;
      el.classList.remove('dragging');
      var here = centreOf(record);
      var home = slotCentre(record);
      var distance = Math.hypot(here.x - home.x, here.y - home.y);
      if (distance < C.snapDistance) L.pieces.lock(record);
      else L.pieces.sendHome(record);
    }

    el.addEventListener('pointerup', finishDrag);
    el.addEventListener('pointercancel', function () {
      if (!record.drag) return;
      record.drag = null;
      el.classList.remove('dragging');
      L.pieces.sendHome(record);
    });
  }

  L.input = { attach: attach };
})();
