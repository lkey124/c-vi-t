import React from 'react';
import { Link } from 'react-router-dom';
import { ASSETS } from '../data/assets';
import './HeroCoViet.css';

interface HeroCoVietProps {
  /** Dùng đúng file ảnh minh họa tương ứng của từng frame Figma (Trang Chủ / Sản Phẩm) */
  variant?: 'home' | 'products';
}

export const HeroCoViet: React.FC<HeroCoVietProps> = ({ variant = 'home' }) => {
  const heroImg = variant === 'products' ? ASSETS.heroMooncakeProducts : ASSETS.heroMooncakeHome;

  return (
    <section className="hero-coviet" data-node-id="1032:1385" aria-label="Vẹn vị đoàn viên">
      <div className="hero-coviet__canvas">
        <p className="hero-coviet__eyebrow" data-node-id="1032:1386">
          TRUNG THU CỔ VIỆT 2026
        </p>

        <h1 className="hero-coviet__headline" data-node-id="1032:1387">
          <span>VẸN VỊ</span>
          <span>ĐOÀN VIÊN</span>
        </h1>

        <p className="hero-coviet__subheadline" data-node-id="1032:1388">
          Tinh hoa trong từng chiếc bánh.
        </p>

        <div className="hero-coviet__body" data-node-id="1032:1389">
          <p>Có những yêu thương được gửi trao</p>
          <p>qua một chiếc bánh, một chén trà</p>
          <p>và một mùa trăng sum vầy.</p>
        </div>

        <Link
          to={variant === 'home' ? '/san-pham' : '#bo-suu-tap-banh'}
          onClick={(e) => {
            if (variant === 'products') {
              e.preventDefault();
              document.getElementById('bo-suu-tap-banh')?.scrollIntoView({ behavior: 'smooth' });
            }
          }}
          className="hero-coviet__cta interactive-pill"
          data-node-id="1032:1390"
        >
          <span>Khám phá bộ sưu tập</span>
        </Link>

        <p className="hero-coviet__caption" data-node-id="1032:1391">
          Gìn giữ vị quen. Kết nối tình thân.
        </p>

        <div className="hero-coviet__artwork" data-node-id="1032:1392">
          <img
            src={heroImg}
            alt="Bánh Trung thu Cổ Việt minh họa"
            className="hero-coviet__artwork-img"
          />
        </div>
      </div>
    </section>
  );
};
