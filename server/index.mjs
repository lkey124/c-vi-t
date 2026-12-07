// Máy chủ REST API Express + SQLite + JWT cho toàn bộ hệ thống Cổ Việt (Storefront + Tài khoản + Quản trị Admin)
import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { db, mapProductRow } from './db.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3001);
const JWT_SECRET = process.env.JWT_SECRET || 'coviet-artisan-bakery-secret-2026';

const app = express();
app.use(cors());
app.use(express.json({ limit: '2mb' }));

function sanitizeUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    fullName: row.full_name,
    email: row.email,
    phone: row.phone || '',
    birthday: row.birthday || '',
    gender: row.gender || 'female',
    role: row.role,
    roleLabel: row.role_label,
    storeScope: row.store_scope,
    status: row.status,
    tier: row.tier,
    createdAt: row.created_at,
  };
}

function signToken(userRow) {
  return jwt.sign(
    { id: userRow.id, email: userRow.email, role: userRow.role },
    JWT_SECRET,
    { expiresIn: '14d' }
  );
}

function getOptionalUser(req) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return null;
  try {
    const decoded = jwt.verify(header.slice(7), JWT_SECRET);
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(decoded.id);
    return user || null;
  } catch {
    return null;
  }
}

function requireAuth(req, res, next) {
  const user = getOptionalUser(req);
  if (!user) {
    return res.status(401).json({ error: 'Vui lòng đăng nhập để tiếp tục.' });
  }
  req.user = user;
  next();
}

function requireAdmin(req, res, next) {
  const user = getOptionalUser(req);
  if (!user) {
    return res.status(401).json({ error: 'Vui lòng đăng nhập tài khoản quản trị.' });
  }
  if (!['admin', 'editor', 'manager', 'staff'].includes(user.role)) {
    return res.status(403).json({ error: 'Tài khoản này không có quyền truy cập khu vực quản trị.' });
  }
  req.user = user;
  next();
}

function logActivity(actorName, action) {
  db.prepare('INSERT INTO activity_logs (actor_name, action) VALUES (?, ?)').run(actorName, action);
}

function hydrateOrder(orderRow) {
  if (!orderRow) return null;
  const items = db
    .prepare('SELECT * FROM order_items WHERE order_id = ? ORDER BY id ASC')
    .all(orderRow.id)
    .map((it) => ({
      id: it.id,
      productSlug: it.product_slug,
      productName: it.product_name,
      productImg: it.product_img,
      unitPrice: it.unit_price,
      quantity: it.quantity,
      packLabel: it.pack_label,
      lineTotal: it.line_total,
    }));

  return {
    id: orderRow.id,
    orderCode: orderRow.order_code,
    userId: orderRow.user_id,
    customerName: orderRow.customer_name,
    customerPhone: orderRow.customer_phone,
    customerEmail: orderRow.customer_email,
    deliveryMethod: orderRow.delivery_method,
    province: orderRow.province,
    ward: orderRow.ward,
    streetAddress: orderRow.street_address,
    addressSummary: orderRow.address_summary,
    pickupStoreCode: orderRow.pickup_store_code,
    pickupStoreName: orderRow.pickup_store_name,
    pickupDateLabel: orderRow.pickup_date_label,
    pickupSlot: orderRow.pickup_slot,
    paymentMethod: orderRow.payment_method,
    paymentStatus: orderRow.payment_status,
    voucherCode: orderRow.voucher_code,
    subtotal: orderRow.subtotal,
    shippingFee: orderRow.shipping_fee,
    discountAmount: orderRow.discount_amount,
    grandTotal: orderRow.grand_total,
    totalItems: orderRow.total_items,
    note: orderRow.note,
    status: orderRow.status,
    storeCode: orderRow.store_code,
    createdAt: orderRow.created_at,
    updatedAt: orderRow.updated_at,
    items,
  };
}

/* ==========================================================================
   1. HEALTH & BOOTSTRAP
   ========================================================================== */
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'Cổ Việt API v3.0', timestamp: new Date().toISOString() });
});

/* ==========================================================================
   2. AUTHENTICATION (ĐĂNG KÝ, ĐĂNG NHẬP KHÁCH & ĐĂNG NHẬP QUẢN TRỊ)
   ========================================================================== */
app.post('/api/auth/register', (req, res) => {
  const { fullName, identifier, email, phone, password } = req.body || {};
  const cleanName = String(fullName || '').trim();
  const rawIdentifier = String(email || identifier || '').trim();
  const cleanPass = String(password || '');

  if (!cleanName || !rawIdentifier || !cleanPass) {
    return res.status(400).json({ error: 'Vui lòng điền đầy đủ họ tên, email/số điện thoại và mật khẩu.' });
  }
  if (cleanPass.length < 6) {
    return res.status(400).json({ error: 'Mật khẩu cần có ít nhất 6 ký tự.' });
  }

  const isEmail = rawIdentifier.includes('@');
  const resolvedEmail = isEmail
    ? rawIdentifier.toLowerCase()
    : `${rawIdentifier.replace(/\s+/g, '')}@khach.coviet.vn`;
  const resolvedPhone = String(phone || (!isEmail ? rawIdentifier : '')).trim();

  const existing = db
    .prepare(`SELECT id FROM users WHERE lower(email) = ? OR (phone != '' AND phone = ?)`)
    .get(resolvedEmail, resolvedPhone || '__none__');
  if (existing) {
    return res.status(409).json({ error: 'Email hoặc số điện thoại này đã được đăng ký.' });
  }

  const hash = bcrypt.hashSync(cleanPass, 10);
  const result = db
    .prepare(
      `INSERT INTO users (full_name, email, phone, password_hash, role, role_label, tier)
       VALUES (?, ?, ?, ?, 'customer', 'Khách hàng', 'Thành viên')`
    )
    .run(cleanName, resolvedEmail, resolvedPhone, hash);

  const userId = Number(result.lastInsertRowid);

  // Tự động tặng mã BANMOI30 vào ví voucher khách mới
  const welcomeVoucher = db.prepare('SELECT id FROM vouchers WHERE code = ?').get('BANMOI30');
  if (welcomeVoucher) {
    db.prepare('INSERT OR IGNORE INTO user_vouchers (user_id, voucher_id, status) VALUES (?, ?, ?)')
      .run(userId, welcomeVoucher.id, 'available');
  }

  const userRow = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
  const token = signToken(userRow);
  logActivity(cleanName, `Khách hàng mới đăng ký tài khoản (${resolvedEmail}).`);

  res.status(201).json({ token, user: sanitizeUser(userRow) });
});

