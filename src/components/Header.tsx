import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ASSETS } from '../data/assets';
import { useCart } from '../context/CartContext';
import './Header.css';

interface HeaderProps {
  /** Số hiển thị tùy chỉnh trên huy hiệu Giỏ hàng (ví dụ màn Hoàn tất hiển thị 0 khi vào trực tiếp) */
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
    path.startsWith('/dat-hang-thanh-cong');
  const isContact = path.startsWith('/lien-he');

  const displayCartCount = overrideCartCount !== undefined ? overrideCartCount : totalCount;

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
      data-node-id="1194:12313"
      onMouseLeave={handleContactLeave}
    >
      <div className="site-header__container">
        {/* Logo Cổ Việt chuẩn vector (134.25 × 48) */}
        <Link to="/" className="site-header__brand" aria-label="Cổ Việt — Trang Chủ">
          <div className="site-header__logo-wrap">
            <img
              src={ASSETS.logoCoVietHeader}
              alt="Cổ Việt"
              className="site-header__logo-svg svg-native"
            />
          </div>
          <div className="site-header__brand-spacer" aria-hidden="true" />
        </Link>

        {/* Thanh điều hướng Desktop (Navigation Pills — 1194:13324) */}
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

        {/* Cụm nút chức năng bên phải (1194:13333) */}
        <div className="site-header__actions">
          <button
            type="button"
            className="site-header__icon-btn interactive-pill"
            onClick={openSearch}
            aria-label="Tìm kiếm bánh"
          >
            <img src={ASSETS.iconHeaderSearch} alt="" className="svg-native" />
          </button>

          <button
            type="button"
            className="site-header__cart-btn interactive-pill"
            onClick={openCart}
            aria-label={`Giỏ hàng gồm ${displayCartCount} sản phẩm`}
          >
            <img src={ASSETS.iconHeaderCart} alt="" className="svg-native" />
            <span className="site-header__cart-label">GIỎ HÀNG</span>
            <span className="site-header__cart-badge-wrap">
              <span className="site-header__cart-badge">{displayCartCount}</span>
            </span>
          </button>

          <Link
            to="/dang-nhap"
            className="site-header__icon-btn site-header__user-btn interactive-pill"
            aria-label="Tài khoản Cổ Việt"
          >
            <img src={ASSETS.iconHeaderUser} alt="" className="svg-native" />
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

      {/* Thanh menu con 4 mục của Liên hệ khi rê chuột trên Desktop (1194:17740 / 1194:18777) */}
      <div
        className={`site-header__subnav ${contactHoverOpen ? 'is-open' : ''}`}
        data-node-id="1194:18777"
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
              <div className={`mobile-nav-panel__split ${isContact ? 'is-active' : ''}`}>
                <Link to="/lien-he" className="mobile-nav-panel__split-main">
                  LIÊN HỆ &amp; HỖ TRỢ
                </Link>
                <button
                  type="button"
                  className="mobile-nav-panel__split-toggle"
                  onClick={() => setMobileContactExpanded((v) => !v)}
                  aria-label="Mở các mục con Liên hệ"
                >
                  {mobileContactExpanded ? '−' : '+'}
                </button>
              </div>
              {(mobileContactExpanded || isContact) && (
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
              to="/thanh-toan"
              className={`mobile-nav-panel__link ${path === '/thanh-toan' ? 'is-active' : ''}`}
            >
              <span>THANH TOÁN ĐƠN HÀNG</span>
              <span>→</span>
            </Link>

            <div className="mobile-nav-panel__auth-row">
              <Link to="/dang-nhap" className="mobile-nav-panel__auth-btn">
                ĐĂNG NHẬP
              </Link>
              <Link
                to="/dang-ky"
                className="mobile-nav-panel__auth-btn mobile-nav-panel__auth-btn--primary"
              >
                ĐĂNG KÝ
              </Link>
            </div>
          </nav>

          <div className="mobile-nav-panel__footer">
            <span className="mobile-nav-panel__dot" />
            <span>CỬA HÀNG ĐANG MỞ CỬA • 7:00 – 21:30</span>
          </div>
        </div>
      )}
    </header>
  );
};
