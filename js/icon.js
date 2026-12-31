// Spins the little loading circle in the browser tab.
// icon.png is the still version, for browsers that don't let a page move it.

(function () {
  var link = document.querySelector('link[rel="icon"]');
  if (!link || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var FRAMES = 20;
  var MS_PER_FRAME = 60;

  // Every frame is drawn once, up front, and then only swapped.
  var canvas = document.createElement('canvas');
  canvas.width = canvas.height = 64;
  var pen = canvas.getContext('2d');
  var frames = [];
  for (var i = 0; i < FRAMES; i++) {
    var turn = (i / FRAMES) * Math.PI * 2 - Math.PI / 2;
    pen.fillStyle = '#000';
    pen.fillRect(0, 0, 64, 64);
    pen.lineWidth = 9;
    pen.lineCap = 'round';
    circle('#14266b', 0, Math.PI * 2);
    circle('#5b7cff', turn, turn + Math.PI * 0.6);
    frames.push(canvas.toDataURL('image/png'));
  }

  function circle(color, from, to) {
    pen.strokeStyle = color;
    pen.beginPath();
    pen.arc(32, 32, 22, from, to);
    pen.stroke();
  }

  var at = 0;
  function next() {
    at = (at + 1) % FRAMES;
    link.href = frames[at];
  }

  // Some browsers (Search on Mac) only look for a new icon after the tag has
  // changed and then sat still, so it is touched once and left alone briefly.
  link.href = link.href;
  setTimeout(function () {
    // Browsers slow a page's own timer to a crawl once you switch tabs, which is
    // when the icon is most of what you see. A worker's timer keeps going.
    try {
      var code = 'setInterval(function () { postMessage(0); }, ' + MS_PER_FRAME + ');';
      new Worker(URL.createObjectURL(new Blob([code]))).onmessage = next;
    } catch (e) {
      setInterval(next, MS_PER_FRAME);
    }
  }, 1500);
})();
