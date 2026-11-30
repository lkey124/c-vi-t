import React from 'react';
import { Link } from 'react-router-dom';
import { ASSETS } from '../data/assets';
import './HeroCoViet.css';

export const HeroCoViet: React.FC = () => {
  return (
    <section className="hero-coviet" data-node-id="1245:2707" aria-label="Vẹn vị đoàn viên">
      <div className="section-inner-1440 hero-coviet__inner">
        <div className="hero-coviet__copy">
          <p className="hero-coviet__eyebrow" data-node-id="1245:2708">
            TRUNG THU CỔ VIỆT 2026
          </p>

          <h1 className="hero-coviet__headline" data-node-id="1245:2709">
            <span>VẸN VỊ</span>
            <span>ĐOÀN VIÊN</span>
          </h1>

          <p className="hero-coviet__subheadline" data-node-id="1245:2710">
            Tinh hoa trong từng chiếc bánh.
          </p>

          <p className="hero-coviet__body" data-node-id="1245:2711">
            Có những yêu thương được gửi trao qua một chiếc bánh, một chén trà và một mùa trăng sum
            vầy.
          </p>

          <Link
            to="/san-pham"
            className="hero-coviet__cta interactive-pill"
            data-node-id="1245:5634"
          >
            <span>Khám phá bộ sưu tập</span>
          </Link>

          <p className="hero-coviet__caption" data-node-id="1245:2713">
            Gìn giữ vị quen. Kết nối tình thân.
          </p>
        </div>

        <div className="hero-coviet__artwork" data-node-id="1245:2714">
          <img
            src={ASSETS.heroMooncakeHome}
            alt="Bánh Trung thu Cổ Việt minh họa"
            className="hero-coviet__artwork-img"
          />
        </div>
      </div>
    </section>
  );
};
