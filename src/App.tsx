// Hệ thống định tuyến toàn diện cho Cổ Việt v3 (20 màn hình Storefront & Tài khoản + 15 màn hình Quản trị Admin)
import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { CartDrawer } from './components/CartDrawer';
import { HomePage } from './pages/HomePage';
import { ProductsPage } from './pages/ProductsPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { AboutPage } from './pages/AboutPage';
import {
  ContactInfoPage,
  OrderGuidePage,
  ReturnPolicyPage,
  FaqPage,
} from './pages/ContactPages';
import { LoginPage, RegisterPage } from './pages/AuthPages';
import {
  CheckoutPage,
  StorePickupPage,
  OrderPendingPage,
  OrderSuccessPage,
} from './pages/CheckoutPages';
import {
  AccountProfilePage,
  AccountAddressesPage,
  AccountVouchersPage,
  AccountOrdersPage,
} from './pages/AccountPages';
import {
  AdminLoginPage,
  AdminOverviewPage,
  AdminOrdersPage,
  AdminOrderDetailPage,
  AdminProductsPage,
  AdminProductCreatePage,
  AdminCategoriesPage,
  AdminInventoryPage,
  AdminCustomersPage,
  AdminVouchersPage,
  AdminContentPage,
  AdminStoresPage,
  AdminStaffPage,
  AdminReportsPage,
  AdminSettingsPage,
} from './pages/admin/AdminPages';

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
};

const StorefrontOverlays: React.FC = () => {
  const { pathname } = useLocation();
  if (pathname.startsWith('/admin')) return null;
  return <CartDrawer />;
};

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <ScrollToTop />
          <Routes>
            {/* 1. Trang Chủ (1245:2432) */}
            <Route path="/" element={<HomePage />} />

            {/* 2. Sản Phẩm (1245:1280) */}
            <Route path="/san-pham" element={<ProductsPage />} />

            {/* 3. Chi tiết sản phẩm (1245:1675) */}
            <Route path="/chi-tiet-san-pham" element={<ProductDetailPage />} />
            <Route path="/chi-tiet-san-pham/:slug" element={<ProductDetailPage />} />

            {/* 4. Giới thiệu (1245:2749) */}
            <Route path="/gioi-thieu" element={<AboutPage />} />

            {/* 5–8. Liên hệ & 4 mục con (1245:2928, 3233, 3538, 3843) */}
            <Route path="/lien-he" element={<ContactInfoPage />} />
            <Route path="/lien-he/huong-dan-dat-hang" element={<OrderGuidePage />} />
            <Route path="/lien-he/chinh-sach-doi-tra" element={<ReturnPolicyPage />} />
            <Route path="/lien-he/cau-hoi-thuong-gap" element={<FaqPage />} />

            {/* 9–10. Đăng nhập (1245:4024) & Đăng ký (1245:4082) */}
            <Route path="/dang-nhap" element={<LoginPage />} />
            <Route path="/dang-ky" element={<RegisterPage />} />

            {/* 11–14. Thanh toán, Nhận tại cửa hàng, Chờ xác nhận & Đặt hàng thành công */}
            <Route path="/thanh-toan" element={<CheckoutPage />} />
            <Route path="/nhan-tai-cua-hang" element={<StorePickupPage />} />
            <Route path="/xac-nhan-don-hang" element={<OrderPendingPage />} />
            <Route path="/dat-hang-thanh-cong" element={<OrderSuccessPage />} />

            {/* 15–18. Khu vực Tài khoản khách hàng */}
            <Route path="/tai-khoan" element={<AccountProfilePage />} />
            <Route path="/tai-khoan/dia-chi" element={<AccountAddressesPage />} />
            <Route path="/tai-khoan/voucher" element={<AccountVouchersPage />} />
            <Route path="/tai-khoan/don-hang" element={<AccountOrdersPage />} />

            {/* 19–33. Phân hệ Quản trị Nội bộ (Admin 01 → Admin 15) */}
            <Route path="/admin/dang-nhap" element={<AdminLoginPage />} />
            <Route path="/admin" element={<AdminOverviewPage />} />
            <Route path="/admin/don-hang" element={<AdminOrdersPage />} />
            <Route path="/admin/don-hang/:id" element={<AdminOrderDetailPage />} />
            <Route path="/admin/san-pham" element={<AdminProductsPage />} />
            <Route path="/admin/san-pham/them" element={<AdminProductCreatePage />} />
            <Route path="/admin/danh-muc" element={<AdminCategoriesPage />} />
            <Route path="/admin/kho" element={<AdminInventoryPage />} />
            <Route path="/admin/khach-hang" element={<AdminCustomersPage />} />
            <Route path="/admin/uu-dai" element={<AdminVouchersPage />} />
            <Route path="/admin/noi-dung" element={<AdminContentPage />} />
            <Route path="/admin/cua-hang" element={<AdminStoresPage />} />
            <Route path="/admin/nhan-su" element={<AdminStaffPage />} />
            <Route path="/admin/bao-cao" element={<AdminReportsPage />} />
            <Route path="/admin/cai-dat" element={<AdminSettingsPage />} />

            {/* Đường dẫn dự phòng */}
            <Route path="*" element={<HomePage />} />
          </Routes>
          <StorefrontOverlays />
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
