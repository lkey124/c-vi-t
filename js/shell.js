/* ==========================================================================
   KHUNG HEADER, MENU KHÁM PHÁ, GIỎ HÀNG, TÌM KIẾM & FOOTER DÙNG CHUNG (VANILLA JS)
   ========================================================================== */
(function () {
  'use strict';

  const Data = window.CoVietData;
  const App = window.CoViet;
  const ASSETS = Data.ASSETS;
  const esc = Data.escapeHtml;
  const fmt = Data.formatVND;

  let isExploreOpen = false;
  let isCartOpen = false;
  let isSearchOpen = false;
  let toastTimer = null;

  function renderBrandLogo(variant) {
    const cls = variant === 'footer' ? 'cv-brand-logo cv-brand-logo--footer' : 'cv-brand-logo';
    return (
      '<span class="' + cls + '" aria-label="Cổ Việt">' +
        '<img src="' + ASSETS.logoMarkEmblem + '" alt="" class="cv-brand-logo__mark" />' +
        '<img src="' + ASSETS.logoWordmark + '" alt="Cổ Việt" class="cv-brand-logo__word" />' +
      '</span>'
    );
  }

  function getActiveNavKey() {
    const p = (window.location.pathname || '').toLowerCase();
    if (p.indexOf('gioi-thieu') !== -1) return 'about';
    if (p.indexOf('san-pham') !== -1 || p.indexOf('chi-tiet-san-pham') !== -1) return 'products';
    if (p.indexOf('lien-he') !== -1) return 'contact';
    if (
      p.indexOf('dang-nhap') !== -1 ||
      p.indexOf('dang-ky') !== -1 ||
      p.indexOf('thanh-toan') !== -1 ||
      p.indexOf('nhan-tai-cua-hang') !== -1 ||
      p.indexOf('xac-nhan-don-hang') !== -1 ||
      p.indexOf('dat-hang-thanh-cong') !== -1 ||
      p.indexOf('tai-khoan') !== -1
    ) {
      return '';
    }
    return 'home';
  }

  function renderHeader() {
    const mount = document.getElementById('site-header-mount');
    if (!mount) return;

    const active = getActiveNavKey();
    const totals = App.getCartTotals();
    const user = App.getUser();
    const adminRole = App.isAdmin();
    const userHref = user ? './tai-khoan.html' : './dang-nhap.html';

    mount.innerHTML =
      '<header class="site-header" data-node-id="1245:2432-header">' +
        '<div class="cv-container site-header__inner">' +
          '<a href="./index.html" class="site-header__brand" aria-label="Trang chủ Cổ Việt">' +
            renderBrandLogo('header') +
          '</a>' +

          '<nav class="site-header__nav" aria-label="Điều hướng chính">' +
            '<a href="./index.html" class="site-header__nav-link ' + (active === 'home' ? 'is-active' : '') + '">TRANG CHỦ</a>' +
            '<a href="./gioi-thieu.html" class="site-header__nav-link ' + (active === 'about' ? 'is-active' : '') + '">GIỚI THIỆU</a>' +
            '<div class="site-header__nav-mega" id="nav-mega-products">' +
              '<a href="./san-pham.html" class="site-header__nav-link ' + (active === 'products' ? 'is-active' : '') + '">SẢN PHẨM</a>' +
            '</div>' +
            '<a href="./lien-he.html" class="site-header__nav-link ' + (active === 'contact' ? 'is-active' : '') + '">LIÊN HỆ</a>' +
          '</nav>' +

          '<div class="site-header__actions">' +
            (adminRole
              ? '<a href="./admin.html" class="site-header__admin-chip">Quản trị</a>'
              : '') +
            '<button type="button" class="site-header__icon-btn" id="btn-open-search" aria-label="Tìm kiếm bánh">' +
              '<img src="' + ASSETS.iconHeaderSearch + '" alt="" width="14" height="14" />' +
            '</button>' +
            '<button type="button" class="site-header__cart-btn" id="btn-open-cart" aria-label="Mở giỏ hàng">' +
              '<img src="' + ASSETS.iconHeaderCart + '" alt="" width="18" height="18" />' +
              '<span class="site-header__cart-label">GIỎ HÀNG</span>' +
              '<span class="site-header__cart-count" id="header-cart-count">' + totals.count + '</span>' +
            '</button>' +
            '<a href="' + userHref + '" class="site-header__icon-btn" aria-label="Tài khoản">' +
              '<img src="' + ASSETS.iconHeaderUser + '" alt="" width="20" height="20" />' +
              (user ? '<span class="site-header__user-dot" title="Đã đăng nhập: ' + esc(user.fullName) + '"></span>' : '') +
            '</a>' +
            '<button type="button" class="site-header__icon-btn site-header__menu-toggle" id="btn-toggle-explore" aria-label="Mở menu khám phá">' +
              '<span style="font-size:18px;line-height:1;">☰</span>' +
            '</button>' +
          '</div>' +
        '</div>' +
        /* Thanh danh mục thả xuống khi rê chuột vào SẢN PHẨM (Figma 1813:7429) */
        '<div class="cv-mega-menu" id="cv-mega-menu" role="menu" aria-label="Danh mục bánh Cổ Việt">' +
          '<div class="cv-mega-menu__inner">' +
            '<a href="./san-pham.html?cat=banh-trung-thu" class="cv-mega-menu__link">Bánh trung thu</a>' +
            '<a href="./san-pham.html?cat=banh-quy" class="cv-mega-menu__link">Bánh quy</a>' +
            '<a href="./san-pham.html?cat=banh-ngot" class="cv-mega-menu__link">Bánh ngọt</a>' +
            '<a href="./san-pham.html?cat=socola" class="cv-mega-menu__link">Socola</a>' +
            '<a href="./san-pham.html?cat=banh-dung-lanh" class="cv-mega-menu__link">Bánh dùng lạnh</a>' +
          '</div>' +
        '</div>' +
      '</header>' +

      /* Menu Khám Phá Cổ Việt (Chuẩn Figma Tablet 1508:11481 & Mobile 1385:5484) */
      '<div class="cv-explore-menu ' + (isExploreOpen ? 'is-open' : '') + '" id="cv-explore-menu">' +
        '<div class="cv-container cv-explore-menu__grid">' +
          '<div>' +
            '<div class="cv-explore-menu__head">' +
              '<h2 class="cv-explore-menu__title">KHÁM PHÁ CỔ VIỆT</h2>' +
              '<button type="button" class="cv-explore-menu__close" id="btn-close-explore" aria-label="Đóng menu">✕</button>' +
            '</div>' +
            '<div class="cv-explore-menu__primary-list">' +
              '<a href="./index.html" class="cv-explore-menu__primary-item"><span>TRANG CHỦ</span><span>›</span></a>' +
              '<a href="./gioi-thieu.html" class="cv-explore-menu__primary-item"><span>GIỚI THIỆU</span><span>›</span></a>' +
              '<a href="./san-pham.html" class="cv-explore-menu__primary-item"><span>SẢN PHẨM</span><span>›</span></a>' +
              '<a href="./lien-he.html" class="cv-explore-menu__primary-item"><span>LIÊN HỆ</span><span>›</span></a>' +
            '</div>' +
            '<div class="cv-explore-menu__sub-list">' +
              '<a href="./lien-he.html" class="cv-explore-menu__sub-item"><span>Thông tin liên hệ</span><span>›</span></a>' +
              '<a href="./lien-he.html?tab=huong-dan" class="cv-explore-menu__sub-item"><span>Hướng dẫn đặt hàng</span><span>›</span></a>' +
              '<a href="./lien-he.html?tab=doi-tra" class="cv-explore-menu__sub-item"><span>Chính sách đổi trả</span><span>›</span></a>' +
              '<a href="./lien-he.html?tab=faq" class="cv-explore-menu__sub-item"><span>Câu hỏi thường gặp</span><span>›</span></a>' +
            '</div>' +
          '</div>' +

          '<div class="cv-explore-menu__account-box">' +
            '<a href="./nhan-tai-cua-hang.html" class="cv-btn cv-btn--primary cv-btn--full">ĐẶT NHẬN TẠI CỬA HÀNG</a>' +
            '<h3 class="cv-explore-menu__account-title">TÀI KHOẢN CỔ VIỆT</h3>' +
            (user
              ? '<p style="margin:0;font-size:14px;">Xin chào, <strong>' + esc(user.fullName) + '</strong> (' + esc(user.email) + ')</p>' +
                '<a href="./tai-khoan.html" class="cv-btn cv-btn--primary cv-btn--full">QUẢN LÝ TÀI KHOẢN</a>' +
                (adminRole ? '<a href="./admin.html" class="cv-btn cv-btn--dark cv-btn--full">TRUNG TÂM QUẢN TRỊ</a>' : '') +
                '<button type="button" class="cv-btn cv-btn--outline cv-btn--full" id="btn-explore-logout">ĐĂNG XUẤT</button>'
              : '<a href="./dang-nhap.html" class="cv-btn cv-btn--primary cv-btn--full">ĐĂNG NHẬP TÀI KHOẢN</a>' +
                '<a href="./dang-ky.html" class="cv-btn cv-btn--outline cv-btn--full">TẠO TÀI KHOẢN MỚI</a>') +
            '<p class="cv-explore-menu__hours">7:00 – 21:30 mỗi ngày</p>' +
            '<p class="cv-explore-menu__motto">Gìn giữ vị quen. Kết nối tình thân.</p>' +
          '</div>' +
        '</div>' +
      '</div>';

    const btnSearch = document.getElementById('btn-open-search');
    if (btnSearch) btnSearch.addEventListener('click', openSearch);
    const btnCart = document.getElementById('btn-open-cart');
    if (btnCart) btnCart.addEventListener('click', openCart);

    /* Xử lý rê chuột mở thanh danh mục Sản phẩm (Figma 1813:7429) */
    const megaTrigger = document.getElementById('nav-mega-products');
    const megaBar = document.getElementById('cv-mega-menu');
    if (megaTrigger && megaBar) {
      let closeTimer = null;
      const openMega = function () {
        if (closeTimer) {
          clearTimeout(closeTimer);
          closeTimer = null;
        }
        const wasOpen = megaBar.classList.contains('is-open');
        megaTrigger.classList.add('is-open');
        megaBar.classList.add('is-open');
        if (!wasOpen && window.CoVietMotion && window.CoVietMotion.animateMegaMenu) {
          window.CoVietMotion.animateMegaMenu(megaBar);
        }
      };
      const scheduleCloseMega = function () {
        if (closeTimer) clearTimeout(closeTimer);
        closeTimer = setTimeout(function () {
          megaTrigger.classList.remove('is-open');
          megaBar.classList.remove('is-open');
        }, 120);
      };
      megaTrigger.addEventListener('mouseenter', openMega);
      megaTrigger.addEventListener('mouseleave', scheduleCloseMega);
      megaBar.addEventListener('mouseenter', openMega);
      megaBar.addEventListener('mouseleave', scheduleCloseMega);
    }
    const btnToggleExplore = document.getElementById('btn-toggle-explore');
    if (btnToggleExplore) {
      btnToggleExplore.addEventListener('click', function () {
        isExploreOpen = !isExploreOpen;
        renderHeader();
      });
    }
    const btnCloseExplore = document.getElementById('btn-close-explore');
    if (btnCloseExplore) {
      btnCloseExplore.addEventListener('click', function () {
        isExploreOpen = false;
        renderHeader();
      });
    }
    const btnExploreLogout = document.getElementById('btn-explore-logout');
    if (btnExploreLogout) {
      btnExploreLogout.addEventListener('click', function () {
        App.logout();
        isExploreOpen = false;
        showToast('Đã đăng xuất tài khoản Cổ Việt.');
        renderHeader();
      });
    }
  }

  function renderFooter() {
    const mount = document.getElementById('site-footer-mount');
    if (!mount) return;

    mount.innerHTML =
      '<footer class="site-footer">' +
        '<div class="cv-container">' +
          '<div class="site-footer__grid">' +
            '<div>' +
              '<a href="./index.html" aria-label="Cổ Việt">' + renderBrandLogo('footer') + '</a>' +
              '<p class="site-footer__desc">' +
                'Thương hiệu bánh trung thu mang cảm hứng từ nét đẹp văn hóa Việt, nơi hương vị truyền thống hòa quyện cùng tinh thần sáng tạo hiện đại. Cổ Việt trân trọng từng nguyên liệu, chăm chút từng chiếc bánh và gửi gắm trong mỗi hộp quà những giá trị của sự sum vầy, yêu thương và đoàn viên.' +
              '</p>' +
            '</div>' +

            '<div>' +
              '<h3 class="site-footer__col-title">THỰC ĐƠN BÁNH</h3>' +
              '<ul class="site-footer__links">' +
                '<li><a href="./san-pham.html?cat=banh-trung-thu">Bánh Trung thu</a></li>' +
                '<li><a href="./san-pham.html?cat=banh-quy">Bánh quy</a></li>' +
                '<li><a href="./san-pham.html?cat=banh-ngot">Bánh ngọt</a></li>' +
                '<li><a href="./san-pham.html?cat=socola">Socola</a></li>' +
                '<li><a href="./san-pham.html?cat=hop-qua">Hộp quà</a></li>' +
              '</ul>' +
            '</div>' +

            '<div>' +
              '<h3 class="site-footer__col-title">HỆ THỐNG CỬA HÀNG</h3>' +
              '<ul class="site-footer__links">' +
                '<li><button type="button" class="site-footer__store-btn" data-open-map="trang-tien"><strong>Hà Nội · Tràng Tiền</strong><span>48 Tràng Tiền, Hoàn Kiếm, Hà Nội</span></button></li>' +
                '<li><button type="button" class="site-footer__store-btn" data-open-map="pasteur"><strong>TP. Hồ Chí Minh · Pasteur</strong><span>128 Pasteur, Quận 1, TP.HCM</span></button></li>' +
                '<li><a href="./nhan-tai-cua-hang.html" class="site-footer__pickup-cta">Đặt nhận tại quầy</a></li>' +
              '</ul>' +
            '</div>' +

            '<div>' +
              '<h3 class="site-footer__col-title">CHĂM SÓC KHÁCH HÀNG</h3>' +
              '<ul class="site-footer__links">' +
                '<li><a href="./lien-he.html?tab=huong-dan">Chính sách giao hàng</a></li>' +
                '<li><a href="./lien-he.html?tab=doi-tra">Hướng dẫn bảo quản</a></li>' +
                '<li><a href="./lien-he.html">Đặt tiệc sự kiện</a></li>' +
                '<li><a href="./lien-he.html?tab=faq">Thiệp chúc tùy chỉnh</a></li>' +
                '<li><a href="./lien-he.html">Liên hệ bếp bánh</a></li>' +
              '</ul>' +
            '</div>' +
          '</div>' +

          '<div class="site-footer__bottom">' +
            '<span>© 2026 CỔ VIỆT. Bảo lưu mọi quyền.</span>' +
            '<div class="site-footer__bottom-links">' +
              '<a href="./lien-he.html?tab=doi-tra">Chính Sách Bảo Mật</a>' +
              '<span>·</span>' +
              '<a href="./lien-he.html?tab=huong-dan">Điều Khoản Dịch Vụ</a>' +
              '<span>·</span>' +
              '<a href="./admin-dang-nhap.html">Quản Trị Nội Bộ</a>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</footer>';
  }

  function ensureOverlayContainer() {
    let wrap = document.getElementById('cv-shared-overlays');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.id = 'cv-shared-overlays';
      document.body.appendChild(wrap);
    }
    return wrap;
  }

  function renderOverlays(searchKeyword) {
    const wrap = ensureOverlayContainer();
    const totals = App.getCartTotals();
    const kw = (searchKeyword || '').trim().toLowerCase();
    const allProds = App.getProducts();
    const matched = kw
      ? allProds.filter(function (p) {
          return (
            p.fullName.toLowerCase().indexOf(kw) !== -1 ||
            p.shortSummary.toLowerCase().indexOf(kw) !== -1
          );
        })
      : allProds.slice(0, 6);

    const cartRowsHtml =
      totals.items.length === 0
        ? '<div style="text-align:center;padding:56px 16px;color:#6e5648;">' +
            '<p style="font-weight:700;font-size:16px;margin-bottom:8px;">Giỏ bánh của bạn đang trống</p>' +
            '<p style="font-size:13.5px;margin-bottom:18px;">Hãy chọn những mẻ bánh tươi mới vừa ra lò từ bếp Cổ Việt.</p>' +
            '<a href="./san-pham.html" class="cv-btn cv-btn--primary">KHÁM PHÁ THỰC ĐƠN</a>' +
          '</div>'
        : totals.items
            .map(function (it) {
              const rawPack = String(it.packLabel || 'cái').trim();
              const unitText = rawPack.replace(/^1\s+/i, '').toLowerCase();
              return (
                '<div class="cv-cart-item cv-cart-item--figma">' +
                  '<img src="' + esc(Data.normalizeImgPath(it.img)) + '" alt="' + esc(it.name) + '" class="cv-cart-item__img" />' +
                  '<div class="cv-cart-item__info">' +
                    '<div class="cv-cart-item__top">' +
                      '<p class="cv-cart-item__name">' + esc(it.name) + '</p>' +
                      '<button type="button" class="cv-cart-item__del" data-cart-del="' + esc(it.key) + '">Xóa</button>' +
                    '</div>' +
                    '<div class="cv-cart-item__unit">' + fmt(it.unitPrice) + ' / ' + esc(unitText) + '</div>' +
                    '<div class="cv-cart-item__controls">' +
                      '<span class="cv-cart-item__price">' + fmt(it.unitPrice * it.quantity) + '</span>' +
                      '<div class="cv-qty-pill cv-qty-pill--white">' +
                        '<button type="button" data-cart-dec="' + esc(it.key) + '">-</button>' +
                        '<span>' + it.quantity + '</span>' +
                        '<button type="button" data-cart-inc="' + esc(it.key) + '">+</button>' +
                      '</div>' +
                    '</div>' +
                  '</div>' +
                '</div>'
              );
            })
            .join('');

    const searchCardsHtml = matched
      .slice(0, 6)
      .map(function (p) {
        return (
          '<a href="./chi-tiet-san-pham.html?slug=' + encodeURIComponent(p.slug) + '" class="cv-search-row">' +
            '<img src="' + esc(p.catalogImg) + '" alt="' + esc(p.fullName) + '" class="cv-search-row__img" />' +
            '<div class="cv-search-row__info">' +
              '<p class="cv-search-row__name">' + esc(p.fullName) + '</p>' +
              '<p class="cv-search-row__desc">' + esc(p.shortSummary) + '</p>' +
            '</div>' +
            '<span class="cv-search-row__price">' + fmt(p.price) + '</span>' +
          '</a>'
        );
      })
      .join('');

    wrap.innerHTML =
      '<div class="cv-backdrop ' + (isCartOpen || isSearchOpen ? 'is-open' : '') + '" id="cv-overlay-backdrop"></div>' +

      /* Ngăn kéo Giỏ hàng 480px chuẩn Figma 1255:2261 */
      '<aside class="cv-cart-drawer ' + (isCartOpen ? 'is-open' : '') + '" aria-label="Giỏ hàng Cổ Việt" data-node-id="1255:2261">' +
        '<div class="cv-cart-drawer__head cv-cart-drawer__head--dark">' +
          '<div>' +
            '<span class="cv-cart-drawer__eyebrow">TIỆM BÁNH CỔ VIỆT</span>' +
            '<h2 class="cv-cart-drawer__title">GIỎ HÀNG (' + totals.count + ')</h2>' +
          '</div>' +
          '<button type="button" class="cv-cart-drawer__close-round" id="btn-close-cart" aria-label="Đóng giỏ hàng">✕</button>' +
        '</div>' +
        '<div class="cv-cart-drawer__body cv-cart-drawer__body--white">' + cartRowsHtml + '</div>' +
        '<div class="cv-cart-drawer__foot">' +
          '<div class="cv-cart-drawer__row">' +
            '<span>Tạm tính (' + totals.count + ' sản phẩm)</span>' +
            '<strong>' + fmt(totals.subtotal) + '</strong>' +
          '</div>' +
          '<a href="./thanh-toan.html" class="cv-btn cv-btn--primary cv-btn--full cv-cart-drawer__checkout-btn">' +
            'TIẾN HÀNH THANH TOÁN • ' + fmt(totals.subtotal) +
          '</a>' +
        '</div>' +
      '</aside>' +

      /* Hộp thoại Tìm kiếm chuẩn Figma 1292:3642 */
      '<div class="cv-search-modal cv-search-modal--figma ' + (isSearchOpen ? 'is-open' : '') + '" role="dialog" aria-label="Tìm kiếm bánh Cổ Việt" data-node-id="1292:3642">' +
        '<div class="cv-search-modal__top">' +
          '<img src="' + ASSETS.iconSearchDark + '" alt="" width="20" height="20" />' +
          '<input type="search" id="cv-global-search-input" placeholder="Tìm bánh theo tên hoặc hương vị (VD: trung thu, hạnh nhân, tiramisu...)" value="' + esc(searchKeyword || '') + '" />' +
          '<button type="button" class="cv-search-esc-btn" id="btn-close-search" aria-label="Đóng tìm kiếm">ESC</button>' +
        '</div>' +
        '<div class="cv-search-list" id="cv-global-search-results">' + searchCardsHtml + '</div>' +
      '</div>' +

      '<div class="cv-toast" id="cv-toast-banner" role="status">' +
        '<span class="cv-toast__dot"></span>' +
        '<span id="cv-toast-text"></span>' +
      '</div>';

    const backdrop = document.getElementById('cv-overlay-backdrop');
    if (backdrop) {
      backdrop.addEventListener('click', function () {
        isCartOpen = false;
        isSearchOpen = false;
        renderOverlays();
      });
    }
    const closeCartBtn = document.getElementById('btn-close-cart');
    if (closeCartBtn) {
      closeCartBtn.addEventListener('click', function () {
        isCartOpen = false;
        renderOverlays();
      });
    }
    const closeSearchBtn = document.getElementById('btn-close-search');
    if (closeSearchBtn) {
      closeSearchBtn.addEventListener('click', function () {
        isSearchOpen = false;
        renderOverlays();
      });
    }

    wrap.querySelectorAll('[data-cart-dec]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        App.updateCartQty(btn.getAttribute('data-cart-dec'), -1);
      });
    });
    wrap.querySelectorAll('[data-cart-inc]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        App.updateCartQty(btn.getAttribute('data-cart-inc'), 1);
      });
    });
    wrap.querySelectorAll('[data-cart-del]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        App.removeCartItem(btn.getAttribute('data-cart-del'));
      });
    });

    const searchInput = document.getElementById('cv-global-search-input');
    if (searchInput) {
      if (isSearchOpen) {
        setTimeout(function () {
          searchInput.focus();
        }, 30);
      }
      searchInput.addEventListener('input', function () {
        const val = searchInput.value;
        updateSearchResultsOnly(val);
      });
      searchInput.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && searchInput.value.trim()) {
          window.location.href =
            './san-pham.html?q=' + encodeURIComponent(searchInput.value.trim());
        }
      });
    }

    wrap.querySelectorAll('[data-quick-kw]').forEach(function (tag) {
      tag.addEventListener('click', function () {
        const val = tag.getAttribute('data-quick-kw');
        if (searchInput) {
          searchInput.value = val;
          updateSearchResultsOnly(val);
        }
      });
    });
  }

  function updateSearchResultsOnly(rawKw) {
    const box = document.getElementById('cv-global-search-results');
    if (!box) return;
    const kw = String(rawKw || '').trim().toLowerCase();
    const list = App.getProducts().filter(function (p) {
      return (
        !kw ||
        p.fullName.toLowerCase().indexOf(kw) !== -1 ||
        p.shortSummary.toLowerCase().indexOf(kw) !== -1
      );
    });
    box.innerHTML =
      list.length === 0
        ? '<p style="padding:20px 24px;color:#6e5648;margin:0;">Không tìm thấy sản phẩm khớp từ khóa.</p>'
        : list
            .slice(0, 6)
            .map(function (p) {
              return (
                '<a href="./chi-tiet-san-pham.html?slug=' + encodeURIComponent(p.slug) + '" class="cv-search-row">' +
                  '<img src="' + esc(p.catalogImg) + '" alt="' + esc(p.fullName) + '" class="cv-search-row__img" />' +
                  '<div class="cv-search-row__info">' +
                    '<p class="cv-search-row__name">' + esc(p.fullName) + '</p>' +
                    '<p class="cv-search-row__desc">' + esc(p.shortSummary) + '</p>' +
                  '</div>' +
                  '<span class="cv-search-row__price">' + fmt(p.price) + '</span>' +
                '</a>'
              );
            })
            .join('');
  }

  function openCart() {
    isSearchOpen = false;
    isExploreOpen = false;
    isCartOpen = true;
    renderHeader();
    renderOverlays();
  }

  function openSearch() {
    isCartOpen = false;
    isExploreOpen = false;
    isSearchOpen = true;
    renderHeader();
    renderOverlays('');
  }

  function showToast(msg) {
    ensureOverlayContainer();
    let banner = document.getElementById('cv-toast-banner');
    if (!banner) {
      renderOverlays();
      banner = document.getElementById('cv-toast-banner');
    }
    const txt = document.getElementById('cv-toast-text');
    if (txt) txt.textContent = msg;
    if (banner) {
      banner.classList.add('is-visible');
      if (toastTimer) clearTimeout(toastTimer);
      toastTimer = setTimeout(function () {
        banner.classList.remove('is-visible');
      }, 2800);
    }
  }

  const STORE_MAPS = {
    'trang-tien': {
      key: 'trang-tien',
      label: 'Hà Nội · Tràng Tiền',
      title: 'Cổ Việt — Tràng Tiền (Hà Nội)',
      address: '48 Tràng Tiền, Quận Hoàn Kiếm, Hà Nội',
      hours: 'Mở cửa hàng ngày: 7:00 – 21:30 · Hotline: 0901 234 567',
      embedUrl: 'https://maps.google.com/maps?q=48+Trang+Tien,+Hoan+Kiem,+Ha+Noi&t=&z=16&ie=UTF8&iwloc=&output=embed',
      externalUrl: 'https://www.google.com/maps/search/?api=1&query=48+Tr%C3%A0ng+Ti%E1%BB%81n,+Ho%C3%A0n+Ki%E1%BA%BFm,+H%C3%A0+N%E1%BB%99i',
    },
    pasteur: {
      key: 'pasteur',
      label: 'TP.HCM · Pasteur',
      title: 'Cổ Việt — Pasteur (TP. Hồ Chí Minh)',
      address: '128 Pasteur, Quận 1, TP. Hồ Chí Minh',
      hours: 'Mở cửa hàng ngày: 7:00 – 21:30 · Hotline: 0901 234 567',
      embedUrl: 'https://maps.google.com/maps?q=128+Pasteur,+Quan+1,+Ho+Chi+Minh&t=&z=16&ie=UTF8&iwloc=&output=embed',
      externalUrl: 'https://www.google.com/maps/search/?api=1&query=128+Pasteur,+Qu%E1%BA%ADn+1,+TP.+H%E1%BB%93+Ch%C3%AD+Minh',
    },
  };

  function closeStoreMap() {
    const existing = document.getElementById('cv-store-map-root');
    if (existing) existing.remove();
  }

  function openStoreMap(storeKey) {
    const store = STORE_MAPS[storeKey] || STORE_MAPS['trang-tien'];
    closeStoreMap();

    const root = document.createElement('div');
    root.id = 'cv-store-map-root';
    root.className = 'cv-map-overlay';
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-label', 'Bản đồ cửa hàng ' + store.title);
    root.innerHTML =
      '<div class="cv-map-modal">' +
        '<div class="cv-map-modal__head">' +
          '<div>' +
            '<span class="cv-map-modal__eyebrow">HỆ THỐNG CỬA HÀNG CỔ VIỆT</span>' +
            '<h3>' + esc(store.title) + '</h3>' +
            '<p>' + esc(store.address) + ' · ' + esc(store.hours) + '</p>' +
          '</div>' +
          '<button type="button" class="cv-cart-drawer__close-round" id="btn-close-store-map" aria-label="Đóng bản đồ">✕</button>' +
        '</div>' +
        '<div class="cv-map-modal__tabs">' +
          '<button type="button" class="cv-map-tab ' + (store.key === 'trang-tien' ? 'is-active' : '') + '" data-switch-map="trang-tien">Hà Nội · 48 Tràng Tiền</button>' +
          '<button type="button" class="cv-map-tab ' + (store.key === 'pasteur' ? 'is-active' : '') + '" data-switch-map="pasteur">TP.HCM · 128 Pasteur</button>' +
        '</div>' +
        '<div class="cv-map-modal__frame-wrap">' +
          '<iframe src="' + esc(store.embedUrl) + '" title="' + esc(store.title) + '" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>' +
        '</div>' +
        '<div class="cv-map-modal__foot">' +
          '<a href="./nhan-tai-cua-hang.html" class="cv-btn cv-btn--outline cv-btn--sm">Đặt nhận tại quầy</a>' +
          '<a href="' + esc(store.externalUrl) + '" target="_blank" rel="noopener noreferrer" class="cv-btn cv-btn--primary cv-btn--sm">Mở Google Maps chỉ đường ↗</a>' +
        '</div>' +
      '</div>';

    document.body.appendChild(root);

    root.addEventListener('click', function (e) {
      if (e.target === root) closeStoreMap();
    });
    const closeBtn = document.getElementById('btn-close-store-map');
    if (closeBtn) closeBtn.addEventListener('click', closeStoreMap);
    root.querySelectorAll('[data-switch-map]').forEach(function (b) {
      b.addEventListener('click', function () {
        openStoreMap(b.getAttribute('data-switch-map'));
      });
    });
  }

  document.addEventListener('click', function (e) {
    const trigger = e.target && e.target.closest ? e.target.closest('[data-open-map]') : null;
    if (trigger) {
      e.preventDefault();
      openStoreMap(trigger.getAttribute('data-open-map'));
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      closeStoreMap();
      if (isCartOpen || isSearchOpen || isExploreOpen) {
        isCartOpen = false;
        isSearchOpen = false;
        isExploreOpen = false;
        renderHeader();
        renderOverlays();
      }
    }
  });

  function initShell() {
    renderHeader();
    renderFooter();
    renderOverlays();

    function syncHeaderScrollShadow() {
      const hdr = document.querySelector('.site-header');
      if (hdr) hdr.classList.toggle('is-scrolled', window.scrollY > 12);
    }
    window.addEventListener('scroll', syncHeaderScrollShadow, { passive: true });
    syncHeaderScrollShadow();

    let lastCartCount = App.getCartTotals().count;
    let lastUserId = App.getUser() ? App.getUser().id : null;

    App.subscribe(function () {
      const curCount = App.getCartTotals().count;
      const curUserId = App.getUser() ? App.getUser().id : null;
      if (curUserId !== lastUserId) {
        lastUserId = curUserId;
        lastCartCount = curCount;
        renderHeader();
      } else if (curCount !== lastCartCount) {
        const grew = curCount > lastCartCount;
        lastCartCount = curCount;
        const badge = document.getElementById('header-cart-count');
        if (badge) badge.textContent = String(curCount);
        if (grew && window.CoVietMotion && window.CoVietMotion.animateCartBump) {
          window.CoVietMotion.animateCartBump();
        }
      }
      if (isCartOpen) {
        renderOverlays();
      }
    });
    App.loadProducts();
  }

  window.CoVietShell = {
    initShell: initShell,
    renderBrandLogo: renderBrandLogo,
    openCart: openCart,
    openSearch: openSearch,
    openStoreMap: openStoreMap,
    showToast: showToast,
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initShell);
  } else {
    initShell();
  }
})();
