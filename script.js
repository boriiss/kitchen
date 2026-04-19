(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const id = link.getAttribute('href');
      if (!id || id === '#') return;
      const target = document.querySelector(id);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  document.querySelectorAll('.faq__question').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq__item');
      const icon = btn.querySelector('.faq__icon');
      if (!item) return;
      item.classList.toggle('faq__item--open');
      if (icon) {
        icon.textContent = item.classList.contains('faq__item--open') ? '−' : '+';
      }
    });
  });

  const gallerySlider = document.getElementById('gallerySlider');
  const galleryDots = document.getElementById('galleryDots');
  const galleryPrev = document.getElementById('galleryPrev');
  const galleryNext = document.getElementById('galleryNext');

  const galleryFiles = [
    'c1.png',
    'c2.png',
    'c3.png',
    'c4.png',
    'c5.png',
    'c6.png',
    'c7.png',
    'c8.png',
    'c9.png',
  ];

  let galleryIndex = 0;
  let galleryAnimating = false;

  function getGalleryColumns() {
    return window.innerWidth < 960 ? 1 : 3;
  }

  function clampGalleryIndex() {
    const columns = getGalleryColumns();
    const maxStart = Math.max(0, galleryFiles.length - columns);
    if (galleryIndex > maxStart) galleryIndex = maxStart;
    if (galleryIndex < 0) galleryIndex = 0;
  }

  function buildGalleryDom() {
    if (!gallerySlider || !galleryDots) return;

    clampGalleryIndex();
    const columns = getGalleryColumns();

    gallerySlider.replaceChildren();
    for (let i = 0; i < columns; i += 1) {
      const idx = galleryIndex + i;
      if (idx < galleryFiles.length) {
        const img = document.createElement('img');
        img.src = `img/${galleryFiles[idx]}`;
        img.alt = `Фото ${idx + 1} из ${galleryFiles.length}`;
        img.className = 'gallery__img';
        img.loading = 'lazy';
        img.decoding = 'async';
        gallerySlider.appendChild(img);
      }
    }

    const dotsCount = galleryFiles.length - columns + 1;
    galleryDots.replaceChildren();
    for (let i = 0; i < dotsCount; i += 1) {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = `gallery__dot${i === galleryIndex ? ' gallery__dot--active' : ''}`;
      dot.setAttribute('aria-label', `Слайд ${i + 1} из ${dotsCount}`);
      if (i === galleryIndex) {
        dot.setAttribute('aria-current', 'true');
      }
      dot.addEventListener('click', () => {
        if (galleryIndex === i) return;
        galleryIndex = i;
        renderGallery(true);
      });
      galleryDots.appendChild(dot);
    }
  }

  function renderGallery(animate) {
    if (!gallerySlider) return;
    const useFade = Boolean(animate) && !prefersReducedMotion;

    if (!useFade) {
      buildGalleryDom();
      return;
    }

    if (galleryAnimating) return;
    galleryAnimating = true;

    let finished = false;
    const completeFadeOut = () => {
      if (finished) return;
      finished = true;
      window.clearTimeout(fallbackTimer);
      gallerySlider.removeEventListener('transitionend', onFadeOutEnd);
      buildGalleryDom();
      gallerySlider.classList.remove('is-fading');
      galleryAnimating = false;
    };

    const onFadeOutEnd = (ev) => {
      if (ev.propertyName !== 'opacity') return;
      completeFadeOut();
    };

    gallerySlider.addEventListener('transitionend', onFadeOutEnd);
    gallerySlider.classList.add('is-fading');

    const fallbackTimer = window.setTimeout(completeFadeOut, 450);
  }

  if (galleryPrev && galleryNext) {
    galleryPrev.addEventListener('click', () => {
      if (galleryIndex <= 0) return;
      galleryIndex -= 1;
      renderGallery(true);
    });
    galleryNext.addEventListener('click', () => {
      const columns = getGalleryColumns();
      const maxStart = Math.max(0, galleryFiles.length - columns);
      if (galleryIndex >= maxStart) return;
      galleryIndex += 1;
      renderGallery(true);
    });
  }

  window.addEventListener('resize', () => {
    renderGallery(false);
  });

  renderGallery(false);

  const bookingForm = document.getElementById('bookingForm');
  const modal = document.getElementById('modal');
  const modalClose = document.getElementById('modalClose');

  if (bookingForm && modal && modalClose) {
    bookingForm.addEventListener('submit', (e) => {
      e.preventDefault();
      modal.classList.add('modal--open');
      bookingForm.reset();
      modalClose.focus();
    });
    modalClose.addEventListener('click', () => {
      modal.classList.remove('modal--open');
    });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.classList.contains('modal--open')) {
        modal.classList.remove('modal--open');
      }
    });
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.classList.remove('modal--open');
    });
  }
})();
