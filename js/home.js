/* ==========================================================================
   LOGIC TRANG CHỦ CỔ VIỆT (VANILLA JS THUẦN)
   ========================================================================== */
(function () {
  'use strict';

  const Data = window.CoVietData;
  const App = window.CoViet;
  const Shell = window.CoVietShell;
  const esc = Data.escapeHtml;
  const fmt = Data.formatVND;

  function renderBestSellers() {
    const grid = document.getElementById('home-bestsellers-grid');
    if (!grid) return;

    const prods = App.getProducts();
    let best = prods.filter(function (p) {
      return p.isFeaturedHome;
    });
    if (best.length < 4) {
      best = prods.slice(0, 4);
    } else {
      best = best.slice(0, 4);
    }

    grid.innerHTML = best
      .map(function (p) {
        const titleHtml = Array.isArray(p.nameLines) && p.nameLines.length
          ? p.nameLines.map(esc).join('<br/>')
          : esc(p.fullName);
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
            '<div class="home-best-card__foot">' +
              '<span class="home-best-card__price">' + fmt(p.price) + '</span>' +
              '<button type="button" class="home-best-card__plus" data-add-best="' + esc(p.slug) + '" aria-label="Thêm ' + esc(p.fullName) + '">+</button>' +
            '</div>' +
          '</article>'
        );
      })
      .join('');

    grid.querySelectorAll('[data-add-best]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        App.addToCart(btn.getAttribute('data-add-best'), 1, '1 CÁI');
      });
    });
  }

  function initNewsletter() {
    const form = document.getElementById('home-newsletter-form');
    const input = document.getElementById('home-newsletter-email');
    if (!form || !input) return;

    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      const email = input.value.trim();
      if (!email || email.indexOf('@') === -1) {
        Shell.showToast('Vui lòng nhập địa chỉ Gmail hợp lệ.');
        return;
      }
      try {
        await App.apiRequest('/api/newsletter', {
          method: 'POST',
          body: JSON.stringify({ email: email }),
        });
      } catch (_err) {
        // Vẫn xác nhận thành công ở chế độ tĩnh
      }
      input.value = '';
      Shell.showToast('Đăng ký thành công! Mã ưu đãi COVIET15 (-15%) đã sẵn sàng cho ' + email);
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    renderBestSellers();
    initNewsletter();
    App.subscribe(renderBestSellers);
  });
})();