app.post('/api/auth/login', (req, res) => {
  const { identifier, email, password, adminOnly } = req.body || {};
  const rawId = String(identifier || email || '').trim();
  const cleanPass = String(password || '');

  if (!rawId || !cleanPass) {
    return res.status(400).json({ error: 'Vui lòng nhập đầy đủ tài khoản và mật khẩu.' });
  }

  const normalizedPhone = rawId.replace(/\s+/g, '');
  const userRow = db
    .prepare(
      `SELECT * FROM users
       WHERE lower(email) = ?
          OR replace(phone, ' ', '') = ?`
    )
    .get(rawId.toLowerCase(), normalizedPhone);

  if (!userRow || !bcrypt.compareSync(cleanPass, userRow.password_hash)) {
    return res.status(401).json({ error: 'Thông tin đăng nhập hoặc mật khẩu chưa chính xác.' });
  }

  if (userRow.status === 'locked') {
    return res.status(403).json({ error: 'Tài khoản này đang tạm khóa.' });
  }

  if (adminOnly && !['admin', 'editor', 'manager', 'staff'].includes(userRow.role)) {
    return res.status(403).json({ error: 'Tài khoản khách hàng không thể đăng nhập cổng Quản trị.' });
  }

  const token = signToken(userRow);
  res.json({ token, user: sanitizeUser(userRow) });
});

app.get('/api/auth/me', requireAuth, (req, res) => {
  res.json({ user: sanitizeUser(req.user) });
});

/* ==========================================================================
   3. ACCOUNT — HỒ SƠ CÁ NHÂN, ĐỔI MẬT KHẨU, ĐỊA CHỈ, VÍ VOUCHER, ĐƠN HÀNG
   ========================================================================== */
app.put('/api/account/profile', requireAuth, (req, res) => {
  const { fullName, phone, email, birthday, gender } = req.body || {};
  const nextName = String(fullName ?? req.user.full_name).trim();
  const nextPhone = String(phone ?? req.user.phone).trim();
  const nextEmail = String(email ?? req.user.email).trim().toLowerCase();
  const nextBirthday = String(birthday ?? req.user.birthday).trim();
  const nextGender = String(gender ?? req.user.gender).trim();

  if (!nextName || !nextEmail) {
    return res.status(400).json({ error: 'Họ tên và email không được để trống.' });
  }

  const clash = db
    .prepare('SELECT id FROM users WHERE lower(email) = ? AND id != ?')
    .get(nextEmail, req.user.id);
  if (clash) {
    return res.status(409).json({ error: 'Email này đã được sử dụng bởi tài khoản khác.' });
  }

  db.prepare(
    `UPDATE users
     SET full_name = ?, phone = ?, email = ?, birthday = ?, gender = ?
     WHERE id = ?`
  ).run(nextName, nextPhone, nextEmail, nextBirthday, nextGender, req.user.id);

  const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
  res.json({ user: sanitizeUser(updated) });
});

app.put('/api/account/password', requireAuth, (req, res) => {
  const { currentPassword, newPassword } = req.body || {};
  if (!currentPassword || !newPassword) {
    return res.status(400).json({ error: 'Vui lòng nhập mật khẩu hiện tại và mật khẩu mới.' });
  }
  if (!bcrypt.compareSync(String(currentPassword), req.user.password_hash)) {
    return res.status(400).json({ error: 'Mật khẩu hiện tại chưa chính xác.' });
  }
  if (String(newPassword).length < 6) {
    return res.status(400).json({ error: 'Mật khẩu mới cần ít nhất 6 ký tự.' });
  }
  const nextHash = bcrypt.hashSync(String(newPassword), 10);
  db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(nextHash, req.user.id);
  res.json({ ok: true, message: 'Đã cập nhật mật khẩu mới thành công.' });
});

app.get('/api/account/addresses', requireAuth, (req, res) => {
  const rows = db
    .prepare('SELECT * FROM addresses WHERE user_id = ? ORDER BY is_default DESC, id DESC')
    .all(req.user.id);
  res.json({
    addresses: rows.map((r) => ({
      id: r.id,
      recipientName: r.recipient_name,
      phone: r.phone,
      province: r.province,
      ward: r.ward,
      streetAddress: r.street_address,
      addressType: r.address_type,
      isDefault: Boolean(r.is_default),
    })),
  });
});

