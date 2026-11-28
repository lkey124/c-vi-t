import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { ASSETS } from '../data/assets';
import { PRODUCTS, formatCurrencyVND } from '../data/products';
import { useCart } from '../context/CartContext';
import './ProductDetailPage.css';

type PackKey = '1 CÁI' | 'HỘP 4' | 'HỘP 6';

export const ProductDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug?: string }>();
  const { addToCart, openCart, showToast } = useCart();

  // Mặc định hiển thị Valrhona Cổ Điển đúng như frame 1001:1242
  const product = PRODUCTS.find((p) => p.slug === slug) ?? PRODUCTS[0];

  const [activeThumb, setActiveThumb] = useState<0 | 1 | 2>(0);
  const [selectedPack, setSelectedPack] = useState<PackKey>('1 CÁI');
  const [quantity, setQuantity] = useState<number>(1);
  const [isWishlisted, setIsWishlisted] = useState<boolean>(false);

  useEffect(() => {
    setActiveThumb(0);
    setSelectedPack('1 CÁI');
    setQuantity(1);
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [product.slug]);

  const packMultiplier =
    selectedPack === 'HỘP 4' ? 3.85 : selectedPack === 'HỘP 6' ? 5.6 : 1;
  const activePrice = Math.round((product.price * packMultiplier) / 1000) * 1000;
  const unitSuffix =
    selectedPack === '1 CÁI' ? '/ 1 cái' : selectedPack === 'HỘP 4' ? '/ hộp 4 cái' : '/ hộp 6 cái';

  // 4 bánh gợi ý bên dưới giống hệt node 1001:1414
  const relatedProducts = [PRODUCTS[1], PRODUCTS[2], PRODUCTS[3], PRODUCTS[4]];

  const gallerySlides = [
    {
      label: 'Toàn bộ chiếc bánh',
      src: product.detailImg,
      zoomed: false,
    },
    {
      label: 'Cận cảnh lớp phủ',
      src: product.detailImg,
      zoomed: true,
    },
    {
      label: 'Hộp quà Atelier',
      src: ASSETS.detailBoxAtelier,
      zoomed: false,
    },
  ];

  return (
    <div className="page-shell" data-node-id="1001:1242">
      <Header variant="wordmark" />

      <main>
        {/* ĐƯỜNG DẪN BREADCRUMB (1001:1244) */}
        <nav className="detail-breadcrumb" aria-label="Đường dẫn sản phẩm" data-node-id="1001:1244">
          <div className="section-inner-1440 detail-breadcrumb__inner">
            <Link to="/">Trang chủ</Link>
            <img src={ASSETS.iconBreadcrumbChevron} alt="" className="svg-native" />
            <Link to="/san-pham">Sản phẩm</Link>
            <img src={ASSETS.iconBreadcrumbChevron} alt="" className="svg-native" />
            <Link to="/san-pham?cat=eclair">
              {product.category === 'viennoiserie'
                ? 'Viennoiserie'
                : product.category === 'choux'
                  ? 'Choux'
                  : 'Éclair'}
            </Link>
            <img src={ASSETS.iconBreadcrumbChevron} alt="" className="svg-native" />
            <strong>
              {product.id === 'valrhona-classic' ? 'Valrhona cổ điển' : product.fullName}
            </strong>
          </div>
        </nav>

        {/* CHI TIẾT & ĐẶT BÁNH (1001:1245) */}
        <section className="detail-hero" data-node-id="1001:1245">
          <div className="section-inner-1440">
            <div className="detail-hero__grid" data-node-id="1001:1281">
              {/* Cột trái: Thư viện ảnh 500px */}
              <div className="detail-gallery" data-node-id="1001:1282">
                <div className="detail-gallery__main" data-node-id="1001:1283">
                  <img
                    src={gallerySlides[activeThumb].src}
                    alt={product.fullName}
                    className={`detail-gallery__main-img ${
                      gallerySlides[activeThumb].zoomed ? 'detail-gallery__main-img--zoomed' : ''
                    }`}
                  />

                  <div className="detail-gallery__badge" data-node-id="1001:1284">
                    <span>ÉCLAIR ĐẶC TRƯNG</span>
                  </div>

                  <button
                    type="button"
                    className={`detail-gallery__wishlist ${
                      isWishlisted ? 'detail-gallery__wishlist--active' : ''
                    }`}
                    onClick={() => {
                      setIsWishlisted((v) => !v);
                      showToast(
                        !isWishlisted
                          ? `Đã lưu ${product.fullName} vào danh sách yêu thích ♥`
                          : 'Đã bỏ lưu khỏi danh sách yêu thích'
                      );
                    }}
                    aria-label="Lưu bánh yêu thích"
                    data-node-id="1001:1286"
                  >
                    <img src={ASSETS.iconWishlistHeart} alt="" className="svg-native" />
                  </button>

                  <div className="detail-gallery__counter" data-node-id="1001:1289">
                    <span>{`0${activeThumb + 1} / 03`}</span>
                  </div>
                </div>

                {/* 3 góc ảnh thu nhỏ */}
                <div className="detail-gallery__thumbs" data-node-id="1001:1291">
                  {gallerySlides.map((slide, i) => (
                    <button
                      key={slide.label}
                      type="button"
                      onClick={() => setActiveThumb(i as 0 | 1 | 2)}
                      className={`detail-gallery__thumb ${
                        activeThumb === i ? 'detail-gallery__thumb--active' : ''
                      }`}
                    >
                      <div className="detail-gallery__thumb-img-wrap">
                        <img
                          src={slide.src}
                          alt={slide.label}
                          className={slide.zoomed ? 'detail-gallery__thumb-zoomed' : ''}
                        />
                      </div>
                      <span className="detail-gallery__thumb-label">{slide.label}</span>
                    </button>
                  ))}
                </div>

                <p className="detail-gallery__quote" data-node-id="1001:1301">
                  Một chút đắng, một chút ngọt. Rất nhiều yêu thương.
                </p>
              </div>

              {/* Cột phải: Thông tin lựa chọn và đặt hàng 492px */}
              <div className="detail-order" data-node-id="1001:1302">
                <div className="detail-order__status-row" data-node-id="1001:1303">
                  <span className="detail-order__origin-pill">ÉCLAIR • PARIS</span>
                  <span className="detail-order__stock-pill">
                    {(product.stockText || 'CÒN 8 CHIẾC').toUpperCase()}
                  </span>
                </div>

                <h1 className="detail-order__title" data-node-id="1001:1308">
                  {product.nameLines.map((line) => (
                    <span key={line}>{line}</span>
                  ))}
                </h1>

                <p className="detail-order__desc" data-node-id="1001:1309">
                  {product.detailDescription}
                </p>

                <div className="detail-order__flavor-pills" data-node-id="1001:1345">
                  <span className="detail-order__flavor-pill">70% GUANAJA</span>
                  <span className="detail-order__flavor-pill detail-order__flavor-pill--wide">
                    <span>ĐỘ NGỌT VỪA</span>
                    <span className="detail-order__sweet-dots" aria-hidden="true">
                      <span className="detail-order__sweet-dot" />
                      <span className="detail-order__sweet-dot" />
                      <span className="detail-order__sweet-dot detail-order__sweet-dot--empty" />
                    </span>
                  </span>
                </div>

                <div className="detail-order__price-row" data-node-id="1001:1310">
                  <strong className="detail-order__price">
                    {formatCurrencyVND(activePrice)}
                  </strong>
                  <span className="detail-order__unit">{unitSuffix}</span>
                </div>

                <div className="detail-order__divider" />

                <div className="detail-order__packs" data-node-id="1001:1314">
                  <span className="detail-order__packs-label">CHỌN QUY CÁCH</span>
                  <div className="detail-order__packs-row">
                    {(['1 CÁI', 'HỘP 4', 'HỘP 6'] as PackKey[]).map((pack) => (
                      <button
                        key={pack}
                        type="button"
                        onClick={() => setSelectedPack(pack)}
                        className={`detail-order__pack-btn ${
                          selectedPack === pack ? 'detail-order__pack-btn--active' : ''
                        }`}
                      >
                        {pack}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="detail-order__action-row" data-node-id="1001:1323">
                  <div className="detail-order__qty-box" data-node-id="1001:1324">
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
                    onClick={() => addToCart(product, quantity, selectedPack, activePrice)}
                    data-node-id="1001:1335"
                  >
                    <img src={ASSETS.iconDetailBag} alt="" className="svg-native" />
                    <span>THÊM VÀO GIỎ</span>
                  </button>
                </div>

                <button
                  type="button"
                  className="detail-order__buy-now interactive-pill"
                  onClick={() => {
                    addToCart(product, quantity, selectedPack, activePrice);
                    openCart();
                  }}
                  data-node-id="1001:1340"
                >
                  {'MUA NGAY  →'}
                </button>

                <div className="detail-order__delivery-note" data-node-id="1001:1342">
                  <strong>Giao tận nơi hoặc nhận tại cửa hàng</strong>
                  <p>Chọn địa chỉ và thời gian nhận khi thanh toán.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* BA CAM KẾT TỪ BẾP BÁNH (1001:1246) */}
        <section className="detail-commitments" data-node-id="1001:1246">
          <div className="section-inner-1440">
            <div className="detail-commitments__bar" data-node-id="1001:1350">
              <div className="detail-commitments__item">
                <strong>01</strong>
                <div>
                  <h4>NƯỚNG THỦ CÔNG</h4>
                  <p>Từng mẻ nhỏ, mỗi ngày</p>
                </div>
              </div>

              <div className="detail-commitments__item">
                <strong>02</strong>
                <div>
                  <h4>NGUYÊN LIỆU TUYỂN CHỌN</h4>
                  <p>Bơ Pháp &amp; cacao Grand Cru</p>
                </div>
              </div>

              <div className="detail-commitments__item">
                <strong>03</strong>
                <div>
                  <h4>GÓI GHÉM CHỈN CHU</h4>
                  <p>Cho mình hay người thương</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CÂU CHUYỆN VỊ & THÔNG TIN SẢN PHẨM (1001:1247) */}
        <section className="detail-specs" data-node-id="1001:1247">
          <div className="section-inner-1440">
            <div className="detail-specs__grid" data-node-id="1001:1366">
              <div className="detail-specs__left" data-node-id="1001:1367">
                <span className="detail-specs__eyebrow">TỪ BẾP BÁNH ECLERO</span>
                <h2 className="detail-specs__headline">
                  <span>GIÒN TAN.</span>
                  <span>MƯỢT MÀ.</span>
                  <span>ĐẬM VỊ CACAO.</span>
                </h2>
                <p className="detail-specs__body">
                  Một phiên bản cổ điển dành cho người mê sô-cô-la. Lớp vỏ giòn nhẹ mở đầu, kem
                  Guanaja mềm mượt theo sau, để lại dư vị cacao đậm và chút ngọt vừa vặn.
                </p>
                <p className="detail-specs__script">
                  Thêm một tách cà phê, trọn một buổi chiều.
                </p>
              </div>

              <div className="detail-specs__right" data-node-id="1001:1372">
                <div className="detail-specs__block">
                  <div className="detail-specs__block-title">
                    <span>01</span>
                    <h3>KẾT CẤU &amp; HƯƠNG VỊ</h3>
                  </div>
                  <p>
                    Vỏ su nướng giòn hai lửa, nhân kem sô-cô-la đen 70% Guanaja và lớp tráng gương
                    cacao Grand Cru. Vị ngọt vừa, hậu vị cacao đậm.
                  </p>
                </div>

                <div className="detail-specs__block">
                  <div className="detail-specs__block-title">
                    <span>02</span>
                    <h3>THÀNH PHẦN NỔI BẬT</h3>
                  </div>
                  <p>
                    Sô-cô-la Valrhona, bơ Pháp và kem custard. Có chứa lúa mì, trứng và sữa; vui
                    lòng báo cho tiệm nếu bạn có dị ứng thực phẩm.
                  </p>
                </div>

                <div className="detail-specs__block">
                  <div className="detail-specs__block-title">
                    <span>03</span>
                    <h3>BẢO QUẢN &amp; THƯỞNG THỨC</h3>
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

        {/* BANNER NGUYÊN LIỆU ĐỎ CRIMSON (1001:1248) */}
        <section className="detail-ingredient" data-node-id="1001:1248">
          <div className="section-inner-1440">
            <div className="detail-ingredient__card" data-node-id="1001:1391">
              <div className="detail-ingredient__left" data-node-id="1001:1392">
                <span className="detail-ingredient__eyebrow">
                  KHÔNG ĐƯỜNG TẮT. CHỈ CÓ TÂM HUYẾT.
                </span>
                <h2 className="detail-ingredient__headline">
                  <span>ĐẮNG MỘT CHÚT.</span>
                  <span>THƯƠNG RẤT NHIỀU.</span>
                </h2>
                <p className="detail-ingredient__body">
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

              <div className="detail-ingredient__photo-wrap" data-node-id="1001:1403">
                <img src={ASSETS.detailNormandyButter} alt="Bơ tươi Normandy" />
                <div className="detail-ingredient__photo-pill">
                  <span>BƠ TƯƠI NORMANDY • THƠM NGẬY TỪ NGUYÊN BẢN</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CÓ THỂ BẠN CŨNG THÍCH (1001:1249) */}
        <section className="detail-related" data-node-id="1001:1249">
          <div className="section-inner-1440 detail-related__inner">
            <div className="detail-related__header" data-node-id="1001:1406">
              <div>
                <span className="detail-related__eyebrow">THÊM MỘT VỊ, THÊM MỘT NIỀM VUI</span>
                <h2 className="detail-related__title">CÓ THỂ BẠN CŨNG THÍCH</h2>
              </div>

              <Link to="/san-pham" className="detail-related__viewall">
                <span>XEM THỰC ĐƠN</span>
                <img src={ASSETS.iconArrowRightDark} alt="" className="svg-native" />
              </Link>
            </div>

            <div className="detail-related__grid" data-node-id="1001:1414">
              {relatedProducts.map((item) => (
                <article key={item.id} className="detail-rec-card interactive-card">
                  <Link
                    to={`/chi-tiet-san-pham/${item.slug}`}
                    className="detail-rec-card__img-wrap"
                  >
                    <img src={item.recImg || item.detailImg} alt={item.fullName} />
                  </Link>

                  <div className="detail-rec-card__body">
                    <span className="detail-rec-card__eyebrow">{item.recEyebrow}</span>
                    <Link
                      to={`/chi-tiet-san-pham/${item.slug}`}
                      className="detail-rec-card__name"
                    >
                      {item.id === 'salted-butter-caramel' ? (
                        <>
                          <span>CARAMEL</span>
                          <span>MUỐI GUÉRANDE</span>
                        </>
                      ) : item.id === 'croissant-normandy' ? (
                        <>
                          <span>CROISSANT</span>
                          <span>BƠ NORMANDY</span>
                        </>
                      ) : (
                        item.nameLines.map((l) => <span key={l}>{l}</span>)
                      )}
                    </Link>

                    <p className="detail-rec-card__desc">
                      {item.catalogSummaryLines.join(' ').replace('…', '.')}
                    </p>

                    <div className="detail-rec-card__price-row">
                      <strong>{item.priceFormatted}</strong>
                      <span>/ cái</span>
                    </div>

                    <button
                      type="button"
                      className="detail-rec-card__btn interactive-pill"
                      onClick={() => addToCart(item, 1, '1 CÁI')}
                    >
                      <span>THÊM VÀO GIỎ</span>
                      <img src={ASSETS.iconCardBagSmall} alt="" className="svg-native" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer marqueeVariant="detail" subfooterNote="french-motto" />
    </div>
  );
};
