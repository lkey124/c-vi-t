import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { PRODUCTS, ProductItem } from '../data/products';
import { apiRequest, OrderRecord } from '../lib/api';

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
  paymentMethod: 'cod' | 'bank' | 'ewallet';
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  addressSummary: string;
  pickupStoreName?: string;
  pickupDateLabel?: string;
  pickupSlot?: string;
  voucherCode?: string;
  note?: string;
}

interface CartContextValue {
  products: ProductItem[];
  refreshProducts: () => Promise<void>;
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
  placeOrder: (payload: Omit<PlacedOrderSnapshot, 'orderCode'> & { province?: string; ward?: string; streetAddress?: string; pickupStoreCode?: string }) => Promise<PlacedOrderSnapshot>;
  showToast: (msg: string) => void;
}

const CartContext = createContext<CartContextValue | null>(null);
const CART_STORAGE_KEY = 'coviet_cart_v3';

// Khởi tạo sẵn 3 sản phẩm khớp huy hiệu "GIỎ HÀNG 3" trên thiết kế Figma
const INITIAL_CART: CartEntry[] = [
  {
    key: `${PRODUCTS[0].slug}__1 CÁI`,
    product: PRODUCTS[0],
    packLabel: '1 CÁI',
    unitPrice: PRODUCTS[0].price,
    quantity: 2,
  },
  {
    key: `${PRODUCTS[2].slug}__1 CÁI`,
    product: PRODUCTS[2],
    packLabel: '1 CÁI',
    unitPrice: PRODUCTS[2].price,
    quantity: 1,
  },
];

const DEFAULT_PLACED_ORDER: PlacedOrderSnapshot = {
  orderCode: 'CV261130-028',
  items: INITIAL_CART,
  totalCount: 3,
  subtotal: 215000,
  shippingFee: 30000,
  discount: 0,
  grandTotal: 245000,
  deliveryMethod: 'delivery',
  paymentMethod: 'cod',
  customerName: 'Nguyễn Thu Hà',
  customerPhone: '0908 234 567',
  addressSummary: '24 Lý Thường Kiệt, Phường Tràng Tiền, Hoàn Kiếm, Hà Nội',
};

function readInitialCart(): CartEntry[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Bỏ qua lỗi đọc bộ nhớ
  }
  return INITIAL_CART;
}

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<ProductItem[]>(PRODUCTS);
  const [items, setItems] = useState<CartEntry[]>(readInitialCart);
  const [lastOrder, setLastOrder] = useState<PlacedOrderSnapshot>(DEFAULT_PLACED_ORDER);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const refreshProducts = useCallback(async () => {
    try {
      const res = await apiRequest<{ products: ProductItem[] }>('/api/products');
      if (Array.isArray(res.products) && res.products.length > 0) {
        setProducts(res.products);
      }
    } catch {
      // Giữ danh sách tĩnh khi chạy không có Backend
    }
  }, []);

  useEffect(() => {
    refreshProducts();
  }, [refreshProducts]);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Bỏ qua
    }
  }, [items]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2800);
  }, []);

  const addToCart = useCallback(
    (product: ProductItem, quantity = 1, packLabel = '1 CÁI', customUnitPrice?: number) => {
      const unitPrice = customUnitPrice ?? product.price;
      const key = `${product.slug}__${packLabel}`;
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

  const placeOrder = useCallback(
    async (
      payload: Omit<PlacedOrderSnapshot, 'orderCode'> & {
        province?: string;
        ward?: string;
        streetAddress?: string;
        pickupStoreCode?: string;
      }
    ): Promise<PlacedOrderSnapshot> => {
      let generatedCode = `CV261130-${String(Math.floor(Math.random() * 90) + 100)}`;
      try {
        const res = await apiRequest<{ order: OrderRecord }>('/api/orders', {
          method: 'POST',
          body: JSON.stringify({
            customerName: payload.customerName,
            customerPhone: payload.customerPhone,
            customerEmail: payload.customerEmail || '',
            deliveryMethod: payload.deliveryMethod,
            province: payload.province || '',
            ward: payload.ward || '',
            streetAddress: payload.streetAddress || '',
            pickupStoreCode: payload.pickupStoreCode || 'trang-tien',
            pickupStoreName: payload.pickupStoreName || 'Cổ Việt — Tràng Tiền',
            pickupDateLabel: payload.pickupDateLabel || 'Hôm nay',
            pickupSlot: payload.pickupSlot || '09:00 – 11:00',
            paymentMethod: payload.paymentMethod,
            voucherCode: payload.voucherCode || '',
            note: payload.note || '',
            items: payload.items.map((entry) => ({
              productSlug: entry.product.slug,
              productName: entry.product.fullName,
              productImg: entry.product.catalogImg,
              unitPrice: entry.unitPrice,
              quantity: entry.quantity,
              packLabel: entry.packLabel,
            })),
          }),
        });
        if (res.order?.orderCode) {
          generatedCode = res.order.orderCode;
        }
      } catch {
        // Lưu cục bộ nếu không có API
      }

      const snapshot: PlacedOrderSnapshot = {
        ...payload,
        orderCode: generatedCode,
      };
      setLastOrder(snapshot);
      setItems([]);
      return snapshot;
    },
    []
  );

  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalAmount = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        products,
        refreshProducts,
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
