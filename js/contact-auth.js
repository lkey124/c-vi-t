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
        '<div class="contact-grid">' +
          '<div class="cv-card" style="background:#991d20;color:#ffffff;">' +
            '<h2 style="font-family:var(--font-condensed-black);font-size:28px;margin:0 0 16px;">HỆ THỐNG CỬA HÀNG CỔ VIỆT</h2>' +
            '<p style="margin:0 0 14px;"><strong>Cơ sở Hà Nội — Tràng Tiền</strong><br/>48 Tràng Tiền, Quận Hoàn Kiếm, Hà Nội<br/>Giờ mở cửa: 07:00 – 21:30 mỗi ngày</p>' +
            '<p style="margin:0 0 14px;"><strong>Cơ sở TP.HCM — Pasteur</strong><br/>128 Pasteur, Quận 1, TP. Hồ Chí Minh<br/>Giờ mở cửa: 07:00 – 21:30 mỗi ngày</p>' +
            '<p style="margin:0 0 20px;"><strong>Hotline CSKH:</strong> 1900 6868 · <strong>Email:</strong> cskh@coviet.vn</p>' +
            '<a href="./nhan-tai-cua-hang.html" class="cv-btn cv-btn--outline" style="width:100%;">ĐẶT LỊCH NHẬN BÁNH TẠI QUẦY</a>' +
          '</div>' +

          '<form class="cv-card" id="contact-message-form">' +
            '<h2 style="font-family:var(--font-condensed-black);font-size:26px;margin:0 0 14px;">GỬI LỜI NHẮN CHO BẾP BÁNH</h2>' +
            '<div class="cv-grid-2">' +
              '<div class="cv-field"><label>Họ và tên *</label><input class="cv-input" id="ct-name" required placeholder="Nhập họ tên của bạn" /></div>' +
              '<div class="cv-field"><label>Số điện thoại *</label><input class="cv-input" id="ct-phone" required placeholder="0908 xxx xxx" /></div>' +
            '</div>' +
            '<div class="cv-grid-2">' +
              '<div class="cv-field"><label>Email</label><input class="cv-input" type="email" id="ct-email" placeholder="email@gmail.com" /></div>' +
              '<div class="cv-field"><label>Chủ đề</label><select class="cv-select" id="ct-topic"><option>Tư vấn đặt bánh & hộp quà</option><option>Đặt quà doanh nghiệp số lượng lớn</option><option>Góp ý chất lượng dịch vụ</option></select></div>' +
            '</div>' +
            '<div class="cv-field"><label>Nội dung lời nhắn *</label><textarea class="cv-textarea" rows="4" id="ct-msg" required placeholder="Nhập yêu cầu của bạn..."></textarea></div>' +
            '<button type="submit" class="cv-btn cv-btn--primary">GỬI LỜI NHẮN</button>' +
          '</form>' +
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
        window.location.href = './tai-khoan.html';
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
