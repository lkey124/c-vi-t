import React, { useState, useMemo, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { ASSETS } from '../data/assets';
import { ProductItem } from '../data/products';
import { useCart } from '../context/CartContext';
import './ProductsPage.css';

type CategoryKey = 'all' | 'banh-quy' | 'banh-ngot' | 'socola' | 'banh-dung-lanh' | 'hop-qua';
type SortKey = 'newest' | 'price-asc' | 'price-desc';

const CATEGORIES: Array<{ key: CategoryKey; label: string }> = [
  { key: 'all', label: 'Tất cả' },
  { key: 'banh-quy', label: 'Bánh quy' },
  { key: 'banh-ngot', label: 'Bánh ngọt' },
  { key: 'socola', label: 'Socola' },
  { key: 'banh-dung-lanh', label: 'Bánh dùng lạnh' },
];

export const ProductsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const rawCat = searchParams.get('cat') || 'all';
  const validKeys: CategoryKey[] = ['all', 'banh-quy', 'banh-ngot', 'socola', 'banh-dung-lanh', 'hop-qua'];
  const initialCat: CategoryKey = validKeys.includes(rawCat as CategoryKey)
    ? (rawCat as CategoryKey)
    : 'all';

  const { products, addToCart } = useCart();
  const [activeCategory, setActiveCategory] = useState<CategoryKey>(initialCat);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortKey>('newest');
  const [sortOpen, setSortOpen] = useState(false);
  const [catOpen, setCatOpen] = useState(true);
  const [giftOpen, setGiftOpen] = useState(initialCat === 'hop-qua');
  const [selectedPriceRange, setSelectedPriceRange] = useState<'all' | 'under-60' | 'from-60'>('all');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [cardQuantities, setCardQuantities] = useState<Record<string, number>>({});

  useEffect(() => {
    const paramCat = searchParams.get('cat') || 'all';
    const nextCat: CategoryKey = validKeys.includes(paramCat as CategoryKey)
      ? (paramCat as CategoryKey)
      : 'all';
    setActiveCategory(nextCat);
    if (nextCat === 'hop-qua') setGiftOpen(true);
  }, [searchParams]);

  const getQty = (key: string) => cardQuantities[key] ?? 1;
  const adjustQty = (key: string, delta: number) => {
    setCardQuantities((prev) => ({
      ...prev,
      [key]: Math.max(1, (prev[key] ?? 1) + delta),
    }));
  };

  const handleCategorySelect = (cat: CategoryKey) => {
    setActiveCategory(cat);
    if (cat === 'all') {
      setSearchParams({});
    } else {
      setSearchParams({ cat });
    }
  };

  const filteredProducts = useMemo(() => {
    const isDefaultView =
      activeCategory === 'all' && !searchQuery.trim() && selectedPriceRange === 'all';

    // Mặc định hiển thị đúng 9 sản phẩm chính trên Figma 1245:1280; khi lọc hoặc tìm kiếm thì mở rộng toàn bộ danh sách
    let baseList = isDefaultView
      ? products.filter((p) => p.isCatalogMain)
      : products;

    if (baseList.length === 0) baseList = products;

    let list = baseList.filter((product) => {
      if (activeCategory !== 'all') {
        const matchPrimary = product.category === activeCategory;
        const matchExtra = product.extraCategories?.includes(activeCategory);
        if (!matchPrimary && !matchExtra) return false;
      }
      if (selectedPriceRange === 'under-60' && product.price >= 60000) {
        return false;
      }
      if (selectedPriceRange === 'from-60' && product.price < 60000) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          product.fullName.toLowerCase().includes(q) ||
          product.catalogSummary.toLowerCase().includes(q) ||
          product.detailDescription.toLowerCase().includes(q)
        );
      }
      return true;
    });

    if (sortBy === 'price-asc') {
      list = [...list].sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      list = [...list].sort((a, b) => b.price - a.price);
    } else {
      list = [...list].sort((a, b) => a.sortOrder - b.sortOrder);
    }
    return list;
  }, [products, activeCategory, selectedPriceRange, searchQuery, sortBy]);

  const sortLabel =
    sortBy === 'price-asc'
      ? 'SẮP XẾP: GIÁ THẤP ĐẾN CAO'
      : sortBy === 'price-desc'
        ? 'SẮP XẾP: GIÁ CAO ĐẾN THẤP'
        : 'SẮP XẾP: MỚI RA LÒ NHẤT';

  const handleAddCard = (product: ProductItem) => {
    const unitTag = product.unitLabel.includes('hộp') ? '1 HỘP' : '1 CÁI';
    addToCart(product, getQty(product.slug), unitTag);
  };

  return (
    <div className="page-shell products-page" data-node-id="1245:1280">
      <Header />

      <main className="products-main">
        <div className="products-canvas">
          {/* Đường dẫn trang */}
          <nav className="products-breadcrumb" aria-label="Đường dẫn">
            <Link to="/">Trang chủ</Link>
            <span>/</span>
            <span>Sản phẩm</span>
          </nav>

          {/* Tiêu đề & Thanh sắp xếp */}
          <div className="products-top-bar">
            <h1 className="products-heading">Tất cả sản phẩm</h1>

            <div className="products-toolbar-actions">
              <button
                type="button"
                className="products-mobile-filter-btn"
                onClick={() => setMobileFilterOpen((v) => !v)}
              >
                <span>Bộ lọc danh mục</span>
                <span>{mobileFilterOpen ? '−' : '+'}</span>
              </button>

              <div className="products-sort-wrap">
                <button
                  type="button"
                  className="products-sort-pill"
                  onClick={() => setSortOpen((v) => !v)}
                >
                  <span>{sortLabel}</span>
                  <img src={ASSETS.iconSortChevronDown} alt="" className="svg-native" />
                </button>

                {sortOpen && (
                  <div className="products-sort-menu">
                    <button
                      type="button"
                      className={sortBy === 'newest' ? 'is-active' : ''}
                      onClick={() => {
                        setSortBy('newest');
                        setSortOpen(false);
                      }}
                    >
                      Mới ra lò nhất
                    </button>
                    <button
                      type="button"
                      className={sortBy === 'price-asc' ? 'is-active' : ''}
                      onClick={() => {
                        setSortBy('price-asc');
                        setSortOpen(false);
                      }}
                    >
                      Giá: Thấp đến cao
                    </button>
                    <button
                      type="button"
                      className={sortBy === 'price-desc' ? 'is-active' : ''}
                      onClick={() => {
                        setSortBy('price-desc');
                        setSortOpen(false);
                      }}
                    >
                      Giá: Cao đến thấp
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Bố cục chính: Cột lọc 270px + Gap 48px + Lưới 3 cột 882px = 1200px */}
          <div className="products-layout">
            <aside className={`products-sidebar ${mobileFilterOpen ? 'is-open' : ''}`}>
              {/* Ô tìm kiếm */}
              <div className="products-search-box">
                <img src={ASSETS.iconSearchMagnifier} alt="" className="svg-native" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tìm kiếm sản phẩm"
                  aria-label="Tìm kiếm sản phẩm"
                />
              </div>

              {/* Nhóm Danh mục */}
              <div className="products-filter-section">
                <button
                  type="button"
                  className="products-filter-heading"
                  onClick={() => setCatOpen((v) => !v)}
                >
                  <span>Danh mục</span>
                  <img
                    src={ASSETS.iconFilterChevronUp}
                    alt=""
                    className={`svg-native products-chevron ${catOpen ? 'is-up' : ''}`}
                  />
                </button>

                <div className="products-filter-divider" />

                {catOpen && (
                  <div className="products-category-list">
                    {CATEGORIES.map((cat) => (
                      <button
                        key={cat.key}
                        type="button"
                        onClick={() => handleCategorySelect(cat.key)}
                        className={`products-category-btn ${activeCategory === cat.key ? 'is-active' : ''}`}
                      >
                        {cat.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="products-filter-divider" />

              {/* Nhóm Hộp quà (khớp Figma 1245:1280) */}
              <div className="products-accordion-block">
                <button
                  type="button"
                  className="products-accordion-trigger"
                  onClick={() => setGiftOpen((v) => !v)}
                >
                  <span>Hộp quà</span>
                  <img
                    src={ASSETS.iconFilterChevronDown}
                    alt=""
                    className={`svg-native products-chevron ${giftOpen ? 'is-up' : ''}`}
                  />
                </button>
                {giftOpen && (
                  <div className="products-accordion-options">
                    <button
                      type="button"
                      className={activeCategory === 'hop-qua' ? 'is-selected' : ''}
                      onClick={() => handleCategorySelect('hop-qua')}
                    >
                      Bộ sưu tập Hộp quà Đoàn Viên &amp; Tứ Nguyệt
                    </button>
                    <button
                      type="button"
                      className={selectedPriceRange === 'under-60' ? 'is-selected' : ''}
                      onClick={() =>
                        setSelectedPriceRange((prev) => (prev === 'under-60' ? 'all' : 'under-60'))
                      }
                    >
                      Mức giá: Dưới 60.000đ
                    </button>
                    <button
                      type="button"
                      className={selectedPriceRange === 'from-60' ? 'is-selected' : ''}
                      onClick={() =>
                        setSelectedPriceRange((prev) => (prev === 'from-60' ? 'all' : 'from-60'))
                      }
                    >
                      Mức giá: Từ 60.000đ trở lên
                    </button>
                  </div>
                )}
              </div>

              <div className="products-filter-divider" />
            </aside>

            {/* Khu vực lưới 3 cột */}
            <div className="products-results">
              {filteredProducts.length === 0 ? (
                <div className="products-empty">
                  <p>Không tìm thấy loại bánh phù hợp với bộ lọc đã chọn.</p>
                  <button
                    type="button"
                    className="products-reset-btn"
                    onClick={() => {
                      handleCategorySelect('all');
                      setSelectedPriceRange('all');
                      setSearchQuery('');
                    }}
                  >
                    Xóa bộ lọc
                  </button>
                </div>
              ) : (
                <div className="products-grid">
                  {filteredProducts.map((product) => {
                    const qty = getQty(product.slug);
                    return (
                      <article key={product.slug} className="catalog-card interactive-card">
                        <div className="catalog-card__top">
                          <Link
                            to={`/chi-tiet-san-pham/${product.slug}`}
                            className="catalog-card__photo"
                          >
                            <img src={product.catalogImg} alt={product.fullName} />
                          </Link>

                          <Link
                            to={`/chi-tiet-san-pham/${product.slug}`}
                            className="catalog-card__title"
                          >
                            {product.nameLines.map((ln) => (
                              <span key={ln}>{ln}</span>
                            ))}
                          </Link>

                          <p className="catalog-card__desc">{product.catalogSummary}</p>
                        </div>

                        <div className="catalog-card__bottom">
                          <div className="catalog-card__price-row">
                            <div className="catalog-card__price-col">
                              <span className="catalog-card__price-label">GIÁ LẺ</span>
                              <div className="catalog-card__price-line">
                                <strong className="catalog-card__price">
                                  {product.priceFormatted}
                                </strong>
                                <span className="catalog-card__unit">{product.unitLabel}</span>
                              </div>
                            </div>

                            <div className="catalog-card__stepper">
                              <button
                                type="button"
                                onClick={() => adjustQty(product.slug, -1)}
                                aria-label="Giảm số lượng"
                              >
                                −
                              </button>
                              <span>{qty}</span>
                              <button
                                type="button"
                                onClick={() => adjustQty(product.slug, 1)}
                                aria-label="Tăng số lượng"
                              >
                                +
                              </button>
                            </div>
                          </div>

                          <button
                            type="button"
                            className="catalog-card__add-btn interactive-pill"
                            onClick={() => handleAddCard(product)}
                          >
                            <img src={ASSETS.iconCardShoppingBag} alt="" className="svg-native" />
                            <span>THÊM VÀO GIỎ</span>
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}

              <p className="products-count-footer">
                Hiển thị {filteredProducts.length} / {filteredProducts.length} sản phẩm
              </p>
            </div>
          </div>
        </div>
      </main>

      <Footer marqueeVariant="coviet" subfooterNote="french-motto" />
    </div>
  );
};
