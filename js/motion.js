/* ==========================================================================
   HỆ THỐNG CHUYỂN ĐỘNG ANIME.JS — CỔ VIỆT (60-120FPS COMPOSITOR MOTION)
   Bao gồm: Entrance Choreography, Hero Flavor Spring, Scroll Reveals,
   Hover Mega Menu, Micro-interactions, Flying Cart & Order Success Checkmark
   ========================================================================== */
(function () {
  'use strict';

  const prefersReduced =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function hasAnime() {
    return !prefersReduced && typeof window.anime === 'function';
  }

  /* 1. Thanh tiến trình đọc trang trên đỉnh Header */
  function initScrollProgress() {
    if (document.getElementById('cv-scroll-progress')) return;
    const bar = document.createElement('div');
    bar.id = 'cv-scroll-progress';
    bar.className = 'cv-scroll-progress';
    document.body.appendChild(bar);

    let ticking = false;
    function update() {
      ticking = false;
      const doc = document.documentElement;
      const maxScroll = doc.scrollHeight - window.innerHeight;
      const pct = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
      bar.style.transform = 'scaleX(' + pct.toFixed(4) + ')';
    }

    window.addEventListener(
      'scroll',
      function () {
        if (!ticking) {
          ticking = true;
          window.requestAnimationFrame(update);
        }
      },
      { passive: true }
    );
    update();
  }

  /* 2. Biên đạo mở màn Hero Trang Chủ (Anime.js Timeline) */
  function initHeroEntrance() {
    const hero = document.querySelector('.hero-cv--crimson');
    if (!hero || hero.dataset.motionDone) return;
    hero.dataset.motionDone = '1';

    if (!hasAnime()) return;
    const anime = window.anime;

    const tl = anime.timeline({
      easing: 'cubicBezier(0.16, 1, 0.3, 1)',
    });

    const lines = hero.querySelectorAll('.hero-cv__headline-line');
    const stamp = hero.querySelector('.hero-cv__seal');
    const copy = hero.querySelector('.hero-cv__flavor-copy.is-active');
    const cta = hero.querySelector('.hero-cv__cta-wrap');
    const tabs = hero.querySelectorAll('.hero-cv__flavor-tab');
    const ring = hero.querySelector('.hero-cv__seal-ring');
    const activeScene = hero.querySelector('.hero-cv__scene.is-active');

    if (lines.length) {
      tl.add({
        targets: lines,
        opacity: [0.25, 1],
        translateY: [26, 0],
        duration: 580,
        delay: anime.stagger(90),
      });
    }
    if (stamp) {
      tl.add(
        {
          targets: stamp,
          opacity: [0.3, 1],
          scale: [0.78, 1],
          rotate: [-12, 12],
          duration: 650,
          easing: 'spring(1, 80, 12, 0)',
        },
        '-=460'
      );
    }
    if (copy) {
      tl.add(
        {
          targets: copy,
          translateY: [14, 0],
          duration: 460,
          complete: function () {
            copy.style.opacity = '';
            copy.style.transform = '';
          },
        },
        '-=460'
      );
    }
    if (cta) {
      tl.add(
        {
          targets: cta,
          translateY: [12, 0],
          scale: [0.96, 1],
          duration: 460,
          easing: 'spring(1, 90, 13, 0)',
          complete: function () {
            cta.style.transform = '';
          },
        },
        '-=400'
      );
    }
    if (tabs.length) {
      tl.add(
        {
          targets: tabs,
          translateY: [8, 0],
          delay: anime.stagger(55),
          duration: 360,
          complete: function () {
            tabs.forEach(function (t) {
              t.style.opacity = '';
              t.style.transform = '';
            });
          },
        },
        '-=360'
      );
    }
    if (activeScene) {
      anime({
        targets: activeScene,
        scale: [1.06, 1],
        opacity: [0.55, 1],
        duration: 1100,
        easing: 'cubicBezier(0.16, 1, 0.3, 1)',
      });
    }

    // Nhịp thở lơ lửng nhẹ nhàng cho con dấu chiến dịch & ảnh bánh
    if (stamp) {
      anime({
        targets: stamp,
        translateY: [-4, 5],
        duration: 3400,
        direction: 'alternate',
        loop: true,
        easing: 'easeInOutSine',
      });
    }
    if (ring) {
      anime({
        targets: ring,
        rotate: 360,
        duration: 28000,
        loop: true,
        easing: 'linear',
      });
    }
    // Parallax chiều sâu mượt 60fps bằng lerp rAF khi rê chuột trong Hero (Desktop)
    if (window.innerWidth >= 1024) {
      const scenesLayer = document.getElementById('hero-scenes-layer');
      let targetX = 0;
      let targetY = 0;
      let curX = 0;
      let curY = 0;
      let rafId = null;

      function tickParallax() {
        curX += (targetX - curX) * 0.085;
        curY += (targetY - curY) * 0.085;
        if (scenesLayer) {
          scenesLayer.style.transform =
            'translate3d(' + (curX * -10).toFixed(2) + 'px,' + (curY * -6).toFixed(2) + 'px,0) scale(1.02)';
        }
        if (Math.abs(targetX - curX) > 0.002 || Math.abs(targetY - curY) > 0.002) {
          rafId = window.requestAnimationFrame(tickParallax);
        } else {
          rafId = null;
        }
      }

      hero.addEventListener(
        'mousemove',
        function (e) {
          const r = hero.getBoundingClientRect();
          targetX = ((e.clientX - r.left) / r.width - 0.5) * 2;
          targetY = ((e.clientY - r.top) / r.height - 0.5) * 2;
          if (!rafId) rafId = window.requestAnimationFrame(tickParallax);
        },
        { passive: true }
      );
      hero.addEventListener('mouseleave', function () {
        targetX = 0;
        targetY = 0;
        if (!rafId) rafId = window.requestAnimationFrame(tickParallax);
      });
    }
  }

  /* 3. Hiệu ứng chuyển vị bánh Hero (Layered Crossfade + Directional Pan + Staggered Copy + Spring Bar) */
  function animateHeroSwitch(flavorKey, activeSceneEl, activeCopyEl, indicatorEl, targetTabEl, prevSceneEl, dir) {
    const direction = dir || 1;
    document.querySelectorAll('.hero-cv__flavor-copy:not(.is-active)').forEach(function (el) {
      if (hasAnime()) window.anime.remove(el);
      el.style.opacity = '';
      el.style.transform = '';
    });
    document.querySelectorAll('.hero-cv__scene:not(.is-active):not(.is-prev)').forEach(function (el) {
      if (hasAnime()) window.anime.remove(el);
      el.style.opacity = '';
      el.style.transform = '';
    });

    if (!hasAnime()) {
      if (indicatorEl && targetTabEl) {
        const barW = Math.max(72, Math.min(156, targetTabEl.offsetWidth - 20));
        const tx = targetTabEl.offsetLeft + (targetTabEl.offsetWidth - barW) / 2;
        indicatorEl.style.width = barW + 'px';
        indicatorEl.style.transform = 'translate3d(' + tx + 'px, 0, 0)';
      }
      return;
    }
    const anime = window.anime;

    if (prevSceneEl) {
      anime.remove(prevSceneEl);
      anime({
        targets: prevSceneEl,
        opacity: [1, 0],
        scale: [1, 0.97],
        translateX: [0, direction * -24],
        duration: 620,
        easing: 'cubicBezier(0.22, 1, 0.36, 1)',
        complete: function () {
          prevSceneEl.classList.remove('is-prev');
          prevSceneEl.style.opacity = '';
          prevSceneEl.style.transform = '';
        },
      });
    }

    if (activeSceneEl) {
      anime.remove(activeSceneEl);
      anime({
        targets: activeSceneEl,
        opacity: [0, 1],
        scale: [1.065, 1],
        translateX: [direction * 34, 0],
        duration: 740,
        easing: 'cubicBezier(0.16, 1, 0.3, 1)',
        complete: function () {
          activeSceneEl.style.opacity = '';
          activeSceneEl.style.transform = '';
        },
      });
    }

    if (activeCopyEl) {
      const parts = activeCopyEl.querySelectorAll('.hero-cv__flavor-name, .hero-cv__flavor-desc');
      anime.remove(activeCopyEl);
      anime.remove(parts);
      activeCopyEl.style.opacity = '1';
      activeCopyEl.style.transform = 'none';
      anime({
        targets: parts,
        opacity: [0, 1],
        translateY: [18, 0],
        delay: anime.stagger(65),
        duration: 500,
        easing: 'cubicBezier(0.16, 1, 0.3, 1)',
        complete: function () {
          parts.forEach(function (pt) {
            pt.style.opacity = '';
            pt.style.transform = '';
          });
          activeCopyEl.style.opacity = '';
          activeCopyEl.style.transform = '';
        },
      });
    }

    if (indicatorEl && targetTabEl) {
      const barW = Math.max(72, Math.min(156, targetTabEl.offsetWidth - 20));
      const tx = targetTabEl.offsetLeft + (targetTabEl.offsetWidth - barW) / 2;
      anime.remove(indicatorEl);
      anime({
        targets: indicatorEl,
        translateX: tx,
        width: barW,
        duration: 520,
        easing: 'spring(1, 95, 14, 0)',
      });
    }
  }

  /* 4. Menu Sản phẩm khi rê chuột (Cascade 5 danh mục) */
  function animateMegaMenu(menuEl) {
    if (!menuEl || !hasAnime()) return;
    const links = menuEl.querySelectorAll('.cv-mega-menu__link');
    window.anime.remove(links);
    window.anime({
      targets: links,
      opacity: [0, 1],
      translateY: [-10, 0],
      delay: window.anime.stagger(40),
      duration: 360,
      easing: 'cubicBezier(0.16, 1, 0.3, 1)',
    });
  }

  /* 5. Scroll-triggered Reveals mượt mà cho mọi section & card */
  function observeScrollReveals() {
    const selectors = [
      '.home-atelier__photo',
      '.home-atelier__body',
      '.home-atelier__stat',
      '.home-section-head',
      '.home-cream__text',
      '.home-cream__photo-frame',
      '.home-story__text',
      '.home-story__photo',
      '.home-newsletter__wrap',
      '.about-card',
      '.contact-card',
      '.detail-hero-box',
      '.detail-story-grid',
      '.checkout-card',
      '.account-panel',
      '.auth-grid > *',
    ];

    const targets = [];
    selectors.forEach(function (sel) {
      document.querySelectorAll(sel).forEach(function (el) {
        if (!el.dataset.revealReady) {
          el.dataset.revealReady = '1';
          if (!prefersReduced) {
            el.style.opacity = '0';
            el.style.transform = 'translateY(28px)';
          }
          targets.push(el);
        }
      });
    });

    if (!targets.length || !('IntersectionObserver' in window)) {
      targets.forEach(function (el) {
        el.style.opacity = '1';
        el.style.transform = 'none';
      });
      return;
    }

    const io = new IntersectionObserver(
      function (entries) {
        const visible = [];
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            visible.push(entry.target);
            io.unobserve(entry.target);
          }
        });
        if (!visible.length) return;
        if (hasAnime()) {
          window.anime({
            targets: visible,
            opacity: [0, 1],
            translateY: [28, 0],
            scale: [0.98, 1],
            delay: window.anime.stagger(70),
            duration: 680,
            easing: 'cubicBezier(0.16, 1, 0.3, 1)',
            complete: function () {
              visible.forEach(function (el) {
                el.style.transform = '';
              });
            },
          });
        } else {
          visible.forEach(function (el) {
            el.style.opacity = '1';
            el.style.transform = 'none';
          });
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );

    targets.forEach(function (el) {
      io.observe(el);
    });
  }

  /* 6. Stagger Cards (Bánh bán chạy, Lưới sản phẩm, Có thể bạn cũng thích) */
  function animateCardsStagger(containerSelector, cardSelector) {
    const container = document.querySelector(containerSelector);
    if (!container) return;
    const cards = container.querySelectorAll(cardSelector);
    if (!cards.length || !hasAnime()) return;

    window.anime.remove(cards);
    window.anime({
      targets: cards,
      translateY: [16, 0],
      scale: [0.98, 1],
      delay: window.anime.stagger(40),
      duration: 460,
      easing: 'cubicBezier(0.16, 1, 0.3, 1)',
      complete: function () {
        cards.forEach(function (c) {
          c.style.opacity = '';
          c.style.transform = '';
        });
      },
    });
  }

  /* 7. Micro-interactions: Nảy số giỏ hàng, nảy nút +/- và hạt bay vào giỏ */
  function animateCartBump() {
    const badge = document.getElementById('header-cart-count');
    const cartBtn = document.getElementById('btn-open-cart');
    if (!hasAnime()) return;
    if (badge) {
      window.anime.remove(badge);
      window.anime({
        targets: badge,
        scale: [1, 1.48, 0.92, 1],
        duration: 520,
        easing: 'spring(1, 95, 11, 0)',
      });
    }
    if (cartBtn) {
      window.anime.remove(cartBtn);
      window.anime({
        targets: cartBtn,
        scale: [1, 1.06, 1],
        duration: 420,
        easing: 'easeOutElastic(1, .6)',
      });
    }
  }

  function animateQtyBump(el) {
    if (!el || !hasAnime()) return;
    window.anime.remove(el);
    window.anime({
      targets: el,
      scale: [0.75, 1.25, 1],
      duration: 320,
      easing: 'spring(1, 90, 12, 0)',
    });
  }

  function animateFlyToCart(sourceEl) {
    if (!sourceEl || !hasAnime()) return;
    const cartBtn = document.getElementById('btn-open-cart');
    if (!cartBtn) return;

    const rSrc = sourceEl.getBoundingClientRect();
    const rDst = cartBtn.getBoundingClientRect();
    const dot = document.createElement('div');
    dot.className = 'cv-fly-dot';
    dot.style.left = rSrc.left + rSrc.width / 2 - 8 + 'px';
    dot.style.top = rSrc.top + rSrc.height / 2 - 8 + 'px';
    document.body.appendChild(dot);

    window.anime({
      targets: dot,
      translateX: rDst.left + rDst.width / 2 - (rSrc.left + rSrc.width / 2),
      translateY: rDst.top + rDst.height / 2 - (rSrc.top + rSrc.height / 2),
      scale: [1.15, 0.4],
      opacity: [1, 0.25],
      duration: 620,
      easing: 'cubicBezier(0.22, 1, 0.36, 1)',
      complete: function () {
        dot.remove();
        animateCartBump();
      },
    });
  }

  /* 8. Hiệu ứng Dấu tích 3 nhịp (1802:7398) trang Đặt hàng thành công */
  function animateSuccessCheck() {
    const box = document.getElementById('cv-order-check-anim');
    if (!box || !hasAnime()) return;
    const anime = window.anime;
    const halo = box.querySelector('.cv-check-halo');
    const ring = box.querySelector('.cv-check-ring');
    const tick = box.querySelector('.cv-check-tick');

    const tl = anime.timeline({ loop: false });
    if (halo) {
      tl.add({
        targets: halo,
        scale: [0.4, 1.22, 1],
        opacity: [0, 0.9, 0.72],
        duration: 820,
        easing: 'easeOutElastic(1, .65)',
      });
    }
    if (ring) {
      tl.add(
        {
          targets: ring,
          strokeDashoffset: [anime.setDashoffset, 0],
          duration: 680,
          easing: 'easeInOutSine',
        },
        '-=620'
      );
    }
    if (tick) {
      tl.add(
        {
          targets: tick,
          strokeDashoffset: [anime.setDashoffset, 0],
          scale: [0.85, 1.08, 1],
          duration: 540,
          easing: 'easeOutBack',
        },
        '-=240'
      );
    }
    // Nhịp lan tỏa lặp dịu nhẹ
    if (halo) {
      anime({
        targets: halo,
        scale: [1, 1.14, 1],
        opacity: [0.72, 0.36, 0.72],
        duration: 2800,
        delay: 1100,
        loop: true,
        easing: 'easeInOutSine',
      });
    }
  }

  /* 9. Hiệu ứng nút từ tính nhẹ trên CTA nổi bật (giới hạn biên độ tối đa 6px) */
  function initMagneticButtons() {
    if (prefersReduced || window.innerWidth < 900) return;
    document.querySelectorAll('.cv-magnetic-btn').forEach(function (btn) {
      if (btn.dataset.magneticInit || btn.classList.contains('cv-btn--full')) return;
      btn.dataset.magneticInit = '1';
      btn.addEventListener('mousemove', function (e) {
        const rect = btn.getBoundingClientRect();
        const rawX = (e.clientX - (rect.left + rect.width / 2)) * 0.08;
        const rawY = (e.clientY - (rect.top + rect.height / 2)) * 0.12;
        const dx = Math.max(-6, Math.min(6, rawX));
        const dy = Math.max(-4, Math.min(4, rawY));
        btn.style.transform = 'translate3d(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px,0)';
      });
      btn.addEventListener('mouseleave', function () {
        if (hasAnime()) {
          window.anime({
            targets: btn,
            translateX: 0,
            translateY: 0,
            duration: 420,
            easing: 'spring(1, 90, 12, 0)',
            complete: function () {
              btn.style.transform = '';
            },
          });
        } else {
          btn.style.transform = '';
        }
      });
    });
  }

  /* 10. Tự động khởi chạy sau DOM ready */
  function initAllMotion() {
    initScrollProgress();
    initHeroEntrance();
    observeScrollReveals();
    initMagneticButtons();
    animateCardsStagger('#home-bestsellers-grid', '.home-best-card');
    animateCardsStagger('#related-products-grid', '.home-best-card');
  }

  window.CoVietMotion = {
    initAll: initAllMotion,
    animateHeroSwitch: animateHeroSwitch,
    animateMegaMenu: animateMegaMenu,
    animateCardsStagger: animateCardsStagger,
    animateCartBump: animateCartBump,
    animateQtyBump: animateQtyBump,
    animateFlyToCart: animateFlyToCart,
    animateSuccessCheck: animateSuccessCheck,
    observeScrollReveals: observeScrollReveals,
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAllMotion);
  } else {
    initAllMotion();
  }
})();