app.post('/api/account/addresses', requireAuth, (req, res) => {
  const { recipientName, phone, province, ward, streetAddress, addressType, isDefault } = req.body || {};
  if (!recipientName || !phone || !province || !ward || !streetAddress) {
    return res.status(400).json({ error: 'Vui lòng điền đầy đủ thông tin địa chỉ nhận hàng.' });
  }
  const existingCount = db
    .prepare('SELECT COUNT(*) as cnt FROM addresses WHERE user_id = ?')
    .get(req.user.id).cnt;
  const makeDefault = isDefault || existingCount === 0 ? 1 : 0;

  if (makeDefault) {
    db.prepare('UPDATE addresses SET is_default = 0 WHERE user_id = ?').run(req.user.id);
  }

  db.prepare(
    `INSERT INTO addresses (user_id, recipient_name, phone, province, ward, street_address, address_type, is_default)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    req.user.id,
    String(recipientName).trim(),
    String(phone).trim(),
    String(province).trim(),
    String(ward).trim(),
    String(streetAddress).trim(),
    String(addressType || 'Nhà riêng').trim(),
    makeDefault
  );

  const rows = db
    .prepare('SELECT * FROM addresses WHERE user_id = ? ORDER BY is_default DESC, id DESC')
    .all(req.user.id);
  res.status(201).json({
    addresses: rows.map((r) => ({
      id: r.id,
      recipientName: r.recipient_name,
      phone: r.phone,
      province: r.province,
      ward: r.ward,
      streetAddress: r.street_address,
      addressType: r.address_type,
      isDefault: Boolean(r.is_default),
    })),
  });
});

app.put('/api/account/addresses/:id/default', requireAuth, (req, res) => {
  const addrId = Number(req.params.id);
  db.prepare('UPDATE addresses SET is_default = 0 WHERE user_id = ?').run(req.user.id);
  db.prepare('UPDATE addresses SET is_default = 1 WHERE id = ? AND user_id = ?').run(addrId, req.user.id);
  const rows = db
    .prepare('SELECT * FROM addresses WHERE user_id = ? ORDER BY is_default DESC, id DESC')
    .all(req.user.id);
  res.json({
    addresses: rows.map((r) => ({
      id: r.id,
      recipientName: r.recipient_name,
      phone: r.phone,
      province: r.province,
      ward: r.ward,
      streetAddress: r.street_address,
      addressType: r.address_type,
      isDefault: Boolean(r.is_default),
    })),
  });
});

app.delete('/api/account/addresses/:id', requireAuth, (req, res) => {
  const addrId = Number(req.params.id);
  db.prepare('DELETE FROM addresses WHERE id = ? AND user_id = ?').run(addrId, req.user.id);
  const rows = db
    .prepare('SELECT * FROM addresses WHERE user_id = ? ORDER BY is_default DESC, id DESC')
    .all(req.user.id);
  res.json({
    addresses: rows.map((r) => ({
      id: r.id,
      recipientName: r.recipient_name,
      phone: r.phone,
      province: r.province,
      ward: r.ward,
      streetAddress: r.street_address,
      addressType: r.address_type,
      isDefault: Boolean(r.is_default),
    })),
  });
});

app.get('/api/account/vouchers', requireAuth, (req, res) => {
  const walletRows = db
    .prepare(
      `SELECT uv.id as wallet_id, uv.status as wallet_status, uv.saved_at, v.*
       FROM user_vouchers uv
       JOIN vouchers v ON v.id = uv.voucher_id
       WHERE uv.user_id = ?
       ORDER BY uv.id DESC`
    )
    .all(req.user.id);

  const publicVouchers = db
    .prepare(`SELECT * FROM vouchers WHERE status = 'active' ORDER BY id ASC`)
    .all();

  res.json({
    wallet: walletRows.map((w) => ({
      walletId: w.wallet_id,
      walletStatus: w.status === 'expired' ? 'expired' : w.wallet_status,
      code: w.code,
      title: w.title,
      description: w.description,
      discountType: w.discount_type,
      discountValue: w.discount_value,
      minOrderAmount: w.min_order_amount,
      maxDiscount: w.max_discount,
      validUntil: w.valid_until,
      channel: w.channel,
    })),
    discoverable: publicVouchers.map((v) => ({
      code: v.code,
      title: v.title,
      description: v.description,
      minOrderAmount: v.min_order_amount,
      validUntil: v.valid_until,
      channel: v.channel,
    })),
  });
});

app.post('/api/account/vouchers/claim', requireAuth, (req, res) => {
  const code = String(req.body?.code || '').trim().toUpperCase();
  if (!code) {
    return res.status(400).json({ error: 'Vui lòng nhập mã voucher cần lưu.' });
  }
  const voucher = db.prepare('SELECT * FROM vouchers WHERE upper(code) = ?').get(code);
  if (!voucher || voucher.status !== 'active') {
    return res.status(404).json({ error: 'Mã ưu đãi không tồn tại hoặc đã hết hạn. Hãy thử BANMOI30, TRONVI10, COVIET15 hoặc NHANTAIQUAY.' });
  }

  const existing = db
    .prepare('SELECT id FROM user_vouchers WHERE user_id = ? AND voucher_id = ?')
    .get(req.user.id, voucher.id);
  if (existing) {
    return res.status(409).json({ error: `Mã ${voucher.code} đã có sẵn trong ví voucher của bạn.` });
  }

  db.prepare('INSERT INTO user_vouchers (user_id, voucher_id, status) VALUES (?, ?, ?)')
    .run(req.user.id, voucher.id, 'available');

  res.status(201).json({ ok: true, message: `Đã lưu mã ${voucher.code} vào ví voucher!` });
});

app.get('/api/account/orders', requireAuth, (req, res) => {
  const rows = db
    .prepare(
      `SELECT * FROM orders
       WHERE user_id = ? OR lower(customer_email) = ?
       ORDER BY id DESC`
    )
    .all(req.user.id, req.user.email.toLowerCase());

  res.json({ orders: rows.map(hydrateOrder) });
});

/* ==========================================================================
   4. STOREFRONT — DANH MỤC, SẢN PHẨM, CỬA HÀNG, VOUCHER, ĐẶT ĐƠN, LIÊN HỆ
   ========================================================================== */
app.get('/api/categories', (_req, res) => {
  const cats = db
    .prepare(
      `SELECT c.*,
        (SELECT COUNT(*) FROM products p WHERE p.category_slug = c.slug) as product_count
       FROM categories c
       ORDER BY c.display_order ASC`
    )
    .all();
  res.json({ categories: cats });
});

app.get('/api/products', (req, res) => {
  const { q, category, catalogOnly } = req.query;
  let rows = db.prepare(`SELECT * FROM products WHERE status != 'hidden' ORDER BY sort_order ASC, id ASC`).all();
  let mapped = rows.map(mapProductRow);

  if (catalogOnly === '1' || catalogOnly === 'true') {
    mapped = mapped.filter((p) => p.isCatalogMain);
  }
  if (category && category !== 'all') {
    mapped = mapped.filter(
      (p) => p.category === category || p.extraCategories.includes(String(category))
    );
  }
  if (q && String(q).trim()) {
    const kw = String(q).trim().toLowerCase();
    mapped = mapped.filter(
      (p) =>
        p.fullName.toLowerCase().includes(kw) ||
        p.shortSummary.toLowerCase().includes(kw) ||
        p.detailDescription.toLowerCase().includes(kw)
    );
  }
  res.json({ products: mapped });
});

app.get('/api/products/:slug', (req, res) => {
  const row = db.prepare('SELECT * FROM products WHERE slug = ?').get(req.params.slug);
  if (!row) {
    return res.status(404).json({ error: 'Không tìm thấy sản phẩm.' });
  }
  res.json({ product: mapProductRow(row) });
});

app.get('/api/stores', (_req, res) => {
  const rows = db.prepare('SELECT * FROM stores ORDER BY id ASC').all();
  res.json({
    stores: rows.map((s) => ({
      id: s.id,
      code: s.code,
      name: s.name,
      address: s.address,
      hoursOpen: s.hours_open,
      hoursClose: s.hours_close,
      serviceNote: s.service_note,
      allowPickup: Boolean(s.allow_pickup),
      showOnWeb: Boolean(s.show_on_web),
      status: s.status,
    })),
  });
});

app.post('/api/vouchers/apply', (req, res) => {
  const { code, subtotal = 0, deliveryMethod = 'delivery' } = req.body || {};
  const cleanCode = String(code || '').trim().toUpperCase();
  if (!cleanCode) {
    return res.status(400).json({ error: 'Vui lòng nhập mã giảm giá.' });
  }
  const v = db.prepare('SELECT * FROM vouchers WHERE upper(code) = ?').get(cleanCode);
  if (!v || v.status !== 'active') {
    return res.status(404).json({
      error: 'Mã ưu đãi không hợp lệ. Gợi ý: COVIET15, BANMOI30, TRONVI10 hoặc NHANTAIQUAY.',
    });
  }
  if (v.channel === 'pickup' && deliveryMethod !== 'pickup') {
    return res.status(400).json({ error: `Mã ${v.code} chỉ áp dụng khi chọn Nhận tại cửa hàng.` });
  }
  const sub = Number(subtotal) || 0;
  if (sub < v.min_order_amount) {
    return res.status(400).json({
      error: `Mã ${v.code} áp dụng cho đơn từ ${Number(v.min_order_amount).toLocaleString('vi-VN')}đ.`,
    });
  }

  let discountAmount = 0;
  if (v.discount_type === 'percent') {
    discountAmount = Math.round((sub * v.discount_value) / 100);
    if (v.max_discount > 0) {
      discountAmount = Math.min(discountAmount, v.max_discount);
    }
  } else {
    discountAmount = v.discount_value;
  }

  res.json({
    voucher: {
      code: v.code,
      title: v.title,
      discountAmount,
    },
  });
});

app.post('/api/orders', (req, res) => {
  const authUser = getOptionalUser(req);
  const {
    customerName,
    customerPhone,
    customerEmail,
    deliveryMethod = 'delivery',
    province = '',
    ward = '',
    streetAddress = '',
    pickupStoreCode = 'trang-tien',
    pickupStoreName = 'Cổ Việt — Tràng Tiền',
    pickupDateLabel = 'Hôm nay',
    pickupSlot = '09:00 – 11:00',
    paymentMethod = 'cod',
    voucherCode = '',
    note = '',
    items = [],
  } = req.body || {};

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Giỏ hàng của bạn đang trống.' });
  }

  const name = String(customerName || authUser?.full_name || 'Khách hàng Cổ Việt').trim();
  const phone = String(customerPhone || authUser?.phone || '0900 000 000').trim();
  const email = String(customerEmail || authUser?.email || '').trim();

  let subtotal = 0;
  let totalItems = 0;
  const normalizedItems = items.map((it) => {
    const qty = Math.max(1, Number(it.quantity) || 1);
    const unitPrice = Math.max(0, Number(it.unitPrice) || 0);
    const lineTotal = unitPrice * qty;
    subtotal += lineTotal;
    totalItems += qty;
    return {
      productSlug: String(it.productSlug || 'banh-dong-tien-ngu-hat'),
      productName: String(it.productName || 'Bánh Cổ Việt'),
      productImg: String(it.productImg || '/assets/v3/ef552316-d20a-41c3-9b44-fd68574c5236.png'),
      unitPrice,
      quantity: qty,
      packLabel: String(it.packLabel || '1 CÁI'),
      lineTotal,
    };
  });

  const shippingFee = deliveryMethod === 'pickup' ? 0 : (subtotal >= 500000 ? 0 : 30000);
  let discountAmount = 0;
  const cleanVoucher = String(voucherCode || '').trim().toUpperCase();
  if (cleanVoucher) {
    const v = db.prepare(`SELECT * FROM vouchers WHERE upper(code) = ? AND status = 'active'`).get(cleanVoucher);
    if (v && subtotal >= v.min_order_amount && (v.channel === 'all' || v.channel === deliveryMethod)) {
      discountAmount =
        v.discount_type === 'percent'
          ? Math.min(Math.round((subtotal * v.discount_value) / 100), v.max_discount || 9999999)
          : v.discount_value;
      db.prepare('UPDATE vouchers SET used_count = used_count + 1 WHERE id = ?').run(v.id);
      if (authUser) {
        db.prepare(
          `UPDATE user_vouchers SET status = 'used', used_at = datetime('now')
           WHERE user_id = ? AND voucher_id = ?`
        ).run(authUser.id, v.id);
      }
    }
  }

  const grandTotal = Math.max(0, subtotal + shippingFee - discountAmount);
  const seq = db.prepare('SELECT COUNT(*) as cnt FROM orders').get().cnt + 23;
  const orderCode = `CV261130-${String(seq).padStart(3, '0')}`;
  const addressSummary =
    deliveryMethod === 'pickup'
      ? `Nhận tại ${pickupStoreName} (${pickupDateLabel} • ${pickupSlot})`
      : [streetAddress, ward, province].filter(Boolean).join(', ') || 'Giao tận nơi theo địa chỉ khách đặt';

  const resolvedStore =
    deliveryMethod === 'pickup'
      ? pickupStoreCode || 'trang-tien'
      : province.includes('Hồ Chí Minh')
        ? 'pasteur'
        : 'trang-tien';

  const info = db
    .prepare(
      `INSERT INTO orders (
        order_code, user_id, customer_name, customer_phone, customer_email,
        delivery_method, province, ward, street_address, address_summary,
        pickup_store_code, pickup_store_name, pickup_date_label, pickup_slot,
        payment_method, payment_status, voucher_code,
        subtotal, shipping_fee, discount_amount, grand_total, total_items, note, status, store_code
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'unpaid', ?, ?, ?, ?, ?, ?, ?, 'pending', ?)`
    )
    .run(
      orderCode,
      authUser ? authUser.id : null,
      name,
      phone,
      email,
      deliveryMethod,
      province,
      ward,
      streetAddress,
      addressSummary,
      deliveryMethod === 'pickup' ? pickupStoreCode : '',
      deliveryMethod === 'pickup' ? pickupStoreName : '',
      deliveryMethod === 'pickup' ? pickupDateLabel : '',
      deliveryMethod === 'pickup' ? pickupSlot : '',
      paymentMethod,
      cleanVoucher,
      subtotal,
      shippingFee,
      discountAmount,
      grandTotal,
      totalItems,
      note,
      resolvedStore
    );

  const orderId = Number(info.lastInsertRowid);
  const insertItem = db.prepare(
    `INSERT INTO order_items (order_id, product_slug, product_name, product_img, unit_price, quantity, pack_label, line_total)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  );
  const updateStock = db.prepare(
    `UPDATE products SET stock = MAX(0, stock - ?), sold_count = sold_count + ? WHERE slug = ?`
  );

  for (const it of normalizedItems) {
    insertItem.run(
      orderId,
      it.productSlug,
      it.productName,
      it.productImg,
      it.unitPrice,
      it.quantity,
      it.packLabel,
      it.lineTotal
    );
    updateStock.run(it.quantity, it.quantity, it.productSlug);
  }

  logActivity(name, `Tạo đơn hàng mới #${orderCode} (${grandTotal.toLocaleString('vi-VN')}đ).`);

  const created = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
  res.status(201).json({ order: hydrateOrder(created) });
});

