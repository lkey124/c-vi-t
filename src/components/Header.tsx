import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ASSETS } from '../data/assets';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { BrandLogo } from './BrandLogo';
import './Header.css';

interface HeaderProps {
  overrideCartCount?: number;
}

const CONTACT_SUBLINKS = [
  { label: 'THÔNG TIN LIÊN HỆ', to: '/lien-he' },
  { label: 'HƯỚNG DẪN ĐẶT HÀNG', to: '/lien-he/huong-dan-dat-hang' },
  { label: 'CHÍNH SÁCH ĐỔI TRẢ', to: '/lien-he/chinh-sach-doi-tra' },
  { label: 'CÂU HỎI THƯỜNG GẶP', to: '/lien-he/cau-hoi-thuong-gap' },
];

export const Header: React.FC<HeaderProps> = ({ overrideCartCount }) => {
  const location = useLocation();
  const { totalCount, openCart, openSearch } = useCart();
  const { isAuthenticated, isAdminRole, user } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileContactExpanded, setMobileContactExpanded] = useState(false);
  const [contactHoverOpen, setContactHoverOpen] = useState(false);
  const hoverCloseTimer = useRef<number | null>(null);

  const path = location.pathname;
  const isHome = path === '/';
  const isAbout = path.startsWith('/gioi-thieu');
  const isProducts =
    path.startsWith('/san-pham') ||
    path.startsWith('/chi-tiet-san-pham') ||
    path.startsWith('/thanh-toan') ||
    path.startsWith('/nhan-tai-cua-hang') ||
    path.startsWith('/xac-nhan-don-hang') ||
    path.startsWith('/dat-hang-thanh-cong');
  const isContact = path.startsWith('/lien-he');
  const isAccount = path.startsWith('/tai-khoan') || path.startsWith('/dang-nhap') || path.startsWith('/dang-ky');

  const displayCartCount = overrideCartCount !== undefined ? overrideCartCount : totalCount;
  const accountDestination = isAuthenticated ? '/tai-khoan' : '/dang-nhap';

  useEffect(() => {
    setMobileMenuOpen(false);
    setContactHoverOpen(false);
  }, [location.pathname]);

  const handleContactEnter = () => {
    if (hoverCloseTimer.current) {
      window.clearTimeout(hoverCloseTimer.current);
      hoverCloseTimer.current = null;
    }
    setContactHoverOpen(true);
  };

  const handleContactLeave = () => {
    hoverCloseTimer.current = window.setTimeout(() => {
      setContactHoverOpen(false);
    }, 140);
  };

  return (
    <header
      className={`site-header ${contactHoverOpen ? 'is-contact-open' : ''}`}
      data-node-id="1245:2715"
      onMouseLeave={handleContactLeave}
    >
      <div className="site-header__container">
        {/* Logo mới — Cổ Việt thuần vector (134.25 × 48) căn thẳng lề trái 120px */}
        <Link to="/" className="site-header__brand" aria-label="Cổ Việt — Trang Chủ">
          <BrandLogo variant="header" />
        </Link>

        {/* Thanh điều hướng Desktop (Navigation Pills — 1245:2739) */}
        <nav className="site-header__nav" aria-label="Điều hướng chính">
          <Link
            to="/"
            className={`site-header__nav-pill ${isHome ? 'site-header__nav-pill--active' : ''}`}
          >
            TRANG CHỦ
          </Link>

          <Link
            to="/gioi-thieu"
            className={`site-header__nav-pill ${isAbout ? 'site-header__nav-pill--active' : ''}`}
          >
            GIỚI THIỆU
          </Link>

          <Link
            to="/san-pham"
            className={`site-header__nav-pill ${isProducts ? 'site-header__nav-pill--active' : ''}`}
          >
            SẢN PHẨM
          </Link>

          <div
            className="site-header__contact-trigger"
            onMouseEnter={handleContactEnter}
          >
            <Link
              to="/lien-he"
              onFocus={handleContactEnter}
              className={`site-header__nav-pill ${isContact ? 'site-header__nav-pill--active' : ''}`}
            >
              LIÊN HỆ
            </Link>
            <span className="site-header__contact-underline" aria-hidden="true" />
          </div>
        </nav>

        {/* Cụm nút chức năng bên phải căn thẳng lề phải 120px (1245:2745) */}
        <div className="site-header__actions">
          {isAdminRole && (
            <Link to="/admin" className="site-header__admin-chip interactive-pill">
              Quản trị
            </Link>
          )}

          <button
            type="button"
            className="site-header__icon-btn interactive-pill"
            onClick={openSearch}
            aria-label="Tìm kiếm bánh"
          >
            <img src={ASSETS.iconHeaderSearch} alt="" className="svg-native site-header__search-icon" />
          </button>

          <button
            type="button"
            className="site-header__cart-btn interactive-pill"
            onClick={openCart}
            aria-label={`Giỏ hàng gồm ${displayCartCount} sản phẩm`}
          >
            <img src={ASSETS.iconHeaderCart} alt="" className="svg-native site-header__cart-icon" />
            <span className="site-header__cart-label">GIỎ HÀNG</span>
            <span className="site-header__cart-badge-wrap">
              <span className="site-header__cart-badge">{displayCartCount}</span>
            </span>
          </button>

          <Link
            to={accountDestination}
            className={`site-header__icon-btn site-header__user-btn interactive-pill ${isAccount ? 'is-active' : ''}`}
            aria-label={isAuthenticated ? `Tài khoản ${user?.fullName}` : 'Đăng nhập tài khoản Cổ Việt'}
            title={isAuthenticated ? `Xin chào ${user?.fullName} — Nhấn để vào Tài khoản` : 'Đăng nhập / Đăng ký'}
          >
            <img src={ASSETS.iconHeaderUser} alt="" className="svg-native site-header__user-icon" />
            {isAuthenticated && <span className="site-header__user-online" aria-hidden="true" />}
          </Link>

          {/* Nút bật/tắt Menu trên điện thoại */}
          <button
            type="button"
            className="site-header__menu-toggle"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Đóng menu điều hướng' : 'Mở menu điều hướng'}
          >
            <span className={`site-header__hamburger ${mobileMenuOpen ? 'is-open' : ''}`}>
              <span />
              <span />
              <span />
            </span>
          </button>
        </div>
      </div>

      {/* Thanh menu con 4 mục của Liên hệ khi rê chuột trên Desktop */}
      <div
        className={`site-header__subnav ${contactHoverOpen ? 'is-open' : ''}`}
        onMouseEnter={handleContactEnter}
        onMouseLeave={handleContactLeave}
      >
        <div className="site-header__subnav-inner">
          {CONTACT_SUBLINKS.map((item) => {
            const activeSub = path === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setContactHoverOpen(false)}
                className={`site-header__subnav-link ${activeSub ? 'is-active' : ''}`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>
      </div>

      {/* Ngăn kéo điều hướng dành cho Điện thoại */}
      {mobileMenuOpen && (
        <div className="mobile-nav-panel">
          <nav className="mobile-nav-panel__links" aria-label="Menu di động">
            <Link
              to="/"
              className={`mobile-nav-panel__link ${isHome ? 'is-active' : ''}`}
            >
              <span>TRANG CHỦ</span>
              <span>→</span>
            </Link>

            <Link
              to="/gioi-thieu"
              className={`mobile-nav-panel__link ${isAbout ? 'is-active' : ''}`}
            >
              <span>GIỚI THIỆU</span>
              <span>→</span>
            </Link>

            <Link
              to="/san-pham"
              className={`mobile-nav-panel__link ${isProducts ? 'is-active' : ''}`}
            >
              <span>SẢN PHẨM</span>
              <span>→</span>
            </Link>

            <div className="mobile-nav-panel__group">
              <div className="mobile-nav-panel__group-row">
                <Link
                  to="/lien-he"
                  className={`mobile-nav-panel__link mobile-nav-panel__link--grow ${isContact ? 'is-active' : ''}`}
                >
                  <span>LIÊN HỆ</span>
                </Link>
                <button
                  type="button"
                  className="mobile-nav-panel__expand"
                  onClick={() => setMobileContactExpanded((v) => !v)}
                  aria-label="Mở các trang con Liên hệ"
                >
                  {mobileContactExpanded ? '−' : '+'}
                </button>
              </div>

              {mobileContactExpanded && (
                <div className="mobile-nav-panel__sublinks">
                  {CONTACT_SUBLINKS.map((sub) => (
                    <Link
                      key={sub.to}
                      to={sub.to}
                      className={`mobile-nav-panel__sublink ${path === sub.to ? 'is-active' : ''}`}
                    >
                      {sub.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <Link
              to="/nhan-tai-cua-hang"
              className="mobile-nav-panel__link"
            >
              <span>ĐẶT NHẬN TẠI CỬA HÀNG</span>
              <span>→</span>
            </Link>

            <div className="mobile-nav-panel__auth">
              {isAuthenticated ? (
                <>
                  <Link to="/tai-khoan" className="mobile-nav-panel__auth-btn mobile-nav-panel__auth-btn--solid">
                    TÀI KHOẢN CỦA TÔI ({user?.fullName})
                  </Link>
                  <Link to="/tai-khoan/don-hang" className="mobile-nav-panel__auth-btn mobile-nav-panel__auth-btn--outline">
                    ĐƠN HÀNG &amp; VOUCHER
                  </Link>
                </>
              ) : (
                <>
                  <Link to="/dang-nhap" className="mobile-nav-panel__auth-btn mobile-nav-panel__auth-btn--solid">
                    ĐĂNG NHẬP TÀI KHOẢN
                  </Link>
                  <Link to="/dang-ky" className="mobile-nav-panel__auth-btn mobile-nav-panel__auth-btn--outline">
                    TẠO TÀI KHOẢN MỚI
                  </Link>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
};
