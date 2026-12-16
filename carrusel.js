(() => {
  document.querySelectorAll('[data-gallery]').forEach((gallery) => {
    const viewport = gallery.querySelector('.cau-gallery__viewport');
    const slides = [...gallery.querySelectorAll('.cau-gallery__slide')];
    const controls = gallery.querySelector('[data-gallery-controls]');
    const previous = gallery.querySelector('[data-gallery-prev]');
    const next = gallery.querySelector('[data-gallery-next]');
    const status = gallery.querySelector('[data-gallery-status]');
    const thumbnails = [...gallery.querySelectorAll('[data-gallery-index]')];
    if (!viewport || slides.length < 2 || !controls) return;

    let active = 0;
    let requested = 0;
    let scrollTimer;
    const update = (index) => {
      active = Math.max(0, Math.min(slides.length - 1, index));
      requested = active;
      previous.disabled = active === 0;
      next.disabled = active === slides.length - 1;
      status.textContent = `Fotografia ${active + 1} de ${slides.length}`;
      thumbnails.forEach((button, i) => button.setAttribute('aria-pressed', String(i === active)));
    };
    const goTo = (index) => {
      requested = Math.max(0, Math.min(slides.length - 1, index));
      viewport.scrollTo({
        left: requested * viewport.clientWidth,
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
      });
    };
    previous.addEventListener('click', () => goTo(requested - 1));
    next.addEventListener('click', () => goTo(requested + 1));
    thumbnails.forEach((button) => {
      button.addEventListener('click', () => goTo(Number(button.dataset.galleryIndex)));
    });
    viewport.addEventListener('keydown', (event) => {
      const positions = { ArrowLeft: requested - 1, ArrowRight: requested + 1, Home: 0, End: slides.length - 1 };
      if (!(event.key in positions)) return;
      event.preventDefault();
      goTo(positions[event.key]);
    });
    const settle = () => update(Math.round(viewport.scrollLeft / viewport.clientWidth));
    viewport.addEventListener('scroll', () => {
      clearTimeout(scrollTimer);
      scrollTimer = setTimeout(settle, 120);
    }, { passive: true });
    viewport.addEventListener('scrollend', settle);
    new ResizeObserver(() => {
      viewport.scrollTo({ left: active * viewport.clientWidth, behavior: 'instant' });
    }).observe(viewport);
    update(0);
    controls.hidden = false;
  });
})();
