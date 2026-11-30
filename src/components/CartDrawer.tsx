import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { PRODUCTS, formatCurrencyVND } from '../data/products';
import { ASSETS } from '../data/assets';
import './CartDrawer.css';

export const CartDrawer: React.FC = () => {
  const {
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

  // Hỗ trợ phím tắt ⌘K / Ctrl+K mở tìm kiếm nhanh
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

  const filteredProducts = PRODUCTS.filter((p) => {
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return (
      p.fullName.toLowerCase().includes(q) ||
      p.detailDescription.toLowerCase().includes(q) ||
      p.badgeText.toLowerCase().includes(q)
    );
  });

  return (
    <>
      {/* Ngăn kéo Giỏ hàng */}
      {isCartOpen && (
        <div className="modal-backdrop" onClick={closeCart}>
          <aside
            className="cart-drawer"
            onClick={(e) => e.stopPropagation()}
            aria-label="Giỏ hàng của bạn"
          >
            <div className="cart-drawer__header">
              <div>
                <p className="cart-drawer__eyebrow">TIỆM BÁNH CỔ VIỆT</p>
                <h3 className="cart-drawer__title">GIỎ HÀNG ({totalCount})</h3>
              </div>
              <button type="button" className="cart-drawer__close" onClick={closeCart}>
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
                          aria-label="Xóa món"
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
                          <button type="button" onClick={() => updateQuantity(entry.key, -1)}>
                            −
                          </button>
                          <span>{entry.quantity}</span>
                          <button type="button" onClick={() => updateQuantity(entry.key, 1)}>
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
              </div>
            )}
          </aside>
        </div>
      )}

      {/* Hộp thoại Tìm kiếm nhanh (⌘K) */}
      {isSearchOpen && (
        <div className="modal-backdrop" onClick={closeSearch}>
          <div
            className="search-dialog"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-label="Tìm kiếm bánh"
          >
            <div className="search-dialog__input-row">
              <img src={ASSETS.iconSearchMagnifier} alt="" className="svg-native" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Tìm kiếm vị bánh, nguyên liệu (Valrhona, vani, bơ Normandy)..."
              />
              <button type="button" className="search-dialog__esc" onClick={closeSearch}>
                ESC
              </button>
            </div>

            <div className="search-dialog__results">
              {filteredProducts.map((item) => (
                <button
                  key={item.id}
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
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
