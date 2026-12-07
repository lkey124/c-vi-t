# CỔ VIỆT v4.0 — Website HTML5 / CSS3 / JavaScript Thuần & Cơ Sở Dữ Liệu SQLite

Dự án **Cổ Việt Artisan Bakery** được xây dựng hoàn toàn bằng **HTML5 + CSS3 + JavaScript thuần (Vanilla JS — không dùng React/TypeScript/Tailwind)** ở tầng giao diện, kết hợp trực tiếp với máy chủ **Node.js Express 5 + SQLite (`node:sqlite`) + JWT + `bcryptjs`** ở tầng Backend, đồng bộ chuẩn xác với bộ thiết kế Figma mới nhất trên cả **3 hệ khung hình: PC (`1440px`), Web Tablet (`834px`) và Web Mobile (`393px`)**.

---

## Cấu trúc Thư mục (HTML / CSS / JS Thuần + Backend SQLite)

```text
co-viet/
├── index.html                  # Trang Chủ (Hero, Tinh hoa mùa trăng, Bánh bán chạy, Bản tin)
├── san-pham.html               # Tất cả sản phẩm (27 dòng bánh, lọc Bánh Trung Thu, Hộp thoại Lọc)
├── chi-tiet-san-pham.html      # Chi tiết sản phẩm (Thư viện 3 ảnh, chọn quy cách hộp, gợi ý)
├── gioi-thieu.html             # Câu chuyện thương hiệu Cổ Việt
├── lien-he.html                # Liên hệ, Hướng dẫn đặt hàng, Đổi trả, FAQ & Gửi lời nhắn SQLite
├── dang-nhap.html              # Đăng nhập khách hàng
├── dang-ky.html                # Đăng ký thành viên mới (tặng tự động mã BANMOI30)
├── thanh-toan.html             # Thanh toán giao hàng tận nơi (tự điền sổ địa chỉ, áp Voucher)
├── nhan-tai-cua-hang.html      # Đặt hẹn nhận bánh tại quầy Tràng Tiền / Pasteur
├── xac-nhan-don-hang.html      # Trạng thái đơn hàng chờ bếp xác nhận
├── dat-hang-thanh-cong.html    # Hoàn tất đặt bánh
├── tai-khoan.html              # Hồ sơ, Sổ địa chỉ, Thêm địa chỉ (1508:11205), Ví voucher, Đơn hàng
├── admin-dang-nhap.html        # Admin 01 — Đăng nhập cổng Quản trị nội bộ
├── admin.html                  # Admin 02 → 15 — Trung tâm Quản trị 14 phân hệ
├── css/
│   ├── tokens.css              # Hệ thống biến màu, font UTM Swiss & Be Vietnam Pro, khung 1200px
│   ├── layout.css              # Header, Logo Vector Bezier, Menu Khám Phá, Giỏ hàng, Tìm kiếm, Footer
│   ├── pages.css               # Bố cục chi tiết toàn bộ trang khách hàng (PC / Tablet 834 / Mobile 393)
│   └── admin.css               # Giao diện Trung tâm Quản trị Admin
├── js/
│   ├── data.js                 # Tài nguyên nội bộ & 27 sản phẩm (gồm 9 Bánh Trung Thu mới 1496:8824)
│   ├── api.js                  # Giao tiếp REST API, phiên JWT & đồng bộ Giỏ hàng localStorage
│   ├── shell.js                # Khởi tạo Header, Menu Khám Phá, Giỏ hàng 480px, Tìm kiếm & Footer
│   ├── home.js                 # Logic Trang Chủ & Đăng ký nhận ưu đãi
│   ├── products.js             # Bộ lọc danh mục, Hộp thoại Lọc Mobile/Tablet & Chi tiết bánh
│   ├── contact-auth.js         # Logic Liên hệ 4 tab & Đăng nhập / Đăng ký
│   ├── checkout.js             # Logic Thanh toán, Nhận tại quầy & Xác nhận đơn hàng
│   ├── account.js              # Logic 5 màn hình Tài khoản & Thêm địa chỉ
│   └── admin.js                # Logic 15 màn hình Quản trị Admin & Xuất báo cáo CSV
├── api/
│   └── index.mjs               # Điểm vào Vercel Serverless Function cho toàn bộ /api/*
├── assets/                     # 93 ảnh PNG & biểu tượng SVG thuần vector đang sử dụng
├── fonts/                      # Bộ phông chữ UTM Swiss Condensed nội bộ
└── server/
    ├── db.mjs                  # Khởi tạo lược đồ 16 bảng SQLite (tự chuyển /tmp trên Vercel)
    ├── api-app.mjs             # Ứng dụng Express API dùng chung (Local + Vercel)
    └── index.mjs               # Máy chủ chạy cục bộ (npm start) phục vụ cả Static + API
```

---

## Hướng dẫn Chạy Dự án

### Cách 1: Chạy Full-Stack đầy đủ Database SQLite & API (Khuyên dùng)
Yêu cầu **Node.js >= 22.5** (khuyến nghị Node.js 24 LTS có sẵn `node:sqlite`).

```bash
npm install
npm start
```
Sau đó mở trình duyệt tại: **`http://localhost:3001`**
- Trang khách hàng: `http://localhost:3001/index.html` (hoặc `http://localhost:3001/`)
- Bộ sưu tập Bánh Trung Thu mới: `http://localhost:3001/san-pham.html?cat=banh-trung-thu`
- Cổng Quản trị Admin: `http://localhost:3001/admin-dang-nhap.html`

### Cách 2: Mở trực tiếp tệp `.html` tĩnh (Live Server hoặc nhấp đúp `index.html`)
Nhờ tầng dữ liệu dự phòng thông minh trong `js/data.js` và `js/api.js`, bạn có thể mở trực tiếp `index.html`, `san-pham.html`, `admin.html` bằng **VS Code Live Server** hoặc trình duyệt mà không cần bước biên dịch (build) nào.

### Cách 3: Deploy lên Vercel (HTML/CSS/JS tĩnh + Vercel Function `/api/*`)
Dự án đã cấu hình sẵn `vercel.json`, `api/index.mjs` và `"engines": { "node": "24.x" }` trong `package.json`. Khi deploy từ GitHub lên Vercel:
- **Framework Preset**: `Other` (đã ghi đè sẵn `"framework": null` trong `vercel.json`).
- **Node.js Version** (trong *Project Settings → Build and Deployment*): chọn **24.x** để hỗ trợ `node:sqlite`.
- Lưu ý: Trên Vercel Serverless, SQLite được ghi vào `/tmp/coviet-data/coviet.sqlite` (tạm thời theo phiên chạy của Function).

---

## Tài khoản Mẫu & Mã Voucher Thử Nghiệm

- **Quản trị viên (`/admin-dang-nhap.html`)**: `admin@coviet.vn` / `CoViet@2026`
- **Khách hàng VIP (`/dang-nhap.html`)**: `khachhang@coviet.vn` / `KhachHang@123`
- **Mã Voucher hoạt động**: `COVIET15` (-15%), `BANMOI30` (-30.000đ), `TRONVI10` (-10%), `NHANTAIQUAY` (-20.000đ nhận tại quầy), `HOPQUA50` (-50.000đ).
