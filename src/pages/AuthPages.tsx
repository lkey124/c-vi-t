import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { ASSETS } from '../data/assets';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import './AuthPages.css';

/* ==========================================================================
   1. ĐĂNG NHẬP (NODE 1245:3801) — KẾT NỐI DATABASE & JWT AUTH THỰC TẾ
   ========================================================================== */
export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { showToast } = useCart();
  const { login } = useAuth();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const redirectTo = (location.state as { from?: string } | null)?.from;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!identifier.trim() || !password.trim()) {
      setErrorMsg('Vui lòng nhập đầy đủ email/số điện thoại và mật khẩu.');
      return;
    }

    setSubmitting(true);
    try {
      const loggedUser = await login(identifier.trim(), password);
      showToast(`Chào mừng ${loggedUser.fullName} trở lại Cổ Việt!`);
      if (redirectTo) {
        navigate(redirectTo);
      } else if (['admin', 'editor', 'manager', 'staff'].includes(loggedUser.role)) {
        navigate('/admin');
      } else {
        navigate('/tai-khoan');
      }
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Thông tin đăng nhập chưa chính xác.';
      setErrorMsg(message);
      showToast(message);
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemoCustomer = () => {
    setIdentifier('khachhang@coviet.vn');
    setPassword('KhachHang@123');
    setErrorMsg('');
  };

  const fillDemoAdmin = () => {
    setIdentifier('admin@coviet.vn');
    setPassword('CoViet@2026');
    setErrorMsg('');
  };

  return (
    <div className="page-shell auth-page" data-node-id="1245:3801">
      <Header />

      <main className="auth-main">
        <div className="section-inner-1440">
          <nav className="auth-breadcrumb" aria-label="Đường dẫn">
            <Link to="/">Trang chủ</Link>
            <span>/</span>
            <Link to="/tai-khoan">Tài khoản</Link>
            <span>/</span>
            <span>Đăng nhập</span>
          </nav>

          <div className="auth-grid">
            {/* Cột trái: Chào mừng trở lại (560px) */}
            <aside className="auth-welcome-card auth-welcome-card--login">
              <div className="auth-welcome-card__top">
                <p className="auth-welcome-card__eyebrow">TÀI KHOẢN CỔ VIỆT</p>
                <h2 className="auth-welcome-card__title">
                  <span>VỊ QUEN,</span>
                  <span>CHÀO BẠN</span>
                  <span>TRỞ LẠI.</span>
                </h2>
                <p className="auth-welcome-card__desc">
                  Đăng nhập để lưu những món bánh yêu thích, quản lý sổ địa chỉ, ví voucher và theo
                  dõi hành trình đơn hàng của bạn.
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

            {/* Cột phải: Biểu mẫu đăng nhập (576px) */}
            <form className="auth-form auth-form--login" onSubmit={handleSubmit}>
              <h1 className="auth-form__title">ĐĂNG NHẬP</h1>
              <p className="auth-form__sub">Chào bạn! Đăng nhập vào tài khoản Cổ Việt nhé.</p>

              {errorMsg && <div className="auth-error-banner">{errorMsg}</div>}

              <label className="auth-field">
                <span>Email hoặc số điện thoại</span>
                <div className="auth-input-box">
                  <input
                    type="text"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="Nhập email hoặc số điện thoại"
                    autoComplete="username"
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
                    autoComplete="current-password"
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
                    showToast('Liên kết khôi phục mật khẩu đã được gửi tới email đăng ký của bạn.')
                  }
                >
                  Quên mật khẩu?
                </button>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="auth-submit-btn interactive-pill"
              >
                {submitting ? 'ĐANG ĐĂNG NHẬP...' : 'ĐĂNG NHẬP'}
              </button>

              <div className="auth-demo-box">
                <span className="auth-demo-box__label">Điền nhanh tài khoản mẫu để trải nghiệm:</span>
                <div className="auth-demo-box__btns">
                  <button type="button" onClick={fillDemoCustomer}>
                    Khách hàng VIP (Thu Hà)
                  </button>
                  <button type="button" onClick={fillDemoAdmin}>
                    Quản trị viên (Minh Anh)
                  </button>
                </div>
              </div>

              <div className="auth-switch-row">
                <span>Bạn chưa có tài khoản?</span>
                <Link to="/dang-ky">Đăng ký ngay</Link>
              </div>

              <div className="auth-divider" />

              <p className="auth-security-note">
                Thông tin của bạn luôn được mã hóa và bảo mật.
                <br />
                Hoặc truy cập <Link to="/admin/dang-nhap">Cổng đăng nhập Quản trị nội bộ →</Link>
              </p>
            </form>
          </div>
        </div>
      </main>

      <Footer marqueeVariant="coviet" subfooterNote="coviet-4h" />
    </div>
  );
};

