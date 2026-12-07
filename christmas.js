/* =========================================================
   Seasonal theme: Christmas
   Loaded in <head> so the theme class is set before first paint
   (no flash of the regular theme). Turns itself on and off by date.
   ========================================================= */
(function () {
  // Season window, in the shop's time zone. Months are 1-12.
  var SEASON = { start: [11, 28], end: [1, 1] };   // Nov 28 – Jan 1
  var GIVEAWAY_END = [12, 22];                     // last day to enter

  function shopDate() {
    var p = {};
    new Intl.DateTimeFormat('en-US', { timeZone: 'America/Los_Angeles', month: 'numeric', day: 'numeric' })
      .formatToParts(new Date()).forEach(function (x) { p[x.type] = +x.value; });
    return [p.month, p.day];
  }
  function cmp(a, b) { return a[0] - b[0] || a[1] - b[1]; }

  var today = shopDate();
  var inSeason = cmp(SEASON.start, SEASON.end) > 0
    ? cmp(today, SEASON.start) >= 0 || cmp(today, SEASON.end) <= 0   // wraps over New Year
    : cmp(today, SEASON.start) >= 0 && cmp(today, SEASON.end) <= 0;
  if (!inSeason) return;

  document.documentElement.classList.add('xmas');
  var giveawayOn = today[0] === 12 && cmp(today, GIVEAWAY_END) <= 0;
  var STAR_SVG = '<svg class="xmas-star" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L10 14.9l-5.2 2.8 1-5.9L1.5 7.7l5.9-.8z"/></svg>';

  document.addEventListener('DOMContentLoaded', function () {
    addBar();
    addHeroChip();
    addFooterNote();
    document.querySelectorAll('.hero, .page-hero').forEach(addSnow);
  });

  /* ---------- Announcement bar ---------- */
  function addBar() {
    var nav = document.getElementById('topnav');
    if (!nav) return;
    var bar = document.createElement('div');
    bar.className = 'xmas-bar';
    bar.setAttribute('role', 'note');
    bar.innerHTML = giveawayOn
      ? '<p>' + STAR_SVG + '<b>Christmas Giveaway</b> · Service your car by Dec 22 for a chance to win one of three $100 gift cards</p><a href="https://calendar.google.com/calendar/appointments/schedules/AcZssZ3tMew4-Xx1PrBWq_5hpeet3kzyon5jjxOlLIustRiNulAa8hkGm3tvKrdaL33B3f98LpLAB7VQ?gv=true" target="_blank" rel="noopener">Book a visit</a>'
      : '<p>' + STAR_SVG + '<b>Happy holidays</b> from our family to yours. Thanks for trusting Auto Tech this year!</p>';
    nav.parentNode.insertBefore(bar, nav);
  }

  /* ---------- Giveaway tag on the homepage hero (reopens the photo popup) ---------- */
  function addHeroChip() {
    var content = document.querySelector('.hero-content');
    if (!giveawayOn || !content || !document.getElementById('promoPopup')) return;
    var chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'xmas-chip';
    chip.setAttribute('data-open-promo', '');
    chip.innerHTML = STAR_SVG.replace(' class="xmas-star"', '') + 'Christmas Giveaway: 3 × $100 gift cards';
    content.insertBefore(chip, content.firstChild);
  }

  /* ---------- Footer greeting ---------- */
  function addFooterNote() {
    var copy = document.querySelector('.footer-bottom > span');
    if (!copy) return;
    var note = document.createElement('span');
    note.className = 'xmas-footer-note';
    note.textContent = ' · Merry Christmas & Happy New Year';
    copy.appendChild(note);
  }

  /* ---------- Light snowfall ----------
     Skipped entirely for reduced-motion users; pauses when off screen or
     when the tab is hidden, so it costs nothing while not visible. */
  function addSnow(host) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    var canvas = document.createElement('canvas');
    canvas.className = 'xmas-snow';
    canvas.setAttribute('aria-hidden', 'true');
    host.insertBefore(canvas, host.firstChild);
    var ctx = canvas.getContext('2d');
    var flakes = [], w = 0, h = 0, dpr = 1, raf = 0, visible = false, wind = 0, t = 0;

    // One soft, glowing flake drawn once and stamped for every flake
    var sprite = document.createElement('canvas');
    sprite.width = sprite.height = 32;
    var sctx = sprite.getContext('2d');
    var g = sctx.createRadialGradient(16, 16, 0, 16, 16, 16);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.35, 'rgba(255,255,255,0.85)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    sctx.fillStyle = g;
    sctx.fillRect(0, 0, 32, 32);

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = host.clientWidth; h = host.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var count = Math.min(110, Math.round(w / 11));
      while (flakes.length < count) flakes.push(flake(true));
      flakes.length = count;
    }
    // depth 0 = far (small, slow, faint) … 1 = near (big, faster, brighter)
    function flake(anywhere) {
      var depth = Math.pow(Math.random(), 2);
      var size = 3 + depth * 9;
      return {
        x: Math.random() * (w + 40) - 20,
        y: anywhere ? Math.random() * h : -size,
        s: size,
        vy: 0.3 + depth * 1.1 + Math.random() * 0.2,
        drift: 0.4 + depth * 0.8,
        sway: Math.random() * Math.PI * 2,
        swaySpeed: 0.008 + Math.random() * 0.012,
        a: 0.35 + depth * 0.6
      };
    }
    function frame() {
      t += 0.004;
      wind = Math.sin(t) * 0.35 + Math.sin(t * 2.7) * 0.15;   // gentle gusts
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        f.sway += f.swaySpeed;
        f.y += f.vy;
        f.x += Math.sin(f.sway) * 0.4 + wind * f.drift;
        if (f.y > h + f.s) { flakes[i] = flake(false); continue; }
        if (f.x > w + 20) f.x = -20; else if (f.x < -20) f.x = w + 20;
        ctx.globalAlpha = f.a;
        ctx.drawImage(sprite, f.x - f.s / 2, f.y - f.s / 2, f.s, f.s);
      }
      raf = requestAnimationFrame(frame);
    }
    function run() {
      cancelAnimationFrame(raf);
      if (visible && !document.hidden) raf = requestAnimationFrame(frame);
    }

    resize();
    new ResizeObserver(resize).observe(host);
    new IntersectionObserver(function (e) { visible = e[0].isIntersecting; run(); }).observe(host);
    document.addEventListener('visibilitychange', run);
  }
})();
