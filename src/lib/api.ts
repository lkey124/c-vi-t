// Tầng giao tiếp REST API chuẩn hóa kết nối tới Express + SQLite Backend (/api/*) kèm dự phòng cục bộ mượt mà
export const AUTH_TOKEN_KEY = 'coviet_auth_token';
export const AUTH_USER_KEY = 'coviet_auth_user';

export interface AuthUser {
  id: number;
  fullName: string;
  email: string;
  phone: string;
  birthday: string;
  gender: string;
  role: 'customer' | 'admin' | 'editor' | 'manager' | 'staff';
  roleLabel: string;
  storeScope: string;
  status: string;
  tier: string;
  createdAt?: string;
}

export interface UserAddress {
  id: number;
  recipientName: string;
  phone: string;
  province: string;
  ward: string;
  streetAddress: string;
  addressType: 'Nhà riêng' | 'Văn phòng' | 'Khác' | string;
  isDefault: boolean;
}

export interface WalletVoucher {
  walletId: number;
  walletStatus: 'available' | 'used' | 'expired';
  code: string;
  title: string;
  description: string;
  discountType: 'fixed' | 'percent';
  discountValue: number;
  minOrderAmount: number;
  maxDiscount: number;
  validUntil: string;
  channel: string;
}

export interface OrderLineItem {
  id?: number;
  productSlug: string;
  productName: string;
  productImg: string;
  unitPrice: number;
  quantity: number;
  packLabel: string;
  lineTotal: number;
}

export interface OrderRecord {
  id: number;
  orderCode: string;
  userId?: number | null;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  deliveryMethod: 'delivery' | 'pickup';
  province: string;
  ward: string;
  streetAddress: string;
  addressSummary: string;
  pickupStoreCode: string;
  pickupStoreName: string;
  pickupDateLabel: string;
  pickupSlot: string;
  paymentMethod: 'cod' | 'bank' | 'ewallet';
  paymentStatus: 'unpaid' | 'paid';
  voucherCode: string;
  subtotal: number;
  shippingFee: number;
  discountAmount: number;
  grandTotal: number;
  totalItems: number;
  note: string;
  status: 'pending' | 'confirmed' | 'preparing' | 'shipping' | 'completed' | 'cancelled';
  storeCode: string;
  createdAt: string;
  updatedAt?: string;
  items: OrderLineItem[];
}

export function getStoredToken(): string | null {
  try {
    return localStorage.getItem(AUTH_TOKEN_KEY);
  } catch {
    return null;
  }
}

export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getStoredToken();
  const headers = new Headers(options.headers || {});
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(endpoint, {
    ...options,
    headers,
  });

  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw new Error('API_UNAVAILABLE');
  }

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.error || 'Đã xảy ra lỗi khi xử lý yêu cầu.');
  }
  return data as T;
}
