/* ==========================================================================
   LOGIC KHU VỰC TÀI KHOẢN KHÁCH HÀNG (5 MÀN HÌNH — VANILLA JS THUẦN)
   Hồ sơ cá nhân · Địa chỉ của tôi · Thêm địa chỉ (1508:11205) · Ví voucher · Đơn hàng
   ========================================================================== */
(function () {
  'use strict';

  const Data = window.CoVietData;
  const App = window.CoViet;
  const Shell = window.CoVietShell;
  const esc = Data.escapeHtml;
  const fmt = Data.formatVND;

  function initAccountPage() {
    const root = document.getElementById('account-root');
    if (!root) return;

    const params = new URLSearchParams(window.location.search);
    const path = window.location.pathname;
    let activeTab = params.get('tab') || 'ho-so';
    if (path.indexOf('them-dia-chi') !== -1) activeTab = 'them-dia-chi';
    else if (path.indexOf('dia-chi') !== -1) activeTab = 'dia-chi';
    else if (path.indexOf('voucher') !== -1) activeTab = 'voucher';
    else if (path.indexOf('don-hang') !== -1) activeTab = 'don-hang';

    let addresses = [
      {
        id: 1,
        recipientName: 'Nguyễn Thu Hà',
        phone: '0908 234 567',
        province: 'Hà Nội',
        ward: 'Phường Tràng Tiền, Hoàn Kiếm',
        streetAddress: '24 Lý Thường Kiệt, Tòa nhà CornerStone',
        addressType: 'Văn phòng',
        isDefault: true,
      },
    ];
    let wallet = [
      {
        code: 'BANMOI30',
        title: 'Giảm 30.000đ chào bạn mới',
        description: 'Áp dụng đơn từ 199.000đ',
        validUntil: '2026-12-31',
        walletStatus: 'available',
      },
      {
        code: 'NHANTAIQUAY',
        title: 'Giảm 20.000đ nhận tại quầy',
        description: 'Áp dụng đơn đặt nhận tại cửa hàng từ 100.000đ',
        validUntil: '2026-12-31',
        walletStatus: 'available',
      },
    ];
    let orders = [];

    async function fetchLiveAccountData() {
      if (!App.getUser()) return;
      try {
        const [addrRes, vcRes, ordRes] = await Promise.all([
          App.apiRequest('/api/account/addresses'),
          App.apiRequest('/api/account/vouchers'),
          App.apiRequest('/api/account/orders'),
        ]);
        if (addrRes && Array.isArray(addrRes.addresses)) addresses = addrRes.addresses;
        if (vcRes && Array.isArray(vcRes.wallet)) wallet = vcRes.wallet;
        if (ordRes && Array.isArray(ordRes.orders)) orders = ordRes.orders;
      } catch (_e) {
        orders = [App.getLastOrder()];
      }
      renderAccount();
    }

    function setTab(tab) {
      activeTab = tab;
      const url = new URL(window.location.href);
      url.searchParams.set('tab', tab);
      window.history.replaceState({}, '', url.toString());
      renderAccount();
    }

    function getHeadingMeta() {
      if (activeTab === 'dia-chi') return { crumb: 'Địa chỉ của tôi', title: 'ĐỊA CHỈ CỦA TÔI' };
      if (activeTab === 'them-dia-chi') return { crumb: 'Thêm địa chỉ', title: 'THÊM ĐỊA CHỈ' };
      if (activeTab === 'voucher') return { crumb: 'Ví voucher', title: 'VÍ VOUCHER ƯU ĐÃI' };
      if (activeTab === 'don-hang') return { crumb: 'Đơn hàng của tôi', title: 'ĐƠN HÀNG CỦA TÔI' };
      return { crumb: 'Hồ sơ cá nhân', title: 'HỒ SƠ CÁ NHÂN' };
    }

    function renderAccount() {
      const user = App.getUser();
      const meta = getHeadingMeta();

      const guestNotice = !user
        ? '<div class="cv-card" style="margin-bottom:22px;border-left:4px solid #991d20;display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;">' +
            '<div><strong>Bạn chưa đăng nhập tài khoản thành viên.</strong><div style="font-size:13.5px;color:#5c5347;">Bấm đăng nhập nhanh tài khoản mẫu để trải nghiệm đồng bộ SQLite đầy đủ.</div></div>' +
            '<div style="display:flex;gap:10px;">' +
              '<button type="button" class="cv-btn cv-btn--primary cv-btn--sm" id="btn-acc-quick-login">ĐĂNG NHẬP NHANH (THU HÀ)</button>' +
              '<a href="./dang-nhap.html" class="cv-btn cv-btn--outline cv-btn--sm">TRANG ĐĂNG NHẬP</a>' +
            '</div>' +
          '</div>'
        : '';

      let panelHtml = '';

      if (activeTab === 'ho-so') {
        const u = user || { fullName: 'Nguyễn Thu Hà', email: 'khachhang@coviet.vn', phone: '0908 234 567', birthday: '1996-09-12', gender: 'Nữ' };
        const curGender = u.gender || localStorage.getItem('cov_gender_v4') || 'Nữ';
        const genders = ['Nam', 'Nữ', 'Khác', 'Không muốn tiết lộ'];
        panelHtml =
          '<div class="cv-card" style="margin-bottom:20px;">' +
            '<h2 style="font-family:var(--font-condensed-black);font-size:24px;margin:0 0 6px;">HỒ SƠ CÁ NHÂN</h2>' +
            '<p style="font-size:13.5px;color:#6e5648;margin:0 0 18px;">Cập nhật thông tin để việc đặt bánh thuận tiện hơn.</p>' +
            '<form id="acc-profile-form">' +
              '<div class="cv-grid-2">' +
                '<div class="cv-field"><label>Họ và tên</label><input class="cv-input" id="pf-name" value="' + esc(u.fullName) + '" required /></div>' +
                '<div class="cv-field"><label>Số điện thoại</label><input class="cv-input" id="pf-phone" value="' + esc(u.phone || '') + '" /></div>' +
              '</div>' +
              '<div class="cv-grid-2">' +
                '<div class="cv-field"><label>Email</label><input class="cv-input" type="email" id="pf-email" value="' + esc(u.email) + '" required /></div>' +
                '<div class="cv-field"><label>Ngày sinh</label><input class="cv-input" type="date" id="pf-dob" value="' + esc(u.birthday || '1996-09-12') + '" /></div>' +
              '</div>' +
              '<div class="cv-field">' +
                '<label>Giới tính</label>' +
                '<div class="acc-gender-pills">' +
                  genders
                    .map(function (g) {
                      return (
                        '<button type="button" class="acc-gender-pill ' + (curGender === g ? 'is-active' : '') + '" data-gender-val="' + esc(g) + '">' + esc(g) + '</button>'
                      );
                    })
                    .join('') +
                '</div>' +
              '</div>' +
              '<div style="display:flex;align-items:center;gap:16px;flex-wrap:wrap;margin-top:8px;">' +
                '<button type="submit" class="cv-btn cv-btn--primary" style="border-radius:8px;min-width:152px;">LƯU THAY ĐỔI</button>' +
                '<span style="font-size:12.5px;color:#6e5648;">Thông tin của bạn luôn được bảo mật.</span>' +
              '</div>' +
            '</form>' +
          '</div>' +

          '<div class="cv-card" style="margin-bottom:20px;">' +
            '<div style="display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;">' +
              '<div>' +
                '<h2 style="font-family:var(--font-editorial);font-size:18px;font-weight:800;margin:0 0 4px;">Bảo mật tài khoản</h2>' +
                '<p style="font-size:13.5px;color:#6e5648;margin:0;">Chủ động đổi mật khẩu để bảo vệ tài khoản của bạn.</p>' +
              '</div>' +
              '<button type="button" class="cv-btn cv-btn--outline cv-btn--sm" id="btn-toggle-pw-form" style="border-radius:8px;">Đổi mật khẩu</button>' +
            '</div>' +
            '<form id="acc-pass-form" hidden style="margin-top:18px;padding-top:16px;border-top:1px solid #ede6dc;">' +
              '<div class="cv-grid-2">' +
                '<div class="cv-field"><label>Mật khẩu hiện tại *</label><input class="cv-input" type="password" id="pw-cur" required /></div>' +
                '<div class="cv-field"><label>Mật khẩu mới (≥ 6 ký tự) *</label><input class="cv-input" type="password" minlength="6" id="pw-new" required /></div>' +
              '</div>' +
              '<button type="submit" class="cv-btn cv-btn--primary cv-btn--sm" style="border-radius:8px;">CẬP NHẬT MẬT KHẨU</button>' +
            '</form>' +
          '</div>' +

          '<div class="acc-summary-grid">' +
            '<div class="cv-card acc-summary-card">' +
              '<h3>ĐỊA CHỈ</h3>' +
              '<p>' + (addresses.length ? 'Bạn đã lưu ' + addresses.length + ' địa chỉ giao hàng.' : 'Chưa có địa chỉ giao hàng. Thêm địa chỉ để đặt bánh nhanh hơn.') + '</p>' +
              '<button type="button" class="acc-summary-card__link" data-acc-tab="dia-chi">' + (addresses.length ? 'Xem sổ địa chỉ' : 'Thêm địa chỉ') + '</button>' +
            '</div>' +
            '<div class="cv-card acc-summary-card">' +
              '<h3>VÍ VOUCHER</h3>' +
              '<p>' + (wallet.length ? 'Bạn đang có ' + wallet.length + ' mã ưu đãi sẵn sàng áp dụng.' : 'Chưa có voucher khả dụng. Ưu đãi mới sẽ được cập nhật tại đây.') + '</p>' +
              '<button type="button" class="acc-summary-card__link" data-acc-tab="voucher">Xem ví voucher</button>' +
            '</div>' +
            '<div class="cv-card acc-summary-card">' +
              '<h3>ĐƠN HÀNG</h3>' +
              '<p>' + (orders.length ? 'Bạn có ' + orders.length + ' đơn bánh trong lịch sử.' : 'Bạn chưa có đơn hàng nào. Chọn món bánh yêu thích ngay nhé!') + '</p>' +
              '<button type="button" class="acc-summary-card__link" data-acc-tab="don-hang">Xem đơn hàng</button>' +
            '</div>' +
          '</div>';
      } else if (activeTab === 'dia-chi') {
        panelHtml =
          '<div class="cv-card">' +
            '<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:18px;flex-wrap:wrap;">' +
              '<h2 style="font-family:var(--font-condensed-black);font-size:24px;margin:0;">SỔ ĐỊA CHỈ NHẬN BÁNH</h2>' +
              '<button type="button" class="cv-btn cv-btn--primary cv-btn--sm" id="btn-goto-add-addr">+ THÊM ĐỊA CHỈ MỚI</button>' +
            '</div>' +
            '<div style="display:flex;flex-direction:column;gap:14px;">' +
              addresses
                .map(function (a) {
                  return (
                    '<div class="detail-spec-item" style="display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;">' +
                      '<div>' +
                        '<strong>' + esc(a.recipientName) + ' · ' + esc(a.phone) + ' (' + esc(a.addressType) + ') ' +
                          (a.isDefault ? '<span style="background:#991d20;color:#fff;padding:2px 8px;border-radius:99px;font-size:11px;margin-left:6px;">Mặc định</span>' : '') +
                        '</strong>' +
                        '<div style="color:#5c5347;font-size:14px;">' + esc(a.streetAddress) + ', ' + esc(a.ward) + ', ' + esc(a.province) + '</div>' +
                      '</div>' +
                      '<div style="display:flex;gap:8px;">' +
                        (!a.isDefault ? '<button type="button" class="cv-btn cv-btn--ghost cv-btn--sm" data-set-def-addr="' + a.id + '">Đặt mặc định</button>' : '') +
                        '<button type="button" class="cv-btn cv-btn--outline cv-btn--sm" data-del-addr="' + a.id + '">Xóa</button>' +
                      '</div>' +
                    '</div>'
                  );
                })
                .join('') +
            '</div>' +
          '</div>';
      } else if (activeTab === 'them-dia-chi') {
        /* Chuẩn Figma Frame 1508:11205 & 1385:5347 — THÊM ĐỊA CHỈ */
        panelHtml =
          '<div class="cv-card" data-node-id="1508:11205">' +
            '<h2 style="font-family:var(--font-condensed-black);font-size:26px;margin:0 0 18px;">THÔNG TIN ĐỊA CHỈ</h2>' +
            '<form id="acc-add-address-form">' +
              '<div class="cv-field"><label>Họ và tên *</label><input class="cv-input" id="ad-name" placeholder="Nhập họ và tên người nhận" value="' + esc((user && user.fullName) || '') + '" required /></div>' +
              '<div class="cv-field"><label>Số điện thoại *</label><input class="cv-input" id="ad-phone" placeholder="Nhập số điện thoại" value="' + esc((user && user.phone) || '') + '" required /></div>' +
              '<div class="cv-field"><label>Tỉnh / Thành phố *</label><select class="cv-select" id="ad-prov"><option value="Hà Nội">Hà Nội</option><option value="TP. Hồ Chí Minh">TP. Hồ Chí Minh</option><option value="Đà Nẵng">Đà Nẵng</option></select></div>' +
              '<div class="cv-field"><label>Phường / Xã *</label><input class="cv-input" id="ad-ward" placeholder="Chọn hoặc nhập phường / xã" required /></div>' +
              '<div class="cv-field"><label>Địa chỉ cụ thể *</label><input class="cv-input" id="ad-street" placeholder="Số nhà, tên đường" required /></div>' +
              '<div class="cv-field">' +
                '<label>Loại địa chỉ</label>' +
                '<label class="cv-radio-label"><input type="radio" name="ad-type" value="Nhà riêng" checked /><span>Nhà riêng</span></label>' +
                '<label class="cv-radio-label"><input type="radio" name="ad-type" value="Văn phòng" /><span>Văn phòng</span></label>' +
              '</div>' +
              '<label class="cv-radio-label" style="margin-bottom:18px;">' +
                '<input type="checkbox" id="ad-default" checked />' +
                '<span>Đặt làm địa chỉ mặc định</span>' +
              '</label>' +
              '<div style="display:flex;gap:12px;">' +
                '<button type="submit" class="cv-btn cv-btn--primary">LƯU ĐỊA CHỈ</button>' +
                '<button type="button" class="cv-btn cv-btn--outline" id="btn-cancel-add-addr">HỦY</button>' +
              '</div>' +
            '</form>' +
          '</div>';
      } else if (activeTab === 'voucher') {
        panelHtml =
          '<div class="cv-card">' +
            '<h2 style="font-family:var(--font-condensed-black);font-size:24px;margin:0 0 14px;">NHẬP MÃ ƯU ĐÃI MỚI</h2>' +
            '<form id="acc-claim-voucher-form" style="display:flex;gap:10px;margin-bottom:24px;flex-wrap:wrap;">' +
              '<input class="cv-input" id="vc-claim-code" placeholder="Nhập mã (VD: HOPQUA50, COVIET15, TRONVI10)" style="flex:1;min-width:220px;text-transform:uppercase;" required />' +
              '<button type="submit" class="cv-btn cv-btn--primary">LƯU VÀO VÍ</button>' +
            '</form>' +
            '<div class="voucher-grid">' +
              wallet
                .map(function (v) {
                  return (
                    '<div class="voucher-ticket">' +
                      '<div>' +
                        '<strong style="font-size:18px;color:#991d20;">' + esc(v.code) + '</strong>' +
                        '<div style="font-weight:700;margin:4px 0;">' + esc(v.title) + '</div>' +
                        '<div style="font-size:13px;color:#5c5347;">' + esc(v.description) + '</div>' +
                      '</div>' +
                      '<div style="display:flex;align-items:center;justify-content:space-between;font-size:12.5px;color:#6e5648;">' +
                        '<span>HSD: ' + esc(v.validUntil) + '</span>' +
                        '<a href="./thanh-toan.html" style="color:#991d20;font-weight:700;">Dùng ngay →</a>' +
                      '</div>' +
                    '</div>'
                  );
                })
                .join('') +
            '</div>' +
          '</div>';
      } else if (activeTab === 'don-hang') {
        const list = orders.length ? orders : [App.getLastOrder()];
        const STATUS_VI = {
          PENDING: 'Chờ xác nhận',
          CONFIRMED: 'Đã xác nhận',
          PREPARING: 'Đang chuẩn bị bánh',
          SHIPPING: 'Đang giao hàng',
          COMPLETED: 'Hoàn tất',
          CANCELLED: 'Đã hủy',
        };
        panelHtml =
          '<div class="cv-card">' +
            '<h2 style="font-family:var(--font-condensed-black);font-size:24px;margin:0 0 16px;">LỊCH SỬ ĐẶT BÁNH (' + list.length + ')</h2>' +
            '<div style="display:flex;flex-direction:column;gap:14px;">' +
              list
                .map(function (o) {
                  const rawSt = String(o.status || 'PENDING').toUpperCase();
                  const statusLabel = STATUS_VI[rawSt] || o.status || 'Chờ xác nhận';
                  return (
                    '<div class="detail-spec-item">' +
                      '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">' +
                        '<strong style="margin:0;font-size:16px;">Đơn hàng #' + esc(o.orderCode) + '</strong>' +
                        '<span class="detail-badge" style="margin:0;">' + esc(statusLabel) + '</span>' +
                      '</div>' +
                      '<div style="font-size:13.5px;color:#5c5347;margin-bottom:6px;">Giao / Nhận: ' + esc(o.addressSummary) + '</div>' +
                      '<div style="display:flex;justify-content:space-between;align-items:center;">' +
                        '<span style="font-size:13px;color:#6e5648;">' + esc(o.createdAt || 'Hôm nay') + '</span>' +
                        '<strong style="color:#991d20;font-size:16px;">' + fmt(o.grandTotal) + '</strong>' +
                      '</div>' +
                    '</div>'
                  );
                })
                .join('') +
            '</div>' +
          '</div>';
      }

      root.innerHTML =
        '<nav class="cv-breadcrumb">' +
          '<a href="./index.html">Trang chủ</a><span>/</span>' +
          (activeTab === 'ho-so'
            ? '<span>Tài khoản</span>'
            : '<a href="./tai-khoan.html">Tài khoản</a><span>/</span><span>' + esc(meta.crumb) + '</span>') +
        '</nav>' +

        '<h1 class="account-head-title account-head-title--crimson">Tài khoản của tôi</h1>' +
        '<p class="account-greeting account-greeting--muted">Quản lý thông tin cá nhân và những trải nghiệm ngọt ngào cùng Cổ Việt.</p>' +

        guestNotice +

        '<div class="account-layout">' +
          '<aside class="account-nav-card">' +
            '<p class="account-nav-card__label">TÀI KHOẢN</p>' +
            '<div class="account-nav-list">' +
              '<button type="button" class="account-nav-item ' + (activeTab === 'ho-so' ? 'is-active' : '') + '" data-acc-tab="ho-so">Hồ sơ cá nhân</button>' +
              '<button type="button" class="account-nav-item ' + (activeTab === 'dia-chi' || activeTab === 'them-dia-chi' ? 'is-active' : '') + '" data-acc-tab="dia-chi">Địa chỉ</button>' +
              '<button type="button" class="account-nav-item ' + (activeTab === 'voucher' ? 'is-active' : '') + '" data-acc-tab="voucher">Ví voucher</button>' +
              '<button type="button" class="account-nav-item ' + (activeTab === 'don-hang' ? 'is-active' : '') + '" data-acc-tab="don-hang">Đơn hàng</button>' +
              (App.isAdmin() ? '<a href="./admin.html" class="account-nav-item" style="color:#211a16;">Trung tâm Quản trị ↗</a>' : '') +
              '<button type="button" class="account-nav-item account-nav-item--logout" id="btn-acc-logout">Đăng xuất</button>' +
            '</div>' +
          '</aside>' +
          '<section>' + panelHtml + '</section>' +
        '</div>';

      const pfForm = document.getElementById('acc-profile-form');
      if (pfForm) {
        pfForm.querySelectorAll('[data-gender-val]').forEach(function (gBtn) {
          gBtn.addEventListener('click', function () {
            pfForm.querySelectorAll('[data-gender-val]').forEach(function (b) {
              b.classList.remove('is-active');
            });
            gBtn.classList.add('is-active');
            localStorage.setItem('cov_gender_v4', gBtn.getAttribute('data-gender-val'));
          });
        });
      }
      const togglePwBtn = document.getElementById('btn-toggle-pw-form');
      const pwFormBox = document.getElementById('acc-pass-form');
      if (togglePwBtn && pwFormBox) {
        togglePwBtn.addEventListener('click', function () {
          pwFormBox.hidden = !pwFormBox.hidden;
        });
      }
      if (pfForm) {
        pfForm.addEventListener('submit', async function (e) {
          e.preventDefault();
          const payload = {
            fullName: document.getElementById('pf-name').value.trim(),
            phone: document.getElementById('pf-phone').value.trim(),
            email: document.getElementById('pf-email').value.trim(),
            birthday: document.getElementById('pf-dob').value,
          };
          try {
            const res = await App.apiRequest('/api/account/profile', {
              method: 'PUT',
              body: JSON.stringify(payload),
            });
            App.saveSession(App.getToken(), res.user);
          } catch (_err) {
            if (user) App.saveSession(App.getToken(), Object.assign({}, user, payload));
          }
          Shell.showToast('Đã lưu thông tin hồ sơ cá nhân!');
          renderAccount();
        });
      }

      const pwForm = document.getElementById('acc-pass-form');
      if (pwForm) {
        pwForm.addEventListener('submit', async function (e) {
          e.preventDefault();
          try {
            await App.apiRequest('/api/account/password', {
              method: 'PUT',
              body: JSON.stringify({
                currentPassword: document.getElementById('pw-cur').value,
                newPassword: document.getElementById('pw-new').value,
              }),
            });
            pwForm.reset();
            Shell.showToast('Đã đổi mật khẩu thành công!');
          } catch (err) {
            Shell.showToast(err.message || 'Không thể đổi mật khẩu.');
          }
        });
      }

      const addAddrForm = document.getElementById('acc-add-address-form');
      if (addAddrForm) {
        addAddrForm.addEventListener('submit', async function (e) {
          e.preventDefault();
          const typeEl = document.querySelector('input[name="ad-type"]:checked');
          const payload = {
            recipientName: document.getElementById('ad-name').value.trim(),
            phone: document.getElementById('ad-phone').value.trim(),
            province: document.getElementById('ad-prov').value,
            ward: document.getElementById('ad-ward').value.trim(),
            streetAddress: document.getElementById('ad-street').value.trim(),
            addressType: typeEl ? typeEl.value : 'Nhà riêng',
            isDefault: document.getElementById('ad-default').checked,
          };
          try {
            const res = await App.apiRequest('/api/account/addresses', {
              method: 'POST',
              body: JSON.stringify(payload),
            });
            addresses = res.addresses;
          } catch (_err) {
            addresses.unshift(Object.assign({ id: Date.now() }, payload));
          }
          Shell.showToast('Đã thêm địa chỉ nhận bánh mới!');
          setTab('dia-chi');
        });
      }

      const claimForm = document.getElementById('acc-claim-voucher-form');
      if (claimForm) {
        claimForm.addEventListener('submit', async function (e) {
          e.preventDefault();
          const code = document.getElementById('vc-claim-code').value.trim().toUpperCase();
          try {
            await App.apiRequest('/api/account/vouchers/claim', {
              method: 'POST',
              body: JSON.stringify({ code: code }),
            });
            Shell.showToast('Đã lưu mã ' + code + ' vào ví voucher!');
            await fetchLiveAccountData();
          } catch (err) {
            if (err.message === 'API_UNAVAILABLE') {
              wallet.unshift({
                code: code,
                title: 'Mã ưu đãi ' + code,
                description: 'Áp dụng cho đơn bánh Cổ Việt',
                validUntil: '2026-12-31',
                walletStatus: 'available',
              });
              Shell.showToast('Đã lưu mã ' + code + ' vào ví voucher!');
              renderAccount();
              return;
            }
            Shell.showToast(err.message || 'Không thể lưu mã ưu đãi.');
          }
        });
      }
    }

    // Ủy quyền sự kiện (Event Delegation) bền vững trên root để không bao giờ mất sự kiện click khi dữ liệu API tải xong
    root.addEventListener('click', async function (e) {
      const tabBtn = e.target.closest('[data-acc-tab]');
      if (tabBtn) {
        setTab(tabBtn.getAttribute('data-acc-tab'));
        return;
      }
      if (e.target.closest('#btn-goto-add-addr')) {
        setTab('them-dia-chi');
        return;
      }
      if (e.target.closest('#btn-cancel-add-addr')) {
        setTab('dia-chi');
        return;
      }
      if (e.target.closest('#btn-acc-quick-login')) {
        await App.login('khachhang@coviet.vn', 'KhachHang@123', false);
        Shell.showToast('Đã đăng nhập tài khoản khách Nguyễn Thu Hà!');
        fetchLiveAccountData();
        return;
      }
      if (e.target.closest('#btn-acc-logout')) {
        App.logout();
        Shell.showToast('Đã đăng xuất tài khoản.');
        window.location.href = './dang-nhap.html';
        return;
      }
      const defBtn = e.target.closest('[data-set-def-addr]');
      if (defBtn) {
        const id = Number(defBtn.getAttribute('data-set-def-addr'));
        try {
          const res = await App.apiRequest('/api/account/addresses/' + id + '/default', { method: 'PUT' });
          addresses = res.addresses;
        } catch (_err) {}
        renderAccount();
        return;
      }
      const delBtn = e.target.closest('[data-del-addr]');
      if (delBtn) {
        const id = Number(delBtn.getAttribute('data-del-addr'));
        try {
          const res = await App.apiRequest('/api/account/addresses/' + id, { method: 'DELETE' });
          addresses = res.addresses;
        } catch (_err) {
          addresses = addresses.filter(function (a) { return a.id !== id; });
        }
        renderAccount();
      }
    });

    renderAccount();
    fetchLiveAccountData();
  }

  document.addEventListener('DOMContentLoaded', initAccountPage);
})();
