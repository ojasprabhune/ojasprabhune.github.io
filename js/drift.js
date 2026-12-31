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

  function step(now) {
    // Capped, so coming back to the tab after a while doesn't make it jump.
    var moved = last === null ? 0 : (window.innerWidth < 720 ? PHONE_SPEED : SPEED) * Math.min(now - last, 50) / 1000;
    last = now;
    var max = room();
    x += dx * moved;
    y += dy * moved;
    if (x <= 0) { x = 0; dx = 1; } else if (x >= max.x) { x = max.x; dx = -1; }
    if (y <= 0) { y = 0; dy = 1; } else if (y >= max.y) { y = max.y; dy = -1; }
    place();
    // People who ask their device for less motion get the name standing still.
    if (!still.matches) requestAnimationFrame(step);
  }

  function start() { last = null; requestAnimationFrame(step); }

  var max = room();
  x = Math.random() * max.x;
  y = Math.random() * max.y;
  if (Math.random() < 0.5) dx = -1;
  if (Math.random() < 0.5) dy = -1;
  start();
  still.addEventListener('change', function () { if (!still.matches) start(); });
  // Standing still, it needs one nudge if the window or font changes size.
  addEventListener('resize', function () { if (still.matches) start(); });
  document.fonts.ready.then(function () { if (still.matches) start(); });
})();
