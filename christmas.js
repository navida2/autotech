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

  document.addEventListener('DOMContentLoaded', function () {
    addBar();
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
    var star = '<svg class="xmas-star" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L10 14.9l-5.2 2.8 1-5.9L1.5 7.7l5.9-.8z"/></svg>';
    bar.innerHTML = giveawayOn
      ? star + '<b>Christmas Giveaway:</b> come in for repairs or maintenance by Dec 22 and you’re entered to win one of three $100 gift cards. <a href="/contact.html">Book a visit</a>'
      : star + '<b>Happy holidays</b> from our family to yours. Thanks for trusting Auto Tech this year!';
    nav.parentNode.insertBefore(bar, nav);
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
    var flakes = [], w = 0, h = 0, dpr = 1, raf = 0, visible = false;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = host.clientWidth; h = host.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var count = Math.min(90, Math.round(w / 14));
      while (flakes.length < count) flakes.push(flake(true));
      flakes.length = count;
    }
    function flake(anywhere) {
      return {
        x: Math.random() * w,
        y: anywhere ? Math.random() * h : -6,
        r: 1 + Math.random() * 2.2,
        vy: 0.35 + Math.random() * 0.8,
        sway: Math.random() * Math.PI * 2,
        a: 0.45 + Math.random() * 0.45
      };
    }
    function frame() {
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        f.sway += 0.012;
        f.y += f.vy;
        f.x += Math.sin(f.sway) * 0.35;
        if (f.y > h + 6) { flakes[i] = flake(false); continue; }
        ctx.globalAlpha = f.a;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = '#fff';
        ctx.fill();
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