app.get('/api/orders/:orderCode', (req, res) => {
  const cleanCode = req.params.orderCode.replace(/^#/, '');
  const row = db
    .prepare('SELECT * FROM orders WHERE order_code = ? OR id = ?')
    .get(cleanCode, Number(cleanCode) || -1);
  if (!row) {
    return res.status(404).json({ error: 'Không tìm thấy đơn hàng.' });
  }
  res.json({ order: hydrateOrder(row) });
});

app.post('/api/contact', (req, res) => {
  const { fullName, phone, email, topic, message } = req.body || {};
  if (!fullName || !phone || !message) {
    return res.status(400).json({ error: 'Vui lòng nhập họ tên, số điện thoại và nội dung lời nhắn.' });
  }
  db.prepare(
    `INSERT INTO contact_messages (full_name, phone, email, topic, message)
     VALUES (?, ?, ?, ?, ?)`
  ).run(
    String(fullName).trim(),
    String(phone).trim(),
    String(email || '').trim(),
    String(topic || 'Tư vấn đặt bánh').trim(),
    String(message).trim()
  );
  logActivity(String(fullName).trim(), 'Gửi lời nhắn liên hệ mới tới bếp bánh Cổ Việt.');
  res.status(201).json({ ok: true, message: 'Cổ Việt đã nhận lời nhắn của bạn và sẽ phản hồi sớm nhất!' });
});

app.post('/api/newsletter', (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  if (!email || !email.includes('@')) {
    return res.status(400).json({ error: 'Vui lòng nhập địa chỉ email hợp lệ.' });
  }
  db.prepare('INSERT OR IGNORE INTO newsletter_subscribers (email) VALUES (?)').run(email);
  res.status(201).json({ ok: true, voucherCode: 'COVIET15' });
});

/* ==========================================================================
   5. ADMIN PORTAL ENDPOINTS (ADMIN 02 → ADMIN 15)
   ========================================================================== */
app.get('/api/admin/overview', requireAdmin, (req, res) => {
  const storeScope = String(req.query.store || 'all');
  const whereStore = storeScope !== 'all' ? 'WHERE store_code = ?' : '';
  const storeArgs = storeScope !== 'all' ? [storeScope] : [];

  const orders = db
    .prepare(`SELECT * FROM orders ${whereStore} ORDER BY id DESC`)
    .all(...storeArgs)
    .map(hydrateOrder);

  const pendingCount = orders.filter((o) => o.status === 'pending').length;
  const completedRevenue = orders
    .filter((o) => o.status !== 'cancelled')
    .reduce((s, o) => s + o.grandTotal, 0);
  const lowMaterials = db
    .prepare(`SELECT * FROM inventory_materials WHERE stock_qty <= threshold_qty`)
    .all();
  const unreadMessages = db
    .prepare(`SELECT COUNT(*) as cnt FROM contact_messages WHERE status = 'new'`)
    .get().cnt;
  const totalCustomers = db
    .prepare(`SELECT COUNT(*) as cnt FROM users WHERE role = 'customer'`)
    .get().cnt;

  res.json({
    metrics: {
      todayRevenue: 18640000 + completedRevenue,
      todayOrders: 122 + orders.length,
      pendingOrders: pendingCount,
      totalCustomers,
      lowStockCount: lowMaterials.length,
      unreadMessages,
    },
    weeklyChart: [
      { day: 'T2', value: 14.2 },
      { day: 'T3', value: 15.8 },
      { day: 'T4', value: 13.6 },
      { day: 'T5', value: 17.4 },
      { day: 'T6', value: 19.2 },
      { day: 'T7', value: 22.8 },
      { day: 'CN', value: Number(((18640000 + completedRevenue) / 1000000).toFixed(1)) },
    ],
    recentOrders: orders.slice(0, 8),
    lowMaterials,
  });
});

app.get('/api/admin/orders', requireAdmin, (req, res) => {
  const { status, q, store } = req.query;
  let rows = db.prepare('SELECT * FROM orders ORDER BY id DESC').all().map(hydrateOrder);

  if (store && store !== 'all') {
    rows = rows.filter((o) => o.storeCode === store);
  }
  if (status && status !== 'all') {
    if (status === 'processing') {
      rows = rows.filter((o) => ['confirmed', 'preparing', 'shipping'].includes(o.status));
    } else {
      rows = rows.filter((o) => o.status === status);
    }
  }
  if (q && String(q).trim()) {
    const kw = String(q).trim().toLowerCase();
    rows = rows.filter(
      (o) =>
        o.orderCode.toLowerCase().includes(kw) ||
        o.customerName.toLowerCase().includes(kw) ||
        o.customerPhone.toLowerCase().includes(kw)
    );
  }
  res.json({ orders: rows });
});

app.patch('/api/admin/orders/:id/status', requireAdmin, (req, res) => {
  const idOrCode = String(req.params.id).replace(/^#/, '');
  const { status, paymentStatus, note } = req.body || {};
  const row = db
    .prepare('SELECT * FROM orders WHERE id = ? OR order_code = ?')
    .get(Number(idOrCode) || -1, idOrCode);

  if (!row) {
    return res.status(404).json({ error: 'Không tìm thấy đơn hàng.' });
  }

  const nextStatus = status || row.status;
  const nextPay =
    paymentStatus || (nextStatus === 'completed' ? 'paid' : row.payment_status);
  const nextNote = note !== undefined ? String(note) : row.note;

  db.prepare(
    `UPDATE orders
     SET status = ?, payment_status = ?, note = ?, updated_at = datetime('now')
     WHERE id = ?`
  ).run(nextStatus, nextPay, nextNote, row.id);

  logActivity(req.user.full_name, `Cập nhật đơn #${row.order_code} sang trạng thái "${nextStatus}".`);

  const updated = db.prepare('SELECT * FROM orders WHERE id = ?').get(row.id);
  res.json({ order: hydrateOrder(updated) });
});

app.get('/api/admin/products', requireAdmin, (_req, res) => {
  const rows = db.prepare('SELECT * FROM products ORDER BY sort_order ASC, id DESC').all();
  res.json({ products: rows.map(mapProductRow) });
});

app.post('/api/admin/products', requireAdmin, (req, res) => {
  const {
    name,
    sku,
    categorySlug = 'banh-quy',
    price = 70000,
    stock = 40,
    unitLabel = '/ cái',
    shortSummary = '',
    description = '',
    catalogImg = '/assets/v3/ef552316-d20a-41c3-9b44-fd68574c5236.png',
    isCatalogMain = true,
  } = req.body || {};

  const cleanName = String(name || '').trim().toUpperCase();
  if (!cleanName) {
    return res.status(400).json({ error: 'Vui lòng nhập tên sản phẩm.' });
  }

  const baseSlug = cleanName
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const slug = `${baseSlug}-${Date.now().toString().slice(-4)}`;
  const finalSku = String(sku || `CV-SP-${Date.now().toString().slice(-4)}`).trim().toUpperCase();

  const catRow = db.prepare('SELECT name FROM categories WHERE slug = ?').get(categorySlug);
  const categoryLabel = catRow ? catRow.name : 'Bánh Quy';
  const words = cleanName.split(/\s+/);
  const half = Math.ceil(words.length / 2);
  const nameLines = words.length > 2 ? [words.slice(0, half).join(' '), words.slice(half).join(' ')] : [cleanName];

  const summary = String(shortSummary || description || 'Bánh thủ công nướng mới mỗi ngày tại bếp Cổ Việt.').trim();
  const desc = String(description || summary).trim();

  const info = db
    .prepare(
      `INSERT INTO products (
        sku, slug, name, name_lines_json, category_slug, category_label, extra_categories_json,
        price, unit_label, stock, status, badge_text, badge_theme, short_summary, description,
        story_eyebrow, story_headline_json, story_body, story_motto, specs_json,
        catalog_img, home_img, gallery_json, related_slugs_json, is_catalog_main, is_featured_home, sort_order
      ) VALUES (?, ?, ?, ?, ?, ?, '[]', ?, ?, ?, 'selling', 'MỚI RA LÒ', 'crimson', ?, ?, 'BẾP BÁNH CỔ VIỆT', ?, ?, 'Gìn giữ vị quen. Kết nối tình thân.', ?, ?, ?, ?, '[]', ?, 0, 50)`
    )
    .run(
      finalSku,
      slug,
      cleanName,
      JSON.stringify(nameLines),
      categorySlug,
      categoryLabel,
      Number(price) || 70000,
      unitLabel,
      Number(stock) || 40,
      summary,
      desc,
      JSON.stringify(['THỦ CÔNG.', 'TƯƠI MỚI.', 'TRỌN VỊ CỔ VIỆT.']),
      desc,
      JSON.stringify([
        { num: '01', title: 'KẾT CẤU & HƯƠNG VỊ', body: summary },
        { num: '02', title: 'THÀNH PHẦN NỔI BẬT', body: 'Nguyên liệu tự nhiên tuyển chọn kỹ lưỡng tại bếp bánh Cổ Việt.' },
        { num: '03', title: 'BẢO QUẢN & THƯỞNG THỨC', body: 'Bảo quản nơi khô thoáng hoặc ngăn mát tùy dòng bánh.' },
      ]),
      catalogImg,
      catalogImg,
      JSON.stringify([catalogImg, catalogImg, catalogImg]),
      isCatalogMain ? 1 : 0
    );

  logActivity(req.user.full_name, `Thêm sản phẩm mới "${cleanName}" (${finalSku}).`);
  const created = db.prepare('SELECT * FROM products WHERE id = ?').get(Number(info.lastInsertRowid));
  res.status(201).json({ product: mapProductRow(created) });
});

app.put('/api/admin/products/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Không tìm thấy sản phẩm.' });

  const { name, price, stock, status, shortSummary, categorySlug } = req.body || {};
  db.prepare(
    `UPDATE products
     SET name = ?, price = ?, stock = ?, status = ?, short_summary = ?, category_slug = ?
     WHERE id = ?`
  ).run(
    name !== undefined ? String(name).trim() : existing.name,
    price !== undefined ? Number(price) : existing.price,
    stock !== undefined ? Number(stock) : existing.stock,
    status !== undefined ? String(status) : existing.status,
    shortSummary !== undefined ? String(shortSummary) : existing.short_summary,
    categorySlug !== undefined ? String(categorySlug) : existing.category_slug,
    id
  );
  const updated = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
  res.json({ product: mapProductRow(updated) });
});

