import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Header } from '../components/Header';
import { HeroCoViet } from '../components/HeroCoViet';
import { Footer } from '../components/Footer';
import { ASSETS } from '../data/assets';
import { PRODUCTS } from '../data/products';
import { useCart } from '../context/CartContext';
import './HomePage.css';

export const HomePage: React.FC = () => {
  const { addToCart, showToast } = useCart();
  const [email, setEmail] = useState('');

  // 4 bánh bán chạy nhất trên Trang Chủ (1194:11063)
  const bestSellers = PRODUCTS.slice(0, 4);

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      showToast('Vui lòng nhập địa chỉ Gmail hợp lệ để nhận ưu đãi 15%.');
      return;
    }
    showToast(`Đăng ký thành công! Ưu đãi 15% đã gửi tới ${email.trim()}`);
    setEmail('');
  };

  return (
    <div className="page-shell" data-node-id="1194:11016">
      <Header />

      <main>
        {/* HERO — Vẹn vị đoàn viên (1194:13349) */}
        <HeroCoViet />

        {/* SECTION 1 — Lớp Kem Nói Lên Tất Cả (1194:11017) */}
        <section className="home-atelier" data-node-id="1194:11017">
          <div className="section-inner-1440">
            <div className="home-atelier__card" data-node-id="1194:11018">
              <div className="home-atelier__grid" data-node-id="1194:11019">
                {/* Cột trái: Hộp bánh mở nắp tối giản tinh tế */}
                <div className="home-atelier__left" data-node-id="1194:11020">
                  <div className="home-atelier__photo-frame" data-node-id="1194:11021">
                    <div className="home-atelier__photo-viewport" data-node-id="1194:11022">
                      <img
                        src={ASSETS.homeBoxAtelier}
                        alt="Hộp bánh éclair thủ công Crumb & Crème"
                        className="home-atelier__photo-img"
                      />
                    </div>
                  </div>
                </div>

                {/* Cột phải: Tiêu đề 2 tông màu + câu chuyện + thống kê */}
                <div className="home-atelier__right" data-node-id="1194:11038">
                  <div className="home-atelier__eyebrow-pill" data-node-id="1194:11040">
                    <span>NGHỆ THUẬT &amp; CÔNG THỨC THỦ CÔNG</span>
                  </div>

                  <h2 className="home-atelier__headline" data-node-id="1194:11044">
                    <span>LỚP KEM</span>
                    <span>NÓI LÊN</span>
                    <span className="home-atelier__headline-crimson">TẤT CẢ</span>
                  </h2>

                  <div className="home-atelier__desc" data-node-id="1194:11046">
                    <p>Không đường tắt, không hương liệu nhân tạo. Chỉ dùng</p>
                    <p>84% bơ tươi Charentes-Poitou, bột mì hữu cơ xay cối đá và</p>
                    <p>vỏ su nướng giòn bơm đầy kem tươi đánh mịn.</p>
                  </div>

                  <div className="home-atelier__stats" data-node-id="1194:11048">
                    <div className="home-atelier__stat-box" data-node-id="1194:11049">
                      <strong>84%</strong>
                      <span>Bơ tươi béo chuẩn AOP</span>
                    </div>
                    <div className="home-atelier__stat-box" data-node-id="1194:11053">
                      <strong>4 Giờ</strong>
                      <span>Chu kỳ nướng mẻ mới</span>
                    </div>
                  </div>

                  <Link
                    to="/san-pham"
                    className="home-atelier__cta interactive-pill"
                    data-node-id="1194:11057"
                  >
                    <span>KHÁM PHÁ CÁC VỊ BÁNH</span>
                    <span className="home-atelier__cta-heart">♥</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2 — Bánh Bán Chạy Nhất (1194:11063) */}
        <section className="home-bestsellers" data-node-id="1194:11063">
          <div className="section-inner-1440 home-bestsellers__inner" data-node-id="1194:11064">
            <div className="home-bestsellers__header" data-node-id="1194:11065">
              <h2 className="home-bestsellers__title" data-node-id="1194:11067">
                BÁNH BÁN CHẠY NHẤT
              </h2>
              <div className="home-bestsellers__line" data-node-id="1194:11068" />
            </div>

            <div className="home-bestsellers__grid" data-node-id="1194:11069">
              {bestSellers.map((product, index) => {
                const homeTitleLines =
                  index === 0
                    ? ['VALRHONA CỔ ĐIỂN']
                    : index === 1
                      ? ['DÂU RỪNG HOA', 'HỒNG']
                      : index === 2
                        ? ['VANI TAHITI', 'NGUYÊN BẢN']
                        : ['CARAMEL MUỐI', 'GUÉRANDE'];

                return (
                  <article key={product.id} className="home-prod-card interactive-card">
                    <div className="home-prod-card__top">
                      <Link
                        to={`/chi-tiet-san-pham/${product.slug}`}
                        className="home-prod-card__studio-box"
                      >
                        <div className="home-prod-card__img-viewport">
                          <img
                            src={product.homeImg}
                            alt={product.fullName}
                            style={{
                              width: product.cropStyle.width,
                              left: product.cropStyle.left,
                            }}
                          />
                        </div>
                        <span
                          className={`home-prod-card__badge home-prod-card__badge--${product.badgeTheme}`}
                        >
                          {product.badgeText}
                        </span>
                      </Link>

                      <Link
                        to={`/chi-tiet-san-pham/${product.slug}`}
                        className="home-prod-card__name"
                      >
                        {homeTitleLines.map((line) => (
                          <span key={line}>{line}</span>
                        ))}
                      </Link>

                      <div className="home-prod-card__notes">
                        {product.homeSummaryLines.map((line) => (
                          <p key={line}>{line}</p>
                        ))}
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
                );
              })}
            </div>

            <div className="home-bestsellers__spacer" data-node-id="1194:11138" aria-hidden="true" />
          </div>
        </section>

        {/* SECTION 3 — Tất Cả Vì Lớp Kem (1194:11139) */}
        <section className="home-cream" data-node-id="1194:11139">
          <div className="section-inner-1440">
            <div className="home-cream__card" data-node-id="1194:11140">
              <div className="home-cream__sparks" data-node-id="1194:11141">
                <img src={ASSETS.iconDoodleSparks} alt="" className="svg-native" />
              </div>

              <div className="home-cream__grid" data-node-id="1194:11144">
                <div className="home-cream__left" data-node-id="1194:11145">
                  <div className="home-cream__eyebrow-pill" data-node-id="1194:11147">
                    <img src={ASSETS.iconCreamBadge} alt="" className="svg-native" />
                    <span>KẾT CẤU HOÀN HẢO KHÔNG THỎA HIỆP</span>
                  </div>

                  <h2 className="home-cream__headline" data-node-id="1194:11153">
                    <span>TẤT CẢ VÌ</span>
                    <span className="home-cream__headline-gold">LỚP KEM</span>
                  </h2>

                  <div className="home-cream__desc" data-node-id="1194:11155">
                    <p>Mịn màng, óng ả và được đánh tươi mỗi sáng. Sữa</p>
                    <p>tươi nguyên kem Normandy ủ chậm cùng hạt vani</p>
                    <p>tươi và ganache sô-cô-la Valrhona 70% sánh</p>
                    <p>mượt như lụa.</p>
                  </div>

                  <ul className="home-cream__bullets" data-node-id="1194:11156">
                    <li>
                      <span className="home-cream__bullet-dot" />
                      <span>100% TRÁI VANI TAHITI TƯƠI NGUYÊN BẢN</span>
                    </li>
                    <li>
                      <span className="home-cream__bullet-dot" />
                      <span>GANACHE SÔ-CÔ-LA VALRHONA GRAND CRU</span>
                    </li>
                    <li>
                      <span className="home-cream__bullet-dot" />
                      <span>BƠM KEM TƯƠI NGAY TRƯỚC KHI GIAO</span>
                    </li>
                  </ul>
                </div>

                <div className="home-cream__right" data-node-id="1194:11169">
                  <div className="home-cream__macro-pair" data-node-id="1194:11170">
                    <div className="home-cream__macro-frame" data-node-id="1194:11171">
                      <div className="home-cream__macro-viewport">
                        <img
                          src={ASSETS.homeMacroCream}
                          alt="Kem trứng vani"
                          className="home-cream__macro-img"
                        />
                      </div>
                      <span className="home-cream__macro-caption">KEM TRỨNG VANI</span>
                    </div>

                    <div className="home-cream__macro-frame" data-node-id="1194:11175">
                      <div className="home-cream__macro-viewport">
                        <img
                          src={ASSETS.homeMacroButter}
                          alt="Bơ tươi lên men"
                          className="home-cream__macro-img"
                        />
                      </div>
                      <span className="home-cream__macro-caption">BƠ TƯƠI LÊN MEN</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 4 — Hơn Cả Một Món Tráng Miệng (1194:11179) */}
        <section id="cau-chuyen" className="home-story" data-node-id="1194:11179">
          <div className="section-inner-1440">
            <div className="home-story__grid" data-node-id="1194:11180">
              <div className="home-story__left" data-node-id="1194:11181">
                <h2 className="home-story__headline" data-node-id="1194:11183">
                  <span>HƠN CẢ MỘT</span>
                  <span className="home-story__headline-crimson">MÓN TRÁNG</span>
                  <span className="home-story__headline-crimson">MIỆNG</span>
                </h2>

                <div className="home-story__desc" data-node-id="1194:11185">
                  <p>
                    Eclero ra đời với niềm tin rằng khoảnh khắc mỗi ngày đều xứng đáng với hương vị
                    bánh Pháp cao cấp. Từng mẻ nướng giới hạn đảm bảo mỗi miếng cắn mang trọn vẹn
                    trải nghiệm trà chiều goûter chuẩn Paris.
                  </p>
                </div>

                <Link
                  to="/gioi-thieu"
                  className="home-story__cta interactive-pill"
                  data-node-id="1194:11186"
                >
                  <span>CÂU CHUYỆN &amp; NGHỆ NHÂN</span>
                  <img src={ASSETS.iconArrowRightWhite} alt="" className="svg-native" />
                </Link>
              </div>

              <div className="home-story__right" data-node-id="1194:11192">
                <div className="home-story__photo-frame" data-node-id="1194:11193">
                  <div className="home-story__photo-viewport" data-node-id="1194:11194">
                    <img
                      src={ASSETS.homeStoryBasket}
                      alt="Giỏ bánh gỗ thủ công Crumb & Crème"
                      className="home-story__photo-img"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 5 — Đăng Ký Để Nhận Ưu Đãi (1194:11195) */}
        <section id="dang-ky-ban-tin" className="home-newsletter" data-node-id="1194:11195">
          <div className="section-inner-1440">
            <div className="home-newsletter__card" data-node-id="1194:11196">
              <div className="home-newsletter__inner" data-node-id="1194:11197">
                <h2 className="home-newsletter__headline" data-node-id="1194:11200">
                  ĐĂNG KÝ ĐỂ NHẬN ƯU ĐÃI
                </h2>

                <div className="home-newsletter__desc" data-node-id="1194:11203">
                  <p>
                    Nhập địa chỉ Gmail của bạn để nhận thông báo nóng hổi về các mẻ bánh mới ra lò,
                    vị bánh giới hạn và ưu đãi độc quyền 15% cho đơn hàng đầu tiên.
                  </p>
                </div>

                <form
                  className="home-newsletter__form"
                  onSubmit={handleNewsletterSubmit}
                  data-node-id="1194:11204"
                >
                  <div className="home-newsletter__input-group">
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
                    className="home-newsletter__submit interactive-pill"
                    data-node-id="1194:11212"
                  >
                    <span>ĐĂNG KÝ NGAY</span>
                  </button>
                </form>

                <div className="home-newsletter__privacy" data-node-id="1194:11217">
                  <img src={ASSETS.iconLock} alt="" className="svg-native" />
                  <span>Cam kết bảo mật thông tin. Bạn có thể hủy đăng ký bất cứ lúc nào.</span>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer marqueeVariant="home" subfooterNote="baked-4h" />
    </div>
  );
};
