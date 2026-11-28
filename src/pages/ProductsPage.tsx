import React, { useState, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Header } from '../components/Header';
import { HeroCoViet } from '../components/HeroCoViet';
import { Footer } from '../components/Footer';
import { ASSETS } from '../data/assets';
import { PRODUCTS, ProductItem, formatCurrencyVND } from '../data/products';
import { useCart } from '../context/CartContext';
import './ProductsPage.css';

type CategoryKey = 'all' | 'eclair' | 'choux' | 'giftbox' | 'viennoiserie' | 'drinks';

export const ProductsPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialCat = (searchParams.get('cat') as CategoryKey) || 'all';

  const { addToCart, openSearch, showToast } = useCart();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<CategoryKey>(initialCat);
  const [sortOrder, setSortOrder] = useState<'fresh' | 'price-asc' | 'price-desc'>('fresh');
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [selectedPacks, setSelectedPacks] = useState<Record<string, string>>({});

  const getQty = (id: string) => quantities[id] ?? 1;
  const changeQty = (id: string, delta: number) => {
    setQuantities((prev) => ({
      ...prev,
      [id]: Math.max(1, (prev[id] ?? 1) + delta),
    }));
  };

  const getPack = (product: ProductItem) =>
    selectedPacks[product.id] ?? (product.packOptions?.[0] || '1 Cái');

  const getPackMultiplier = (pack: string): number => {
    if (pack.includes('Combo 3')) return 2.85;
    if (pack.includes('Hộp 4')) return 3.8;
    if (pack.includes('Hộp 6')) return 5.6;
    if (pack.includes('Hộp 8')) return 7.4;
    return 1;
  };

  const filterList = (list: ProductItem[]) => {
    let result = list.filter((p) => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const match =
          p.fullName.toLowerCase().includes(q) ||
          p.catalogSummaryLines.join(' ').toLowerCase().includes(q) ||
          p.badgeText.toLowerCase().includes(q);
        if (!match) return false;
      }
      if (activeCategory === 'all' || activeCategory === 'giftbox' || activeCategory === 'drinks') {
        return true;
      }
      return p.category === activeCategory;
    });

    if (sortOrder === 'price-asc') {
      result = [...result].sort((a, b) => a.price - b.price);
    } else if (sortOrder === 'price-desc') {
      result = [...result].sort((a, b) => b.price - a.price);
    }
    return result;
  };

  const eclairProducts = useMemo(() => filterList(PRODUCTS.slice(0, 4)), [
    searchQuery,
    activeCategory,
    sortOrder,
  ]);

  const viennoiserieProducts = useMemo(() => filterList(PRODUCTS.slice(4, 8)), [
    searchQuery,
    activeCategory,
    sortOrder,
  ]);

  const cycleSortOrder = () => {
    setSortOrder((prev) =>
      prev === 'fresh' ? 'price-asc' : prev === 'price-asc' ? 'price-desc' : 'fresh'
    );
  };

  const sortLabel =
    sortOrder === 'fresh'
      ? 'SẮP XẾP: MỚI RA LÒ NHẤT'
      : sortOrder === 'price-asc'
        ? 'SẮP XẾP: GIÁ THẤP ĐẾN CAO'
        : 'SẮP XẾP: GIÁ CAO ĐẾN THẤP';

  return (
    <div className="page-shell" data-node-id="950:3754">
      <Header variant="logo-emblem" />

      <main>
        {/* HERO — Vẹn vị đoàn viên (1025:1310) */}
        <HeroCoViet variant="products" />

        {/* THANH TÌM KIẾM & LỌC MÓN — ECLERO (950:3837) */}
        <section id="bo-suu-tap-banh" className="prod-filter-wrap">
          <div className="section-inner-1440">
            <div className="prod-filter" data-node-id="950:3837">
              {/* Hàng trên: Tìm kiếm + Lọc mẻ mới + Sắp xếp */}
              <div className="prod-filter__top-row" data-node-id="1003:1273">
                <div className="prod-filter__search-box" data-node-id="1003:1274">
                  <img src={ASSETS.iconSearchMagnifier} alt="" className="svg-native" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Tìm kiếm vị bánh, nguyên liệu (vani, bơ, chocolate)..."
                    aria-label="Tìm kiếm vị bánh và nguyên liệu"
                  />
                  <button
                    type="button"
                    className="prod-filter__kbd"
                    onClick={openSearch}
                    title="Mở hộp thoại tìm kiếm nhanh"
                  >
                    ⌘K
                  </button>
                </div>

                <button
                  type="button"
                  className="prod-filter__pill-select"
                  onClick={() => {
                    setActiveCategory('all');
                    showToast('Đang hiển thị các mẻ bánh nướng mới trong ngày hôm nay');
                  }}
                  data-node-id="1003:1281"
                >
                  <img src={ASSETS.iconFreshDot} alt="" className="svg-native" />
                  <span>MỚI RA LÒ HÔM NAY</span>
                  <img src={ASSETS.iconArrowDown} alt="" className="svg-native" />
                </button>

                <button
                  type="button"
                  className="prod-filter__pill-select prod-filter__pill-select--sort"
                  onClick={cycleSortOrder}
                  data-node-id="1003:1286"
                >
                  <span>{sortLabel}</span>
                  <img src={ASSETS.iconArrowDown} alt="" className="svg-native" />
                </button>
              </div>

              {/* Hàng dưới: 6 danh mục bánh và thức uống */}
              <div className="prod-filter__categories" data-node-id="1003:1290">
                <button
                  type="button"
                  onClick={() => setActiveCategory('all')}
                  className={`prod-cat-btn prod-cat-btn--w124 ${
                    activeCategory === 'all' ? 'prod-cat-btn--active' : ''
                  }`}
                >
                  <span>TẤT CẢ</span>
                  <span className="prod-cat-btn__count">18</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveCategory('eclair')}
                  className={`prod-cat-btn prod-cat-btn--w164 ${
                    activeCategory === 'eclair' ? 'prod-cat-btn--active' : ''
                  }`}
                >
                  <span className="prod-cat-btn__lines">
                    <span>ÉCLAIR</span>
                    <span>ĐẶC TRƯNG</span>
                  </span>
                  <span className="prod-cat-btn__count">8</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveCategory('choux')}
                  className={`prod-cat-btn prod-cat-btn--w164 ${
                    activeCategory === 'choux' ? 'prod-cat-btn--active' : ''
                  }`}
                >
                  <span className="prod-cat-btn__lines">
                    <span>BÁNH CHOUX</span>
                    <span>GIÒN</span>
                  </span>
                  <span className="prod-cat-btn__count">4</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setActiveCategory('giftbox');
                    document.getElementById('tu-phoi-hop-6')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className={`prod-cat-btn prod-cat-btn--w176 ${
                    activeCategory === 'giftbox' ? 'prod-cat-btn--active' : ''
                  }`}
                >
                  <span className="prod-cat-btn__lines">
                    <span>HỘP QUÀ TẶNG</span>
                    <span>(4/6/12)</span>
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveCategory('viennoiserie')}
                  className={`prod-cat-btn prod-cat-btn--w210 ${
                    activeCategory === 'viennoiserie' ? 'prod-cat-btn--active' : ''
                  }`}
                >
                  <span className="prod-cat-btn__lines">
                    <span>BÁNH SỪNG BÒ &amp;</span>
                    <span>VIENNOISERIE</span>
                  </span>
                  <span className="prod-cat-btn__count">4</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setActiveCategory('all');
                    showToast('Thực đơn cà phê specialty dùng kèm bánh có phục vụ trực tiếp tại quầy.');
                  }}
                  className="prod-cat-btn prod-cat-btn--w122"
                >
                  <span className="prod-cat-btn__lines">
                    <span>CÀ PHÊ &amp;</span>
                    <span>THỨC UỐNG</span>
                  </span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION HỘP QUÀ — Tự Phối Hộp 6 Bánh Theo Vị Bạn Thích (950:3890) */}
        <section id="tu-phoi-hop-6" className="prod-custombox" data-node-id="950:3890">
          <div className="section-inner-1440">
            <div className="prod-custombox__card" data-node-id="950:3891">
              <div className="prod-custombox__grid" data-node-id="950:3894">
                <div className="prod-custombox__left" data-node-id="950:3895">
                  <div className="prod-custombox__photo-frame" data-node-id="950:3896">
                    <div className="prod-custombox__photo-viewport">
                      <img
                        src={ASSETS.prodBox6}
                        alt="Hộp quà bánh su kem Pháp thượng hạng"
                        className="prod-custombox__photo-img"
                      />
                    </div>
                  </div>
                  <div className="prod-custombox__sticker-wrap">
                    <div className="prod-custombox__sticker">
                      <span className="prod-custombox__sticker-heart">♥</span>
                      <span className="prod-custombox__sticker-text">100% BƠ TƯƠI NORMANDY</span>
                    </div>
                  </div>
                </div>

                <div className="prod-custombox__right" data-node-id="950:3913">
                  <div className="prod-custombox__top-spacer" />
                  <h2 className="prod-custombox__headline" data-node-id="950:3919">
                    TỰ PHỐI HỘP 6 BÁNH{' '}
                    <span className="prod-custombox__headline-crimson">THEO VỊ BẠN THÍCH</span>
                  </h2>

                  <div className="prod-custombox__desc" data-node-id="950:3921">
                    <p>Không đường tắt, không hương liệu nhân tạo. Tùy chọn 6 vị</p>
                    <p>éclair và choux giòn rụm trong ngày, đóng hộp bảo ôn giữ</p>
                    <p>lạnh tinh tế cùng thiệp viết tay đề tặng người thương.</p>
                  </div>

                  <div className="prod-custombox__stats">
                    <div className="prod-custombox__stat">
                      <strong>84%</strong>
                      <span>Bơ tươi béo chuẩn AOP</span>
                    </div>
                    <div className="prod-custombox__stat">
                      <strong>4 Giờ</strong>
                      <span>Chu kỳ nướng mẻ mới</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="prod-custombox__cta interactive-pill"
                    onClick={() =>
                      addToCart(PRODUCTS[0], 1, 'HỘP 6 BÁNH TỰ CHỌN', 385000)
                    }
                    data-node-id="950:3932"
                  >
                    TỰ PHỐI HỘP BÁNH NGAY
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* DANH SÁCH SẢN PHẨM CHÍNH (950:3938) */}
        <section className="prod-catalog" data-node-id="950:3938">
          {/* NHÓM 1: ÉCLAIR TRUYỀN THỐNG PARIS */}
          {eclairProducts.length > 0 && (
            <div className="section-inner-1440 prod-catalog__group" data-node-id="950:3939">
              <h2 className="prod-catalog__heading">ÉCLAIR TRUYỀN THỐNG PARIS</h2>

              <div className="prod-catalog__grid">
                {eclairProducts.map((product, idx) => {
                  const qty = getQty(product.id);
                  const isCondensedPrice = idx === 3; // Sản phẩm thứ 4 dùng UTM Swiss 721 Black Condensed trong Figma
                  return (
                    <article key={product.id} className="catalog-card interactive-card">
                      <div className="catalog-card__top">
                        <Link
                          to={`/chi-tiet-san-pham/${product.slug}`}
                          className="catalog-card__photo-box"
                        >
                          <div className="catalog-card__photo-viewport">
                            <img
                              src={product.catalogImg}
                              alt={product.fullName}
                              style={{
                                width: product.cropStyle.width,
                                left: product.cropStyle.left,
                              }}
                            />
                          </div>
                          <span
                            className={`catalog-card__badge catalog-card__badge--${product.badgeTheme}`}
                          >
                            {product.badgeText}
                          </span>
                        </Link>

                        <Link
                          to={`/chi-tiet-san-pham/${product.slug}`}
                          className="catalog-card__title"
                        >
                          {product.nameLines.map((line) => (
                            <span key={line}>{line}</span>
                          ))}
                        </Link>

                        <div className="catalog-card__notes">
                          {product.catalogSummaryLines.map((line) => (
                            <p key={line}>{line}</p>
                          ))}
                        </div>
                      </div>

                      <div className="catalog-card__bottom">
                        <div className="catalog-card__price-row">
                          <div className="catalog-card__price-block">
                            <span className="catalog-card__price-label">GIÁ LẺ</span>
                            <strong
                              className={`catalog-card__price-val ${
                                isCondensedPrice ? 'catalog-card__price-val--condensed' : ''
                              }`}
                            >
                              {product.priceFormatted}
                            </strong>
                          </div>

                          <div className="catalog-card__stepper">
                            <button
                              type="button"
                              onClick={() => changeQty(product.id, -1)}
                              aria-label="Giảm số lượng"
                            >
                              -
                            </button>
                            <span>{qty}</span>
                            <button
                              type="button"
                              onClick={() => changeQty(product.id, 1)}
                              aria-label="Tăng số lượng"
                            >
                              +
                            </button>
                          </div>
                        </div>

                        <button
                          type="button"
                          className="catalog-card__add-btn interactive-pill"
                          onClick={() => addToCart(product, qty, '1 CÁI')}
                        >
                          <span>THÊM VÀO GIỎ</span>
                          <span className="catalog-card__add-heart">♥</span>
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          )}

          {/* NHÓM 2: BÁNH SỪNG BÒ & VIENNOISERIE MỚI RA LÒ */}
          {viennoiserieProducts.length > 0 && (
            <div className="section-inner-1440 prod-catalog__group" data-node-id="950:4164">
              <div className="prod-catalog__heading-wrap">
                <h2 className="prod-catalog__heading">
                  BÁNH SỪNG BÒ &amp; VIENNOISERIE MỚI RA LÒ
                </h2>
              </div>

              <div className="prod-catalog__grid">
                {viennoiserieProducts.map((product) => {
                  const qty = getQty(product.id);
                  const currentPack = getPack(product);
                  const unitPrice = Math.round(
                    (product.price * getPackMultiplier(currentPack)) / 1000
                  ) * 1000;

                  return (
                    <article
                      key={product.id}
                      className="catalog-card catalog-card--viennoiserie interactive-card"
                    >
                      <div className="catalog-card__top">
                        <div className="catalog-card__photo-box">
                          <Link
                            to={`/chi-tiet-san-pham/${product.slug}`}
                            className="catalog-card__photo-viewport"
                          >
                            <img
                              src={product.catalogImg}
                              alt={product.fullName}
                              style={{
                                width: product.cropStyle.width,
                                left: product.cropStyle.left,
                              }}
                            />
                          </Link>

                          <span
                            className={`catalog-card__badge catalog-card__badge--${product.badgeTheme}`}
                          >
                            {product.badgeText}
                          </span>

                          <Link
                            to={`/chi-tiet-san-pham/${product.slug}`}
                            className="catalog-card__quickview"
                            aria-label={`Xem chi tiết ${product.fullName}`}
                          >
                            <img src={ASSETS.iconQuickViewEye} alt="" className="svg-native" />
                          </Link>

                          {product.batchTime && (
                            <div className="catalog-card__batch-bar">
                              <span className="catalog-card__batch-fresh">
                                <span className="catalog-card__batch-dot" />
                                {product.batchTime}
                              </span>
                              <span className="catalog-card__batch-stock">
                                {product.stockText}
                              </span>
                            </div>
                          )}
                        </div>

                        {/* Nhãn hương vị nổi bật */}
                        {product.tags && (
                          <div className="catalog-card__tags">
                            {product.tags.map((t) => (
                              <span
                                key={t.text}
                                className={`catalog-card__tag catalog-card__tag--${t.variant}`}
                              >
                                {t.text}
                              </span>
                            ))}
                          </div>
                        )}

                        <Link
                          to={`/chi-tiet-san-pham/${product.slug}`}
                          className="catalog-card__title"
                        >
                          {product.nameLines.map((line) => (
                            <span key={line}>{line}</span>
                          ))}
                        </Link>

                        <div className="catalog-card__notes">
                          {product.catalogSummaryLines.map((line) => (
                            <p key={line}>{line}</p>
                          ))}
                        </div>

                        {/* Chọn quy cách đóng gói ngay trên thẻ */}
                        {product.packOptions && (
                          <div className="catalog-card__packs">
                            {product.packOptions.map((opt) => (
                              <button
                                key={opt}
                                type="button"
                                onClick={() =>
                                  setSelectedPacks((prev) => ({ ...prev, [product.id]: opt }))
                                }
                                className={`catalog-card__pack-btn ${
                                  currentPack === opt ? 'catalog-card__pack-btn--active' : ''
                                }`}
                              >
                                {opt}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="catalog-card__bottom">
                        <div className="catalog-card__price-row">
                          <div className="catalog-card__price-block">
                            <span className="catalog-card__price-label">GIÁ LẺ</span>
                            <strong className="catalog-card__price-val">
                              {formatCurrencyVND(unitPrice)}
                            </strong>
                          </div>

                          <div className="catalog-card__stepper">
                            <button
                              type="button"
                              onClick={() => changeQty(product.id, -1)}
                              aria-label="Giảm số lượng"
                            >
                              -
                            </button>
                            <span>{qty}</span>
                            <button
                              type="button"
                              onClick={() => changeQty(product.id, 1)}
                              aria-label="Tăng số lượng"
                            >
                              +
                            </button>
                          </div>
                        </div>

                        <button
                          type="button"
                          className="catalog-card__add-btn interactive-pill"
                          onClick={() =>
                            addToCart(product, qty, currentPack.toUpperCase(), unitPrice)
                          }
                        >
                          <span>THÊM VÀO GIỎ</span>
                          <span className="catalog-card__add-heart">♥</span>
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          )}
        </section>

        {/* SECTION TẤT CẢ VÌ LỚP KEM (950:4389) */}
        <section className="prod-cream" data-node-id="950:4389">
          <div className="section-inner-1440">
            <div className="home-cream__card">
              <div className="home-cream__grid">
                <div className="home-cream__left">
                  <h2 className="home-cream__headline">
                    <span>TẤT CẢ VÌ</span>
                    <span className="home-cream__headline-gold">LỚP KEM</span>
                  </h2>

                  <div className="home-cream__desc">
                    <p>Mịn màng, óng ả và được đánh tươi mỗi sáng. Sữa</p>
                    <p>tươi nguyên kem Normandy ủ chậm cùng hạt vani</p>
                    <p>tươi và ganache sô-cô-la Valrhona 70% sánh</p>
                    <p>mượt như lụa.</p>
                  </div>

                  <ul className="home-cream__bullets">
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

                <div className="home-cream__right">
                  <div className="home-cream__macro-pair">
                    <div className="home-cream__macro-frame">
                      <div className="home-cream__macro-viewport">
                        <img
                          src={ASSETS.prodMacroCustard}
                          alt="Kem trứng vani Tahiti"
                          className="home-cream__macro-img"
                        />
                      </div>
                      <span className="home-cream__macro-caption">KEM TRỨNG VANI</span>
                    </div>

                    <div className="home-cream__macro-frame">
                      <div className="home-cream__macro-viewport">
                        <img
                          src={ASSETS.prodMacroGanache}
                          alt="Bơ tươi lên men & ganache"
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
      </main>

      <Footer marqueeVariant="products" subfooterNote="french-motto" />
    </div>
  );
};