app.delete('/api/admin/products/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  db.prepare('DELETE FROM products WHERE id = ?').run(id);
  res.json({ ok: true });
});

app.post('/api/admin/categories', requireAdmin, (req, res) => {
  const { name, description = '' } = req.body || {};
  if (!name) return res.status(400).json({ error: 'Vui lòng nhập tên danh mục.' });
  const slug = String(name)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const maxOrder = db.prepare('SELECT MAX(display_order) as m FROM categories').get().m || 0;
  db.prepare(`INSERT INTO categories (slug, name, description, display_order, status) VALUES (?, ?, ?, ?, 'active')`)
    .run(slug, String(name).trim(), String(description).trim(), maxOrder + 1);
  logActivity(req.user.full_name, `Tạo danh mục mới "${name}".`);
  res.status(201).json({ ok: true });
});

app.get('/api/admin/inventory', requireAdmin, (_req, res) => {
  const materials = db.prepare('SELECT * FROM inventory_materials ORDER BY id ASC').all();
  res.json({ materials });
});

app.post('/api/admin/inventory/:id/restock', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const addQty = Number(req.body?.amount || 10);
  const row = db.prepare('SELECT * FROM inventory_materials WHERE id = ?').get(id);
  if (!row) return res.status(404).json({ error: 'Không tìm thấy nguyên liệu.' });
  const nextQty = Number((row.stock_qty + addQty).toFixed(1));
  const nextStatus = nextQty <= row.threshold_qty ? 'low' : 'ok';
  db.prepare(`UPDATE inventory_materials SET stock_qty = ?, status = ?, updated_at = datetime('now') WHERE id = ?`)
    .run(nextQty, nextStatus, id);
  logActivity(req.user.full_name, `Nhập kho +${addQty} ${row.unit} cho "${row.name}".`);
  res.json({ materials: db.prepare('SELECT * FROM inventory_materials ORDER BY id ASC').all() });
});

