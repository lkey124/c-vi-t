/* ==========================================================================
   TRUNG TÂM QUẢN TRỊ NỘI BỘ CỔ VIỆT (ADMIN 01 → ADMIN 15 — VANILLA JS THUẦN)
   Kết nối trực tiếp SQLite REST API (/api/admin/*) kèm dữ liệu dự phòng cục bộ
   ========================================================================== */
(function () {
  'use strict';

  const Data = window.CoVietData;
  const App = window.CoViet;
  const esc = Data.escapeHtml;
  const fmt = Data.formatVND;
  let toastTimer = null;

  function adminToast(msg) {
    const el = document.getElementById('admin-toast');
    const txt = document.getElementById('admin-toast-text');
    if (!el || !txt) return;
    txt.textContent = msg;
    el.classList.add('is-visible');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.classList.remove('is-visible');
    }, 2800);
  }

  function badgeForStatus(st) {
    if (st === 'pending') return { label: 'Chờ xác nhận', cls: 'admin-badge--warn' };
    if (st === 'confirmed') return { label: 'Đã xác nhận', cls: 'admin-badge--info' };
    if (st === 'preparing') return { label: 'Chuẩn bị bánh', cls: 'admin-badge--info' };
    if (st === 'shipping') return { label: 'Đang giao', cls: 'admin-badge--info' };
    if (st === 'completed') return { label: 'Hoàn tất', cls: 'admin-badge--ok' };
    if (st === 'cancelled') return { label: 'Đã hủy', cls: 'admin-badge--danger' };
    return { label: st || 'Mới', cls: 'admin-badge--info' };
  }

  /* ---------- ADMIN 01: ĐĂNG NHẬP QUẢN TRỊ ---------- */
  function initAdminLogin() {
    const form = document.getElementById('admin-login-form');
    if (!form) return;

    const emailEl = document.getElementById('adm-email');
    const passEl = document.getElementById('adm-pass');
    const errEl = document.getElementById('admin-login-err');
    const fillBtn = document.getElementById('btn-fill-admin-demo');

    if (fillBtn) {
      fillBtn.addEventListener('click', function () {
        emailEl.value = 'admin@coviet.vn';
        passEl.value = 'CoViet@2026';
        errEl.style.display = 'none';
      });
    }

    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      errEl.style.display = 'none';
      try {
        await App.login(emailEl.value.trim(), passEl.value, true);
        window.location.href = './admin.html';
      } catch (err) {
        errEl.textContent = err.message || 'Đăng nhập quản trị thất bại.';
        errEl.style.display = 'block';
      }
    });
  }

  /* ---------- ADMIN 02 → ADMIN 15: WORKSPACE QUẢN TRỊ ---------- */
  function initAdminPortal() {
    const main = document.getElementById('admin-main-content');
    if (!main) return;

    // Bắt buộc đăng nhập bằng tài khoản Quản trị viên mới được vào Trung tâm Quản trị
    if (!App.isAdmin()) {
      window.location.replace('./admin-dang-nhap.html');
      return;
    }

    const curAdmin = App.getUser() || { fullName: 'Minh Anh', email: 'admin@coviet.vn', role: 'admin' };
    const nameParts = String(curAdmin.fullName || 'Minh Anh').trim().split(/\s+/);
    const initials = nameParts.length >= 2
      ? (nameParts[0][0] + nameParts[nameParts.length - 1][0]).toUpperCase()
      : String(curAdmin.fullName || 'MA').slice(0, 2).toUpperCase();
    const initEl = document.getElementById('admin-user-initials');
    const nameEl = document.getElementById('admin-user-name');
    const roleEl = document.getElementById('admin-user-role');
    const emailMenuEl = document.getElementById('admin-menu-email');
    if (initEl) initEl.textContent = initials;
    if (nameEl) nameEl.textContent = curAdmin.fullName || 'Minh Anh';
    if (roleEl) roleEl.textContent = 'Quản trị viên';
    if (emailMenuEl) emailMenuEl.textContent = curAdmin.email || 'admin@coviet.vn';

    const userBtn = document.getElementById('btn-admin-user-toggle');
    const userMenu = document.getElementById('admin-user-dropdown');
    if (userBtn && userMenu) {
      userBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        userMenu.hidden = !userMenu.hidden;
      });
      document.addEventListener('click', function () {
        userMenu.hidden = true;
      });
    }
    const topLogoutBtn = document.getElementById('btn-admin-top-logout');
    if (topLogoutBtn) {
      topLogoutBtn.addEventListener('click', function () {
        App.logout();
        window.location.href = './admin-dang-nhap.html';
      });
    }

    const params = new URLSearchParams(window.location.search);
    const path = window.location.pathname;
    let currentView = params.get('view') || 'tong-quan';
    let currentOrderId = params.get('order') || '';
    let storeScope = 'all';

    if (path.indexOf('/admin/don-hang/') !== -1) {
      currentView = 'chi-tiet-don';
      currentOrderId = path.split('/admin/don-hang/')[1];
    } else if (path.indexOf('/admin/don-hang') !== -1) currentView = 'don-hang';
    else if (path.indexOf('/admin/san-pham/them') !== -1) currentView = 'them-san-pham';
    else if (path.indexOf('/admin/san-pham') !== -1) currentView = 'san-pham';
    else if (path.indexOf('/admin/danh-muc') !== -1) currentView = 'danh-muc';
    else if (path.indexOf('/admin/kho') !== -1) currentView = 'kho';
    else if (path.indexOf('/admin/khach-hang') !== -1) currentView = 'khach-hang';
    else if (path.indexOf('/admin/uu-dai') !== -1) currentView = 'uu-dai';
    else if (path.indexOf('/admin/noi-dung') !== -1) currentView = 'noi-dung';
    else if (path.indexOf('/admin/cua-hang') !== -1) currentView = 'cua-hang';
    else if (path.indexOf('/admin/nhan-su') !== -1) currentView = 'nhan-su';
    else if (path.indexOf('/admin/bao-cao') !== -1) currentView = 'bao-cao';
    else if (path.indexOf('/admin/cai-dat') !== -1) currentView = 'cai-dat';

    const sidebar = document.getElementById('admin-sidebar');
    const backdrop = document.getElementById('admin-mobile-backdrop');
    const menuBtn = document.getElementById('btn-admin-menu');
    const scopeSel = document.getElementById('admin-scope-select');

    function closeMobileSidebar() {
      if (sidebar) sidebar.classList.remove('is-open');
      if (backdrop) backdrop.classList.remove('is-open');
    }

    if (menuBtn) {
      menuBtn.addEventListener('click', function () {
        sidebar.classList.add('is-open');
        backdrop.classList.add('is-open');
      });
    }
    if (backdrop) backdrop.addEventListener('click', closeMobileSidebar);

    if (scopeSel) {
      scopeSel.addEventListener('change', function () {
        storeScope = scopeSel.value;
        loadView();
      });
    }

    document.getElementById('btn-admin-logout').addEventListener('click', function () {
      App.logout();
      window.location.href = './admin-dang-nhap.html';
    });

    document.getElementById('admin-global-search').addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && e.target.value.trim()) {
        currentView = 'don-hang';
        loadView(e.target.value.trim());
      }
    });

    function syncUserBadge() {
      const u = App.getUser();
      const nameEl = document.getElementById('admin-user-name');
      const roleEl = document.getElementById('admin-user-role');
      const avEl = document.getElementById('admin-user-initials');
      if (u && App.isAdmin()) {
        nameEl.textContent = u.fullName;
        roleEl.textContent = u.roleLabel || 'Quản trị viên';
        avEl.textContent = u.fullName
          .split(' ')
          .slice(-2)
          .map(function (w) {
            return w[0];
          })
          .join('')
          .toUpperCase();
      }
    }

    function setView(view, orderCode) {
      currentView = view;
      if (orderCode) currentOrderId = orderCode;
      closeMobileSidebar();
      const url = new URL(window.location.href);
      url.searchParams.set('view', view);
      if (orderCode) url.searchParams.set('order', orderCode);
      else url.searchParams.delete('order');
      window.history.replaceState({}, '', url.toString());
      loadView();
    }

    document.querySelectorAll('[data-admin-view]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        setView(btn.getAttribute('data-admin-view'));
      });
    });

    function renderAuthGateIfNeeded() {
      if (App.isAdmin()) return '';
      return (
        '<div class="admin-panel" style="border-left:4px solid #991d20;display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;">' +
          '<div><strong>Bạn chưa đăng nhập phiên Quản trị viên nội bộ.</strong><div style="font-size:13px;color:#5c5347;">Bấm đăng nhập nhanh <code>admin@coviet.vn</code> để đồng bộ trực tiếp với SQLite Database.</div></div>' +
          '<div style="display:flex;gap:8px;">' +
            '<button type="button" class="cv-btn cv-btn--primary cv-btn--sm" id="btn-gate-admin-login">ĐĂNG NHẬP NHANH QUẢN TRỊ</button>' +
            '<a href="./admin-dang-nhap.html" class="cv-btn cv-btn--outline cv-btn--sm">TRANG ĐĂNG NHẬP</a>' +
          '</div>' +
        '</div>'
      );
    }

    function bindGateButton() {
      const gateBtn = document.getElementById('btn-gate-admin-login');
      if (gateBtn) {
        gateBtn.addEventListener('click', async function () {
          await App.login('admin@coviet.vn', 'CoViet@2026', true);
          syncUserBadge();
          adminToast('Đã đăng nhập quyền Quản trị viên (Minh Anh)!');
          loadView();
        });
      }
    }

    async function loadView(searchKw) {
      syncUserBadge();
      const navTarget =
        currentView === 'chi-tiet-don'
          ? 'don-hang'
          : currentView === 'them-san-pham'
            ? 'san-pham'
            : currentView;

      document.querySelectorAll('[data-admin-view]').forEach(function (b) {
        b.classList.toggle('is-active', b.getAttribute('data-admin-view') === navTarget);
      });

      const gate = renderAuthGateIfNeeded();

      /* 1. ADMIN 02 — TỔNG QUAN */
      if (currentView === 'tong-quan') {
        let data = {
          metrics: { todayRevenue: 20450000, todayOrders: 129, pendingOrders: 2, totalCustomers: 6, lowStockCount: 2, unreadMessages: 2 },
          weeklyChart: [
            { day: 'T2', value: 14.2 }, { day: 'T3', value: 15.8 }, { day: 'T4', value: 13.6 },
            { day: 'T5', value: 17.4 }, { day: 'T6', value: 19.2 }, { day: 'T7', value: 22.8 }, { day: 'CN', value: 20.5 },
          ],
          recentOrders: [App.getLastOrder()],
        };
        try {
          data = await App.apiRequest('/api/admin/overview?store=' + encodeURIComponent(storeScope));
        } catch (_e) {}

        const maxVal = Math.max.apply(null, data.weeklyChart.map(function (c) { return c.value; }).concat([1]));

        main.innerHTML =
          gate +
          '<div class="admin-head">' +
            '<div><p class="admin-head__eyebrow">ADMIN 02 · BẢNG ĐIỀU KHIỂN</p><h1 class="admin-head__title">TỔNG QUAN VẬN HÀNH</h1><p style="margin:0;color:#5c5347;font-size:14px;">Theo dõi nhịp độ đơn hàng, doanh thu và nguyên liệu bếp theo thời gian thực.</p></div>' +
            '<div style="display:flex;gap:10px;"><button type="button" class="cv-btn cv-btn--primary cv-btn--sm" id="ov-add-prod">+ THÊM SẢN PHẨM</button><button type="button" class="cv-btn cv-btn--outline cv-btn--sm" id="ov-go-orders">ĐIỀU PHỐI ĐƠN</button></div>' +
          '</div>' +

          '<div class="admin-kpi-row">' +
            '<div class="admin-kpi"><p class="admin-kpi__label">Doanh thu hôm nay</p><p class="admin-kpi__val">' + fmt(data.metrics.todayRevenue) + '</p><span class="admin-kpi__sub">+12.4% so với hôm qua</span></div>' +
            '<div class="admin-kpi"><p class="admin-kpi__label">Đơn hàng hôm nay</p><p class="admin-kpi__val">' + data.metrics.todayOrders + ' đơn</p><span class="admin-kpi__sub">Hoàn tất 96.8%</span></div>' +
            '<div class="admin-kpi"><p class="admin-kpi__label">Chờ xác nhận</p><p class="admin-kpi__val">' + data.metrics.pendingOrders + ' đơn</p><span class="admin-kpi__sub" style="color:#b85c14;">Xử lý trong 15 phút</span></div>' +
            '<div class="admin-kpi"><p class="admin-kpi__label">Khách hàng thành viên</p><p class="admin-kpi__val">' + data.metrics.totalCustomers + ' tài khoản</p><span class="admin-kpi__sub">Đồng bộ SQLite</span></div>' +
          '</div>' +

          '<div class="admin-split">' +
            '<div class="admin-panel" style="margin-bottom:0;">' +
              '<div style="display:flex;justify-content:space-between;align-items:center;"><strong>DOANH THU 7 NGÀY GẦN ĐÂY (TRIỆU ĐỒNG)</strong></div>' +
              '<div class="admin-chart-bars">' +
                data.weeklyChart.map(function (c) {
                  const h = Math.max(18, Math.round((c.value / maxVal) * 125));
                  return '<div class="admin-bar"><small style="font-weight:700;">' + c.value + 'tr</small><div class="admin-bar__fill" style="height:' + h + 'px;"></div><small>' + esc(c.day) + '</small></div>';
                }).join('') +
              '</div>' +
            '</div>' +
            '<div class="admin-panel" style="margin-bottom:0;display:flex;flex-direction:column;gap:12px;">' +
              '<strong>CẦN CHÚ Ý TRONG CA</strong>' +
              '<div class="detail-spec-item" style="cursor:pointer;" id="alert-orders"><strong>' + data.metrics.pendingOrders + ' đơn hàng chờ xác nhận</strong><div style="font-size:12.5px;color:#5c5347;">Kiểm tra lịch giao & nhận tại quầy</div></div>' +
              '<div class="detail-spec-item" style="cursor:pointer;" id="alert-kho"><strong>' + data.metrics.lowStockCount + ' nguyên liệu chạm ngưỡng cảnh báo</strong><div style="font-size:12.5px;color:#5c5347;">Kiểm tra kho bếp trung tâm</div></div>' +
              '<div class="detail-spec-item" style="cursor:pointer;" id="alert-msg"><strong>' + data.metrics.unreadMessages + ' lời nhắn khách hàng mới</strong><div style="font-size:12.5px;color:#5c5347;">Phản hồi hộp thư liên hệ</div></div>' +
            '</div>' +
          '</div>' +

          '<div class="admin-panel">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;"><strong>ĐƠN HÀNG MỚI NHẤT</strong></div>' +
            '<div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>Mã đơn</th><th>Khách hàng</th><th>Giao / Nhận</th><th>Tổng tiền</th><th>Trạng thái</th><th>Thao tác</th></tr></thead><tbody>' +
              data.recentOrders.map(function (o) {
                const b = badgeForStatus(o.status);
                return (
                  '<tr>' +
                    '<td><strong>#' + esc(o.orderCode) + '</strong></td>' +
                    '<td>' + esc(o.customerName) + '<div style="font-size:12px;color:#6e5648;">' + esc(o.customerPhone) + '</div></td>' +
                    '<td>' + esc(o.addressSummary) + '</td>' +
                    '<td><strong>' + fmt(o.grandTotal) + '</strong></td>' +
                    '<td><span class="admin-badge ' + b.cls + '">' + b.label + '</span></td>' +
                    '<td><button type="button" class="cv-btn cv-btn--outline cv-btn--sm" data-open-order="' + esc(o.orderCode) + '">Chi tiết</button></td>' +
                  '</tr>'
                );
              }).join('') +
            '</tbody></table></div>' +
          '</div>';

        bindGateButton();
        document.getElementById('ov-add-prod').addEventListener('click', function () { setView('them-san-pham'); });
        document.getElementById('ov-go-orders').addEventListener('click', function () { setView('don-hang'); });
        document.getElementById('alert-orders').addEventListener('click', function () { setView('don-hang'); });
        document.getElementById('alert-kho').addEventListener('click', function () { setView('kho'); });
        document.getElementById('alert-msg').addEventListener('click', function () { setView('noi-dung'); });
        main.querySelectorAll('[data-open-order]').forEach(function (b) {
          b.addEventListener('click', function () {
            setView('chi-tiet-don', b.getAttribute('data-open-order'));
          });
        });
        return;
      }

      /* 2. ADMIN 03 — DANH SÁCH ĐƠN HÀNG */
      if (currentView === 'don-hang') {
        let orders = [App.getLastOrder()];
        try {
          const qs = new URLSearchParams();
          if (storeScope !== 'all') qs.set('store', storeScope);
          if (searchKw) qs.set('q', searchKw);
          const res = await App.apiRequest('/api/admin/orders?' + qs.toString());
          orders = res.orders || [];
        } catch (_e) {}

        main.innerHTML =
          gate +
          '<div class="admin-head"><div><p class="admin-head__eyebrow">ADMIN 03 · ĐIỀU PHỐI BẾP</p><h1 class="admin-head__title">QUẢN LÝ ĐƠN HÀNG (' + orders.length + ')</h1></div></div>' +
          '<div class="admin-panel"><div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>Mã đơn</th><th>Khách hàng</th><th>Hình thức & Địa chỉ</th><th>Tổng tiền</th><th>Trạng thái</th><th>Xử lý</th></tr></thead><tbody>' +
            orders.map(function (o) {
              const b = badgeForStatus(o.status);
              return (
                '<tr>' +
                  '<td><strong>#' + esc(o.orderCode) + '</strong></td>' +
                  '<td><strong>' + esc(o.customerName) + '</strong><div style="font-size:12px;color:#6e5648;">' + esc(o.customerPhone) + '</div></td>' +
                  '<td style="max-width:290px;">' + esc(o.addressSummary) + '</td>' +
                  '<td><strong>' + fmt(o.grandTotal) + '</strong></td>' +
                  '<td><span class="admin-badge ' + b.cls + '">' + b.label + '</span></td>' +
                  '<td><button type="button" class="cv-btn cv-btn--primary cv-btn--sm" data-open-order="' + esc(o.orderCode) + '">Xử lý →</button></td>' +
                '</tr>'
              );
            }).join('') +
          '</tbody></table></div></div>';

        bindGateButton();
        main.querySelectorAll('[data-open-order]').forEach(function (b) {
          b.addEventListener('click', function () {
            setView('chi-tiet-don', b.getAttribute('data-open-order'));
          });
        });
        return;
      }

      /* 3. ADMIN 04 — CHI TIẾT & XỬ LÝ ĐƠN HÀNG */
      if (currentView === 'chi-tiet-don') {
        let ord = App.getLastOrder();
        try {
          const res = await App.apiRequest('/api/orders/' + encodeURIComponent(currentOrderId));
          if (res.order) ord = res.order;
        } catch (_e) {}
        const b = badgeForStatus(ord.status);

        main.innerHTML =
          gate +
          '<div class="admin-head">' +
            '<div><p class="admin-head__eyebrow">ADMIN 04 · CHI TIẾT ĐƠN HÀNG</p><h1 class="admin-head__title">ĐƠN #' + esc(ord.orderCode) + '</h1></div>' +
            '<button type="button" class="cv-btn cv-btn--outline cv-btn--sm" id="btn-back-orders">← Danh sách đơn</button>' +
          '</div>' +
          '<div class="admin-panel">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:18px;">' +
              '<span class="admin-badge ' + b.cls + '">' + b.label + '</span>' +
              '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
                '<button type="button" class="cv-btn cv-btn--primary cv-btn--sm" data-set-st="confirmed">✓ Xác nhận đơn</button>' +
                '<button type="button" class="cv-btn cv-btn--ghost cv-btn--sm" data-set-st="preparing">Chuẩn bị bánh</button>' +
                '<button type="button" class="cv-btn cv-btn--ghost cv-btn--sm" data-set-st="shipping">Đang giao</button>' +
                '<button type="button" class="cv-btn cv-btn--primary cv-btn--sm" data-set-st="completed">Hoàn tất</button>' +
                '<button type="button" class="cv-btn cv-btn--outline cv-btn--sm" data-set-st="cancelled">Hủy đơn</button>' +
              '</div>' +
            '</div>' +
            '<p><strong>Khách hàng:</strong> ' + esc(ord.customerName) + ' · ' + esc(ord.customerPhone) + '</p>' +
            '<p><strong>Giao / Nhận:</strong> ' + esc(ord.addressSummary) + '</p>' +
            '<p><strong>Tổng thanh toán:</strong> <strong style="color:#991d20;font-size:18px;">' + fmt(ord.grandTotal) + '</strong></p>' +
          '</div>';

        bindGateButton();
        document.getElementById('btn-back-orders').addEventListener('click', function () {
          setView('don-hang');
        });
        main.querySelectorAll('[data-set-st]').forEach(function (btn) {
          btn.addEventListener('click', async function () {
            const st = btn.getAttribute('data-set-st');
            try {
              await App.apiRequest('/api/admin/orders/' + encodeURIComponent(ord.orderCode) + '/status', {
                method: 'PATCH',
                body: JSON.stringify({ status: st }),
              });
              adminToast('Đã cập nhật trạng thái đơn #' + ord.orderCode + '!');
              loadView();
            } catch (err) {
              adminToast(err.message || 'Không thể cập nhật trạng thái.');
            }
          });
        });
        return;
      }

      /* 4. ADMIN 05 — SẢN PHẨM */
      if (currentView === 'san-pham') {
        let prods = App.getProducts();
        try {
          const res = await App.apiRequest('/api/admin/products');
          if (res.products) prods = res.products;
        } catch (_e) {}

        main.innerHTML =
          gate +
          '<div class="admin-head">' +
            '<div><p class="admin-head__eyebrow">ADMIN 05 · THỰC ĐƠN 27 DÒNG BÁNH</p><h1 class="admin-head__title">QUẢN LÝ SẢN PHẨM (' + prods.length + ')</h1></div>' +
            '<button type="button" class="cv-btn cv-btn--primary cv-btn--sm" id="btn-go-create-prod">+ THÊM SẢN PHẨM MỚI</button>' +
          '</div>' +
          '<div class="admin-panel"><div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>Sản phẩm</th><th>SKU</th><th>Danh mục</th><th>Giá bán</th><th>Tồn kho</th><th>Thao tác</th></tr></thead><tbody>' +
            prods.map(function (p) {
              return (
                '<tr>' +
                  '<td><div style="display:flex;align-items:center;gap:10px;"><img src="' + esc(Data.normalizeImgPath(p.catalogImg)) + '" alt="" style="width:42px;height:42px;border-radius:8px;object-fit:cover;" /><strong>' + esc(p.fullName || p.name) + '</strong></div></td>' +
                  '<td>' + esc(p.sku) + '</td>' +
                  '<td>' + esc(p.categoryLabel) + '</td>' +
                  '<td><strong>' + fmt(p.price) + '</strong></td>' +
                  '<td>' + p.stock + '</td>' +
                  '<td><button type="button" class="cv-btn cv-btn--ghost cv-btn--sm" data-restock-prod="' + p.id + '" data-cur-stock="' + p.stock + '">+5 tồn</button></td>' +
                '</tr>'
              );
            }).join('') +
          '</tbody></table></div></div>';

        bindGateButton();
        document.getElementById('btn-go-create-prod').addEventListener('click', function () {
          setView('them-san-pham');
        });
        main.querySelectorAll('[data-restock-prod]').forEach(function (b) {
          b.addEventListener('click', async function () {
            const id = b.getAttribute('data-restock-prod');
            const next = Number(b.getAttribute('data-cur-stock')) + 5;
            try {
              await App.apiRequest('/api/admin/products/' + id, {
                method: 'PUT',
                body: JSON.stringify({ stock: next }),
              });
              await App.loadProducts();
              adminToast('Đã cộng +5 mẻ bánh tồn kho!');
              loadView();
            } catch (err) {
              adminToast(err.message);
            }
          });
        });
        return;
      }

      /* 5. ADMIN 06 — THÊM SẢN PHẨM */
      if (currentView === 'them-san-pham') {
        main.innerHTML =
          gate +
          '<div class="admin-head"><div><p class="admin-head__eyebrow">ADMIN 06 · MÓN BÁNH MỚI</p><h1 class="admin-head__title">THÊM SẢN PHẨM THỦ CÔNG</h1></div><button type="button" class="cv-btn cv-btn--outline cv-btn--sm" id="btn-back-prods">← Danh sách sản phẩm</button></div>' +
          '<form class="admin-panel" id="form-admin-create-prod">' +
            '<div class="cv-grid-2">' +
              '<div class="cv-field"><label>Tên sản phẩm *</label><input class="cv-input" id="np-name" required placeholder="VD: BÁNH TRUNG THU TRÀ Ô LONG" /></div>' +
              '<div class="cv-field"><label>Danh mục</label><select class="cv-select" id="np-cat"><option value="banh-trung-thu">Bánh trung thu</option><option value="banh-quy">Bánh quy</option><option value="banh-ngot">Bánh ngọt</option><option value="socola">Socola</option><option value="hop-qua">Hộp quà</option></select></div>' +
            '</div>' +
            '<div class="cv-grid-2">' +
              '<div class="cv-field"><label>Giá bán (VNĐ) *</label><input class="cv-input" type="number" id="np-price" value="75000" required /></div>' +
              '<div class="cv-field"><label>Tồn kho ban đầu</label><input class="cv-input" type="number" id="np-stock" value="50" required /></div>' +
            '</div>' +
            '<div class="cv-field"><label>Mô tả ngắn</label><input class="cv-input" id="np-desc" placeholder="Hương trà ô long thanh khiết quyện nhân sen nhuyễn..." /></div>' +
            '<button type="submit" class="cv-btn cv-btn--primary">LƯU & XUẤT BẢN SẢN PHẨM</button>' +
          '</form>';

        bindGateButton();
        document.getElementById('btn-back-prods').addEventListener('click', function () { setView('san-pham'); });
        document.getElementById('form-admin-create-prod').addEventListener('submit', async function (e) {
          e.preventDefault();
          try {
            await App.apiRequest('/api/admin/products', {
              method: 'POST',
              body: JSON.stringify({
                name: document.getElementById('np-name').value.trim(),
                categorySlug: document.getElementById('np-cat').value,
                price: Number(document.getElementById('np-price').value),
                stock: Number(document.getElementById('np-stock').value),
                shortSummary: document.getElementById('np-desc').value.trim(),
              }),
            });
            await App.loadProducts();
            adminToast('Đã thêm sản phẩm mới lên Storefront!');
            setView('san-pham');
          } catch (err) {
            adminToast(err.message);
          }
        });
        return;
      }

      /* 6. ADMIN 07 — DANH MỤC */
      if (currentView === 'danh-muc') {
        let cats = Data.CATEGORIES.filter(function (c) { return c.slug !== 'all'; });
        try {
          const res = await App.apiRequest('/api/categories');
          if (res.categories) cats = res.categories;
        } catch (_e) {}

        main.innerHTML =
          gate +
          '<div class="admin-head"><div><p class="admin-head__eyebrow">ADMIN 07 · PHÂN NHÓM BÁNH</p><h1 class="admin-head__title">QUẢN LÝ DANH MỤC</h1></div></div>' +
          '<div class="admin-split">' +
            '<div class="admin-panel" style="margin-bottom:0;"><table class="admin-table"><thead><tr><th>Tên danh mục</th><th>Slug</th><th>Số SP</th></tr></thead><tbody>' +
              cats.map(function (c) {
                return '<tr><td><strong>' + esc(c.name) + '</strong></td><td><code>' + esc(c.slug) + '</code></td><td>' + (c.product_count != null ? c.product_count : '-') + '</td></tr>';
              }).join('') +
            '</tbody></table></div>' +
            '<form class="admin-panel" style="margin-bottom:0;" id="form-add-cat">' +
              '<strong style="display:block;margin-bottom:12px;">+ THÊM DANH MỤC MỚI</strong>' +
              '<div class="cv-field"><label>Tên danh mục *</label><input class="cv-input" id="nc-name" required placeholder="VD: Bánh Mùa Lễ Hội" /></div>' +
              '<div class="cv-field"><label>Mô tả</label><input class="cv-input" id="nc-desc" placeholder="Mô tả ngắn..." /></div>' +
              '<button type="submit" class="cv-btn cv-btn--primary">TẠO DANH MỤC</button>' +
            '</form>' +
          '</div>';

        bindGateButton();
        document.getElementById('form-add-cat').addEventListener('submit', async function (e) {
          e.preventDefault();
          try {
            await App.apiRequest('/api/admin/categories', {
              method: 'POST',
              body: JSON.stringify({
                name: document.getElementById('nc-name').value.trim(),
                description: document.getElementById('nc-desc').value.trim(),
              }),
            });
            adminToast('Đã thêm danh mục mới!');
            loadView();
          } catch (err) {
            adminToast(err.message);
          }
        });
        return;
      }

      /* 7. ADMIN 08 — KHO & NGUYÊN LIỆU */
      if (currentView === 'kho') {
        let mats = [];
        try {
          const res = await App.apiRequest('/api/admin/inventory');
          mats = res.materials || [];
        } catch (_e) {}

        main.innerHTML =
          gate +
          '<div class="admin-head"><div><p class="admin-head__eyebrow">ADMIN 08 · KHO BẾP TRUNG TÂM</p><h1 class="admin-head__title">KHO & NGUYÊN LIỆU</h1></div></div>' +
          '<div class="admin-panel"><div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>Mã</th><th>Nguyên liệu</th><th>Nhà cung cấp</th><th>Tồn kho</th><th>Trạng thái</th><th>Nhập kho</th></tr></thead><tbody>' +
            mats.map(function (m) {
              const low = m.stock_qty <= m.threshold_qty;
              return (
                '<tr>' +
                  '<td><code>' + esc(m.sku) + '</code></td>' +
                  '<td><strong>' + esc(m.name) + '</strong></td>' +
                  '<td>' + esc(m.supplier) + '</td>' +
                  '<td><strong>' + m.stock_qty + ' ' + esc(m.unit) + '</strong></td>' +
                  '<td><span class="admin-badge ' + (low ? 'admin-badge--warn' : 'admin-badge--ok') + '">' + (low ? 'Sắp hết' : 'Đủ dùng') + '</span></td>' +
                  '<td><button type="button" class="cv-btn cv-btn--outline cv-btn--sm" data-restock-mat="' + m.id + '">+ Nhập (+10)</button></td>' +
                '</tr>'
              );
            }).join('') +
          '</tbody></table></div></div>';

        bindGateButton();
        main.querySelectorAll('[data-restock-mat]').forEach(function (b) {
          b.addEventListener('click', async function () {
            try {
              await App.apiRequest('/api/admin/inventory/' + b.getAttribute('data-restock-mat') + '/restock', {
                method: 'POST',
                body: JSON.stringify({ amount: 10 }),
              });
              adminToast('Đã nhập thêm +10 đơn vị vào kho!');
              loadView();
            } catch (err) {
              adminToast(err.message);
            }
          });
        });
        return;
      }

      /* 8. ADMIN 09 — KHÁCH HÀNG */
      if (currentView === 'khach-hang') {
        let customers = [];
        try {
          const res = await App.apiRequest('/api/admin/customers');
          customers = res.customers || [];
        } catch (_e) {}

        main.innerHTML =
          gate +
          '<div class="admin-head"><div><p class="admin-head__eyebrow">ADMIN 09 · THÀNH VIÊN</p><h1 class="admin-head__title">KHÁCH HÀNG (' + customers.length + ')</h1></div></div>' +
          '<div class="admin-panel"><div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>Họ tên</th><th>Email / SĐT</th><th>Hạng</th><th>Số đơn</th><th>Tổng chi tiêu</th></tr></thead><tbody>' +
            customers.map(function (c) {
              return '<tr><td><strong>' + esc(c.fullName) + '</strong></td><td>' + esc(c.email) + '<br/><small>' + esc(c.phone) + '</small></td><td><span class="admin-badge admin-badge--info">' + esc(c.tier) + '</span></td><td>' + c.orderCount + ' đơn</td><td><strong>' + fmt(c.totalSpent) + '</strong></td></tr>';
            }).join('') +
          '</tbody></table></div></div>';
        bindGateButton();
        return;
      }

      /* 9. ADMIN 10 — ƯU ĐÃI VOUCHER */
      if (currentView === 'uu-dai') {
        let vouchers = [];
        try {
          const res = await App.apiRequest('/api/admin/vouchers');
          vouchers = res.vouchers || [];
        } catch (_e) {}

        main.innerHTML =
          gate +
          '<div class="admin-head"><div><p class="admin-head__eyebrow">ADMIN 10 · KHUYẾN MÃI</p><h1 class="admin-head__title">ƯU ĐÃI & VOUCHER</h1></div></div>' +
          '<div class="admin-split">' +
            '<div class="admin-panel" style="margin-bottom:0;"><div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>Mã</th><th>Chương trình</th><th>Kênh</th><th>Lượt dùng</th></tr></thead><tbody>' +
              vouchers.map(function (v) {
                return '<tr><td><strong style="color:#991d20;">' + esc(v.code) + '</strong></td><td>' + esc(v.title) + '</td><td>' + esc(v.channel) + '</td><td>' + v.used_count + '/' + v.usage_limit + '</td></tr>';
              }).join('') +
            '</tbody></table></div></div>' +
            '<form class="admin-panel" style="margin-bottom:0;" id="form-add-voucher">' +
              '<strong style="display:block;margin-bottom:12px;">+ PHÁT HÀNH MÃ MỚI</strong>' +
              '<div class="cv-field"><label>Mã Code *</label><input class="cv-input" id="nv-code" required placeholder="TRANGTHU40" style="text-transform:uppercase;" /></div>' +
              '<div class="cv-field"><label>Tên ưu đãi *</label><input class="cv-input" id="nv-title" required placeholder="Giảm 40.000đ mùa trăng" /></div>' +
              '<div class="cv-field"><label>Mức giảm (VNĐ)</label><input class="cv-input" type="number" id="nv-val" value="40000" /></div>' +
              '<button type="submit" class="cv-btn cv-btn--primary">KÍCH HOẠT MÃ</button>' +
            '</form>' +
          '</div>';

        bindGateButton();
        document.getElementById('form-add-voucher').addEventListener('submit', async function (e) {
          e.preventDefault();
          try {
            await App.apiRequest('/api/admin/vouchers', {
              method: 'POST',
              body: JSON.stringify({
                code: document.getElementById('nv-code').value.trim().toUpperCase(),
                title: document.getElementById('nv-title').value.trim(),
                discountValue: Number(document.getElementById('nv-val').value),
              }),
            });
            adminToast('Đã phát hành mã voucher mới!');
            loadView();
          } catch (err) {
            adminToast(err.message);
          }
        });
        return;
      }

      /* 10. ADMIN 11 — NỘI DUNG WEBSITE & HỘP THƯ */
      if (currentView === 'noi-dung') {
        let content = { pages: [], banners: [], messages: [], subscribers: [] };
        try {
          content = await App.apiRequest('/api/admin/content');
        } catch (_e) {}

        main.innerHTML =
          gate +
          '<div class="admin-head"><div><p class="admin-head__eyebrow">ADMIN 11 · CMS & HỘP THƯ</p><h1 class="admin-head__title">NỘI DUNG WEBSITE & LIÊN HỆ</h1></div></div>' +
          '<div class="admin-panel">' +
            '<strong style="display:block;margin-bottom:12px;">LỜI NHẮN TỪ KHÁCH HÀNG (' + content.messages.length + ') · EMAIL BẢN TIN (' + content.subscribers.length + ')</strong>' +
            '<div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>Khách hàng</th><th>Chủ đề</th><th>Nội dung</th><th>Trạng thái</th><th>Xử lý</th></tr></thead><tbody>' +
              content.messages.map(function (m) {
                return (
                  '<tr>' +
                    '<td><strong>' + esc(m.full_name) + '</strong><br/><small>' + esc(m.phone) + '</small></td>' +
                    '<td>' + esc(m.topic) + '</td>' +
                    '<td>' + esc(m.message) + '</td>' +
                    '<td><span class="admin-badge ' + (m.status === 'resolved' ? 'admin-badge--ok' : 'admin-badge--warn') + '">' + (m.status === 'resolved' ? 'Đã xử lý' : 'Mới') + '</span></td>' +
                    '<td>' + (m.status !== 'resolved' ? '<button type="button" class="cv-btn cv-btn--outline cv-btn--sm" data-resolve-msg="' + m.id + '">Đánh dấu xong</button>' : '') + '</td>' +
                  '</tr>'
                );
              }).join('') +
            '</tbody></table></div>' +
          '</div>';

        bindGateButton();
        main.querySelectorAll('[data-resolve-msg]').forEach(function (b) {
          b.addEventListener('click', async function () {
            await App.apiRequest('/api/admin/messages/' + b.getAttribute('data-resolve-msg'), { method: 'PATCH' });
            adminToast('Đã đánh dấu phản hồi lời nhắn!');
            loadView();
          });
        });
        return;
      }

      /* 11. ADMIN 12 — CỬA HÀNG */
      if (currentView === 'cua-hang') {
        let stores = [];
        try {
          const res = await App.apiRequest('/api/admin/stores');
          stores = res.stores || [];
        } catch (_e) {}

        main.innerHTML =
          gate +
          '<div class="admin-head"><div><p class="admin-head__eyebrow">ADMIN 12 · ĐIỂM BÁN</p><h1 class="admin-head__title">HỆ THỐNG CỬA HÀNG</h1></div></div>' +
          '<div class="cv-grid-2">' +
            stores.map(function (s) {
              return (
                '<div class="admin-panel">' +
                  '<div style="display:flex;justify-content:space-between;align-items:center;"><strong>' + esc(s.name) + '</strong><span class="admin-badge admin-badge--ok">' + esc(s.hoursOpen) + ' – ' + esc(s.hoursClose) + '</span></div>' +
                  '<p style="color:#5c5347;font-size:14px;">' + esc(s.address) + '</p>' +
                  '<div style="display:flex;justify-content:space-between;border-top:1px solid #f0ebe2;padding-top:12px;">' +
                    '<span>Doanh thu ca: <strong>' + fmt(s.todayRevenue) + '</strong></span>' +
                    '<span>Đơn hôm nay: <strong>' + s.todayOrders + '</strong></span>' +
                  '</div>' +
                '</div>'
              );
            }).join('') +
          '</div>';
        bindGateButton();
        return;
      }

      /* 12. ADMIN 13 — NHÂN SỰ & QUYỀN */
      if (currentView === 'nhan-su') {
        let staff = [];
        try {
          const res = await App.apiRequest('/api/admin/staff');
          staff = res.staff || [];
        } catch (_e) {}

        main.innerHTML =
          gate +
          '<div class="admin-head"><div><p class="admin-head__eyebrow">ADMIN 13 · ĐỘI NGŨ NỘI BỘ</p><h1 class="admin-head__title">NHÂN SỰ & PHÂN QUYỀN</h1></div></div>' +
          '<div class="admin-split">' +
            '<div class="admin-panel" style="margin-bottom:0;"><table class="admin-table"><thead><tr><th>Họ tên</th><th>Email</th><th>Vai trò</th><th>Cơ sở</th></tr></thead><tbody>' +
              staff.map(function (s) {
                return '<tr><td><strong>' + esc(s.fullName) + '</strong></td><td>' + esc(s.email) + '</td><td>' + esc(s.roleLabel) + '</td><td>' + esc(s.storeScope) + '</td></tr>';
              }).join('') +
            '</tbody></table></div>' +
            '<form class="admin-panel" style="margin-bottom:0;" id="form-add-staff">' +
              '<strong style="display:block;margin-bottom:12px;">+ MỜI NHÂN SỰ MỚI</strong>' +
              '<div class="cv-field"><label>Họ và tên *</label><input class="cv-input" id="ns-name" required /></div>' +
              '<div class="cv-field"><label>Email công việc *</label><input class="cv-input" type="email" id="ns-email" required /></div>' +
              '<div class="cv-field"><label>Vai trò</label><select class="cv-select" id="ns-role"><option value="staff">Nhân viên</option><option value="manager">Quản lý cửa hàng</option><option value="editor">Biên tập nội dung</option></select></div>' +
              '<button type="submit" class="cv-btn cv-btn--primary">CẤP TÀI KHOẢN</button>' +
            '</form>' +
          '</div>';

        bindGateButton();
        document.getElementById('form-add-staff').addEventListener('submit', async function (e) {
          e.preventDefault();
          try {
            await App.apiRequest('/api/admin/staff', {
              method: 'POST',
              body: JSON.stringify({
                fullName: document.getElementById('ns-name').value.trim(),
                email: document.getElementById('ns-email').value.trim(),
                role: document.getElementById('ns-role').value,
              }),
            });
            adminToast('Đã mời nhân sự mới (mật khẩu mặc định CoViet@2026)!');
            loadView();
          } catch (err) {
            adminToast(err.message);
          }
        });
        return;
      }

      /* 13. ADMIN 14 — BÁO CÁO */
      if (currentView === 'bao-cao') {
        let rep = { monthlyRevenue: 482600000, monthlyOrders: 3214, newCustomers: 642, topProducts: [] };
        try {
          rep = await App.apiRequest('/api/admin/reports');
        } catch (_e) {}

        main.innerHTML =
          gate +
          '<div class="admin-head">' +
            '<div><p class="admin-head__eyebrow">ADMIN 14 · PHÂN TÍCH DOANH THU</p><h1 class="admin-head__title">BÁO CÁO THÁNG</h1></div>' +
            '<button type="button" class="cv-btn cv-btn--outline cv-btn--sm" id="btn-export-csv">XUẤT BÁO CÁO CSV</button>' +
          '</div>' +
          '<div class="admin-kpi-row" style="grid-template-columns:repeat(3,minmax(0,1fr));">' +
            '<div class="admin-kpi"><p class="admin-kpi__label">Doanh thu tháng</p><p class="admin-kpi__val">' + fmt(rep.monthlyRevenue) + '</p></div>' +
            '<div class="admin-kpi"><p class="admin-kpi__label">Đơn hoàn tất</p><p class="admin-kpi__val">' + rep.monthlyOrders + ' đơn</p></div>' +
            '<div class="admin-kpi"><p class="admin-kpi__label">Khách hàng mới</p><p class="admin-kpi__val">' + rep.newCustomers + ' khách</p></div>' +
          '</div>' +
          '<div class="admin-panel"><strong style="display:block;margin-bottom:12px;">TOP 5 SẢN PHẨM ĐÓNG GÓP DOANH THU CAO NHẤT</strong><table class="admin-table"><thead><tr><th>Hạng</th><th>Tên bánh</th><th>Đã bán</th><th>Doanh thu</th></tr></thead><tbody>' +
            rep.topProducts.map(function (p, i) {
              return '<tr><td>#' + (i + 1) + '</td><td><strong>' + esc(p.name) + '</strong></td><td>' + p.soldCount + '</td><td><strong style="color:#991d20;">' + fmt(p.revenue) + '</strong></td></tr>';
            }).join('') +
          '</tbody></table></div>';

        bindGateButton();
        document.getElementById('btn-export-csv').addEventListener('click', function () {
          const csv = 'San pham,So luong,Doanh thu\n' + rep.topProducts.map(function (p) {
            return '"' + p.name + '",' + p.soldCount + ',' + p.revenue;
          }).join('\n');
          const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
          const a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          a.download = 'bao-cao-co-viet.csv';
          a.click();
          adminToast('Đã tải xuống báo cáo CSV!');
        });
        return;
      }

      /* 14. ADMIN 15 — CÀI ĐẶT & NHẬT KÝ BẢO MẬT */
      let cfg = { settings: { brand_name: 'Cổ Việt Artisan Bakery', hotline: '1900 6868', default_shipping_fee: '30000' }, logs: [] };
      try {
        cfg = await App.apiRequest('/api/admin/settings');
      } catch (_e) {}

      main.innerHTML =
        gate +
        '<div class="admin-head"><div><p class="admin-head__eyebrow">ADMIN 15 · HỆ THỐNG</p><h1 class="admin-head__title">CÀI ĐẶT & NHẬT KÝ HOẠT ĐỘNG</h1></div></div>' +
        '<form class="admin-panel" id="form-admin-settings">' +
          '<div class="cv-grid-2">' +
            '<div class="cv-field"><label>Tên thương hiệu</label><input class="cv-input" id="st-brand" value="' + esc(cfg.settings.brand_name || 'Cổ Việt') + '" /></div>' +
            '<div class="cv-field"><label>Hotline CSKH</label><input class="cv-input" id="st-hotline" value="' + esc(cfg.settings.hotline || '1900 6868') + '" /></div>' +
          '</div>' +
          '<div class="cv-field"><label>Phí giao hàng tiêu chuẩn (VNĐ)</label><input class="cv-input" type="number" id="st-ship" value="' + esc(cfg.settings.default_shipping_fee || '30000') + '" /></div>' +
          '<button type="submit" class="cv-btn cv-btn--primary">LƯU CẤU HÌNH</button>' +
        '</form>' +
        '<div class="admin-panel"><strong style="display:block;margin-bottom:12px;">NHẬT KÝ HOẠT ĐỘNG GẦN ĐÂY</strong><div style="display:flex;flex-direction:column;gap:8px;">' +
          cfg.logs.map(function (l) {
            return '<div class="detail-spec-item" style="padding:10px 14px;display:flex;justify-content:space-between;gap:12px;"><span><strong>' + esc(l.actor_name) + ':</strong> ' + esc(l.action) + '</span><small style="color:#6e5648;">' + esc(l.created_at) + '</small></div>';
          }).join('') +
        '</div></div>';

      bindGateButton();
      document.getElementById('form-admin-settings').addEventListener('submit', async function (e) {
        e.preventDefault();
        try {
          await App.apiRequest('/api/admin/settings', {
            method: 'PUT',
            body: JSON.stringify({
              brand_name: document.getElementById('st-brand').value.trim(),
              hotline: document.getElementById('st-hotline').value.trim(),
              default_shipping_fee: document.getElementById('st-ship').value,
            }),
          });
          adminToast('Đã lưu cài đặt hệ thống!');
          loadView();
        } catch (err) {
          adminToast(err.message);
        }
      });
    }

    loadView();
  }

  document.addEventListener('DOMContentLoaded', function () {
    initAdminLogin();
    initAdminPortal();
  });
})();
