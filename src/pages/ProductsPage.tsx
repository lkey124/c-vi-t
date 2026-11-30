import React, { useState, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { ASSETS } from '../data/assets';
import { CATALOG_GRID_9, ProductItem } from '../data/products';
import { useCart } from '../context/CartContext';
import './ProductsPage.css';

type CategoryKey = 'all' | 'eclair' | 'choux' | 'giftbox' | 'viennoiserie' | 'drink';
type SortKey = 'newest' | 'price-asc' | 'price-desc';

const CATEGORIES: Array<{ key: CategoryKey; label: string }> = [
  { key: 'all', label: 'Tất cả' },
  { key: 'eclair', label: 'Éclair đặc trưng' },
  { key: 'choux', label: 'Bánh choux giòn' },
  { key: 'giftbox', label: 'Hộp quà tặng (4/6/12)' },
  { key: 'viennoiserie', label: 'Bánh sừng bò & Viennoiserie' },
  { key: 'drink', label: 'Cà phê & thức uống' },
];

export const ProductsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCat = (searchParams.get('cat') as CategoryKey) || 'all';

  const { addToCart } = useCart();
  const [activeCategory, setActiveCategory] = useState<CategoryKey>(
    CATEGORIES.some((c) => c.key === initialCat) ? initialCat : 'all'
  );

  React.useEffect(() => {
    const paramCat = (searchParams.get('cat') as CategoryKey) || 'all';
    setActiveCategory(CATEGORIES.some((c) => c.key === paramCat) ? paramCat : 'all');
  }, [searchParams]);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortKey>('newest');
  const [sortOpen, setSortOpen] = useState(false);
  const [catOpen, setCatOpen] = useState(true);
  const [openExtraGroup, setOpenExtraGroup] = useState<string | null>(null);
  const [selectedFlavor, setSelectedFlavor] = useState<string>('all');
  const [selectedPriceRange, setSelectedPriceRange] = useState<string>('all');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [cardQuantities, setCardQuantities] = useState<Record<string, number>>({});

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

  const filteredEntries = useMemo(() => {
    let list = CATALOG_GRID_9.filter(({ product, extraCategory }) => {
      if (activeCategory !== 'all') {
        if (product.category !== activeCategory && extraCategory !== activeCategory) {
          return false;
        }
      }
      if (selectedFlavor !== 'all' && product.flavor !== selectedFlavor) {
        return false;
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
          product.catalogSummary.toLowerCase().includes(q)
        );
      }
      return true;
    });

    if (sortBy === 'price-asc') {
      list = [...list].sort((a, b) => a.product.price - b.product.price);
    } else if (sortBy === 'price-desc') {
      list = [...list].sort((a, b) => b.product.price - a.product.price);
    }
    return list;
  }, [activeCategory, selectedFlavor, selectedPriceRange, searchQuery, sortBy]);

  const sortLabel =
    sortBy === 'price-asc'
      ? 'SẮP XẾP: GIÁ THẤP ĐẾN CAO'
      : sortBy === 'price-desc'
        ? 'SẮP XẾP: GIÁ CAO ĐẾN THẤP'
        : 'SẮP XẾP: MỚI RA LÒ NHẤT';

  const handleAddCard = (product: ProductItem, gridKey: string) => {
    addToCart(product, getQty(gridKey), '1 CÁI');
  };

  const toggleGroup = (name: string) => {
    setOpenExtraGroup((prev) => (prev === name ? null : name));
  };

  return (
    <div className="page-shell products-page" data-node-id="1194:1802">
      <Header />

      <main className="products-main" data-node-id="1194:3935">
        <div className="products-canvas">
          {/* Đường dẫn trang */}
          <nav className="products-breadcrumb" aria-label="Đường dẫn" data-node-id="1194:3936">
            <Link to="/">Trang chủ</Link>
            <span>/</span>
            <span>Sản phẩm</span>
          </nav>

          {/* Tiêu đề & Thanh sắp xếp */}
          <div className="products-top-bar">
            <h1 className="products-heading" data-node-id="1194:3937">
              Tất cả sản phẩm
            </h1>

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
                  data-node-id="1194:3938"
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

          {/* Bố cục chính: Cột lọc 270px + Lưới 3 cột 882px */}
          <div className="products-layout">
            <aside
              className={`products-sidebar ${mobileFilterOpen ? 'is-open' : ''}`}
              data-node-id="1194:3941"
            >
              {/* Ô tìm kiếm */}
              <div className="products-search-box" data-node-id="1194:3942">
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
              <div className="products-filter-section products-filter-section--categories">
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
                  <ul className="products-category-list">
                    {CATEGORIES.map((cat) => (
                      <li key={cat.key}>
                        <button
                          type="button"
                          onClick={() => handleCategorySelect(cat.key)}
                          className={`products-category-btn ${
                            activeCategory === cat.key ? 'is-active' : ''
                          }`}
                        >
                          {cat.label}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="products-filter-divider" />

              {/* Hương vị */}
              <div className="products-accordion-block">
                <button
                  type="button"
                  className="products-accordion-trigger"
                  onClick={() => toggleGroup('flavor')}
                >
                  <span>Hương vị</span>
                  <img src={ASSETS.iconFilterChevronDown} alt="" className="svg-native" />
                </button>
                {openExtraGroup === 'flavor' && (
                  <div className="products-accordion-options">
                    {[
                      { k: 'all', l: 'Tất cả hương vị' },
                      { k: 'chocolate', l: 'Sô-cô-la Valrhona' },
                      { k: 'berry', l: 'Dâu rừng & Hoa hồng' },
                      { k: 'vanilla', l: 'Vani Tahiti' },
                      { k: 'caramel', l: 'Caramel muối biển' },
                      { k: 'butter', l: 'Bơ tươi Normandy' },
                    ].map((opt) => (
                      <button
                        key={opt.k}
                        type="button"
                        className={selectedFlavor === opt.k ? 'is-selected' : ''}
                        onClick={() => setSelectedFlavor(opt.k)}
                      >
                        {opt.l}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <div className="products-filter-divider" />

              {/* Khoảng giá */}
              <div className="products-accordion-block">
                <button
                  type="button"
                  className="products-accordion-trigger"
                  onClick={() => toggleGroup('price')}
                >
                  <span>Khoảng giá</span>
                  <img src={ASSETS.iconFilterChevronDown} alt="" className="svg-native" />
                </button>
                {openExtraGroup === 'price' && (
                  <div className="products-accordion-options">
                    {[
                      { k: 'all', l: 'Mọi mức giá' },
                      { k: 'under-60', l: 'Dưới 60.000đ' },
                      { k: 'from-60', l: 'Từ 60.000đ trở lên' },
                    ].map((opt) => (
                      <button
                        key={opt.k}
                        type="button"
                        className={selectedPriceRange === opt.k ? 'is-selected' : ''}
                        onClick={() => setSelectedPriceRange(opt.k)}
                      >
                        {opt.l}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <div className="products-filter-divider" />

              {/* Thành phần */}
              <div className="products-accordion-block">
                <button
                  type="button"
                  className="products-accordion-trigger"
                  onClick={() => toggleGroup('ingredient')}
                >
                  <span>Thành phần</span>
                  <img src={ASSETS.iconFilterChevronDown} alt="" className="svg-native" />
                </button>
                {openExtraGroup === 'ingredient' && (
                  <div className="products-accordion-note">
                    Bơ Pháp AOP 84%, sô-cô-la Guanaja 70%, trái vani Tahiti tự nhiên.
                  </div>
                )}
              </div>
              <div className="products-filter-divider" />

              {/* Mới ra lò hôm nay */}
              <div className="products-accordion-block">
                <button
                  type="button"
                  className="products-accordion-trigger"
                  onClick={() => toggleGroup('fresh')}
                >
                  <span>Mới ra lò hôm nay</span>
                  <img src={ASSETS.iconFilterChevronDown} alt="" className="svg-native" />
                </button>
                {openExtraGroup === 'fresh' && (
                  <div className="products-accordion-note">
                    Toàn bộ 9 mẻ bánh đều được nướng tươi mỗi 4 giờ trong ngày.
                  </div>
                )}
              </div>
              <div className="products-filter-divider" />
            </aside>

            {/* Lưới 3 cột sản phẩm */}
            <div className="products-grid-area">
              {filteredEntries.length === 0 ? (
                <div className="products-empty">
                  <p>Không tìm thấy vị bánh phù hợp với bộ lọc hiện tại.</p>
                  <button
                    type="button"
                    className="products-reset-btn"
                    onClick={() => {
                      handleCategorySelect('all');
                      setSelectedFlavor('all');
                      setSelectedPriceRange('all');
                      setSearchQuery('');
                    }}
                  >
                    Xóa bộ lọc
                  </button>
                </div>
              ) : (
                <div className="products-grid" data-node-id="1194:3973">
                  {filteredEntries.map(({ gridKey, product }) => {
                    const qty = getQty(gridKey);
                    return (
                      <article
                        key={gridKey}
                        className="catalog-card interactive-card"
                      >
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
                            {product.fullName}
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
                                <span className="catalog-card__unit">/ cái</span>
                              </div>
                            </div>

                            <div className="catalog-card__stepper">
                              <button
                                type="button"
                                onClick={() => adjustQty(gridKey, -1)}
                                aria-label="Giảm số lượng"
                              >
                                -
                              </button>
                              <span>{qty}</span>
                              <button
                                type="button"
                                onClick={() => adjustQty(gridKey, 1)}
                                aria-label="Tăng số lượng"
                              >
                                +
                              </button>
                            </div>
                          </div>

                          <button
                            type="button"
                            className="catalog-card__add-btn interactive-pill"
                            onClick={() => handleAddCard(product, gridKey)}
                          >
                            <span>THÊM VÀO GIỎ</span>
                            <img
                              src={ASSETS.iconCardShoppingBag}
                              alt=""
                              className="svg-native"
                            />
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <p className="products-count-footer" data-node-id="1194:4229">
            Hiển thị {filteredEntries.length} / 9 sản phẩm
          </p>
        </div>
      </main>

      <Footer marqueeVariant="products" subfooterNote="french-motto" />
    </div>
  );
};
