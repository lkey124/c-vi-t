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

  /* 1. Khởi tạo hiệu ứng chuẩn Figma — KHÔNG thêm thanh tiến trình hay ẩn nội dung ngoài thiết kế */
  function initScrollProgress() {
    // Giữ trống để tuân thủ 100% thiết kế Figma (không có thanh tiến trình đỉnh trang)
  }

  /* 2. Hero Trang Chủ — Chuyển vị Smart Animate được điều phối bằng CSS chuẩn Figma 1731:7409 */
  function initHeroEntrance() {
    // Không thêm parallax chuột hay rung con dấu ngoài Figma; giữ Hero đứng vững và mượt chuẩn Smart Animate
  }

  /* 3. Giữ chữ ký hàm tương thích ngược (Hero chuyển vị chạy trực tiếp bằng Figma Smart Animate CSS) */
  function animateHeroSwitch() {
    // Đã đồng bộ hoàn toàn sang CSS Smart Animate chuẩn Figma 1731:7409 trong js/home.js & css/pages.css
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

  /* 5. Hiển thị section trực tiếp chuẩn Figma (không ẩn opacity:0 khi cuộn) */
  function observeScrollReveals() {
    // Giữ mọi section hiển thị ngay lập tức chuẩn thiết kế Figma
  }

  /* 6. Giữ hiển thị lưới sản phẩm tức thì chuẩn Figma */
  function animateCardsStagger() {
    // Không thêm giật stagger ngoài thiết kế Figma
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
