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

      const shieldIconSvg =
        '<svg class="checkout-support-icon" width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">' +
          '<path d="M12 2.5L4.5 5.8V11.5C4.5 16.4 7.7 20.8 12 22C16.3 20.8 19.5 16.4 19.5 11.5V5.8L12 2.5Z" stroke="#991d20" stroke-width="1.8" stroke-linejoin="round"/>' +
          '<path d="M9 12.2L11.1 14.3L15.3 10.1" stroke="#991d20" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>' +
        '</svg>';

      const loginHintBar = !user
        ? '<div class="checkout-login-bar">' +
            '<span>Đã có tài khoản Cổ Việt?</span>' +
            '<a href="./dang-nhap.html">Đăng nhập để điền nhanh thông tin</a>' +
          '</div>'
        : '';

      const deliveryMethodSwitchHtml =
        '<section class="checkout-step-card">' +
          '<h2 class="checkout-step-title"><span>02</span> HÌNH THỨC NHẬN HÀNG</h2>' +
          '<div class="checkout-2col-cards">' +
            '<a href="./thanh-toan.html" class="checkout-option-card checkout-method-card ' + (mode === 'delivery' ? 'is-selected' : '') + '">' +
              '<input type="radio" name="delivery-mode" ' + (mode === 'delivery' ? 'checked' : '') + ' tabindex="-1" />' +
              '<div><strong>Giao tận nơi</strong><div style="font-size:13px;color:#5c5347;">Giao nội thành từ 2 giờ · Miễn phí từ 500.000đ</div></div>' +
            '</a>' +
            '<a href="./nhan-tai-cua-hang.html" class="checkout-option-card checkout-method-card ' + (mode === 'pickup' ? 'is-selected' : '') + '">' +
              '<input type="radio" name="delivery-mode" ' + (mode === 'pickup' ? 'checked' : '') + ' tabindex="-1" />' +
              '<div><strong>Nhận tại cửa hàng</strong><div style="font-size:13px;color:#5c5347;">Miễn phí · Ghé Tràng Tiền hoặc Pasteur</div></div>' +
            '</a>' +
          '</div>' +
        '</section>';

      const paymentCardsHtml =
        '<div class="checkout-option-card ' + (state.paymentMethod === 'cod' ? 'is-selected' : '') + '" data-pay-pick="cod">' +
          '<input type="radio" name="pay-method" ' + (state.paymentMethod === 'cod' ? 'checked' : '') + ' />' +
          '<div><strong>' + (mode === 'pickup' ? 'Thanh toán tại cửa hàng khi nhận bánh' : 'Thanh toán khi nhận bánh (COD)') + '</strong><div style="font-size:13px;color:#5c5347;">Kiểm tra hộp bánh nguyên vẹn trước khi thanh toán tiền mặt hoặc quẹt thẻ.</div></div>' +
        '</div>' +
        '<div class="checkout-option-card ' + (state.paymentMethod === 'bank' ? 'is-selected' : '') + '" data-pay-pick="bank">' +
          '<input type="radio" name="pay-method" ' + (state.paymentMethod === 'bank' ? 'checked' : '') + ' />' +
          '<div><strong>Chuyển khoản ngân hàng VietQR</strong><div style="font-size:13px;color:#5c5347;">Tự động xác nhận nội dung mã đơn hàng Cổ Việt, không mất phí giao dịch.</div></div>' +
        '</div>';

      const pickupSlots = ['09:00 – 11:00', '15:00 – 17:00', '18:00 – 20:30'];

      const leftFormCards =
        mode === 'pickup'
          ? '<section class="checkout-step-card">' +
              '<h2 class="checkout-step-title"><span>01</span> THÔNG TIN NGƯỜI NHẬN</h2>' +
              '<div class="cv-grid-2">' +
                '<div class="cv-field"><label>Họ và tên *</label><input class="cv-input" id="co-name" value="' + esc(state.fullName) + '" required /></div>' +
                '<div class="cv-field"><label>Số điện thoại *</label><input class="cv-input" id="co-phone" value="' + esc(state.phone) + '" required /></div>' +
              '</div>' +
              '<div class="cv-field"><label>Email nhận thông báo đơn bánh</label><input class="cv-input" type="email" id="co-email" value="' + esc(state.email) + '" /></div>' +
              '<div class="cv-field" style="margin:0;">' +
                '<label>Ghi chú cho cửa hàng</label>' +
                '<textarea class="cv-textarea" rows="2" id="co-note" placeholder="VD: Đóng gói hộp quà biếu, ghi thiệp chúc Trung thu Đoàn Viên...">' + esc(state.note) + '</textarea>' +
              '</div>' +
            '</section>' +
            deliveryMethodSwitchHtml +
            '<section class="checkout-step-card">' +
              '<h2 class="checkout-step-title"><span>03</span> CỬA HÀNG NHẬN BÁNH</h2>' +
              '<div class="checkout-2col-cards">' +
                '<div class="checkout-option-card ' + (state.pickupStoreCode === 'trang-tien' ? 'is-selected' : '') + '" data-store-pick="trang-tien">' +
                  '<input type="radio" name="store-pick" ' + (state.pickupStoreCode === 'trang-tien' ? 'checked' : '') + ' />' +
                  '<div><strong>Cổ Việt — Tràng Tiền</strong><div style="font-size:13px;color:#5c5347;">48 Tràng Tiền, Hoàn Kiếm, Hà Nội<br/>07:00 – 21:30</div></div>' +
                '</div>' +
                '<div class="checkout-option-card ' + (state.pickupStoreCode === 'pasteur' ? 'is-selected' : '') + '" data-store-pick="pasteur">' +
                  '<input type="radio" name="store-pick" ' + (state.pickupStoreCode === 'pasteur' ? 'checked' : '') + ' />' +
                  '<div><strong>Cổ Việt — Pasteur</strong><div style="font-size:13px;color:#5c5347;">128 Pasteur, Quận 1, TP.HCM<br/>07:00 – 21:30</div></div>' +
                '</div>' +
              '</div>' +
            '</section>' +
            '<section class="checkout-step-card">' +
              '<h2 class="checkout-step-title"><span>04</span> THỜI GIAN NHẬN</h2>' +
              '<div class="checkout-2col-cards" style="margin-bottom:14px;">' +
                '<div class="checkout-option-card ' + (state.pickupDateLabel === 'Hôm nay' ? 'is-selected' : '') + '" data-pickup-date="Hôm nay">' +
                  '<input type="radio" name="pickup-date" ' + (state.pickupDateLabel === 'Hôm nay' ? 'checked' : '') + ' />' +
                  '<div><strong>Hôm nay</strong><div style="font-size:12.5px;color:#5c5347;">Chuẩn bị bánh tươi trong 45 phút</div></div>' +
                '</div>' +
                '<div class="checkout-option-card ' + (state.pickupDateLabel === 'Ngày mai' ? 'is-selected' : '') + '" data-pickup-date="Ngày mai">' +
                  '<input type="radio" name="pickup-date" ' + (state.pickupDateLabel === 'Ngày mai' ? 'checked' : '') + ' />' +
                  '<div><strong>Ngày mai</strong><div style="font-size:12.5px;color:#5c5347;">Giữ suất mẻ bánh nướng mới sớm nhất</div></div>' +
                '</div>' +
              '</div>' +
              '<label style="font-size:13px;font-weight:700;display:block;margin-bottom:8px;color:#161210;">Chọn khung giờ ghé nhận</label>' +
              '<div class="checkout-slot-pills">' +
                pickupSlots.map(function (slot) {
                  return '<button type="button" class="checkout-slot-pill ' + (state.pickupSlot === slot ? 'is-active' : '') + '" data-pickup-slot="' + esc(slot) + '">' + esc(slot) + '</button>';
                }).join('') +
              '</div>' +
            '</section>' +
            '<section class="checkout-step-card">' +
              '<h2 class="checkout-step-title"><span>05</span> PHƯƠNG THỨC THANH TOÁN</h2>' +
              paymentCardsHtml +
            '</section>'
          : '<section class="checkout-step-card">' +
              '<h2 class="checkout-step-title"><span>01</span> THÔNG TIN NHẬN HÀNG</h2>' +
              savedAddrBar +
              '<div class="cv-grid-2">' +
                '<div class="cv-field"><label>Họ và tên *</label><input class="cv-input" id="co-name" value="' + esc(state.fullName) + '" required /></div>' +
                '<div class="cv-field"><label>Số điện thoại *</label><input class="cv-input" id="co-phone" value="' + esc(state.phone) + '" required /></div>' +
              '</div>' +
              '<div class="cv-field"><label>Email nhận thông báo đơn bánh</label><input class="cv-input" type="email" id="co-email" value="' + esc(state.email) + '" /></div>' +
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
                '<textarea class="cv-textarea" rows="2" id="co-note" placeholder="VD: Viết thiệp chúc Trung thu Đoàn Viên giúp mình...">' + esc(state.note) + '</textarea>' +
              '</div>' +
            '</section>' +
            deliveryMethodSwitchHtml +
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
              '<div>' +
                '<h2 style="font-family:var(--font-condensed-black);margin:0;">ĐƠN HÀNG CỦA BẠN</h2>' +
                '<div style="font-size:12.5px;color:#6e5648;margin-top:2px;">' + nums.count + ' sản phẩm</div>' +
              '</div>' +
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
              '<label style="font-size:12.5px;font-weight:700;display:block;margin-bottom:6px;">MÃ ƯU ĐÃI</label>' +
              '<div style="display:flex;gap:8px;">' +
                '<input class="cv-input" id="co-voucher-input" placeholder="' + (mode === 'pickup' ? 'Thử mã NHANTAIQUAY' : 'Thử COVIET15, BANMOI30') + '" value="' + esc(state.voucherInput) + '" style="text-transform:uppercase;" />' +
                '<button type="button" class="checkout-voucher-btn" id="btn-apply-voucher">Áp dụng</button>' +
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

            '<button type="button" class="cv-btn cv-btn--primary cv-btn--full checkout-cta-btn" id="btn-submit-order">' +
              'ĐẶT HÀNG • ' + fmt(nums.grandTotal) +
            '</button>' +
            '<p class="checkout-cta-note">' +
              (mode === 'pickup'
                ? 'Không thu phí giao hàng. Đơn được giữ tại quầy theo khung giờ bạn chọn.'
                : 'Miễn phí giao hàng cho đơn từ 500.000đ. Thông tin của bạn luôn được bảo mật.') +
            '</p>' +
          '</div>' +
          '<div class="checkout-support-card">' +
            shieldIconSvg +
            '<div>' +
              '<strong>An tâm đặt bánh tại Cổ Việt</strong>' +
              '<p>Hỗ trợ đổi mới 100% trong 24h nếu bánh gặp sự cố vận chuyển. Hotline: <a href="tel:0901234567">0901 234 567</a>.</p>' +
            '</div>' +
          '</div>' +
        '</aside>';

      const editCartBtn = document.getElementById('btn-edit-cart-drawer');
      if (editCartBtn) {
        editCartBtn.addEventListener('click', function () {
          if (Shell && Shell.openCart) Shell.openCart();
        });
      }

      root.querySelectorAll('[data-pickup-date]').forEach(function (card) {
        card.addEventListener('click', function () {
          syncInputsToState();
          state.pickupDateLabel = card.getAttribute('data-pickup-date');
          renderCheckout();
        });
      });

      root.querySelectorAll('[data-pickup-slot]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          syncInputsToState();
          state.pickupSlot = btn.getAttribute('data-pickup-slot');
          renderCheckout();
        });
      });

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

        // Phân nhánh tùy phương thức thanh toán:
        // - Chuyển khoản VietQR -> sang trang hiển thị Mã QR & thông tin chuyển khoản
        // - COD / Thanh toán tại cửa hàng -> hiện ngay trang ĐẶT HÀNG THÀNH CÔNG!
        if (state.paymentMethod === 'bank') {
          window.location.href =
            './xac-nhan-don-hang.html?code=' + encodeURIComponent(placed.orderCode);
        } else {
          window.location.href =
            './dat-hang-thanh-cong.html?code=' + encodeURIComponent(placed.orderCode);
        }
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
    const isPaidParam = params.get('paid') === '1';

    function draw(order) {
      const isPending = type === 'pending';
      const orderCodeDisplay = order && order.orderCode ? order.orderCode : 'CV-001248';
      const payMethod = (order && (order.paymentMethod || order.payment_method)) || 'cod';
      const deliveryMethod = (order && (order.deliveryMethod || order.delivery_method)) || 'delivery';
      const isBank = payMethod === 'bank';
      const isPickup = deliveryMethod === 'pickup';

      let statusText = 'Chờ bếp xác nhận · trong 15 phút';
      if (isPending) {
        statusText = isBank ? 'Chờ thanh toán chuyển khoản VietQR' : 'Chờ bếp xác nhận · trong 15 phút';
      } else if (isPaidParam || (isBank && !isPending)) {
        statusText = 'Đã ghi nhận chuyển khoản · Đang đối soát';
      } else if (isPickup) {
        statusText = 'Đã ghi nhận lịch nhận tại cửa hàng';
      } else {
        statusText = 'Thanh toán khi nhận bánh (COD) · Chờ bếp xác nhận';
      }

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
          cod: isPickup ? 'Thanh toán tại cửa hàng khi nhận bánh' : 'Thanh toán khi nhận hàng (COD)',
          bank: 'Chuyển khoản ngân hàng VietQR',
          ewallet: 'Ví điện tử MoMo / VNPay-QR',
        };
        const payLabel = payLabelMap[payMethod] || 'Thanh toán khi nhận hàng (COD)';
        const transferNote = 'COVIET ' + orderCodeDisplay;
        const qrUrl =
          'https://img.vietqr.io/image/VCB-1028889999-compact2.png?amount=' +
          Math.round(grandTotal) +
          '&addInfo=' +
          encodeURIComponent(transferNote) +
          '&accountName=' +
          encodeURIComponent('TIEM BANH CO VIET');

        const shieldSvg =
          '<svg class="checkout-support-icon" width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">' +
            '<path d="M12 2.5L4.5 5.8V11.5C4.5 16.4 7.7 20.8 12 22C16.3 20.8 19.5 16.4 19.5 11.5V5.8L12 2.5Z" stroke="#991d20" stroke-width="1.8" stroke-linejoin="round"/>' +
            '<path d="M9 12.2L11.1 14.3L15.3 10.1" stroke="#991d20" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>' +
          '</svg>';

        const bankTransferBlock = isBank
          ? '<div class="vietqr-box">' +
              '<div class="vietqr-box__qr">' +
                '<img src="' + esc(qrUrl) + '" alt="Mã QR chuyển khoản VietQR Cổ Việt" loading="eager" />' +
                '<span>Quét mã bằng ứng dụng Ngân hàng / Ví điện tử</span>' +
              '</div>' +
              '<div class="vietqr-box__details">' +
                '<div class="vietqr-row"><span>Ngân hàng</span><strong>Vietcombank — CN Hoàn Kiếm</strong></div>' +
                '<div class="vietqr-row"><span>Chủ tài khoản</span><strong>TIỆM BÁNH CỔ VIỆT</strong></div>' +
                '<div class="vietqr-row"><span>Số tài khoản</span><div><strong>1028 889 999</strong> <button type="button" class="vietqr-copy-btn" data-copy-val="1028889999">Sao chép</button></div></div>' +
                '<div class="vietqr-row"><span>Số tiền</span><div><strong style="color:#991d20;">' + fmt(grandTotal) + '</strong> <button type="button" class="vietqr-copy-btn" data-copy-val="' + Math.round(grandTotal) + '">Sao chép</button></div></div>' +
                '<div class="vietqr-row"><span>Nội dung CK</span><div><strong style="color:#991d20;">' + esc(transferNote) + '</strong> <button type="button" class="vietqr-copy-btn" data-copy-val="' + esc(transferNote) + '">Sao chép</button></div></div>' +
                '<a href="./dat-hang-thanh-cong.html?code=' + encodeURIComponent(orderCodeDisplay) + '&paid=1" class="cv-btn cv-btn--primary cv-btn--full checkout-cta-btn" style="margin-top:14px;">TÔI ĐÃ CHUYỂN KHOẢN — XÁC NHẬN ĐẶT HÀNG</a>' +
              '</div>' +
            '</div>'
          : '';

        root.innerHTML =
          '<nav class="cv-breadcrumb" aria-label="Đường dẫn">' +
            '<a href="./index.html">Trang chủ</a><span>/</span><a href="./thanh-toan.html">Thanh toán</a><span>/</span><span>Xác nhận đơn hàng</span>' +
          '</nav>' +
          '<h1 class="checkout-figma-title">' + (isBank ? 'CHUYỂN KHOẢN ĐỂ HOÀN TẤT ĐƠN' : 'ĐƠN HÀNG ĐÃ ĐƯỢC GHI NHẬN') + '</h1>' +
          '<p class="checkout-figma-sub">Mã đơn hàng: <strong>#' + esc(orderCodeDisplay) + '</strong> &nbsp;•&nbsp; ' + esc(statusText) + '</p>' +
          '<div class="order-stepper" style="justify-content:flex-start;margin-bottom:28px;" aria-label="Tiến trình đặt hàng">' +
            '<div class="order-stepper__step"><span class="order-stepper__num">1</span><span>Giỏ hàng</span></div>' +
            '<span class="order-stepper__arrow">›</span>' +
            '<div class="order-stepper__step"><span class="order-stepper__num">2</span><span>Thanh toán</span></div>' +
            '<span class="order-stepper__arrow">›</span>' +
            '<div class="order-stepper__step is-current"><span class="order-stepper__num">3</span><span>Hoàn tất</span></div>' +
          '</div>' +

          '<div class="checkout-grid">' +
            '<div class="checkout-left checkout-left--stack">' +
              '<section class="checkout-step-card">' +
                '<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:10px;flex-wrap:wrap;">' +
                  '<h2 class="checkout-step-title checkout-step-title--plain" style="margin:0;">PHƯƠNG THỨC THANH TOÁN</h2>' +
                  '<span class="confirm-pay-badge">' + (isBank ? 'Chờ chuyển khoản' : 'Chưa thanh toán') + '</span>' +
                '</div>' +
                '<p style="margin:0;font-size:14.5px;color:#5c5347;">' + esc(payLabel) + '</p>' +
                bankTransferBlock +
              '</section>' +

              '<section class="checkout-step-card">' +
                '<h2 class="checkout-step-title checkout-step-title--plain">THÔNG TIN NHẬN BÁNH</h2>' +
                '<div class="confirm-info-grid">' +
                  '<div><span>Người nhận</span><strong>' + esc((order && order.customerName) || 'Nguyễn Thu Hà') + '</strong></div>' +
                  '<div><span>Số điện thoại</span><strong>' + esc((order && order.customerPhone) || '0908 234 567') + '</strong></div>' +
                  '<div style="grid-column:1 / -1;"><span>Địa chỉ / Hình thức nhận</span><strong>' + esc((order && order.addressSummary) || '24 Lý Thường Kiệt, Hoàn Kiếm, Hà Nội') + '</strong></div>' +
                '</div>' +
              '</section>' +

              '<section class="checkout-step-card">' +
                '<h2 class="checkout-step-title checkout-step-title--plain">TIẾP THEO LÀ GÌ?</h2>' +
                '<div class="confirm-next-steps">' +
                  '<div><strong>1. ' + (isBank ? 'Quét mã VietQR &amp; xác nhận chuyển khoản' : 'Bếp Cổ Việt xác nhận đơn') + '</strong><span>' + (isBank ? 'Hệ thống tự động đối soát theo nội dung ' + esc(transferNote) + ' ngay khi bạn chuyển khoản.' : 'Chúng mình sẽ gọi hoặc gửi thông báo xác nhận đơn trong vòng 15 phút.') + '</span></div>' +
                  '<div><strong>2. Chuẩn bị &amp; đóng gói mẻ bánh mới</strong><span>Từng chiếc bánh được xếp ngay ngắn trong hộp quà kèm thiệp chúc (nếu có).</span></div>' +
                  '<div><strong>3. Giao bánh hoặc giữ tại quầy</strong><span>Bạn có thể theo dõi trạng thái đơn trực tiếp tại mục <a href="./tai-khoan.html?tab=don-hang" style="color:#991d20;font-weight:700;">Tài khoản → Đơn hàng</a>.</span></div>' +
                '</div>' +
              '</section>' +
            '</div>' +

            '<aside class="checkout-right">' +
              '<div class="cv-card checkout-summary">' +
                '<h2 style="font-family:var(--font-condensed-black);font-size:20px;margin:0 0 4px;">ĐƠN HÀNG CỦA BẠN</h2>' +
                '<div style="font-size:12.5px;color:#6e5648;margin-bottom:16px;">' + items.length + ' sản phẩm</div>' +
                '<div style="display:flex;flex-direction:column;gap:12px;margin-bottom:18px;">' +
                  items.map(function (it) {
                    const itemName = it.name || it.productName || it.product_name || 'Bánh thủ công Cổ Việt';
                    const itemPack = it.packLabel || it.pack_label || '1 CÁI';
                    const itemQty = it.quantity || 1;
                    const itemPrice = it.unitPrice || it.unit_price || 0;
                    const itemImg = it.img || it.image || (App.getProducts()[0] && App.getProducts()[0].img) || '';
                    return (
                      '<div style="display:flex;gap:12px;align-items:center;">' +
                        '<img src="' + esc(Data.normalizeImgPath(itemImg)) + '" alt="' + esc(itemName) + '" style="width:52px;height:52px;border-radius:10px;object-fit:cover;background:#f4f0ea;" />' +
                        '<div style="flex:1;min-width:0;">' +
                          '<div style="font-weight:700;font-size:13.5px;color:#161210;">' + esc(itemName) + '</div>' +
                          '<div style="font-size:12px;color:#6e5648;">' + esc(itemPack) + ' × ' + itemQty + '</div>' +
                        '</div>' +
                        '<strong style="font-size:13.5px;color:#161210;">' + fmt(itemPrice * itemQty) + '</strong>' +
                      '</div>'
                    );
                  }).join('') +
                '</div>' +
                '<div style="display:flex;flex-direction:column;gap:8px;font-size:14px;border-top:1px solid #e4ddd4;padding-top:14px;">' +
                  '<div style="display:flex;justify-content:space-between;"><span>Tạm tính</span><strong>' + fmt(subtotal) + '</strong></div>' +
                  '<div style="display:flex;justify-content:space-between;"><span>Phí giao hàng</span><strong>' + (shippingFee === 0 ? 'Miễn phí' : fmt(shippingFee)) + '</strong></div>' +
                  (discount > 0 ? '<div style="display:flex;justify-content:space-between;color:#991d20;"><span>Ưu đãi áp dụng</span><strong>-' + fmt(discount) + '</strong></div>' : '') +
                  '<div style="display:flex;justify-content:space-between;border-top:1px solid #e4ddd4;padding-top:12px;margin-top:4px;font-size:18px;">' +
                    '<strong>Tổng thanh toán</strong><strong style="color:#991d20;">' + fmt(grandTotal) + '</strong>' +
                  '</div>' +
                '</div>' +
                (isBank
                  ? '<a href="./dat-hang-thanh-cong.html?code=' + encodeURIComponent(orderCodeDisplay) + '&paid=1" class="cv-btn cv-btn--primary cv-btn--full checkout-cta-btn" style="margin-top:18px;">TÔI ĐÃ CHUYỂN KHOẢN</a>'
                  : '<a href="./san-pham.html" class="cv-btn cv-btn--primary cv-btn--full checkout-cta-btn" style="margin-top:18px;">TIẾP TỤC MUA SẮM</a>') +
              '</div>' +
              '<div class="checkout-support-card">' +
                shieldSvg +
                '<div>' +
                  '<strong>Cần hỗ trợ thanh toán?</strong>' +
                  '<p>Liên hệ hotline <a href="tel:0901234567">0901 234 567</a> hoặc ghé trang <a href="./lien-he.html">Liên hệ Cổ Việt</a>.</p>' +
                '</div>' +
              '</div>' +
            '</aside>' +
          '</div>';

        root.querySelectorAll('[data-copy-val]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            const val = btn.getAttribute('data-copy-val');
            if (navigator.clipboard && navigator.clipboard.writeText) {
              navigator.clipboard.writeText(val).catch(function () {});
            }
            Shell.showToast('Đã sao chép: ' + val);
          });
        });
        return;
      }

      const successDescHtml =
        isPaidParam || isBank
          ? 'Cảm ơn bạn đã chọn Cổ Việt!<br/>Hệ thống đã ghi nhận chuyển khoản VietQR và đang đối soát để chuẩn bị mẻ bánh mới.'
          : isPickup
            ? 'Cảm ơn bạn đã chọn Cổ Việt!<br/>Đơn đặt hẹn nhận tại cửa hàng đã được xác nhận — bánh sẽ sẵn sàng theo khung giờ bạn chọn.'
            : 'Cảm ơn bạn đã chọn Cổ Việt!<br/>Đơn hàng thanh toán khi nhận (COD) đã được ghi nhận và bếp đang chuẩn bị giao tới bạn.';

      root.innerHTML =
        '<nav class="cv-breadcrumb" aria-label="Đường dẫn">' +
          '<a href="./index.html">Trang chủ</a>' +
          '<span>/</span>' +
          '<a href="./thanh-toan.html">Thanh toán</a>' +
          '<span>/</span>' +
          '<span>Hoàn tất</span>' +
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

          '<h1 class="order-confirm-card__title">ĐẶT HÀNG THÀNH CÔNG!</h1>' +
          '<p class="order-confirm-card__desc">' + successDescHtml + '</p>' +
          '<div class="order-confirm-card__code">' +
            'Mã đơn: <strong>#' + esc(orderCodeDisplay) + '</strong> &nbsp;•&nbsp; ' + esc(statusText) +
          '</div>' +

          (order && order.customerName
            ? '<div class="order-confirm-card__receipt">' +
                '<div><span>Người nhận</span><strong>' + esc(order.customerName) + ' · ' + esc(order.customerPhone || '') + '</strong></div>' +
                '<div><span>Hình thức</span><strong>' + esc(order.addressSummary || 'Giao tiêu chuẩn Cổ Việt') + '</strong></div>' +
                '<div><span>Thanh toán</span><strong>' + esc(isBank ? 'Chuyển khoản VietQR' : isPickup ? 'Thanh toán tại cửa hàng' : 'Thanh toán khi nhận (COD)') + '</strong></div>' +
                '<div><span>Tổng thanh toán</span><strong style="color:#991d20;">' + fmt(order.grandTotal || 0) + '</strong></div>' +
              '</div>'
            : '') +
        '</section>' +

        '<div class="order-confirm-actions">' +
          '<a href="./san-pham.html" class="cv-btn cv-btn--primary order-confirm-btn cv-magnetic-btn">TIẾP TỤC MUA SẮM</a>' +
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
