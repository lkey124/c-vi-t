/* ==========================================================================
   LOGIC THANH TOÁN GIAO HÀNG, NHẬN TẠI QUẦY, CHỜ XÁC NHẬN & HOÀN TẤT (VANILLA JS)
   ========================================================================== */
(function () {
  'use strict';

  const Data = window.CoVietData;
  const App = window.CoViet;
  const Shell = window.CoVietShell;
  const esc = Data.escapeHtml;
  const fmt = Data.formatVND;

  function initCheckoutOrPickup() {
    const root = document.getElementById('checkout-root');
    if (!root) return;

    const mainEl = document.querySelector('main[data-checkout-mode]');
    const mode = (mainEl && mainEl.getAttribute('data-checkout-mode')) || 'delivery';
    const user = App.getUser();

    let cartItems = App.getCart();
    if (cartItems.length === 0) {
      const p1 = App.getProducts()[0];
      if (p1) {
        App.addToCart(p1.slug, 3, '1 CÁI');
        cartItems = App.getCart();
      }
    }

    const state = {
      fullName: (user && user.fullName) || 'Nguyễn Thu Hà',
      phone: (user && user.phone) || '0908 234 567',
      email: (user && user.email) || 'khachhang@coviet.vn',
      province: 'Hà Nội',
      ward: 'Phường Tràng Tiền, Hoàn Kiếm',
      street: '24 Lý Thường Kiệt',
      pickupStoreCode: 'trang-tien',
      pickupStoreName: 'Cổ Việt — Tràng Tiền (48 Tràng Tiền, Hoàn Kiếm, Hà Nội)',
      pickupDateLabel: 'Hôm nay',
      pickupSlot: '15:00 – 17:00',
      paymentMethod: 'cod',
      note: '',
      voucherInput: '',
      appliedVoucher: null,
      savedAddresses: [],
    };

    if (user) {
      App.apiRequest('/api/account/addresses')
        .then(function (res) {
          if (res && Array.isArray(res.addresses) && res.addresses.length) {
            state.savedAddresses = res.addresses;
            const def =
              res.addresses.find(function (a) {
                return a.isDefault;
              }) || res.addresses[0];
            if (def) {
              state.fullName = def.recipientName;
              state.phone = def.phone;
              state.province = def.province;
              state.ward = def.ward;
              state.street = def.streetAddress;
              renderCheckout();
            }
          }
        })
        .catch(function () {});
    }

    function computeNumbers() {
      const totals = App.getCartTotals(cartItems);
      const shippingFee = mode === 'pickup' ? 0 : totals.subtotal >= 500000 ? 0 : 30000;
      const discount = state.appliedVoucher ? state.appliedVoucher.discountAmount : 0;
      const grandTotal = Math.max(0, totals.subtotal + shippingFee - discount);
      return {
        items: cartItems,
        count: totals.count,
        subtotal: totals.subtotal,
        shippingFee: shippingFee,
        discount: discount,
        grandTotal: grandTotal,
      };
    }

    function renderCheckout() {
      const nums = computeNumbers();

      const savedAddrBar =
        mode === 'delivery' && state.savedAddresses.length > 0
          ? '<div style="margin-bottom:16px;padding:12px 14px;background:#fdf7f2;border-radius:12px;border:1px solid #e6d6c8;">' +
              '<div style="font-size:12px;font-weight:700;color:#991d20;margin-bottom:6px;">CHỌN NHANH TỪ SỔ ĐỊA CHỈ ĐÃ LƯU:</div>' +
              '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
                state.savedAddresses
                  .map(function (a, i) {
                    return (
                      '<button type="button" class="cv-btn cv-btn--ghost cv-btn--sm checkout-saved-addr-btn" data-pick-addr="' +
                      i +
                      '">' +
                      esc(a.addressType) +
                      ': ' +
                      esc(a.streetAddress) +
                      '</button>'
                    );
                  })
                  .join('') +
              '</div>' +
            '</div>'
          : '';

      const loginHintBar = !user
        ? '<div class="checkout-login-bar">' +
            '<span>Đã có tài khoản Cổ Việt?</span>' +
            '<a href="./dang-nhap.html">Đăng nhập để điền nhanh địa chỉ &amp; ví ưu đãi →</a>' +
          '</div>'
        : '';

      const paymentCardsHtml =
        '<div class="checkout-option-card ' + (state.paymentMethod === 'cod' ? 'is-selected' : '') + '" data-pay-pick="cod">' +
          '<input type="radio" name="pay-method" ' + (state.paymentMethod === 'cod' ? 'checked' : '') + ' />' +
          '<div><strong>' + (mode === 'pickup' ? 'Thanh toán tại cửa hàng khi nhận bánh' : 'Thanh toán khi nhận bánh (COD)') + '</strong><div style="font-size:13px;color:#5c5347;">Kiểm tra hộp bánh nguyên vẹn trước khi thanh toán tiền mặt hoặc quẹt thẻ.</div></div>' +
        '</div>' +
        '<div class="checkout-option-card ' + (state.paymentMethod === 'bank' ? 'is-selected' : '') + '" data-pay-pick="bank">' +
          '<input type="radio" name="pay-method" ' + (state.paymentMethod === 'bank' ? 'checked' : '') + ' />' +
          '<div><strong>Chuyển khoản ngân hàng VietQR</strong><div style="font-size:13px;color:#5c5347;">Tự động xác nhận nội dung mã đơn hàng Cổ Việt.</div></div>' +
        '</div>' +
        '<div class="checkout-option-card ' + (state.paymentMethod === 'ewallet' ? 'is-selected' : '') + '" data-pay-pick="ewallet">' +
          '<input type="radio" name="pay-method" ' + (state.paymentMethod === 'ewallet' ? 'checked' : '') + ' />' +
          '<div><strong>Ví điện tử MoMo / VNPay-QR</strong><div style="font-size:13px;color:#5c5347;">Quét mã QR tiện lợi, không mất phí giao dịch.</div></div>' +
        '</div>';

      const leftFormCards =
        mode === 'pickup'
          ? '<section class="checkout-step-card">' +
              '<h2 class="checkout-step-title"><span>01</span> CHỌN CỬA HÀNG NHẬN BÁNH</h2>' +
              '<div class="checkout-option-card ' + (state.pickupStoreCode === 'trang-tien' ? 'is-selected' : '') + '" data-store-pick="trang-tien">' +
                '<input type="radio" name="store-pick" ' + (state.pickupStoreCode === 'trang-tien' ? 'checked' : '') + ' />' +
                '<div><strong>Cổ Việt — Tràng Tiền (Hà Nội)</strong><div style="font-size:13px;color:#5c5347;">48 Tràng Tiền, Quận Hoàn Kiếm, Hà Nội · Mở cửa 07:00 – 21:30</div></div>' +
              '</div>' +
              '<div class="checkout-option-card ' + (state.pickupStoreCode === 'pasteur' ? 'is-selected' : '') + '" data-store-pick="pasteur">' +
                '<input type="radio" name="store-pick" ' + (state.pickupStoreCode === 'pasteur' ? 'checked' : '') + ' />' +
                '<div><strong>Cổ Việt — Pasteur (TP.HCM)</strong><div style="font-size:13px;color:#5c5347;">128 Pasteur, Quận 1, TP. Hồ Chí Minh · Mở cửa 07:00 – 21:30</div></div>' +
              '</div>' +
            '</section>' +
            '<section class="checkout-step-card">' +
              '<h2 class="checkout-step-title"><span>02</span> THỜI GIAN NHẬN BÁNH</h2>' +
              '<div class="cv-grid-2">' +
                '<div class="cv-field"><label>Ngày ghé nhận</label><select class="cv-select" id="co-pickup-date">' +
                  '<option value="Hôm nay" ' + (state.pickupDateLabel === 'Hôm nay' ? 'selected' : '') + '>Hôm nay</option>' +
                  '<option value="Ngày mai" ' + (state.pickupDateLabel === 'Ngày mai' ? 'selected' : '') + '>Ngày mai</option>' +
                  '<option value="Cuối tuần này" ' + (state.pickupDateLabel === 'Cuối tuần này' ? 'selected' : '') + '>Cuối tuần này</option>' +
                '</select></div>' +
                '<div class="cv-field"><label>Khung giờ nhận bánh</label><select class="cv-select" id="co-pickup-slot">' +
                  '<option value="09:00 – 11:00" ' + (state.pickupSlot === '09:00 – 11:00' ? 'selected' : '') + '>09:00 – 11:00</option>' +
                  '<option value="15:00 – 17:00" ' + (state.pickupSlot === '15:00 – 17:00' ? 'selected' : '') + '>15:00 – 17:00</option>' +
                  '<option value="18:00 – 20:30" ' + (state.pickupSlot === '18:00 – 20:30' ? 'selected' : '') + '>18:00 – 20:30</option>' +
                '</select></div>' +
              '</div>' +
            '</section>' +
            '<section class="checkout-step-card">' +
              '<h2 class="checkout-step-title"><span>03</span> THÔNG TIN NGƯỜI NHẬN</h2>' +
              '<div class="cv-grid-2">' +
                '<div class="cv-field"><label>Họ và tên *</label><input class="cv-input" id="co-name" value="' + esc(state.fullName) + '" required /></div>' +
                '<div class="cv-field"><label>Số điện thoại *</label><input class="cv-input" id="co-phone" value="' + esc(state.phone) + '" required /></div>' +
              '</div>' +
              '<div class="cv-field"><label>Email nhận thông báo đơn bánh</label><input class="cv-input" type="email" id="co-email" value="' + esc(state.email) + '" /></div>' +
            '</section>' +
            '<section class="checkout-step-card">' +
              '<h2 class="checkout-step-title"><span>04</span> PHƯƠNG THỨC THANH TOÁN</h2>' +
              paymentCardsHtml +
            '</section>' +
            '<section class="checkout-step-card">' +
              '<h2 class="checkout-step-title"><span>05</span> GHI CHÚ CHO CỬA HÀNG</h2>' +
              '<div class="cv-field" style="margin:0;">' +
                '<textarea class="cv-textarea" rows="3" id="co-note" placeholder="VD: Đóng gói hộp quà biếu, ghi thiệp chúc Trung thu Đoàn Viên...">' + esc(state.note) + '</textarea>' +
              '</div>' +
            '</section>'
          : '<section class="checkout-step-card">' +
              '<h2 class="checkout-step-title"><span>01</span> THÔNG TIN NGƯỜI NHẬN</h2>' +
              '<div class="cv-grid-2">' +
                '<div class="cv-field"><label>Họ và tên *</label><input class="cv-input" id="co-name" value="' + esc(state.fullName) + '" required /></div>' +
                '<div class="cv-field"><label>Số điện thoại *</label><input class="cv-input" id="co-phone" value="' + esc(state.phone) + '" required /></div>' +
              '</div>' +
              '<div class="cv-field"><label>Email nhận thông báo đơn bánh</label><input class="cv-input" type="email" id="co-email" value="' + esc(state.email) + '" /></div>' +
            '</section>' +
            '<section class="checkout-step-card">' +
              '<h2 class="checkout-step-title"><span>02</span> ĐỊA CHỈ GIAO BÁNH</h2>' +
              savedAddrBar +
              '<div class="cv-grid-2">' +
                '<div class="cv-field"><label>Tỉnh / Thành phố *</label><select class="cv-select" id="co-province">' +
                  '<option value="Hà Nội" ' + (state.province === 'Hà Nội' ? 'selected' : '') + '>Hà Nội</option>' +
                  '<option value="TP. Hồ Chí Minh" ' + (state.province === 'TP. Hồ Chí Minh' ? 'selected' : '') + '>TP. Hồ Chí Minh</option>' +
                  '<option value="Đà Nẵng" ' + (state.province === 'Đà Nẵng' ? 'selected' : '') + '>Đà Nẵng</option>' +
                '</select></div>' +
                '<div class="cv-field"><label>Quận / Phường / Xã *</label><input class="cv-input" id="co-ward" value="' + esc(state.ward) + '" required /></div>' +
              '</div>' +
              '<div class="cv-field"><label>Số nhà, tên đường cụ thể *</label><input class="cv-input" id="co-street" value="' + esc(state.street) + '" required placeholder="VD: 24 Lý Thường Kiệt" /></div>' +
              '<div class="cv-field" style="margin:0;">' +
                '<label>Lời nhắn cho bếp bánh / Nội dung thiệp chúc</label>' +
                '<textarea class="cv-textarea" rows="3" id="co-note" placeholder="VD: Viết thiệp chúc Trung thu Đoàn Viên giúp mình...">' + esc(state.note) + '</textarea>' +
              '</div>' +
            '</section>' +
            '<section class="checkout-step-card">' +
              '<h2 class="checkout-step-title"><span>03</span> PHƯƠNG THỨC THANH TOÁN</h2>' +
              paymentCardsHtml +
            '</section>';

      root.innerHTML =
        '<form class="checkout-left checkout-left--stack" id="checkout-main-form">' +
          loginHintBar +
          leftFormCards +
        '</form>' +

        '<aside class="checkout-right">' +
          '<div class="cv-card checkout-summary">' +
            '<div class="checkout-summary__head">' +
              '<h2 style="font-family:var(--font-condensed-black);font-size:24px;margin:0;">ĐƠN HÀNG CỦA BẠN (' + nums.count + ')</h2>' +
              '<button type="button" class="checkout-edit-cart-btn" id="btn-edit-cart-drawer">Sửa giỏ hàng</button>' +
            '</div>' +
            '<div style="display:flex;flex-direction:column;gap:12px;margin-bottom:18px;">' +
              nums.items
                .map(function (it) {
                  return (
                    '<div style="display:flex;gap:12px;align-items:center;">' +
                      '<img src="' + esc(Data.normalizeImgPath(it.img)) + '" alt="' + esc(it.name) + '" style="width:54px;height:54px;border-radius:10px;object-fit:cover;background:#f4f0ea;" />' +
                      '<div style="flex:1;min-width:0;">' +
                        '<div style="font-weight:700;font-size:13.5px;">' + esc(it.name) + '</div>' +
                        '<div style="font-size:12px;color:#6e5648;">' + esc(it.packLabel) + ' × ' + it.quantity + '</div>' +
                      '</div>' +
                      '<strong style="font-size:13.5px;">' + fmt(it.unitPrice * it.quantity) + '</strong>' +
                    '</div>'
                  );
                })
                .join('') +
            '</div>' +

            '<div style="border-top:1px solid #e4ddd4;padding-top:14px;margin-bottom:14px;">' +
              '<label style="font-size:12.5px;font-weight:700;display:block;margin-bottom:6px;">MÃ ƯU ĐÃI VOUCHER</label>' +
              '<div style="display:flex;gap:8px;">' +
                '<input class="cv-input" id="co-voucher-input" placeholder="' + (mode === 'pickup' ? 'Thử mã NHANTAIQUAY' : 'Thử COVIET15, BANMOI30') + '" value="' + esc(state.voucherInput) + '" style="text-transform:uppercase;" />' +
                '<button type="button" class="cv-btn cv-btn--dark cv-btn--sm" id="btn-apply-voucher" style="height:44px;">ÁP DỤNG</button>' +
              '</div>' +
              (state.appliedVoucher
                ? '<div style="margin-top:6px;font-size:12.5px;color:#237443;font-weight:700;">✓ Đã áp dụng mã ' + esc(state.appliedVoucher.code) + ' (-' + fmt(state.appliedVoucher.discountAmount) + ')</div>'
                : '') +
            '</div>' +

            '<div style="display:flex;flex-direction:column;gap:8px;font-size:14px;border-top:1px solid #e4ddd4;padding-top:14px;">' +
              '<div style="display:flex;justify-content:space-between;"><span>Tạm tính</span><strong>' + fmt(nums.subtotal) + '</strong></div>' +
              '<div style="display:flex;justify-content:space-between;"><span>Phí giao hàng</span><strong>' + (nums.shippingFee === 0 ? 'Miễn phí' : fmt(nums.shippingFee)) + '</strong></div>' +
              (nums.discount > 0
                ? '<div style="display:flex;justify-content:space-between;color:#991d20;"><span>Giảm giá ưu đãi</span><strong>-' + fmt(nums.discount) + '</strong></div>'
                : '') +
              '<div style="display:flex;justify-content:space-between;border-top:1px solid #e4ddd4;padding-top:12px;margin-top:4px;font-size:18px;">' +
                '<strong>Tổng cộng</strong>' +
                '<strong style="color:#991d20;">' + fmt(nums.grandTotal) + '</strong>' +
              '</div>' +
            '</div>' +

            '<button type="button" class="cv-btn cv-btn--primary cv-btn--full" style="margin-top:18px;height:50px;" id="btn-submit-order">' +
              (mode === 'pickup' ? 'ĐẶT LỊCH NHẬN BÁNH' : 'ĐẶT HÀNG NGAY') +
            '</button>' +
          '</div>' +
          '<div class="checkout-support-card">' +
            '<strong>Cần hỗ trợ đặt hàng?</strong>' +
            '<p>Gọi ngay <a href="tel:0901234567">0901 234 567</a> (07:00 – 21:30) hoặc nhắn tin trực tiếp với bếp Cổ Việt.</p>' +
          '</div>' +
        '</aside>';

      const editCartBtn = document.getElementById('btn-edit-cart-drawer');
      if (editCartBtn) {
        editCartBtn.addEventListener('click', function () {
          if (Shell && Shell.openCart) Shell.openCart();
        });
      }

      function syncInputsToState() {
        const n = document.getElementById('co-name');
        const p = document.getElementById('co-phone');
        const em = document.getElementById('co-email');
        const nt = document.getElementById('co-note');
        const vc = document.getElementById('co-voucher-input');
        if (n) state.fullName = n.value;
        if (p) state.phone = p.value;
        if (em) state.email = em.value;
        if (nt) state.note = nt.value;
        if (vc) state.voucherInput = vc.value.trim().toUpperCase();

        if (mode === 'delivery') {
          const pr = document.getElementById('co-province');
          const wd = document.getElementById('co-ward');
          const st = document.getElementById('co-street');
          if (pr) state.province = pr.value;
          if (wd) state.ward = wd.value;
          if (st) state.street = st.value;
        } else {
          const pd = document.getElementById('co-pickup-date');
          const ps = document.getElementById('co-pickup-slot');
          if (pd) state.pickupDateLabel = pd.value;
          if (ps) state.pickupSlot = ps.value;
        }
      }

      root.querySelectorAll('[data-pick-addr]').forEach(function (b) {
        b.addEventListener('click', function () {
          syncInputsToState();
          const addr = state.savedAddresses[Number(b.getAttribute('data-pick-addr'))];
          if (addr) {
            state.fullName = addr.recipientName;
            state.phone = addr.phone;
            state.province = addr.province;
            state.ward = addr.ward;
            state.street = addr.streetAddress;
            renderCheckout();
          }
        });
      });

      root.querySelectorAll('[data-store-pick]').forEach(function (card) {
        card.addEventListener('click', function () {
          syncInputsToState();
          const code = card.getAttribute('data-store-pick');
          state.pickupStoreCode = code;
          state.pickupStoreName =
            code === 'pasteur'
              ? 'Cổ Việt — Pasteur (128 Pasteur, Quận 1, TP.HCM)'
              : 'Cổ Việt — Tràng Tiền (48 Tràng Tiền, Hoàn Kiếm, Hà Nội)';
          renderCheckout();
        });
      });

      root.querySelectorAll('[data-pay-pick]').forEach(function (card) {
        card.addEventListener('click', function () {
          syncInputsToState();
          state.paymentMethod = card.getAttribute('data-pay-pick');
          renderCheckout();
        });
      });

      document.getElementById('btn-apply-voucher').addEventListener('click', async function () {
        syncInputsToState();
        const code = state.voucherInput;
        if (!code) {
          Shell.showToast('Vui lòng nhập mã voucher.');
          return;
        }
        const curNums = computeNumbers();
        try {
          const res = await App.apiRequest('/api/vouchers/apply', {
            method: 'POST',
            body: JSON.stringify({
              code: code,
              subtotal: curNums.subtotal,
              deliveryMethod: mode,
            }),
          });
          state.appliedVoucher = res.voucher;
          Shell.showToast('Đã áp dụng mã ' + res.voucher.code + '!');
          renderCheckout();
        } catch (err) {
          if (err.message === 'API_UNAVAILABLE') {
            let disc = 0;
            if (code === 'NHANTAIQUAY' && mode === 'pickup') disc = 20000;
            else if (code === 'BANMOI30') disc = 30000;
            else if (code === 'COVIET15') disc = Math.round(curNums.subtotal * 0.15);
            else if (code === 'HOPQUA50') disc = 50000;
            if (disc > 0) {
              state.appliedVoucher = { code: code, discountAmount: disc };
              Shell.showToast('Đã áp dụng mã ' + code + '!');
              renderCheckout();
              return;
            }
          }
          Shell.showToast(err.message || 'Mã ưu đãi chưa hợp lệ.');
        }
      });

      document.getElementById('btn-submit-order').addEventListener('click', async function () {
        syncInputsToState();
        if (!state.fullName.trim() || !state.phone.trim()) {
          Shell.showToast('Vui lòng điền họ tên và số điện thoại người nhận.');
          return;
        }
        const finalNums = computeNumbers();
        const addressSummary =
          mode === 'pickup'
            ? 'Nhận tại ' + state.pickupStoreName + ' (' + state.pickupDateLabel + ' · ' + state.pickupSlot + ')'
            : [state.street, state.ward, state.province].filter(Boolean).join(', ');

        const btn = document.getElementById('btn-submit-order');
        btn.disabled = true;
        btn.textContent = 'ĐANG XỬ LÝ ĐƠN HÀNG...';

        const placed = await App.placeOrder({
          customerName: state.fullName.trim(),
          customerPhone: state.phone.trim(),
          customerEmail: state.email.trim(),
          deliveryMethod: mode,
          province: state.province,
          ward: state.ward,
          streetAddress: state.street,
          addressSummary: addressSummary,
          pickupStoreCode: state.pickupStoreCode,
          pickupStoreName: state.pickupStoreName,
          pickupDateLabel: state.pickupDateLabel,
          pickupSlot: state.pickupSlot,
          paymentMethod: state.paymentMethod,
          voucherCode: state.appliedVoucher ? state.appliedVoucher.code : '',
          note: state.note,
          items: finalNums.items,
          subtotal: finalNums.subtotal,
          shippingFee: finalNums.shippingFee,
          discount: finalNums.discount,
          grandTotal: finalNums.grandTotal,
        });

        window.location.href =
          './xac-nhan-don-hang.html?code=' + encodeURIComponent(placed.orderCode);
      });
    }

    renderCheckout();
  }

  /* ---------- TRANG CHỜ XÁC NHẬN & ĐẶT HÀNG THÀNH CÔNG ---------- */
  function initOrderStatusPage() {
    const root = document.getElementById('order-status-root');
    if (!root) return;

    const type = root.getAttribute('data-status-type') || 'pending';
    const params = new URLSearchParams(window.location.search);
    const codeParam = params.get('code');

    function draw(order) {
      const isPending = type === 'pending';
      const orderCodeDisplay = order && order.orderCode ? order.orderCode : 'CV-001248';
      const statusText = isPending ? 'Chờ bếp xác nhận · trong 15 phút' : 'Chờ xác nhận';

      if (isPending) {
        const items =
          order && Array.isArray(order.items) && order.items.length > 0
            ? order.items
            : [
                {
                  name: 'BÁNH TRUNG THU THẬP CẨM CỔ TRUYỀN',
                  packLabel: '1 CÁI',
                  quantity: 2,
                  unitPrice: 120000,
                  img: (App.getProducts()[0] && App.getProducts()[0].img) || './assets/v3/efdb3962-568e-4ce1-8d8f-f16c3b2a2bf0.webp',
                },
              ];
        const subtotal = order && order.subtotal ? order.subtotal : items.reduce(function (s, i) { return s + (i.unitPrice || i.unit_price || 0) * (i.quantity || 1); }, 0);
        const shippingFee = order && typeof order.shippingFee === 'number' ? order.shippingFee : 0;
        const discount = order ? (order.discount || order.discountAmount || order.discount_amount || 0) : 0;
        const grandTotal = order && order.grandTotal ? order.grandTotal : Math.max(0, subtotal + shippingFee - discount);
        const payLabelMap = {
          cod: 'Thanh toán khi nhận hàng (COD)',
          bank: 'Chuyển khoản ngân hàng VietQR',
          ewallet: 'Ví điện tử MoMo / VNPay-QR',
        };
        const payLabel = payLabelMap[order && order.paymentMethod] || 'Thanh toán khi nhận hàng (COD)';

        root.innerHTML =
          '<nav class="cv-breadcrumb" aria-label="Đường dẫn">' +
            '<a href="./index.html">Trang chủ</a><span>/</span><a href="./thanh-toan.html">Thanh toán</a><span>/</span><span>Xác nhận đơn hàng</span>' +
          '</nav>' +
          '<h1 class="checkout-figma-title">XÁC NHẬN ĐƠN HÀNG</h1>' +
          '<p class="checkout-figma-sub">Kiểm tra lại thông tin giao nhận và danh sách bánh trước khi hoàn tất đơn hàng cùng bếp Cổ Việt.</p>' +
          '<div class="order-stepper" style="justify-content:flex-start;margin-bottom:28px;" aria-label="Tiến trình đặt hàng">' +
            '<div class="order-stepper__step"><span class="order-stepper__num">1</span><span>Giỏ hàng</span></div>' +
            '<span class="order-stepper__arrow">›</span>' +
            '<div class="order-stepper__step"><span class="order-stepper__num">2</span><span>Thanh toán</span></div>' +
            '<span class="order-stepper__arrow">›</span>' +
            '<div class="order-stepper__step is-current"><span class="order-stepper__num">3</span><span>Xác nhận đơn</span></div>' +
          '</div>' +

          '<div class="checkout-grid">' +
            '<div class="checkout-left checkout-left--stack">' +
              '<section class="checkout-step-card confirm-banner-card">' +
                '<div class="confirm-banner-card__badge">MÃ ĐƠN #' + esc(orderCodeDisplay) + ' · ' + esc(statusText.toUpperCase()) + '</div>' +
                '<h2 class="confirm-banner-card__title">Cảm ơn bạn đã chọn Cổ Việt!</h2>' +
                '<p class="confirm-banner-card__desc">Đơn bánh của bạn đã được chuyển tới bếp thủ công. Vui lòng rà soát lại thông tin dưới đây và nhấn xác nhận để hoàn tất.</p>' +
              '</section>' +

              '<section class="checkout-step-card">' +
                '<h2 class="checkout-step-title"><span>01</span> THÔNG TIN NHẬN BÁNH &amp; THANH TOÁN</h2>' +
                '<div class="confirm-info-grid">' +
                  '<div><span>Người nhận</span><strong>' + esc((order && order.customerName) || 'Nguyễn Thu Hà') + '</strong></div>' +
                  '<div><span>Số điện thoại</span><strong>' + esc((order && order.customerPhone) || '0908 234 567') + '</strong></div>' +
                  '<div><span>Địa chỉ / Hình thức</span><strong>' + esc((order && order.addressSummary) || '24 Lý Thường Kiệt, Hoàn Kiếm, Hà Nội') + '</strong></div>' +
                  '<div><span>Thanh toán</span><strong>' + esc(payLabel) + '</strong></div>' +
                '</div>' +
              '</section>' +

              '<section class="checkout-step-card">' +
                '<h2 class="checkout-step-title"><span>02</span> DANH SÁCH BÁNH ĐÃ CHỌN (' + items.length + ')</h2>' +
                '<div style="display:flex;flex-direction:column;gap:14px;">' +
                  items.map(function (it) {
                    const itemName = it.name || it.productName || it.product_name || 'Bánh thủ công Cổ Việt';
                    const itemPack = it.packLabel || it.pack_label || '1 CÁI';
                    const itemQty = it.quantity || 1;
                    const itemPrice = it.unitPrice || it.unit_price || 0;
                    const itemImg = it.img || it.image || (App.getProducts()[0] && App.getProducts()[0].img) || '';
                    return (
                      '<div style="display:flex;gap:14px;align-items:center;padding-bottom:12px;border-bottom:1px solid #efe8de;">' +
                        '<img src="' + esc(Data.normalizeImgPath(itemImg)) + '" alt="' + esc(itemName) + '" style="width:62px;height:62px;border-radius:12px;object-fit:cover;background:#f4f0ea;" />' +
                        '<div style="flex:1;min-width:0;">' +
                          '<div style="font-weight:700;font-size:14.5px;color:#161210;">' + esc(itemName) + '</div>' +
                          '<div style="font-size:12.5px;color:#6e5648;margin-top:2px;">' + esc(itemPack) + ' × ' + itemQty + '</div>' +
                        '</div>' +
                        '<strong style="font-size:15px;color:#991d20;">' + fmt(itemPrice * itemQty) + '</strong>' +
                      '</div>'
                    );
                  }).join('') +
                '</div>' +
              '</section>' +
            '</div>' +

            '<aside class="checkout-right">' +
              '<div class="cv-card checkout-summary">' +
                '<h2 style="font-family:var(--font-condensed-black);font-size:24px;margin:0 0 16px;">TÓM TẮT ĐƠN HÀNG</h2>' +
                '<div style="display:flex;flex-direction:column;gap:10px;font-size:14px;">' +
                  '<div style="display:flex;justify-content:space-between;"><span>Tạm tính</span><strong>' + fmt(subtotal) + '</strong></div>' +
                  '<div style="display:flex;justify-content:space-between;"><span>Phí giao hàng</span><strong>' + (shippingFee === 0 ? 'Miễn phí' : fmt(shippingFee)) + '</strong></div>' +
                  (discount > 0 ? '<div style="display:flex;justify-content:space-between;color:#991d20;"><span>Ưu đãi áp dụng</span><strong>-' + fmt(discount) + '</strong></div>' : '') +
                  '<div style="display:flex;justify-content:space-between;border-top:1px solid #e4ddd4;padding-top:12px;margin-top:4px;font-size:18px;">' +
                    '<strong>Tổng thanh toán</strong><strong style="color:#991d20;">' + fmt(grandTotal) + '</strong>' +
                  '</div>' +
                '</div>' +
                '<a href="./dat-hang-thanh-cong.html?code=' + encodeURIComponent(orderCodeDisplay) + '" class="cv-btn cv-btn--primary cv-btn--full" style="margin-top:20px;height:50px;">XÁC NHẬN &amp; HOÀN TẤT ĐƠN</a>' +
                '<a href="./thanh-toan.html" class="cv-btn cv-btn--outline cv-btn--full" style="margin-top:10px;height:46px;">CHỈNH SỬA THÔNG TIN</a>' +
              '</div>' +
              '<div class="checkout-support-card">' +
                '<strong>Cần hỗ trợ thay đổi đơn?</strong>' +
                '<p>Liên hệ hotline <a href="tel:0901234567">0901 234 567</a> hoặc ghé trang <a href="./lien-he.html">Liên hệ Cổ Việt</a>.</p>' +
              '</div>' +
            '</aside>' +
          '</div>';
        return;
      }

      root.innerHTML =
        '<nav class="cv-breadcrumb" aria-label="Đường dẫn">' +
          '<a href="./index.html">Trang chủ</a>' +
          '<span>/</span>' +
          '<a href="./thanh-toan.html">Thanh toán</a>' +
          '<span>/</span>' +
          '<span>' + (isPending ? 'Xác nhận đơn hàng' : 'Hoàn tất') + '</span>' +
        '</nav>' +

        '<div class="order-stepper" aria-label="Tiến trình đặt hàng">' +
          '<div class="order-stepper__step"><span class="order-stepper__num">1</span><span>Giỏ hàng</span></div>' +
          '<span class="order-stepper__arrow">›</span>' +
          '<div class="order-stepper__step"><span class="order-stepper__num">2</span><span>Thanh toán</span></div>' +
          '<span class="order-stepper__arrow">›</span>' +
          '<div class="order-stepper__step is-current"><span class="order-stepper__num">3</span><span>Hoàn tất</span></div>' +
        '</div>' +

        '<section class="order-confirm-card" data-node-id="1245:4389">' +
          '<div class="order-check-anim" id="cv-order-check-anim" data-node-id="1802:7401" aria-hidden="true">' +
            '<div class="cv-check-halo"></div>' +
            '<svg class="cv-check-svg" viewBox="0 0 88 88" width="88" height="88" fill="none">' +
              '<circle class="cv-check-ring" cx="44" cy="44" r="34" stroke="#991d20" stroke-width="5" stroke-linecap="round" />' +
              '<path class="cv-check-tick" d="M30 44.5L39.5 54L59 34.5" stroke="#991d20" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round" />' +
            '</svg>' +
          '</div>' +

          '<h1 class="order-confirm-card__title">' +
            (isPending ? 'ĐƠN HÀNG ĐANG CHỜ XÁC NHẬN' : 'ĐẶT HÀNG THÀNH CÔNG!') +
          '</h1>' +
          '<p class="order-confirm-card__desc">' +
            'Cảm ơn bạn đã chọn Cổ Việt!<br/>' +
            'Đơn hàng đã được ghi nhận và đang chờ cửa hàng xác nhận.' +
          '</p>' +
          '<div class="order-confirm-card__code">' +
            'Mã đơn: <strong>#' + esc(orderCodeDisplay) + '</strong> &nbsp;•&nbsp; ' + esc(statusText) +
          '</div>' +

          (order && order.customerName
            ? '<div class="order-confirm-card__receipt">' +
                '<div><span>Người nhận</span><strong>' + esc(order.customerName) + ' · ' + esc(order.customerPhone || '') + '</strong></div>' +
                '<div><span>Hình thức</span><strong>' + esc(order.addressSummary || 'Giao tiêu chuẩn Cổ Việt') + '</strong></div>' +
                '<div><span>Tổng thanh toán</span><strong style="color:#991d20;">' + fmt(order.grandTotal || 0) + '</strong></div>' +
              '</div>'
            : '') +
        '</section>' +

        '<div class="order-confirm-actions">' +
          (isPending
            ? '<a href="./dat-hang-thanh-cong.html?code=' + encodeURIComponent(orderCodeDisplay) + '" class="cv-btn cv-btn--primary order-confirm-btn">XÁC NHẬN CHI TIẾT ĐƠN</a>'
            : '<a href="./san-pham.html" class="cv-btn cv-btn--primary order-confirm-btn cv-magnetic-btn">TIẾP TỤC MUA SẮM</a>') +
          '<a href="./index.html" class="cv-btn cv-btn--outline order-confirm-btn">VỀ TRANG CHỦ</a>' +
          '<a href="./tai-khoan.html?tab=don-hang" class="cv-btn cv-btn--ghost order-confirm-btn">THEO DÕI ĐƠN HÀNG</a>' +
        '</div>' +

        '<p class="order-confirm-support">' +
          'Cần hỗ trợ? <a href="./lien-he.html">Liên hệ Cổ Việt</a> để được tư vấn.' +
        '</p>';

      if (window.CoVietMotion && window.CoVietMotion.animateSuccessCheck) {
        window.CoVietMotion.animateSuccessCheck();
      }
    }

    if (codeParam) {
      App.apiRequest('/api/orders/' + encodeURIComponent(codeParam))
        .then(function (res) {
          if (res && res.order) {
            draw(res.order);
            return;
          }
          draw(App.getLastOrder());
        })
        .catch(function () {
          const snap = App.getLastOrder();
          snap.orderCode = codeParam;
          draw(snap);
        });
    } else {
      draw(App.getLastOrder());
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    initCheckoutOrPickup();
    initOrderStatusPage();
  });
})();