/* ==========================================================================
   2. ĐĂNG KÝ (NODE 1245:3966) — LƯU TÀI KHOẢN MỚI VÀO SQLITE & TẶNG BANMOI30
   ========================================================================== */
export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useCart();
  const { register } = useAuth();

  const [fullName, setFullName] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [agreed, setAgreed] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!fullName.trim() || !identifier.trim() || !password.trim()) {
      setErrorMsg('Vui lòng điền đầy đủ họ tên, email/số điện thoại và mật khẩu.');
      return;
    }
    if (password.length < 6) {
      setErrorMsg('Mật khẩu cần có ít nhất 6 ký tự.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg('Mật khẩu nhập lại chưa khớp.');
      return;
    }
    if (!agreed) {
      setErrorMsg('Vui lòng đồng ý với Điều khoản sử dụng và Chính sách bảo mật.');
      return;
    }

    setSubmitting(true);
    try {
      const created = await register({
        fullName: fullName.trim(),
        identifier: identifier.trim(),
        password,
      });
      showToast(
        `Chào mừng ${created.fullName}! Đã tặng sẵn mã ưu đãi BANMOI30 vào Ví voucher của bạn.`
      );
      navigate('/tai-khoan');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Không thể tạo tài khoản.';
      setErrorMsg(msg);
      showToast(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-shell auth-page" data-node-id="1245:3966">
      <Header />

      <main className="auth-main">
        <div className="section-inner-1440">
          <nav className="auth-breadcrumb" aria-label="Đường dẫn">
            <Link to="/">Trang chủ</Link>
            <span>/</span>
            <Link to="/tai-khoan">Tài khoản</Link>
            <span>/</span>
            <span>Đăng ký</span>
          </nav>

          <div className="auth-grid">
            {/* Cột trái: Chào mừng thành viên mới (560px) */}
            <aside className="auth-welcome-card auth-welcome-card--register">
              <div className="auth-welcome-card__top">
                <p className="auth-welcome-card__eyebrow">TÀI KHOẢN CỔ VIỆT</p>
                <h2 className="auth-welcome-card__title">
                  <span>THÊM MỘT</span>
                  <span>NGƯỜI BẠN,</span>
                  <span>THÊM VỊ VUI.</span>
                </h2>
                <p className="auth-welcome-card__desc">
                  Tạo tài khoản để lưu những món bánh yêu thích, nhận ngay mã ưu đãi chào bạn mới
                  BANMOI30 và theo dõi đơn hàng thật dễ dàng.
                </p>
              </div>

              <div className="auth-welcome-card__photo auth-welcome-card__photo--register">
                <img
                  src={ASSETS.authPastryBasket}
                  alt="Bánh thủ công — Chào mừng bạn mới"
                />
              </div>

              <p className="auth-welcome-card__motto">Gìn giữ vị quen. Kết nối tình thân.</p>
            </aside>

            {/* Cột phải: Biểu mẫu đăng ký (576px) */}
            <form className="auth-form" onSubmit={handleSubmit}>
              <h1 className="auth-form__title">ĐĂNG KÝ</h1>
              <p className="auth-form__sub">
                Tạo tài khoản để bắt đầu hành trình ngọt ngào cùng Cổ Việt.
              </p>

              {errorMsg && <div className="auth-error-banner">{errorMsg}</div>}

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
                    placeholder="Tạo mật khẩu (tối thiểu 6 ký tự)"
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
                    placeholder="Xác nhận lại mật khẩu"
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

              <button
                type="submit"
                disabled={submitting}
                className="auth-submit-btn interactive-pill"
              >
                {submitting ? 'ĐANG TẠO TÀI KHOẢN...' : 'TẠO TÀI KHOẢN'}
              </button>

              <div className="auth-switch-row">
                <span>Bạn đã có tài khoản?</span>
                <Link to="/dang-nhap">Đăng nhập</Link>
              </div>

              <div className="auth-divider" />

              <p className="auth-security-note">
                Thông tin của bạn được sử dụng để hỗ trợ trải nghiệm mua bánh tốt hơn tại Cổ Việt.
              </p>
            </form>
          </div>
        </div>
      </main>

      <Footer marqueeVariant="coviet" subfooterNote="coviet-4h" />
    </div>
  );
};
