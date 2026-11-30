import React from 'react';
import { Link } from 'react-router-dom';
import { ASSETS } from '../data/assets';
import { BrandLogo } from './BrandLogo';
import './Footer.css';

interface FooterProps {
  marqueeVariant?: 'home' | 'products' | 'detail' | 'coviet';
  subfooterNote?: 'baked-4h' | 'french-motto' | 'coviet-4h';
  hideCrumbTag?: boolean;
}

export const Footer: React.FC<FooterProps> = ({
  marqueeVariant = 'coviet',
  subfooterNote = 'coviet-4h',
}) => {
  return (
    <>
      {/* Dải chữ đỏ thương hiệu (#991d20) chuẩn v3 */}
      {marqueeVariant === 'detail' ? (
        <div className="brand-strip brand-strip--bordered" data-node-id="1245:2602">
          <div className="brand-strip__home-track">
            <span className="brand-strip__word">NƯỚNG MẺ NHỎ</span>
            <span className="brand-strip__word">CỔ VIỆT</span>
            <span className="brand-strip__word">THỦ CÔNG TỪ TRÁI TIM</span>
            <span className="brand-strip__word">BÁNH TƯƠI MỖI NGÀY</span>
            <span className="brand-strip__word">CỔ VIỆT</span>
          </div>
        </div>
      ) : (
        <div className="brand-strip brand-strip--bordered" data-node-id="1245:2602">
          <div className="brand-strip__home-track">
            <span className="brand-strip__word">CỔ VIỆT</span>
            <span className="brand-strip__word">TRỌN VỊ TRĂNG RẰM</span>
            <span className="brand-strip__word">GÌN GIỮ TINH HOA VIỆT</span>
            <span className="brand-strip__word">TRAO GỬI ĐOÀN VIÊN</span>
            <span className="brand-strip__word">CỔ VIỆT</span>
          </div>
        </div>
      )}

      {/* Chân trang chính trên nền Espresso đậm (#161210), căn thẳng lưới 1200px */}
      <footer id="lien-he-footer" className="site-footer" data-node-id="1245:2614">
        <div className="site-footer__container">
          <div className="site-footer__grid">
            {/* Cột 1-2: Logo mới Cổ Việt & Sứ mệnh */}
            <div className="site-footer__brand-col">
              <Link to="/" className="site-footer__brand-heading" aria-label="Cổ Việt — Trang chủ">
                <BrandLogo variant="footer" />
              </Link>

              <div className="site-footer__mission">
                <p>Tiệm bánh su kem &amp; bánh nướng thủ công lưu giữ kỹ thuật</p>
                <p>chế biến truyền thống, sử dụng bột mì hữu cơ, hạt dinh dưỡng</p>
                <p>tuyển chọn và nguồn bơ sữa Normandy thượng hạng.</p>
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
                  <Link to="/san-pham?cat=banh-quy">Bánh Quy Hạt Thủ Công</Link>
                </li>
                <li>
                  <Link to="/san-pham?cat=banh-ngot">Bánh Ngọt &amp; Éclair</Link>
                </li>
                <li>
                  <Link to="/san-pham?cat=socola">Bánh Phủ Socola</Link>
                </li>
                <li>
                  <Link to="/san-pham?cat=banh-dung-lanh">Bánh Dùng Lạnh</Link>
                </li>
                <li>
                  <Link to="/san-pham?cat=hop-qua">Hộp Quà Đoàn Viên</Link>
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
                <Link to="/nhan-tai-cua-hang" className="site-footer__pickup-link">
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
                  <Link to="/lien-he/huong-dan-dat-hang">Hướng Dẫn Đặt Hàng</Link>
                </li>
                <li>
                  <Link to="/lien-he/chinh-sach-doi-tra">Chính Sách Đổi Trả</Link>
                </li>
                <li>
                  <Link to="/lien-he/cau-hoi-thuong-gap">Câu Hỏi Thường Gặp</Link>
                </li>
                <li>
                  <Link to="/tai-khoan">Tài Khoản &amp; Ví Voucher</Link>
                </li>
                <li>
                  <Link to="/lien-he">Liên Hệ Bếp Bánh</Link>
                </li>
              </ul>
            </div>
          </div>

          {/* Dòng bản quyền dưới cùng */}
          <div className="site-footer__subfooter">
            <p className="site-footer__copyright">
              {subfooterNote === 'french-motto'
                ? '© 2026 CỔ VIỆT Pâtisserie. Bảo lưu mọi quyền.'
                : '© 2026 CỔ VIỆT — Vẹn Vị Đoàn Viên. Bảo lưu mọi quyền.'}
            </p>

            <div className="site-footer__legal">
              <Link to="/lien-he/chinh-sach-doi-tra">Chính Sách Bảo Mật</Link>
              <span>•</span>
              <Link to="/lien-he/huong-dan-dat-hang">Điều Khoản Dịch Vụ</Link>
              <span>•</span>
              <Link to="/admin/dang-nhap">Quản Trị Nội Bộ</Link>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
};
