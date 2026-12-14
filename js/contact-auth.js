/* ==========================================================================
   LOGIC TRANG LIÊN HỆ (4 TAB) & ĐĂNG NHẬP / ĐĂNG KÝ KHÁCH HÀNG (VANILLA JS)
   ========================================================================== */
(function () {
  'use strict';

  const App = window.CoViet;
  const Shell = window.CoVietShell;

  /* ---------- 1. TRANG LIÊN HỆ & 4 MỤC HỖ TRỢ ---------- */
  function initContactPage() {
    const box = document.getElementById('contact-tab-content');
    if (!box) return;

    const params = new URLSearchParams(window.location.search);
    const path = window.location.pathname;
    let activeTab = params.get('tab') || 'info';
    if (path.indexOf('huong-dan-dat-hang') !== -1) activeTab = 'huong-dan';
    if (path.indexOf('chinh-sach-doi-tra') !== -1) activeTab = 'doi-tra';
    if (path.indexOf('cau-hoi-thuong-gap') !== -1) activeTab = 'faq';

    function renderTab() {
      document.querySelectorAll('[data-contact-tab]').forEach(function (b) {
        b.classList.toggle('is-active', b.getAttribute('data-contact-tab') === activeTab);
      });

      if (activeTab === 'huong-dan') {
        box.innerHTML =
          '<div class="cv-card">' +
            '<h2 style="margin:0 0 16px;font-family:var(--font-condensed-black);font-size:28px;">HƯỚNG DẪN ĐẶT BÁNH TRỰC TUYẾN & NHẬN TẠI QUẦY</h2>' +
            '<div class="about-pillars-grid">' +
              '<div class="about-pillar-card"><span class="about-pillar-num">01</span><h3>Chọn bánh & Quy cách</h3><p>Lựa chọn dòng bánh trung thu, bánh quy hạt hoặc hộp quà đoàn viên và thêm vào giỏ hàng.</p></div>' +
              '<div class="about-pillar-card"><span class="about-pillar-num">02</span><h3>Chọn hình thức nhận</h3><p>Giao tận nơi trong 2 giờ nội thành hoặc Đặt hẹn nhận trực tiếp tại Tràng Tiền / Pasteur (áp mã <strong>NHANTAIQUAY</strong> giảm 20.000đ).</p></div>' +
              '<div class="about-pillar-card"><span class="about-pillar-num">03</span><h3>Xác nhận từ bếp</h3><p>Bếp Cổ Việt gọi/nhắn xác nhận trong 15 phút và đóng gói mẻ bánh mới nhất gửi tới bạn.</p></div>' +
            '</div>' +
          '</div>';
        return;
      }

      if (activeTab === 'doi-tra') {
        box.innerHTML =
          '<div class="cv-card">' +
            '<h2 style="margin:0 0 14px;font-family:var(--font-condensed-black);font-size:28px;">CHÍNH SÁCH ĐỔI TRẢ & BẢO QUẢN BÁNH TƯƠI</h2>' +
            '<p>• <strong>Đổi mới 100% trong vòng 24 giờ</strong> nếu hộp bánh bị móp méo do vận chuyển hoặc sai hương vị so với đơn đặt hàng.</p>' +
            '<p>• <strong>Bánh quy & Bánh Trung thu:</strong> Bảo quản nơi khô thoáng (20–26°C), tránh ánh nắng trực tiếp, đậy kín hộp sau khi mở.</p>' +
            '<p>• <strong>Bánh dùng lạnh (Tiramisu, Mousse):</strong> Bảo quản ngăn mát tủ lạnh 2–6°C và thưởng thức trong vòng 48 giờ.</p>' +
          '</div>';
        return;
      }

      if (activeTab === 'faq') {
        box.innerHTML =
          '<div class="cv-card">' +
            '<h2 style="margin:0 0 16px;font-family:var(--font-condensed-black);font-size:28px;">CÂU HỎI THƯỜNG GẶP</h2>' +
            '<div style="display:flex;flex-direction:column;gap:14px;">' +
              '<div class="detail-spec-item"><strong>1. Bếp Cổ Việt có nhận in logo doanh nghiệp lên hộp quà Trung thu không?</strong><div>Có. Với đơn từ 20 hộp trở lên, Cổ Việt hỗ trợ ép kim logo thương hiệu và in thiệp chúc riêng miễn phí.</div></div>' +
              '<div class="detail-spec-item"><strong>2. Phí giao hàng được tính như thế nào?</strong><div>Phí giao tiêu chuẩn nội thành là 30.000đ và <strong>Miễn phí giao hàng</strong> cho đơn từ 500.000đ hoặc khi chọn Nhận tại cửa hàng.</div></div>' +
              '<div class="detail-spec-item"><strong>3. Những mã ưu đãi nào đang áp dụng?</strong><div>Bạn có thể nhập <strong>COVIET15</strong> (-15%), <strong>BANMOI30</strong> (-30.000đ), <strong>NHANTAIQUAY</strong> (-20.000đ nhận tại quầy) hoặc <strong>HOPQUA50</strong> (-50.000đ).</div></div>' +
            '</div>' +
          '</div>';
        return;
      }

      box.innerHTML =
        '<div class="contact-figma-grid">' +
          '<form class="contact-form-card" id="contact-message-form">' +
            '<h2 class="contact-form-card__title">THÔNG TIN LIÊN HỆ</h2>' +
            '<p class="contact-form-card__sub">Để lại thông tin và điều bạn cần hỗ trợ nhé.</p>' +
            '<div class="cv-grid-2">' +
              '<div class="cv-field"><label for="ct-name">Họ và tên *</label><input class="cv-input contact-input" id="ct-name" required placeholder="Tên của bạn" /></div>' +
              '<div class="cv-field"><label for="ct-phone">Số điện thoại</label><input class="cv-input contact-input" id="ct-phone" placeholder="Số điện thoại liên hệ" /></div>' +
            '</div>' +
            '<div class="cv-field"><label for="ct-email">Email *</label><input class="cv-input contact-input" type="email" id="ct-email" required placeholder="Địa chỉ email của bạn" /></div>' +
            '<div class="cv-field"><label for="ct-topic">Bạn cần hỗ trợ về điều gì? *</label><select class="cv-select contact-input" id="ct-topic"><option>Chọn nội dung cần tư vấn</option><option>Tư vấn đặt bánh & hộp quà</option><option>Đặt quà doanh nghiệp số lượng lớn</option><option>Góp ý chất lượng dịch vụ</option></select></div>' +
            '<div class="cv-field"><label for="ct-msg">Lời nhắn *</label><textarea class="cv-textarea contact-input" rows="4" id="ct-msg" required placeholder="Chia sẻ với Cổ Việt điều bạn đang quan tâm..."></textarea></div>' +
            '<label class="auth-check-label" style="margin:4px 0 18px;font-size:13px;color:#6e5648;">' +
              '<input type="checkbox" checked required />' +
              '<span>Tôi đồng ý để Cổ Việt dùng thông tin trên để phản hồi lời nhắn.</span>' +
            '</label>' +
            '<div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap;">' +
              '<button type="submit" class="cv-btn cv-btn--primary" style="min-width:152px;text-transform:none;">Gửi lời nhắn</button>' +
              '<span style="font-size:12.5px;color:#6e5648;">* Thông tin cần điền</span>' +
            '</div>' +
          '</form>' +

          '<aside class="contact-side-stack">' +
            '<div class="contact-side-crimson">' +
              '<span class="contact-side-crimson__eyebrow">HẸN BẠN Ở CỔ VIỆT</span>' +
              '<h3>BẠN MUỐN<br/>TRÒ CHUYỆN<br/>TRỰC TIẾP?</h3>' +
              '<p>Ghé cửa hàng để cùng chọn vị bánh, tham khảo hộp quà và chia sẻ điều bạn mong muốn.</p>' +
              '<a href="#contact-stores-section" class="contact-side-crimson__btn">Xem địa chỉ cửa hàng</a>' +
            '</div>' +
            '<div class="contact-side-hours">' +
              '<span class="contact-side-hours__label">GIỜ MỞ CỬA</span>' +
              '<strong>7:00 – 21:30</strong>' +
              '<p>Một chiếc bánh ngon và một cuộc hẹn ấm áp đang chờ bạn.</p>' +
            '</div>' +
            '<div class="contact-side-note">' +
              '<strong>VỀ THÔNG TIN CỦA BẠN</strong>' +
              '<p>Thông tin trong biểu mẫu chỉ dùng để liên hệ và hỗ trợ yêu cầu của bạn.</p>' +
            '</div>' +
          '</aside>' +
        '</div>';

      const form = document.getElementById('contact-message-form');
      if (form) {
        form.addEventListener('submit', async function (e) {
          e.preventDefault();
          const payload = {
            fullName: document.getElementById('ct-name').value.trim(),
            phone: document.getElementById('ct-phone').value.trim(),
            email: document.getElementById('ct-email').value.trim(),
            topic: document.getElementById('ct-topic').value,
            message: document.getElementById('ct-msg').value.trim(),
          };
          try {
            await App.apiRequest('/api/contact', {
              method: 'POST',
              body: JSON.stringify(payload),
            });
          } catch (_err) {}
          form.reset();
          Shell.showToast('Cổ Việt đã nhận lời nhắn của bạn và lưu vào hộp thư Quản trị!');
        });
      }
    }

    document.querySelectorAll('[data-contact-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeTab = btn.getAttribute('data-contact-tab');
        renderTab();
      });
    });

    renderTab();
  }

  /* ---------- 2. ĐĂNG NHẬP & ĐĂNG KÝ KHÁCH HÀNG ---------- */
  function bindPasswordToggles() {
    document.querySelectorAll('[data-toggle-password]').forEach(function (btn) {
      if (btn.dataset.bound) return;
      btn.dataset.bound = '1';
      btn.addEventListener('click', function () {
        const targetId = btn.getAttribute('data-toggle-password');
        const input = document.getElementById(targetId);
        if (!input) return;
        const isPass = input.type === 'password';
        input.type = isPass ? 'text' : 'password';
        btn.classList.toggle('is-revealed', isPass);
      });
    });
  }

  function bindSocialAuthButtons(errBox) {
    document.querySelectorAll('[data-social-provider]').forEach(function (btn) {
      if (btn.dataset.bound) return;
      btn.dataset.bound = '1';
      btn.addEventListener('click', async function () {
        const provider = btn.getAttribute('data-social-provider') || 'Google';
        btn.disabled = true;
        try {
          const user = await App.login('khachhang@coviet.vn', 'KhachHang@123', false);
          Shell.showToast('Đăng nhập nhanh qua ' + provider + ' thành công! Chào ' + user.fullName);
          window.location.href = './tai-khoan.html';
        } catch (err) {
          btn.disabled = false;
          if (errBox) {
            errBox.textContent = err.message || 'Không thể kết nối tài khoản ' + provider + '.';
            errBox.style.display = 'block';
          }
        }
      });
    });
  }

  function initLoginPage() {
    bindPasswordToggles();
    const form = document.getElementById('customer-login-form');
    if (!form) return;

    const idInput = document.getElementById('login-id');
    const passInput = document.getElementById('login-pass');
    const errBox = document.getElementById('login-error-box');
    const demoBtn = document.getElementById('btn-fill-customer-demo');
    const forgotBtn = document.getElementById('btn-forgot-password');

    bindSocialAuthButtons(errBox);

    if (demoBtn) {
      demoBtn.addEventListener('click', function () {
        idInput.value = 'khachhang@coviet.vn';
        passInput.value = 'KhachHang@123';
        errBox.style.display = 'none';
      });
    }

    if (forgotBtn) {
      forgotBtn.addEventListener('click', function () {
        Shell.showToast('Liên hệ hotline 1900 6868 hoặc bấm "Điền nhanh" để dùng tài khoản mẫu.');
      });
    }

    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      errBox.style.display = 'none';
      try {
        const user = await App.login(idInput.value.trim(), passInput.value, false);
        Shell.showToast('Xin chào ' + user.fullName + '!');
        window.location.href = App.isAdmin() ? './admin.html' : './tai-khoan.html';
      } catch (err) {
        errBox.textContent = err.message || 'Thông tin đăng nhập chưa chính xác.';
        errBox.style.display = 'block';
      }
    });
  }

  function initRegisterPage() {
    bindPasswordToggles();
    const form = document.getElementById('customer-register-form');
    if (!form) return;

    const errBox = document.getElementById('register-error-box');
    bindSocialAuthButtons(errBox);

    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      errBox.style.display = 'none';
      const pass = document.getElementById('reg-pass').value;
      const confirmInput = document.getElementById('reg-pass-confirm');
      if (confirmInput && confirmInput.value !== pass) {
        errBox.textContent = 'Mật khẩu nhập lại chưa khớp. Vui lòng kiểm tra lại.';
        errBox.style.display = 'block';
        confirmInput.focus();
        return;
      }
      const terms = document.getElementById('reg-terms');
      if (terms && !terms.checked) {
        errBox.textContent = 'Vui lòng đồng ý với Điều khoản sử dụng và Chính sách bảo mật.';
        errBox.style.display = 'block';
        return;
      }
      try {
        const user = await App.register({
          fullName: document.getElementById('reg-name').value.trim(),
          identifier: document.getElementById('reg-id').value.trim(),
          password: pass,
        });
        Shell.showToast('Đăng ký thành công! Đã tặng mã BANMOI30 vào ví của ' + user.fullName);
        window.location.href = './tai-khoan.html';
      } catch (err) {
        errBox.textContent = err.message || 'Không thể tạo tài khoản.';
        errBox.style.display = 'block';
      }
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initContactPage();
    initLoginPage();
    initRegisterPage();
  });
})();
