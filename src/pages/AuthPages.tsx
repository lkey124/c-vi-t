import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { ASSETS } from '../data/assets';
import { useCart } from '../context/CartContext';
import './AuthPages.css';

/* ==========================================================================
   1. ĐĂNG NHẬP (NODE 1203:1088)
   ========================================================================== */
export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useCart();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim() || !password.trim()) {
      showToast('Vui lòng nhập đầy đủ email/số điện thoại và mật khẩu.');
      return;
    }
    showToast('Đăng nhập thành công! Chào mừng bạn trở lại Cổ Việt.');
    navigate('/');
  };

  return (
    <div className="page-shell auth-page" data-node-id="1203:1088">
      <Header />

      <main className="auth-main" data-node-id="1203:2125">
        <div className="section-inner-1440">
          <nav className="auth-breadcrumb" aria-label="Đường dẫn" data-node-id="1203:3217">
            <Link to="/">Trang chủ</Link>
            <span>/</span>
            <span>Tài khoản</span>
            <span>/</span>
            <span>Đăng nhập</span>
          </nav>

          <div className="auth-grid">
            {/* Cột trái: Chào mừng trở lại (480 × 650) */}
            <aside className="auth-welcome-card auth-welcome-card--login" data-node-id="1203:3218">
              <div className="auth-welcome-card__top">
                <p className="auth-welcome-card__eyebrow">TÀI KHOẢN CỔ VIỆT</p>
                <h2 className="auth-welcome-card__title">
                  <span>VỊ QUEN,</span>
                  <span>CHÀO BẠN</span>
                  <span>TRỞ LẠI.</span>
                </h2>
                <p className="auth-welcome-card__desc">
                  Đăng nhập để lưu những món bánh yêu thích
                  <br />
                  và tiếp nối những khoảnh khắc ngọt ngào.
                </p>
              </div>

              <div className="auth-welcome-card__photo auth-welcome-card__photo--login">
                <img
                  src={ASSETS.authPastryBasket}
                  alt="Bánh thủ công — Hương vị quen thuộc"
                />
              </div>

              <p className="auth-welcome-card__motto">Gìn giữ vị quen. Kết nối tình thân.</p>
            </aside>

            {/* Cột phải: Biểu mẫu đăng nhập (440px) */}
            <form
              className="auth-form auth-form--login"
              onSubmit={handleSubmit}
              data-node-id="1203:3224"
            >
              <h1 className="auth-form__title">ĐĂNG NHẬP</h1>
              <p className="auth-form__sub">Chào bạn! Đăng nhập vào tài khoản Cổ Việt nhé.</p>

              <label className="auth-field">
                <span>Email hoặc số điện thoại</span>
                <div className="auth-input-box">
                  <input
                    type="text"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="Nhập email hoặc số điện thoại"
                  />
                </div>
              </label>

              <label className="auth-field">
                <span>Mật khẩu</span>
                <div className="auth-input-box">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Nhập mật khẩu của bạn"
                  />
                  <button
                    type="button"
                    className="auth-eye-btn"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                  >
                    <img src={ASSETS.iconEyeClosed} alt="" className="svg-native" />
                  </button>
                </div>
              </label>

              <div className="auth-options-row">
                <label className="auth-checkbox">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                  />
                  <span>Ghi nhớ đăng nhập</span>
                </label>

                <button
                  type="button"
                  className="auth-forgot-link"
                  onClick={() =>
                    showToast('Liên kết đặt lại mật khẩu đã sẵn sàng gửi qua email của bạn.')
                  }
                >
                  Quên mật khẩu?
                </button>
              </div>

              <button type="submit" className="auth-submit-btn interactive-pill">
                ĐĂNG NHẬP
              </button>

              <div className="auth-switch-row">
                <span>Bạn chưa có tài khoản?</span>
                <Link to="/dang-ky">Đăng ký ngay</Link>
              </div>

              <div className="auth-divider" />

              <p className="auth-security-note">
                Thông tin của bạn luôn được bảo mật.
                <br />
                Chỉ đăng nhập trên thiết bị mà bạn tin tưởng.
              </p>
            </form>
          </div>
        </div>
      </main>

      <Footer marqueeVariant="home" subfooterNote="baked-4h" />
    </div>
  );
};

/* ==========================================================================
   2. ĐĂNG KÝ (NODE 1203:3246)
   ========================================================================== */
