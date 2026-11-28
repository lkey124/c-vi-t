# CỔ VIỆT × ECLERO — Website Dựng Lại Từ Thiết Kế Figma

Dự án dựng lại chuẩn **Pixel-Perfect** toàn bộ luồng giao diện từ file Figma **CỔ VIỆT**:
- **Trang Chủ (`/`)**: Dựng chính xác từ node `1008:6918` (`Trang Chủ`)
- **Trang Sản Phẩm (`/san-pham`)**: Dựng chính xác từ node `950:3754` (`Sản Phẩm`)
- **Trang Chi Tiết Sản Phẩm (`/chi-tiet-san-pham/:slug`)**: Dựng chính xác từ node `1001:1242` (`Chi tiết sản phẩm`)

## Công nghệ sử dụng
- **React 19 + TypeScript + Vite**
- **React Router v7** điều hướng mượt giữa các trang
- **Pure CSS + Design Tokens** (`src/styles/tokens.css`) trích xuất 100% mã màu, khoảng cách, đổ bóng và kiểu chữ từ Figma (`Be Vietnam Pro`, `Syne`, `Plus Jakarta Sans`, `UTM Swiss 721 Black Condensed`, `UTM Swiss Condensed`, `Caveat`, `Noto Sans`)
- **Toàn bộ tài nguyên gốc**: Tất cả hình ảnh `.png` và vector `.svg` được tải trực tiếp về `public/assets/`, không phụ thuộc vào đường dẫn tạm thời của Figma.

## Hướng dẫn khởi chạy

```bash
cd "C:\Users\binhl\.gemini\antigravity\scratch\co-viet"
npm install
npm run dev
```

Mở trình duyệt tại địa chỉ `http://localhost:5173`.
