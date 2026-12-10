/* Martin Arnt — scroll-linked animations.
   Every effect is a pure function of scroll position, so it plays forward going down
   and rewinds going up. */
(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.getElementById('yr').textContent = new Date().getFullYear();

  // Stagger index for the logo letters
  var i = 0;
  document.querySelectorAll('.logo__word span').forEach(function (s) { s.style.setProperty('--i', i++); });

  // ── Cascade: distribute photos into columns (3 on desktop, 2 on phones)
  var grid = document.getElementById('cascade');
  var shots = Array.prototype.slice.call(grid.querySelectorAll('.shot'));
  var cols = [], colCount = 0;
  var speeds = [-0.06, 0.1, -0.02]; // parallax per column, fraction of viewport height

  function layout() {
    var n = window.innerWidth < 760 ? 2 : 3;
    if (n === colCount) return;
    colCount = n;
    grid.style.setProperty('--cols', n);
    grid.innerHTML = '';
    cols = [];
    var heights = [];
    for (var c = 0; c < n; c++) {
      var col = document.createElement('div');
      col.className = 'cascade__col';
      grid.appendChild(col);
      cols.push(col);
      heights.push(c === 1 ? 0.3 : 0); // the offset middle column starts "taller"
    }
    // Shortest-column-first keeps columns balanced
    shots.forEach(function (fig) {
      var img = fig.querySelector('img');
      var ratio = img.getAttribute('height') / img.getAttribute('width');
      var k = heights.indexOf(Math.min.apply(null, heights));
      cols[k].appendChild(fig);
      heights[k] += ratio + 0.06;
    });
  }
  layout();

  if (reduce) return;

  var hero = document.querySelector('[data-track]');
  var reveals = Array.prototype.slice.call(document.querySelectorAll('[data-p]'));
  var clamp = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
  var ticking = false;

  function update() {
    ticking = false;
    var vh = window.innerHeight;

    // Hero: 0 at the top, 1 once the track has scrolled past
    var hr = hero.getBoundingClientRect();
    var h = clamp(-hr.top / (hr.height - vh));
    hero.style.setProperty('--h', h.toFixed(4));

    // Reveals: 0 when the top edge sits at the bottom of the screen, 1 when it is ~30% up
    reveals.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.bottom < -vh || r.top > vh * 2) return;
      el.style.setProperty('--r', clamp((vh - r.top) / (vh * 0.32)).toFixed(4));
    });

    shots.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.bottom < -vh || r.top > vh * 2) return;
      el.style.setProperty('--r', clamp((vh - r.top) / (vh * 0.45)).toFixed(4));
    });

    // Cascade parallax: columns drift at different speeds while the section is on screen
    var g = grid.getBoundingClientRect();
    if (g.bottom > -vh && g.top < vh * 2) {
      var p = (vh - g.top) / (vh + g.height) - 0.5; // -0.5 … 0.5
      cols.forEach(function (col, c) {
        col.style.transform = 'translate3d(0,' + (p * speeds[c] * vh * 2).toFixed(1) + 'px,0)';
      });
    }
  }

  function onScroll() {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () { layout(); onScroll(); });
  window.addEventListener('load', onScroll);
  update();
})();
