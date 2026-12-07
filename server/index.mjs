// Máy chủ khởi chạy cục bộ (npm start) phục vụ cả REST API SQLite và bộ tệp HTML/CSS/JS thuần
import express from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import app from './api-app.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT || 3001);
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

// Chuyển hướng gọn các đường dẫn con nhiều cấp về tệp .html gốc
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