app.get('/api/admin/customers', requireAdmin, (_req, res) => {
  const rows = db
    .prepare(`SELECT * FROM users WHERE role = 'customer' ORDER BY id DESC`)
    .all();
  const enriched = rows.map((u) => {
    const stats = db
      .prepare(
        `SELECT COUNT(*) as order_count, COALESCE(SUM(grand_total), 0) as total_spent
         FROM orders
         WHERE user_id = ? OR lower(customer_email) = ?`
      )
      .get(u.id, u.email.toLowerCase());
    return {
      ...sanitizeUser(u),
      orderCount: stats.order_count,
      totalSpent: stats.total_spent,
    };
  });
  res.json({ customers: enriched });
});

app.get('/api/admin/vouchers', requireAdmin, (_req, res) => {
  const vouchers = db.prepare('SELECT * FROM vouchers ORDER BY id DESC').all();
  res.json({ vouchers });
});

app.post('/api/admin/vouchers', requireAdmin, (req, res) => {
  const {
    code,
    title,
    discountType = 'fixed',
    discountValue = 30000,
    minOrderAmount = 150000,
    usageLimit = 200,
    validUntil = '2026-12-31',
    channel = 'all',
  } = req.body || {};
  const cleanCode = String(code || '').trim().toUpperCase();
  if (!cleanCode || !title) {
    return res.status(400).json({ error: 'Vui lòng nhập mã code và tên chương trình ưu đãi.' });
  }
  db.prepare(
    `INSERT INTO vouchers (code, title, description, discount_type, discount_value, min_order_amount, max_discount, usage_limit, valid_until, channel, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active')`
  ).run(
    cleanCode,
    String(title).trim(),
    String(title).trim(),
    discountType,
    Number(discountValue),
    Number(minOrderAmount),
    Number(discountValue),
    Number(usageLimit),
    validUntil,
    channel
  );
  logActivity(req.user.full_name, `Tạo mã voucher mới ${cleanCode}.`);
  res.status(201).json({ vouchers: db.prepare('SELECT * FROM vouchers ORDER BY id DESC').all() });
});

