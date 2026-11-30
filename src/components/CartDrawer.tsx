import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { formatCurrencyVND } from '../data/products';
import { ASSETS } from '../data/assets';
import './CartDrawer.css';

export const CartDrawer: React.FC = () => {
  const {
    products,
    items,
    totalCount,
    totalAmount,
    isCartOpen,
    isSearchOpen,
    closeCart,
    closeSearch,
    openSearch,
    updateQuantity,
    removeItem,
  } = useCart();

  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  // Hỗ trợ phím tắt ⌘K / Ctrl+K mở tìm kiếm và ESC đóng Overlay
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        openSearch();
      } else if (e.key === 'Escape') {
        closeCart();
        closeSearch();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [openSearch, closeCart, closeSearch]);

  const filteredProducts = products.filter((p) => {
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return (
      p.fullName.toLowerCase().includes(q) ||
      p.shortSummary.toLowerCase().includes(q) ||
      p.detailDescription.toLowerCase().includes(q) ||
      p.categoryLabel.toLowerCase().includes(q)
    );
  });

  return (
    <>
      {/* 1. Giỏ hàng — Overlay dùng chung (Node 1255:2261 — rộng 480px) */}
      {isCartOpen && (
        <div className="modal-backdrop modal-backdrop--drawer" onClick={closeCart}>
          <aside
            className="cart-drawer"
            data-node-id="1255:2261"
            onClick={(e) => e.stopPropagation()}
            aria-label="Giỏ hàng của bạn"
          >
            <div className="cart-drawer__header">
              <div>
                <p className="cart-drawer__eyebrow">TIỆM BÁNH CỔ VIỆT</p>
                <h3 className="cart-drawer__title">GIỎ HÀNG ({totalCount})</h3>
              </div>
              <button
                type="button"
                className="cart-drawer__close"
                onClick={closeCart}
                aria-label="Đóng giỏ hàng"
              >
                ✕
              </button>
            </div>

            <div className="cart-drawer__body">
              {items.length === 0 ? (
                <div className="cart-drawer__empty">
                  <p>Giỏ hàng của bạn hiện đang trống.</p>
                  <button
                    type="button"
                    className="cart-drawer__explore-btn"
                    onClick={() => {
                      closeCart();
                      navigate('/san-pham');
                    }}
                  >
                    KHÁM PHÁ SẢN PHẨM →
                  </button>
                </div>
              ) : (
                items.map((entry) => (
                  <div key={entry.key} className="cart-drawer__item">
                    <img
                      src={entry.product.catalogImg}
                      alt={entry.product.fullName}
                      className="cart-drawer__item-img"
                    />
                    <div className="cart-drawer__item-info">
                      <div className="cart-drawer__item-top">
                        <h4>{entry.product.fullName}</h4>
                        <button
                          type="button"
                          className="cart-drawer__remove"
                          onClick={() => removeItem(entry.key)}
                          aria-label={`Xóa ${entry.product.fullName}`}
                        >
                          Xóa
                        </button>
                      </div>
                      <span className="cart-drawer__item-pack">
                        {formatCurrencyVND(entry.unitPrice)} / cái
                      </span>
                      <div className="cart-drawer__item-bottom">
                        <span className="cart-drawer__item-price">
                          {formatCurrencyVND(entry.unitPrice * entry.quantity)}
                        </span>
                        <div className="cart-drawer__stepper">
                          <button
                            type="button"
                            onClick={() => updateQuantity(entry.key, -1)}
                            aria-label="Giảm số lượng"
                          >
                            −
                          </button>
                          <span>{entry.quantity}</span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(entry.key, 1)}
                            aria-label="Tăng số lượng"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {items.length > 0 && (
              <div className="cart-drawer__footer">
                <div className="cart-drawer__summary-row">
                  <span>Tạm tính ({totalCount} sản phẩm)</span>
                  <strong>{formatCurrencyVND(totalAmount)}</strong>
                </div>
                <div className="cart-drawer__footer-actions">
                  <button
                    type="button"
                    className="cart-drawer__checkout-btn interactive-pill"
                    onClick={() => {
                      closeCart();
                      navigate('/thanh-toan');
                    }}
                  >
                    TIẾN HÀNH THANH TOÁN • {formatCurrencyVND(totalAmount)}
                  </button>
                  <button
                    type="button"
                    className="cart-drawer__pickup-btn"
                    onClick={() => {
                      closeCart();
                      navigate('/nhan-tai-cua-hang');
                    }}
                  >
                    Hoặc đặt nhận trực tiếp tại cửa hàng →
                  </button>
                </div>
              </div>
            )}
          </aside>
        </div>
      )}

      {/* 2. Tìm kiếm — Overlay dùng chung (Node 1292:3642 — rộng 1016px) */}
      {isSearchOpen && (
        <div className="modal-backdrop modal-backdrop--center" onClick={closeSearch}>
          <div
            className="search-dialog"
            data-node-id="1292:3642"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-label="Tìm kiếm bánh Cổ Việt"
          >
            <div className="search-dialog__input-row">
              <img src={ASSETS.iconSearchMagnifier} alt="" className="svg-native search-dialog__icon" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Tìm kiếm vị bánh, nguyên liệu (hạnh nhân, cacao, tiramisu, hộp quà)..."
              />
              <button type="button" className="search-dialog__esc" onClick={closeSearch}>
                ESC
              </button>
            </div>

            <div className="search-dialog__results">
              {filteredProducts.length === 0 ? (
                <div className="search-dialog__empty">
                  Không tìm thấy sản phẩm phù hợp với từ khóa &ldquo;{query}&rdquo;.
                </div>
              ) : (
                filteredProducts.map((item) => (
                  <button
                    key={item.slug}
                    type="button"
                    className="search-dialog__result-row"
                    onClick={() => {
                      closeSearch();
                      navigate(`/chi-tiet-san-pham/${item.slug}`);
                    }}
                  >
                    <img src={item.catalogImg} alt={item.fullName} />
                    <div className="search-dialog__result-text">
                      <strong>{item.fullName}</strong>
                      <span>{item.detailDescription}</span>
                    </div>
                    <span className="search-dialog__result-price">{item.priceFormatted}</span>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
