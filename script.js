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

  // Instagram reels to rotate through - add new ones here
  const REELS = [
    'DXiAAQMkhFP',
    'DZao_ZEy8lY'
  ];

  // Pick the next reel in the rotation, remembered across visits
  function nextReel() {
    let i = parseInt(localStorage.getItem('promoReelIndex'), 10);
    if (isNaN(i) || i < 0 || i >= REELS.length) i = 0;
    const id = REELS[i];
    localStorage.setItem('promoReelIndex', (i + 1) % REELS.length);
    return id;
  }

  // Show once per session
  if (!sessionStorage.getItem('promoShown')) {
    setTimeout(() => {
      const id = nextReel();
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
