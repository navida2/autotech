/* =========================
   PROMO POPUP
========================= */
(function () {
  const overlay = document.getElementById('promoPopup');
  if (!overlay) return;

  const closeBtn = document.getElementById('popupClose');
  const closeBtnBottom = document.getElementById('popupCloseBottom');
  const reelFrame = document.getElementById('popupReelFrame');
  const igLink = document.getElementById('popupIgLink');

  // Instagram reels to pick randomly from - add new ones here
  const REELS = [
    'DXiAAQMkhFP',
    'DZao_ZEy8lY'
  ];

  // Pick a random reel, different from last time when possible
  function randomReel() {
    const last = localStorage.getItem('promoReelId');
    let pool = REELS;
    if (REELS.length > 1) pool = REELS.filter(id => id !== last);
    const id = pool[Math.floor(Math.random() * pool.length)];
    localStorage.setItem('promoReelId', id);
    return id;
  }

  // Show once per session
  if (!sessionStorage.getItem('promoShown')) {
    setTimeout(() => {
      const id = randomReel();
      if (reelFrame) reelFrame.src = 'https://www.instagram.com/reel/' + id + '/embed/';
      if (igLink) igLink.href = 'https://www.instagram.com/reel/' + id + '/';
      overlay.classList.add('active');
      sessionStorage.setItem('promoShown', '1');
    }, 900);
  }

  function closePopup() {
    overlay.classList.remove('active');
  }

  closeBtn.addEventListener('click', closePopup);
  if (closeBtnBottom) closeBtnBottom.addEventListener('click', function (e) { e.preventDefault(); closePopup(); });

  overlay.addEventListener('click', function (e) {
    if (e.target === overlay) closePopup();
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closePopup();
  });
})();

/* =========================
   SCROLL FADE-IN ANIMATIONS
========================= */
(function () {
  const targets = document.querySelectorAll('.fade-in-up');
  if (!targets.length) return;

  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        // Stagger children if the element has data-stagger
        if (entry.target.dataset.stagger) {
          Array.from(entry.target.children).forEach(function (child, i) {
            child.style.transitionDelay = (i * 80) + 'ms';
            child.classList.add('visible');
          });
        }
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  targets.forEach(function (el) { observer.observe(el); });
})();
