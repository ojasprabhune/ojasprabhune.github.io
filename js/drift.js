// Bounces the big name off the edges of the window, like the old DVD logo.

(function () {
  // Pixels per second, in each direction. Phones get less, because the name
  // nearly fills the width there and would just rattle side to side.
  var SPEED = 660;
  var PHONE_SPEED = 420;

  var name = document.querySelector('.name');
  var still = matchMedia('(prefers-reduced-motion: reduce)');
  var x, y, dx = 1, dy = 1, last = null;

  function room() {
    return {
      x: Math.max(0, document.documentElement.clientWidth - name.offsetWidth),
      y: Math.max(0, window.innerHeight - name.offsetHeight),
    };
  }

  function place() { name.style.transform = 'translate(' + x + 'px,' + y + 'px)'; }

  // Tells bump.js which wall was hit, where, and how much of the name touched it.
  function bump(wall) {
    var side = wall === 'left' || wall === 'right';
    name.dispatchEvent(new CustomEvent('bump', { detail: {
      wall: wall,
      x: x + name.offsetWidth / 2,
      y: y + name.offsetHeight / 2,
      half: (side ? name.offsetHeight : name.offsetWidth) / 2
    } }));
  }

  function step(now) {
    // Capped, so coming back to the tab after a while doesn't make it jump.
    var moved = last === null ? 0 : (window.innerWidth < 720 ? PHONE_SPEED : SPEED) * Math.min(now - last, 50) / 1000;
    last = now;
    var max = room();
    x += dx * moved;
    y += dy * moved;
    var hits = [];
    if (x <= 0) { x = 0; dx = 1; hits.push('left'); } else if (x >= max.x) { x = max.x; dx = -1; hits.push('right'); }
    if (y <= 0) { y = 0; dy = 1; hits.push('top'); } else if (y >= max.y) { y = max.y; dy = -1; hits.push('bottom'); }
    place();
    if (!still.matches) hits.forEach(bump);
    // People who ask their device for less motion get the name standing still.
    if (!still.matches) requestAnimationFrame(step);
  }

  function start() { last = null; requestAnimationFrame(step); }

  var max = room();
  x = Math.random() * max.x;
  y = Math.random() * max.y;
  if (Math.random() < 0.5) dx = -1;
  if (Math.random() < 0.5) dy = -1;

  // Pages that really do load again (a refresh, or back from a blog) pick the
  // name up where it was. Kept as a share of the window, in case that changed.
  function resume() {
    try {
      var was = JSON.parse(sessionStorage.getItem('drift'));
      if (!was) return;
      var max = room();
      x = was.x * max.x;
      y = was.y * max.y;
      dx = was.dx;
      dy = was.dy;
    } catch (e) {}
  }
  resume();
  place();
  addEventListener('pagehide', function () {
    var max = room();
    try {
      sessionStorage.setItem('drift', JSON.stringify({ x: x / (max.x || 1), y: y / (max.y || 1), dx: dx, dy: dy }));
    } catch (e) {}
  });
  addEventListener('pageshow', function (e) { if (e.persisted) resume(); });
  start();
  still.addEventListener('change', function () { if (!still.matches) start(); });
  // Standing still, it needs one nudge if the window or font changes size.
  addEventListener('resize', function () { if (still.matches) start(); });
  document.fonts.ready.then(function () { if (still.matches) start(); });
})();
