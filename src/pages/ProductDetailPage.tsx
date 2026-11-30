import React, { useState, useEffect, useMemo } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { ASSETS } from '../data/assets';
import { ProductItem } from '../data/products';
import { useCart } from '../context/CartContext';
import './ProductsPage.css';
import './ProductDetailPage.css';

export const ProductDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug?: string }>();
  const navigate = useNavigate();
  const { products, addToCart } = useCart();

  const product: ProductItem = useMemo(() => {
    return products.find((item) => item.slug === slug) ?? products[0];
  }, [products, slug]);

  const [activeSlide, setActiveSlide] = useState<0 | 1 | 2>(0);
  const [quantity, setQuantity] = useState(1);
  const [recQuantities, setRecQuantities] = useState<Record<string, number>>({});

  useEffect(() => {
    setActiveSlide(0);
    setQuantity(1);
  }, [product.slug]);

  const galleryImages = useMemo(() => {
    if (product.gallery && product.gallery.length >= 3) {
      return product.gallery.slice(0, 3);
    }
    return [product.detailImg, product.catalogImg, product.homeImg];
  }, [product]);

  const recommendedList = useMemo(() => {
    const bySlug = (product.relatedSlugs || [])
      .map((s) => products.find((p) => p.slug === s))
      .filter((p): p is ProductItem => Boolean(p && p.slug !== product.slug));
    const extras = products.filter(
      (p) => p.slug !== product.slug && !bySlug.some((b) => b.slug === p.slug)
    );
    return [...bySlug, ...extras].slice(0, 4);
  }, [product, products]);

  const getRecQty = (key: string) => recQuantities[key] ?? 1;
  const adjustRecQty = (key: string, delta: number) => {
    setRecQuantities((prev) => ({
      ...prev,
      [key]: Math.max(1, (prev[key] ?? 1) + delta),
    }));
  };

  const packLabel = product.unitLabel.includes('hộp') ? '1 HỘP' : '1 CÁI';

  const handleBuyNow = () => {
    addToCart(product, quantity, packLabel);
    navigate('/thanh-toan');
  };

  return (
    <div className="page-shell detail-page" data-node-id="1245:1675">
      <Header />

      <main>
        {/* KHỐI ĐẦU: ĐƯỜNG DẪN + THƯ VIỆN ẢNH 588PX & THÔNG TIN ĐẶT BÁNH 588PX = 1200PX */}
        <section className="detail-hero-wrap">
          <div className="section-inner-1440">
            <nav className="detail-breadcrumb" aria-label="Đường dẫn sản phẩm">
              <Link to="/">Trang chủ</Link>
              <img src={ASSETS.iconBreadcrumbChevron} alt="" className="svg-native" />
              <Link to="/san-pham">Sản phẩm</Link>
              <img src={ASSETS.iconBreadcrumbChevron} alt="" className="svg-native" />
              <Link to={`/san-pham?cat=${product.category}`}>{product.categoryLabel}</Link>
              <img src={ASSETS.iconBreadcrumbChevron} alt="" className="svg-native" />
              <strong>{product.fullName}</strong>
            </nav>

            <div className="detail-hero-grid">
              {/* Cột trái: Thư viện ảnh 3 góc thực tế từ Figma */}
              <div className="detail-gallery">
                <div className="detail-gallery__main">
                  <img
                    src={galleryImages[activeSlide]}
                    alt={`${product.fullName} — Góc chụp 0${activeSlide + 1}`}
                    className="detail-gallery__main-img"
                  />
                  <span className="detail-gallery__counter">0{activeSlide + 1} / 03</span>
                </div>

                <div className="detail-gallery__thumbs">
                  {galleryImages.map((imgSrc, idx) => (
                    <button
                      key={`${product.slug}-thumb-${idx}`}
                      type="button"
                      onClick={() => setActiveSlide(idx as 0 | 1 | 2)}
                      className={`detail-thumb ${activeSlide === idx ? 'is-active' : ''}`}
                      aria-label={`Xem ảnh ${idx + 1}`}
                    >
                      <img src={imgSrc} alt={`${product.fullName} góc ${idx + 1}`} />
                    </button>
                  ))}
                </div>
              </div>

              {/* Cột phải: Thông tin đặt bánh (588px) */}
              <div className="detail-order">
                <h1 className="detail-order__title">
                  {product.nameLines.map((line) => (
                    <span key={line}>{line}</span>
                  ))}
                </h1>

                <p className="detail-order__desc">{product.detailDescription}</p>

                <div className="detail-order__price-row">
                  <strong className="detail-order__price">{product.priceFormatted}</strong>
                  <span className="detail-order__unit">
                    {product.unitLabel.replace('/', '/ 1')}
                  </span>
                </div>

                <div className="detail-order__actions">
                  <div className="detail-order__qty-pill">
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
                    onClick={() => addToCart(product, quantity, packLabel)}
                  >
                    <img src={ASSETS.iconDetailBag} alt="" className="svg-native" />
                    <span>THÊM VÀO GIỎ</span>
                  </button>
                </div>

                <button
                  type="button"
                  className="detail-order__buy-now interactive-pill"
                  onClick={handleBuyNow}
                >
                  MUA NGAY &nbsp;→
                </button>

                <div className="detail-order__delivery-note">
                  <strong>Giao tận nơi hoặc nhận tại cửa hàng</strong>
                  <span>Chọn địa chỉ và thời gian nhận khi thanh toán.</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CÂU CHUYỆN CHIẾC BÁNH & THÔNG SỐ BẾP CỔ VIỆT (486px + 24px + 690px = 1200px) */}
        <section className="detail-story">
          <div className="section-inner-1440">
            <div className="detail-story__grid">
              <div className="detail-story__left">
                <p className="detail-story__eyebrow">{product.storyEyebrow}</p>
                <h2 className="detail-story__headline">
                  {product.storyHeadline.map((ln) => (
                    <span key={ln}>{ln}</span>
                  ))}
                </h2>
                <p className="detail-story__copy">{product.storyBody}</p>
                <p className="detail-story__script">{product.storyMotto}</p>
              </div>

              <div className="detail-story__right">
                {product.specs.map((spec) => (
                  <div key={spec.num} className="detail-spec-item">
                    <div className="detail-spec-item__head">
                      <span className="detail-spec-item__num">{spec.num}</span>
                      <strong>{spec.title}</strong>
                    </div>
                    <p>{spec.body}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* CÓ THỂ BẠN CŨNG THÍCH (4 thẻ × 282px + 3 × 24px = 1200px) */}
        <section className="detail-recommend">
          <div className="section-inner-1440">
            <div className="detail-recommend__header">
              <div>
                <p className="detail-recommend__eyebrow">THÊM MỘT VỊ, THÊM MỘT NIỀM VUI</p>
                <h2 className="detail-recommend__title">CÓ THỂ BẠN CŨNG THÍCH</h2>
              </div>

              <Link to="/san-pham" className="detail-recommend__menu-link">
                <span>XEM THỰC ĐƠN</span>
                <img src={ASSETS.iconArrowRightDark} alt="" className="svg-native" />
              </Link>
            </div>

            <div className="detail-recommend__grid">
              {recommendedList.map((rec) => {
                const rQty = getRecQty(rec.slug);
                const rPack = rec.unitLabel.includes('hộp') ? '1 HỘP' : '1 CÁI';
                return (
                  <article key={rec.slug} className="catalog-card interactive-card">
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
                        {rec.nameLines.map((ln) => (
                          <span key={ln}>{ln}</span>
                        ))}
                      </Link>

                      <p className="catalog-card__desc">{rec.catalogSummary}</p>
                    </div>

                    <div className="catalog-card__bottom">
                      <div className="catalog-card__price-row">
                        <div className="catalog-card__price-col">
                          <span className="catalog-card__price-label">GIÁ LẺ</span>
                          <div className="catalog-card__price-line">
                            <strong className="catalog-card__price">{rec.priceFormatted}</strong>
                            <span className="catalog-card__unit">{rec.unitLabel}</span>
                          </div>
                        </div>

                        <div className="catalog-card__stepper">
                          <button
                            type="button"
                            onClick={() => adjustRecQty(rec.slug, -1)}
                            aria-label="Giảm số lượng"
                          >
                            −
                          </button>
                          <span>{rQty}</span>
                          <button
                            type="button"
                            onClick={() => adjustRecQty(rec.slug, 1)}
                            aria-label="Tăng số lượng"
                          >
                            +
                          </button>
                        </div>
                      </div>

                      <button
                        type="button"
                        className="catalog-card__add-btn interactive-pill"
                        onClick={() => addToCart(rec, rQty, rPack)}
                      >
                        <img src={ASSETS.iconCardShoppingBag} alt="" className="svg-native" />
                        <span>THÊM VÀO GIỎ</span>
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
