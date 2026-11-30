// Trọn bộ 15 màn hình Trung tâm Quản trị Nội bộ Cổ Việt (Admin 01 → Admin 15 — Figma v3)
import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate, useLocation, useParams, useSearchParams } from 'react-router-dom';
import { BrandLogo } from '../../components/BrandLogo';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { PRODUCTS, ProductItem, formatCurrencyVND } from '../../data/products';
import { apiRequest, OrderRecord, AuthUser } from '../../lib/api';
import './AdminPages.css';

/* ==========================================================================
   TIỆN ÍCH TRẠNG THÁI & DỮ LIỆU DỰ PHÒNG CỤC BỘ
   ========================================================================== */
const ADMIN_STORE_SCOPE_KEY = 'coviet_admin_store_scope';

function formatOrderStatus(status: string): { label: string; cls: string } {
  switch (status) {
    case 'pending':
      return { label: 'Chờ xác nhận', cls: 'admin-badge--pending' };
    case 'confirmed':
      return { label: 'Đã xác nhận', cls: 'admin-badge--processing' };
    case 'preparing':
      return { label: 'Đang chuẩn bị bánh', cls: 'admin-badge--processing' };
    case 'shipping':
      return { label: 'Đang giao hàng', cls: 'admin-badge--info' };
    case 'completed':
      return { label: 'Hoàn tất', cls: 'admin-badge--completed' };
    case 'cancelled':
      return { label: 'Đã hủy', cls: 'admin-badge--cancelled' };
    default:
      return { label: status, cls: 'admin-badge--info' };
  }
}

function formatPaymentLabel(method: string): string {
  if (method === 'bank') return 'Chuyển khoản';
  if (method === 'ewallet') return 'Ví điện tử / QR';
  return 'COD (Tiền mặt)';
}

const FALLBACK_ORDERS: OrderRecord[] = [
  {
    id: 1,
    orderCode: 'CV261130-028',
    customerName: 'Nguyễn Thu Hà',
    customerPhone: '0908 234 567',
    customerEmail: 'khachhang@coviet.vn',
    deliveryMethod: 'delivery',
    province: 'Hà Nội',
    ward: 'Phường Tràng Tiền, Hoàn Kiếm',
    streetAddress: '24 Lý Thường Kiệt',
    addressSummary: '24 Lý Thường Kiệt, Phường Tràng Tiền, Hoàn Kiếm, Hà Nội',
    pickupStoreCode: '',
    pickupStoreName: '',
    pickupDateLabel: '',
    pickupSlot: '',
    paymentMethod: 'cod',
    paymentStatus: 'unpaid',
    voucherCode: '',
    subtotal: 215000,
    shippingFee: 30000,
    discountAmount: 0,
    grandTotal: 245000,
    totalItems: 3,
    note: 'Giao trước 16h giúp mình nhé.',
    status: 'pending',
    storeCode: 'trang-tien',
    createdAt: '2026-11-30 09:18',
    items: [
      {
        productSlug: PRODUCTS[0].slug,
        productName: PRODUCTS[0].fullName,
        productImg: PRODUCTS[0].catalogImg,
        unitPrice: PRODUCTS[0].price,
        quantity: 2,
        packLabel: '1 CÁI',
        lineTotal: PRODUCTS[0].price * 2,
      },
      {
        productSlug: PRODUCTS[2].slug,
        productName: PRODUCTS[2].fullName,
        productImg: PRODUCTS[2].catalogImg,
        unitPrice: PRODUCTS[2].price,
        quantity: 1,
        packLabel: '1 CÁI',
        lineTotal: PRODUCTS[2].price,
      },
    ],
  },
];

/* ==========================================================================
   ADMIN 01 — ĐĂNG NHẬP QUẢN TRỊ (NODE 1324:3666 — /admin/dang-nhap)
   ========================================================================== */
export const AdminLoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login, isAdminRole } = useAuth();
  const { showToast } = useCart();

  const [email, setEmail] = useState('admin@coviet.vn');
  const [password, setPassword] = useState('CoViet@2026');
  const [showPass, setShowPass] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isAdminRole) {
      navigate('/admin', { replace: true });
    }
  }, [isAdminRole, navigate]);

  const handleFillDemo = () => {
    setEmail('admin@coviet.vn');
    setPassword('CoViet@2026');
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const loggedUser = await login(email, password, true);
      showToast(`Xin chào ${loggedUser.fullName} — Đã đăng nhập Trung tâm Quản trị!`);
      navigate('/admin');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Đăng nhập quản trị không thành công.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="admin-login-page" data-node-id="1324:3666">
      <aside className="admin-login-brand">
        <div className="admin-login-brand__top">
          <Link to="/" aria-label="Trang chủ Cổ Việt">
            <BrandLogo variant="admin" />
          </Link>
          <span className="admin-login-brand__eyebrow">TRUNG TÂM QUẢN TRỊ</span>
        </div>

        <div className="admin-login-brand__hero">
          <h1 className="admin-login-brand__title">
            CHĂM CHÚT TỪ GIAN BẾP ĐẾN ĐƠN HÀNG
          </h1>
          <p className="admin-login-brand__desc">
            Hệ thống điều phối đơn bánh tươi, kiểm soát mẻ nướng thủ công, nguyên liệu đầu vào,
            chương trình ưu đãi và trải nghiệm khách hàng tại hai cơ sở Hà Nội & TP. Hồ Chí Minh.
          </p>
        </div>

        <div className="admin-login-brand__footer">
          <span>Cổ Việt Bakery · Hệ thống nội bộ</span>
          <span>Phiên bản v3.0</span>
        </div>
      </aside>

      <main className="admin-login-form-wrap">
        <div className="admin-login-card">
          <p className="admin-login-card__eyebrow">CỔNG ĐIỀU HÀNH NỘI BỘ</p>
          <h2 className="admin-login-card__title">ĐĂNG NHẬP QUẢN TRỊ</h2>
          <p className="admin-login-card__sub">
            Sử dụng tài khoản nhân sự Cổ Việt để quản lý đơn hàng, danh mục bánh và báo cáo vận hành.
          </p>

          <div className="admin-demo-box">
            <div>
              <strong>Tài khoản Quản trị mẫu:</strong>
              <div>admin@coviet.vn · Mật khẩu: CoViet@2026</div>
            </div>
            <button type="button" className="admin-demo-box__btn" onClick={handleFillDemo}>
              Điền nhanh
            </button>
          </div>

          {error && <div className="admin-login-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="admin-login-field">
              <label htmlFor="admin-email">Email công việc</label>
              <input
                id="admin-email"
                type="email"
                className="admin-login-input"
                placeholder="ten.nhansu@coviet.vn"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="admin-login-field">
              <label htmlFor="admin-password">Mật khẩu</label>
              <div className="admin-login-input-wrap">
                <input
                  id="admin-password"
                  type={showPass ? 'text' : 'password'}
                  className="admin-login-input"
                  placeholder="Nhập mật khẩu nội bộ"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="admin-login-eye"
                  onClick={() => setShowPass((p) => !p)}
                >
                  {showPass ? 'Ẩn' : 'Hiện'}
                </button>
              </div>
            </div>

            <div className="admin-login-row">
              <label className="admin-login-remember">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                />
                <span>Ghi nhớ phiên đăng nhập</span>
              </label>
              <button
                type="button"
                className="admin-login-forgot"
                onClick={() =>
                  showToast('Vui lòng liên hệ Quản trị viên Minh Anh (admin@coviet.vn) để cấp lại mật khẩu.')
                }
              >
                Quên mật khẩu?
              </button>
            </div>

            <button type="submit" className="admin-login-submit" disabled={submitting}>
              {submitting ? 'ĐANG XÁC THỰC...' : 'ĐĂNG NHẬP QUẢN TRỊ'}
            </button>
          </form>

          <Link to="/" className="admin-login-back">
            ← Quay lại website Cổ Việt
          </Link>
        </div>
      </main>
    </div>
  );
};

/* ==========================================================================
   KHUNG GIAO DIỆN QUẢN TRỊ DÙNG CHUNG (SIDEBAR 12 MỤC + TOPBAR)
   ========================================================================== */
interface AdminShellProps {
  nodeId: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  actions?: React.ReactNode;
  children: (ctx: { storeScope: string; reloadKey: number }) => React.ReactNode;
}

