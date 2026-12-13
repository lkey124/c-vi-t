/* ==========================================================================
   LOGIC TRANG CHỦ CỔ VIỆT (VANILLA JS THUẦN + CHUYỂN VỊ HERO + ANIME.JS)
   ========================================================================== */
(function () {
  'use strict';

  const Data = window.CoVietData;
  const App = window.CoViet;
  const Shell = window.CoVietShell;
  const esc = Data.escapeHtml;
  const fmt = Data.formatVND;

  const bestQtys = {};

  /* ---------- 1. HERO CHUYỂN VỊ TRUNG THU (1731:7409) ---------- */
  function initHeroFlavorSwitcher() {
    const hero = document.getElementById('hero-mooncake-section');
    const tabsWrap = document.getElementById('hero-flavor-tabs');
    const indicator = document.getElementById('hero-tab-indicator');
    const progressEl = document.getElementById('hero-tab-progress');
    if (!hero || !tabsWrap) return;

    const flavors = ['matcha', 'khoaimon', 'meden'];
    const AUTO_MS = 5500;
    let curIndex = 0;
    let autoTimer = null;
    let isHovered = false;

    function restartProgressBar() {
      if (!progressEl) return;
      progressEl.style.transition = 'none';
      progressEl.style.transform = 'scaleX(0)';
      // Force reflow để reset nhịp chạy thanh tiến trình mượt mà
      void progressEl.offsetWidth;
      if (!isHovered) {
        progressEl.style.transition = 'transform ' + AUTO_MS + 'ms linear';
        progressEl.style.transform = 'scaleX(1)';
      }
    }

    function switchTo(key, animate) {
      const idx = flavors.indexOf(key);
      if (idx === -1) return;
      const prevIdx = curIndex;
      const dir = idx === prevIdx ? 1 : (idx > prevIdx ? 1 : -1);
      curIndex = idx;
      hero.setAttribute('data-active-flavor', key);

      const scenes = hero.querySelectorAll('.hero-cv__scene');
      const copies = hero.querySelectorAll('.hero-cv__flavor-copy');
      const tabs = tabsWrap.querySelectorAll('.hero-cv__flavor-tab');

      let prevSceneEl = null;
      let activeSceneEl = null;
      let activeCopyEl = null;
      let activeTabEl = null;

      scenes.forEach(function (el) {
        const scKey = el.getAttribute('data-scene');
        const isPrev = scKey === flavors[prevIdx] && prevIdx !== idx;
        const match = scKey === key;
        el.classList.toggle('is-prev', isPrev);
        el.classList.toggle('is-active', match);
        if (isPrev) prevSceneEl = el;
        if (match) activeSceneEl = el;
        if (!match && !isPrev) {
          el.style.opacity = '';
          el.style.transform = '';
        }
      });

      copies.forEach(function (el) {
        const match = el.getAttribute('data-copy') === key;
        if (!match) {
          el.style.opacity = '';
          el.style.transform = '';
        }
        el.classList.toggle('is-active', match);
        if (match) activeCopyEl = el;
      });

      tabs.forEach(function (btn) {
        const match = btn.getAttribute('data-flavor-tab') === key;
        btn.classList.toggle('is-active', match);
        btn.setAttribute('aria-selected', match ? 'true' : 'false');
        if (match) activeTabEl = btn;
      });

      if (animate && window.CoVietMotion && window.CoVietMotion.animateHeroSwitch) {
        window.CoVietMotion.animateHeroSwitch(
          key,
          activeSceneEl,
          activeCopyEl,
          indicator,
          activeTabEl,
          prevSceneEl,
          dir
        );
      } else if (indicator && activeTabEl) {
        const barW = Math.max(72, Math.min(156, activeTabEl.offsetWidth - 20));
        const tx = activeTabEl.offsetLeft + (activeTabEl.offsetWidth - barW) / 2;
        indicator.style.width = barW + 'px';
        indicator.style.transform = 'translate3d(' + tx + 'px, 0, 0)';
      }

      restartProgressBar();
    }

    function restartAuto() {
      if (autoTimer) clearInterval(autoTimer);
      if (isHovered) return;
      restartProgressBar();
      autoTimer = setInterval(function () {
        const nextIdx = (curIndex + 1) % flavors.length;
        switchTo(flavors[nextIdx], true);
      }, AUTO_MS);
    }

    tabsWrap.querySelectorAll('[data-flavor-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const nextKey = btn.getAttribute('data-flavor-tab');
        if (nextKey !== flavors[curIndex]) {
          switchTo(nextKey, true);
        }
        restartAuto();
      });
    });

    hero.addEventListener('mouseenter', function () {
      isHovered = true;
      if (autoTimer) {
        clearInterval(autoTimer);
        autoTimer = null;
      }
      if (progressEl) {
        const computed = window.getComputedStyle(progressEl).transform;
        progressEl.style.transition = 'none';
        progressEl.style.transform = computed;
      }
    });
    hero.addEventListener('mouseleave', function () {
      isHovered = false;
      restartAuto();
    });

    window.addEventListener('resize', function () {
      const activeTabEl = tabsWrap.querySelector('.hero-cv__flavor-tab.is-active');
      if (indicator && activeTabEl) {
        const barW = Math.max(72, Math.min(156, activeTabEl.offsetWidth - 20));
        const tx = activeTabEl.offsetLeft + (activeTabEl.offsetWidth - barW) / 2;
        indicator.style.width = barW + 'px';
        indicator.style.transform = 'translate3d(' + tx + 'px, 0, 0)';
      }
    });

    setTimeout(function () {
      switchTo('matcha', false);
      restartAuto();
    }, 60);
  }

  /* ---------- 2. BÁNH BÁN CHẠY NHẤT (1245:2459) ---------- */
  function renderBestSellers() {
    const grid = document.getElementById('home-bestsellers-grid');
    if (!grid) return;

    const prods = App.getProducts();
    let best = prods.filter(function (p) {
      return p.isFeaturedHome;
    });
    best = (best.length >= 4 ? best : prods).slice(0, 4);

    const weights = {
      'banh-dong-tien-ngu-hat': '80 g',
      'banh-quy-hanh-nhan-nho-kho': '25 g',
      'banh-quy-hanh-nhan': '15 g',
      'banh-quy-cacao': '12 g',
    };

    grid.innerHTML = best
      .map(function (p) {
        const q = bestQtys[p.slug] || 1;
        const w = weights[p.slug] || '';
        let titleHtml;
        if (Array.isArray(p.nameLines) && p.nameLines.length) {
          const lines = p.nameLines.slice();
          if (w && lines[lines.length - 1].indexOf('g') === -1) {
            lines[lines.length - 1] = lines[lines.length - 1] + ' - ' + w;
          }
          titleHtml = lines.map(esc).join('<br/>');
        } else {
          titleHtml = esc(p.fullName) + (w ? ' - ' + esc(w) : '');
        }
        return (
          '<article class="home-best-card">' +
            '<div>' +
              '<a href="./chi-tiet-san-pham.html?slug=' + encodeURIComponent(p.slug) + '" class="home-best-card__img">' +
                '<img src="' + esc(p.homeImg || p.catalogImg) + '" alt="' + esc(p.fullName) + '" />' +
              '</a>' +
              '<a href="./chi-tiet-san-pham.html?slug=' + encodeURIComponent(p.slug) + '">' +
                '<h3 class="home-best-card__name">' + titleHtml + '</h3>' +
              '</a>' +
              '<p class="home-best-card__desc">' + esc(p.shortSummary) + '</p>' +
            '</div>' +
            '<div class="home-best-card__foot-wrap">' +
              '<div class="home-best-card__foot">' +
                '<div>' +
                  '<span class="home-best-card__price-label">GIÁ LẺ</span>' +
                  '<span class="home-best-card__price">' + fmt(p.price) + '</span>' +
                  '<span class="home-best-card__unit"> ' + esc(p.unitLabel || '/ Hộp') + '</span>' +
                '</div>' +
                '<div class="cv-qty-pill">' +
                  '<button type="button" data-best-dec="' + esc(p.slug) + '" aria-label="Giảm số lượng">-</button>' +
                  '<span data-best-qty="' + esc(p.slug) + '">' + q + '</span>' +
                  '<button type="button" data-best-inc="' + esc(p.slug) + '" aria-label="Tăng số lượng">+</button>' +
                '</div>' +
              '</div>' +
              '<button type="button" class="catalog-card__add-btn home-best-card__add" data-add-best="' + esc(p.slug) + '">' +
                '<span>THÊM VÀO GIỎ HÀNG</span>' +
                '<img src="' + Data.ASSETS.iconCardBag + '" alt="" width="14" height="14" />' +
              '</button>' +
            '</div>' +
          '</article>'
        );
      })
      .join('');

    grid.querySelectorAll('[data-best-dec]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const slug = btn.getAttribute('data-best-dec');
        bestQtys[slug] = Math.max(1, (bestQtys[slug] || 1) - 1);
        const qtySpan = grid.querySelector('[data-best-qty="' + slug + '"]');
        if (qtySpan) {
          qtySpan.textContent = String(bestQtys[slug]);
          if (window.CoVietMotion && window.CoVietMotion.animateQtyBump) {
            window.CoVietMotion.animateQtyBump(qtySpan);
          }
        }
      });
    });

    grid.querySelectorAll('[data-best-inc]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const slug = btn.getAttribute('data-best-inc');
        bestQtys[slug] = (bestQtys[slug] || 1) + 1;
        const qtySpan = grid.querySelector('[data-best-qty="' + slug + '"]');
        if (qtySpan) {
          qtySpan.textContent = String(bestQtys[slug]);
          if (window.CoVietMotion && window.CoVietMotion.animateQtyBump) {
            window.CoVietMotion.animateQtyBump(qtySpan);
          }
        }
      });
    });

    grid.querySelectorAll('[data-add-best]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const slug = btn.getAttribute('data-add-best');
        const qty = bestQtys[slug] || 1;
        App.addToCart(slug, qty, '1 HỘP');
        bestQtys[slug] = 1;
        const qtySpan = grid.querySelector('[data-best-qty="' + slug + '"]');
        if (qtySpan) qtySpan.textContent = '1';
        if (window.CoVietMotion && window.CoVietMotion.animateFlyToCart) {
          window.CoVietMotion.animateFlyToCart(btn);
        }
      });
    });

    if (window.CoVietMotion && window.CoVietMotion.animateCardsStagger) {
      window.CoVietMotion.animateCardsStagger('#home-bestsellers-grid', '.home-best-card');
    }
  }

  /* ---------- 3. ĐĂNG KÝ GMAIL ĐA TRẠNG THÁI (1765:7445) ---------- */
  function initNewsletter() {
    const box = document.getElementById('home-newsletter-box');
    const form = document.getElementById('home-newsletter-form');
    const input = document.getElementById('home-newsletter-email');
    const submitBtn = document.getElementById('btn-newsletter-submit');
    const successEl = document.getElementById('home-newsletter-success');
    const successMsg = document.getElementById('home-newsletter-success-msg');
    const closeBtn = document.getElementById('btn-newsletter-close');
    if (!box || !form || !input) return;

    input.addEventListener('focus', function () {
      box.classList.add('is-focused');
    });
    input.addEventListener('blur', function () {
      box.classList.remove('is-focused');
    });

    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      const email = input.value.trim();
      if (!email || email.indexOf('@') === -1 || email.indexOf('.') === -1) {
        box.classList.add('is-error');
        Shell.showToast('Vui lòng nhập địa chỉ Gmail hợp lệ (vd: yourname@gmail.com).');
        input.focus();
        setTimeout(function () {
          box.classList.remove('is-error');
        }, 700);
        return;
      }

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'ĐANG GỬI...';
      }
      box.classList.add('is-submitting');

      try {
        await App.apiRequest('/api/newsletter', {
          method: 'POST',
          body: JSON.stringify({ email: email }),
        });
      } catch (_err) {
        // Hỗ trợ cả chế độ xem tĩnh
      }

      setTimeout(function () {
        box.classList.remove('is-submitting');
        box.classList.add('is-success');
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = 'ĐĂNG KÝ NGAY';
        }
        form.hidden = true;
        if (successEl) {
          successEl.hidden = false;
          if (successMsg) {
            successMsg.textContent =
              'Bạn đã đăng ký nhận ưu đãi 15% cho đơn hàng đầu tiên (Mã: COVIET15).';
          }
          if (typeof window.anime === 'function') {
            window.anime({
              targets: successEl,
              opacity: [0, 1],
              translateY: [10, 0],
              duration: 420,
              easing: 'cubicBezier(0.16, 1, 0.3, 1)',
            });
          }
        }
        input.value = '';
        Shell.showToast('Đăng ký thành công! Mã ưu đãi COVIET15 (-15%) đã sẵn sàng cho ' + email);
      }, 320);
    });

    if (closeBtn) {
      closeBtn.addEventListener('click', function () {
        box.classList.remove('is-success');
        if (successEl) successEl.hidden = true;
        form.hidden = false;
        input.focus();
      });
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    initHeroFlavorSwitcher();
    renderBestSellers();
    initNewsletter();
    App.subscribe(renderBestSellers);
  });
})();
