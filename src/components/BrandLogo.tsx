import React from 'react';
import { ASSETS } from '../data/assets';

interface BrandLogoProps {
  /** header & admin dùng chuẩn 134.25×48; footer dùng tỷ lệ 2/3 chuẩn 89.5×32 */
  variant?: 'header' | 'footer' | 'admin';
  className?: string;
}

/**
 * Logo mới — Cổ Việt (Node 1245:2720 / 1221:1713)
 * Ghép từ 2 cụm đường cong Bezier thuần vector (Emblem Hoa Sen Trăng Rằm + Chữ CỔ VIỆT)
 * Giúp hiển thị sắc nét tuyệt đối ở mọi mật độ điểm ảnh và mức phóng đại.
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({ variant = 'header', className = '' }) => {
  const isFooter = variant === 'footer';
  const width = isFooter ? 89.5 : 134.25;
  const height = isFooter ? 32 : 48;
  const markSize = isFooter ? 27.13 : 40.695;
  const markTop = isFooter ? 2.43 : 3.65;
  const wordLeft = isFooter ? 33.61 : 50.42;
  const wordTop = isFooter ? 4.2 : 6.3;
  const wordWidth = isFooter ? 55.89 : 83.832;
  const wordHeight = isFooter ? 23.774 : 35.661;

  return (
    <span
      className={`cv-brand-logo cv-brand-logo--${variant} ${className}`.trim()}
      style={{
        position: 'relative',
        display: 'inline-block',
        width: `${width}px`,
        height: `${height}px`,
        flexShrink: 0,
      }}
      aria-label="Cổ Việt"
    >
      <img
        src={ASSETS.logoMarkEmblem}
        alt=""
        style={{
          position: 'absolute',
          left: 0,
          top: `${markTop}px`,
          width: `${markSize}px`,
          height: `${markSize}px`,
          display: 'block',
        }}
      />
      <img
        src={ASSETS.logoWordmark}
        alt="Cổ Việt"
        style={{
          position: 'absolute',
          left: `${wordLeft}px`,
          top: `${wordTop}px`,
          width: `${wordWidth}px`,
          height: `${wordHeight}px`,
          display: 'block',
        }}
      />
    </span>
  );
};