const AdminShell: React.FC<AdminShellProps> = ({
  nodeId,
  eyebrow,
  title,
  subtitle,
  actions,
  children,
}) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAdminRole, login, logout } = useAuth();
  const { showToast } = useCart();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [storeScope, setStoreScope] = useState<string>(() => {
    try {
      return localStorage.getItem(ADMIN_STORE_SCOPE_KEY) || 'all';
    } catch {
      return 'all';
    }
  });

  const handleScopeChange = (val: string) => {
    setStoreScope(val);
    try {
      localStorage.setItem(ADMIN_STORE_SCOPE_KEY, val);
    } catch {
      // Bỏ qua
    }
  };

  const handleQuickAdminLogin = async () => {
    try {
      await login('admin@coviet.vn', 'CoViet@2026', true);
      setReloadKey((k) => k + 1);
      showToast('Đã đăng nhập quyền Quản trị viên (Minh Anh)!');
    } catch {
      navigate('/admin/dang-nhap');
    }
  };

  const handleLogout = () => {
    logout();
    showToast('Đã đăng xuất khỏi Trung tâm Quản trị.');
    navigate('/admin/dang-nhap');
  };

  const handleGlobalSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!globalSearch.trim()) return;
    navigate(`/admin/don-hang?q=${encodeURIComponent(globalSearch.trim())}`);
  };

  const path = location.pathname;
  const navItems = [
    { label: 'Tổng quan', to: '/admin', active: path === '/admin' },
    { label: 'Đơn hàng', to: '/admin/don-hang', active: path.startsWith('/admin/don-hang') },
    { label: 'Sản phẩm', to: '/admin/san-pham', active: path.startsWith('/admin/san-pham') },
    { label: 'Danh mục', to: '/admin/danh-muc', active: path.startsWith('/admin/danh-muc') },
    { label: 'Kho & nguyên liệu', to: '/admin/kho', active: path.startsWith('/admin/kho') },
    { label: 'Khách hàng', to: '/admin/khach-hang', active: path.startsWith('/admin/khach-hang') },
    { label: 'Ưu đãi', to: '/admin/uu-dai', active: path.startsWith('/admin/uu-dai') },
    { label: 'Nội dung website', to: '/admin/noi-dung', active: path.startsWith('/admin/noi-dung') },
    { label: 'Cửa hàng', to: '/admin/cua-hang', active: path.startsWith('/admin/cua-hang') },
    { label: 'Nhân sự & quyền', to: '/admin/nhan-su', active: path.startsWith('/admin/nhan-su') },
    { label: 'Báo cáo', to: '/admin/bao-cao', active: path.startsWith('/admin/bao-cao') },
    { label: 'Cài đặt', to: '/admin/cai-dat', active: path.startsWith('/admin/cai-dat') },
  ];

  const displayName = isAdminRole && user ? user.fullName : 'Minh Anh';
  const displayRole = isAdminRole && user ? user.roleLabel : 'Quản trị viên';
  const initials = displayName
    .split(' ')
    .slice(-2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();

  return (
    <div className="admin-shell" data-node-id={nodeId}>
      <div
        className={`admin-sidebar-backdrop ${sidebarOpen ? 'is-open' : ''}`}
        onClick={() => setSidebarOpen(false)}
      />

      <aside className={`admin-sidebar ${sidebarOpen ? 'is-open' : ''}`}>
        <div className="admin-sidebar__brand">
          <Link to="/admin" className="admin-sidebar__brand-link" onClick={() => setSidebarOpen(false)}>
            <BrandLogo variant="admin" />
            <span className="admin-sidebar__tag">TRUNG TÂM QUẢN TRỊ</span>
          </Link>
        </div>

        <div className="admin-sidebar__scope">
          <label htmlFor="admin-scope-select" className="admin-sidebar__scope-label">
            Phạm vi cơ sở
          </label>
          <select
            id="admin-scope-select"
            className="admin-sidebar__scope-select"
            value={storeScope}
            onChange={(e) => handleScopeChange(e.target.value)}
          >
            <option value="all">Toàn bộ cửa hàng</option>
            <option value="trang-tien">Cổ Việt — Tràng Tiền</option>
            <option value="pasteur">Cổ Việt — Pasteur</option>
          </select>
        </div>

        <nav className="admin-sidebar__nav" aria-label="Điều hướng quản trị">
          {navItems.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={`admin-sidebar__link ${item.active ? 'is-active' : ''}`}
              onClick={() => setSidebarOpen(false)}
            >
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>

        <div className="admin-sidebar__care">
          <p className="admin-sidebar__care-title">MỘT CHÚT CHĂM CHÚT</p>
          <p className="admin-sidebar__care-text">
            Đơn mới đang chờ xác nhận. Kiểm tra trước khi chuẩn bị bánh.
          </p>
        </div>

        <div className="admin-sidebar__bottom">
          <Link to="/">← Xem Website</Link>
          <button type="button" onClick={handleLogout}>
            Đăng xuất →
          </button>
        </div>
      </aside>

      <div className="admin-workspace">
        <header className="admin-topbar">
          <div className="admin-topbar__left">
            <button
              type="button"
              className="admin-topbar__menu-btn"
              aria-label="Mở menu quản trị"
              onClick={() => setSidebarOpen(true)}
            >
              ☰
            </button>
            <form className="admin-topbar__search" onSubmit={handleGlobalSearchSubmit}>
              <input
                type="search"
                placeholder="Tìm đơn hàng, sản phẩm, khách hàng..."
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
              />
            </form>
          </div>

          <div className="admin-topbar__right">
            <span className="admin-topbar__date">Hôm nay · Bếp Cổ Việt</span>
            <div className="admin-topbar__user">
              <span className="admin-topbar__avatar">{initials}</span>
              <div className="admin-topbar__user-meta">
                <strong>{displayName}</strong>
                <span>{displayRole}</span>
              </div>
            </div>
          </div>
        </header>

        <main className="admin-main">
          {!isAdminRole && (
            <div className="admin-auth-gate">
              <div className="admin-auth-gate__text">
                <strong>Bạn chưa đăng nhập phiên Quản trị viên nội bộ</strong>
                <span>
                  Bấm đăng nhập nhanh bằng tài khoản mẫu <code>admin@coviet.vn</code> để đồng bộ và thao tác trực tiếp trên cơ sở dữ liệu SQLite.
                </span>
              </div>
              <div className="admin-auth-gate__actions">
                <button
                  type="button"
                  className="admin-btn admin-btn--primary"
                  onClick={handleQuickAdminLogin}
                >
                  Đăng nhập nhanh Quản trị viên
                </button>
                <Link to="/admin/dang-nhap" className="admin-btn admin-btn--secondary">
                  Mở trang đăng nhập
                </Link>
              </div>
            </div>
          )}

          <div className="admin-page-head">
            <div>
              <p className="admin-page-eyebrow">{eyebrow}</p>
              <h1 className="admin-page-title">{title}</h1>
              <p className="admin-page-sub">{subtitle}</p>
            </div>
            {actions && <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>{actions}</div>}
          </div>

          {children({ storeScope, reloadKey })}
        </main>

        <footer className="admin-footer">
          <span>Cổ Việt Admin · Quản lý vận hành bếp bánh thủ công</span>
          <span>Hệ thống quản trị v3.0</span>
        </footer>
      </div>
    </div>
  );
};

/* ==========================================================================
   ADMIN 02 — TỔNG QUAN VẬN HÀNH (/admin)
   ========================================================================== */
interface OverviewResponse {
  metrics: {
    todayRevenue: number;
    todayOrders: number;
    pendingOrders: number;
    totalCustomers: number;
    lowStockCount: number;
    unreadMessages: number;
  };
  weeklyChart: Array<{ day: string; value: number }>;
  recentOrders: OrderRecord[];
  lowMaterials: Array<{ id: number; name: string; stock_qty: number; unit: string }>;
}

const OverviewInner: React.FC<{ storeScope: string; reloadKey: number }> = ({
  storeScope,
  reloadKey,
}) => {
  const [data, setData] = useState<OverviewResponse>({
    metrics: {
      todayRevenue: 20125000,
      todayOrders: 128,
      pendingOrders: 2,
      totalCustomers: 6,
      lowStockCount: 2,
      unreadMessages: 2,
    },
    weeklyChart: [
      { day: 'T2', value: 14.2 },
      { day: 'T3', value: 15.8 },
      { day: 'T4', value: 13.6 },
      { day: 'T5', value: 17.4 },
      { day: 'T6', value: 19.2 },
      { day: 'T7', value: 22.8 },
      { day: 'CN', value: 20.1 },
    ],
    recentOrders: FALLBACK_ORDERS,
    lowMaterials: [],
  });

  useEffect(() => {
    apiRequest<OverviewResponse>(`/api/admin/overview?store=${encodeURIComponent(storeScope)}`)
      .then(setData)
      .catch(() => {});
  }, [storeScope, reloadKey]);

  const maxChart = Math.max(...data.weeklyChart.map((d) => d.value), 1);

  return (
    <>
      <div className="admin-kpi-grid">
        <div className="admin-kpi-card">
          <p className="admin-kpi-card__label">Doanh thu hôm nay</p>
          <p className="admin-kpi-card__value">{formatCurrencyVND(data.metrics.todayRevenue)}</p>
          <span className="admin-kpi-card__meta">+12.4% so với hôm qua</span>
        </div>
        <div className="admin-kpi-card">
          <p className="admin-kpi-card__label">Đơn hàng hôm nay</p>
          <p className="admin-kpi-card__value">{data.metrics.todayOrders} đơn</p>
          <span className="admin-kpi-card__meta">Tỷ lệ hoàn tất 96.8%</span>
        </div>
        <div className="admin-kpi-card">
          <p className="admin-kpi-card__label">Chờ xác nhận</p>
          <p className="admin-kpi-card__value">{data.metrics.pendingOrders} đơn</p>
          <span className="admin-kpi-card__meta admin-kpi-card__meta--warn">
            Cần bếp xác nhận trong 15 phút
          </span>
        </div>
        <div className="admin-kpi-card">
          <p className="admin-kpi-card__label">Khách hàng thành viên</p>
          <p className="admin-kpi-card__value">{data.metrics.totalCustomers} tài khoản</p>
          <span className="admin-kpi-card__meta">Đồng bộ SQLite thời gian thực</span>
        </div>
      </div>

      <div className="admin-grid-2">
        <section className="admin-card" style={{ marginBottom: 0 }}>
          <div className="admin-card__head">
            <h2 className="admin-card__title">DOANH THU 7 NGÀY GẦN ĐÂY (TRIỆU ĐỒNG)</h2>
            <Link to="/admin/bao-cao" className="admin-btn admin-btn--secondary admin-btn--sm">
              Xem báo cáo tháng →
            </Link>
          </div>
          <div className="admin-bars">
            {data.weeklyChart.map((col) => (
              <div key={col.day} className="admin-bar-col">
                <span className="admin-bar-col__val">{col.value}tr</span>
                <div
                  className="admin-bar-col__fill"
                  style={{ height: `${Math.max(16, Math.round((col.value / maxChart) * 130))}px` }}
                />
                <span className="admin-bar-col__label">{col.day}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="admin-card" style={{ marginBottom: 0 }}>
          <div className="admin-card__head">
            <h2 className="admin-card__title">CẦN CHÚ Ý TRONG CA</h2>
          </div>
          <div className="admin-alert-list">
            <Link to="/admin/don-hang?status=pending" className="admin-alert-item">
              <div>
                <strong>{data.metrics.pendingOrders} đơn hàng mới chờ xác nhận</strong>
                <span>Kiểm tra khung giờ giao & nhận bánh tại quầy</span>
              </div>
              <span className="admin-badge admin-badge--pending">Xử lý ngay</span>
            </Link>
            <Link to="/admin/kho" className="admin-alert-item">
              <div>
                <strong>{data.metrics.lowStockCount} nguyên liệu chạm ngưỡng cảnh báo</strong>
                <span>Kiểm tra bơ Normandy, phô mai Mascarpone & hộp thiếc</span>
              </div>
              <span className="admin-badge admin-badge--warn">Kho bếp</span>
            </Link>
            <Link to="/admin/noi-dung" className="admin-alert-item">
              <div>
                <strong>{data.metrics.unreadMessages} lời nhắn khách hàng chưa phản hồi</strong>
                <span>Tư vấn hộp quà doanh nghiệp & đặt bánh theo yêu cầu</span>
              </div>
              <span className="admin-badge admin-badge--info">Liên hệ</span>
            </Link>
          </div>
        </section>
      </div>

      <section className="admin-card">
        <div className="admin-card__head">
          <h2 className="admin-card__title">ĐƠN HÀNG MỚI NHẤT</h2>
          <Link to="/admin/don-hang" className="admin-btn admin-btn--secondary admin-btn--sm">
            Tất cả đơn hàng →
          </Link>
        </div>
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Mã đơn</th>
                <th>Khách hàng</th>
                <th>Hình thức</th>
                <th>Thanh toán</th>
                <th>Tổng tiền</th>
                <th>Trạng thái</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {data.recentOrders.map((order) => {
                const st = formatOrderStatus(order.status);
                return (
                  <tr key={order.orderCode}>
                    <td>
                      <strong>#{order.orderCode}</strong>
                    </td>
                    <td>
                      <div>{order.customerName}</div>
                      <small style={{ color: '#7c6f65' }}>{order.customerPhone}</small>
                    </td>
                    <td>
                      {order.deliveryMethod === 'pickup'
                        ? `Nhận tại quầy (${order.pickupStoreName || 'Tràng Tiền'})`
                        : 'Giao tận nơi'}
                    </td>
                    <td>{formatPaymentLabel(order.paymentMethod)}</td>
                    <td>
                      <strong>{formatCurrencyVND(order.grandTotal)}</strong>
                    </td>
                    <td>
                      <span className={`admin-badge ${st.cls}`}>{st.label}</span>
                    </td>
                    <td>
                      <Link
                        to={`/admin/don-hang/${order.orderCode}`}
                        className="admin-btn admin-btn--secondary admin-btn--sm"
                      >
                        Chi tiết
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
};

export const AdminOverviewPage: React.FC = () => (
  <AdminShell
    nodeId="1324:3752"
    eyebrow="ADMIN 02 · BẢNG ĐIỀU KHIỂN"
    title="TỔNG QUAN VẬN HÀNH"
    subtitle="Theo dõi nhịp độ đơn hàng, doanh thu và cảnh báo nguyên liệu theo thời gian thực."
    actions={
      <>
        <Link to="/admin/san-pham/them" className="admin-btn admin-btn--primary">
          + Thêm sản phẩm mới
        </Link>
        <Link to="/admin/don-hang" className="admin-btn admin-btn--secondary">
          Điều phối đơn hàng
        </Link>
      </>
    }
  >
    {(ctx) => <OverviewInner {...ctx} />}
  </AdminShell>
);

/* ==========================================================================
   ADMIN 03 — QUẢN LÝ ĐƠN HÀNG (/admin/don-hang)
   ========================================================================== */
const OrdersInner: React.FC<{ storeScope: string; reloadKey: number }> = ({
  storeScope,
  reloadKey,
}) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [statusTab, setStatusTab] = useState<string>(searchParams.get('status') || 'all');
  const [keyword, setKeyword] = useState<string>(searchParams.get('q') || '');
  const [orders, setOrders] = useState<OrderRecord[]>(FALLBACK_ORDERS);

  const fetchOrders = useCallback(() => {
    const qs = new URLSearchParams();
    if (storeScope !== 'all') qs.set('store', storeScope);
    if (statusTab !== 'all') qs.set('status', statusTab);
    if (keyword.trim()) qs.set('q', keyword.trim());

    apiRequest<{ orders: OrderRecord[] }>(`/api/admin/orders?${qs.toString()}`)
      .then((res) => setOrders(res.orders || []))
      .catch(() => {});
  }, [storeScope, statusTab, keyword]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders, reloadKey]);

  const tabs = [
    { id: 'all', label: 'Tất cả đơn' },
    { id: 'pending', label: 'Chờ xác nhận' },
    { id: 'processing', label: 'Đang xử lý / Giao' },
    { id: 'completed', label: 'Hoàn tất' },
    { id: 'cancelled', label: 'Đã hủy' },
  ];

  const handleTab = (id: string) => {
    setStatusTab(id);
    const next = new URLSearchParams(searchParams);
    if (id === 'all') next.delete('status');
    else next.set('status', id);
    setSearchParams(next, { replace: true });
  };

  return (
    <section className="admin-card">
      <div className="admin-toolbar-row">
        <div className="admin-tabs">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              className={`admin-tab ${statusTab === t.id ? 'is-active' : ''}`}
              onClick={() => handleTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>
        <input
          type="search"
          className="admin-filter-input"
          placeholder="Tìm mã đơn, tên khách, SĐT..."
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
        />
      </div>

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Mã đơn</th>
              <th>Khách hàng</th>
              <th>Giao / Nhận bánh</th>
              <th>Số món</th>
              <th>Tổng thanh toán</th>
              <th>Trạng thái</th>
              <th>Chi tiết</th>
            </tr>
          </thead>
          <tbody>
            {orders.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ textAlign: 'center', padding: 32, color: '#7c6f65' }}>
                  Không có đơn hàng nào khớp bộ lọc hiện tại.
                </td>
              </tr>
            ) : (
              orders.map((o) => {
                const st = formatOrderStatus(o.status);
                return (
                  <tr key={o.orderCode}>
                    <td>
                      <strong>#{o.orderCode}</strong>
                      <div style={{ fontSize: 12, color: '#7c6f65' }}>{o.createdAt}</div>
                    </td>
                    <td>
                      <strong>{o.customerName}</strong>
                      <div style={{ fontSize: 12, color: '#7c6f65' }}>{o.customerPhone}</div>
                    </td>
                    <td style={{ maxWidth: 280 }}>{o.addressSummary}</td>
                    <td>{o.totalItems} món</td>
                    <td>
                      <strong>{formatCurrencyVND(o.grandTotal)}</strong>
                    </td>
                    <td>
                      <span className={`admin-badge ${st.cls}`}>{st.label}</span>
                    </td>
                    <td>
                      <Link
                        to={`/admin/don-hang/${o.orderCode}`}
                        className="admin-btn admin-btn--primary admin-btn--sm"
                      >
                        Xử lý đơn →
                      </Link>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
};

export const AdminOrdersPage: React.FC = () => (
  <AdminShell
    nodeId="1324:3950"
    eyebrow="ADMIN 03 · ĐIỀU PHỐI BẾP & GIAO NHẬN"
    title="QUẢN LÝ ĐƠN HÀNG"
    subtitle="Kiểm tra đơn đặt giao tận nơi và lịch hẹn nhận bánh trực tiếp tại quầy Cổ Việt."
  >
    {(ctx) => <OrdersInner {...ctx} />}
  </AdminShell>
);

/* ==========================================================================
   ADMIN 04 — CHI TIẾT & XỬ LÝ ĐƠN HÀNG (/admin/don-hang/:id)
   ========================================================================== */
const OrderDetailInner: React.FC<{ reloadKey: number }> = ({ reloadKey }) => {
  const { id } = useParams<{ id: string }>();
  const { showToast } = useCart();
  const [order, setOrder] = useState<OrderRecord | null>(null);
  const [note, setNote] = useState('');
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    if (!id) return;
    apiRequest<{ order: OrderRecord }>(`/api/orders/${encodeURIComponent(id)}`)
      .then((res) => {
        setOrder(res.order);
        setNote(res.order.note || '');
      })
      .catch(() => {
        setOrder(FALLBACK_ORDERS[0]);
        setNote(FALLBACK_ORDERS[0].note);
      });
  }, [id, reloadKey]);

  const handleUpdateStatus = async (nextStatus: OrderRecord['status']) => {
    if (!order) return;
    setUpdating(true);
    try {
      const res = await apiRequest<{ order: OrderRecord }>(
        `/api/admin/orders/${encodeURIComponent(order.orderCode)}/status`,
        {
          method: 'PATCH',
          body: JSON.stringify({ status: nextStatus, note }),
        }
      );
      setOrder(res.order);
      showToast(`Đã cập nhật đơn #${res.order.orderCode} sang "${formatOrderStatus(nextStatus).label}"!`);
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Không thể cập nhật trạng thái đơn.');
    } finally {
      setUpdating(false);
    }
  };

  if (!order) {
    return <div className="admin-card">Đang tải thông tin đơn hàng...</div>;
  }

  const st = formatOrderStatus(order.status);

  return (
    <>
      <div className="admin-card">
        <div className="admin-card__head">
          <div>
            <span className={`admin-badge ${st.cls}`} style={{ marginBottom: 8 }}>
              {st.label}
            </span>
            <h2 className="admin-card__title">ĐƠN HÀNG #{order.orderCode}</h2>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="admin-btn admin-btn--primary admin-btn--sm"
              disabled={updating || order.status === 'confirmed'}
              onClick={() => handleUpdateStatus('confirmed')}
            >
              ✓ Xác nhận đơn
            </button>
            <button
              type="button"
              className="admin-btn admin-btn--secondary admin-btn--sm"
              disabled={updating || order.status === 'preparing'}
              onClick={() => handleUpdateStatus('preparing')}
            >
              Chuẩn bị bánh
            </button>
            <button
              type="button"
              className="admin-btn admin-btn--secondary admin-btn--sm"
              disabled={updating || order.status === 'shipping'}
              onClick={() => handleUpdateStatus('shipping')}
            >
              Đang giao hàng
            </button>
            <button
              type="button"
              className="admin-btn admin-btn--primary admin-btn--sm"
              disabled={updating || order.status === 'completed'}
              onClick={() => handleUpdateStatus('completed')}
            >
              Hoàn tất đơn
            </button>
            <button
              type="button"
              className="admin-btn admin-btn--danger admin-btn--sm"
              disabled={updating || order.status === 'cancelled'}
              onClick={() => handleUpdateStatus('cancelled')}
            >
              Hủy đơn
            </button>
          </div>
        </div>

        <div className="admin-grid-equal" style={{ marginBottom: 0 }}>
          <div>
            <p style={{ fontSize: 12, fontWeight: 700, color: '#7c6f65', textTransform: 'uppercase' }}>
              Thông tin người nhận
            </p>
            <p style={{ margin: '6px 0', fontWeight: 700, fontSize: 16 }}>{order.customerName}</p>
            <p style={{ margin: '4px 0', color: '#5c5048' }}>SĐT: {order.customerPhone}</p>
            {order.customerEmail && (
              <p style={{ margin: '4px 0', color: '#5c5048' }}>Email: {order.customerEmail}</p>
            )}
          </div>
          <div>
            <p style={{ fontSize: 12, fontWeight: 700, color: '#7c6f65', textTransform: 'uppercase' }}>
              Hình thức giao nhận & thanh toán
            </p>
            <p style={{ margin: '6px 0', fontWeight: 600 }}>{order.addressSummary}</p>
            <p style={{ margin: '4px 0', color: '#5c5048' }}>
              Thanh toán: {formatPaymentLabel(order.paymentMethod)} (
              {order.paymentStatus === 'paid' ? 'Đã thanh toán' : 'Chưa thu tiền'})
            </p>
            {order.voucherCode && (
              <p style={{ margin: '4px 0', color: '#991d20', fontWeight: 600 }}>
                Mã ưu đãi áp dụng: {order.voucherCode}
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="admin-grid-2">
        <section className="admin-card" style={{ marginBottom: 0 }}>
          <h3 className="admin-card__title" style={{ marginBottom: 16 }}>
            DANH SÁCH BÁNH TRONG ĐƠN ({order.totalItems} MÓN)
          </h3>
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Sản phẩm</th>
                  <th>Quy cách</th>
                  <th>Đơn giá</th>
                  <th>SL</th>
                  <th>Thành tiền</th>
                </tr>
              </thead>
              <tbody>
                {order.items.map((item, idx) => (
                  <tr key={`${item.productSlug}-${idx}`}>
                    <td>
                      <div className="admin-table__prod">
                        <img
                          src={item.productImg}
                          alt={item.productName}
                          className="admin-table__thumb"
                        />
                        <strong>{item.productName}</strong>
                      </div>
                    </td>
                    <td>{item.packLabel}</td>
                    <td>{formatCurrencyVND(item.unitPrice)}</td>
                    <td>{item.quantity}</td>
                    <td>
                      <strong>{formatCurrencyVND(item.lineTotal)}</strong>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="admin-card" style={{ marginBottom: 0 }}>
          <h3 className="admin-card__title" style={{ marginBottom: 16 }}>
            TỔNG KẾT & GHI CHÚ BẾP
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Tạm tính</span>
              <strong>{formatCurrencyVND(order.subtotal)}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Phí giao hàng</span>
              <strong>
                {order.shippingFee === 0 ? 'Miễn phí' : formatCurrencyVND(order.shippingFee)}
              </strong>
            </div>
            {order.discountAmount > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', color: '#991d20' }}>
                <span>Ưu đãi giảm giá</span>
                <strong>-{formatCurrencyVND(order.discountAmount)}</strong>
              </div>
            )}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                borderTop: '1px solid #e6dfd4',
                paddingTop: 12,
                fontSize: 17,
              }}
            >
              <strong>Tổng thanh toán</strong>
              <strong style={{ color: '#991d20' }}>{formatCurrencyVND(order.grandTotal)}</strong>
            </div>
          </div>

          <div className="admin-form-field" style={{ marginTop: 18 }}>
            <label htmlFor="order-admin-note">Ghi chú đơn hàng / Điều phối bếp</label>
            <textarea
              id="order-admin-note"
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Nhập ghi chú đóng gói thiệp, giờ ra lò..."
            />
            <button
              type="button"
              className="admin-btn admin-btn--secondary admin-btn--sm"
              style={{ alignSelf: 'flex-start', marginTop: 6 }}
              onClick={() => handleUpdateStatus(order.status)}
            >
              Lưu ghi chú
            </button>
          </div>
        </section>
      </div>
    </>
  );
};

export const AdminOrderDetailPage: React.FC = () => (
  <AdminShell
    nodeId="1324:4120"
    eyebrow="ADMIN 04 · CHI TIẾT ĐƠN HÀNG"
    title="XỬ LÝ & ĐIỀU PHỐI ĐƠN BÁNH"
    subtitle="Xác nhận trạng thái mẻ bánh, kiểm tra thanh toán và cập nhật tiến độ giao hàng."
    actions={
      <Link to="/admin/don-hang" className="admin-btn admin-btn--secondary">
        ← Quay lại danh sách đơn
      </Link>
    }
  >
    {({ reloadKey }) => <OrderDetailInner reloadKey={reloadKey} />}
  </AdminShell>
);

/* ==========================================================================
   ADMIN 05 — DANH SÁCH SẢN PHẨM (/admin/san-pham)
   ========================================================================== */
const ProductsInner: React.FC<{ reloadKey: number }> = ({ reloadKey }) => {
  const { refreshProducts, showToast } = useCart();
  const [items, setItems] = useState<ProductItem[]>(PRODUCTS);
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('all');

  const loadAdminProducts = useCallback(() => {
    apiRequest<{ products: ProductItem[] }>('/api/admin/products')
      .then((res) => {
        if (res.products?.length) setItems(res.products);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    loadAdminProducts();
  }, [loadAdminProducts, reloadKey]);

  const handleAdjustStock = async (prod: ProductItem, delta: number) => {
    const nextStock = Math.max(0, (prod.stock || 0) + delta);
    try {
      await apiRequest(`/api/admin/products/${prod.id}`, {
        method: 'PUT',
        body: JSON.stringify({ stock: nextStock }),
      });
      loadAdminProducts();
      await refreshProducts();
      showToast(`Đã cập nhật tồn kho "${prod.fullName}" → ${nextStock}`);
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Lỗi cập nhật tồn kho');
    }
  };

  const handleDelete = async (prod: ProductItem) => {
    try {
      await apiRequest(`/api/admin/products/${prod.id}`, { method: 'DELETE' });
      loadAdminProducts();
      await refreshProducts();
      showToast(`Đã xóa sản phẩm "${prod.fullName}".`);
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Không thể xóa sản phẩm');
    }
  };

  const filtered = items.filter((p) => {
    const matchCat = cat === 'all' || p.category === cat;
    const matchQ =
      !q.trim() ||
      p.fullName.toLowerCase().includes(q.trim().toLowerCase()) ||
      p.sku.toLowerCase().includes(q.trim().toLowerCase());
    return matchCat && matchQ;
  });

  const lowStockCount = items.filter((p) => p.stock <= 15).length;

  return (
    <>
      <div className="admin-kpi-grid admin-kpi-grid--3">
        <div className="admin-kpi-card">
          <p className="admin-kpi-card__label">Tổng danh mục sản phẩm</p>
          <p className="admin-kpi-card__value">{items.length} dòng bánh</p>
          <span className="admin-kpi-card__meta">Hiển thị đồng bộ trên Storefront</span>
        </div>
        <div className="admin-kpi-card">
          <p className="admin-kpi-card__label">Sản phẩm trang Danh mục chính</p>
          <p className="admin-kpi-card__value">
            {items.filter((i) => i.isCatalogMain).length} sản phẩm
          </p>
          <span className="admin-kpi-card__meta">Đang mở bán trực tuyến</span>
        </div>
        <div className="admin-kpi-card">
          <p className="admin-kpi-card__label">Cảnh báo tồn kho thấp (≤ 15)</p>
          <p className="admin-kpi-card__value">{lowStockCount} sản phẩm</p>
          <span className="admin-kpi-card__meta admin-kpi-card__meta--warn">
            Cần lên lịch nướng bổ sung
          </span>
        </div>
      </div>

      <section className="admin-card">
        <div className="admin-toolbar-row">
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <input
              type="search"
              className="admin-filter-input"
              placeholder="Tìm tên bánh hoặc mã SKU..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
            <select
              className="admin-filter-select"
              value={cat}
              onChange={(e) => setCat(e.target.value)}
            >
              <option value="all">Tất cả danh mục</option>
              <option value="banh-quy">Bánh Quy</option>
              <option value="banh-ngot">Bánh Ngọt</option>
              <option value="socola">Sô-cô-la</option>
              <option value="banh-dung-lanh">Bánh Dùng Lạnh</option>
              <option value="hop-qua">Hộp Quà</option>
            </select>
          </div>
          <Link to="/admin/san-pham/them" className="admin-btn admin-btn--primary">
            + Thêm sản phẩm
          </Link>
        </div>

        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Sản phẩm</th>
                <th>Mã SKU</th>
                <th>Danh mục</th>
                <th>Giá bán</th>
                <th>Tồn kho</th>
                <th>Trạng thái</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((prod) => (
                <tr key={prod.slug}>
                  <td>
                    <div className="admin-table__prod">
                      <img
                        src={prod.catalogImg}
                        alt={prod.fullName}
                        className="admin-table__thumb"
                      />
                      <div>
                        <strong>{prod.fullName}</strong>
                        <div style={{ fontSize: 12, color: '#7c6f65' }}>
                          <Link
                            to={`/chi-tiet-san-pham/${prod.slug}`}
                            style={{ color: '#991d20', textDecoration: 'none' }}
                          >
                            Xem trên web ↗
                          </Link>
                        </div>
                      </div>
                    </div>
                  </td>
                  <td>{prod.sku}</td>
                  <td>{prod.categoryLabel}</td>
                  <td>
                    <strong>{formatCurrencyVND(prod.price)}</strong>{' '}
                    <small style={{ color: '#7c6f65' }}>{prod.unitLabel}</small>
                  </td>
                  <td>
                    <div className="admin-stock-stepper">
                      <button type="button" onClick={() => handleAdjustStock(prod, -5)}>
                        -
                      </button>
                      <strong>{prod.stock}</strong>
                      <button type="button" onClick={() => handleAdjustStock(prod, 5)}>
                        +
                      </button>
                    </div>
                  </td>
                  <td>
                    <span
                      className={`admin-badge ${
                        prod.stock > 15 ? 'admin-badge--ok' : 'admin-badge--warn'
                      }`}
                    >
                      {prod.stock > 15 ? 'Đang bán' : 'Sắp hết'}
                    </span>
                  </td>
                  <td>
                    <button
                      type="button"
                      className="admin-btn admin-btn--danger admin-btn--sm"
                      onClick={() => handleDelete(prod)}
                    >
                      Xóa
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
};

export const AdminProductsPage: React.FC = () => (
  <AdminShell
    nodeId="1324:4310"
    eyebrow="ADMIN 05 · THỰC ĐƠN BẾP BÁNH"
    title="QUẢN LÝ SẢN PHẨM"
    subtitle="Cập nhật giá bán, số lượng mẻ bánh tồn kho và trạng thái hiển thị trên website."
    actions={
      <Link to="/admin/san-pham/them" className="admin-btn admin-btn--primary">
        + Thêm sản phẩm mới
      </Link>
    }
  >
    {({ reloadKey }) => <ProductsInner reloadKey={reloadKey} />}
  </AdminShell>
);

/* ==========================================================================
   ADMIN 06 — THÊM SẢN PHẨM MỚI (/admin/san-pham/them)
   ========================================================================== */
export const AdminProductCreatePage: React.FC = () => {
  const navigate = useNavigate();
  const { refreshProducts, showToast } = useCart();

  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [categorySlug, setCategorySlug] = useState('banh-quy');
  const [price, setPrice] = useState('75000');
  const [unitLabel, setUnitLabel] = useState('/ cái');
  const [stock, setStock] = useState('45');
  const [catalogImg, setCatalogImg] = useState(PRODUCTS[0].catalogImg);
  const [shortSummary, setShortSummary] = useState('');
  const [description, setDescription] = useState('');
  const [isCatalogMain, setIsCatalogMain] = useState(true);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiRequest('/api/admin/products', {
        method: 'POST',
        body: JSON.stringify({
          name,
          sku,
          categorySlug,
          price: Number(price),
          unitLabel,
          stock: Number(stock),
          catalogImg,
          shortSummary,
          description,
          isCatalogMain,
        }),
      });
      await refreshProducts();
      showToast('Đã tạo sản phẩm mới và đồng bộ lên cửa hàng!');
      navigate('/admin/san-pham');
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Không thể lưu sản phẩm mới.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminShell
      nodeId="1324:4520"
      eyebrow="ADMIN 06 · KHỞI TẠO MÓN BÁNH MỚI"
      title="THÊM SẢN PHẨM THỦ CÔNG"
      subtitle="Điền thông tin hương vị, định lượng, giá bán và hình ảnh để xuất bản ngay lên Storefront."
      actions={
        <Link to="/admin/san-pham" className="admin-btn admin-btn--secondary">
          ← Danh sách sản phẩm
        </Link>
      }
    >
      {() => (
        <form className="admin-card" onSubmit={handleSubmit}>
          <div className="admin-form-grid">
            <div className="admin-form-field">
              <label htmlFor="prod-name">Tên sản phẩm *</label>
              <input
                id="prod-name"
                required
                placeholder="VD: BÁNH QUY TRÀ XANH HẠNH NHÂN"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div className="admin-form-field">
              <label htmlFor="prod-sku">Mã SKU</label>
              <input
                id="prod-sku"
                placeholder="Tự động tạo nếu để trống (VD: CV-BQ-019)"
                value={sku}
                onChange={(e) => setSku(e.target.value)}
              />
            </div>

            <div className="admin-form-field">
              <label htmlFor="prod-cat">Danh mục bánh</label>
              <select
                id="prod-cat"
                value={categorySlug}
                onChange={(e) => setCategorySlug(e.target.value)}
              >
                <option value="banh-quy">Bánh Quy</option>
                <option value="banh-ngot">Bánh Ngọt</option>
                <option value="socola">Sô-cô-la</option>
                <option value="banh-dung-lanh">Bánh Dùng Lạnh</option>
                <option value="hop-qua">Hộp Quà Biếu</option>
              </select>
            </div>

            <div className="admin-form-field">
              <label htmlFor="prod-price">Giá bán niêm yết (VNĐ) *</label>
              <input
                id="prod-price"
                type="number"
                min={1000}
                step={1000}
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
              />
            </div>

            <div className="admin-form-field">
              <label htmlFor="prod-unit">Đơn vị tính</label>
              <input
                id="prod-unit"
                value={unitLabel}
                onChange={(e) => setUnitLabel(e.target.value)}
              />
            </div>

            <div className="admin-form-field">
              <label htmlFor="prod-stock">Số lượng tồn kho ban đầu</label>
              <input
                id="prod-stock"
                type="number"
                min={0}
                value={stock}
                onChange={(e) => setStock(e.target.value)}
              />
            </div>

            <div className="admin-form-field admin-form-field--full">
              <label htmlFor="prod-img">Ảnh đại diện sản phẩm (Kho ảnh nội bộ Cổ Việt)</label>
              <select
                id="prod-img"
                value={catalogImg}
                onChange={(e) => setCatalogImg(e.target.value)}
              >
                {PRODUCTS.slice(0, 9).map((p) => (
                  <option key={p.slug} value={p.catalogImg}>
                    Ảnh chuẩn: {p.fullName}
                  </option>
                ))}
              </select>
            </div>

            <div className="admin-form-field admin-form-field--full">
              <label htmlFor="prod-summary">Mô tả ngắn trên thẻ sản phẩm</label>
              <input
                id="prod-summary"
                placeholder="VD: Giòn xốp bơ Pháp hòa quyện bột trà xanh Uji và hạnh nhân lát..."
                value={shortSummary}
                onChange={(e) => setShortSummary(e.target.value)}
              />
            </div>

            <div className="admin-form-field admin-form-field--full">
              <label htmlFor="prod-desc">Mô tả chi tiết hương vị & bảo quản</label>
              <textarea
                id="prod-desc"
                rows={4}
                placeholder="Giới thiệu chi tiết nguyên liệu, quy trình nướng mẻ nhỏ và gợi ý thưởng thức cùng trà nóng..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div className="admin-form-field admin-form-field--full">
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={isCatalogMain}
                  onChange={(e) => setIsCatalogMain(e.target.checked)}
                />
                <span>Hiển thị trực tiếp trên lưới trang Sản Phẩm (/san-pham)</span>
              </label>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 12, marginTop: 22 }}>
            <button type="submit" className="admin-btn admin-btn--primary" disabled={saving}>
              {saving ? 'Đang lưu sản phẩm...' : 'Lưu & Xuất bản sản phẩm'}
            </button>
            <Link to="/admin/san-pham" className="admin-btn admin-btn--secondary">
              Hủy bỏ
            </Link>
          </div>
        </form>
      )}
    </AdminShell>
  );
};

/* ==========================================================================
   ADMIN 07 — QUẢN LÝ DANH MỤC (/admin/danh-muc)
   ========================================================================== */
interface CategoryRow {
  id: number;
  slug: string;
  name: string;
  description: string;
  display_order: number;
  status: string;
  product_count: number;
}

const CategoriesInner: React.FC<{ reloadKey: number }> = ({ reloadKey }) => {
  const { showToast } = useCart();
  const [cats, setCats] = useState<CategoryRow[]>([
    { id: 1, slug: 'banh-quy', name: 'Bánh Quy', description: 'Bánh quy bơ Pháp & hạt dinh dưỡng', display_order: 1, status: 'active', product_count: 8 },
    { id: 2, slug: 'banh-ngot', name: 'Bánh Ngọt', description: 'Bánh nướng thủ công ra lò mỗi sáng', display_order: 2, status: 'active', product_count: 4 },
    { id: 3, slug: 'socola', name: 'Sô-cô-la', description: 'Dòng bánh cacao & sô-cô-la Valrhona', display_order: 3, status: 'active', product_count: 3 },
    { id: 4, slug: 'banh-dung-lanh', name: 'Bánh Dùng Lạnh', description: 'Tiramisu, Mousse & bánh kem mát', display_order: 4, status: 'active', product_count: 2 },
    { id: 5, slug: 'hop-qua', name: 'Hộp Quà Biếu', description: 'Hộp thiếc & hộp quà đoàn viên sang trọng', display_order: 5, status: 'active', product_count: 2 },
  ]);
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');

  const loadCategories = useCallback(() => {
    apiRequest<{ categories: CategoryRow[] }>('/api/categories')
      .then((res) => {
        if (res.categories?.length) setCats(res.categories);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories, reloadKey]);

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    try {
      await apiRequest('/api/admin/categories', {
        method: 'POST',
        body: JSON.stringify({ name: newName, description: newDesc }),
      });
      setNewName('');
      setNewDesc('');
      loadCategories();
      showToast(`Đã tạo danh mục "${newName}"!`);
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Không thể thêm danh mục.');
    }
  };

  return (
    <div className="admin-grid-2">
      <section className="admin-card" style={{ marginBottom: 0 }}>
        <h2 className="admin-card__title" style={{ marginBottom: 16 }}>
          DANH SÁCH DANH MỤC HIỆN HÀNH
        </h2>
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Thứ tự</th>
                <th>Tên danh mục</th>
                <th>Đường dẫn (Slug)</th>
                <th>Số SP</th>
                <th>Trạng thái</th>
              </tr>
            </thead>
            <tbody>
              {cats.map((c) => (
                <tr key={c.slug}>
                  <td>#{c.display_order}</td>
                  <td>
                    <strong>{c.name}</strong>
                    <div style={{ fontSize: 12, color: '#7c6f65' }}>{c.description}</div>
                  </td>
                  <td>
                    <code>{c.slug}</code>
                  </td>
                  <td>{c.product_count} món</td>
                  <td>
                    <span className="admin-badge admin-badge--ok">Hiển thị</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="admin-card" style={{ marginBottom: 0 }}>
        <h2 className="admin-card__title" style={{ marginBottom: 16 }}>
          + THÊM DANH MỤC MỚI
        </h2>
        <form onSubmit={handleAddCategory} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="admin-form-field">
            <label htmlFor="cat-name">Tên danh mục *</label>
            <input
              id="cat-name"
              required
              placeholder="VD: Bánh Theo Mùa Lễ Hội"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
            />
          </div>
          <div className="admin-form-field">
            <label htmlFor="cat-desc">Mô tả ngắn</label>
            <textarea
              id="cat-desc"
              rows={3}
              placeholder="Mô tả nhóm sản phẩm để bộ phận biên tập sắp xếp..."
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
            />
          </div>
          <button type="submit" className="admin-btn admin-btn--primary">
            Tạo danh mục
          </button>
        </form>
      </section>
    </div>
  );
};

export const AdminCategoriesPage: React.FC = () => (
  <AdminShell
    nodeId="1324:4710"
    eyebrow="ADMIN 07 · CẤU TRÚC THỰC ĐƠN"
    title="QUẢN LÝ DANH MỤC SẢN PHẨM"
    subtitle="Phân nhóm các dòng bánh thủ công và hộp quà biếu trên bộ lọc cửa hàng."
  >
    {({ reloadKey }) => <CategoriesInner reloadKey={reloadKey} />}
  </AdminShell>
);

/* ==========================================================================
   ADMIN 08 — KHO & NGUYÊN LIỆU BẾP (/admin/kho)
   ========================================================================== */
interface MaterialRow {
  id: number;
  sku: string;
  name: string;
  supplier: string;
  stock_qty: number;
  unit: string;
  threshold_qty: number;
  status: string;
}

const InventoryInner: React.FC<{ reloadKey: number }> = ({ reloadKey }) => {
  const { showToast } = useCart();
  const [materials, setMaterials] = useState<MaterialRow[]>([
    { id: 1, sku: 'NL-BO-01', name: 'Bơ lạt Normandy AOP', supplier: 'Lescure Pháp', stock_qty: 18.5, unit: 'kg', threshold_qty: 10, status: 'ok' },
    { id: 2, sku: 'NL-HN-02', name: 'Bột & Hạnh nhân lát California', supplier: 'Blue Diamond', stock_qty: 8.0, unit: 'kg', threshold_qty: 10, status: 'low' },
    { id: 3, sku: 'NL-SC-03', name: 'Sô-cô-la đen Valrhona Guanaja 70%', supplier: 'Valrhona Pháp', stock_qty: 14.0, unit: 'kg', threshold_qty: 8, status: 'ok' },
    { id: 4, sku: 'NL-PM-04', name: 'Phô mai Mascarpone tươi Ý', supplier: 'Galbani Italia', stock_qty: 4.5, unit: 'kg', threshold_qty: 6, status: 'low' },
  ]);

  useEffect(() => {
    apiRequest<{ materials: MaterialRow[] }>('/api/admin/inventory')
      .then((res) => {
        if (res.materials?.length) setMaterials(res.materials);
      })
      .catch(() => {});
  }, [reloadKey]);

  const handleRestock = async (mat: MaterialRow) => {
    try {
      const res = await apiRequest<{ materials: MaterialRow[] }>(
        `/api/admin/inventory/${mat.id}/restock`,
        {
          method: 'POST',
          body: JSON.stringify({ amount: 10 }),
        }
      );
      setMaterials(res.materials);
      showToast(`Đã nhập thêm +10 ${mat.unit} cho "${mat.name}"!`);
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Không thể nhập kho.');
    }
  };

  return (
    <section className="admin-card">
      <div className="admin-card__head">
        <h2 className="admin-card__title">TỒN KHO NGUYÊN LIỆU & BAO BÌ BẾP TRUNG TÂM</h2>
      </div>
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Mã NL</th>
              <th>Tên nguyên liệu</th>
              <th>Nhà cung cấp</th>
              <th>Tồn hiện tại</th>
              <th>Ngưỡng tối thiểu</th>
              <th>Tình trạng</th>
              <th>Nhập nhanh</th>
            </tr>
          </thead>
          <tbody>
            {materials.map((m) => {
              const isLow = m.stock_qty <= m.threshold_qty;
              return (
                <tr key={m.id}>
                  <td>
                    <code>{m.sku}</code>
                  </td>
                  <td>
                    <strong>{m.name}</strong>
                  </td>
                  <td>{m.supplier}</td>
                  <td>
                    <strong>
                      {m.stock_qty} {m.unit}
                    </strong>
                  </td>
                  <td>
                    {m.threshold_qty} {m.unit}
                  </td>
                  <td>
                    <span className={`admin-badge ${isLow ? 'admin-badge--warn' : 'admin-badge--ok'}`}>
                      {isLow ? 'Sắp hết · Cần nhập' : 'Đủ dùng'}
                    </span>
                  </td>
                  <td>
                    <button
                      type="button"
                      className="admin-btn admin-btn--secondary admin-btn--sm"
                      onClick={() => handleRestock(m)}
                    >
                      + Nhập kho (+10 {m.unit})
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
};

export const AdminInventoryPage: React.FC = () => (
  <AdminShell
    nodeId="1324:4890"
    eyebrow="ADMIN 08 · NGUYÊN LIỆU TUYỂN CHỌN"
    title="KHO & NGUYÊN LIỆU BẾP"
    subtitle="Giám sát định mức bơ Pháp, hạt dinh dưỡng, sô-cô-la và hộp thiếc đóng gói mỗi ca nướng."
  >
    {({ reloadKey }) => <InventoryInner reloadKey={reloadKey} />}
  </AdminShell>
);

/* ==========================================================================
   ADMIN 09 — KHÁCH HÀNG THÀNH VIÊN (/admin/khach-hang)
   ========================================================================== */
interface CustomerAdminRow extends AuthUser {
  orderCount: number;
  totalSpent: number;
}

const CustomersInner: React.FC<{ reloadKey: number }> = ({ reloadKey }) => {
  const [customers, setCustomers] = useState<CustomerAdminRow[]>([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    apiRequest<{ customers: CustomerAdminRow[] }>('/api/admin/customers')
      .then((res) => setCustomers(res.customers || []))
      .catch(() => {});
  }, [reloadKey]);

  const filtered = customers.filter(
    (c) =>
      !search.trim() ||
      c.fullName.toLowerCase().includes(search.toLowerCase()) ||
      c.email.toLowerCase().includes(search.toLowerCase()) ||
      c.phone.includes(search)
  );

  return (
    <section className="admin-card">
      <div className="admin-toolbar-row">
        <h2 className="admin-card__title">HỒ SƠ KHÁCH HÀNG ({filtered.length})</h2>
        <input
          type="search"
          className="admin-filter-input"
          placeholder="Tìm tên khách, SĐT, email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Họ và tên</th>
              <th>Liên hệ</th>
              <th>Hạng thành viên</th>
              <th>Số đơn hàng</th>
              <th>Tổng chi tiêu</th>
              <th>Trạng thái</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((c) => (
              <tr key={c.id}>
                <td>
                  <strong>{c.fullName}</strong>
                </td>
                <td>
                  <div>{c.email}</div>
                  <small style={{ color: '#7c6f65' }}>{c.phone || 'Chưa cập nhật SĐT'}</small>
                </td>
                <td>
                  <span
                    className={`admin-badge ${
                      c.tier === 'VIP' ? 'admin-badge--pending' : 'admin-badge--info'
                    }`}
                  >
                    {c.tier || 'Thành viên'}
                  </span>
                </td>
                <td>{c.orderCount} đơn</td>
                <td>
                  <strong>{formatCurrencyVND(c.totalSpent)}</strong>
                </td>
                <td>
                  <span className="admin-badge admin-badge--ok">Hoạt động</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};

export const AdminCustomersPage: React.FC = () => (
  <AdminShell
    nodeId="1324:5080"
    eyebrow="ADMIN 09 · CHĂM SÓC KHÁCH HÀNG"
    title="DANH SÁCH KHÁCH HÀNG"
    subtitle="Quản lý tài khoản khách hàng đăng ký, lịch sử mua bánh và phân hạng ưu đãi thân thiết."
  >
    {({ reloadKey }) => <CustomersInner reloadKey={reloadKey} />}
  </AdminShell>
);

/* ==========================================================================
   ADMIN 10 — ƯU ĐÃI & VOUCHER (/admin/uu-dai)
   ========================================================================== */
interface VoucherRow {
  id: number;
  code: string;
  title: string;
  discount_type: string;
  discount_value: number;
  min_order_amount: number;
  used_count: number;
  usage_limit: number;
  valid_until: string;
  channel: string;
  status: string;
}

const VouchersInner: React.FC<{ reloadKey: number }> = ({ reloadKey }) => {
  const { showToast } = useCart();
  const [vouchers, setVouchers] = useState<VoucherRow[]>([]);
  const [code, setCode] = useState('');
  const [title, setTitle] = useState('');
  const [discountType, setDiscountType] = useState('fixed');
  const [discountValue, setDiscountValue] = useState('30000');
  const [minOrderAmount, setMinOrderAmount] = useState('150000');
  const [channel, setChannel] = useState('all');

  useEffect(() => {
    apiRequest<{ vouchers: VoucherRow[] }>('/api/admin/vouchers')
      .then((res) => setVouchers(res.vouchers || []))
      .catch(() => {});
  }, [reloadKey]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await apiRequest<{ vouchers: VoucherRow[] }>('/api/admin/vouchers', {
        method: 'POST',
        body: JSON.stringify({
          code,
          title,
          discountType,
          discountValue: Number(discountValue),
          minOrderAmount: Number(minOrderAmount),
          channel,
        }),
      });
      setVouchers(res.vouchers);
      setCode('');
      setTitle('');
      showToast(`Đã phát hành mã ưu đãi ${code.toUpperCase()}!`);
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Không thể tạo voucher.');
    }
  };

  return (
    <div className="admin-grid-2">
      <section className="admin-card" style={{ marginBottom: 0 }}>
        <h2 className="admin-card__title" style={{ marginBottom: 16 }}>
          CHƯƠNG TRÌNH VOUCHER ĐANG CHẠY
        </h2>
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Mã code</th>
                <th>Nội dung ưu đãi</th>
                <th>Kênh áp dụng</th>
                <th>Lượt dùng</th>
                <th>Hạn dùng</th>
              </tr>
            </thead>
            <tbody>
              {vouchers.map((v) => {
                const pct = Math.min(100, Math.round((v.used_count / Math.max(1, v.usage_limit)) * 100));
                return (
                  <tr key={v.code}>
                    <td>
                      <strong style={{ color: '#991d20' }}>{v.code}</strong>
                    </td>
                    <td>
                      <strong>{v.title}</strong>
                      <div style={{ fontSize: 12, color: '#7c6f65' }}>
                        Đơn tối thiểu {formatCurrencyVND(v.min_order_amount)}
                      </div>
                    </td>
                    <td>{v.channel === 'pickup' ? 'Nhận tại quầy' : 'Toàn hệ thống'}</td>
                    <td>
                      <span>
                        {v.used_count}/{v.usage_limit}
                      </span>
                      <div className="admin-progress">
                        <div className="admin-progress__bar" style={{ width: `${pct}%` }} />
                      </div>
                    </td>
                    <td>{v.valid_until}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="admin-card" style={{ marginBottom: 0 }}>
        <h2 className="admin-card__title" style={{ marginBottom: 16 }}>
          + PHÁT HÀNH MÃ ƯU ĐÃI MỚI
        </h2>
        <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="admin-form-field">
            <label htmlFor="vc-code">Mã ưu đãi (Code) *</label>
            <input
              id="vc-code"
              required
              placeholder="VD: TRANGTHU40"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
            />
          </div>
          <div className="admin-form-field">
            <label htmlFor="vc-title">Tên chương trình *</label>
            <input
              id="vc-title"
              required
              placeholder="VD: Giảm 40.000đ cho hộp quà đoàn viên"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>
          <div className="admin-form-grid">
            <div className="admin-form-field">
              <label htmlFor="vc-type">Loại giảm</label>
              <select
                id="vc-type"
                value={discountType}
                onChange={(e) => setDiscountType(e.target.value)}
              >
                <option value="fixed">Số tiền cố định (đ)</option>
                <option value="percent">Theo phần trăm (%)</option>
              </select>
            </div>
            <div className="admin-form-field">
              <label htmlFor="vc-val">Mức giảm</label>
              <input
                id="vc-val"
                type="number"
                min={1}
                value={discountValue}
                onChange={(e) => setDiscountValue(e.target.value)}
              />
            </div>
          </div>
          <div className="admin-form-grid">
            <div className="admin-form-field">
              <label htmlFor="vc-min">Đơn tối thiểu (đ)</label>
              <input
                id="vc-min"
                type="number"
                min={0}
                value={minOrderAmount}
                onChange={(e) => setMinOrderAmount(e.target.value)}
              />
            </div>
            <div className="admin-form-field">
              <label htmlFor="vc-channel">Kênh áp dụng</label>
              <select
                id="vc-channel"
                value={channel}
                onChange={(e) => setChannel(e.target.value)}
              >
                <option value="all">Mọi đơn hàng</option>
                <option value="pickup">Chỉ Nhận tại quầy</option>
              </select>
            </div>
          </div>
          <button type="submit" className="admin-btn admin-btn--primary" style={{ marginTop: 6 }}>
            Kích hoạt mã ưu đãi
          </button>
        </form>
      </section>
    </div>
  );
};

export const AdminVouchersPage: React.FC = () => (
  <AdminShell
    nodeId="1324:5260"
    eyebrow="ADMIN 10 · KHUYẾN MÃI & VÍ VOUCHER"
    title="QUẢN LÝ ƯU ĐÃI & MÃ GIẢM GIÁ"
    subtitle="Tạo mã khuyến mãi mới áp dụng ngay tại giỏ hàng Thanh toán, Nhận tại quầy và Ví voucher khách hàng."
  >
    {({ reloadKey }) => <VouchersInner reloadKey={reloadKey} />}
  </AdminShell>
);

/* ==========================================================================
   ADMIN 11 — NỘI DUNG WEBSITE & LỜI NHẮN KHÁCH HÀNG (/admin/noi-dung)
   ========================================================================== */
interface ContentData {
  pages: Array<{ id: number; slug: string; title: string; section_count: number; updated_by: string; status: string }>;
  banners: Array<{ id: number; title: string; placement: string; cta_link: string; status: string }>;
  messages: Array<{ id: number; full_name: string; phone: string; email: string; topic: string; message: string; status: string; created_at: string }>;
  subscribers: Array<{ id: number; email: string; created_at: string }>;
}

const ContentInner: React.FC<{ reloadKey: number }> = ({ reloadKey }) => {
  const { showToast } = useCart();
  const [content, setContent] = useState<ContentData>({
    pages: [],
    banners: [],
    messages: [],
    subscribers: [],
  });

  const loadContent = useCallback(() => {
    apiRequest<ContentData>('/api/admin/content')
      .then(setContent)
      .catch(() => {});
  }, []);

  useEffect(() => {
    loadContent();
  }, [loadContent, reloadKey]);

  const handleResolveMessage = async (msgId: number) => {
    try {
      await apiRequest(`/api/admin/messages/${msgId}`, { method: 'PATCH' });
      loadContent();
      showToast('Đã đánh dấu phản hồi lời nhắn khách hàng.');
    } catch {
      showToast('Không thể cập nhật trạng thái lời nhắn.');
    }
  };

  return (
    <>
      <div className="admin-grid-equal">
        <section className="admin-card" style={{ marginBottom: 0 }}>
          <h2 className="admin-card__title" style={{ marginBottom: 14 }}>
            TRANG NỘI DUNG STOREFRONT
          </h2>
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Trang</th>
                  <th>Số phân đoạn</th>
                  <th>Biên tập</th>
                  <th>Trạng thái</th>
                </tr>
              </thead>
              <tbody>
                {content.pages.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <strong>{p.title}</strong>
                      <div style={{ fontSize: 12, color: '#7c6f65' }}>{p.slug}</div>
                    </td>
                    <td>{p.section_count} khối</td>
                    <td>{p.updated_by}</td>
                    <td>
                      <span className="admin-badge admin-badge--ok">Đã xuất bản</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="admin-card" style={{ marginBottom: 0 }}>
          <h2 className="admin-card__title" style={{ marginBottom: 14 }}>
            CHIẾN DỊCH BANNER & BẢN TIN ({content.subscribers.length} EMAIL)
          </h2>
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Chiến dịch</th>
                  <th>Vị trí</th>
                  <th>Trạng thái</th>
                </tr>
              </thead>
              <tbody>
                {content.banners.map((b) => (
                  <tr key={b.id}>
                    <td>
                      <strong>{b.title}</strong>
                    </td>
                    <td>{b.placement}</td>
                    <td>
                      <span className="admin-badge admin-badge--ok">Đang hiển thị</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <section className="admin-card">
        <h2 className="admin-card__title" style={{ marginBottom: 16 }}>
          HỘP THƯ LIÊN HỆ TỪ KHÁCH HÀNG (/lien-he)
        </h2>
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Khách hàng</th>
                <th>Chủ đề</th>
                <th>Nội dung lời nhắn</th>
                <th>Trạng thái</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {content.messages.map((m) => (
                <tr key={m.id}>
                  <td>
                    <strong>{m.full_name}</strong>
                    <div style={{ fontSize: 12, color: '#7c6f65' }}>{m.phone}</div>
                  </td>
                  <td>{m.topic}</td>
                  <td style={{ maxWidth: 360 }}>{m.message}</td>
                  <td>
                    <span
                      className={`admin-badge ${
                        m.status === 'resolved' ? 'admin-badge--ok' : 'admin-badge--pending'
                      }`}
                    >
                      {m.status === 'resolved' ? 'Đã phản hồi' : 'Mới nhận'}
                    </span>
                  </td>
                  <td>
                    {m.status !== 'resolved' && (
                      <button
                        type="button"
                        className="admin-btn admin-btn--secondary admin-btn--sm"
                        onClick={() => handleResolveMessage(m.id)}
                      >
                        Đánh dấu đã xử lý
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
};

export const AdminContentPage: React.FC = () => (
  <AdminShell
    nodeId="1324:5440"
    eyebrow="ADMIN 11 · BIÊN TẬP THƯƠNG HIỆU"
    title="NỘI DUNG WEBSITE & HỘP THƯ"
    subtitle="Quản lý các trang câu chuyện thương hiệu, chiến dịch banner và phản hồi lời nhắn khách gửi từ trang Liên hệ."
  >
    {({ reloadKey }) => <ContentInner reloadKey={reloadKey} />}
  </AdminShell>
);

/* ==========================================================================
   ADMIN 12 — HỆ THỐNG CỬA HÀNG (/admin/cua-hang)
   ========================================================================== */
interface AdminStoreItem {
  id: number;
  code: string;
  name: string;
  address: string;
  hoursOpen: string;
  hoursClose: string;
  serviceNote: string;
  allowPickup: boolean;
  showOnWeb: boolean;
  todayRevenue: number;
  todayOrders: number;
  pendingOrders: number;
}

const StoresInner: React.FC<{ reloadKey: number }> = ({ reloadKey }) => {
  const { showToast } = useCart();
  const [stores, setStores] = useState<AdminStoreItem[]>([]);
  const [selectedCode, setSelectedCode] = useState('trang-tien');
  const [hoursOpen, setHoursOpen] = useState('08:00');
  const [hoursClose, setHoursClose] = useState('21:30');
  const [allowPickup, setAllowPickup] = useState(true);
  const [address, setAddress] = useState('');

  const loadStores = useCallback(() => {
    apiRequest<{ stores: AdminStoreItem[] }>('/api/admin/stores')
      .then((res) => {
        setStores(res.stores || []);
        const current = res.stores?.find((s) => s.code === selectedCode) || res.stores?.[0];
        if (current) {
          setHoursOpen(current.hoursOpen);
          setHoursClose(current.hoursClose);
          setAllowPickup(current.allowPickup);
          setAddress(current.address);
        }
      })
      .catch(() => {});
  }, [selectedCode]);

  useEffect(() => {
    loadStores();
  }, [loadStores, reloadKey]);

  const handleSaveStore = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest(`/api/admin/stores/${selectedCode}`, {
        method: 'PUT',
        body: JSON.stringify({ hoursOpen, hoursClose, allowPickup, address }),
      });
      loadStores();
      showToast('Đã lưu cấu hình hoạt động cửa hàng!');
    } catch {
      showToast('Không thể cập nhật thông tin cửa hàng.');
    }
  };

  return (
    <>
      <div className="admin-grid-equal">
        {stores.map((s) => (
          <div key={s.code} className="admin-card" style={{ marginBottom: 0 }}>
            <div className="admin-card__head">
              <h2 className="admin-card__title">{s.name}</h2>
              <span className="admin-badge admin-badge--ok">Đang mở cửa</span>
            </div>
            <p style={{ color: '#5c5048', fontSize: 14, margin: '0 0 14px' }}>{s.address}</p>
            <div className="admin-kpi-grid admin-kpi-grid--3" style={{ marginBottom: 0 }}>
              <div className="admin-kpi-card" style={{ padding: 14 }}>
                <p className="admin-kpi-card__label">Doanh thu ca</p>
                <p className="admin-kpi-card__value" style={{ fontSize: 21 }}>
                  {formatCurrencyVND(s.todayRevenue)}
                </p>
              </div>
              <div className="admin-kpi-card" style={{ padding: 14 }}>
                <p className="admin-kpi-card__label">Tổng đơn</p>
                <p className="admin-kpi-card__value" style={{ fontSize: 21 }}>
                  {s.todayOrders} đơn
                </p>
              </div>
              <div className="admin-kpi-card" style={{ padding: 14 }}>
                <p className="admin-kpi-card__label">Chờ xác nhận</p>
                <p className="admin-kpi-card__value" style={{ fontSize: 21 }}>
                  {s.pendingOrders} đơn
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <section className="admin-card">
        <h2 className="admin-card__title" style={{ marginBottom: 16 }}>
          GIỜ HOẠT ĐỘNG & NHẬN BÁNH TẠI QUẦY
        </h2>
        <form onSubmit={handleSaveStore} className="admin-form-grid">
          <div className="admin-form-field">
            <label htmlFor="store-select">Chọn cơ sở cấu hình</label>
            <select
              id="store-select"
              value={selectedCode}
              onChange={(e) => setSelectedCode(e.target.value)}
            >
              <option value="trang-tien">Cổ Việt — Tràng Tiền (Hà Nội)</option>
              <option value="pasteur">Cổ Việt — Pasteur (TP.HCM)</option>
            </select>
          </div>
          <div className="admin-form-field">
            <label htmlFor="store-addr">Địa chỉ niêm yết</label>
            <input
              id="store-addr"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
          </div>
          <div className="admin-form-field">
            <label htmlFor="store-open">Giờ mở cửa đón khách</label>
            <input
              id="store-open"
              value={hoursOpen}
              onChange={(e) => setHoursOpen(e.target.value)}
            />
          </div>
          <div className="admin-form-field">
            <label htmlFor="store-close">Giờ đóng cửa</label>
            <input
              id="store-close"
              value={hoursClose}
              onChange={(e) => setHoursClose(e.target.value)}
            />
          </div>
          <div className="admin-form-field admin-form-field--full">
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={allowPickup}
                onChange={(e) => setAllowPickup(e.target.checked)}
              />
              <span>Cho phép khách đặt lịch Nhận bánh tại cửa hàng (/nhan-tai-cua-hang)</span>
            </label>
          </div>
          <div>
            <button type="submit" className="admin-btn admin-btn--primary">
              Lưu cấu hình cơ sở
            </button>
          </div>
        </form>
      </section>
    </>
  );
};

export const AdminStoresPage: React.FC = () => (
  <AdminShell
    nodeId="1324:5620"
    eyebrow="ADMIN 12 · ĐIỂM BÁN TRỰC TIẾP"
    title="QUẢN LÝ CỬA HÀNG CỔ VIỆT"
    subtitle="Theo dõi hiệu suất bán hàng tại Tràng Tiền (Hà Nội) và Pasteur (TP.HCM), điều chỉnh khung giờ nhận bánh tại quầy."
  >
    {({ reloadKey }) => <StoresInner reloadKey={reloadKey} />}
  </AdminShell>
);

/* ==========================================================================
   ADMIN 13 — NHÂN SỰ & PHÂN QUYỀN (/admin/nhan-su)
   ========================================================================== */
const StaffInner: React.FC<{ reloadKey: number }> = ({ reloadKey }) => {
  const { showToast } = useCart();
  const [staff, setStaff] = useState<AuthUser[]>([]);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('staff');
  const [storeScope, setStoreScope] = useState('trang-tien');

  const loadStaff = useCallback(() => {
    apiRequest<{ staff: AuthUser[] }>('/api/admin/staff')
      .then((res) => setStaff(res.staff || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    loadStaff();
  }, [loadStaff, reloadKey]);

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/api/admin/staff', {
        method: 'POST',
        body: JSON.stringify({ fullName, email, role, storeScope }),
      });
      setFullName('');
      setEmail('');
      loadStaff();
      showToast(`Đã thêm nhân sự ${fullName} (mật khẩu mặc định CoViet@2026)!`);
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Không thể mời nhân sự.');
    }
  };

  return (
    <>
      <div className="admin-grid-2">
        <section className="admin-card" style={{ marginBottom: 0 }}>
          <h2 className="admin-card__title" style={{ marginBottom: 16 }}>
            ĐỘI NGŨ VẬN HÀNH NỘI BỘ
          </h2>
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Nhân sự</th>
                  <th>Vai trò</th>
                  <th>Cơ sở phụ trách</th>
                  <th>Trạng thái</th>
                </tr>
              </thead>
              <tbody>
                {staff.map((s) => (
                  <tr key={s.email}>
                    <td>
                      <strong>{s.fullName}</strong>
                      <div style={{ fontSize: 12, color: '#7c6f65' }}>{s.email}</div>
                    </td>
                    <td>{s.roleLabel}</td>
                    <td>
                      {s.storeScope === 'all'
                        ? 'Toàn hệ thống'
                        : s.storeScope === 'pasteur'
                          ? 'Cổ Việt — Pasteur'
                          : 'Cổ Việt — Tràng Tiền'}
                    </td>
                    <td>
                      <span className="admin-badge admin-badge--ok">Đang làm việc</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="admin-card" style={{ marginBottom: 0 }}>
          <h2 className="admin-card__title" style={{ marginBottom: 16 }}>
            + MỜI NHÂN SỰ MỚI
          </h2>
          <form onSubmit={handleInvite} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="admin-form-field">
              <label htmlFor="st-name">Họ và tên *</label>
              <input
                id="st-name"
                required
                placeholder="VD: Trần Khánh Linh"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
            </div>
            <div className="admin-form-field">
              <label htmlFor="st-email">Email công việc *</label>
              <input
                id="st-email"
                type="email"
                required
                placeholder="khanhlinh@coviet.vn"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="admin-form-field">
              <label htmlFor="st-role">Vai trò phân quyền</label>
              <select id="st-role" value={role} onChange={(e) => setRole(e.target.value)}>
                <option value="manager">Quản lý cửa hàng</option>
                <option value="editor">Biên tập nội dung</option>
                <option value="staff">Nhân viên điều phối đơn</option>
                <option value="admin">Quản trị viên hệ thống</option>
              </select>
            </div>
            <div className="admin-form-field">
              <label htmlFor="st-scope">Cơ sở làm việc</label>
              <select
                id="st-scope"
                value={storeScope}
                onChange={(e) => setStoreScope(e.target.value)}
              >
                <option value="trang-tien">Cổ Việt — Tràng Tiền</option>
                <option value="pasteur">Cổ Việt — Pasteur</option>
                <option value="all">Toàn hệ thống</option>
              </select>
            </div>
            <button type="submit" className="admin-btn admin-btn--primary" style={{ marginTop: 6 }}>
              Cấp tài khoản nội bộ
            </button>
          </form>
        </section>
      </div>

      <section className="admin-card">
        <h2 className="admin-card__title" style={{ marginBottom: 14 }}>
          PHẠM VI QUYỀN TRUY CẬP THEO VAI TRÒ
        </h2>
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Nhóm quyền</th>
                <th>Đơn hàng & Kho</th>
                <th>Sản phẩm & Voucher</th>
                <th>Nội dung CMS</th>
                <th>Báo cáo & Cài đặt</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Quản trị viên</strong></td>
                <td>Toàn quyền</td>
                <td>Toàn quyền</td>
                <td>Toàn quyền</td>
                <td>Toàn quyền</td>
              </tr>
              <tr>
                <td><strong>Quản lý cửa hàng</strong></td>
                <td>Theo cơ sở</td>
                <td>Cập nhật tồn kho</td>
                <td>Xem</td>
                <td>Xem báo cáo ca</td>
              </tr>
              <tr>
                <td><strong>Biên tập nội dung</strong></td>
                <td>Xem</td>
                <td>Chỉnh sửa mô tả & ảnh</td>
                <td>Toàn quyền</td>
                <td>Không truy cập</td>
              </tr>
              <tr>
                <td><strong>Nhân viên</strong></td>
                <td>Xác nhận & đóng gói</td>
                <td>Xem</td>
                <td>Phản hồi khách</td>
                <td>Không truy cập</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
};

export const AdminStaffPage: React.FC = () => (
  <AdminShell
    nodeId="1324:5810"
    eyebrow="ADMIN 13 · ĐỘI NGŨ CỔ VIỆT"
    title="NHÂN SỰ & PHÂN QUYỀN"
    subtitle="Quản lý tài khoản nhân sự vận hành bếp, cửa hàng trưởng và phân quyền bảo mật nội bộ."
  >
    {({ reloadKey }) => <StaffInner reloadKey={reloadKey} />}
  </AdminShell>
);

/* ==========================================================================
   ADMIN 14 — BÁO CÁO DOANH THU & HIỆU SUẤT (/admin/bao-cao)
   ========================================================================== */
interface ReportsData {
  monthlyRevenue: number;
  monthlyOrders: number;
  newCustomers: number;
  weeklySeries: Array<{ label: string; million: number }>;
  channels: Array<{ name: string; share: number; revenue: number }>;
  topProducts: Array<{ name: string; soldCount: number; price: number; revenue: number }>;
}

const ReportsInner: React.FC<{ reloadKey: number }> = ({ reloadKey }) => {
  const { showToast } = useCart();
  const [rep, setRep] = useState<ReportsData>({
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
      { name: 'Website Cổ Việt', share: 66, revenue: 318400000 },
      { name: 'Tại cửa hàng', share: 34, revenue: 164200000 },
    ],
    topProducts: [],
  });

  useEffect(() => {
    apiRequest<ReportsData>('/api/admin/reports')
      .then(setRep)
      .catch(() => {});
  }, [reloadKey]);

  const maxWeek = Math.max(...rep.weeklySeries.map((w) => w.million), 1);

  const handleExportCsv = () => {
    const header = 'San pham,So luong ban,Don gia,Doanh thu\n';
    const body = rep.topProducts
      .map((p) => `"${p.name}",${p.soldCount},${p.price},${p.revenue}`)
      .join('\n');
    const blob = new Blob([header + body], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'bao-cao-doanh-thu-co-viet.csv';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Đã xuất tệp báo cáo doanh thu CSV thành công!');
  };

  return (
    <>
      <div className="admin-kpi-grid admin-kpi-grid--3">
        <div className="admin-kpi-card">
          <p className="admin-kpi-card__label">Doanh thu tháng này</p>
          <p className="admin-kpi-card__value">{formatCurrencyVND(rep.monthlyRevenue)}</p>
          <span className="admin-kpi-card__meta">+18.6% so với tháng trước</span>
        </div>
        <div className="admin-kpi-card">
          <p className="admin-kpi-card__label">Tổng đơn hoàn tất</p>
          <p className="admin-kpi-card__value">{rep.monthlyOrders.toLocaleString('vi-VN')} đơn</p>
          <span className="admin-kpi-card__meta">Giá trị trung bình 150.150đ/đơn</span>
        </div>
        <div className="admin-kpi-card">
          <p className="admin-kpi-card__label">Khách hàng mới trong tháng</p>
          <p className="admin-kpi-card__value">{rep.newCustomers} khách</p>
          <span className="admin-kpi-card__meta">Tỷ lệ quay lại 42%</span>
        </div>
      </div>

      <div className="admin-grid-2">
        <section className="admin-card" style={{ marginBottom: 0 }}>
          <div className="admin-card__head">
            <h2 className="admin-card__title">TĂNG TRƯỞNG THEO TUẦN (TRIỆU ĐỒNG)</h2>
            <button
              type="button"
              className="admin-btn admin-btn--secondary admin-btn--sm"
              onClick={handleExportCsv}
            >
              Xuất báo cáo CSV
            </button>
          </div>
          <div className="admin-bars admin-bars--4">
            {rep.weeklySeries.map((w) => (
              <div key={w.label} className="admin-bar-col">
                <span className="admin-bar-col__val">{w.million}tr</span>
                <div
                  className="admin-bar-col__fill"
                  style={{ height: `${Math.max(24, Math.round((w.million / maxWeek) * 130))}px` }}
                />
                <span className="admin-bar-col__label">{w.label}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="admin-card" style={{ marginBottom: 0 }}>
          <h2 className="admin-card__title" style={{ marginBottom: 16 }}>
            TỶ TRỌNG KÊNH BÁN HÀNG
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            {rep.channels.map((ch) => (
              <div key={ch.name}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                  <strong>{ch.name}</strong>
                  <span>
                    <strong>{ch.share}%</strong> · {formatCurrencyVND(ch.revenue)}
                  </span>
                </div>
                <div className="admin-progress" style={{ width: '100%', height: 10 }}>
                  <div className="admin-progress__bar" style={{ width: `${ch.share}%` }} />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="admin-card">
        <h2 className="admin-card__title" style={{ marginBottom: 16 }}>
          TOP 5 SẢN PHẨM ĐÓNG GÓP DOANH THU CAO NHẤT
        </h2>
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Hạng</th>
                <th>Tên dòng bánh</th>
                <th>Số lượng đã bán</th>
                <th>Đơn giá</th>
                <th>Doanh thu mang lại</th>
              </tr>
            </thead>
            <tbody>
              {rep.topProducts.map((p, idx) => (
                <tr key={p.name}>
                  <td>
                    <strong>#{idx + 1}</strong>
                  </td>
                  <td>
                    <strong>{p.name}</strong>
                  </td>
                  <td>{p.soldCount} phần</td>
                  <td>{formatCurrencyVND(p.price)}</td>
                  <td>
                    <strong style={{ color: '#991d20' }}>{formatCurrencyVND(p.revenue)}</strong>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
};

export const AdminReportsPage: React.FC = () => (
  <AdminShell
    nodeId="1324:5990"
    eyebrow="ADMIN 14 · PHÂN TÍCH KINH DOANH"
    title="BÁO CÁO DOANH THU & SẢN LƯỢNG"
    subtitle="Tổng hợp doanh thu đa kênh, hiệu suất từng dòng bánh thủ công và xuất dữ liệu đối soát kế toán."
  >
    {({ reloadKey }) => <ReportsInner reloadKey={reloadKey} />}
  </AdminShell>
);

/* ==========================================================================
   ADMIN 15 — CÀI ĐẶT HỆ THỐNG & NHẬT KÝ BẢO MẬT (/admin/cai-dat)
   ========================================================================== */
interface SettingsResponse {
  settings: Record<string, string>;
  logs: Array<{ id: number; actor_name: string; action: string; created_at: string }>;
}

const SettingsInner: React.FC<{ reloadKey: number }> = ({ reloadKey }) => {
  const { showToast } = useCart();
  const [activeTab, setActiveTab] = useState<'general' | 'payment' | 'delivery'>('general');
  const [settings, setSettings] = useState<Record<string, string>>({
    brand_name: 'Cổ Việt Artisan Bakery',
    hotline: '1900 6868',
    support_email: 'cskh@coviet.vn',
    pay_cod: 'true',
    pay_bank: 'true',
    pay_vnpay: 'true',
    default_shipping_fee: '30000',
    free_shipping_threshold: '500000',
    allow_store_pickup: 'true',
  });
  const [logs, setLogs] = useState<Array<{ id: number; actor_name: string; action: string; created_at: string }>>([]);

  const loadSettings = useCallback(() => {
    apiRequest<SettingsResponse>('/api/admin/settings')
      .then((res) => {
        if (res.settings) setSettings((prev) => ({ ...prev, ...res.settings }));
        if (res.logs) setLogs(res.logs);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    loadSettings();
  }, [loadSettings, reloadKey]);

  const updateField = (k: string, v: string) => {
    setSettings((prev) => ({ ...prev, [k]: v }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/api/admin/settings', {
        method: 'PUT',
        body: JSON.stringify(settings),
      });
      loadSettings();
      showToast('Đã lưu cấu hình hệ thống Cổ Việt thành công!');
    } catch {
      showToast('Không thể lưu cấu hình hệ thống.');
    }
  };

  return (
    <>
      <section className="admin-card">
        <div className="admin-toolbar-row">
          <div className="admin-tabs">
            <button
              type="button"
              className={`admin-tab ${activeTab === 'general' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('general')}
            >
              Thông tin chung
            </button>
            <button
              type="button"
              className={`admin-tab ${activeTab === 'payment' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('payment')}
            >
              Phương thức thanh toán
            </button>
            <button
              type="button"
              className={`admin-tab ${activeTab === 'delivery' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('delivery')}
            >
              Giao nhận & Bảo mật
            </button>
          </div>
        </div>

        <form onSubmit={handleSave}>
          {activeTab === 'general' && (
            <div className="admin-form-grid">
              <div className="admin-form-field">
                <label htmlFor="set-brand">Tên thương hiệu hiển thị</label>
                <input
                  id="set-brand"
                  value={settings.brand_name || ''}
                  onChange={(e) => updateField('brand_name', e.target.value)}
                />
              </div>
              <div className="admin-form-field">
                <label htmlFor="set-hotline">Tổng đài chăm sóc khách hàng</label>
                <input
                  id="set-hotline"
                  value={settings.hotline || ''}
                  onChange={(e) => updateField('hotline', e.target.value)}
                />
              </div>
              <div className="admin-form-field admin-form-field--full">
                <label htmlFor="set-email">Email tiếp nhận đơn & hợp tác doanh nghiệp</label>
                <input
                  id="set-email"
                  value={settings.support_email || ''}
                  onChange={(e) => updateField('support_email', e.target.value)}
                />
              </div>
            </div>
          )}

          {activeTab === 'payment' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
                <input
                  type="checkbox"
                  checked={settings.pay_cod === 'true'}
                  onChange={(e) => updateField('pay_cod', String(e.target.checked))}
                />
                <span>Cho phép Thanh toán khi nhận bánh (COD)</span>
              </label>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
                <input
                  type="checkbox"
                  checked={settings.pay_bank === 'true'}
                  onChange={(e) => updateField('pay_bank', String(e.target.checked))}
                />
                <span>Cho phép Chuyển khoản ngân hàng VietQR tự động</span>
              </label>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
                <input
                  type="checkbox"
                  checked={settings.pay_vnpay === 'true'}
                  onChange={(e) => updateField('pay_vnpay', String(e.target.checked))}
                />
                <span>Cho phép Ví điện tử MoMo / VNPay-QR</span>
              </label>
            </div>
          )}

          {activeTab === 'delivery' && (
            <div className="admin-form-grid">
              <div className="admin-form-field">
                <label htmlFor="set-ship">Phí giao hàng nội thành tiêu chuẩn (VNĐ)</label>
                <input
                  id="set-ship"
                  type="number"
                  value={settings.default_shipping_fee || '30000'}
                  onChange={(e) => updateField('default_shipping_fee', e.target.value)}
                />
              </div>
              <div className="admin-form-field">
                <label htmlFor="set-freeship">Ngưỡng miễn phí giao hàng (VNĐ)</label>
                <input
                  id="set-freeship"
                  type="number"
                  value={settings.free_shipping_threshold || '500000'}
                  onChange={(e) => updateField('free_shipping_threshold', e.target.value)}
                />
              </div>
            </div>
          )}

          <div style={{ marginTop: 20 }}>
            <button type="submit" className="admin-btn admin-btn--primary">
              Lưu thay đổi cài đặt
            </button>
          </div>
        </form>
      </section>

      <section className="admin-card">
        <h2 className="admin-card__title" style={{ marginBottom: 14 }}>
          BẢO MẬT & NHẬT KÝ HOẠT ĐỘNG GẦN ĐÂY
        </h2>
        <div className="admin-log-list">
          {logs.map((l) => (
            <div key={l.id} className="admin-log-item">
              <div>
                <strong>{l.actor_name}:</strong> {l.action}
              </div>
              <span style={{ color: '#7c6f65', fontSize: 12 }}>{l.created_at}</span>
            </div>
          ))}
        </div>
      </section>
    </>
  );
};

export const AdminSettingsPage: React.FC = () => (
  <AdminShell
    nodeId="1324:6180"
    eyebrow="ADMIN 15 · CẤU HÌNH TOÀN HỆ THỐNG"
    title="CÀI ĐẶT THƯƠNG HIỆU & BẢO MẬT"
    subtitle="Thiết lập thông tin liên hệ, cổng thanh toán, biểu phí giao bánh lạnh và theo dõi nhật ký vận hành."
  >
    {({ reloadKey }) => <SettingsInner reloadKey={reloadKey} />}
  </AdminShell>
);