export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useCart();
  const [fullName, setFullName] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [agreed, setAgreed] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !identifier.trim() || !password.trim()) {
      showToast('Vui lòng điền đầy đủ họ tên, email/số điện thoại và mật khẩu.');
      return;
    }
    if (password.length < 8) {
      showToast('Mật khẩu cần có ít nhất 8 ký tự.');
      return;
    }
    if (password !== confirmPassword) {
      showToast('Mật khẩu nhập lại chưa khớp.');
      return;
    }
    if (!agreed) {
      showToast('Vui lòng đồng ý với Điều khoản sử dụng và Chính sách bảo mật.');
      return;
    }
    showToast(`Chào mừng ${fullName.trim()}! Tài khoản Cổ Việt của bạn đã được tạo.`);
    navigate('/dang-nhap');
  };

  return (
    <div className="page-shell auth-page" data-node-id="1203:3246">
      <Header />

      <main className="auth-main" data-node-id="1203:4283">
        <div className="section-inner-1440">
          <nav className="auth-breadcrumb" aria-label="Đường dẫn" data-node-id="1203:4284">
            <Link to="/">Trang chủ</Link>
            <span>/</span>
            <span>Tài khoản</span>
            <span>/</span>
            <span>Đăng ký</span>
          </nav>

          <div className="auth-grid">
            {/* Cột trái: Chào mừng thành viên mới (480 × 838) */}
            <aside className="auth-welcome-card auth-welcome-card--register" data-node-id="1203:4285">
              <div className="auth-welcome-card__top">
                <p className="auth-welcome-card__eyebrow">TÀI KHOẢN CỔ VIỆT</p>
                <h2 className="auth-welcome-card__title">
                  <span>THÊM MỘT</span>
                  <span>NGƯỜI BẠN,</span>
                  <span>THÊM VỊ VUI.</span>
                </h2>
                <p className="auth-welcome-card__desc">
                  Tạo tài khoản để lưu những món bánh yêu thích
                  <br />
                  và dễ dàng theo dõi từng đơn hàng của bạn.
                </p>
              </div>

              <div className="auth-welcome-card__photo auth-welcome-card__photo--register">
                <img
                  src={ASSETS.authPastryBasket}
                  alt="Bánh thủ công — Hương vị quen thuộc"
                />
              </div>

              <p className="auth-welcome-card__motto">Gìn giữ vị quen. Kết nối tình thân.</p>
            </aside>

            {/* Cột phải: Biểu mẫu đăng ký (440px) */}
            <form className="auth-form" onSubmit={handleSubmit} data-node-id="1203:4291">
              <h1 className="auth-form__title">ĐĂNG KÝ</h1>
              <p className="auth-form__sub">
                Tạo tài khoản để lưu món yêu thích và theo dõi đơn hàng.
              </p>

              <label className="auth-field">
                <span>Họ và tên</span>
                <div className="auth-input-box">
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Nhập họ và tên của bạn"
                  />
                </div>
              </label>

              <label className="auth-field">
                <span>Email hoặc số điện thoại</span>
                <div className="auth-input-box">
                  <input
                    type="text"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="Nhập email hoặc số điện thoại"
                  />
                </div>
              </label>

              <label className="auth-field">
                <span>Mật khẩu</span>
                <div className="auth-input-box">
                  <input
                    type={showPass ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Tạo mật khẩu (ít nhất 8 ký tự)"
                  />
                  <button
                    type="button"
                    className="auth-eye-btn"
                    onClick={() => setShowPass((v) => !v)}
                    aria-label={showPass ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                  >
                    <img src={ASSETS.iconEyeClosed} alt="" className="svg-native" />
                  </button>
                </div>
              </label>

              <label className="auth-field">
                <span>Nhập lại mật khẩu</span>
                <div className="auth-input-box">
                  <input
                    type={showConfirmPass ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Nhập lại mật khẩu của bạn"
                  />
                  <button
                    type="button"
                    className="auth-eye-btn"
                    onClick={() => setShowConfirmPass((v) => !v)}
                    aria-label={showConfirmPass ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                  >
                    <img src={ASSETS.iconEyeClosed} alt="" className="svg-native" />
                  </button>
                </div>
              </label>

              <label className="auth-checkbox auth-checkbox--terms">
                <input
                  type="checkbox"
                  checked={agreed}
                  onChange={(e) => setAgreed(e.target.checked)}
                />
                <span>
                  Tôi đồng ý với <Link to="/lien-he/huong-dan-dat-hang">Điều khoản sử dụng</Link> và{' '}
                  <Link to="/lien-he/chinh-sach-doi-tra">Chính sách bảo mật</Link> của Cổ Việt.
                </span>
              </label>

              <button type="submit" className="auth-submit-btn interactive-pill">
                TẠO TÀI KHOẢN
              </button>

              <div className="auth-switch-row">
                <span>Bạn đã có tài khoản?</span>
                <Link to="/dang-nhap">Đăng nhập ngay</Link>
              </div>

              <div className="auth-divider" />

              <p className="auth-security-note">
                Thông tin của bạn được bảo mật và chỉ dùng để chăm sóc trải nghiệm mua sắm của bạn.
              </p>
            </form>
          </div>
        </div>
      </main>

      <Footer marqueeVariant="home" subfooterNote="baked-4h" />
    </div>
  );
};
