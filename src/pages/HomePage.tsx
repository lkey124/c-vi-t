import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Header } from '../components/Header';
import { HeroCoViet } from '../components/HeroCoViet';
import { Footer } from '../components/Footer';
import { ASSETS } from '../data/assets';
import { useCart } from '../context/CartContext';
import { apiRequest } from '../lib/api';
import './HomePage.css';

export const HomePage: React.FC = () => {
  const { products, addToCart, showToast } = useCart();
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // 4 bánh bán chạy nhất trên Trang Chủ (1245:2465)
  const bestSellers = products.filter((p) => p.isFeaturedHome).slice(0, 4);
  const displayBestSellers = bestSellers.length === 4 ? bestSellers : products.slice(0, 4);

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !trimmed.includes('@')) {
      showToast('Vui lòng nhập địa chỉ Gmail hợp lệ để nhận ưu đãi 15%.');
      return;
    }
    setSubmitting(true);
    try {
      await apiRequest('/api/newsletter', {
        method: 'POST',
        body: JSON.stringify({ email: trimmed }),
      });
    } catch {
      // Vẫn xác nhận mượt khi chạy chế độ tĩnh
    } finally {
      setSubmitting(false);
    }
    showToast(`Đăng ký thành công! Mã ưu đãi COVIET15 (giảm 15%) đã sẵn sàng cho ${trimmed}`);
    setEmail('');
  };

  return (
    <div className="page-shell" data-node-id="1245:2432">
      <Header />

      <main>
        {/* HERO — Vẹn vị đoàn viên (1245:2707) */}
        <HeroCoViet />

        {/* SECTION 1 — Tinh Hoa Ẩm Thực Trọn Vẹn Mùa Trăng (1245:2433) */}
        <section className="home-atelier" data-node-id="1245:2433">
          <div className="section-inner-1440">
            <div className="home-atelier__card" data-node-id="1245:2434">
              <div className="home-atelier__grid">
                <div className="home-atelier__left">
                  <div className="home-atelier__photo-frame">
                    <div className="home-atelier__photo-viewport">
                      <img
                        src={ASSETS.homeBoxAtelier}
                        alt="Tinh hoa ẩm thực trọn vẹn mùa trăng Cổ Việt"
                        className="home-atelier__photo-img"
                      />
                    </div>
                  </div>
                </div>

                <div className="home-atelier__right">
                  <h2 className="home-atelier__headline">
                    <span>TINH HOA ẨM THỰC</span>
                    <span>TRỌN VẸN MÙA TRĂNG</span>
                  </h2>

                  <p className="home-atelier__desc">
                    Mỗi chiếc bánh là một câu chuyện về hương vị, văn hóa và tình thân. Cổ Việt
                    mang đến những chiếc bánh thủ công được chăm chút tỉ mỉ, hòa quyện giữa tinh hoa
                    ẩm thực truyền thống và cảm hứng sáng tạo hiện đại.
                  </p>

                  <div className="home-atelier__stats">
                    <div className="home-atelier__stat-box">
                      <strong>TRUYỀN THỐNG</strong>
                      <span>Giữ gìn hương vị bánh Việt</span>
                    </div>
                    <div className="home-atelier__stat-box">
                      <strong>TÂM HUYẾT</strong>
                      <span>Chăm chút trong từng sản phẩm</span>
                    </div>
                  </div>

                  <Link
                    to="/san-pham"
                    className="home-atelier__cta interactive-pill"
                  >
                    <span>KHÁM PHÁ BỘ SƯU TẬP</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2 — Bánh Bán Chạy Nhất (1245:2459) */}
        <section className="home-bestsellers" data-node-id="1245:2459">
          <div className="section-inner-1440 home-bestsellers__inner">
            <div className="home-bestsellers__header">
              <h2 className="home-bestsellers__title">BÁNH BÁN CHẠY NHẤT</h2>
              <div className="home-bestsellers__line" />
            </div>

            <div className="home-bestsellers__grid">
              {displayBestSellers.map((product) => (
                <article key={product.slug} className="home-prod-card interactive-card">
                  <div className="home-prod-card__top">
                    <Link
                      to={`/chi-tiet-san-pham/${product.slug}`}
                      className="home-prod-card__studio-box"
                    >
                      <div className="home-prod-card__img-viewport">
                        <img
                          src={product.homeImg || product.catalogImg}
                          alt={product.fullName}
                        />
                      </div>
                    </Link>

                    <Link
                      to={`/chi-tiet-san-pham/${product.slug}`}
                      className="home-prod-card__name"
                    >
                      {product.nameLines.map((line) => (
                        <span key={line}>{line}</span>
                      ))}
                    </Link>

                    <div className="home-prod-card__notes">
                      <p>{product.shortSummary}</p>
                    </div>
                  </div>

                  <div className="home-prod-card__footer-wrap">
                    <div className="home-prod-card__footer">
                      <span className="home-prod-card__price">{product.priceFormatted}</span>
                      <button
                        type="button"
                        className="home-prod-card__add-btn interactive-pill"
                        onClick={() => addToCart(product, 1, '1 CÁI')}
                        aria-label={`Thêm ${product.fullName} vào giỏ`}
                      >
                        <img src={ASSETS.iconPlusWhite} alt="" className="svg-native" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 3 — Trọn Vẹn Hương Vị Mùa Trăng (1245:2527) */}
        <section className="home-cream" data-node-id="1245:2527">
          <div className="section-inner-1440">
            <div className="home-cream__card">
              <div className="home-cream__grid">
                <div className="home-cream__left">
                  <div className="home-cream__eyebrow-pill">
                    <img src={ASSETS.iconCreamBadge} alt="" className="svg-native" />
                    <span>TINH HOA NGUYÊN LIỆU - CHỌN LỌC TỪ TÂM</span>
                  </div>

                  <h2 className="home-cream__headline">
                    <span>TRỌN VẸN HƯƠNG VỊ </span>
                    <span className="home-cream__headline-gold">MÙA TRĂNG</span>
                  </h2>

                  <p className="home-cream__desc">
                    Từ những nguyên liệu được chọn lọc đến từng công đoạn chế biến, Cổ Việt luôn
                    chú trọng đến sự hài hòa trong hương vị và chất lượng sản phẩm.
                  </p>

                  <ul className="home-cream__bullets">
                    <li>
                      <span className="home-cream__bullet-dot" />
                      <span>HƯƠNG VỊ TRUYỀN THỐNG HÒA QUYỆN CÙNG SÁNG TẠO HIỆN ĐẠI</span>
                    </li>
                    <li>
                      <span className="home-cream__bullet-dot" />
                      <span>NHÂN BÁNH ĐA DẠNG, PHONG PHÚ TRONG TỪNG LỰA CHỌN</span>
                    </li>
                    <li>
                      <span className="home-cream__bullet-dot" />
                      <span>THIẾT KẾ CHỈN CHU, GỬI GẮM TRỌN VẸN Ý NGHĨA ĐOÀN VIÊN</span>
                    </li>
                  </ul>
                </div>

                <div className="home-cream__right">
                  <div className="home-cream__macro-pair">
                    <div className="home-cream__macro-frame">
                      <img src={ASSETS.homeMacro1} alt="Nguyên liệu chọn lọc Cổ Việt" />
                    </div>
                    <div className="home-cream__macro-frame">
                      <img src={ASSETS.homeMacro2} alt="Chăm chút từng mẻ bánh" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 4 — Hơn Cả Một Chiếc Bánh / Món Quà Đoàn Viên (1245:2567) */}
        <section className="home-story" data-node-id="1245:2567">
          <div className="section-inner-1440">
            <div className="home-story__grid">
              <div className="home-story__left">
                <h2 className="home-story__headline">
                  <span>HƠN CẢ MỘT CHIẾC BÁNH</span>
                  <span className="home-story__headline-crimson">MÓN QUÀ</span>
                  <span className="home-story__headline-crimson">ĐOÀN VIÊN</span>
                </h2>

                <p className="home-story__desc">
                  Trung thu không chỉ là mùa của những chiếc bánh, mà còn là mùa của yêu thương và
                  sum họp. Cổ Việt ra đời với mong muốn lưu giữ những giá trị văn hóa truyền thống
                  qua từng hương vị bánh thủ công.
                </p>

                <Link to="/gioi-thieu" className="home-story__cta interactive-pill">
                  <span>CÂU CHUYỆN CỦA CỔ VIỆT</span>
                  <img src={ASSETS.iconArrowRightWhite} alt="" className="svg-native" />
                </Link>
              </div>

              <div className="home-story__right">
                <div className="home-story__photo-frame">
                  <img
                    src={ASSETS.homeGiftBox}
                    alt="Hộp quà đoàn viên Cổ Việt"
                    className="home-story__photo-img"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 5 — Đăng Ký Để Nhận Ưu Đãi (1245:2578) */}
        <section className="home-newsletter" data-node-id="1245:2578">
          <div className="section-inner-1440">
            <div className="home-newsletter__card">
              <div className="home-newsletter__content">
                <h2 className="home-newsletter__title">ĐĂNG KÝ ĐỂ NHẬN ƯU ĐÃI</h2>
                <p className="home-newsletter__desc">
                  Nhập địa chỉ Gmail của bạn để nhận thông báo nóng hổi về các mẻ bánh mới ra lò, vị
                  bánh giới hạn và ưu đãi độc quyền 15% cho đơn hàng đầu tiên.
                </p>

                <form className="home-newsletter__form" onSubmit={handleNewsletterSubmit}>
                  <div className="home-newsletter__input-wrap">
                    <img src={ASSETS.iconMail} alt="" className="svg-native" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Nhập địa chỉ Gmail của bạn (vd: yourname@gmail.com)..."
                      aria-label="Địa chỉ Gmail nhận ưu đãi"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="home-newsletter__submit interactive-pill"
                  >
                    {submitting ? 'ĐANG GỬI...' : 'ĐĂNG KÝ NGAY'}
                  </button>
                </form>

                <div className="home-newsletter__security">
                  <img src={ASSETS.iconLock} alt="" className="svg-native" />
                  <span>Cam kết bảo mật thông tin. Bạn có thể hủy đăng ký bất cứ lúc nào.</span>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer marqueeVariant="coviet" subfooterNote="coviet-4h" />
    </div>
  );
};
