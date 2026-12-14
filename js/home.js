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
    const AUTO_MS = 4500;
    let curIndex = 0;
    let autoTimer = null;
    let isHovered = false;

    function getIndicatorMetrics(tabEl, key) {
      const figmaWidths = { matcha: 146, khoaimon: 94, meden: 76 };
      const targetW = figmaWidths[key] || Math.max(72, Math.min(146, tabEl.offsetWidth - 24));
      const barW = Math.min(targetW, Math.max(56, tabEl.offsetWidth - 12));
      const tx = tabEl.offsetLeft + (tabEl.offsetWidth - barW) / 2;
      return { barW: barW, tx: tx };
    }

    function applySmartPositions(activeIdx) {
      const prevIdx = (activeIdx + flavors.length - 1) % flavors.length;
      const nextIdx = (activeIdx + 1) % flavors.length;

      hero.querySelectorAll('.hero-cv__scene').forEach(function (el) {
        const k = el.getAttribute('data-scene');
        el.classList.toggle('is-active', k === flavors[activeIdx]);
        el.classList.toggle('is-prev', k === flavors[prevIdx]);
        el.classList.toggle('is-next', k === flavors[nextIdx]);
      });

      hero.querySelectorAll('.hero-cv__flavor-copy').forEach(function (el) {
        const k = el.getAttribute('data-copy');
        el.classList.toggle('is-active', k === flavors[activeIdx]);
        el.classList.toggle('is-prev', k === flavors[prevIdx]);
        el.classList.toggle('is-next', k === flavors[nextIdx]);
      });
    }

    function switchTo(key, animate, isAuto) {
      const idx = flavors.indexOf(key);
      if (idx === -1) return;
      const prevIdx = curIndex;
      curIndex = idx;
      hero.setAttribute('data-active-flavor', key);

      const durationMs = !animate ? 0 : isAuto ? 780 : 520;
      hero.style.setProperty('--hero-smart-duration', durationMs + 'ms');

      applySmartPositions(idx);

      const tabs = tabsWrap.querySelectorAll('.hero-cv__flavor-tab');
      let activeTabEl = null;
      tabs.forEach(function (btn) {
        const match = btn.getAttribute('data-flavor-tab') === key;
        btn.classList.toggle('is-active', match);
        btn.setAttribute('aria-selected', match ? 'true' : 'false');
        if (match) activeTabEl = btn;
      });

      if (indicator && activeTabEl) {
        const m = getIndicatorMetrics(activeTabEl, key);
        indicator.style.transition = animate
          ? 'transform ' + durationMs + 'ms cubic-bezier(0.42, 0, 0.58, 1), width ' + durationMs + 'ms cubic-bezier(0.42, 0, 0.58, 1)'
          : 'none';
        indicator.style.width = m.barW + 'px';
        indicator.style.transform = 'translate3d(' + m.tx + 'px, 0, 0)';
      }

      if (progressEl) {
        progressEl.style.transition = 'none';
        progressEl.style.transform = 'scaleX(0)';
        void progressEl.offsetWidth;
        if (!isHovered) {
          progressEl.style.transition = 'transform ' + AUTO_MS + 'ms linear';
          progressEl.style.transform = 'scaleX(1)';
        } else {
          progressEl.style.transform = 'scaleX(1)';
        }
      }
      void prevIdx;
    }

    function restartAuto() {
      if (autoTimer) clearInterval(autoTimer);
      if (isHovered) return;
      if (progressEl) {
        progressEl.style.transition = 'none';
        progressEl.style.transform = 'scaleX(0)';
        void progressEl.offsetWidth;
        progressEl.style.transition = 'transform ' + AUTO_MS + 'ms linear';
        progressEl.style.transform = 'scaleX(1)';
      }
      autoTimer = setInterval(function () {
        const nextIdx = (curIndex + 1) % flavors.length;
        switchTo(flavors[nextIdx], true, true);
      }, AUTO_MS);
    }

    tabsWrap.querySelectorAll('[data-flavor-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const nextKey = btn.getAttribute('data-flavor-tab');
        if (nextKey !== flavors[curIndex]) {
          switchTo(nextKey, true, false);
        }
        btn.blur();
        isHovered = false;
        restartAuto();
      });
    });

    // Chỉ tạm dừng khi rê chuột trực tiếp lên cụm nút tab (KHÔNG dừng khi chuột đặt trên nền Hero)
    tabsWrap.addEventListener('mouseenter', function () {
      isHovered = true;
      if (autoTimer) {
        clearInterval(autoTimer);
        autoTimer = null;
      }
    });
    tabsWrap.addEventListener('mouseleave', function () {
      isHovered = false;
      restartAuto();
    });

    window.addEventListener('resize', function () {
      const activeTabEl = tabsWrap.querySelector('.hero-cv__flavor-tab.is-active');
      if (indicator && activeTabEl) {
        const m = getIndicatorMetrics(activeTabEl, flavors[curIndex]);
        indicator.style.transition = 'none';
        indicator.style.width = m.barW + 'px';
        indicator.style.transform = 'translate3d(' + m.tx + 'px, 0, 0)';
      }
    });

    setTimeout(function () {
      switchTo('matcha', false, false);
      restartAuto();
    }, 30);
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

    grid.innerHTML = best
      .map(function (p) {
        const q = bestQtys[p.slug] || 1;
        const titleHtml =
          Array.isArray(p.nameLines) && p.nameLines.length
            ? p.nameLines.map(esc).join('<br/>')
            : esc(p.fullName);
        return (
          '<article class="home-best-card">' +
            '<div>' +
              '<a href="./chi-tiet-san-pham.html?slug=' + encodeURIComponent(p.slug) + '" class="home-best-card__img">' +
                '<img src="' + esc(p.homeImg || p.catalogImg) + '" alt="' + esc(p.fullName) + '" loading="lazy" decoding="async" />' +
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
              '<button type="button" class="catalog-card__add-btn home-best-card__add-btn" data-best-add="' + esc(p.slug) + '">' +
                '<span>THÊM VÀO GIỎ HÀNG</span>' +
                '<img src="' + Data.ASSETS.iconCardBag + '" alt="" width="15" height="15" />' +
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

    grid.querySelectorAll('[data-best-add]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const slug = btn.getAttribute('data-best-add');
        const qty = bestQtys[slug] || 1;
        const prod = best.find(function (item) {
          return item.slug === slug;
        });
        const unitRaw = (prod && prod.unitLabel) || '/ Hộp';
        const packLabel = unitRaw.toLowerCase().indexOf('cái') !== -1 ? '1 CÁI' : '1 HỘP';
        App.addToCart(slug, qty, packLabel);
        if (window.CoVietMotion && window.CoVietMotion.animateFlyToCart) {
          window.CoVietMotion.animateFlyToCart(btn);
        }
        Shell.showToast('Đã thêm ' + qty + ' ' + (prod ? prod.fullName : 'sản phẩm') + ' vào giỏ hàng!');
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
