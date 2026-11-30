import React, { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { ASSETS } from '../data/assets';
import { PRODUCTS, ProductItem } from '../data/products';
import { useCart } from '../context/CartContext';
import './ProductsPage.css';
import './ProductDetailPage.css';

export const ProductDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug?: string }>();
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const product: ProductItem =
    PRODUCTS.find((item) => item.slug === slug) ?? PRODUCTS[0];

  const [activeSlide, setActiveSlide] = useState<0 | 1 | 2>(0);
  const [quantity, setQuantity] = useState(1);
  const [recQuantities, setRecQuantities] = useState<Record<string, number>>({});

  useEffect(() => {
    setActiveSlide(0);
    setQuantity(1);
  }, [product.id]);

  const getRecQty = (key: string) => recQuantities[key] ?? 1;
  const adjustRecQty = (key: string, delta: number) => {
    setRecQuantities((prev) => ({
      ...prev,
      [key]: Math.max(1, (prev[key] ?? 1) + delta),
    }));
  };

  // 4 bánh gợi ý bên dưới (1194:5379) — ưu tiên các vị anh em trong bộ sưu tập
  const recommendedList = PRODUCTS.filter((p) => p.id !== product.id).slice(0, 4);

  const handleBuyNow = () => {
    addToCart(product, quantity, '1 CÁI');
    navigate('/thanh-toan');
  };

  const breadcrumbName =
    product.id === 'valrhona-classic'
      ? 'Valrhona cổ điển'
      : product.fullName.charAt(0) + product.fullName.slice(1).toLowerCase();

  return (
    <div className="page-shell detail-page" data-node-id="1194:4230">
      <Header />

      <main>
        {/* KHỐI ĐẦU: ĐƯỜNG DẪN + THƯ VIỆN ẢNH & ĐẶT HÀNG TRÊN NỀN KEM (#F8F5EE) */}
        <section className="detail-hero-wrap">
          <div className="section-inner-1440">
            {/* Breadcrumb (1194:5266) */}
            <nav className="detail-breadcrumb" aria-label="Đường dẫn sản phẩm" data-node-id="1194:5266">
              <Link to="/">Trang chủ</Link>
              <img src={ASSETS.iconBreadcrumbChevron} alt="" className="svg-native" />
              <Link to="/san-pham">Sản phẩm</Link>
              <img src={ASSETS.iconBreadcrumbChevron} alt="" className="svg-native" />
              <Link to={`/san-pham?cat=${product.category}`}>{product.categoryLabel}</Link>
              <img src={ASSETS.iconBreadcrumbChevron} alt="" className="svg-native" />
              <strong>{breadcrumbName}</strong>
            </nav>

            {/* Chi tiết và đặt bánh (1194:5275) */}
            <div className="detail-hero-grid" data-node-id="1194:5275">
              {/* Cột trái: Thư viện ảnh 3 góc (500px) */}
              <div className="detail-gallery" data-node-id="1194:5277">
                <div className="detail-gallery__main" data-node-id="1194:5278">
                  {activeSlide === 0 && (
                    <img
                      src={product.detailImg}
                      alt={product.fullName}
                      className="detail-gallery__main-img"
                    />
                  )}
                  {activeSlide === 1 && (
                    <img
                      src={product.detailImg}
                      alt={`${product.fullName} — Cận cảnh lớp phủ`}
                      className="detail-gallery__main-img detail-gallery__main-img--zoom"
                    />
                  )}
                  {activeSlide === 2 && (
                    <img
                      src={ASSETS.detailBoxAtelier}
                      alt="Hộp quà Atelier"
                      className="detail-gallery__main-img"
                    />
                  )}

                  <span className="detail-gallery__badge" data-node-id="1194:5279">
                    ÉCLAIR ĐẶC TRƯNG
                  </span>
                  <span className="detail-gallery__counter" data-node-id="1194:5281">
                    0{activeSlide + 1} / 03
                  </span>
                </div>

                <div className="detail-gallery__thumbs" data-node-id="1194:5283">
                  <button
                    type="button"
                    onClick={() => setActiveSlide(0)}
                    className={`detail-thumb ${activeSlide === 0 ? 'is-active' : ''}`}
                    data-node-id="1194:5284"
                  >
                    <img src={product.detailImg} alt="Toàn bộ chiếc bánh" />
                    <span className="detail-thumb__label">Toàn bộ chiếc bánh</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveSlide(1)}
                    className={`detail-thumb ${activeSlide === 1 ? 'is-active' : ''}`}
                    data-node-id="1194:5287"
                  >
                    <img
                      src={product.detailImg}
                      alt="Cận cảnh lớp phủ"
                      className="detail-thumb__zoom"
                    />
                    <span className="detail-thumb__label">Cận cảnh lớp phủ</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveSlide(2)}
                    className={`detail-thumb ${activeSlide === 2 ? 'is-active' : ''}`}
                    data-node-id="1194:5290"
                  >
                    <img src={ASSETS.detailBoxAtelier} alt="Hộp quà Atelier" />
                    <span className="detail-thumb__label">Hộp quà Atelier</span>
                  </button>
                </div>
              </div>

              {/* Cột phải: Thông tin đặt bánh (492px) */}
              <div className="detail-order" data-node-id="1194:5293">
                <h1 className="detail-order__title" data-node-id="1194:5294">
                  {product.nameLines.map((line) => (
                    <span key={line}>{line}</span>
                  ))}
                </h1>

                <p className="detail-order__desc" data-node-id="1194:5295">
                  {product.detailDescription}
                </p>

                <div className="detail-order__price-row" data-node-id="1194:5296">
                  <strong className="detail-order__price">{product.priceFormatted}</strong>
                  <span className="detail-order__unit">/ 1 cái</span>
                </div>

                <div className="detail-order__actions" data-node-id="1194:5299">
                  <div className="detail-order__qty-pill" data-node-id="1194:5300">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      aria-label="Giảm số lượng"
                    >
                      <img src={ASSETS.iconQtyMinus} alt="" className="svg-native" />
                    </button>
                    <span>{quantity}</span>
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => q + 1)}
                      aria-label="Tăng số lượng"
                    >
                      <img src={ASSETS.iconQtyPlus} alt="" className="svg-native" />
                    </button>
                  </div>

                  <button
                    type="button"
                    className="detail-order__add-btn interactive-pill"
                    onClick={() => addToCart(product, quantity, '1 CÁI')}
                    data-node-id="1194:5304"
                  >
                    <img src={ASSETS.iconDetailBag} alt="" className="svg-native" />
                    <span>THÊM VÀO GIỎ</span>
                  </button>
                </div>

                <button
                  type="button"
                  className="detail-order__buy-now interactive-pill"
                  onClick={handleBuyNow}
                  data-node-id="1194:5307"
                >
                  MUA NGAY  →
                </button>

                <div className="detail-order__delivery-note" data-node-id="1194:5309">
                  <strong>Giao tận nơi hoặc nhận tại cửa hàng</strong>
                  <span>Chọn địa chỉ và thời gian nhận khi thanh toán.</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* BA CAM KẾT TỪ BẾP BÁNH (1194:5312) */}
        <section className="detail-commitments" data-node-id="1194:5312">
          <div className="section-inner-1440">
            <div className="detail-commitments__bar" data-node-id="1194:5313">
              <div className="detail-commitments__item">
                <span className="detail-commitments__num">01</span>
                <div className="detail-commitments__text">
                  <strong>NƯỚNG THỦ CÔNG</strong>
                  <span>Từng mẻ nhỏ, mỗi ngày</span>
                </div>
              </div>
              <div className="detail-commitments__item">
                <span className="detail-commitments__num">02</span>
                <div className="detail-commitments__text">
                  <strong>NGUYÊN LIỆU TUYỂN CHỌN</strong>
                  <span>Bơ Pháp &amp; cacao Grand Cru</span>
                </div>
              </div>
              <div className="detail-commitments__item">
                <span className="detail-commitments__num">03</span>
                <div className="detail-commitments__text">
                  <strong>GÓI GHÉM CHỈN CHU</strong>
                  <span>Cho mình hay người thương</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* THÔNG TIN CHIẾC BÁNH (1194:5329) */}
        <section className="detail-story" data-node-id="1194:5329">
          <div className="section-inner-1440">
            <div className="detail-story__grid" data-node-id="1194:5330">
              <div className="detail-story__left" data-node-id="1194:5331">
                <p className="detail-story__eyebrow">TỪ BẾP BÁNH ECLERO</p>
                <h2 className="detail-story__headline">
                  <span>GIÒN TAN.</span>
                  <span>MƯỢT MÀ.</span>
                  <span>ĐẬM VỊ CACAO.</span>
                </h2>
                <p className="detail-story__copy">
                  Một phiên bản cổ điển dành cho người mê sô-cô-la. Lớp vỏ giòn nhẹ mở đầu, kem
                  Guanaja mềm mượt theo sau, để lại dư vị cacao đậm và chút ngọt vừa vặn.
                </p>
                <p className="detail-story__script">
                  Thêm một tách cà phê, trọn một buổi chiều.
                </p>
              </div>

              <div className="detail-story__right" data-node-id="1194:5336">
                <div className="detail-spec-item">
                  <div className="detail-spec-item__head">
                    <span className="detail-spec-item__num">01</span>
                    <strong>KẾT CẤU &amp; HƯƠNG VỊ</strong>
                  </div>
                  <p>
                    Vỏ su nướng giòn hai lửa, nhân kem sô-cô-la đen 70% Guanaja và lớp tráng gương
                    cacao Grand Cru. Vị ngọt vừa, hậu vị cacao đậm.
                  </p>
                </div>

                <div className="detail-spec-item">
                  <div className="detail-spec-item__head">
                    <span className="detail-spec-item__num">02</span>
                    <strong>THÀNH PHẦN NỔI BẬT</strong>
                  </div>
                  <p>
                    Sô-cô-la Valrhona, bơ Pháp và kem custard. Có chứa lúa mì, trứng và sữa; vui
                    lòng báo cho tiệm nếu bạn có dị ứng thực phẩm.
                  </p>
                </div>

                <div className="detail-spec-item">
                  <div className="detail-spec-item__head">
                    <span className="detail-spec-item__num">03</span>
                    <strong>BẢO QUẢN &amp; THƯỞNG THỨC</strong>
                  </div>
                  <p>
                    Giữ lạnh sau khi nhận và dùng sớm để cảm nhận lớp kem mượt, vỏ bánh giòn ngon.
                    Tránh nắng trực tiếp; không hâm nóng bánh đã bơm kem.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CÂU CHUYỆN NGUYÊN LIỆU (1194:5355) */}
        <section className="detail-ingredient" data-node-id="1194:5355">
          <div className="section-inner-1440">
            <div className="detail-ingredient__card" data-node-id="1194:5356">
              <div className="detail-ingredient__left" data-node-id="1194:5357">
                <p className="detail-ingredient__eyebrow">KHÔNG ĐƯỜNG TẮT. CHỈ CÓ TÂM HUYẾT.</p>
                <h2 className="detail-ingredient__headline">
                  <span>ĐẮNG MỘT CHÚT.</span>
                  <span>THƯƠNG RẤT NHIỀU.</span>
                </h2>
                <p className="detail-ingredient__desc">
                  Ganache sô-cô-la Valrhona và bơ Pháp là khởi đầu. Phần còn lại là sự kiên nhẫn
                  trong từng mẻ nướng, từng lần bơm kem và từng nét phủ gương.
                </p>

                <div className="detail-ingredient__stats">
                  <div>
                    <strong>70%</strong>
                    <span>GUANAJA</span>
                  </div>
                  <div>
                    <strong>BƠ PHÁP</strong>
                    <span>THƠM NGẬY</span>
                  </div>
                </div>
              </div>

              <div className="detail-ingredient__photo" data-node-id="1194:5368">
                <img src={ASSETS.detailNormandyButter} alt="Bơ tươi Normandy" />
                <span className="detail-ingredient__caption">
                  BƠ TƯƠI NORMANDY • THƠM NGẬY TỪ NGUYÊN BẢN
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* CÓ THỂ BẠN CŨNG THÍCH (1194:5371) */}
        <section className="detail-recommend" data-node-id="1194:5371">
          <div className="section-inner-1440">
            <div className="detail-recommend__header" data-node-id="1194:5372">
              <div>
                <p className="detail-recommend__eyebrow">THÊM MỘT VỊ, THÊM MỘT NIỀM VUI</p>
                <h2 className="detail-recommend__title">CÓ THỂ BẠN CŨNG THÍCH</h2>
              </div>

              <Link to="/san-pham" className="detail-recommend__menu-link">
                <span>XEM THỰC ĐƠN</span>
                <img src={ASSETS.iconArrowRightDark} alt="" className="svg-native" />
              </Link>
            </div>

            <div className="detail-recommend__grid" data-node-id="1194:5379">
              {recommendedList.map((rec) => {
                const rQty = getRecQty(rec.id);
                return (
                  <article key={rec.id} className="catalog-card interactive-card">
                    <div className="catalog-card__top">
                      <Link
                        to={`/chi-tiet-san-pham/${rec.slug}`}
                        className="catalog-card__photo"
                      >
                        <img src={rec.catalogImg} alt={rec.fullName} />
                      </Link>
                      <Link
                        to={`/chi-tiet-san-pham/${rec.slug}`}
                        className="catalog-card__title"
                      >
                        {rec.fullName}
                      </Link>
                      <p className="catalog-card__desc">{rec.catalogSummary}</p>
                    </div>

                    <div className="catalog-card__bottom">
                      <div className="catalog-card__price-row">
                        <div className="catalog-card__price-line">
                          <strong className="catalog-card__price">{rec.priceFormatted}</strong>
                          <span className="catalog-card__unit">/ cái</span>
                        </div>

                        <div className="catalog-card__stepper">
                          <button
                            type="button"
                            onClick={() => adjustRecQty(rec.id, -1)}
                            aria-label="Giảm"
                          >
                            -
                          </button>
                          <span>{rQty}</span>
                          <button
                            type="button"
                            onClick={() => adjustRecQty(rec.id, 1)}
                            aria-label="Tăng"
                          >
                            +
                          </button>
                        </div>
                      </div>

                      <button
                        type="button"
                        className="catalog-card__add-btn interactive-pill"
                        onClick={() => addToCart(rec, rQty, '1 CÁI')}
                      >
                        <span>THÊM VÀO GIỎ</span>
                        <img src={ASSETS.iconCardShoppingBag} alt="" className="svg-native" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      <Footer marqueeVariant="detail" subfooterNote="french-motto" />
    </div>
  );
};
