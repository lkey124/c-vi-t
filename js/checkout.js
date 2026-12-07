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
      cartItems = [
        {
          key: p1.slug + '__1 CÁI',
          slug: p1.slug,
          name: p1.fullName,
          img: p1.catalogImg,
          packLabel: '1 CÁI',
          unitPrice: p1.price,
          quantity: 3,
        },
      ];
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
                      '<button type="button" class="cv-btn cv-btn--ghost cv-btn--sm" data-pick-addr="' +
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

      const deliveryOrPickupHtml =
        mode === 'pickup'
          ? '<h2 style="font-family:var(--font-condensed-black);font-size:24px;margin:18px 0 12px;">CHỌN CƠ SỞ & KHUNG GIỜ NHẬN BÁNH</h2>' +
            '<div class="checkout-option-card ' + (state.pickupStoreCode === 'trang-tien' ? 'is-selected' : '') + '" data-store-pick="trang-tien">' +
              '<input type="radio" name="store-pick" ' + (state.pickupStoreCode === 'trang-tien' ? 'checked' : '') + ' />' +
              '<div><strong>Cổ Việt — Tràng Tiền (Hà Nội)</strong><div style="font-size:13px;color:#5c5347;">48 Tràng Tiền, Quận Hoàn Kiếm, Hà Nội · Mở cửa 07:00 – 21:30</div></div>' +
            '</div>' +
            '<div class="checkout-option-card ' + (state.pickupStoreCode === 'pasteur' ? 'is-selected' : '') + '" data-store-pick="pasteur">' +
              '<input type="radio" name="store-pick" ' + (state.pickupStoreCode === 'pasteur' ? 'checked' : '') + ' />' +
              '<div><strong>Cổ Việt — Pasteur (TP.HCM)</strong><div style="font-size:13px;color:#5c5347;">128 Pasteur, Quận 1, TP. Hồ Chí Minh · Mở cửa 07:00 – 21:30</div></div>' +
            '</div>' +
            '<div class="cv-grid-2" style="margin-top:12px;">' +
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
            '</div>'
          : '<h2 style="font-family:var(--font-condensed-black);font-size:24px;margin:18px 0 12px;">ĐỊA CHỈ GIAO BÁNH</h2>' +
            savedAddrBar +
            '<div class="cv-grid-2">' +
              '<div class="cv-field"><label>Tỉnh / Thành phố *</label><select class="cv-select" id="co-province">' +
                '<option value="Hà Nội" ' + (state.province === 'Hà Nội' ? 'selected' : '') + '>Hà Nội</option>' +
                '<option value="TP. Hồ Chí Minh" ' + (state.province === 'TP. Hồ Chí Minh' ? 'selected' : '') + '>TP. Hồ Chí Minh</option>' +
                '<option value="Đà Nẵng" ' + (state.province === 'Đà Nẵng' ? 'selected' : '') + '>Đà Nẵng</option>' +
              '</select></div>' +
              '<div class="cv-field"><label>Quận / Phường / Xã *</label><input class="cv-input" id="co-ward" value="' + esc(state.ward) + '" required /></div>' +
            '</div>' +
            '<div class="cv-field"><label>Số nhà, tên đường cụ thể *</label><input class="cv-input" id="co-street" value="' + esc(state.street) + '" required placeholder="VD: 24 Lý Thường Kiệt" /></div>';

      root.innerHTML =
        /* Cột trái (792px trên PC — đỉnh top ngang bằng 100% với cột phải 384px) */
        '<form class="checkout-left cv-card" id="checkout-main-form">' +
          '<h2 style="font-family:var(--font-condensed-black);font-size:24px;margin:0 0 14px;">THÔNG TIN NGƯỜI NHẬN</h2>' +
          '<div class="cv-grid-2">' +
            '<div class="cv-field"><label>Họ và tên *</label><input class="cv-input" id="co-name" value="' + esc(state.fullName) + '" required /></div>' +
            '<div class="cv-field"><label>Số điện thoại *</label><input class="cv-input" id="co-phone" value="' + esc(state.phone) + '" required /></div>' +
          '</div>' +
          '<div class="cv-field"><label>Email nhận thông báo đơn bánh</label><input class="cv-input" type="email" id="co-email" value="' + esc(state.email) + '" /></div>' +

          deliveryOrPickupHtml +

          '<h2 style="font-family:var(--font-condensed-black);font-size:24px;margin:20px 0 12px;">PHƯƠNG THỨC THANH TOÁN</h2>' +
          '<div class="checkout-option-card ' + (state.paymentMethod === 'cod' ? 'is-selected' : '') + '" data-pay-pick="cod">' +
            '<input type="radio" name="pay-method" ' + (state.paymentMethod === 'cod' ? 'checked' : '') + ' />' +
            '<div><strong>Thanh toán khi nhận bánh (COD)</strong><div style="font-size:13px;color:#5c5347;">Kiểm tra hộp bánh nguyên vẹn trước khi thanh toán tiền mặt.</div></div>' +
          '</div>' +
          '<div class="checkout-option-card ' + (state.paymentMethod === 'bank' ? 'is-selected' : '') + '" data-pay-pick="bank">' +
            '<input type="radio" name="pay-method" ' + (state.paymentMethod === 'bank' ? 'checked' : '') + ' />' +
            '<div><strong>Chuyển khoản ngân hàng VietQR</strong><div style="font-size:13px;color:#5c5347;">Tự động xác nhận nội dung mã đơn hàng Cổ Việt.</div></div>' +
          '</div>' +
          '<div class="checkout-option-card ' + (state.paymentMethod === 'ewallet' ? 'is-selected' : '') + '" data-pay-pick="ewallet">' +
            '<input type="radio" name="pay-method" ' + (state.paymentMethod === 'ewallet' ? 'checked' : '') + ' />' +
            '<div><strong>Ví điện tử MoMo / VNPay-QR</strong><div style="font-size:13px;color:#5c5347;">Quét mã QR tiện lợi, không mất phí giao dịch.</div></div>' +
          '</div>' +

          '<div class="cv-field" style="margin-top:16px;">' +
            '<label>Lời nhắn cho bếp bánh / Nội dung thiệp chúc</label>' +
            '<textarea class="cv-textarea" rows="3" id="co-note" placeholder="VD: Viết thiệp chúc Trung thu Đoàn Viên giúp mình...">' + esc(state.note) + '</textarea>' +
          '</div>' +
        '</form>' +

        /* Cột phải (384px trên PC — Tóm tắt đơn hàng & Áp mã Voucher) */
        '<aside class="checkout-right">' +
          '<div class="cv-card checkout-summary">' +
            '<h2 style="font-family:var(--font-condensed-black);font-size:24px;margin:0 0 16px;">TÓM TẮT ĐƠN BÁNH (' + nums.count + ')</h2>' +
            '<div style="display:flex;flex-direction:column;gap:12px;margin-bottom:18px;">' +
              nums.items
                .map(function (it) {
                  return (
                    '<div style="display:flex;gap:12px;align-items:center;">' +
                      '<img src="' + esc(Data.normalizeImgPath(it.img)) + '" alt="' + esc(it.name) + '" style="width:54px;height:54px;border-radius:10px;object-fit:cover;" />' +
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
              (mode === 'pickup' ? 'HOÀN TẤT ĐẶT HẸN NHẬN BÁNH' : 'ĐẶT BÁNH NGAY') +
            '</button>' +
          '</div>' +
        '</aside>';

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
      root.innerHTML =
        '<div class="cv-card" style="max-width:760px;margin:0 auto;text-align:center;padding:40px 28px;">' +
          '<span class="detail-badge" style="background:' + (isPending ? '#fff4e5;color:#b85c14' : '#eaf7ef;color:#237443') + ';">' +
            (isPending ? 'CHỜ BẾP XÁC NHẬN · TRONG 15 PHÚT' : 'ĐÃ GHI NHẬN ĐƠN BÁNH THÀNH CÔNG') +
          '</span>' +
          '<h1 style="font-family:var(--font-condensed-black);font-size:38px;text-transform:uppercase;margin:8px 0 10px;">' +
            (isPending ? 'ĐƠN HÀNG ĐANG CHỜ XÁC NHẬN' : 'CẢM ƠN BẠN ĐÃ CHỌN CỔ VIỆT!') +
          '</h1>' +
          '<p style="color:#5c5347;max-width:520px;margin:0 auto 24px;">' +
            'Mã đơn hàng của bạn là <strong style="color:#991d20;">#' + esc(order.orderCode) + '</strong>. Bếp bánh Cổ Việt đang kiểm tra mẻ bánh mới nhất để chuẩn bị cho bạn.' +
          '</p>' +

          '<div style="text-align:left;background:#f8f5ee;border-radius:16px;padding:20px;margin-bottom:24px;">' +
            '<div style="display:flex;justify-content:space-between;margin-bottom:8px;"><span>Người nhận:</span><strong>' + esc(order.customerName) + ' · ' + esc(order.customerPhone) + '</strong></div>' +
            '<div style="display:flex;justify-content:space-between;gap:16px;margin-bottom:8px;"><span>Giao / Nhận:</span><strong style="text-align:right;">' + esc(order.addressSummary) + '</strong></div>' +
            '<div style="display:flex;justify-content:space-between;border-top:1px solid #e4ddd4;padding-top:10px;margin-top:10px;font-size:17px;">' +
              '<strong>Tổng thanh toán:</strong>' +
              '<strong style="color:#991d20;">' + fmt(order.grandTotal) + '</strong>' +
            '</div>' +
          '</div>' +

          '<div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap;">' +
            (isPending
              ? '<a href="./dat-hang-thanh-cong.html?code=' + encodeURIComponent(order.orderCode) + '" class="cv-btn cv-btn--primary">XÁC NHẬN CHI TIẾT ĐƠN</a>'
              : '') +
            '<a href="./tai-khoan.html?tab=don-hang" class="cv-btn cv-btn--outline">THEO DÕI ĐƠN TRONG TÀI KHOẢN</a>' +
            '<a href="./san-pham.html" class="cv-btn cv-btn--ghost">TIẾP TỤC CHỌN BÁNH</a>' +
          '</div>' +
        '</div>';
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
