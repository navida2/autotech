/* =========================
   OPEN-NOW STATUS
   Uses the shop's own time zone, so it is right wherever the visitor is.
========================= */
(function () {
  const HOURS = { 0: null, 1: [8, 17], 2: [8, 17], 3: [8, 17], 4: [8, 17], 5: [8, 17], 6: [8, 14] };
  const DAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const statuses = document.querySelectorAll('[data-status]');
  const hourRows = document.querySelectorAll('[data-hours] li');
  if (!statuses.length && !hourRows.length) return;

  const fmt = h => (h % 12 || 12) + (h < 12 ? ' AM' : ' PM');

  function shopNow() {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/Los_Angeles', weekday: 'short', hour: 'numeric', minute: 'numeric', hour12: false
    }).formatToParts(new Date());
    const o = {};
    parts.forEach(p => { o[p.type] = p.value; });
    return { day: DAY.indexOf(o.weekday), hour: (+o.hour % 24) + (+o.minute) / 60 };
  }

  function nextOpen(day) {
    for (let i = 1; i <= 7; i++) {
      const d = (day + i) % 7;
      if (HOURS[d]) return (i === 1 ? 'tomorrow' : DAY[d]) + ' ' + fmt(HOURS[d][0]);
    }
  }

  function update() {
    const t = shopNow();
    const h = HOURS[t.day];
    const open = !!h && t.hour >= h[0] && t.hour < h[1];
    let text;
    if (open) text = 'Open now · closes ' + fmt(h[1]);
    else if (h && t.hour < h[0]) text = 'Closed · opens ' + fmt(h[0]);
    else text = 'Closed · opens ' + nextOpen(t.day);

    statuses.forEach(el => {
      el.classList.toggle('is-open', open);
      el.querySelector('.status-text').textContent = text;
    });
    hourRows.forEach(li => {
      li.classList.toggle('is-today', li.dataset.days.split(',').includes(String(t.day)));
    });
  }

  update();
  setInterval(update, 60000);
})();

/* =========================
   MOBILE MENU
========================= */
(function () {
  const nav = document.getElementById('topnav');
  const btn = document.getElementById('menuBtn');
  if (!nav || !btn) return;

  btn.addEventListener('click', function () {
    const open = nav.classList.toggle('open');
    btn.setAttribute('aria-expanded', open);
    btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    btn.querySelector('use').setAttribute('href', '/images/icons.svg#' + (open ? 'x' : 'menu'));
  });
})();

/* =========================
   PROMO POPUP
   Shows the promo photo once per visit, shortly after the page loads.
========================= */
(function () {
  const overlay = document.getElementById('promoPopup');
  if (!overlay) return;

  let alreadyShown = false;
  try { alreadyShown = !!sessionStorage.getItem('promoShown'); } catch (e) {}

  let lastFocus = null;

  // Any element with data-open-promo reopens the popup on demand
  document.addEventListener('click', function (e) {
    const trigger = e.target.closest('[data-open-promo]');
    if (!trigger) return;
    e.preventDefault();
    openPopup();
  });

  function openPopup() {
    try { sessionStorage.setItem('promoShown', '1'); } catch (e) {}
    lastFocus = document.activeElement;
    overlay.hidden = false;
    requestAnimationFrame(function () {
      overlay.classList.add('active');
      overlay.querySelector('.popup-close').focus();
    });
    document.addEventListener('keydown', onKey);
  }

  function closePopup() {
    overlay.classList.remove('active');
    document.removeEventListener('keydown', onKey);
    setTimeout(function () { overlay.hidden = true; }, 300);
    if (lastFocus) lastFocus.focus();
  }

  function onKey(e) { if (e.key === 'Escape') closePopup(); }

  overlay.addEventListener('click', function (e) {
    if (e.target === overlay || e.target.closest('[data-close]')) closePopup();
  });

  // Open a moment after the page has loaded
  function scheduleOpen() { setTimeout(openPopup, 800); }
  if (alreadyShown) return;
  if (document.readyState === 'complete') scheduleOpen();
  else window.addEventListener('load', scheduleOpen);
})();
