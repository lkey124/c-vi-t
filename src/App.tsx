import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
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
import { CheckoutPage, OrderSuccessPage } from './pages/CheckoutPages';

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
};

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <CartProvider>
        <ScrollToTop />
        <Routes>
          {/* 1. Trang Chủ (1194:11016) */}
          <Route path="/" element={<HomePage />} />

          {/* 2. Sản Phẩm (1194:1802) */}
          <Route path="/san-pham" element={<ProductsPage />} />

          {/* 3. Chi tiết sản phẩm (1194:4230, 1194:6492, 1194:8754) */}
          <Route path="/chi-tiet-san-pham" element={<ProductDetailPage />} />
          <Route path="/chi-tiet-san-pham/:slug" element={<ProductDetailPage />} />

          {/* 4. Giới thiệu (1194:13357) */}
          <Route path="/gioi-thieu" element={<AboutPage />} />

          {/* 5–8. Liên hệ & 4 mục con (1194:15545, 18787, 21995, 25206) */}
          <Route path="/lien-he" element={<ContactInfoPage />} />
          <Route path="/lien-he/huong-dan-dat-hang" element={<OrderGuidePage />} />
          <Route path="/lien-he/chinh-sach-doi-tra" element={<ReturnPolicyPage />} />
          <Route path="/lien-he/cau-hoi-thuong-gap" element={<FaqPage />} />

          {/* 9–10. Đăng nhập (1203:1088) & Đăng ký (1203:3246) */}
          <Route path="/dang-nhap" element={<LoginPage />} />
          <Route path="/dang-ky" element={<RegisterPage />} />

          {/* 11–12. Thanh toán (1203:5412) & Đặt hàng thành công (1203:7654) */}
          <Route path="/thanh-toan" element={<CheckoutPage />} />
          <Route path="/dat-hang-thanh-cong" element={<OrderSuccessPage />} />

          {/* Đường dẫn dự phòng */}
          <Route path="*" element={<HomePage />} />
        </Routes>
        <CartDrawer />
      </CartProvider>
    </BrowserRouter>
  );
};

export default App;
