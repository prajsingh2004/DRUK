/* =====================================================================
   DRUK HOMESTAY — main.js
   Navigation, floating action button, owner modal, smooth scroll,
   GSAP scroll reveals, Swiper carousels, gallery lightbox.
   ===================================================================== */

document.addEventListener('DOMContentLoaded', () => {

  /* ---------- 1. NAVBAR scroll state ---------- */
  const nav = document.querySelector('.nav');
  const onScroll = () => {
    if (window.scrollY > 60) nav.classList.add('nav--scrolled');
    else nav.classList.remove('nav--scrolled');
  };
  if (nav) { onScroll(); window.addEventListener('scroll', onScroll, { passive: true }); }

  /* ---------- 2. FULLSCREEN MENU OVERLAY ---------- */
  const overlay = document.querySelector('.overlay-menu');
  const openMenu = document.querySelector('[data-menu-open]');
  const closeMenu = document.querySelector('[data-menu-close]');
  const toggleOverlay = (state) => {
    if (!overlay) return;
    overlay.classList.toggle('open', state);
    document.body.style.overflow = state ? 'hidden' : '';
  };
  openMenu && openMenu.addEventListener('click', () => toggleOverlay(true));
  closeMenu && closeMenu.addEventListener('click', () => toggleOverlay(false));
  overlay && overlay.querySelectorAll('.overlay-nav a').forEach(a =>
    a.addEventListener('click', () => toggleOverlay(false)));

  /* ---------- 3. FLOATING ACTION BUTTON ---------- */
  const fab = document.querySelector('.fab');
  const fabMain = document.querySelector('.fab__main');
  if (fab && fabMain) {
    fabMain.addEventListener('click', (e) => { e.stopPropagation(); fab.classList.toggle('open'); });
    document.addEventListener('click', (e) => {
      if (!fab.contains(e.target)) fab.classList.remove('open');
    });
  }

  /* ---------- 4. OWNER PROFILE MODAL ---------- */
  const ownerModal = document.querySelector('.owner-modal');
  const ownerTrigger = document.querySelector('[data-owner-open]');
  const ownerClose = document.querySelector('[data-owner-close]');
  const ownerScrim = document.querySelector('.owner-modal__scrim');
  const setOwner = (state) => {
    if (!ownerModal) return;
    ownerModal.classList.toggle('open', state);
    document.body.style.overflow = state ? 'hidden' : '';
  };
  ownerTrigger && ownerTrigger.addEventListener('click', () => setOwner(true));
  ownerClose && ownerClose.addEventListener('click', () => setOwner(false));
  ownerScrim && ownerScrim.addEventListener('click', () => setOwner(false));

  /* ---------- 4b. BOOKING SHEET (full-screen modal) ---------- */
  const bookSheet = document.querySelector('.book-sheet');
  const setBook = (state) => {
    if (!bookSheet) return;
    bookSheet.classList.toggle('open', state);
    bookSheet.setAttribute('aria-hidden', state ? 'false' : 'true');
    document.body.style.overflow = state ? 'hidden' : '';
    if (state && fab) fab.classList.remove('open');
  };
  document.querySelectorAll('[data-book-open]').forEach(b =>
    b.addEventListener('click', (e) => { e.preventDefault(); setBook(true); }));
  document.querySelectorAll('[data-book-close]').forEach(b =>
    b.addEventListener('click', () => setBook(false)));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { setOwner(false); setBook(false); toggleOverlay(false); closeLightbox(); }
  });

  /* ---------- 5. LENIS SMOOTH SCROLL ---------- */
  let lenis = null;
  if (window.Lenis && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    lenis = new Lenis({ duration: 1.15, easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
    function raf(time){ lenis.raf(time); requestAnimationFrame(raf); }
    requestAnimationFrame(raf);
  }

  /* ---------- 6. GSAP SCROLL REVEALS + PARALLAX ---------- */
  if (window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
    if (lenis) lenis.on('scroll', ScrollTrigger.update);

    // staggered text/element reveals
    gsap.utils.toArray('.reveal').forEach(el => {
      gsap.to(el, {
        opacity: 1, y: 0, duration: 1.1, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 88%' }
      });
    });
    // image curtain reveals
    gsap.utils.toArray('.reveal-img').forEach(el => {
      gsap.to(el, {
        clipPath: 'inset(0 0 0% 0)', duration: 1.4, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 85%' }
      });
    });
    // subtle parallax on flagged media
    gsap.utils.toArray('[data-parallax]').forEach(el => {
      const inner = el.querySelector('.parallax-inner') || el;
      gsap.fromTo(inner, { yPercent: -8 }, {
        yPercent: 8, ease: 'none',
        scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true }
      });
    });
    // hero text on load
    gsap.from('[data-hero-stagger] > *', {
      opacity: 0, y: 36, duration: 1.2, ease: 'power3.out', stagger: 0.12, delay: 0.3
    });
  }

  /* ---------- 7. SWIPER ROOM CAROUSELS ---------- */
  if (window.Swiper) {
    document.querySelectorAll('.room__carousel .swiper').forEach((el) => {
      const root = el.closest('.room');
      new Swiper(el, {
        loop: true, speed: 800, grabCursor: true,
        navigation: {
          nextEl: root.querySelector('.room__next'),
          prevEl: root.querySelector('.room__prev'),
        },
        on: {
          slideChange: function () {
            const c = root.querySelector('.room__count .cur');
            if (c) c.textContent = String(this.realIndex + 1).padStart(2, '0');
          }
        }
      });
    });
  }

  /* ---------- 8. GALLERY FILTER + LIGHTBOX ---------- */
  const galleryToggle = document.querySelectorAll('.gallery-toggle button');
  const masonry = document.querySelector('.masonry');
  galleryToggle.forEach(btn => btn.addEventListener('click', () => {
    galleryToggle.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const filter = btn.dataset.filter;
    masonry && masonry.querySelectorAll('.masonry__item').forEach(item => {
      const show = filter === 'all' || item.dataset.type === filter;
      item.style.display = show ? '' : 'none';
    });
    if (window.ScrollTrigger) ScrollTrigger.refresh();
  }));

  const lightbox = document.querySelector('.lightbox');
  const lbContent = document.querySelector('.lightbox__content');
  let lbItems = [], lbIndex = 0;
  const renderLb = () => {
    if (!lbContent) return;
    const it = lbItems[lbIndex];
    lbContent.innerHTML = it.type === 'video'
      ? `<video src="${it.src}" controls autoplay playsinline></video>`
      : `<img src="${it.src}" alt="">`;
  };
  const openLightbox = (items, idx) => {
    if (!lightbox) return;
    lbItems = items; lbIndex = idx; renderLb();
    lightbox.classList.add('open'); document.body.style.overflow = 'hidden';
  };
  function closeLightbox(){
    if (!lightbox) return;
    lightbox.classList.remove('open'); document.body.style.overflow = '';
    if (lbContent) lbContent.innerHTML = '';
  }
  if (masonry) {
    const items = [...masonry.querySelectorAll('.masonry__item')].map(el => ({
      src: el.dataset.full || el.querySelector('img,video')?.getAttribute('src'),
      type: el.dataset.type === 'video' ? 'video' : 'image'
    }));
    masonry.querySelectorAll('.masonry__item').forEach((el, i) =>
      el.addEventListener('click', () => openLightbox(items, i)));
  }
  lightbox && lightbox.querySelector('.lightbox__close').addEventListener('click', closeLightbox);
  lightbox && lightbox.querySelector('.lightbox__prev').addEventListener('click', () => {
    lbIndex = (lbIndex - 1 + lbItems.length) % lbItems.length; renderLb();
  });
  lightbox && lightbox.querySelector('.lightbox__next').addEventListener('click', () => {
    lbIndex = (lbIndex + 1) % lbItems.length; renderLb();
  });
  lightbox && lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });

  /* ---------- 9. NEWSLETTER (front-end only stub) ---------- */
  document.querySelectorAll('[data-newsletter]').forEach(form => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = form.querySelector('input');
      form.innerHTML = '<span style="padding:1rem 1.2rem;font-size:.85rem;letter-spacing:.06em;">Thank you — you are on the list.</span>';
    });
  });
});
