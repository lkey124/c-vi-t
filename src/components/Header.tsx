import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ASSETS } from '../data/assets';
import { useCart } from '../context/CartContext';
import './Header.css';

interface HeaderProps {
  /** Trang Chi tiết sản phẩm (1001:1242) dùng chữ ECLERO thay cho biểu tượng hoa sen Cổ Việt */
  variant?: 'logo-emblem' | 'wordmark';
}

export const Header: React.FC<HeaderProps> = ({ variant = 'logo-emblem' }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { totalCount, openCart, openSearch } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isHome = location.pathname === '/';
  const isProducts =
    location.pathname.startsWith('/san-pham') || location.pathname.startsWith('/chi-tiet-san-pham');
  const isDetailVariant = variant === 'wordmark';

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const scrollToSection = (sectionId: string) => {
    setMobileMenuOpen(false);
    if (location.pathname !== '/') {
      navigate('/');
      window.setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 120);
    } else {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="site-header" data-node-id="1008:7253">
      <div className="site-header__container">
        {/* Logo thương hiệu */}
        {isDetailVariant ? (
          <Link to="/" className="site-header__wordmark" aria-label="ECLERO Trang Chủ">
            ECLERO
          </Link>
        ) : (
          <Link to="/" className="site-header__brand" aria-label="Cổ Việt — Trang Chủ">
            <div className="site-header__logo-wrap">
              <div className="site-header__logo-icon">
                <img src={ASSETS.brandLogo} alt="Cổ Việt Logo" className="svg-native" />
              </div>
            </div>
            <div className="site-header__brand-spacer" aria-hidden="true" />
          </Link>
        )}

        {/* Thanh điều hướng Desktop (Navigation Pills) */}
        <nav className="site-header__nav" aria-label="Điều hướng chính">
          <Link
            to="/"
            className={`site-header__nav-pill ${isHome ? 'site-header__nav-pill--active-crimson' : ''}`}
          >
            TRANG CHỦ
          </Link>
          <button
            type="button"
            onClick={() => scrollToSection('cau-chuyen')}
            className="site-header__nav-pill"
          >
            GIỚI THIỆU
          </button>
          <Link
            to="/san-pham"
            className={`site-header__nav-pill ${
              isProducts
                ? isDetailVariant
                  ? 'site-header__nav-pill--active-dark'
                  : 'site-header__nav-pill--active-crimson'
                : ''
            }`}
          >
            SẢN PHẨM
          </Link>
          <button
            type="button"
            onClick={() => scrollToSection('lien-he-footer')}
            className="site-header__nav-pill"
          >
            LIÊN HỆ
          </button>
        </nav>

        {/* Cụm nút chức năng bên phải */}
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
            aria-label={`Giỏ hàng gồm ${totalCount} sản phẩm`}
          >
            <img src={ASSETS.iconHeaderCart} alt="" className="svg-native" />
            <span className="site-header__cart-label">GIỎ</span>
            <span className="site-header__cart-badge-wrap">
              <span className="site-header__cart-badge">{totalCount}</span>
            </span>
          </button>

          <button
            type="button"
            className="site-header__icon-btn site-header__user-btn interactive-pill"
            onClick={() => scrollToSection('dang-ky-ban-tin')}
            aria-label="Tài khoản khách hàng"
          >
            <img src={ASSETS.iconHeaderUser} alt="" className="svg-native" />
          </button>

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

      {/* Ngăn kéo điều hướng dành cho Điện thoại */}
      {mobileMenuOpen && (
        <div className="mobile-nav-panel">
          <nav className="mobile-nav-panel__links" aria-label="Menu di động">
            <Link
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              className={`mobile-nav-panel__link ${isHome ? 'is-active' : ''}`}
            >
              <span>TRANG CHỦ</span>
              <span>→</span>
            </Link>
            <button
              type="button"
              onClick={() => scrollToSection('cau-chuyen')}
              className="mobile-nav-panel__link"
            >
              <span>GIỚI THIỆU</span>
              <span>→</span>
            </button>
            <Link
              to="/san-pham"
              onClick={() => setMobileMenuOpen(false)}
              className={`mobile-nav-panel__link ${isProducts ? 'is-active' : ''}`}
            >
              <span>SẢN PHẨM &amp; THỰC ĐƠN</span>
              <span>→</span>
            </Link>
            <button
              type="button"
              onClick={() => scrollToSection('dang-ky-ban-tin')}
              className="mobile-nav-panel__link"
            >
              <span>NHẬN ƯU ĐÃI 15%</span>
              <span>♥</span>
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('lien-he-footer')}
              className="mobile-nav-panel__link"
            >
              <span>HỆ THỐNG CỬA HÀNG</span>
              <span>→</span>
            </button>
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