app.get('/api/admin/content', requireAdmin, (_req, res) => {
  const pages = db.prepare('SELECT * FROM cms_pages ORDER BY id ASC').all();
  const banners = db.prepare('SELECT * FROM banners ORDER BY id ASC').all();
  const messages = db.prepare('SELECT * FROM contact_messages ORDER BY id DESC').all();
  const subscribers = db.prepare('SELECT * FROM newsletter_subscribers ORDER BY id DESC').all();
  res.json({ pages, banners, messages, subscribers });
});

app.patch('/api/admin/messages/:id', requireAdmin, (req, res) => {
  db.prepare(`UPDATE contact_messages SET status = 'resolved' WHERE id = ?`).run(Number(req.params.id));
  res.json({ ok: true });
});

app.get('/api/admin/stores', requireAdmin, (_req, res) => {
  const stores = db.prepare('SELECT * FROM stores ORDER BY id ASC').all().map((s) => {
    const extra = db
      .prepare(
        `SELECT COUNT(*) as total_cnt,
                SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending_cnt,
                COALESCE(SUM(CASE WHEN status != 'cancelled' THEN grand_total ELSE 0 END), 0) as rev
         FROM orders WHERE store_code = ?`
      )
      .get(s.code);
    return {
      id: s.id,
      code: s.code,
      name: s.name,
      address: s.address,
      hoursOpen: s.hours_open,
      hoursClose: s.hours_close,
      serviceNote: s.service_note,
      allowPickup: Boolean(s.allow_pickup),
      showOnWeb: Boolean(s.show_on_web),
      status: s.status,
      todayRevenue: s.base_today_revenue + (extra.rev || 0),
      todayOrders: s.base_today_orders + (extra.total_cnt || 0),
      pendingOrders: extra.pending_cnt || 0,
    };
  });
  res.json({ stores });
});

app.put('/api/admin/stores/:code', requireAdmin, (req, res) => {
  const { hoursOpen, hoursClose, allowPickup, showOnWeb, address } = req.body || {};
  const s = db.prepare('SELECT * FROM stores WHERE code = ?').get(req.params.code);
  if (!s) return res.status(404).json({ error: 'Không tìm thấy cửa hàng.' });
  db.prepare(
    `UPDATE stores
     SET hours_open = ?, hours_close = ?, allow_pickup = ?, show_on_web = ?, address = ?
     WHERE code = ?`
  ).run(
    hoursOpen ?? s.hours_open,
    hoursClose ?? s.hours_close,
    allowPickup !== undefined ? (allowPickup ? 1 : 0) : s.allow_pickup,
    showOnWeb !== undefined ? (showOnWeb ? 1 : 0) : s.show_on_web,
    address ?? s.address,
    req.params.code
  );
  logActivity(req.user.full_name, `Cập nhật cấu hình hoạt động cửa hàng ${s.name}.`);
  res.json({ ok: true });
});

app.get('/api/admin/staff', requireAdmin, (_req, res) => {
  const staff = db
    .prepare(`SELECT * FROM users WHERE role IN ('admin', 'editor', 'manager', 'staff') AND email != 'admin@coviet.vn' ORDER BY id ASC`)
    .all()
    .map(sanitizeUser);
  res.json({ staff });
});

app.post('/api/admin/staff', requireAdmin, (req, res) => {
  const { fullName, email, role = 'staff', storeScope = 'trang-tien' } = req.body || {};
  if (!fullName || !email) {
    return res.status(400).json({ error: 'Vui lòng nhập họ tên và email công việc.' });
  }
  const roleLabelMap = {
    admin: 'Quản trị viên',
    manager: 'Quản lý cửa hàng',
    editor: 'Biên tập nội dung',
    staff: 'Nhân viên',
  };
  const hash = bcrypt.hashSync('CoViet@2026', 10);
  db.prepare(
    `INSERT INTO users (full_name, email, password_hash, role, role_label, store_scope, status, tier)
     VALUES (?, ?, ?, ?, ?, ?, 'active', 'Nội bộ')`
  ).run(
    String(fullName).trim(),
    String(email).trim().toLowerCase(),
    hash,
    role,
    roleLabelMap[role] || 'Nhân viên',
    storeScope
  );
  logActivity(req.user.full_name, `Mời nhân sự mới ${fullName} (${email}).`);
  res.status(201).json({ ok: true });
});

