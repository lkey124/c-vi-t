import React, { createContext, useContext, useState, useCallback } from 'react';
import { PRODUCTS, ProductItem } from '../data/products';

export interface CartEntry {
  key: string;
  product: ProductItem;
  packLabel: string;
  unitPrice: number;
  quantity: number;
}

export interface PlacedOrderSnapshot {
  orderCode: string;
  items: CartEntry[];
  totalCount: number;
  subtotal: number;
  shippingFee: number;
  discount: number;
  grandTotal: number;
  deliveryMethod: 'delivery' | 'pickup';
  paymentMethod: 'cod' | 'bank';
  customerName: string;
  customerPhone: string;
  addressSummary: string;
}

interface CartContextValue {
  items: CartEntry[];
  totalCount: number;
  totalAmount: number;
  lastOrder: PlacedOrderSnapshot;
  isCartOpen: boolean;
  isSearchOpen: boolean;
  toastMessage: string | null;
  openCart: () => void;
  closeCart: () => void;
  openSearch: () => void;
  closeSearch: () => void;
  addToCart: (
    product: ProductItem,
    quantity?: number,
    packLabel?: string,
    customUnitPrice?: number
  ) => void;
  updateQuantity: (key: string, delta: number) => void;
  removeItem: (key: string) => void;
  placeOrder: (payload: Omit<PlacedOrderSnapshot, 'orderCode'>) => PlacedOrderSnapshot;
  showToast: (msg: string) => void;
}

const CartContext = createContext<CartContextValue | null>(null);

// Khởi tạo sẵn 3 sản phẩm (Valrhona × 2 + Dâu rừng hoa hồng × 1 = 211.000đ) khớp 100% Header "GIỎ HÀNG 3" và màn Thanh Toán Figma (1203:5412)
const INITIAL_CART: CartEntry[] = [
  {
    key: `${PRODUCTS[0].id}__1 CÁI`,
    product: PRODUCTS[0],
    packLabel: '1 CÁI',
    unitPrice: PRODUCTS[0].price,
    quantity: 2,
  },
  {
    key: `${PRODUCTS[1].id}__1 CÁI`,
    product: PRODUCTS[1],
    packLabel: '1 CÁI',
    unitPrice: PRODUCTS[1].price,
    quantity: 1,
  },
];

const DEFAULT_PLACED_ORDER: PlacedOrderSnapshot = {
  orderCode: 'CV-001248',
  items: INITIAL_CART,
  totalCount: 3,
  subtotal: 211000,
  shippingFee: 30000,
  discount: 0,
  grandTotal: 241000,
  deliveryMethod: 'delivery',
  paymentMethod: 'cod',
  customerName: '',
  customerPhone: '',
  addressSummary: '',
};

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CartEntry[]>(INITIAL_CART);
  const [lastOrder, setLastOrder] = useState<PlacedOrderSnapshot>(DEFAULT_PLACED_ORDER);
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
      showToast(`Đã thêm ${quantity} × ${product.fullName} vào giỏ hàng`);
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

  const placeOrder = useCallback((payload: Omit<PlacedOrderSnapshot, 'orderCode'>) => {
    const snapshot: PlacedOrderSnapshot = {
      ...payload,
      orderCode: 'CV-001248',
    };
    setLastOrder(snapshot);
    setItems([]);
    return snapshot;
  }, []);

  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalAmount = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        totalCount,
        totalAmount,
        lastOrder,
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
        placeOrder,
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
