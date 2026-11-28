import React, { createContext, useContext, useState, useCallback } from 'react';
import { PRODUCTS, ProductItem } from '../data/products';

export interface CartEntry {
  key: string;
  product: ProductItem;
  packLabel: string;
  unitPrice: number;
  quantity: number;
}

interface CartContextValue {
  items: CartEntry[];
  totalCount: number;
  totalAmount: number;
  isCartOpen: boolean;
  isSearchOpen: boolean;
  toastMessage: string | null;
  openCart: () => void;
  closeCart: () => void;
  openSearch: () => void;
  closeSearch: () => void;
  addToCart: (product: ProductItem, quantity?: number, packLabel?: string, customUnitPrice?: number) => void;
  updateQuantity: (key: string, delta: number) => void;
  removeItem: (key: string) => void;
  showToast: (msg: string) => void;
}

const CartContext = createContext<CartContextValue | null>(null);

// Khởi tạo sẵn 3 món khớp chính xác huy hiệu "GIỎ 3" trong thiết kế Figma gốc
const INITIAL_CART: CartEntry[] = [
  {
    key: `${PRODUCTS[0].id}__1 CÁI`,
    product: PRODUCTS[0],
    packLabel: '1 CÁI',
    unitPrice: PRODUCTS[0].price,
    quantity: 1,
  },
  {
    key: `${PRODUCTS[1].id}__1 CÁI`,
    product: PRODUCTS[1],
    packLabel: '1 CÁI',
    unitPrice: PRODUCTS[1].price,
    quantity: 1,
  },
  {
    key: `${PRODUCTS[2].id}__1 CÁI`,
    product: PRODUCTS[2],
    packLabel: '1 CÁI',
    unitPrice: PRODUCTS[2].price,
    quantity: 1,
  },
];

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CartEntry[]>(INITIAL_CART);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2600);
  }, []);

  const addToCart = useCallback(
    (product: ProductItem, quantity = 1, packLabel = '1 CÁI', customUnitPrice?: number) => {
      const unitPrice = customUnitPrice ?? product.price;
      const key = `${product.id}__${packLabel}`;
      setItems((prev) => {
        const idx = prev.findIndex((entry) => entry.key === key);
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = { ...next[idx], quantity: next[idx].quantity + quantity };
          return next;
        }
        return [...prev, { key, product, packLabel, unitPrice, quantity }];
      });
      showToast(`Đã thêm ${quantity} × ${product.fullName} (${packLabel}) vào giỏ bánh`);
    },
    [showToast]
  );

  const updateQuantity = useCallback((key: string, delta: number) => {
    setItems((prev) =>
      prev
        .map((item) => (item.key === key ? { ...item, quantity: item.quantity + delta } : item))
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const removeItem = useCallback((key: string) => {
    setItems((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalAmount = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        totalCount,
        totalAmount,
        isCartOpen,
        isSearchOpen,
        toastMessage,
        openCart: () => setIsCartOpen(true),
        closeCart: () => setIsCartOpen(false),
        openSearch: () => setIsSearchOpen(true),
        closeSearch: () => setIsSearchOpen(false),
        addToCart,
        updateQuantity,
        removeItem,
        showToast,
      }}
    >
      {children}
      {toastMessage && (
        <div className="toast-banner" role="status">
          <span className="toast-banner__dot" />
          <span>{toastMessage}</span>
        </div>
      )}
    </CartContext.Provider>
  );
};

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart phải được dùng bên trong CartProvider');
  }
  return ctx;
}
