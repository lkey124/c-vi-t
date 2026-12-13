// Cơ sở dữ liệu SQLite bền vững (sử dụng node:sqlite tích hợp sẵn trên Node.js 24)
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
// Trên Vercel Serverless (/var/task chỉ cho phép đọc), tự động lưu SQLite tại /tmp để tránh lỗi EROFS
const isReadOnlyHost = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
const DATA_DIR = isReadOnlyHost ? '/tmp/coviet-data' : path.join(__dirname, 'data');
fs.mkdirSync(DATA_DIR, { recursive: true });

export const DB_PATH = path.join(DATA_DIR, 'coviet.sqlite');
export const db = new DatabaseSync(DB_PATH);

db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

// Khởi tạo lược đồ bảng đầy đủ cho Khách hàng, Sản phẩm, Đơn hàng, Voucher, Kho và Quản trị Admin
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    full_name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    phone TEXT DEFAULT '',
    password_hash TEXT NOT NULL,
    birthday TEXT DEFAULT '',
    gender TEXT DEFAULT 'female',
    role TEXT NOT NULL DEFAULT 'customer',
    role_label TEXT NOT NULL DEFAULT 'Khách hàng',
    store_scope TEXT NOT NULL DEFAULT 'all',
    status TEXT NOT NULL DEFAULT 'active',
    tier TEXT NOT NULL DEFAULT 'Thành viên',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS addresses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    recipient_name TEXT NOT NULL,
    phone TEXT NOT NULL,
    province TEXT NOT NULL,
    ward TEXT NOT NULL,
    street_address TEXT NOT NULL,
    address_type TEXT NOT NULL DEFAULT 'Nhà riêng',
    is_default INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    description TEXT DEFAULT '',
    display_order INTEGER NOT NULL DEFAULT 1,
    status TEXT NOT NULL DEFAULT 'active',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    sku TEXT UNIQUE NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    name_lines_json TEXT NOT NULL,
    category_slug TEXT NOT NULL,
    category_label TEXT NOT NULL,
    extra_categories_json TEXT NOT NULL DEFAULT '[]',
    price INTEGER NOT NULL,
    unit_label TEXT NOT NULL DEFAULT '/ cái',
    stock INTEGER NOT NULL DEFAULT 50,
    status TEXT NOT NULL DEFAULT 'selling',
    badge_text TEXT DEFAULT 'THỦ CÔNG',
    badge_theme TEXT DEFAULT 'dark',
    short_summary TEXT NOT NULL,
    description TEXT NOT NULL,
    story_eyebrow TEXT NOT NULL DEFAULT 'BẾP BÁNH CỔ VIỆT',
    story_headline_json TEXT NOT NULL,
    story_body TEXT NOT NULL,
    story_motto TEXT NOT NULL,
    specs_json TEXT NOT NULL,
    catalog_img TEXT NOT NULL,
    home_img TEXT NOT NULL,
    gallery_json TEXT NOT NULL,
    related_slugs_json TEXT NOT NULL DEFAULT '[]',
    is_catalog_main INTEGER NOT NULL DEFAULT 1,
    is_featured_home INTEGER NOT NULL DEFAULT 0,
    sort_order INTEGER NOT NULL DEFAULT 100,
    sold_count INTEGER NOT NULL DEFAULT 120,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS vouchers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT UNIQUE NOT NULL,
    title TEXT NOT NULL,
    description TEXT DEFAULT '',
    discount_type TEXT NOT NULL DEFAULT 'fixed',
    discount_value INTEGER NOT NULL DEFAULT 0,
    min_order_amount INTEGER NOT NULL DEFAULT 0,
    max_discount INTEGER NOT NULL DEFAULT 0,
    usage_limit INTEGER NOT NULL DEFAULT 200,
    used_count INTEGER NOT NULL DEFAULT 0,
    valid_until TEXT NOT NULL DEFAULT '2026-12-31',
    channel TEXT NOT NULL DEFAULT 'all',
    status TEXT NOT NULL DEFAULT 'active',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS user_vouchers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    voucher_id INTEGER NOT NULL REFERENCES vouchers(id) ON DELETE CASCADE,
    status TEXT NOT NULL DEFAULT 'available',
    saved_at TEXT NOT NULL DEFAULT (datetime('now')),
    used_at TEXT DEFAULT NULL,
    UNIQUE(user_id, voucher_id)
  );

  CREATE TABLE IF NOT EXISTS stores (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    address TEXT NOT NULL,
    hours_open TEXT NOT NULL DEFAULT '07:00',
    hours_close TEXT NOT NULL DEFAULT '21:30',
    service_note TEXT NOT NULL DEFAULT 'Nhận bánh tại quầy & giao hàng',
    allow_pickup INTEGER NOT NULL DEFAULT 1,
    show_on_web INTEGER NOT NULL DEFAULT 1,
    status TEXT NOT NULL DEFAULT 'open',
    base_today_revenue INTEGER NOT NULL DEFAULT 0,
    base_today_orders INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_code TEXT UNIQUE NOT NULL,
    user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    customer_name TEXT NOT NULL,
    customer_phone TEXT NOT NULL,
    customer_email TEXT DEFAULT '',
    delivery_method TEXT NOT NULL DEFAULT 'delivery',
    province TEXT DEFAULT '',
    ward TEXT DEFAULT '',
    street_address TEXT DEFAULT '',
    address_summary TEXT NOT NULL DEFAULT '',
    pickup_store_code TEXT DEFAULT '',
    pickup_store_name TEXT DEFAULT '',
    pickup_date_label TEXT DEFAULT '',
    pickup_slot TEXT DEFAULT '',
    payment_method TEXT NOT NULL DEFAULT 'cod',
    payment_status TEXT NOT NULL DEFAULT 'unpaid',
    voucher_code TEXT DEFAULT '',
    subtotal INTEGER NOT NULL DEFAULT 0,
    shipping_fee INTEGER NOT NULL DEFAULT 0,
    discount_amount INTEGER NOT NULL DEFAULT 0,
    grand_total INTEGER NOT NULL DEFAULT 0,
    total_items INTEGER NOT NULL DEFAULT 0,
    note TEXT DEFAULT '',
    status TEXT NOT NULL DEFAULT 'pending',
    store_code TEXT NOT NULL DEFAULT 'trang-tien',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_slug TEXT NOT NULL,
    product_name TEXT NOT NULL,
    product_img TEXT NOT NULL,
    unit_price INTEGER NOT NULL,
    quantity INTEGER NOT NULL,
    pack_label TEXT NOT NULL DEFAULT '1 CÁI',
    line_total INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS inventory_materials (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    sku TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    category_name TEXT NOT NULL,
    stock_qty REAL NOT NULL,
    unit TEXT NOT NULL,
    threshold_qty REAL NOT NULL,
    supplier TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'ok',
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS cms_pages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT UNIQUE NOT NULL,
    title TEXT NOT NULL,
    route_path TEXT NOT NULL,
    section_count INTEGER NOT NULL DEFAULT 4,
    updated_label TEXT NOT NULL DEFAULT '30/11/2026',
    status TEXT NOT NULL DEFAULT 'published'
  );

  CREATE TABLE IF NOT EXISTS banners (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slot_name TEXT NOT NULL,
    headline TEXT NOT NULL,
    subcopy TEXT NOT NULL,
    cta_label TEXT NOT NULL,
    cta_link TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'active'
  );

  CREATE TABLE IF NOT EXISTS contact_messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    full_name TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT DEFAULT '',
    topic TEXT DEFAULT 'Tư vấn đặt bánh',
    message TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'new',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS newsletter_subscribers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS site_settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS activity_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    actor_name TEXT NOT NULL,
    action TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

function seedIfNeeded() {
  const existingUsers = db.prepare('SELECT COUNT(*) as cnt FROM users').get();
  if (existingUsers && existingUsers.cnt > 0) {
    return;
  }

  const adminHash = bcrypt.hashSync('CoViet@2026', 10);
  const customerHash = bcrypt.hashSync('KhachHang@123', 10);

  // 1. Seed Users (Admin, Staff & Customers)
  const insertUser = db.prepare(`
    INSERT INTO users (full_name, email, phone, password_hash, birthday, gender, role, role_label, store_scope, status, tier, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const staffUsers = [
    ['Minh Anh', 'admin@coviet.vn', '0901 234 888', adminHash, '1994-08-15', 'female', 'admin', 'Quản trị viên', 'all', 'active', 'Nội bộ', '2026-01-10 08:00:00'],
    ['Minh Anh', 'minhanh@coviet.vn', '0901 234 888', adminHash, '1994-08-15', 'female', 'admin', 'Quản trị viên', 'all', 'active', 'Nội bộ', '2026-01-10 08:05:00'],
    ['Mai Phương', 'maiphuong@coviet.vn', '0902 345 111', adminHash, '1997-04-12', 'female', 'editor', 'Biên tập nội dung', 'all', 'active', 'Nội bộ', '2026-02-15 09:00:00'],
    ['Hoàng Nam', 'hoangnam@coviet.vn', '0903 456 222', adminHash, '1993-11-20', 'male', 'manager', 'Quản lý cửa hàng', 'trang-tien', 'active', 'Nội bộ', '2026-02-20 09:00:00'],
    ['Thảo Vy', 'thaovy@coviet.vn', '0904 567 333', adminHash, '1996-06-08', 'female', 'manager', 'Quản lý cửa hàng', 'pasteur', 'active', 'Nội bộ', '2026-03-01 09:00:00'],
    ['Gia Hân', 'giahan@coviet.vn', '0905 678 444', adminHash, '1999-09-19', 'female', 'staff', 'Nhân viên', 'trang-tien', 'active', 'Nội bộ', '2026-04-12 09:00:00'],
    ['Đức Minh', 'ducminh@coviet.vn', '0906 789 555', adminHash, '2000-01-25', 'male', 'staff', 'Nhân viên', 'pasteur', 'pending', 'Nội bộ', '2026-11-25 09:00:00'],
  ];
  for (const u of staffUsers) insertUser.run(...u);

  const customerUsers = [
    ['Nguyễn Thu Hà', 'khachhang@coviet.vn', '0908 234 567', customerHash, '1996-09-12', 'female', 'customer', 'Khách hàng', 'all', 'active', 'VIP', '2026-05-10 10:15:00'],
    ['Trần Đức Huy', 'duchuy.tran@gmail.com', '0912 876 543', customerHash, '1992-03-22', 'male', 'customer', 'Khách hàng', 'all', 'active', 'Thân thiết', '2026-06-18 14:20:00'],
    ['Lê Ngọc Trâm', 'ngoctram.le@gmail.com', '0987 654 321', customerHash, '1998-07-04', 'female', 'customer', 'Khách hàng', 'all', 'active', 'VIP', '2026-07-02 16:40:00'],
    ['Phạm Quốc Bảo', 'quocbao.pham@gmail.com', '0933 112 233', customerHash, '1990-12-01', 'male', 'customer', 'Khách hàng', 'all', 'active', 'Thành viên', '2026-08-14 11:05:00'],
    ['Vũ Khánh Linh', 'khanhlinh.vu@gmail.com', '0976 543 210', customerHash, '1999-10-30', 'female', 'customer', 'Khách hàng', 'all', 'active', 'Thân thiết', '2026-09-09 19:30:00'],
    ['Đặng Minh Khôi', 'minhkhoi.dang@gmail.com', '0944 556 677', customerHash, '1995-05-17', 'male', 'customer', 'Khách hàng', 'all', 'active', 'Khách mới', '2026-11-28 08:50:00'],
  ];
  for (const c of customerUsers) insertUser.run(...c);

  const thuHa = db.prepare('SELECT id FROM users WHERE email = ?').get('khachhang@coviet.vn');

  // 2. Seed Addresses for demo customer
  const insertAddr = db.prepare(`
    INSERT INTO addresses (user_id, recipient_name, phone, province, ward, street_address, address_type, is_default)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertAddr.run(thuHa.id, 'Nguyễn Thu Hà', '0908 234 567', 'Hà Nội', 'Phường Tràng Tiền, Hoàn Kiếm', '24 Lý Thường Kiệt, Tòa nhà CornerStone', 'Văn phòng', 1);
  insertAddr.run(thuHa.id, 'Nguyễn Thu Hà', '0908 234 567', 'TP. Hồ Chí Minh', 'Phường Bến Nghé, Quận 1', '86 Nguyễn Huệ, Chung cư Tôn Thất Đạm', 'Nhà riêng', 0);

  // 3. Seed Categories (matching Products Sidebar + Admin 07)
  const insertCat = db.prepare(`
    INSERT INTO categories (slug, name, description, display_order, status)
    VALUES (?, ?, ?, ?, ?)
  `);
  const cats = [
    ['banh-quy', 'Bánh quy', 'Bánh quy bơ, hạnh nhân, ngũ hạt nướng giòn thủ công mỗi ngày.', 1, 'active'],
    ['banh-ngot', 'Bánh ngọt', 'Éclair Pháp, bánh sừng bò ngàn lớp Charentes-Poitou AOP và canelé.', 2, 'active'],
    ['socola', 'Socola', 'Bánh phủ sô-cô-la Valrhona 70% Guanaja, cacao đậm đà và mochi socola.', 3, 'active'],
    ['banh-trung-thu', 'Bánh trung thu', 'Bánh nướng mùa trăng đoàn viên: đậu xanh, matcha trứng muối, thập cẩm, hạt sen, mè đen.', 4, 'active'],
    ['banh-dung-lanh', 'Bánh dùng lạnh', 'Tiramisu, mousse việt quất và bánh nhân kem mát lạnh mịn màng.', 5, 'active'],
    ['hop-qua', 'Hộp quà', 'Hộp quà Đoàn Viên, Tứ Nguyệt và bộ sưu tập biếu tặng chỉn chu.', 6, 'active'],
  ];
  for (const c of cats) insertCat.run(...c);

  // 4. Seed Products (9 main catalog products from Figma 1245:1280 + specialty items)
  const insertProd = db.prepare(`
    INSERT INTO products (
      sku, slug, name, name_lines_json, category_slug, category_label, extra_categories_json,
      price, unit_label, stock, status, badge_text, badge_theme, short_summary, description,
      story_eyebrow, story_headline_json, story_body, story_motto, specs_json,
      catalog_img, home_img, gallery_json, related_slugs_json, is_catalog_main, is_featured_home, sort_order, sold_count
    ) VALUES (
      ?, ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?, ?, ?, ?
    )
  `);

  const productsSeed = [
    {
      sku: 'CV-BQ-001',
      slug: 'banh-dong-tien-ngu-hat',
      name: 'BÁNH ĐỒNG TIỀN NGŨ HẠT',
      nameLines: ['BÁNH ĐỒNG TIỀN', 'NGŨ HẠT'],
      categorySlug: 'banh-quy',
      categoryLabel: 'Bánh Quy',
      extraCategories: ['hop-qua'],
      price: 70000,
      unitLabel: '/ cái',
      stock: 64,
      status: 'selling',
      badgeText: 'BÁN CHẠY',
      badgeTheme: 'crimson',
      shortSummary: 'Đế bánh giòn tan, hạt bùi béo và trái cây sấy chua ngọt.',
      description: 'Lớp đế bánh giòn tan, hòa quyện cùng vị bùi béo của hạnh nhân, hạt điều, hạt bí và vị chua ngọt của trái cây sấy. Tất cả tạo nên hương vị hài hòa, thơm ngon trong từng miếng bánh.',
      storyHeadline: ['GIÒN TAN.', 'BÙI BÉO.', 'ĐẬM VỊ HẠNH NHÂN.'],
      storyBody: 'Từng chiếc bánh được nướng vàng giòn, hòa quyện cùng hương thơm đặc trưng của hạnh nhân. Vị ngọt vừa phải, hậu vị bùi béo tự nhiên, mang đến trải nghiệm tinh tế trong từng miếng bánh.',
      storyMotto: 'Nhâm nhi bánh thơm, tận hưởng phút bình yên.',
      specs: [
        { num: '01', title: 'KẾT CẤU & HƯƠNG VỊ', body: 'Lớp bánh giòn xốp, kết hợp cùng hạnh nhân thơm bùi. Vị ngọt thanh nhẹ, béo vừa phải và lưu lại hương thơm tự nhiên.' },
        { num: '02', title: 'THÀNH PHẦN NỔI BẬT', body: 'Hạnh nhân, hạt điều, hạt bí và trái cây sấy là điểm nhấn tạo nên hương vị đặc trưng, được chọn lọc kỹ lưỡng.' },
        { num: '03', title: 'BẢO QUẢN & THƯỞNG THỨC', body: 'Bảo quản nơi khô ráo, thoáng mát, đậy kín sau khi mở hộp. Ngon hơn khi thưởng thức cùng trà nóng.' },
      ],
      catalogImg: '/assets/v3/ef552316-d20a-41c3-9b44-fd68574c5236.webp',
      homeImg: '/assets/v3/a7b85417-3773-42ed-bde6-daed662a15a3.webp',
      gallery: [
        '/assets/v3/de2c589d-98a2-4f36-8ecf-2aaff4eff196.webp',
        '/assets/v3/c2c76590-2297-4d1d-b519-20a2ae85b1ff.webp',
        '/assets/v3/a472a24b-5862-4448-b5cc-ab4ef0e2c8ad.webp',
      ],
      relatedSlugs: ['banh-quy-hanh-nhan', 'banh-kim-nguyet', 'croissant-bo-normandy', 'dau-rung-hoa-hong'],
      isCatalogMain: 1,
      isFeaturedHome: 1,
      sortOrder: 1,
      soldCount: 840,
    },
    {
      sku: 'CV-BQ-002',
      slug: 'banh-quy-hanh-nhan-nho-kho',
      name: 'BÁNH QUY HẠNH NHÂN NHO KHÔ',
      nameLines: ['BÁNH QUY HẠNH NHÂN', 'NHO KHÔ'],
      categorySlug: 'banh-quy',
      categoryLabel: 'Bánh Quy',
      extraCategories: ['hop-qua'],
      price: 70000,
      unitLabel: '/ cái',
      stock: 52,
      status: 'selling',
      badgeText: 'YÊU THÍCH',
      badgeTheme: 'dark',
      shortSummary: 'Hạnh nhân bùi béo, yến mạch thơm nhẹ và nho khô ngọt dịu.',
      description: 'Bánh quy nướng vàng giòn, kết hợp cùng hạnh nhân bùi béo, yến mạch thơm nhẹ và nho khô ngọt dịu, tạo nên hương vị hài hòa, hấp dẫn trong từng miếng bánh.',
      storyHeadline: ['GIÒN XỐP.', 'NGỌT THANH.', 'THƠM VỊ HẠNH NHÂN.'],
      storyBody: 'Sự kết hợp tinh tế giữa bánh quy nướng vàng, hạnh nhân bùi béo, yến mạch thơm nhẹ và nho khô ngọt dịu. Mỗi miếng bánh mang đến hương vị tự nhiên, hài hòa và đầy cuốn hút.',
      storyMotto: 'Thêm một tách trà, trọn vị thảnh thơi.',
      specs: [
        { num: '01', title: 'KẾT CẤU & HƯƠNG VỊ', body: 'Bánh giòn xốp, thơm bùi vị hạnh nhân, xen lẫn vị ngọt dịu của nho khô và hương thơm nhẹ nhàng của yến mạch.' },
        { num: '02', title: 'THÀNH PHẦN NỔI BẬT', body: 'Hạnh nhân, yến mạch và nho khô hòa quyện, tạo nên hương vị đặc trưng và kết cấu phong phú cho từng chiếc bánh.' },
        { num: '03', title: 'BẢO QUẢN & THƯỞNG THỨC', body: 'Bảo quản nơi khô ráo, thoáng mát, tránh ánh nắng trực tiếp. Thưởng thức cùng trà hoặc cà phê để cảm nhận trọn vẹn hương vị bánh.' },
      ],
      catalogImg: '/assets/v3/e12bd38b-41bf-4ed5-bfe7-1ab351b2a8fc.webp',
      homeImg: '/assets/v3/4e51f0d3-a0bd-4daf-ab74-1a11ad7e48b7.webp',
      gallery: [
        '/assets/v3/19a12b38-1701-4923-b41e-38523bdc57c7.webp',
        '/assets/v3/7acb2e7b-0ebc-4684-b565-ba62cad543cf.webp',
        '/assets/v3/f9d91d7f-d224-4e73-968f-d106f6c9756a.webp',
      ],
      relatedSlugs: ['banh-tiramisu', 'valrhona-co-dien', 'banh-quy-socola', 'banh-canele'],
      isCatalogMain: 1,
      isFeaturedHome: 1,
      sortOrder: 2,
      soldCount: 720,
    },
    {
      sku: 'CV-BQ-003',
      slug: 'banh-quy-hanh-nhan',
      name: 'BÁNH QUY HẠNH NHÂN',
      nameLines: ['BÁNH QUY', 'HẠNH NHÂN'],
      categorySlug: 'banh-quy',
      categoryLabel: 'Bánh Quy',
      extraCategories: ['hop-qua'],
      price: 75000,
      unitLabel: '/ cái',
      stock: 48,
      status: 'selling',
      badgeText: 'ĐẶC TRƯNG',
      badgeTheme: 'gold',
      shortSummary: 'Bánh quy giòn, phủ hạnh nhân lát thơm bùi, ngọt dịu.',
      description: 'Bánh quy nướng vàng giòn, phủ lớp hạnh nhân lát thơm bùi, hòa quyện cùng vị béo nhẹ và ngọt dịu, mang đến hương vị tinh tế, hấp dẫn trong từng miếng bánh.',
      storyHeadline: ['GIÒN TAN.', 'NGỌT DỊU.', 'THƠM BÙI HẠNH NHÂN.'],
      storyBody: 'Bánh quy hạnh nhân được nướng vàng óng, kết hợp cùng lớp hạnh nhân lát thơm giòn. Vị ngọt thanh nhẹ hòa quyện với vị bùi béo đặc trưng, tạo nên dư vị hấp dẫn trong từng miếng bánh.',
      storyMotto: 'Trọn vị bánh thơm, nâng niu từng khoảnh khắc.',
      specs: [
        { num: '01', title: 'KẾT CẤU & HƯƠNG VỊ', body: 'Bánh quy giòn xốp, phủ hạnh nhân lát thơm bùi. Vị ngọt vừa phải, hậu vị béo nhẹ và hương thơm tự nhiên nổi bật.' },
        { num: '02', title: 'THÀNH PHẦN NỔI BẬT', body: 'Hạnh nhân lát hòa quyện cùng các nguyên liệu làm bánh, tạo nên sắc vàng hấp dẫn và hương vị thơm ngon đặc trưng.' },
        { num: '03', title: 'BẢO QUẢN & THƯỞNG THỨC', body: 'Bảo quản nơi khô ráo, thoáng mát, đóng kín hộp sau khi sử dụng. Kết hợp cùng trà nóng hoặc cà phê để thưởng thức trọn vẹn vị ngon của bánh.' },
      ],
      catalogImg: '/assets/v3/527a6344-6db3-4a69-a4cc-8d5786f02a93.webp',
      homeImg: '/assets/v3/19c231fb-0814-4f3b-9c37-273ad223bc3b.webp',
      gallery: [
        '/assets/v3/250c4d78-49b9-47dd-a3d0-ad8320e3f3ab.webp',
        '/assets/v3/5e80b4e6-ec7e-4caa-b98c-d012ceda2fc3.webp',
        '/assets/v3/671841ad-1873-46a0-af6b-09cfb3419062.webp',
      ],
      relatedSlugs: ['hop-qua-tu-nguyet', 'banh-mochi-socola', 'banh-tiramisu', 'banh-dong-tien-ngu-hat'],
      isCatalogMain: 1,
      isFeaturedHome: 1,
      sortOrder: 3,
      soldCount: 690,
    },
    {
      sku: 'CV-BQ-004',
      slug: 'banh-quy-cacao',
      name: 'BÁNH QUY CACAO',
      nameLines: ['BÁNH QUY', 'CACAO'],
      categorySlug: 'socola',
      categoryLabel: 'Bánh Quy',
      extraCategories: ['banh-quy'],
      price: 70000,
      unitLabel: '/ cái',
      stock: 44,
      status: 'selling',
      badgeText: 'CACAO ĐẬM',
      badgeTheme: 'dark',
      shortSummary: 'Bánh que giòn, cacao đậm đà hòa quyện hạnh nhân thơm bùi.',
      description: 'Bánh quy dạng que giòn, hòa quyện cùng vị cacao đậm đà và hạnh nhân thơm bùi. Vị ngọt nhẹ xen lẫn chút đắng đặc trưng, tạo nên hương vị cân bằng và cuốn hút trong từng miếng bánh.',
      storyHeadline: ['GIÒN TAN.', 'THƠM BÙI.', 'ĐẬM VỊ CACAO.'],
      storyBody: 'Từng thanh bánh được nướng giòn, kết hợp giữa hương cacao nồng nàn và vị hạnh nhân béo bùi. Sự hòa quyện tinh tế mang đến dư vị thơm ngon, ngọt nhẹ và đầy hấp dẫn.',
      storyMotto: 'Nhâm nhi bánh giòn, tận hưởng vị cacao.',
      specs: [
        { num: '01', title: 'KẾT CẤU & HƯƠNG VỊ', body: 'Bánh quy dạng que giòn xốp, vị cacao đắng nhẹ hòa quyện cùng hạnh nhân thơm bùi, để lại hậu vị ngọt dịu.' },
        { num: '02', title: 'THÀNH PHẦN NỔI BẬT', body: 'Cacao nguyên chất và hạnh nhân kết hợp cùng bơ Pháp, tạo nên màu nâu đặc trưng và hương vị đậm đà.' },
        { num: '03', title: 'BẢO QUẢN & THƯỞNG THỨC', body: 'Bảo quản nơi khô ráo, thoáng mát, đóng kín hộp sau khi sử dụng. Thưởng thức cùng trà, sữa hoặc cà phê để cảm nhận trọn vẹn vị ngon.' },
      ],
      catalogImg: '/assets/v3/e4e3917b-ce88-4d1d-88ae-10756593b739.webp',
      homeImg: '/assets/v3/2dfd1617-ecfa-44ef-8d7a-f15bd844e772.webp',
      gallery: [
        '/assets/v3/3d510bac-a37c-486b-bc70-5bb74be3a451.webp',
        '/assets/v3/886c61c6-dd39-4cc3-a69f-3efb224ed458.webp',
        '/assets/v3/a4a97568-57cc-4d69-8af3-d4f7a4d70c37.webp',
      ],
      relatedSlugs: ['banh-mochi-socola', 'banh-mousse-viet-quat', 'banh-kim-nguyet', 'banh-quy-socola'],
      isCatalogMain: 1,
      isFeaturedHome: 1,
      sortOrder: 4,
      soldCount: 650,
    },
    {
      sku: 'CV-BQ-005',
      slug: 'banh-quy-socola',
      name: 'BÁNH QUY SOCOLA',
      nameLines: ['BÁNH QUY', 'SOCOLA'],
      categorySlug: 'socola',
      categoryLabel: 'Socola',
      extraCategories: ['banh-quy'],
      price: 40000,
      unitLabel: '/ cái',
      stock: 80,
      status: 'selling',
      badgeText: 'MỚI RA LÒ',
      badgeTheme: 'crimson',
      shortSummary: 'Bánh quy giòn tan, socola thơm béo, ngọt dịu và đắng nhẹ.',
      description: 'Lớp bánh quy vàng ươm, giòn tan kết hợp cùng lớp socola thơm béo, mang đến vị ngọt dịu hòa quyện với chút đắng nhẹ, tạo nên hương vị hấp dẫn và tinh tế trong từng miếng bánh.',
      storyHeadline: ['GIÒN TAN.', 'THƠM BÉO.', 'ĐẬM VỊ SOCOLA.'],
      storyBody: 'Từng chiếc bánh quy nướng vàng giòn, kết hợp cùng lớp socola thơm béo. Vị ngọt dịu hòa quyện với chút đắng nhẹ, mang đến trải nghiệm tinh tế và trọn vẹn trong từng miếng bánh.',
      storyMotto: 'Nhâm nhi bánh thơm, tận hưởng phút bình yên.',
      specs: [
        { num: '01', title: 'KẾT CẤU & HƯƠNG VỊ', body: 'Lớp bánh quy giòn xốp kết hợp cùng socola thơm béo, tạo nên hương vị ngọt ngào, hài hòa và hấp dẫn tự nhiên.' },
        { num: '02', title: 'THÀNH PHẦN NỔI BẬT', body: 'Socola đen tuyển chọn là điểm nhấn tạo nên hương vị đặc trưng, hòa quyện cùng lớp bánh quy thơm ngon.' },
        { num: '03', title: 'BẢO QUẢN & THƯỞNG THỨC', body: 'Bảo quản nơi khô ráo, thoáng mát, tránh ánh nắng trực tiếp. Thưởng thức cùng trà hoặc cà phê để cảm nhận trọn vẹn hương vị bánh.' },
      ],
      catalogImg: '/assets/v3/a469aaa0-bcef-4ea3-a7db-80f1f7c1bd70.webp',
      homeImg: '/assets/v3/a469aaa0-bcef-4ea3-a7db-80f1f7c1bd70.webp',
      gallery: [
        '/assets/v3/6674799c-470b-4c33-8e30-1d5aff1bb533.webp',
        '/assets/v3/1cd38b1f-7ca9-43e1-8b79-9abc3500e955.webp',
        '/assets/v3/59f115b4-1492-498f-92c5-ed1afe171f09.webp',
      ],
      relatedSlugs: ['banh-tiramisu', 'banh-mousse-viet-quat', 'croissant-bo-normandy', 'banh-quy-cacao'],
      isCatalogMain: 1,
      isFeaturedHome: 0,
      sortOrder: 5,
      soldCount: 540,
    },
    {
      sku: 'CV-BQ-006',
      slug: 'banh-quy-bo-sua',
      name: 'BÁNH QUY BƠ SỮA',
      nameLines: ['BÁNH QUY', 'BƠ SỮA'],
      categorySlug: 'banh-quy',
      categoryLabel: 'Bánh Quy',
      extraCategories: ['banh-ngot'],
      price: 50000,
      unitLabel: '/ cái',
      stock: 72,
      status: 'selling',
      badgeText: 'BƠ TƯƠI',
      badgeTheme: 'gold',
      shortSummary: 'Bánh vàng giòn xốp, thơm hương bơ và vị sữa ngọt dịu.',
      description: 'Bánh quy nướng vàng ươm, giòn xốp, hòa quyện cùng hương bơ thơm béo và vị sữa ngọt dịu, mang đến hương vị nhẹ nhàng, hấp dẫn trong từng miếng bánh.',
      storyHeadline: ['GIÒN XỐP.', 'THƠM BƠ.', 'NGỌT DỊU VỊ SỮA.'],
      storyBody: 'Từng chiếc bánh quy vàng óng, thơm lừng hương bơ, kết hợp cùng vị sữa béo nhẹ. Kết cấu giòn xốp, tan nhẹ khi thưởng thức, mang đến hương vị mộc mạc mà tinh tế.',
      storyMotto: 'Thưởng vị bánh thơm, lưu giữ phút an nhiên.',
      specs: [
        { num: '01', title: 'KẾT CẤU & HƯƠNG VỊ', body: 'Bánh giòn xốp, thơm béo vị bơ, hòa quyện cùng vị ngọt dịu nhẹ, dễ dàng thưởng thức mọi lúc trong ngày.' },
        { num: '02', title: 'THÀNH PHẦN NỔI BẬT', body: 'Hương bơ Normandy và sữa tươi nguyên kem hòa quyện, tạo nên hương vị thơm béo đặc trưng của bánh quy.' },
        { num: '03', title: 'BẢO QUẢN & THƯỞNG THỨC', body: 'Bảo quản nơi khô ráo, thoáng mát. Thưởng thức cùng trà, sữa hoặc cà phê để cảm nhận trọn vẹn vị bánh.' },
      ],
      catalogImg: '/assets/v3/95f9afed-b5f0-4ba2-a818-a8e99775c63e.webp',
      homeImg: '/assets/v3/95f9afed-b5f0-4ba2-a818-a8e99775c63e.webp',
      gallery: [
        '/assets/v3/23936a82-7e7c-4f58-8197-b30d50da418e.webp',
        '/assets/v3/a2ce39d6-9013-4b6e-be69-ec9450715133.webp',
        '/assets/v3/f67f2d4a-626f-4f31-a8f8-8382a130131c.webp',
      ],
      relatedSlugs: ['banh-quy-hanh-nhan', 'banh-quy-socola', 'banh-mousse-viet-quat', 'banh-dong-tien-ngu-hat'],
      isCatalogMain: 1,
      isFeaturedHome: 0,
      sortOrder: 6,
      soldCount: 490,
    },
    {
      sku: 'CV-BQ-007',
      slug: 'banh-quy-gau-nhan-kem',
      name: 'BÁNH QUY GẤU NHÂN KEM',
      nameLines: ['BÁNH QUY GẤU', 'NHÂN KEM'],
      categorySlug: 'banh-quy',
      categoryLabel: 'Bánh Quy',
      extraCategories: ['banh-ngot'],
      price: 70000,
      unitLabel: '/ cái',
      stock: 38,
      status: 'selling',
      badgeText: 'NGỘ NGHĨNH',
      badgeTheme: 'crimson',
      shortSummary: 'Bánh quy hình gấu giòn tan, nhân kem ngọt dịu, thơm béo.',
      description: 'Bánh quy giòn tan với tạo hình chú gấu đáng yêu, kết hợp cùng lớp nhân kem ngọt dịu, thơm béo, mang đến hương vị hấp dẫn và trải nghiệm thưởng thức đầy thú vị.',
      storyHeadline: ['GIÒN TAN.', 'THƠM BÉO.', 'NGỌT NGÀO VỊ KEM.'],
      storyBody: 'Từng chiếc bánh nhỏ xinh được tạo hình ngộ nghĩnh, hòa quyện giữa lớp vỏ giòn thơm và nhân kem béo dịu, mang đến niềm vui trong từng miếng bánh.',
      storyMotto: 'Bánh nhỏ xinh, trao ngọt ngào.',
      specs: [
        { num: '01', title: 'KẾT CẤU & HƯƠNG VỊ', body: 'Lớp vỏ bánh giòn xốp kết hợp cùng nhân kem ngọt dịu, tạo nên hương vị hài hòa dễ mến.' },
        { num: '02', title: 'THÀNH PHẦN NỔI BẬT', body: 'Tạo hình chú gấu đáng yêu cùng phần nhân kem mềm mịn, hấp dẫn cả về hương vị lẫn thị giác.' },
        { num: '03', title: 'BẢO QUẢN & THƯỞNG THỨC', body: 'Bảo quản nơi khô ráo, thoáng mát, đậy kín sau khi mở hộp. Thưởng thức cùng trà hoặc sữa để tăng thêm vị ngon.' },
      ],
      catalogImg: '/assets/v3/da3b5fd6-cda9-4e75-a2b0-82d99b7bdc93.webp',
      homeImg: '/assets/v3/da3b5fd6-cda9-4e75-a2b0-82d99b7bdc93.webp',
      gallery: [
        '/assets/v3/4873f019-149b-423c-988b-0da7c448fbe1.webp',
        '/assets/v3/efc5ea44-f22e-404e-96ee-1010f9948f7c.webp',
        '/assets/v3/4670477d-b5da-42e2-b0a6-bd5e17b41f76.webp',
      ],
      relatedSlugs: ['banh-quy-hanh-nhan', 'banh-quy-socola', 'croissant-bo-normandy', 'banh-quy-bo-nhan-mut'],
      isCatalogMain: 1,
      isFeaturedHome: 0,
      sortOrder: 7,
      soldCount: 415,
    },
    {
      sku: 'CV-BQ-008',
      slug: 'banh-quy-bo-nhan-mut',
      name: 'BÁNH QUY BƠ NHÂN MỨT',
      nameLines: ['BÁNH QUY BƠ', 'NHÂN MỨT'],
      categorySlug: 'banh-ngot',
      categoryLabel: 'Bánh Quy',
      extraCategories: ['banh-quy'],
      price: 70000,
      unitLabel: '/ cái',
      stock: 46,
      status: 'selling',
      badgeText: 'TRÁI CÂY',
      badgeTheme: 'gold',
      shortSummary: 'Bánh quy giòn xốp, thơm bơ, nhân mứt trái cây chua ngọt.',
      description: 'Lớp bánh quy giòn xốp, thơm lừng hương bơ, kết hợp cùng nhân mứt trái cây chua ngọt, tạo nên hương vị hài hòa và hấp dẫn trong từng miếng bánh.',
      storyHeadline: ['GIÒN XỐP.', 'THƠM BƠ.', 'NGỌT DỊU VỊ MỨT.'],
      storyBody: 'Từng chiếc bánh quy vàng ươm với đường vân mềm mại, điểm xuyết nhân mứt trái cây đầy màu sắc. Vị bơ thơm béo hòa quyện cùng vị chua ngọt nhẹ nhàng, mang đến trải nghiệm thưởng thức tinh tế.',
      storyMotto: 'Nhâm nhi bánh thơm, tận hưởng vị ngọt.',
      specs: [
        { num: '01', title: 'KẾT CẤU & HƯƠNG VỊ', body: 'Lớp bánh giòn xốp, thơm béo vị bơ, kết hợp cùng nhân mứt trái cây chua ngọt.' },
        { num: '02', title: 'THÀNH PHẦN NỔI BẬT', body: 'Bơ tươi và mứt trái cây nấu chậm tạo nên sự kết hợp hài hòa giữa vị thơm béo và ngọt dịu.' },
        { num: '03', title: 'BẢO QUẢN & THƯỞNG THỨC', body: 'Bảo quản nơi khô ráo, thoáng mát, đậy kín sau khi mở hộp. Thưởng thức cùng trà để cảm nhận trọn vẹn hương vị bánh.' },
      ],
      catalogImg: '/assets/v3/afb00a41-bcca-4b1d-8d59-95b4886dd87d.webp',
      homeImg: '/assets/v3/afb00a41-bcca-4b1d-8d59-95b4886dd87d.webp',
      gallery: [
        '/assets/v3/393daa4e-dc01-4a09-92dd-37ce5d38b0b6.webp',
        '/assets/v3/38148dfa-d0e7-4d63-917f-45c19d2429f0.webp',
        '/assets/v3/249b0865-ba6d-4ccb-9a23-1f0c8e59ff2a.webp',
      ],
      relatedSlugs: ['banh-quy-hanh-nhan', 'banh-mochi-socola', 'banh-canele', 'banh-mousse-viet-quat'],
      isCatalogMain: 1,
      isFeaturedHome: 0,
      sortOrder: 8,
      soldCount: 460,
    },
    {
      sku: 'CV-BDL-009',
      slug: 'banh-tiramisu',
      name: 'BÁNH TIRAMISU',
      nameLines: ['BÁNH', 'TIRAMISU'],
      categorySlug: 'banh-dung-lanh',
      categoryLabel: 'Bánh dùng lạnh',
      extraCategories: ['banh-ngot'],
      price: 50000,
      unitLabel: '/ cái',
      stock: 32,
      status: 'selling',
      badgeText: 'MÁT LẠNH',
      badgeTheme: 'dark',
      shortSummary: 'Kem mềm mịn, hương cà phê thơm nồng và cacao đậm đà.',
      description: 'Lớp kem mascarpone mềm mịn hòa quyện cùng cốt bánh thấm đẫm hương cà phê espresso thơm nồng và lớp bột cacao nguyên chất đậm đà, tinh tế.',
      storyHeadline: ['MỀM MỊN.', 'THƠM NỒNG.', 'ĐẬM ĐÀ CACAO.'],
      storyBody: 'Từng lớp kem phô mai mascarpone béo thanh xếp chồng trên cốt bánh mềm ẩm, phủ lớp cacao mịn mượt tạo nên chiều sâu hương vị khó quên.',
      storyMotto: 'Chạm nhẹ đầu môi, lan tỏa hương cà phê.',
      specs: [
        { num: '01', title: 'KẾT CẤU & HƯƠNG VỊ', body: 'Cốt bánh mềm ẩm thấm vị espresso, hòa quyện cùng lớp kem mascarpone bông nhẹ và hậu vị cacao đắng dịu.' },
        { num: '02', title: 'THÀNH PHẦN NỔI BẬT', body: 'Phô mai Mascarpone Ý, cà phê rang mộc chiết xuất lạnh và bột cacao nguyên chất không đường.' },
        { num: '03', title: 'BẢO QUẢN & THƯỞNG THỨC', body: 'Bảo quản ngăn mát tủ lạnh 2–6°C và dùng ngon nhất trong vòng 48 giờ sau khi nhận bánh.' },
      ],
      catalogImg: '/assets/v3/59afc3bc-b90e-46d0-9012-5c3082a1fb0a.webp',
      homeImg: '/assets/v3/59afc3bc-b90e-46d0-9012-5c3082a1fb0a.webp',
      gallery: [
        '/assets/v3/59afc3bc-b90e-46d0-9012-5c3082a1fb0a.webp',
        '/assets/v3/6e1b3cd4-64d8-4ef0-b776-b42021d609a0.webp',
        '/assets/v3/e4f5565b-d3ff-4af9-aab5-cd1b7b3be3ae.webp',
      ],
      relatedSlugs: ['banh-mousse-viet-quat', 'valrhona-co-dien', 'banh-quy-socola-matcha', 'banh-mochi-socola'],
      isCatalogMain: 1,
      isFeaturedHome: 0,
      sortOrder: 9,
      soldCount: 590,
    },
    // Specialty & Atelier Collection (available via Search, Related Products, Checkout, Admin & Category Filters)
    {
      sku: 'CV-BQ-010',
      slug: 'banh-quy-socola-matcha',
      name: 'BÁNH QUY SOCOLA MATCHA',
      nameLines: ['BÁNH QUY', 'SOCOLA MATCHA'],
      categorySlug: 'socola',
      categoryLabel: 'Bánh Quy',
      extraCategories: ['banh-quy'],
      price: 70000,
      unitLabel: '/ cái',
      stock: 36,
      status: 'selling',
      badgeText: 'VỊ MỚI',
      badgeTheme: 'gold',
      shortSummary: 'Bánh quy giòn xốp vị cacao đậm đà phủ matcha thơm dịu.',
      description: 'Bánh quy giòn xốp với vị cacao đậm đà, phủ lớp matcha thơm dịu và điểm xuyết trái cây sấy chua ngọt, tạo nên hương vị độc đáo, hài hòa.',
      storyHeadline: ['GIÒN TAN.', 'THƠM VỊ TRÀ.', 'ĐẬM ĐÀ CACAO.'],
      storyBody: 'Từng chiếc bánh quy với đường vân tinh tế, kết hợp vị cacao thơm nồng cùng lớp matcha thanh nhẹ. Điểm xuyết trái cây sấy tạo nên sự cân bằng giữa vị đắng nhẹ và ngọt dịu.',
      storyMotto: 'Thưởng vị bánh thơm, cảm nhận nét tinh tế.',
      specs: [
        { num: '01', title: 'KẾT CẤU & HƯƠNG VỊ', body: 'Lớp bánh giòn xốp, đậm vị cacao, hòa quyện cùng hương matcha thanh nhẹ và vị trái cây chua ngọt.' },
        { num: '02', title: 'THÀNH PHẦN NỔI BẬT', body: 'Cacao, bột trà xanh matcha Uji và trái cây sấy kết hợp tạo nên hương vị đặc trưng cùng màu sắc bắt mắt.' },
        { num: '03', title: 'BẢO QUẢN & THƯỞNG THỨC', body: 'Bảo quản nơi khô ráo, thoáng mát, đậy kín sau khi mở hộp. Thưởng thức cùng trà hoặc cà phê.' },
      ],
      catalogImg: '/assets/v3/749dca28-87a9-461b-83e8-ae5650d047e5.webp',
      homeImg: '/assets/v3/749dca28-87a9-461b-83e8-ae5650d047e5.webp',
      gallery: [
        '/assets/v3/749dca28-87a9-461b-83e8-ae5650d047e5.webp',
        '/assets/v3/e6f06dae-571a-47c9-bcaf-ef80b104ca94.webp',
        '/assets/v3/f9d5d5c8-c2fe-493d-8e52-129a4109ca8e.webp',
      ],
      relatedSlugs: ['banh-dong-tien-ngu-hat', 'banh-quy-cacao', 'croissant-bo-normandy', 'banh-tiramisu'],
      isCatalogMain: 0,
      isFeaturedHome: 0,
      sortOrder: 10,
      soldCount: 310,
    },
    {
      sku: 'CV-EC-001',
      slug: 'valrhona-co-dien',
      name: 'VALRHONA CỔ ĐIỂN',
      nameLines: ['VALRHONA', 'CỔ ĐIỂN'],
      categorySlug: 'banh-ngot',
      categoryLabel: 'Bánh ngọt',
      extraCategories: ['socola'],
      price: 68000,
      unitLabel: '/ cái',
      stock: 42,
      status: 'selling',
      badgeText: 'ĐẶC TRƯNG',
      badgeTheme: 'dark',
      shortSummary: 'Kem sô-cô-la đen 70% Guanaja & tráng gương cacao Grand Cru.',
      description: 'Vỏ su nướng giòn hai lửa, bơm đầy kem sô-cô-la đen 70% Guanaja, phủ tráng gương cacao Grand Cru óng ả.',
      storyHeadline: ['ĐẬM ĐÀ.', 'MỊN MƯỢT.', 'CHUẨN PHÁP.'],
      storyBody: 'Mỗi chiếc éclair Valrhona được bơm kem tươi ngay trong ngày từ ganache sô-cô-la đen 70% Guanaja nhập khẩu Pháp.',
      storyMotto: 'Tinh hoa tiệm bánh thủ công giữa lòng phố thị.',
      specs: [
        { num: '01', title: 'KẾT CẤU & HƯƠNG VỊ', body: 'Vỏ choux mỏng giòn nhẹ kết hợp nhân kem sô-cô-la đen sánh mịn, hậu vị cacao sâu lắng.' },
        { num: '02', title: 'THÀNH PHẦN NỔI BẬT', body: 'Sô-cô-la Valrhona 70% Guanaja, bơ tươi Charentes-Poitou AOP 84% và bột mì hữu cơ.' },
        { num: '03', title: 'BẢO QUẢN & THƯỞNG THỨC', body: 'Giữ lạnh 2–6°C và thưởng thức trong ngày để lớp vỏ giữ độ tươi ngon nhất.' },
      ],
      catalogImg: '/assets/ed8fa1de-a659-49f1-a577-f69d531afdfb.webp',
      homeImg: '/assets/5cedf1b9-99a6-4996-b25f-c651a564ab1a.webp',
      gallery: [
        '/assets/817d9b50-6fe7-4c1b-9c10-94b2e61c3890.webp',
        '/assets/8fbb8041-575d-4fba-921b-c8f279b82ad7.webp',
        '/assets/82c7ebcb-23c0-462f-966b-c109538ff788.webp',
      ],
      relatedSlugs: ['dau-rung-hoa-hong', 'croissant-bo-normandy', 'banh-tiramisu', 'banh-quy-cacao'],
      isCatalogMain: 0,
      isFeaturedHome: 0,
      sortOrder: 11,
      soldCount: 820,
    },
    {
      sku: 'CV-EC-002',
      slug: 'dau-rung-hoa-hong',
      name: 'DÂU RỪNG HOA HỒNG',
      nameLines: ['DÂU RỪNG', 'HOA HỒNG'],
      categorySlug: 'banh-ngot',
      categoryLabel: 'Bánh ngọt',
      extraCategories: ['banh-dung-lanh'],
      price: 75000,
      unitLabel: '/ cái',
      stock: 28,
      status: 'selling',
      badgeText: 'YÊU THÍCH ♥',
      badgeTheme: 'crimson',
      shortSummary: 'Mứt mâm xôi chua ngọt tươi mới & kem mây mascarpone.',
      description: 'Sự giao hòa tinh tế giữa mứt mâm xôi rừng nấu chậm chua thanh, hương nước hoa hồng dịu nhẹ và lớp kem mascarpone đánh bông.',
      storyHeadline: ['CHUA THANH.', 'DỊU NGỌT.', 'THƠM HƯƠNG HOA.'],
      storyBody: 'Lớp mứt quả đỏ mọng nấu chậm giữ trọn sắc hương tự nhiên, quyện cùng kem mascarpone mềm như mây.',
      storyMotto: 'Ngọt ngào thanh tao cho buổi trà chiều.',
      specs: [
        { num: '01', title: 'KẾT CẤU & HƯƠNG VỊ', body: 'Vỏ bánh mềm nhẹ, nhân kem mascarpone thanh mát điểm vị mâm xôi chua ngọt.' },
        { num: '02', title: 'THÀNH PHẦN NỔI BẬT', body: 'Quả mâm xôi đỏ, tinh chất hoa hồng hữu cơ và kem tươi Pháp.' },
        { num: '03', title: 'BẢO QUẢN & THƯỞNG THỨC', body: 'Bảo quản lạnh 2–6°C, dùng ngon nhất trong vòng 24 giờ.' },
      ],
      catalogImg: '/assets/f9eb991b-1a74-4c91-b43f-99ac0f642857.webp',
      homeImg: '/assets/6f72720c-6b7e-46b2-b5dc-c561469ef388.webp',
      gallery: [
        '/assets/dd61c0cf-1cfc-4d82-8367-e588dbd8a600.webp',
        '/assets/v3/5b7852af-eb1f-4bf2-b103-a405732ac70d.webp',
        '/assets/8fbb8041-575d-4fba-921b-c8f279b82ad7.webp',
      ],
      relatedSlugs: ['valrhona-co-dien', 'banh-mousse-viet-quat', 'banh-tiramisu', 'croissant-bo-normandy'],
      isCatalogMain: 0,
      isFeaturedHome: 0,
      sortOrder: 12,
      soldCount: 680,
    },
    {
      sku: 'CV-VN-001',
      slug: 'croissant-bo-normandy',
      name: 'CROISSANT BƠ NORMANDY',
      nameLines: ['CROISSANT BƠ', 'NORMANDY'],
      categorySlug: 'banh-ngot',
      categoryLabel: 'Bánh ngọt',
      extraCategories: [],
      price: 55000,
      unitLabel: '/ cái',
      stock: 54,
      status: 'selling',
      badgeText: 'NÓNG HỔI',
      badgeTheme: 'crimson',
      shortSummary: 'Ngàn lớp bánh vàng óng, giòn nhẹ bên ngoài, thơm lừng bơ AOP.',
      description: 'Cán gập lamination 27 lớp chuẩn Pháp từ bột mì hữu cơ xay cối đá và bơ tươi lên men Charentes-Poitou AOP 84%.',
      storyHeadline: ['NGÀN LỚP.', 'VÀNG RUỘM.', 'THƠM BƠ PHÁP.'],
      storyBody: 'Ủ lạnh chậm 48 giờ giúp từng thớ bánh nở tổ ong mềm xốp bên trong, vỏ ngoài giòn tan rôm rốp.',
      storyMotto: 'Bữa sáng chuẩn vị Paris cùng tách cà phê ấm.',
      specs: [
        { num: '01', title: 'KẾT CẤU & HƯƠNG VỊ', body: 'Vỏ ngàn lớp giòn tan, ruột tổ ong mềm dai thơm ngậy bơ lên men.' },
        { num: '02', title: 'THÀNH PHẦN NỔI BẬT', body: 'Bơ tươi Charentes-Poitou AOP 84% và bột mì hữu cơ T55.' },
        { num: '03', title: 'BẢO QUẢN & THƯỞNG THỨC', body: 'Làm nóng lại ở 170°C trong 3–4 phút trước khi dùng để bánh giòn thơm như mới ra lò.' },
      ],
      catalogImg: '/assets/5b866788-f917-49e9-bd22-67521b4fdd24.webp',
      homeImg: '/assets/5b866788-f917-49e9-bd22-67521b4fdd24.webp',
      gallery: [
        '/assets/v3/2fc21c3e-39aa-4d7c-9797-60445bab3ac3.webp',
        '/assets/v3/6e90a72e-ab41-4b84-b8d0-19a95e2a840f.webp',
        '/assets/5b866788-f917-49e9-bd22-67521b4fdd24.webp',
      ],
      relatedSlugs: ['valrhona-co-dien', 'banh-dong-tien-ngu-hat', 'banh-quy-bo-sua', 'banh-canele'],
      isCatalogMain: 0,
      isFeaturedHome: 0,
      sortOrder: 13,
      soldCount: 960,
    },
    {
      sku: 'CV-HQ-001',
      slug: 'hop-qua-tu-nguyet',
      name: 'HỘP QUÀ TỨ NGUYỆT',
      nameLines: ['HỘP QUÀ', 'TỨ NGUYỆT'],
      categorySlug: 'hop-qua',
      categoryLabel: 'Hộp quà',
      extraCategories: [],
      price: 175000,
      unitLabel: '/ hộp',
      stock: 25,
      status: 'selling',
      badgeText: 'QUÀ TẶNG',
      badgeTheme: 'gold',
      shortSummary: 'Bốn chiếc bánh trung thu với hương vị đa dạng, gửi trao lời chúc sum vầy.',
      description: 'Hộp quà Tứ Nguyệt gồm bốn hương vị tuyển chọn của Cổ Việt trong thiết kế hộp đỏ son sang trọng kèm túi xách và thiệp chúc tay.',
      storyHeadline: ['TRỌN VẸN.', 'CHỈN CHU.', 'ĐẬM TÌNH THÂN.'],
      storyBody: 'Mỗi hộp quà được đóng gói tỉ mỉ để trao gửi tấm lòng trân quý tới gia đình, bạn bè và đối tác mùa đoàn viên.',
      storyMotto: 'Món quà đoàn viên, lưu giữ vị quen.',
      specs: [
        { num: '01', title: 'KẾT CẤU & HƯƠNG VỊ', body: 'Kết hợp hài hòa 4 vị bánh nướng và bánh quy hạt đặc sắc nhất của bếp Cổ Việt.' },
        { num: '02', title: 'THÀNH PHẦN NỔI BẬT', body: 'Hộp cứng ép kim cao cấp kèm thiệp chúc tùy chỉnh theo yêu cầu khách đặt.' },
        { num: '03', title: 'BẢO QUẢN & THƯỞNG THỨC', body: 'Bảo quản nơi thoáng mát, dùng trong vòng 15 ngày kể từ ngày sản xuất.' },
      ],
      catalogImg: '/assets/v3/c6d21d28-9ed8-4f24-a0d5-422984b28fbc.webp',
      homeImg: '/assets/v3/0e40e42c-d3ba-47a9-8e2d-03bb33b3d714.webp',
      gallery: [
        '/assets/v3/c6d21d28-9ed8-4f24-a0d5-422984b28fbc.webp',
        '/assets/v3/0e40e42c-d3ba-47a9-8e2d-03bb33b3d714.webp',
        '/assets/v3/82ced8c9-e00f-4318-a4fe-18836b693ee3.webp',
      ],
      relatedSlugs: ['banh-kim-nguyet', 'banh-dong-tien-ngu-hat', 'banh-quy-hanh-nhan', 'banh-quy-cacao'],
      isCatalogMain: 0,
      isFeaturedHome: 0,
      sortOrder: 14,
      soldCount: 280,
    },
    {
      sku: 'CV-HQ-002',
      slug: 'banh-kim-nguyet',
      name: 'BÁNH KIM NGUYỆT',
      nameLines: ['BÁNH', 'KIM NGUYỆT'],
      categorySlug: 'hop-qua',
      categoryLabel: 'Hộp quà',
      extraCategories: ['banh-ngot'],
      price: 175000,
      unitLabel: '/ cái',
      stock: 30,
      status: 'selling',
      badgeText: 'MÙA TRĂNG',
      badgeTheme: 'gold',
      shortSummary: 'Vỏ bánh vàng, nhân bánh thơm ngon đậm đà mùa trăng đoàn viên.',
      description: 'Vỏ bánh nướng vàng óng ả ôm trọn nhân hạt sen trứng muối bùi béo đậm đà, lưu giữ trọn vẹn hương vị mùa trăng đoàn viên.',
      storyHeadline: ['VÀNG ÓNG.', 'ĐẬM ĐÀ.', 'VỊ ĐOÀN VIÊN.'],
      storyBody: 'Nướng thủ công theo bí quyết gia truyền của bếp bánh Cổ Việt, ít ngọt, thanh tao.',
      storyMotto: 'Gìn giữ vị quen. Kết nối tình thân.',
      specs: [
        { num: '01', title: 'KẾT CẤU & HƯƠNG VỊ', body: 'Vỏ bánh mềm thơm màu mật ong, nhân sen nhuyễn mịn cùng trứng muối béo bùi.' },
        { num: '02', title: 'THÀNH PHẦN NỔI BẬT', body: 'Hạt sen Huế, lòng đỏ trứng muối ủ vừa độ và mật đường tơ vàng.' },
        { num: '03', title: 'BẢO QUẢN & THƯỞNG THỨC', body: 'Thưởng thức tuyệt vời nhất cùng trà sen hoặc trà ô long nóng.' },
      ],
      catalogImg: '/assets/v3/cb86066e-b610-41d3-a567-dc47317a2620.webp',
      homeImg: '/assets/v3/cb86066e-b610-41d3-a567-dc47317a2620.webp',
      gallery: [
        '/assets/v3/cb86066e-b610-41d3-a567-dc47317a2620.webp',
        '/assets/v3/b5fd242e-2ee3-4bbc-a50d-9c8569711ecd.webp',
        '/assets/v3/e20a7dac-1ff3-403c-a7b4-e52a585e2931.webp',
      ],
      relatedSlugs: ['hop-qua-tu-nguyet', 'banh-dong-tien-ngu-hat', 'banh-quy-hanh-nhan', 'banh-quy-hanh-nhan-nho-kho'],
      isCatalogMain: 0,
      isFeaturedHome: 0,
      sortOrder: 15,
      soldCount: 340,
    },
    {
      sku: 'CV-BDL-002',
      slug: 'banh-mousse-viet-quat',
      name: 'BÁNH MOUSSE VIỆT QUẤT',
      nameLines: ['BÁNH MOUSSE', 'VIỆT QUẤT'],
      categorySlug: 'banh-dung-lanh',
      categoryLabel: 'Bánh dùng lạnh',
      extraCategories: [],
      price: 55000,
      unitLabel: '/ cái',
      stock: 26,
      status: 'selling',
      badgeText: 'THANH MÁT',
      badgeTheme: 'crimson',
      shortSummary: 'Lớp mousse mềm mịn kết hợp vị việt quất chua ngọt và đế cacao.',
      description: 'Lớp mousse mềm mịn kết hợp cùng vị việt quất chua ngọt tự nhiên và đế bánh cacao thơm nhẹ.',
      storyHeadline: ['MỀM MỊN.', 'CHUA THANH.', 'MÁT LẠNH.'],
      storyBody: 'Việt quất tươi xay nhuyễn hòa quyện kem lạnh tạo sắc tím trang nhã và vị thanh tao.',
      storyMotto: 'Chút dịu mát cho ngày thêm thư thái.',
      specs: [
        { num: '01', title: 'KẾT CẤU & HƯƠNG VỊ', body: 'Mousse tan mịn trên đầu lưỡi, cân bằng giữa chua nhẹ và béo dịu.' },
        { num: '02', title: 'THÀNH PHẦN NỔI BẬT', body: 'Quả việt quất tươi, kem whipping Pháp và cốt bông lan cacao.' },
        { num: '03', title: 'BẢO QUẢN & THƯỞNG THỨC', body: 'Giữ lạnh 2–6°C trước khi dùng.' },
      ],
      catalogImg: '/assets/v3/9f9de482-e741-4556-8c92-51af615bb480.webp',
      homeImg: '/assets/v3/9f9de482-e741-4556-8c92-51af615bb480.webp',
      gallery: [
        '/assets/v3/9f9de482-e741-4556-8c92-51af615bb480.webp',
        '/assets/v3/6158f9e2-2449-4288-9d25-848cc0385c96.webp',
        '/assets/v3/1f0746a5-735e-4a54-8ff5-220448f28c48.webp',
      ],
      relatedSlugs: ['banh-tiramisu', 'dau-rung-hoa-hong', 'banh-mochi-socola', 'banh-quy-bo-nhan-mut'],
      isCatalogMain: 0,
      isFeaturedHome: 0,
      sortOrder: 16,
      soldCount: 295,
    },
    {
      sku: 'CV-SC-003',
      slug: 'banh-mochi-socola',
      name: 'BÁNH MOCHI SOCOLA',
      nameLines: ['BÁNH MOCHI', 'SOCOLA'],
      categorySlug: 'socola',
      categoryLabel: 'Socola',
      extraCategories: ['banh-dung-lanh'],
      price: 50000,
      unitLabel: '/ cái',
      stock: 35,
      status: 'selling',
      badgeText: 'MỀM DẺO',
      badgeTheme: 'dark',
      shortSummary: 'Lớp vỏ mềm dẻo bao bọc nhân socola tan chảy ngọt đắng.',
      description: 'Lớp vỏ mochi mềm dẻo bao bọc nhân ganache socola tan chảy, mang đến vị ngọt đắng đầy cuốn hút.',
      storyHeadline: ['MỀM DẺO.', 'TAN CHẢY.', 'NGỌT ĐẮNG.'],
      storyBody: 'Sự kết hợp thú vị giữa vỏ nếp dẻo mịn kiểu Á Đông và nhân sô-cô-la Pháp đậm vị.',
      storyMotto: 'Nhỏ xinh mà tròn đầy dư vị.',
      specs: [
        { num: '01', title: 'KẾT CẤU & HƯƠNG VỊ', body: 'Vỏ dẻo mềm mát lạnh ôm nhân socola sánh mịn.' },
        { num: '02', title: 'THÀNH PHẦN NỔI BẬT', body: 'Bột nếp tuyển chọn, cacao nguyên chất và kem ganache socola đen.' },
        { num: '03', title: 'BẢO QUẢN & THƯỞNG THỨC', body: 'Bảo quản ngăn mát tủ lạnh, dùng trong 48 giờ.' },
      ],
      catalogImg: '/assets/v3/2446a502-67bb-4cbe-84f3-2fb62a88fcfa.webp',
      homeImg: '/assets/v3/2446a502-67bb-4cbe-84f3-2fb62a88fcfa.webp',
      gallery: [
        '/assets/v3/2446a502-67bb-4cbe-84f3-2fb62a88fcfa.webp',
        '/assets/v3/b301ec20-99b5-4815-ae4a-8eba075428b6.webp',
        '/assets/v3/3066dfc9-72b6-4206-9253-4e1fcb0c791c.webp',
      ],
      relatedSlugs: ['banh-quy-cacao', 'banh-quy-socola', 'banh-tiramisu', 'valrhona-co-dien'],
      isCatalogMain: 0,
      isFeaturedHome: 0,
      sortOrder: 17,
      soldCount: 270,
    },
    {
      sku: 'CV-BN-004',
      slug: 'banh-canele',
      name: 'BÁNH CANELÉ',
      nameLines: ['BÁNH', 'CANELÉ'],
      categorySlug: 'banh-ngot',
      categoryLabel: 'Bánh ngọt',
      extraCategories: [],
      price: 35000,
      unitLabel: '/ cái',
      stock: 40,
      status: 'selling',
      badgeText: 'BORDEAUX',
      badgeTheme: 'gold',
      shortSummary: 'Lớp vỏ caramel giòn thơm, bên trong mềm ẩm hương vani dịu nhẹ.',
      description: 'Lớp vỏ caramel nướng khuôn đồng giòn thơm, bên trong mềm ẩm tổ ong, hòa quyện cùng hương vani Tahiti dịu nhẹ.',
      storyHeadline: ['VỎ GIÒN.', 'RUỘT MỀM.', 'THƠM VANI.'],
      storyBody: 'Nướng chậm trong khuôn đồng truyền thống để tạo lớp vỏ nâu óng ả giòn rụm đặc trưng vùng Bordeaux.',
      storyMotto: 'Chút cổ điển Pháp giữa lòng Cổ Việt.',
      specs: [
        { num: '01', title: 'KẾT CẤU & HƯƠNG VỊ', body: 'Tương phản cuốn hút giữa vỏ caramel giòn và ruột custard mềm ẩm.' },
        { num: '02', title: 'THÀNH PHẦN NỔI BẬT', body: 'Quả vani tự nhiên, trứng gà tươi, sữa nguyên kem và chút rượu rum nhẹ.' },
        { num: '03', title: 'BẢO QUẢN & THƯỞNG THỨC', body: 'Dùng ngon nhất trong ngày để vỏ giữ trọn độ giòn.' },
      ],
      catalogImg: '/assets/v3/d5cb8cbe-16b6-4610-afff-2067e336f8fa.webp',
      homeImg: '/assets/v3/d5cb8cbe-16b6-4610-afff-2067e336f8fa.webp',
      gallery: [
        '/assets/v3/d5cb8cbe-16b6-4610-afff-2067e336f8fa.webp',
        '/assets/v3/466dd6bd-33af-4da4-b993-aec42e144b9b.webp',
        '/assets/14034713-fba5-4646-af42-f59ea0342517.webp',
      ],
      relatedSlugs: ['croissant-bo-normandy', 'valrhona-co-dien', 'banh-quy-bo-nhan-mut', 'banh-quy-bo-sua'],
      isCatalogMain: 0,
      isFeaturedHome: 0,
      sortOrder: 18,
      soldCount: 330,
    },
    // 9 dòng Bánh Trung Thu mới cập nhật từ Figma frame 1496:8824
    {
      sku: 'CV-TT-001',
      slug: 'banh-trung-thu-dau-xanh',
      name: 'BÁNH TRUNG THU ĐẬU XANH',
      nameLines: ['BÁNH TRUNG THU', 'ĐẬU XANH'],
      categorySlug: 'banh-trung-thu',
      categoryLabel: 'Bánh trung thu',
      extraCategories: ['hop-qua'],
      price: 70000,
      unitLabel: '/ cái',
      stock: 60,
      status: 'selling',
      badgeText: 'TRUYỀN THỐNG',
      badgeTheme: 'gold',
      shortSummary: 'Vỏ bánh nướng vàng thơm, ôm lớp nhân đậu xanh mềm mịn, bùi nhẹ.',
      description: 'Vỏ bánh nướng vàng thơm màu mật ong, ôm trọn lớp nhân đậu xanh sên chậm mềm mịn, bùi nhẹ và thanh tao chuẩn vị truyền thống Cổ Việt.',
      storyHeadline: ['VỎ VÀNG THƠM.', 'NHÂN ĐẬU MỊN.', 'TRỌN VỊ ĐOÀN VIÊN.'],
      storyBody: 'Đậu xanh đãi vỏ ninh nhuyễn và sên tay tỉ mỉ để giữ độ ẩm mịn tự nhiên, vị ngọt thanh không gắt, quyện cùng vỏ bánh nướng thơm dịu.',
      storyMotto: 'Gìn giữ vị quen. Kết nối tình thân.',
      specs: [
        { num: '01', title: 'KẾT CẤU & HƯƠNG VỊ', body: 'Vỏ bánh nướng mềm thơm ôm lớp nhân đậu xanh nhuyễn mịn, bùi thanh.' },
        { num: '02', title: 'THÀNH PHẦN NỔI BẬT', body: 'Đậu xanh tuyển chọn hạt mẩy, mật đường ủ truyền thống và dầu thực vật tinh luyện.' },
        { num: '03', title: 'BẢO QUẢN & THƯỞNG THỨC', body: 'Bảo quản nơi khô thoáng, thưởng thức tuyệt nhất cùng chén trà sen nóng.' },
      ],
      catalogImg: '/assets/v3/a633cf64-571c-4290-90df-d0b84a388493.webp',
      homeImg: '/assets/v3/a633cf64-571c-4290-90df-d0b84a388493.webp',
      gallery: [
        '/assets/v3/a633cf64-571c-4290-90df-d0b84a388493.webp',
        '/assets/v3/cb86066e-b610-41d3-a567-dc47317a2620.webp',
        '/assets/v3/c6d21d28-9ed8-4f24-a0d5-422984b28fbc.webp',
      ],
      relatedSlugs: ['banh-trung-thu-macha-trung-muoi', 'banh-trung-thu-thap-cam', 'banh-trung-thu-hat-sen', 'hop-qua-tu-nguyet'],
      isCatalogMain: 1,
      isFeaturedHome: 0,
      sortOrder: 19,
      soldCount: 410,
    },
    {
      sku: 'CV-TT-002',
      slug: 'banh-trung-thu-macha-trung-muoi',
      name: 'BÁNH TRUNG THU MATCHA TRỨNG MUỐI',
      nameLines: ['BÁNH TRUNG THU', 'MATCHA TRỨNG MUỐI'],
      categorySlug: 'banh-trung-thu',
      categoryLabel: 'Bánh trung thu',
      extraCategories: ['hop-qua'],
      price: 70000,
      unitLabel: '/ cái',
      stock: 55,
      status: 'selling',
      badgeText: 'BÁN CHẠY',
      badgeTheme: 'crimson',
      shortSummary: 'Nhân matcha thơm vị trà, đắng nhẹ, cân bằng với vị mặn béo của trứng.',
      description: 'Nhân trà xanh matcha thơm mát, chát dịu nhẹ nhàng cân bằng hoàn hảo với lòng đỏ trứng muối ủ bùi mặn béo ở chính giữa.',
      storyHeadline: ['THƠM VỊ TRÀ.', 'MẶN BÉO.', 'CÂN BẰNG TINH TẾ.'],
      storyBody: 'Sự giao thoa hiện đại giữa bột trà xanh thanh khiết và lòng đỏ trứng muối vàng ươm tạo nên điểm nhấn hương vị cuốn hút không ngấy.',
      storyMotto: 'Chút thanh mát trà xanh giữa đêm trăng sáng.',
      specs: [
        { num: '01', title: 'KẾT CẤU & HƯƠNG VỊ', body: 'Nhân matcha dẻo mịn, hậu vị trà thơm nhẹ quyện trứng muối mặn bùi.' },
        { num: '02', title: 'THÀNH PHẦN NỔI BẬT', body: 'Bột trà xanh nguyên chất, hạt sen nền mịn và lòng đỏ trứng vịt muối.' },
        { num: '03', title: 'BẢO QUẢN & THƯỞNG THỨC', body: 'Đậy kín sau khi cắt bánh, dùng kèm trà ô long hoặc trà nhài ấm.' },
      ],
      catalogImg: '/assets/v3/2419c3cb-04ce-49ce-996e-95b0d59ea31d.webp',
      homeImg: '/assets/v3/2419c3cb-04ce-49ce-996e-95b0d59ea31d.webp',
      gallery: [
        '/assets/v3/2419c3cb-04ce-49ce-996e-95b0d59ea31d.webp',
        '/assets/v3/a633cf64-571c-4290-90df-d0b84a388493.webp',
        '/assets/v3/c6d21d28-9ed8-4f24-a0d5-422984b28fbc.webp',
      ],
      relatedSlugs: ['banh-trung-thu-dau-xanh', 'banh-trung-thu-thap-cam', 'banh-trung-thu-socola', 'hop-qua-tu-nguyet'],
      isCatalogMain: 1,
      isFeaturedHome: 0,
      sortOrder: 20,
      soldCount: 465,
    },
    {
      sku: 'CV-TT-003',
      slug: 'banh-trung-thu-thap-cam',
      name: 'BÁNH TRUNG THU THẬP CẨM',
      nameLines: ['BÁNH TRUNG THU', 'THẬP CẨM'],
      categorySlug: 'banh-trung-thu',
      categoryLabel: 'Bánh trung thu',
      extraCategories: ['hop-qua'],
      price: 75000,
      unitLabel: '/ cái',
      stock: 68,
      status: 'selling',
      badgeText: 'ĐẶC TRƯNG',
      badgeTheme: 'crimson',
      shortSummary: 'Nhân thập cẩm mặn ngọt hài hòa, xen chút giòn bùi của các loại hạt.',
      description: 'Nhân thập cẩm truyền thống mặn ngọt hài hòa, quy tụ hạt điều, hạt dưa, mứt bí, lạp xưởng, lá chanh thái chỉ và lòng đỏ trứng muối.',
      storyHeadline: ['ĐẦY ĐẶN.', 'HÀI HÒA.', 'HỒN CỐT TRĂNG XƯA.'],
      storyBody: 'Mỗi chiếc bánh thập cẩm Cổ Việt lưu giữ đúng hương lá chanh thanh mảnh và độ giòn bùi của ngũ hạt rang mộc.',
      storyMotto: 'Vẹn vị đoàn viên trong từng lát cắt.',
      specs: [
        { num: '01', title: 'KẾT CẤU & HƯƠNG VỊ', body: 'Nhân hạt giòn bùi đan xen vị mặn ngọt đậm đà và hương lá chanh thơm dịu.' },
        { num: '02', title: 'THÀNH PHẦN NỔI BẬT', body: 'Ngũ hạt rang mới, mứt cổ truyền, lạp xưởng thượng hạng và trứng muối.' },
        { num: '03', title: 'BẢO QUẢN & THƯỞNG THỨC', body: 'Bảo quản nơi thoáng mát, nhâm nhi cùng trà mạn đậm vị.' },
      ],
      catalogImg: '/assets/v3/2b94f885-72d6-4a19-b89a-83d8dc504c16.webp',
      homeImg: '/assets/v3/2b94f885-72d6-4a19-b89a-83d8dc504c16.webp',
      gallery: [
        '/assets/v3/2b94f885-72d6-4a19-b89a-83d8dc504c16.webp',
        '/assets/v3/efdb3962-568e-4ce1-8d8f-f16c3b2a2bf0.webp',
        '/assets/v3/c6d21d28-9ed8-4f24-a0d5-422984b28fbc.webp',
      ],
      relatedSlugs: ['banh-trung-thu-dau-xanh', 'banh-trung-thu-hat-sen', 'banh-kim-nguyet', 'hop-qua-tu-nguyet'],
      isCatalogMain: 1,
      isFeaturedHome: 0,
      sortOrder: 21,
      soldCount: 520,
    },
    {
      sku: 'CV-TT-004',
      slug: 'banh-trung-thu-socola',
      name: 'BÁNH TRUNG THU SOCOLA',
      nameLines: ['BÁNH TRUNG THU', 'SOCOLA'],
      categorySlug: 'banh-trung-thu',
      categoryLabel: 'Bánh trung thu',
      extraCategories: ['socola', 'hop-qua'],
      price: 70000,
      unitLabel: '/ cái',
      stock: 48,
      status: 'selling',
      badgeText: 'HIỆN ĐẠI',
      badgeTheme: 'dark',
      shortSummary: 'Nhân socola mềm mịn, thơm đậm vị cacao, ngọt dịu và hơi đắng nhẹ.',
      description: 'Nhân socola đen mềm mịn, thơm đậm vị cacao nguyên chất, vị ngọt dịu cân bằng cùng hậu đắng thanh lịch.',
      storyHeadline: ['ĐẬM CACAO.', 'MỀM MỊN.', 'PHÁ CÁCH HIỆN ĐẠI.'],
      storyBody: 'Kết hợp kỹ nghệ bánh nướng Á Đông với sô-cô-la nguyên chất tạo nên chiếc bánh mùa trăng quyến rũ cho người trẻ.',
      storyMotto: 'Ngọt đắng tinh tế, gắn kết yêu thương.',
      specs: [
        { num: '01', title: 'KẾT CẤU & HƯƠNG VỊ', body: 'Nhân cacao dẻo mượt, đậm hương socola với hậu đắng nhẹ thanh thoát.' },
        { num: '02', title: 'THÀNH PHẦN NỔI BẬT', body: 'Bột cacao nguyên chất, sô-cô-la đen 70% và hạt sen sên mịn.' },
        { num: '03', title: 'BẢO QUẢN & THƯỞNG THỨC', body: 'Dùng ngon ở nhiệt độ phòng hoặc làm mát nhẹ 15 phút trước khi cắt.' },
      ],
      catalogImg: '/assets/v3/da3aa489-22b3-4c1c-ad86-79675108efaf.webp',
      homeImg: '/assets/v3/da3aa489-22b3-4c1c-ad86-79675108efaf.webp',
      gallery: [
        '/assets/v3/da3aa489-22b3-4c1c-ad86-79675108efaf.webp',
        '/assets/v3/2419c3cb-04ce-49ce-996e-95b0d59ea31d.webp',
        '/assets/v3/c6d21d28-9ed8-4f24-a0d5-422984b28fbc.webp',
      ],
      relatedSlugs: ['banh-trung-thu-macha-trung-muoi', 'banh-trung-thu-me-den', 'banh-quy-socola', 'banh-mochi-socola'],
      isCatalogMain: 1,
      isFeaturedHome: 0,
      sortOrder: 22,
      soldCount: 295,
    },
    {
      sku: 'CV-TT-005',
      slug: 'banh-trung-thu-khoai-mon',
      name: 'BÁNH TRUNG THU KHOAI MÔN',
      nameLines: ['BÁNH TRUNG THU', 'KHOAI MÔN'],
      categorySlug: 'banh-trung-thu',
      categoryLabel: 'Bánh trung thu',
      extraCategories: ['hop-qua'],
      price: 40000,
      unitLabel: '/ cái',
      stock: 52,
      status: 'selling',
      badgeText: 'BÙI DẺO',
      badgeTheme: 'gold',
      shortSummary: 'Nhân khoai môn mềm dẻo, bùi béo, có hương thơm nhẹ và vị ngọt dịu.',
      description: 'Nhân khoai môn tím tự nhiên mềm dẻo, bùi béo, lan tỏa hương thơm mộc mạc và vị ngọt dịu dàng.',
      storyHeadline: ['MỀM DẺO.', 'BÙI BÉO.', 'SẮC TÍM DỊU DÀNG.'],
      storyBody: 'Khoai môn sáp hấp chín sên chậm giữ trọn sắc tím tự nhiên và vị bùi dẻo thân thuộc của quê nhà.',
      storyMotto: 'Mộc mạc vị khoai, ấm áp tình thân.',
      specs: [
        { num: '01', title: 'KẾT CẤU & HƯƠNG VỊ', body: 'Vỏ nướng mỏng mềm ôm nhân khoai môn dẻo bùi, ít ngọt.' },
        { num: '02', title: 'THÀNH PHẦN NỔI BẬT', body: 'Khoai môn sáp tươi tuyển chọn, hạt dưa rang và mật đường thanh.' },
        { num: '03', title: 'BẢO QUẢN & THƯỞNG THỨC', body: 'Bảo quản nơi khô mát, dùng kèm trà lài hoặc trà xanh.' },
      ],
      catalogImg: '/assets/v3/f0236d86-b294-439a-9fe3-6de3bf76fcf7.webp',
      homeImg: '/assets/v3/f0236d86-b294-439a-9fe3-6de3bf76fcf7.webp',
      gallery: [
        '/assets/v3/f0236d86-b294-439a-9fe3-6de3bf76fcf7.webp',
        '/assets/v3/a633cf64-571c-4290-90df-d0b84a388493.webp',
        '/assets/v3/c6d21d28-9ed8-4f24-a0d5-422984b28fbc.webp',
      ],
      relatedSlugs: ['banh-trung-thu-dau-do', 'banh-trung-thu-dau-xanh', 'banh-trung-thu-hat-sen', 'banh-trung-thu-sau-rieng'],
      isCatalogMain: 1,
      isFeaturedHome: 0,
      sortOrder: 23,
      soldCount: 318,
    },
    {
      sku: 'CV-TT-006',
      slug: 'banh-trung-thu-sau-rieng',
      name: 'BÁNH TRUNG THU SẦU RIÊNG',
      nameLines: ['BÁNH TRUNG THU', 'SẦU RIÊNG'],
      categorySlug: 'banh-trung-thu',
      categoryLabel: 'Bánh trung thu',
      extraCategories: ['hop-qua'],
      price: 50000,
      unitLabel: '/ cái',
      stock: 44,
      status: 'selling',
      badgeText: 'ĐẬM HƯƠNG',
      badgeTheme: 'gold',
      shortSummary: 'Nhân sầu riêng béo mịn, dậy hương đặc trưng ngay từ miếng đầu tiên.',
      description: 'Nhân sầu riêng chín cây hòa quyện đậu xanh mịn màng, béo thơm dậy hương đặc trưng ngay từ miếng đầu tiên.',
      storyHeadline: ['BÉO MỊN.', 'DẬY HƯƠNG.', 'NGỌT NGÀO PHƯƠNG NAM.'],
      storyBody: 'Thịt sầu riêng tươi chín tự nhiên được sên cùng nền đậu xanh mịn giúp giữ trọn hương thơm nồng nàn mà vẫn thanh vị.',
      storyMotto: 'Hương vị nồng nàn cho đêm trăng đáng nhớ.',
      specs: [
        { num: '01', title: 'KẾT CẤU & HƯƠNG VỊ', body: 'Lớp vỏ mềm dẻo ôm nhân sầu riêng sánh mịn, thơm béo tự nhiên.' },
        { num: '02', title: 'THÀNH PHẦN NỔI BẬT', body: 'Cơm sầu riêng Ri6 chín cây và đậu xanh đãi vỏ.' },
        { num: '03', title: 'BẢO QUẢN & THƯỞNG THỨC', body: 'Đậy kín hộp sau khi mở, thưởng thức cùng trà nóng đậm vị.' },
      ],
      catalogImg: '/assets/v3/7210fb82-126e-4496-b450-da007c47cf78.webp',
      homeImg: '/assets/v3/7210fb82-126e-4496-b450-da007c47cf78.webp',
      gallery: [
        '/assets/v3/7210fb82-126e-4496-b450-da007c47cf78.webp',
        '/assets/v3/4d534a7f-1b79-4991-89d1-d3f305d75553.webp',
        '/assets/v3/c6d21d28-9ed8-4f24-a0d5-422984b28fbc.webp',
      ],
      relatedSlugs: ['banh-trung-thu-khoai-mon', 'banh-trung-thu-hat-sen', 'banh-trung-thu-dau-xanh', 'hop-qua-tu-nguyet'],
      isCatalogMain: 1,
      isFeaturedHome: 0,
      sortOrder: 24,
      soldCount: 276,
    },
    {
      sku: 'CV-TT-007',
      slug: 'banh-trung-thu-hat-sen',
      name: 'BÁNH TRUNG THU HẠT SEN',
      nameLines: ['BÁNH TRUNG THU', 'HẠT SEN'],
      categorySlug: 'banh-trung-thu',
      categoryLabel: 'Bánh trung thu',
      extraCategories: ['hop-qua'],
      price: 70000,
      unitLabel: '/ cái',
      stock: 58,
      status: 'selling',
      badgeText: 'THANH TAO',
      badgeTheme: 'crimson',
      shortSummary: 'Nhân hạt sen mịn màng, bùi thanh và để lại vị ngọt nhẹ nơi đầu lưỡi.',
      description: 'Nhân hạt sen Huế sên nhuyễn mịn màng, bùi thanh thuần khiết và để lại dư vị ngọt nhẹ thanh tao nơi đầu lưỡi.',
      storyHeadline: ['MỊN MÀNG.', 'BÙI THANH.', 'TINH HOA SEN VIỆT.'],
      storyBody: 'Từ những hạt sen bở thơm được tách tâm kỹ lưỡng và sên nhỏ lửa nhiều giờ tạo nên thức quà trăng thanh quý.',
      storyMotto: 'Thanh tao hương sen, sum vầy đêm trăng.',
      specs: [
        { num: '01', title: 'KẾT CẤU & HƯƠNG VỊ', body: 'Nhân sen mượt mà tan nhẹ, vị ngọt thanh và hương sen thoang thoảng.' },
        { num: '02', title: 'THÀNH PHẦN NỔI BẬT', body: 'Hạt sen Huế tuyển chọn, hạt dưa tách vỏ và mật đường tinh khiết.' },
        { num: '03', title: 'BẢO QUẢN & THƯỞNG THỨC', body: 'Thưởng thức hoàn hảo nhất cùng ấm trà ướp sen Tây Hồ.' },
      ],
      catalogImg: '/assets/v3/4d534a7f-1b79-4991-89d1-d3f305d75553.webp',
      homeImg: '/assets/v3/4d534a7f-1b79-4991-89d1-d3f305d75553.webp',
      gallery: [
        '/assets/v3/4d534a7f-1b79-4991-89d1-d3f305d75553.webp',
        '/assets/v3/a633cf64-571c-4290-90df-d0b84a388493.webp',
        '/assets/v3/cb86066e-b610-41d3-a567-dc47317a2620.webp',
      ],
      relatedSlugs: ['banh-trung-thu-dau-xanh', 'banh-trung-thu-thap-cam', 'banh-kim-nguyet', 'hop-qua-tu-nguyet'],
      isCatalogMain: 1,
      isFeaturedHome: 0,
      sortOrder: 25,
      soldCount: 440,
    },
    {
      sku: 'CV-TT-008',
      slug: 'banh-trung-thu-dau-do',
      name: 'BÁNH TRUNG THU ĐẬU ĐỎ',
      nameLines: ['BÁNH TRUNG THU', 'ĐẬU ĐỎ'],
      categorySlug: 'banh-trung-thu',
      categoryLabel: 'Bánh trung thu',
      extraCategories: ['hop-qua'],
      price: 70000,
      unitLabel: '/ cái',
      stock: 50,
      status: 'selling',
      badgeText: 'NGỌT DỊU',
      badgeTheme: 'crimson',
      shortSummary: 'Nhân đậu đỏ mềm mịn, thơm vị đậu, bùi nhẹ và ngọt vừa.',
      description: 'Nhân đậu đỏ Azuki ninh mềm sên mịn, thơm vị đậu tự nhiên, bùi nhẹ và ngọt vừa phải rất dễ thưởng thức.',
      storyHeadline: ['MỀM MỊN.', 'THƠM BÙI.', 'MAY MẮN ĐOÀN VIÊN.'],
      storyBody: 'Đậu đỏ tượng trưng cho lời chúc may mắn và an lành được bếp Cổ Việt chế biến ít ngọt, giữ trọn hương đậu ấm áp.',
      storyMotto: 'Trao sắc đỏ may mắn, gửi trọn chân tình.',
      specs: [
        { num: '01', title: 'KẾT CẤU & HƯƠNG VỊ', body: 'Nhân đậu đỏ mịn dẻo, bùi thơm tự nhiên hòa cùng vỏ nướng vàng ươm.' },
        { num: '02', title: 'THÀNH PHẦN NỔI BẬT', body: 'Đậu đỏ Azuki hạt nhỏ thơm bùi và mật đường ủ thủ công.' },
        { num: '03', title: 'BẢO QUẢN & THƯỞNG THỨC', body: 'Bảo quản nơi khô thoáng, dùng cùng trà gạo rang hoặc trà xanh.' },
      ],
      catalogImg: '/assets/v3/d1e79cfb-6b4b-43de-baf8-ef1ea8331d81.webp',
      homeImg: '/assets/v3/d1e79cfb-6b4b-43de-baf8-ef1ea8331d81.webp',
      gallery: [
        '/assets/v3/d1e79cfb-6b4b-43de-baf8-ef1ea8331d81.webp',
        '/assets/v3/f0236d86-b294-439a-9fe3-6de3bf76fcf7.webp',
        '/assets/v3/c6d21d28-9ed8-4f24-a0d5-422984b28fbc.webp',
      ],
      relatedSlugs: ['banh-trung-thu-me-den', 'banh-trung-thu-khoai-mon', 'banh-trung-thu-dau-xanh', 'hop-qua-tu-nguyet'],
      isCatalogMain: 1,
      isFeaturedHome: 0,
      sortOrder: 26,
      soldCount: 288,
    },
    {
      sku: 'CV-TT-009',
      slug: 'banh-trung-thu-me-den',
      name: 'BÁNH TRUNG THU MÈ ĐEN',
      nameLines: ['BÁNH TRUNG THU', 'MÈ ĐEN'],
      categorySlug: 'banh-trung-thu',
      categoryLabel: 'Bánh trung thu',
      extraCategories: ['hop-qua'],
      price: 50000,
      unitLabel: '/ cái',
      stock: 46,
      status: 'selling',
      badgeText: 'THƯỢNG HẠNG',
      badgeTheme: 'dark',
      shortSummary: 'Nhân mè đen dậy mùi mè rang, vị béo bùi đậm đà và ngọt nhẹ.',
      description: 'Vỏ bánh tinh than tre huyền bí ôm lớp nhân mè đen rang mộc dậy hương thơm nồng, vị béo bùi đậm đà cùng tâm kem sữa mềm mượt.',
      storyHeadline: ['THƠM MÈ RANG.', 'BÉO BÙI.', 'DƯ VỊ SÂU LẮNG.'],
      storyBody: 'Mè đen hạt chắc được rang vừa lửa rồi xay mịn sên chậm, mang lại vị bùi béo bổ dưỡng và sắc đen sang trọng.',
      storyMotto: 'Đậm đà hương mè rang, tinh tế vị trăng rằm.',
      specs: [
        { num: '01', title: 'KẾT CẤU & HƯƠNG VỊ', body: 'Nhân mè đen sánh mịn dậy mùi thơm rang mộc cùng điểm nhấn nhân kem béo dịu.' },
        { num: '02', title: 'THÀNH PHẦN NỔI BẬT', body: 'Mè đen rang thủ công, nhân kem phô mai sữa nhẹ và vỏ bánh mềm.' },
        { num: '03', title: 'BẢO QUẢN & THƯỞNG THỨC', body: 'Bảo quản nơi thoáng mát, nhâm nhi cùng trà phổ nhĩ hoặc ô long.' },
      ],
      catalogImg: '/assets/v3/eeb1ce21-91c5-40de-a575-23a00c66819c.webp',
      homeImg: '/assets/v3/eeb1ce21-91c5-40de-a575-23a00c66819c.webp',
      gallery: [
        '/assets/v3/eeb1ce21-91c5-40de-a575-23a00c66819c.webp',
        '/assets/v3/da3aa489-22b3-4c1c-ad86-79675108efaf.webp',
        '/assets/v3/c6d21d28-9ed8-4f24-a0d5-422984b28fbc.webp',
      ],
      relatedSlugs: ['banh-trung-thu-dau-do', 'banh-trung-thu-socola', 'banh-trung-thu-hat-sen', 'hop-qua-tu-nguyet'],
      isCatalogMain: 1,
      isFeaturedHome: 0,
      sortOrder: 27,
      soldCount: 342,
    },
  ];

  for (const p of productsSeed) {
    insertProd.run(
      p.sku, p.slug, p.name, JSON.stringify(p.nameLines), p.categorySlug, p.categoryLabel, JSON.stringify(p.extraCategories),
      p.price, p.unitLabel, p.stock, p.status, p.badgeText, p.badgeTheme, p.shortSummary, p.description,
      'BẾP BÁNH CỔ VIỆT', JSON.stringify(p.storyHeadline), p.storyBody, p.storyMotto, JSON.stringify(p.specs),
      p.catalogImg, p.homeImg, JSON.stringify(p.gallery), JSON.stringify(p.relatedSlugs),
      p.isCatalogMain, p.isFeaturedHome, p.sortOrder, p.soldCount
    );
  }

  // 5. Seed Vouchers (matching Admin 10 + Customer Voucher Wallet)
  const insertVoucher = db.prepare(`
    INSERT INTO vouchers (code, title, description, discount_type, discount_value, min_order_amount, max_discount, usage_limit, used_count, valid_until, channel, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const vouchersSeed = [
    ['BANMOI30', 'Giảm 30.000đ chào bạn mới', 'Áp dụng cho đơn bánh từ 199.000đ trên toàn hệ thống.', 'fixed', 30000, 199000, 30000, 500, 142, '2026-12-31', 'all', 'active'],
    ['TRONVI10', 'Ưu đãi 10% mùa đoàn viên', 'Giảm 10% (tối đa 50.000đ) cho đơn từ 150.000đ.', 'percent', 10, 150000, 50000, 300, 88, '2026-12-31', 'all', 'active'],
    ['COVIET15', 'Ưu đãi thành viên 15%', 'Giảm 15% (tối đa 80.000đ) cho đơn hàng trực tuyến.', 'percent', 15, 100000, 80000, 400, 96, '2026-12-31', 'all', 'active'],
    ['NHANTAIQUAY', 'Ưu đãi 20.000đ nhận tại quầy', 'Dành riêng cho đơn đặt trước và ghé nhận tại cửa hàng Tràng Tiền / Pasteur.', 'fixed', 20000, 100000, 20000, 250, 64, '2026-12-31', 'pickup', 'active'],
    ['HOPQUA50', 'Giảm 50.000đ đơn hộp quà biếu', 'Áp dụng cho đơn từ 350.000đ trở lên.', 'fixed', 50000, 350000, 50000, 150, 41, '2026-12-25', 'all', 'active'],
  ];
  for (const v of vouchersSeed) insertVoucher.run(...v);

  const v1 = db.prepare('SELECT id FROM vouchers WHERE code = ?').get('BANMOI30');
  const v2 = db.prepare('SELECT id FROM vouchers WHERE code = ?').get('NHANTAIQUAY');
  db.prepare('INSERT INTO user_vouchers (user_id, voucher_id, status) VALUES (?, ?, ?)').run(thuHa.id, v1.id, 'available');
  db.prepare('INSERT INTO user_vouchers (user_id, voucher_id, status) VALUES (?, ?, ?)').run(thuHa.id, v2.id, 'available');

  // 6. Seed Stores (matching Admin 12 & Store Pickup 1245:5969)
  const insertStore = db.prepare(`
    INSERT INTO stores (code, name, address, hours_open, hours_close, service_note, allow_pickup, show_on_web, status, base_today_revenue, base_today_orders)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertStore.run('trang-tien', 'Cổ Việt — Tràng Tiền', '48 Tràng Tiền, Hoàn Kiếm, Hà Nội', '07:00', '21:30', 'Nhận bánh tại quầy & giao hàng', 1, 1, 'open', 11280000, 78);
  insertStore.run('pasteur', 'Cổ Việt — Pasteur', '128 Pasteur, Quận 1, TP.HCM', '07:00', '21:30', 'Nhận bánh tại quầy & giao hàng', 1, 1, 'open', 7360000, 50);

  // 7. Seed Orders (matching Admin 02, 03, 04 + Customer Order History)
  const insertOrder = db.prepare(`
    INSERT INTO orders (
      order_code, user_id, customer_name, customer_phone, customer_email,
      delivery_method, province, ward, street_address, address_summary,
      pickup_store_code, pickup_store_name, pickup_date_label, pickup_slot,
      payment_method, payment_status, voucher_code,
      subtotal, shipping_fee, discount_amount, grand_total, total_items, note, status, store_code, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertOrderItem = db.prepare(`
    INSERT INTO order_items (order_id, product_slug, product_name, product_img, unit_price, quantity, pack_label, line_total)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const sampleOrders = [
    {
      code: 'CV261130-028',
      userId: thuHa.id,
      name: 'Nguyễn Thu Hà',
      phone: '0908 234 567',
      email: 'khachhang@coviet.vn',
      method: 'delivery',
      province: 'Hà Nội',
      ward: 'Phường Tràng Tiền, Hoàn Kiếm',
      street: '24 Lý Thường Kiệt',
      addrSummary: '24 Lý Thường Kiệt, Phường Tràng Tiền, Hoàn Kiếm, Hà Nội',
      pickupCode: '',
      pickupName: '',
      pickupDate: '',
      pickupSlot: '',
      payMethod: 'cod',
      payStatus: 'unpaid',
      voucher: '',
      subtotal: 280000,
      ship: 30000,
      discount: 0,
      total: 310000,
      count: 4,
      note: 'Giao giờ hành chính tại quầy lễ tân giúp mình nhé.',
      status: 'pending',
      store: 'trang-tien',
      createdAt: '2026-11-30 10:24:00',
      items: [
        ['banh-dong-tien-ngu-hat', 'BÁNH ĐỒNG TIỀN NGŨ HẠT', '/assets/v3/ef552316-d20a-41c3-9b44-fd68574c5236.webp', 70000, 2, '1 CÁI', 140000],
        ['banh-quy-hanh-nhan-nho-kho', 'BÁNH QUY HẠNH NHÂN NHO KHÔ', '/assets/v3/e12bd38b-41bf-4ed5-bfe7-1ab351b2a8fc.webp', 70000, 2, '1 CÁI', 140000],
      ],
    },
    {
      code: 'CV261130-027',
      userId: null,
      name: 'Trần Đức Huy',
      phone: '0912 876 543',
      email: 'duchuy.tran@gmail.com',
      method: 'pickup',
      province: 'TP. Hồ Chí Minh',
      ward: 'Quận 1',
      street: '128 Pasteur',
      addrSummary: 'Nhận tại cửa hàng Cổ Việt — Pasteur (14:00 – 16:00)',
      pickupCode: 'pasteur',
      pickupName: 'Cổ Việt — Pasteur',
      pickupDate: 'Hôm nay',
      pickupSlot: '14:00 – 16:00',
      payMethod: 'bank',
      payStatus: 'paid',
      voucher: 'NHANTAIQUAY',
      subtotal: 225000,
      ship: 0,
      discount: 20000,
      total: 205000,
      count: 3,
      note: 'Đóng hộp làm quà tặng kèm túi giấy.',
      status: 'preparing',
      store: 'pasteur',
      createdAt: '2026-11-30 09:50:00',
      items: [
        ['banh-quy-hanh-nhan', 'BÁNH QUY HẠNH NHÂN', '/assets/v3/527a6344-6db3-4a69-a4cc-8d5786f02a93.webp', 75000, 3, '1 CÁI', 225000],
      ],
    },
    {
      code: 'CV261130-026',
      userId: thuHa.id,
      name: 'Nguyễn Thu Hà',
      phone: '0908 234 567',
      email: 'khachhang@coviet.vn',
      method: 'delivery',
      province: 'Hà Nội',
      ward: 'Phường Tràng Tiền, Hoàn Kiếm',
      street: '24 Lý Thường Kiệt',
      addrSummary: '24 Lý Thường Kiệt, Phường Tràng Tiền, Hoàn Kiếm, Hà Nội',
      pickupCode: '',
      pickupName: '',
      pickupDate: '',
      pickupSlot: '',
      payMethod: 'bank',
      payStatus: 'paid',
      voucher: 'BANMOI30',
      subtotal: 350000,
      ship: 30000,
      discount: 30000,
      total: 350000,
      count: 2,
      note: 'Kèm thiệp chúc Trung Thu sum vầy.',
      status: 'completed',
      store: 'trang-tien',
      createdAt: '2026-11-29 16:15:00',
      items: [
        ['hop-qua-tu-nguyet', 'HỘP QUÀ TỨ NGUYỆT', '/assets/v3/c6d21d28-9ed8-4f24-a0d5-422984b28fbc.webp', 175000, 2, '1 HỘP', 350000],
      ],
    },
    {
      code: 'CV261130-025',
      userId: null,
      name: 'Lê Ngọc Trâm',
      phone: '0987 654 321',
      email: 'ngoctram.le@gmail.com',
      method: 'delivery',
      province: 'TP. Hồ Chí Minh',
      ward: 'Phường Thảo Điền',
      street: '18 Xuân Thủy',
      addrSummary: '18 Xuân Thủy, Phường Thảo Điền, TP. Hồ Chí Minh',
      pickupCode: '',
      pickupName: '',
      pickupDate: '',
      pickupSlot: '',
      payMethod: 'cod',
      payStatus: 'unpaid',
      voucher: '',
      subtotal: 211000,
      ship: 30000,
      discount: 0,
      total: 241000,
      count: 3,
      note: '',
      status: 'shipping',
      store: 'pasteur',
      createdAt: '2026-11-30 08:40:00',
      items: [
        ['valrhona-co-dien', 'VALRHONA CỔ ĐIỂN', '/assets/ed8fa1de-a659-49f1-a577-f69d531afdfb.webp', 68000, 2, '1 CÁI', 136000],
        ['dau-rung-hoa-hong', 'DÂU RỪNG HOA HỒNG', '/assets/f9eb991b-1a74-4c91-b43f-99ac0f642857.webp', 75000, 1, '1 CÁI', 75000],
      ],
    },
    {
      code: 'CV261130-024',
      userId: null,
      name: 'Phạm Quốc Bảo',
      phone: '0933 112 233',
      email: 'quocbao.pham@gmail.com',
      method: 'pickup',
      province: 'Hà Nội',
      ward: 'Hoàn Kiếm',
      street: '48 Tràng Tiền',
      addrSummary: 'Nhận tại cửa hàng Cổ Việt — Tràng Tiền (09:00 – 11:00)',
      pickupCode: 'trang-tien',
      pickupName: 'Cổ Việt — Tràng Tiền',
      pickupDate: 'Hôm nay',
      pickupSlot: '09:00 – 11:00',
      payMethod: 'cod',
      payStatus: 'unpaid',
      voucher: '',
      subtotal: 190000,
      ship: 0,
      discount: 0,
      total: 190000,
      count: 3,
      note: '',
      status: 'pending',
      store: 'trang-tien',
      createdAt: '2026-11-30 08:12:00',
      items: [
        ['banh-quy-cacao', 'BÁNH QUY CACAO', '/assets/v3/e4e3917b-ce88-4d1d-88ae-10756593b739.webp', 70000, 2, '1 CÁI', 140000],
        ['banh-tiramisu', 'BÁNH TIRAMISU', '/assets/v3/59afc3bc-b90e-46d0-9012-5c3082a1fb0a.webp', 50000, 1, '1 CÁI', 50000],
      ],
    },
    {
      code: 'CV261130-023',
      userId: null,
      name: 'Vũ Khánh Linh',
      phone: '0976 543 210',
      email: 'khanhlinh.vu@gmail.com',
      method: 'delivery',
      province: 'Hà Nội',
      ward: 'Quận Ba Đình',
      street: '52 Phan Đình Phùng',
      addrSummary: '52 Phan Đình Phùng, Quận Ba Đình, Hà Nội',
      pickupCode: '',
      pickupName: '',
      pickupDate: '',
      pickupSlot: '',
      payMethod: 'bank',
      payStatus: 'paid',
      voucher: '',
      subtotal: 165000,
      ship: 30000,
      discount: 0,
      total: 195000,
      count: 3,
      note: '',
      status: 'completed',
      store: 'trang-tien',
      createdAt: '2026-11-29 14:20:00',
      items: [
        ['croissant-bo-normandy', 'CROISSANT BƠ NORMANDY', '/assets/5b866788-f917-49e9-bd22-67521b4fdd24.webp', 55000, 3, '1 CÁI', 165000],
      ],
    },
  ];

  for (const o of sampleOrders) {
    const res = insertOrder.run(
      o.code, o.userId, o.name, o.phone, o.email,
      o.method, o.province, o.ward, o.street, o.addrSummary,
      o.pickupCode, o.pickupName, o.pickupDate, o.pickupSlot,
      o.payMethod, o.payStatus, o.voucher,
      o.subtotal, o.ship, o.discount, o.total, o.count, o.note, o.status, o.store, o.createdAt
    );
    const orderId = Number(res.lastInsertRowid);
    for (const it of o.items) {
      insertOrderItem.run(orderId, ...it);
    }
  }

  // 8. Seed Inventory Materials (Admin 08)
  const insertMat = db.prepare(`
    INSERT INTO inventory_materials (sku, name, category_name, stock_qty, unit, threshold_qty, supplier, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const mats = [
    ['NL-BO-01', 'Bơ lạt Charentes-Poitou AOP 84%', 'Bơ & Sữa Pháp', 18.5, 'kg', 10, 'Lescure France', 'ok'],
    ['NL-SC-02', 'Sô-cô-la đen Valrhona Guanaja 70%', 'Cacao & Socola', 6.2, 'kg', 8, 'Valrhona Vietnam', 'low'],
    ['NL-HN-03', 'Hạnh nhân lát California tuyển chọn', 'Hạt dinh dưỡng', 24.0, 'kg', 10, 'Blue Diamond', 'ok'],
    ['NL-VN-04', 'Quả vani Tahiti nguyên trái', 'Hương liệu tự nhiên', 1.4, 'kg', 2, 'Tahiti Aroma', 'low'],
    ['NL-BM-05', 'Bột mì hữu cơ xay cối đá T55', 'Bột làm bánh', 65.0, 'kg', 25, 'Moulins Bourgeois', 'ok'],
    ['NL-HQ-06', 'Hộp quà sơn mài đỏ Cổ Việt (Bộ 4)', 'Bao bì & Hộp quà', 42, 'hộp', 50, 'Xưởng Mỹ Nghệ Hà Nội', 'low'],
  ];
  for (const m of mats) insertMat.run(...m);

  // 9. Seed CMS Pages & Banners (Admin 11)
  const insertPage = db.prepare(`
    INSERT INTO cms_pages (slug, title, route_path, section_count, updated_label, status)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  const cmsPages = [
    ['trang-chu', 'Trang Chủ — Vẹn Vị Đoàn Viên', '/', 6, '30/11/2026', 'published'],
    ['gioi-thieu', 'Giới Thiệu — Câu Chuyện Cổ Việt', '/gioi-thieu', 5, '29/11/2026', 'published'],
    ['huong-dan-dat-hang', 'Liên Hệ — Hướng Dẫn Đặt Hàng', '/lien-he/huong-dan-dat-hang', 4, '28/11/2026', 'published'],
    ['chinh-sach-doi-tra', 'Liên Hệ — Chính Sách Đổi Trả', '/lien-he/chinh-sach-doi-tra', 4, '28/11/2026', 'published'],
    ['cau-hoi-thuong-gap', 'Liên Hệ — Câu Hỏi Thường Gặp', '/lien-he/cau-hoi-thuong-gap', 4, '28/11/2026', 'published'],
  ];
  for (const pg of cmsPages) insertPage.run(...pg);

  const insertBanner = db.prepare(`
    INSERT INTO banners (slot_name, headline, subcopy, cta_label, cta_link, status)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  insertBanner.run('Hero Trang Chủ', 'VẸN VỊ ĐOÀN VIÊN — Tinh hoa trong từng chiếc bánh', 'TRUNG THU CỔ VIỆT 2026', 'Khám phá bộ sưu tập', '/san-pham', 'active');
  insertBanner.run('Khối Câu Chuyện Mùa Trăng', 'TINH HOA ẨM THỰC — TRỌN VẸN MÙA TRĂNG', 'Giữ gìn hương vị bánh Việt thủ công', 'KHÁM PHÁ BỘ SƯU TẬP', '/san-pham', 'active');
  insertBanner.run('Ưu Đãi Thành Viên Mới', 'Nhập mã BANMOI30 giảm ngay 30.000đ cho đơn đầu tiên', 'Áp dụng cho đơn từ 199.000đ', 'LƯU VOUCHER', '/tai-khoan/voucher', 'active');

  // 10. Seed Contact Messages & Settings
  db.prepare(`
    INSERT INTO contact_messages (full_name, phone, email, topic, message, status, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(
    'Hoàng Lan Anh',
    '0909 345 678',
    'lananh.hoang@company.vn',
    'Đặt hộp quà doanh nghiệp',
    'Mình muốn tư vấn 50 hộp quà Tứ Nguyệt kèm thiệp in logo công ty giao tại Quận 1 vào tuần tới.',
    'new',
    '2026-11-30 09:15:00'
  );

  const defaultSettings = {
    brand_name: 'Cổ Việt',
    support_email: 'lienhe@coviet.vn',
    support_phone: '024 7300 2468',
    currency: 'VND — Việt Nam Đồng',
    pay_cod: 'true',
    pay_bank: 'true',
    pay_vnpay: 'true',
    default_shipping_fee: '30000',
    free_shipping_threshold: '500000',
    allow_store_pickup: 'true',
    email_notify_new_order: 'true',
  };
  const insertSetting = db.prepare('INSERT INTO site_settings (key, value) VALUES (?, ?)');
  for (const [k, v] of Object.entries(defaultSettings)) {
    insertSetting.run(k, v);
  }

  db.prepare('INSERT INTO activity_logs (actor_name, action) VALUES (?, ?)').run(
    'Minh Anh',
    'Khởi tạo hệ thống cơ sở dữ liệu Cổ Việt v3.0 và đồng bộ 18 sản phẩm thủ công.'
  );
}

seedIfNeeded();

export function mapProductRow(row) {
  if (!row) return null;
  return {
    id: String(row.id),
    dbId: row.id,
    sku: row.sku,
    slug: row.slug,
    name: row.name,
    fullName: row.name,
    nameLines: JSON.parse(row.name_lines_json || '[]'),
    category: row.category_slug,
    categoryLabel: row.category_label,
    extraCategories: JSON.parse(row.extra_categories_json || '[]'),
    price: row.price,
    priceFormatted: `${Number(row.price).toLocaleString('vi-VN')}đ`,
    unitLabel: row.unit_label,
    stock: row.stock,
    status: row.status,
    badgeText: row.badge_text,
    badgeTheme: row.badge_theme,
    shortSummary: row.short_summary,
    catalogSummary: row.short_summary,
    detailDescription: row.description,
    storyEyebrow: row.story_eyebrow,
    storyHeadline: JSON.parse(row.story_headline_json || '[]'),
    storyBody: row.story_body,
    storyMotto: row.story_motto,
    specs: JSON.parse(row.specs_json || '[]'),
    catalogImg: row.catalog_img,
    homeImg: row.home_img,
    detailImg: (JSON.parse(row.gallery_json || '[]')[0]) || row.catalog_img,
    gallery: JSON.parse(row.gallery_json || '[]'),
    relatedSlugs: JSON.parse(row.related_slugs_json || '[]'),
    isCatalogMain: Boolean(row.is_catalog_main),
    isFeaturedHome: Boolean(row.is_featured_home),
    sortOrder: row.sort_order,
    soldCount: row.sold_count,
  };
}
