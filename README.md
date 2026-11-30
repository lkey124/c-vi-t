# CỔ VIỆT v3.0 — Hệ Sinh Thái Thương Mại Điện Tử & Quản Trị Bếp Bánh Thủ Công

Ứng dụng Full-Stack **Cổ Việt Artisan Bakery** (React 19 + TypeScript + Vite + Pure CSS Design Tokens kết hợp Express 5 + SQLite `node:sqlite` + JWT + `bcryptjs`), được đồng bộ chuẩn xác từ thiết kế Figma v3 (`Page 5. THIẾT KẾ`), căn thẳng tuyệt đối trên khung lưới `1200px` (`padding: 0 120px` trên canvas `1440px`), tích hợp Logo vector thuần đường cong Bezier sắc nét và tối ưu hiển thị mượt mà trên cả Desktop lẫn Mobile (`375px` – `430px`).

---

## Kiến trúc Công nghệ

- **Frontend**: React 19, TypeScript, React Router DOM v7, Vite 6, Pure CSS Design Tokens (`src/styles/tokens.css`).
- **Backend API**: Express 5 (`server/index.mjs`) chạy trên cổng `3001`, xác thực phiên bằng JWT (`jsonwebtoken`) và mã hóa mật khẩu bằng `bcryptjs`.
- **Cơ sở dữ liệu bền vững**: SQLite tích hợp sẵn trên Node.js (`node:sqlite` tại `server/data/coviet.sqlite`, tự động khởi tạo lược đồ 16 bảng và nạp dữ liệu mẫu ngay lần chạy đầu tiên).
- **Chế độ dự phòng thông minh**: Khi chỉ mở giao diện tĩnh Vite mà không bật Backend API, ứng dụng tự động chuyển sang kho dữ liệu cục bộ để không bao giờ bị gián đoạn trải nghiệm.

---

## Tài khoản Mẫu & Mã Ưu Đãi Thử Nghiệm

### 1. Tài khoản Quản trị nội bộ (`/admin/dang-nhap`)
- **Email**: `admin@coviet.vn` (hoặc `minhanh@coviet.vn`)
- **Mật khẩu**: `CoViet@2026`
- **Vai trò**: Quản trị viên toàn hệ thống

### 2. Tài khoản Khách hàng thành viên (`/dang-nhap`)
- **Email / SĐT**: `khachhang@coviet.vn` (hoặc `0908 234 567`)
- **Mật khẩu**: `KhachHang@123`
- **Dữ liệu sẵn có**: Hồ sơ VIP Nguyễn Thu Hà, 2 địa chỉ nhận bánh, ví voucher và lịch sử đơn hàng mẫu.

### 3. Mã Voucher đang kích hoạt
- `COVIET15` — Giảm 15% (tối đa 50.000đ) cho đơn từ 150.000đ
- `BANMOI30` — Giảm 30.000đ cho đơn đầu tiên từ 180.000đ
- `TRONVI10` — Giảm 10% (tối đa 40.000đ) cho đơn từ 120.000đ
- `NHANTAIQUAY` — Giảm 20.000đ dành riêng cho đơn Đặt nhận tại cửa hàng (`/nhan-tai-cua-hang`) từ 150.000đ
- `HOPQUA50` — Giảm 50.000đ cho đơn hộp quà từ 350.000đ

---

## Danh sách 33 Tuyến Màn Hình Đã Triển Khai

### Phân hệ Storefront & Đặt Bánh (14 màn hình + 2 Overlay)
1. `/` — Trang Chủ (`1245:2432`)
2. `/san-pham` — Tất cả sản phẩm & Bộ lọc đa chiều (`1245:1280`)
3. `/chi-tiet-san-pham/:slug` — Chi tiết sản phẩm, thư viện 3 góc chụp & câu chuyện bánh (`1245:1675`)
4. `/gioi-thieu` — Câu chuyện thương hiệu Cổ Việt (`1245:2749`)
5. `/lien-he` — Thông tin cửa hàng & Gửi lời nhắn trực tiếp vào SQLite (`1245:2928`)
6. `/lien-he/huong-dan-dat-hang` — Hướng dẫn đặt hàng (`1245:3233`)
7. `/lien-he/chinh-sach-doi-tra` — Chính sách đổi trả & bảo quản (`1245:3538`)
8. `/lien-he/cau-hoi-thuong-gap` — Câu hỏi thường gặp (`1245:3843`)
9. `/dang-nhap` — Đăng nhập khách hàng (`1245:4024`)
10. `/dang-ky` — Đăng ký thành viên mới (`1245:4082`)
11. `/thanh-toan` — Thanh toán giao tận nơi & tự động điền sổ địa chỉ (`1245:4137`)
12. `/nhan-tai-cua-hang` — Đặt hẹn nhận bánh trực tiếp tại quầy Tràng Tiền / Pasteur
13. `/xac-nhan-don-hang` — Trạng thái đơn hàng chờ bếp xác nhận
14. `/dat-hang-thanh-cong` — Hoàn tất đặt hàng
- **Overlays dùng chung**: Ngăn kéo Giỏ hàng `480px` (`1255:2261`) & Hộp thoại Tìm kiếm nhanh `1016px` (`1292:3642`).

