import React from 'react';
import { Link } from 'react-router-dom';
import { ASSETS } from '../data/assets';
import './Footer.css';

interface FooterProps {
  marqueeVariant?: 'home' | 'products' | 'detail';
  subfooterNote?: 'baked-4h' | 'french-motto';
}

export const Footer: React.FC<FooterProps> = ({
  marqueeVariant = 'home',
  subfooterNote = 'baked-4h',
}) => {
  return (
    <>
      {/* Dải băng thông điệp thương hiệu màu đỏ Crimson */}
      {marqueeVariant === 'detail' ? (
        <div className="brand-strip brand-strip--detail" data-node-id="1001:1250">
          <div className="brand-strip__detail-inner">
            <span>ECLERO</span>
            <img src={ASSETS.iconMarqueeHeart} alt="" className="svg-native" />
            <span>BÁNH TƯƠI MỖI NGÀY</span>
            <img src={ASSETS.iconMarqueeHeart} alt="" className="svg-native" />
            <span>NƯỚNG MẺ NHỎ</span>
            <img src={ASSETS.iconMarqueeHeart} alt="" className="svg-native" />
            <span>THỦ CÔNG TỪ TRÁI TIM</span>
          </div>
        </div>
      ) : marqueeVariant === 'products' ? (
        <div className="brand-strip brand-strip--bordered" data-node-id="950:4473">
          <div className="brand-strip__products-track">
            <span>NƯỚNG MẺ NHỎ</span>
            <span>ECLERO</span>
            <span>THỦ CÔNG TỪ TRÁI TIM</span>
            <span>NƯỚNG MẺ NHỎ</span>
            <span>ECLERO</span>
            <span>THỦ CÔNG TỪ TRÁI TIM</span>
            <span>ECLERO</span>
            <span>NƯỚNG MẺ NHỎ</span>
          </div>
        </div>
      ) : (
        <div className="brand-strip brand-strip--bordered" data-node-id="1008:7159">
          <div className="brand-strip__home-track">
            <span className="brand-strip__word">ECLERO</span>
            <span className="brand-strip__heart">♥</span>
            <span className="brand-strip__word">BÁNH TƯƠI MỖI NGÀY</span>
            <span className="brand-strip__heart">♥</span>
            <span className="brand-strip__word">NƯỚNG MẺ NHỎ</span>
            <span className="brand-strip__heart">♥</span>
            <span className="brand-strip__word">THỦ CÔNG TỪ TRÁI TIM</span>
            <span className="brand-strip__heart">♥</span>
            <span className="brand-strip__word">ECLERO</span>
          </div>
        </div>
      )}

      {/* Chân trang chính trên nền Espresso đậm */}
      <footer id="lien-he-footer" className="site-footer" data-node-id="1008:7179">
        <div className="site-footer__container">
          <div className="site-footer__grid">
            {/* Cột 1-2: Thương hiệu & Sứ mệnh */}
            <div className="site-footer__brand-col">
              <Link to="/" className="site-footer__brand-heading">
                <span className="site-footer__brand-name">ECLERO</span>
                <span className="site-footer__brand-slash">/</span>
                <span className="site-footer__brand-sub">CRUMB &amp; CRÈME</span>
              </Link>

              <div className="site-footer__mission">
                <p>Tiệm bánh su kem &amp; éclair thủ công lưu giữ kỹ thuật nướng</p>
                <p>lamination truyền thống của Pháp, sử dụng bột mì hữu cơ và nguồn</p>
                <p>bơ sữa Normandy thượng hạng.</p>
              </div>

              <div className="site-footer__status-pill">
                <span className="site-footer__status-dot" />
                <span className="site-footer__status-text">
                  CỬA HÀNG ĐANG MỞ CỬA • 7:00 – 21:30
                </span>
              </div>
            </div>

            {/* Cột 3: Thực đơn bánh */}
            <div className="site-footer__col">
              <h4 className="site-footer__col-title">THỰC ĐƠN BÁNH</h4>
              <ul className="site-footer__list">
                <li>
                  <Link to="/san-pham?cat=eclair">Éclair Cổ Điển</Link>
                </li>
                <li>
                  <Link to="/san-pham?cat=choux">Choux Vỏ Giòn</Link>
                </li>
                <li>
                  <Link to="/san-pham?cat=viennoiserie">Bánh Sừng Bò Ngàn Lớp</Link>
                </li>
                <li>
                  <Link to="/san-pham?cat=viennoiserie">Bánh Ngọt Sáng Nóng Hổi</Link>
                </li>
                <li>
                  <Link to="/san-pham?cat=giftbox">Hộp Quà Sang Trọng</Link>
                </li>
              </ul>
            </div>

            {/* Cột 4: Hệ thống cửa hàng */}
            <div className="site-footer__col">
              <h4 className="site-footer__col-title">HỆ THỐNG CỬA HÀNG</h4>
              <div className="site-footer__boutiques">
                <div className="site-footer__boutique-item">
                  <strong>Hà Nội Tràng Tiền</strong>
                  <span>48 Tràng Tiền, Hoàn Kiếm, Hà Nội</span>
                </div>
                <div className="site-footer__boutique-item">
                  <strong>TP. Hồ Chí Minh Pasteur</strong>
                  <span>128 Pasteur, Quận 1, TP.HCM</span>
                </div>
                <Link to="/san-pham" className="site-footer__pickup-link">
                  <span>Đặt Nhận Tại Quầy</span>
                  <img src={ASSETS.iconFooterArrow} alt="" className="svg-native" />
                </Link>
              </div>
            </div>

            {/* Cột 5: Chăm sóc khách hàng */}
            <div className="site-footer__col">
              <h4 className="site-footer__col-title site-footer__col-title--multiline">
                <span>CHĂM SÓC KHÁCH</span>
                <span>HÀNG</span>
              </h4>
              <ul className="site-footer__list">
                <li>
                  <a href="#chinh-sach-giao-hang">Chính Sách Giao Hàng</a>
                </li>
                <li>
                  <a href="#huong-dan-bao-quan">Hướng Dẫn Bảo Quản</a>
                </li>
                <li>
                  <a href="#dat-tiec-su-kien">Đặt Tiệc Sự Kiện</a>
                </li>
                <li>
                  <a href="#thiep-chuc">Thiệp Chúc Tùy Chỉnh</a>
                </li>
                <li>
                  <a href="#dang-ky-ban-tin">Liên Hệ Bếp Bánh</a>
                </li>
              </ul>
            </div>
          </div>

          {/* Dòng bản quyền dưới cùng */}
          <div className="site-footer__subfooter">
            <p className="site-footer__copyright">
              {subfooterNote === 'french-motto'
                ? '© 2025 ECLERO Pâtisserie Française. Bảo lưu mọi quyền.'
                : '© 2024 ECLERO Pâtisserie. Bảo lưu mọi quyền.'}
            </p>

            <div className="site-footer__legal">
              <a href="#bao-mat">Chính Sách Bảo Mật</a>
              <span>•</span>
              <a href="#dieu-khoan">Điều Khoản Dịch Vụ</a>
              <span>•</span>
              {subfooterNote === 'french-motto' ? (
                <span className="site-footer__motto-script">
                  L&apos;artisanat français au cœur du Vietnam ♥
                </span>
              ) : (
                <span>NƯỚNG BÁNH TƯƠI MỖI 4 GIỜ</span>
              )}
            </div>
          </div>
        </div>
      </footer>
    </>
  );
};
