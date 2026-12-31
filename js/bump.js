// What happens when the big name hits a wall: the wall wobbles like a guitar
// string, a few lines shoot off it, faint white waves spread out from the spot,
// and it plays a soft note. drift.js says when. Clicking the name plucks it too.
// To take all of this out, delete this file and the lines that load it.

(function () {
  var VOLUME = 0.09;
  var BLUE = '91,124,255';
  var WAVES = 0.09;      // how bright the white waves are. 0 takes them out.
  var RIPPLES = 2;       // how many rings each hit makes
  var GAP = 450;         // time between one ring and the next. Smaller = closer together.
  var WAVE_LIFE = 2400;  // how long they last, in thousandths of a second

  // Five notes that sound fine in any order, over two octaves. Where on the wall
  // the name hits picks the note.
  var NOTES = [220, 261.63, 293.66, 329.63, 392, 440, 523.25, 587.33, 659.25, 783.99];

  var name = document.querySelector('.name');
  var canvas = document.createElement('canvas');
  var pen = canvas.getContext('2d');
  canvas.className = 'bumps';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);

  // Each letter gets its own box, so a pluck can shake them one by one.
  var letters = [], pluck = null;
  var words = name.textContent;
  name.setAttribute('aria-label', words);
  name.textContent = '';
  words.split('').forEach(function (letter) {
    if (letter === ' ') { name.appendChild(document.createTextNode(' ')); return; }
    var box = document.createElement('span');
    box.textContent = letter;
    box.setAttribute('aria-hidden', 'true');
    name.appendChild(box);
    letters.push(box);
  });

  var hits = [], drawing = false, width, height, last = null;

  function fit() {
    var sharp = Math.min(devicePixelRatio || 1, 2);
    width = document.documentElement.clientWidth;
    height = window.innerHeight;
    canvas.width = width * sharp;
    canvas.height = height * sharp;
    pen.setTransform(sharp, 0, 0, sharp, 0, 0);
  }
  addEventListener('resize', fit);
  addEventListener('newpage', fit);
  fit();

  name.addEventListener('bump', function (e) {
    var hit = e.detail;
    hit.at = performance.now();
    // Two walls at nearly the same moment is the corner everybody waits for.
    hit.corner = !!last && last.wall !== hit.wall && hit.at - last.at < 90;
    hit.rays = [];
    var count = hit.corner ? 26 : 9;
    for (var i = 0; i < count; i++) {
      var spot = (i + 0.5) / count * 2 - 1;
      hit.rays.push({
        from: spot * hit.half * 0.8,
        lean: spot * 0.9 + (Math.random() - 0.5) * 0.3,
        far: (hit.corner ? 150 : 60) * (0.5 + Math.random() * 0.8),
        long: 8 + Math.random() * 18
      });
    }
    last = hit;
    show(hit);
  });

  function show(hit) {
    hits.push(hit);
    if (!drawing) { drawing = true; requestAnimationFrame(draw); }
    play(hit);
  }

  // The name sits behind everything and moves fast, so a near miss counts.
  addEventListener('pointerdown', function (e) {
    if (e.button || e.target.closest('a, button')) return;
    var box = name.getBoundingClientRect(), near = 24;
    if (e.clientX < box.left - near || e.clientX > box.right + near ||
        e.clientY < box.top - near || e.clientY > box.bottom + near) return;
    first(e);
    var hit = { wall: 'name', x: e.clientX, y: e.clientY, at: performance.now(), rays: [] };
    for (var i = 0; i < 16; i++) {
      hit.rays.push({
        angle: (i + Math.random() * 0.7) / 16 * Math.PI * 2,
        far: 50 + Math.random() * 70,
        long: 8 + Math.random() * 18
      });
    }
    pluck = {
      at: hit.at,
      size: box.height * 0.2,
      // How far each letter is from the finger, in letter heights.
      away: letters.map(function (letter) {
        var b = letter.getBoundingClientRect();
        return Math.abs((b.left + b.right) / 2 - e.clientX) / box.height;
      })
    };
    show(hit);
  });

  // The shake starts under the finger and runs out to both ends of the name.
  function shake(now) {
    if (!pluck) return;
    var t = (now - pluck.at) / 1000;
    if (t > 1.3) pluck = null;
    letters.forEach(function (letter, i) {
      if (!pluck) { letter.style.transform = ''; return; }
      var since = t - pluck.away[i] * 0.05;
      var move = since <= 0 ? 0 : pluck.size * Math.exp(-4 * since - pluck.away[i] * 0.25) * Math.sin(since * 48);
      letter.style.transform = 'translateY(' + move.toFixed(2) + 'px) rotate(' + (move * 0.25).toFixed(2) + 'deg)';
    });
  }

  // Round ripples, like a pond from above, made of loose white dots that land
  // somewhere new every frame, like static on an old screen.
  function waves(hit, now) {
    var x = hit.wall === 'left' ? 0 : hit.wall === 'right' ? width : hit.x;
    var y = hit.wall === 'top' ? 0 : hit.wall === 'bottom' ? height : hit.y;
    for (var ring = 0; ring < RIPPLES; ring++) {
      var t = (now - hit.at - ring * GAP) / (WAVE_LIFE - (RIPPLES - 1) * GAP);
      if (t <= 0 || t >= 1) continue;
      var size = 12 + 118 * t;
      pen.fillStyle = 'rgba(255,255,255,' + WAVES * Math.sin(Math.PI * Math.sqrt(t)) + ')';
      for (var i = 0, dots = 300 + size * 10; i < dots; i++) {
        var angle = Math.random() * Math.PI * 2;
        // Thickest in the middle and thinning out both ways, wider as it goes.
        var r = size + (Math.random() + Math.random() + Math.random() - 1.5) * (9 + 15 * t);
        pen.fillRect(x + Math.cos(angle) * r, y + Math.sin(angle) * r, 1.5, 1.5);
      }
    }
  }

  // Turns "along the wall, away from the wall" into a place on the screen.
  function spot(hit, along, away) {
    if (hit.wall === 'left') return [away, hit.y + along];
    if (hit.wall === 'right') return [width - away, hit.y + along];
    if (hit.wall === 'top') return [hit.x + along, away];
    return [hit.x + along, height - away];
  }

  // The string, bright where it was hit and gone at both ends.
  function string(hit, t, fade) {
    var reach = hit.half * 1.7 + 60;
    var swing = (hit.corner ? 26 : 13) * Math.exp(-4.5 * t) * Math.cos(t * 50);

    pen.lineWidth = 1.5;
    var a = spot(hit, -reach, 0), b = spot(hit, reach, 0);
    var glow = pen.createLinearGradient(a[0], a[1], b[0], b[1]);
    glow.addColorStop(0, 'rgba(' + BLUE + ',0)');
    glow.addColorStop(0.5, 'rgba(' + BLUE + ',' + 0.9 * fade + ')');
    glow.addColorStop(1, 'rgba(' + BLUE + ',0)');
    pen.strokeStyle = glow;
    pen.beginPath();
    for (var i = 0; i <= 48; i++) {
      var u = i / 24 - 1;
      var p = spot(hit, u * reach, 2 + Math.abs(swing) * Math.pow(Math.cos(u * Math.PI / 2), 2));
      pen.lineTo(p[0], p[1]);
    }
    pen.stroke();
  }

  function draw(now) {
    pen.clearRect(0, 0, width, height);
    shake(now);
    hits = hits.filter(function (hit) { return now - hit.at < WAVE_LIFE; });
    // All the white first, so the blue is always on top of it.
    if (WAVES) hits.forEach(function (hit) { waves(hit, now); });
    hits.forEach(function (hit) {
      if (now - hit.at > 900) return;
      var t = Math.max(0, (now - hit.at) / 900);
      var fade = Math.pow(1 - t, 2);
      if (hit.wall !== 'name') string(hit, t, fade);

      // The lines: fast at first, then they slow down and shrink to nothing.
      var out = 1 - Math.pow(1 - Math.min(1, t * 1.6), 3);
      var left = Math.max(0, 1 - t * 1.6);
      pen.lineWidth = 1;
      pen.strokeStyle = 'rgba(' + BLUE + ',' + 0.75 * left + ')';
      pen.beginPath();
      hit.rays.forEach(function (ray) {
        var near = 6 + ray.far * out, end = near + ray.long * left;
        if (hit.wall === 'name') {
          pen.moveTo(hit.x + Math.cos(ray.angle) * near, hit.y + Math.sin(ray.angle) * near);
          pen.lineTo(hit.x + Math.cos(ray.angle) * end, hit.y + Math.sin(ray.angle) * end);
          return;
        }
        var from = spot(hit, ray.from + ray.lean * near, near);
        var to = spot(hit, ray.from + ray.lean * end, end);
        pen.moveTo(from[0], from[1]);
        pen.lineTo(to[0], to[1]);
      });
      pen.stroke();
    });
    // Nothing left to draw, so stop until the next hit.
    drawing = hits.length > 0;
    if (drawing) requestAnimationFrame(draw);
  }


  // The sound. The switch says what was chosen, and it is remembered. Browsers
  // still keep a page silent until the first click or key press on it.

  var Audio = window.AudioContext || window.webkitAudioContext;
  var audio = null, out = null, on = true;
  try { on = localStorage.getItem('sound') !== 'off'; } catch (e) {}

  var button = document.createElement('button');
  button.className = 'sound';
  if (Audio) document.body.appendChild(button);

  function label() { button.textContent = on ? 'sound on' : 'sound off'; }
  function wake() {
    if (!Audio || !on) return;
    if (!audio) build();
    if (audio.state !== 'running') audio.resume();
    try { sessionStorage.setItem('heard', '1'); } catch (e) {}
  }
  label();

  button.addEventListener('click', function () {
    on = !on;
    label();
    wake();
    try { localStorage.setItem('sound', on ? 'on' : 'off'); } catch (e) {}
  });
  function first(e) { if (e.target !== button) wake(); }
  addEventListener('click', first);
  addEventListener('keydown', first);
  // Some browsers let it carry on after a real page load, so it is worth asking.
  try { if (sessionStorage.getItem('heard')) wake(); } catch (e) {}

  // Everything goes through a filter that takes the harsh edge off, plus a
  // quiet echo.
  function build() {
    audio = new Audio();
    out = audio.createGain();
    var soft = audio.createBiquadFilter(), echo = audio.createDelay(1);
    var again = audio.createGain(), wet = audio.createGain();
    out.gain.value = VOLUME;
    soft.type = 'lowpass';
    soft.frequency.value = 2400;
    echo.delayTime.value = 0.21;
    again.gain.value = 0.35;
    wet.gain.value = 0.4;
    out.connect(soft);
    soft.connect(audio.destination);
    soft.connect(echo);
    echo.connect(again);
    again.connect(echo);
    echo.connect(wet);
    wet.connect(audio.destination);
  }

  function voice(type, pitch, loud, when, long) {
    var tone = audio.createOscillator(), env = audio.createGain();
    tone.type = type;
    // Starts an octave up for a blink, which is the video game part of it.
    tone.frequency.setValueAtTime(pitch * 2, when);
    tone.frequency.setValueAtTime(pitch, when + 0.028);
    env.gain.setValueAtTime(0.0001, when);
    env.gain.exponentialRampToValueAtTime(loud, when + 0.006);
    env.gain.exponentialRampToValueAtTime(0.0001, when + long);
    tone.connect(env);
    env.connect(out);
    tone.start(when);
    tone.stop(when + long + 0.02);
  }

  function play(hit) {
    if (!on || !audio) return;
    if (audio.state !== 'running') {
      // The very first click is still waking the sound up. Too late is worse than never.
      if (hit.wall === 'name' && !hit.waited) audio.resume().then(function () { hit.waited = true; if (performance.now() - hit.at < 300) play(hit); });
      return;
    }
    var side = hit.wall === 'left' || hit.wall === 'right';
    var along = side ? 1 - hit.y / height : hit.x / width;
    var i = Math.min(NOTES.length - 1, Math.max(0, Math.floor(along * NOTES.length)));
    var now = audio.currentTime;
    // A pluck is two notes, the second one higher, and rings for longer.
    if (hit.wall === 'name') {
      voice('triangle', NOTES[i], 0.9, now, 0.8);
      voice('triangle', NOTES[i] * 1.5, 0.6, now + 0.07, 0.9);
      voice('square', NOTES[i] * 2, 0.06, now + 0.07, 0.12);
      return;
    }
    voice('triangle', NOTES[i], 0.8, now, 0.5);
    voice('square', NOTES[i], 0.1, now, 0.14);
    // A corner runs up the whole scale.
    if (hit.corner) NOTES.slice(3).forEach(function (pitch, n) { voice('triangle', pitch, 0.6, now + 0.07 * (n + 1), 0.6); });
  }
})();