app.get('/api/admin/reports', requireAdmin, (_req, res) => {
  const topProducts = db
    .prepare('SELECT name, sold_count, price FROM products ORDER BY (sold_count * price) DESC LIMIT 5')
    .all()
    .map((p) => ({
      name: p.name,
      soldCount: p.sold_count,
      price: p.price,
      revenue: p.sold_count * p.price,
    }));

  res.json({
    monthlyRevenue: 482600000,
    monthlyOrders: 3214,
    newCustomers: 642,
    weeklySeries: [
      { label: 'Tuần 1', million: 94.2 },
      { label: 'Tuần 2', million: 118.6 },
      { label: 'Tuần 3', million: 126.4 },
      { label: 'Tuần 4', million: 143.4 },
    ],
    channels: [
      { name: 'Website', share: 66, revenue: 318400000 },
      { name: 'Tại cửa hàng', share: 34, revenue: 164200000 },
    ],
    topProducts,
  });
});

app.get('/api/admin/settings', requireAdmin, (_req, res) => {
  const rows = db.prepare('SELECT key, value FROM site_settings').all();
  const settings = Object.fromEntries(rows.map((r) => [r.key, r.value]));
  const logs = db.prepare('SELECT * FROM activity_logs ORDER BY id DESC LIMIT 12').all();
  res.json({ settings, logs });
});

app.put('/api/admin/settings', requireAdmin, (req, res) => {
  const updates = req.body || {};
  const stmt = db.prepare('INSERT OR REPLACE INTO site_settings (key, value) VALUES (?, ?)');
  for (const [k, v] of Object.entries(updates)) {
    stmt.run(k, String(v));
  }
  logActivity(req.user.full_name, 'Cập nhật cấu hình hệ thống Cài đặt thương hiệu & giao nhận.');
  res.json({ ok: true });
});

/* ==========================================================================
   6. PHỤC VỤ TRỰC TIẾP BỘ TỆP HTML5 / CSS3 / VANILLA JS THUẦN TỪ THƯ MỤC GỐC
   ========================================================================== */
const rootDir = path.join(__dirname, '..');

// Chỉ mở truy cập công khai tới các thư mục tài nguyên giao diện tĩnh (bảo vệ thư mục server/)
app.use('/assets', express.static(path.join(rootDir, 'assets')));
app.use('/css', express.static(path.join(rootDir, 'css')));
app.use('/fonts', express.static(path.join(rootDir, 'fonts')));
app.use('/js', express.static(path.join(rootDir, 'js')));

const htmlRouteMap = [
  { paths: ['/', '/index.html'], file: 'index.html' },
  { paths: ['/san-pham', '/san-pham.html'], file: 'san-pham.html' },
  { paths: ['/chi-tiet-san-pham', '/chi-tiet-san-pham.html'], file: 'chi-tiet-san-pham.html' },
  { paths: ['/gioi-thieu', '/gioi-thieu.html'], file: 'gioi-thieu.html' },
  { paths: ['/lien-he', '/lien-he.html'], file: 'lien-he.html' },
  { paths: ['/dang-nhap', '/dang-nhap.html'], file: 'dang-nhap.html' },
  { paths: ['/dang-ky', '/dang-ky.html'], file: 'dang-ky.html' },
  { paths: ['/thanh-toan', '/thanh-toan.html'], file: 'thanh-toan.html' },
  { paths: ['/nhan-tai-cua-hang', '/nhan-tai-cua-hang.html'], file: 'nhan-tai-cua-hang.html' },
  { paths: ['/xac-nhan-don-hang', '/xac-nhan-don-hang.html'], file: 'xac-nhan-don-hang.html' },
  { paths: ['/dat-hang-thanh-cong', '/dat-hang-thanh-cong.html'], file: 'dat-hang-thanh-cong.html' },
  { paths: ['/tai-khoan', '/tai-khoan.html'], file: 'tai-khoan.html' },
  { paths: ['/admin-dang-nhap', '/admin-dang-nhap.html'], file: 'admin-dang-nhap.html' },
  { paths: ['/admin', '/admin.html'], file: 'admin.html' },
];

function sendRootHtml(res, fileName) {
  const htmlPath = path.join(rootDir, fileName);
  res.type('html').send(fs.readFileSync(htmlPath, 'utf8'));
}

for (const entry of htmlRouteMap) {
  for (const routePath of entry.paths) {
    app.get(routePath, (_req, res) => {
      sendRootHtml(res, entry.file);
    });
  }
}

// Chuyển hướng gọn các đường dẫn con nhiều cấp về tệp .html gốc để giữ nguyên đường dẫn tương đối ./assets & ./css
app.get('/chi-tiet-san-pham/:slug', (req, res) => {
  res.redirect(`/chi-tiet-san-pham.html?slug=${encodeURIComponent(req.params.slug)}`);
});
app.get('/lien-he/huong-dan-dat-hang', (_req, res) => res.redirect('/lien-he.html?tab=huong-dan'));
app.get('/lien-he/chinh-sach-doi-tra', (_req, res) => res.redirect('/lien-he.html?tab=doi-tra'));
app.get('/lien-he/cau-hoi-thuong-gap', (_req, res) => res.redirect('/lien-he.html?tab=faq'));
app.get('/tai-khoan/:tab', (req, res) => {
  res.redirect(`/tai-khoan.html?tab=${encodeURIComponent(req.params.tab)}`);
});
app.get('/admin/dang-nhap', (_req, res) => res.redirect('/admin-dang-nhap.html'));
app.get('/admin/don-hang/:id', (req, res) => {
  res.redirect(`/admin.html?view=chi-tiet-don&order=${encodeURIComponent(req.params.id)}`);
});
app.get('/admin/san-pham/them', (_req, res) => res.redirect('/admin.html?view=them-san-pham'));
app.get('/admin/:view', (req, res) => {
  res.redirect(`/admin.html?view=${encodeURIComponent(req.params.view)}`);
});

app.get('/{*splat}', (req, res, next) => {
  if (req.path.startsWith('/api')) return next();
  sendRootHtml(res, 'index.html');
});

app.listen(PORT, () => {
  console.log(`[Cổ Việt Vanilla Web + SQLite API] Đang chạy tại http://localhost:${PORT}`);
});
