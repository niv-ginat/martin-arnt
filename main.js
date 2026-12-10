/* Martin Arnt — scroll-linked motion.
   Every effect below is computed from the current scroll position, so it plays forward
   going down and rewinds going up. */
(function () {
  var doc = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.getElementById('yr').textContent = new Date().getFullYear();

  // Letter stagger for the logo
  document.querySelectorAll('.logo__row').forEach(function (row) {
    Array.prototype.forEach.call(row.children, function (s, i) { s.style.setProperty('--i', i + (row.classList.contains('logo__row--b') ? 4 : 0)); });
  });

  // Split the pull quote into words; "French roots" gets the brass colour
  var pull = document.querySelector('.pull p');
  var words = [];
  if (pull) {
    var text = pull.textContent.replace(/\s+/g, ' ').trim();
    pull.innerHTML = '';
    text.split(' ').forEach(function (w, i, all) {
      var s = document.createElement('span');
      s.className = 'w' + (/^(French|roots)$/.test(w) ? ' gold' : '');
      s.textContent = w;
      pull.appendChild(s);
      if (i < all.length - 1) pull.appendChild(document.createTextNode(' '));
      words.push(s);
    });
  }

  if (reduce) { words.forEach(function (w) { w.classList.add('on'); }); return; }

  var clamp = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
  var nav = document.querySelector('.nav');
  var hero = document.querySelector('[data-track]');
  var marquee = document.querySelector('[data-marquee] .marquee__track');
  var reveals = Array.prototype.slice.call(document.querySelectorAll('[data-p]'));
  var tiles = Array.prototype.slice.call(document.querySelectorAll('[data-tile]'));
  var counters = Array.prototype.slice.call(document.querySelectorAll('[data-count]'));
  var frame = document.querySelector('[data-frame]');
  var bio = frame.closest('section');
  var pin = document.querySelector('[data-pin]');
  var track = pin.querySelector('.maisons__track');
  var mImgs = Array.prototype.slice.call(track.querySelectorAll('img'));
  var phone = false, travel = 0, ticking = false;

  tiles.forEach(function (t) { t._y = 0; t._s = parseFloat(t.getAttribute('data-speed')) || 0; });

  // Pinned row: the section is as tall as the sideways distance the row has to travel
  function sizePin() {
    phone = window.innerWidth <= 760;
    travel = Math.max(0, track.scrollWidth - window.innerWidth);
    pin.style.height = (window.innerHeight + travel * (phone ? 1.1 : 1) + window.innerHeight * 0.35) + 'px';
  }

  function update() {
    ticking = false;
    var vh = window.innerHeight;

    // Hero
    var hr = hero.getBoundingClientRect();
    var h = clamp(-hr.top / (hr.height - vh));
    hero.style.setProperty('--h', h.toFixed(4));
    nav.classList.toggle('is-on', h > 0.92);

    // Marquee drifts left as you go down, right as you go up
    var mr = marquee.parentNode.getBoundingClientRect();
    if (mr.bottom > 0 && mr.top < vh) {
      var third = marquee.scrollWidth / 3;
      var p = (vh - mr.top) / (vh + mr.height);
      marquee.style.transform = 'translate3d(' + (-(p * third * 0.9) - third * 0.05).toFixed(1) + 'px,0,0)';
    }

    // Plain reveals
    reveals.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.bottom < -vh || r.top > vh * 2) return;
      el.style.setProperty('--r', clamp((vh - r.top) / (vh * 0.34)).toFixed(4));
    });

    // Collage tiles: reveal plus a per-tile drift (measured without the drift, so it never feeds back)
    tiles.forEach(function (t) {
      var r = t.getBoundingClientRect();
      var top = r.top - t._y;
      if (top > vh * 2 || top + r.height < -vh) return;
      t.style.setProperty('--r', clamp((vh - top) / (vh * 0.55)).toFixed(4));
      if (!phone) {
        t._y = -((top + r.height / 2) - vh / 2) * t._s;
        t.style.setProperty('--y', t._y.toFixed(1) + 'px');
      }
    });

    // Pull quote lights up word by word
    if (words.length) {
      var pr = parseFloat(words[0].parentNode.parentNode.style.getPropertyValue('--r')) || 0;
      var lit = Math.round(pr * words.length * 1.1);
      words.forEach(function (w, i) { w.classList.toggle('on', i < lit); });
    }

    // Count-up
    counters.forEach(function (c) {
      var cr = parseFloat(c.closest('[data-p]').style.getPropertyValue('--r')) || 0;
      c.textContent = Math.round(parseInt(c.getAttribute('data-count'), 10) * cr);
    });

    // Bio photo frame: corners grow toward each other over the first stretch of the section, and shrink back on the way up
    var br = bio.getBoundingClientRect();
    var k = clamp((vh * 0.55 - br.top) / (vh * 0.9));
    frame.style.setProperty('--k', (1 - Math.pow(1 - k, 3)).toFixed(4));

    // Maisons: vertical scroll moves the row sideways
    var pr2 = pin.getBoundingClientRect();
    var m = clamp(-pr2.top / (pr2.height - vh));
    pin.style.setProperty('--m', m.toFixed(4));
    track.style.transform = 'translate3d(' + (-m * travel).toFixed(1) + 'px,0,0)';
    mImgs.forEach(function (img, i) {
      var b = img.parentNode.getBoundingClientRect();
      var c = (b.left + b.width / 2) / window.innerWidth - 0.5; // -0.5 … 0.5 across the screen
      img.style.setProperty('--px', (c * -40).toFixed(1) + 'px');
    });
  }

  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () { sizePin(); onScroll(); });
  window.addEventListener('load', function () { sizePin(); update(); });
  mImgs.forEach(function (img) { img.addEventListener('load', function () { sizePin(); onScroll(); }); });
  sizePin();
  update();
})();