### Phân hệ Tài Khoản Khách Hàng (4 màn hình)
15. `/tai-khoan` — Hồ sơ cá nhân & Đổi mật khẩu bảo mật
16. `/tai-khoan/dia-chi` — Sổ địa chỉ nhận bánh (Thêm, xóa, đặt mặc định)
17. `/tai-khoan/voucher` — Ví voucher ưu đãi & Lưu mã khuyến mãi mới
18. `/tai-khoan/don-hang` — Tra cứu lịch sử & tiến độ đơn hàng thời gian thực

### Phân hệ Trung Tâm Quản Trị Nội Bộ (Admin 01 → Admin 15)
19. `/admin/dang-nhap` — Đăng nhập cổng quản trị nội bộ (`Admin 01`)
20. `/admin` — Tổng quan doanh thu, KPI ca & biểu đồ 7 ngày (`Admin 02`)
21. `/admin/don-hang` — Quản lý & lọc đơn hàng đa cơ sở (`Admin 03`)
22. `/admin/don-hang/:id` — Chi tiết & điều phối trạng thái đơn bánh (`Admin 04`)
23. `/admin/san-pham` — Quản lý thực đơn & điều chỉnh tồn kho nhanh (`Admin 05`)
24. `/admin/san-pham/them` — Thêm dòng bánh thủ công mới lên Storefront (`Admin 06`)
25. `/admin/danh-muc` — Quản lý danh mục bánh (`Admin 07`)
26. `/admin/kho` — Giám sát tồn kho nguyên liệu & nhập kho nhanh (`Admin 08`)
27. `/admin/khach-hang` — Hồ sơ khách hàng thành viên & tổng chi tiêu (`Admin 09`)
28. `/admin/uu-dai` — Phát hành mã giảm giá & theo dõi lượt dùng (`Admin 10`)
29. `/admin/noi-dung` — Quản trị trang CMS, banner & phản hồi hộp thư liên hệ (`Admin 11`)
30. `/admin/cua-hang` — Hiệu suất & cấu hình giờ mở cửa cơ sở Tràng Tiền / Pasteur (`Admin 12`)
31. `/admin/nhan-su` — Đội ngũ vận hành & ma trận phân quyền (`Admin 13`)
32. `/admin/bao-cao` — Báo cáo doanh thu tháng, kênh bán & xuất CSV (`Admin 14`)
33. `/admin/cai-dat` — Cấu hình hệ thống, thanh toán & nhật ký bảo mật (`Admin 15`)

---

## Hướng dẫn Cài đặt & Chạy Dự án

Yêu cầu **Node.js >= 22.5** (khuyến nghị Node.js 24 LTS để sử dụng `node:sqlite` tích hợp sẵn).

```bash
# 1. Cài đặt phụ thuộc
npm install

# 2. Khởi chạy máy chủ Backend API + SQLite (cổng 3001)
npm run dev:api

# 3. Mở thêm một cửa sổ terminal để chạy Frontend Vite (cổng 5173, đã cấu hình proxy /api -> 3001)
npm run dev
```

### Biên dịch & Chạy bản Production hợp nhất (1 cổng duy nhất `3001`)

```bash
npm run build
npm start
```
Sau khi chạy `npm start`, truy cập trực tiếp `http://localhost:3001` để sử dụng trọn bộ cả Giao diện khách hàng, Tài khoản lẫn Trung tâm Quản trị trên cùng một máy chủ Express.
