import React from 'react';
import { Link } from 'react-router-dom';
import { ASSETS } from '../data/assets';
import './HeroCoViet.css';

export const HeroCoViet: React.FC = () => {
  return (
    <section className="hero-coviet" data-node-id="1194:13349" aria-label="Vẹn vị đoàn viên">
      <div className="hero-coviet__canvas">
        <p className="hero-coviet__eyebrow" data-node-id="1194:13350">
          TRUNG THU CỔ VIỆT 2026
        </p>

        <h1 className="hero-coviet__headline" data-node-id="1194:13351">
          <span>VẸN VỊ</span>
          <span>ĐOÀN VIÊN</span>
        </h1>

        <p className="hero-coviet__subheadline" data-node-id="1194:13352">
          Tinh hoa trong từng chiếc bánh.
        </p>

        <div className="hero-coviet__body" data-node-id="1194:13353">
          <p>Có những yêu thương được gửi trao</p>
          <p>qua một chiếc bánh, một chén trà</p>
          <p>và một mùa trăng sum vầy.</p>
        </div>

        <Link
          to="/san-pham"
          className="hero-coviet__cta interactive-pill"
          data-node-id="1194:13354"
        >
          <span>Khám phá bộ sưu tập</span>
        </Link>

        <p className="hero-coviet__caption" data-node-id="1194:13355">
          Gìn giữ vị quen. Kết nối tình thân.
        </p>

        <div className="hero-coviet__artwork" data-node-id="1194:13356">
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
