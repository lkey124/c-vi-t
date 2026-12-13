/* ==========================================================================
   LOGIC TRANG SẢN PHẨM (1245:1280 & 1496:8824) & CHI TIẾT SẢN PHẨM (1245:1675)
   Hỗ trợ lọc Danh mục (gồm Bánh Trung Thu), Khoảng giá, Hộp thoại Lọc Mobile/Tablet
   ========================================================================== */
(function () {
  'use strict';

  const Data = window.CoVietData;
  const App = window.CoViet;
  const Shell = window.CoVietShell;
  const esc = Data.escapeHtml;
  const fmt = Data.formatVND;

  /* ---------- 1. TRANG DANH SÁCH SẢN PHẨM ---------- */
  function initCatalogPage() {
    const grid = document.getElementById('catalog-products-grid');
    if (!grid) return;

    const params = new URLSearchParams(window.location.search);
    const state = {
      category: params.get('cat') || 'all',
      priceRange: 'all',
      sort: 'newest',
      query: params.get('q') || '',
      page: Number(params.get('page')) || 1,
      cardQtys: {},
    };

    const searchDesktop = document.getElementById('catalog-search-desktop');
    const searchMobile = document.getElementById('catalog-search-mobile');
    const sortDesktop = document.getElementById('catalog-sort-desktop');
    const sortMobile = document.getElementById('catalog-sort-mobile');
    const catContainer = document.getElementById('catalog-sidebar-cats');
    const sheet = document.getElementById('cv-filter-sheet');
    const sheetCats = document.getElementById('sheet-cat-radios');
    const btnApplySheet = document.getElementById('btn-apply-filter-sheet');

    if (searchDesktop) searchDesktop.value = state.query;
    if (searchMobile) searchMobile.value = state.query;

    function getFilteredList(overrideState) {
      const s = overrideState || state;
      let list = App.getProducts().slice();

      if (s.category === 'all' && !s.query.trim() && s.priceRange === 'all') {
        // Ưu tiên 18 sản phẩm danh mục chính (9 Bánh quy/ngọt 1245:1280 + 9 Bánh trung thu 1496:8824)
        const mains = list.filter(function (p) {
          return p.isCatalogMain;
        });
        if (mains.length >= 9) list = mains;
      }

      if (s.category && s.category !== 'all') {
        list = list.filter(function (p) {
          return (
            p.category === s.category ||
            (Array.isArray(p.extraCategories) && p.extraCategories.indexOf(s.category) !== -1)
          );
        });
      }

      if (s.priceRange === 'under60') {
        list = list.filter(function (p) {
          return p.price < 60000;
        });
      } else if (s.priceRange === 'from60') {
        list = list.filter(function (p) {
          return p.price >= 60000;
        });
      }

      if (s.query && s.query.trim()) {
        const kw = s.query.trim().toLowerCase();
        list = list.filter(function (p) {
          return (
            p.fullName.toLowerCase().indexOf(kw) !== -1 ||
            p.shortSummary.toLowerCase().indexOf(kw) !== -1
          );
        });
      }

      if (s.sort === 'price-asc') {
        list.sort(function (a, b) {
          return a.price - b.price;
        });
      } else if (s.sort === 'price-desc') {
        list.sort(function (a, b) {
          return b.price - a.price;
        });
      } else {
        list.sort(function (a, b) {
          return (a.sortOrder || 99) - (b.sortOrder || 99);
        });
      }

      return list;
    }

    function renderSidebarCategories() {
      const catMainSlugs = Data.CATEGORIES.filter(function (c) {
        return c.slug !== 'hop-qua';
      });
      if (catContainer) {
        catContainer.innerHTML = catMainSlugs
          .map(function (c) {
            return (
              '<button type="button" class="catalog-cat-btn ' +
              (state.category === c.slug ? 'is-active' : '') +
              '" data-cat-slug="' +
              esc(c.slug) +
              '">' +
              '<span>' + esc(c.name) + '</span>' +
              '</button>'
            );
          })
          .join('');

        catContainer.querySelectorAll('[data-cat-slug]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            state.category = btn.getAttribute('data-cat-slug');
            state.page = 1;
            renderCatalog();
          });
        });
      }

      const giftBox = document.getElementById('catalog-sidebar-gifts');
      const giftToggle = document.getElementById('btn-toggle-gift-group');
      if (giftBox) {
        if (state.category === 'hop-qua') {
          giftBox.hidden = false;
          if (giftToggle) giftToggle.setAttribute('aria-expanded', 'true');
        }
        giftBox.querySelectorAll('[data-gift-cat]').forEach(function (btn) {
          const slug = btn.getAttribute('data-gift-cat');
          btn.classList.toggle('is-active', state.category === slug);
          if (!btn.dataset.bound) {
            btn.dataset.bound = '1';
            btn.addEventListener('click', function () {
              state.category = btn.getAttribute('data-gift-cat');
              state.page = 1;
              renderCatalog();
            });
          }
        });
      }

      document.querySelectorAll('[data-price-filter]').forEach(function (btn) {
        btn.classList.toggle('is-active', btn.getAttribute('data-price-filter') === state.priceRange);
      });
    }

    function renderCatalog() {
      renderSidebarCategories();
      const filtered = getFilteredList();
      const perPage = 9;
      const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
      if (state.page > totalPages) state.page = 1;

      const start = (state.page - 1) * perPage;
      const pageItems = filtered.slice(start, start + perPage);

      const summaryText =
        'Hiển thị ' + pageItems.length + ' / ' + filtered.length + ' sản phẩm';
      const summaryEl = document.getElementById('catalog-count-summary');
      const summaryMob = document.getElementById('catalog-count-mobile');
      if (summaryEl) summaryEl.textContent = summaryText;
      if (summaryMob) summaryMob.textContent = summaryText;

      if (pageItems.length === 0) {
        grid.innerHTML =
          '<div class="cv-card" style="grid-column:1/-1;text-align:center;padding:48px 20px;">' +
            '<h3 style="margin:0 0 8px;">Không tìm thấy sản phẩm phù hợp</h3>' +
            '<p style="color:#6e5648;margin:0 0 18px;">Hãy thử xóa bộ lọc hoặc chọn một danh mục bánh khác.</p>' +
            '<button type="button" class="cv-btn cv-btn--primary" id="btn-empty-reset">XEM TẤT CẢ BÁNH</button>' +
          '</div>';
        const resetBtn = document.getElementById('btn-empty-reset');
        if (resetBtn) {
          resetBtn.addEventListener('click', function () {
            state.category = 'all';
            state.priceRange = 'all';
            state.query = '';
            state.page = 1;
            if (searchDesktop) searchDesktop.value = '';
            if (searchMobile) searchMobile.value = '';
            renderCatalog();
          });
        }
      } else {
        grid.innerHTML = pageItems
          .map(function (p) {
            const q = state.cardQtys[p.slug] || 1;
            const titleHtml =
              Array.isArray(p.nameLines) && p.nameLines.length
                ? p.nameLines.map(esc).join('<br/>')
                : esc(p.fullName);
            return (
              '<article class="catalog-card">' +
                '<div>' +
                  '<a href="./chi-tiet-san-pham.html?slug=' + encodeURIComponent(p.slug) + '" class="catalog-card__img-wrap">' +
                    '<img src="' + esc(p.catalogImg) + '" alt="' + esc(p.fullName) + '" />' +
                  '</a>' +
                  '<div class="catalog-card__body">' +
                    '<a href="./chi-tiet-san-pham.html?slug=' + encodeURIComponent(p.slug) + '">' +
                      '<h3 class="catalog-card__title">' + titleHtml + '</h3>' +
                    '</a>' +
                    '<p class="catalog-card__desc">' + esc(p.shortSummary) + '</p>' +
                  '</div>' +
                '</div>' +

                '<div class="catalog-card__foot">' +
                  '<div class="catalog-card__price-row">' +
                    '<div>' +
                      '<span class="catalog-card__price-label">GIÁ LẺ</span>' +
                      '<span class="catalog-card__price">' + fmt(p.price) + '</span> ' +
                      '<span class="catalog-card__unit">' + esc(p.unitLabel || '/ cái') + '</span>' +
                    '</div>' +
                    '<div class="cv-qty-pill">' +
                      '<button type="button" data-card-dec="' + esc(p.slug) + '">-</button>' +
                      '<span>' + q + '</span>' +
                      '<button type="button" data-card-inc="' + esc(p.slug) + '">+</button>' +
                    '</div>' +
                  '</div>' +
                  '<button type="button" class="catalog-card__add-btn" data-card-add="' + esc(p.slug) + '">' +
                    '<span>THÊM VÀO GIỎ HÀNG</span>' +
                    '<img src="' + Data.ASSETS.iconCardBag + '" alt="" width="14" height="14" />' +
                  '</button>' +
                '</div>' +
              '</article>'
            );
          })
          .join('');

        grid.querySelectorAll('[data-card-dec]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            const slug = btn.getAttribute('data-card-dec');
            state.cardQtys[slug] = Math.max(1, (state.cardQtys[slug] || 1) - 1);
            const span = btn.parentElement.querySelector('span');
            if (span) {
              span.textContent = String(state.cardQtys[slug]);
              if (window.CoVietMotion && window.CoVietMotion.animateQtyBump) {
                window.CoVietMotion.animateQtyBump(span);
              }
            }
          });
        });
        grid.querySelectorAll('[data-card-inc]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            const slug = btn.getAttribute('data-card-inc');
            state.cardQtys[slug] = (state.cardQtys[slug] || 1) + 1;
            const span = btn.parentElement.querySelector('span');
            if (span) {
              span.textContent = String(state.cardQtys[slug]);
              if (window.CoVietMotion && window.CoVietMotion.animateQtyBump) {
                window.CoVietMotion.animateQtyBump(span);
              }
            }
          });
        });
        grid.querySelectorAll('[data-card-add]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            const slug = btn.getAttribute('data-card-add');
            const qty = state.cardQtys[slug] || 1;
            App.addToCart(slug, qty, '1 CÁI');
            state.cardQtys[slug] = 1;
            const foot = btn.closest('.catalog-card__foot');
            const pillSpan = foot ? foot.querySelector('.cv-qty-pill span') : null;
            if (pillSpan) pillSpan.textContent = '1';
            if (window.CoVietMotion && window.CoVietMotion.animateFlyToCart) {
              window.CoVietMotion.animateFlyToCart(btn);
            }
          });
        });

        if (window.CoVietMotion && window.CoVietMotion.animateCardsStagger) {
          window.CoVietMotion.animateCardsStagger('#catalog-products-grid', '.catalog-card');
        }
      }

      const pageBtns = document.getElementById('catalog-pagination-btns');
      if (pageBtns) {
        if (totalPages <= 1) {
          pageBtns.innerHTML = '';
        } else {
          let html = '';
          for (let i = 1; i <= totalPages; i++) {
            const label =
              state.category === 'all' && i === 1
                ? '1 · Bánh quy & Ngọt'
                : state.category === 'all' && i === 2
                  ? '2 · Bánh Trung Thu'
                  : 'Trang ' + i;
            html +=
              '<button type="button" class="catalog-page-btn ' +
              (state.page === i ? 'is-active' : '') +
              '" data-goto-page="' +
              i +
              '">' +
              label +
              '</button>';
          }
          pageBtns.innerHTML = html;
          pageBtns.querySelectorAll('[data-goto-page]').forEach(function (b) {
            b.addEventListener('click', function () {
              state.page = Number(b.getAttribute('data-goto-page'));
              renderCatalog();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            });
          });
        }
      }
    }

    [
      ['btn-toggle-cat-group', 'catalog-sidebar-cats'],
      ['btn-toggle-gift-group', 'catalog-sidebar-gifts'],
      ['btn-toggle-price-group', 'catalog-sidebar-prices'],
    ].forEach(function (pair) {
      const btn = document.getElementById(pair[0]);
      const listEl = document.getElementById(pair[1]);
      if (!btn || !listEl) return;
      btn.addEventListener('click', function () {
        const nextHidden = !listEl.hidden;
        listEl.hidden = nextHidden;
        btn.setAttribute('aria-expanded', nextHidden ? 'false' : 'true');
        const chev = btn.querySelector('.catalog-filter-group__chev');
        if (chev) chev.textContent = nextHidden ? '⌄' : '⌃';
      });
    });

    document.querySelectorAll('[data-price-filter]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.priceRange = btn.getAttribute('data-price-filter');
        state.page = 1;
        renderCatalog();
      });
    });

    if (searchDesktop) {
      searchDesktop.addEventListener('input', function () {
        state.query = searchDesktop.value;
        if (searchMobile) searchMobile.value = state.query;
        state.page = 1;
        renderCatalog();
      });
    }
    if (searchMobile) {
      searchMobile.addEventListener('input', function () {
        state.query = searchMobile.value;
        if (searchDesktop) searchDesktop.value = state.query;
        state.page = 1;
        renderCatalog();
      });
    }
    if (sortDesktop) {
      sortDesktop.addEventListener('change', function () {
        state.sort = sortDesktop.value;
        if (sortMobile) sortMobile.value = state.sort;
        renderCatalog();
      });
    }
    if (sortMobile) {
      sortMobile.addEventListener('change', function () {
        state.sort = sortMobile.value;
        if (sortDesktop) sortDesktop.value = state.sort;
        renderCatalog();
      });
    }

    /* Hộp thoại LỌC SẢN PHẨM (1508:11579 & 1385:5510) */
    function syncFilterSheetUI() {
      if (!sheetCats) return;
      sheetCats.innerHTML = Data.CATEGORIES.map(function (c) {
        const label = c.slug === 'all' ? 'Tất cả sản phẩm' : c.name;
        return (
          '<label class="cv-radio-label">' +
            '<input type="radio" name="sheet-cat" value="' + esc(c.slug) + '" ' +
            (state.category === c.slug ? 'checked' : '') + ' />' +
            '<span>' + esc(label) + '</span>' +
          '</label>'
        );
      }).join('');

      document.querySelectorAll('input[name="sheet-price"]').forEach(function (r) {
        r.checked = r.value === state.priceRange;
      });
      document.querySelectorAll('input[name="sheet-sort"]').forEach(function (r) {
        r.checked = r.value === state.sort;
      });
      updateSheetPreviewCount();

      sheet.querySelectorAll('input[type="radio"]').forEach(function (r) {
        r.addEventListener('change', updateSheetPreviewCount);
      });
    }

    function readSheetDraft() {
      const catEl = document.querySelector('input[name="sheet-cat"]:checked');
      const priceEl = document.querySelector('input[name="sheet-price"]:checked');
      const sortEl = document.querySelector('input[name="sheet-sort"]:checked');
      return {
        category: catEl ? catEl.value : 'all',
        priceRange: priceEl ? priceEl.value : 'all',
        sort: sortEl ? sortEl.value : 'newest',
        query: state.query,
      };
    }

    function updateSheetPreviewCount() {
      if (!btnApplySheet) return;
      const draft = readSheetDraft();
      const cnt = getFilteredList(draft).length;
      btnApplySheet.textContent = 'XEM ' + cnt + ' SẢN PHẨM';
    }

    const btnOpenSheet = document.getElementById('btn-open-filter-sheet');
    if (btnOpenSheet && sheet) {
      btnOpenSheet.addEventListener('click', function () {
        syncFilterSheetUI();
        sheet.classList.add('is-open');
      });
    }
    const btnCloseSheet = document.getElementById('btn-close-filter-sheet');
    if (btnCloseSheet && sheet) {
      btnCloseSheet.addEventListener('click', function () {
        sheet.classList.remove('is-open');
      });
    }
    const btnResetSheet = document.getElementById('btn-reset-filter-sheet');
    if (btnResetSheet && sheet) {
      btnResetSheet.addEventListener('click', function () {
        state.category = 'all';
        state.priceRange = 'all';
        state.sort = 'newest';
        state.page = 1;
        syncFilterSheetUI();
      });
    }
    if (btnApplySheet && sheet) {
      btnApplySheet.addEventListener('click', function () {
        const draft = readSheetDraft();
        state.category = draft.category;
        state.priceRange = draft.priceRange;
        state.sort = draft.sort;
        state.page = 1;
        if (sortDesktop) sortDesktop.value = state.sort;
        if (sortMobile) sortMobile.value = state.sort;
        sheet.classList.remove('is-open');
        renderCatalog();
      });
    }

    renderCatalog();
    App.subscribe(renderCatalog);
  }

  /* ---------- 2. TRANG CHI TIẾT SẢN PHẨM ---------- */
  function initDetailPage() {
    const root = document.getElementById('product-detail-root');
    if (!root) return;

    const params = new URLSearchParams(window.location.search);
    let slug = params.get('slug') || '';
    if (!slug) {
      const parts = window.location.pathname.split('/').filter(Boolean);
      if (parts.length >= 2 && parts[0] === 'chi-tiet-san-pham') {
        slug = parts[1];
      }
    }

    const detailState = {
      photoIdx: 0,
      packIdx: 0,
      qty: 1,
    };

    const PACKS = [
      { label: '1 CÁI', mult: 1 },
      { label: 'HỘP 4 CÁI (-5%)', mult: 3.8 },
      { label: 'HỘP QUÀ 6 CÁI (-10%)', mult: 5.4 },
    ];

    function renderDetail() {
      const product = App.findProduct(slug);
      document.title = product.fullName + ' — CỔ VIỆT';

      const gallery =
        Array.isArray(product.gallery) && product.gallery.length
          ? product.gallery
          : [product.catalogImg];
      const activeImg = gallery[detailState.photoIdx] || gallery[0];
      const pack = PACKS[detailState.packIdx] || PACKS[0];
      const computedPrice = Math.round((product.price * pack.mult) / 1000) * 1000;

      const others = App.getProducts()
        .filter(function (p) {
          return p.slug !== product.slug;
        })
        .slice(0, 4);

      const specs = Array.isArray(product.specs) && product.specs.length
        ? product.specs
        : [
            { num: '01', title: 'KẾT CẤU & HƯƠNG VỊ', body: product.shortSummary },
            { num: '02', title: 'NGUYÊN LIỆU CHỌN LỌC', body: 'Tuyển chọn kỹ lưỡng tại bếp bánh thủ công Cổ Việt.' },
            { num: '03', title: 'BẢO QUẢN & THƯỞNG THỨC', body: 'Bảo quản nơi khô thoáng, ngon hơn khi thưởng thức cùng trà nóng.' },
          ];

      root.innerHTML =
        '<nav class="cv-breadcrumb">' +
          '<a href="./index.html">Trang chủ</a><span>/</span>' +
          '<a href="./san-pham.html">Sản phẩm</a><span>/</span>' +
          '<span>' + esc(product.fullName) + '</span>' +
        '</nav>' +

        '<section class="detail-hero">' +
          '<div>' +
            '<div class="detail-gallery__main">' +
              '<img src="' + esc(activeImg) + '" alt="' + esc(product.fullName) + '" />' +
            '</div>' +
            '<div class="detail-gallery__thumbs">' +
              gallery
                .map(function (g, idx) {
                  return (
                    '<button type="button" class="detail-thumb-btn ' +
                    (idx === detailState.photoIdx ? 'is-active' : '') +
                    '" data-thumb-idx="' +
                    idx +
                    '">' +
                    '<img src="' + esc(g) + '" alt="Góc chụp ' + (idx + 1) + '" />' +
                    '</button>'
                  );
                })
                .join('') +
            '</div>' +
          '</div>' +

          '<div class="detail-info">' +
            '<span class="detail-badge">' + esc(product.badgeText || 'BẾP BÁNH CỔ VIỆT') + '</span>' +
            '<h1 class="detail-title">' + esc(product.fullName) + '</h1>' +
            '<div class="detail-price">' +
              fmt(computedPrice) + ' <small>' + (detailState.packIdx === 0 ? esc(product.unitLabel || '/ cái') : '') + '</small>' +
            '</div>' +
            '<p class="detail-desc">' + esc(product.detailDescription || product.shortSummary) + '</p>' +

            '<div style="font-size:12.5px;font-weight:700;text-transform:uppercase;color:#6e5648;margin-bottom:8px;">CHỌN QUY CÁCH ĐÓNG GÓI</div>' +
            '<div class="detail-packs">' +
              PACKS.map(function (pk, idx) {
                return (
                  '<button type="button" class="detail-pack-btn ' +
                  (idx === detailState.packIdx ? 'is-active' : '') +
                  '" data-pack-idx="' +
                  idx +
                  '">' +
                  esc(pk.label) +
                  '</button>'
                );
              }).join('') +
            '</div>' +

            '<div class="detail-actions">' +
              '<div class="cv-qty-pill" style="height:46px;padding:0 10px;">' +
                '<button type="button" id="detail-qty-dec">-</button>' +
                '<span style="min-width:28px;font-size:14px;">' + detailState.qty + '</span>' +
                '<button type="button" id="detail-qty-inc">+</button>' +
              '</div>' +
              '<button type="button" class="cv-btn cv-btn--primary" style="flex:1;" id="detail-add-cart">' +
                'THÊM VÀO GIỎ HÀNG' +
              '</button>' +
            '</div>' +

            '<div style="display:flex;gap:10px;flex-wrap:wrap;">' +
              '<button type="button" class="cv-btn cv-btn--outline" style="flex:1;" id="detail-buy-now">ĐẶT GIAO NGAY</button>' +
              '<a href="./nhan-tai-cua-hang.html" class="cv-btn cv-btn--ghost" style="flex:1;">NHẬN TẠI CỬA HÀNG</a>' +
            '</div>' +
          '</div>' +
        '</section>' +

        '<section class="detail-story">' +
          '<div>' +
            '<p style="font-size:12px;font-weight:800;letter-spacing:1.6px;color:#991d20;text-transform:uppercase;margin:0 0 10px;">CÂU CHUYỆN CHIẾC BÁNH</p>' +
            '<h2 style="font-family:var(--font-condensed-black);font-size:34px;line-height:1.12;text-transform:uppercase;margin:0 0 16px;">' +
              (Array.isArray(product.storyHeadline) ? product.storyHeadline.map(esc).join('<br/>') : 'TINH HOA THỦ CÔNG CỔ VIỆT.') +
            '</h2>' +
            '<p style="color:#5c5347;line-height:1.7;margin:0 0 16px;">' +
              esc(product.storyBody || product.detailDescription) +
            '</p>' +
            '<p style="color:#991d20;font-weight:700;margin:0;">' +
              esc(product.storyMotto || 'Gìn giữ vị quen. Kết nối tình thân.') +
            '</p>' +
          '</div>' +
          '<div class="detail-specs">' +
            specs
              .map(function (sp) {
                return (
                  '<div class="detail-spec-item">' +
                    '<strong>' + esc(sp.num) + ' · ' + esc(sp.title) + '</strong>' +
                    '<div style="font-size:14px;color:#5c5347;">' + esc(sp.body) + '</div>' +
                  '</div>'
                );
              })
              .join('') +
          '</div>' +
        '</section>' +

        '<section>' +
          '<div class="home-section-head">' +
            '<h2>CÓ THỂ BẠN CŨNG THÍCH</h2>' +
            '<div class="home-section-head__line"></div>' +
          '</div>' +
          '<div class="home-best-grid">' +
            others
              .map(function (o) {
                return (
                  '<article class="home-best-card">' +
                    '<div>' +
                      '<a href="./chi-tiet-san-pham.html?slug=' + encodeURIComponent(o.slug) + '" class="home-best-card__img">' +
                        '<img src="' + esc(o.catalogImg) + '" alt="' + esc(o.fullName) + '" />' +
                      '</a>' +
                      '<a href="./chi-tiet-san-pham.html?slug=' + encodeURIComponent(o.slug) + '">' +
                        '<h3 class="home-best-card__name">' + esc(o.fullName) + '</h3>' +
                      '</a>' +
                      '<p class="home-best-card__desc">' + esc(o.shortSummary) + '</p>' +
                    '</div>' +
                    '<div class="home-best-card__foot">' +
                      '<span class="home-best-card__price">' + fmt(o.price) + '</span>' +
                      '<button type="button" class="home-best-card__plus" data-rel-add="' + esc(o.slug) + '">+</button>' +
                    '</div>' +
                  '</article>'
                );
              })
              .join('') +
          '</div>' +
        '</section>';

      root.querySelectorAll('[data-thumb-idx]').forEach(function (b) {
        b.addEventListener('click', function () {
          detailState.photoIdx = Number(b.getAttribute('data-thumb-idx'));
          renderDetail();
        });
      });
      root.querySelectorAll('[data-pack-idx]').forEach(function (b) {
        b.addEventListener('click', function () {
          detailState.packIdx = Number(b.getAttribute('data-pack-idx'));
          renderDetail();
        });
      });
      document.getElementById('detail-qty-dec').addEventListener('click', function () {
        detailState.qty = Math.max(1, detailState.qty - 1);
        renderDetail();
      });
      document.getElementById('detail-qty-inc').addEventListener('click', function () {
        detailState.qty += 1;
        renderDetail();
      });
      document.getElementById('detail-add-cart').addEventListener('click', function () {
        App.addToCart(product, detailState.qty, pack.label, computedPrice);
      });
      document.getElementById('detail-buy-now').addEventListener('click', function () {
        App.addToCart(product, detailState.qty, pack.label, computedPrice);
        window.location.href = './thanh-toan.html';
      });
      root.querySelectorAll('[data-rel-add]').forEach(function (b) {
        b.addEventListener('click', function () {
          App.addToCart(b.getAttribute('data-rel-add'), 1, '1 CÁI');
        });
      });
    }

    renderDetail();
    App.subscribe(renderDetail);
  }

  document.addEventListener('DOMContentLoaded', function () {
    initCatalogPage();
    initDetailPage();
    if (Shell && typeof Shell.showToast === 'function') {
      // Sẵn sàng
    }
  });
})();
