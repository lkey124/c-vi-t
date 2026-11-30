import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { formatCurrencyVND } from '../data/products';
import { apiRequest, UserAddress, WalletVoucher, OrderRecord } from '../lib/api';
import './AccountPages.css';

interface AccountLayoutProps {
  breadcrumbLabel?: string;
  pageTitle: string;
  pageSubtitle: string;
  nodeId: string;
  children: React.ReactNode;
}

const AccountShell: React.FC<AccountLayoutProps> = ({
  breadcrumbLabel,
  pageTitle,
  pageSubtitle,
  nodeId,
  children,
}) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated, isAdminRole, login, logout } = useAuth();
  const { showToast } = useCart();
  const path = location.pathname;

  const navItems = [
    { label: 'Hồ sơ cá nhân', to: '/tai-khoan', active: path === '/tai-khoan' },
    { label: 'Địa chỉ', to: '/tai-khoan/dia-chi', active: path.startsWith('/tai-khoan/dia-chi') },
    { label: 'Ví voucher', to: '/tai-khoan/voucher', active: path.startsWith('/tai-khoan/voucher') },
    { label: 'Đơn hàng', to: '/tai-khoan/don-hang', active: path.startsWith('/tai-khoan/don-hang') },
  ];

  const handleLogout = () => {
    logout();
    showToast('Đã đăng xuất tài khoản Cổ Việt.');
    navigate('/dang-nhap');
  };

  const handleQuickDemoLogin = async () => {
    try {
      await login('khachhang@coviet.vn', 'KhachHang@123');
      showToast('Đã đăng nhập tài khoản khách hàng Nguyễn Thu Hà!');
    } catch {
      navigate('/dang-nhap');
    }
  };

  return (
    <div className="page-shell account-page" data-node-id={nodeId}>
      <Header />

      <main className="account-main">
        <div className="section-inner-1440">
          <nav className="account-breadcrumb" aria-label="Đường dẫn">
            <Link to="/">Trang chủ</Link>
            <span>/</span>
            {breadcrumbLabel ? (
              <>
                <Link to="/tai-khoan">Tài khoản</Link>
                <span>/</span>
                <span>{breadcrumbLabel}</span>
              </>
            ) : (
              <span>Tài khoản</span>
            )}
          </nav>

          <h1 className="account-heading">{pageTitle}</h1>
          <p className="account-subheading">{pageSubtitle}</p>

          {!isAuthenticated && (
            <div className="account-guest-banner">
              <div>
                <strong>Bạn chưa đăng nhập tài khoản.</strong>
                <span>
                  Đăng nhập để lưu hồ sơ, sổ địa chỉ, ví voucher và đồng bộ lịch sử đơn hàng.
                </span>
              </div>
              <div className="account-guest-banner__actions">
                <button
                  type="button"
                  onClick={handleQuickDemoLogin}
                  className="account-btn-primary interactive-pill"
                >
                  Dùng thử TK Mẫu (Thu Hà)
                </button>
                <Link to="/dang-nhap" className="account-btn-secondary">
                  Đăng nhập
                </Link>
              </div>
            </div>
          )}

          {/* Bố cục chuẩn Figma: Cột điều hướng 288px + Gap 24px + Nội dung 888px = 1200px */}
          <div className="account-layout">
            <aside className="account-sidebar" aria-label="Điều hướng tài khoản">
              <div className="account-sidebar__user">
                <p className="account-sidebar__label">TÀI KHOẢN</p>
                {user && (
                  <p className="account-sidebar__welcome">
                    {user.fullName} · <span>{user.tier || 'Thành viên'}</span>
                  </p>
                )}
              </div>

              <nav className="account-sidebar__nav">
                {navItems.map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={`account-nav-item ${item.active ? 'is-active' : ''}`}
                  >
                    <span className="account-nav-item__bar" aria-hidden="true" />
                    <span>{item.label}</span>
                  </Link>
                ))}

                {isAdminRole && (
                  <Link to="/admin" className="account-nav-item">
                    <span className="account-nav-item__bar" aria-hidden="true" />
                    <span>Trung tâm Quản trị →</span>
                  </Link>
                )}

                {isAuthenticated ? (
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="account-nav-item account-nav-item--danger"
                  >
                    <span className="account-nav-item__bar" aria-hidden="true" />
                    <span>Đăng xuất</span>
                  </button>
                ) : (
                  <Link to="/dang-nhap" className="account-nav-item account-nav-item--danger">
                    <span className="account-nav-item__bar" aria-hidden="true" />
                    <span>Đăng nhập ngay</span>
                  </Link>
                )}
              </nav>
            </aside>

            <div className="account-content">{children}</div>
          </div>
        </div>
      </main>

      <Footer marqueeVariant="detail" subfooterNote="french-motto" />
    </div>
  );
};

/* ==========================================================================
   1. TÀI KHOẢN — HỒ SƠ CÁ NHÂN (NODE 1245:4803)
   ========================================================================== */
export const AccountProfilePage: React.FC = () => {
  const { user, isAuthenticated, updateProfile, changePassword } = useAuth();
  const { showToast } = useCart();

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [email, setEmail] = useState(user?.email || '');
  const [birthday, setBirthday] = useState(user?.birthday || '');
  const [gender, setGender] = useState(user?.gender || 'female');
  const [saving, setSaving] = useState(false);

  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [savingPass, setSavingPass] = useState(false);

  useEffect(() => {
    if (user) {
      setFullName(user.fullName || '');
      setPhone(user.phone || '');
      setEmail(user.email || '');
      setBirthday(user.birthday || '');
      setGender(user.gender || 'female');
    }
  }, [user]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      showToast('Vui lòng đăng nhập trước khi lưu hồ sơ cá nhân.');
      return;
    }
    setSaving(true);
    try {
      await updateProfile({ fullName, phone, email, birthday, gender });
      showToast('Đã lưu thông tin hồ sơ cá nhân thành công!');
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Không thể cập nhật hồ sơ.');
    } finally {
      setSaving(false);
    }
  };

  const handleSavePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword || !newPassword) {
      showToast('Vui lòng nhập đầy đủ mật khẩu hiện tại và mật khẩu mới.');
      return;
    }
    setSavingPass(true);
    try {
      await changePassword(currentPassword, newPassword);
      showToast('Đổi mật khẩu thành công!');
      setCurrentPassword('');
      setNewPassword('');
      setPasswordModalOpen(false);
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Đổi mật khẩu thất bại.');
    } finally {
      setSavingPass(false);
    }
  };

  return (
    <AccountShell
      pageTitle="Tài khoản của tôi"
      pageSubtitle="Quản lý thông tin cá nhân và những trải nghiệm ngọt ngào cùng Cổ Việt."
      nodeId="1245:4803"
    >
      <form className="account-card" onSubmit={handleSaveProfile}>
        <div className="account-card__head">
          <h2>HỒ SƠ CÁ NHÂN</h2>
          <p>Cập nhật thông tin để việc đặt bánh thuận tiện hơn.</p>
        </div>

        <div className="account-grid-2">
          <label className="account-field">
            <span>Họ và tên</span>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Nhập họ và tên"
            />
          </label>

          <label className="account-field">
            <span>Số điện thoại</span>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Nhập số điện thoại"
            />
          </label>
        </div>

        <div className="account-grid-2">
          <label className="account-field">
            <span>Email</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Nhập địa chỉ email"
            />
          </label>

          <label className="account-field">
            <span>Ngày sinh</span>
            <input
              type="date"
              value={birthday}
              onChange={(e) => setBirthday(e.target.value)}
            />
          </label>
        </div>

        <div className="account-field">
          <span>Giới tính</span>
          <div className="account-seg-group">
            {[
              { key: 'female', label: 'Nữ' },
              { key: 'male', label: 'Nam' },
              { key: 'other', label: 'Khác' },
            ].map((g) => (
              <button
                key={g.key}
                type="button"
                onClick={() => setGender(g.key)}
                className={`account-seg-btn ${gender === g.key ? 'is-selected' : ''}`}
              >
                {g.label}
              </button>
            ))}
          </div>
        </div>

        <div className="account-card__actions">
          <button
            type="submit"
            disabled={saving}
            className="account-btn-primary interactive-pill"
          >
            {saving ? 'ĐANG LƯU...' : 'LƯU THAY ĐỔI'}
          </button>
        </div>
      </form>

      <section className="account-card">
        <div className="account-security-row">
          <div>
            <h2>BẢO MẬT TÀI KHOẢN</h2>
            <p>Thay đổi mật khẩu định kỳ để giữ an toàn cho tài khoản của bạn.</p>
          </div>
          <button
            type="button"
            onClick={() => setPasswordModalOpen((v) => !v)}
            className="account-btn-secondary"
          >
            {passwordModalOpen ? 'Đóng lại' : 'Đổi mật khẩu'}
          </button>
        </div>

        {passwordModalOpen && (
          <form className="account-password-form" onSubmit={handleSavePassword}>
            <div className="account-grid-2">
              <label className="account-field">
                <span>Mật khẩu hiện tại</span>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Nhập mật khẩu hiện tại"
                />
              </label>

              <label className="account-field">
                <span>Mật khẩu mới</span>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Tối thiểu 6 ký tự"
                />
              </label>
            </div>
            <div className="account-card__actions">
              <button
                type="submit"
                disabled={savingPass}
                className="account-btn-primary interactive-pill"
              >
                {savingPass ? 'ĐANG CẬP NHẬT...' : 'XÁC NHẬN ĐỔI MẬT KHẨU'}
              </button>
            </div>
          </form>
        )}
      </section>
    </AccountShell>
  );
};

/* ==========================================================================
   2. TÀI KHOẢN — ĐỊA CHỈ (NODE 1245:5004)
   ========================================================================== */
export const AccountAddressesPage: React.FC = () => {
  const { isAuthenticated, user } = useAuth();
  const { showToast } = useCart();

  const [addresses, setAddresses] = useState<UserAddress[]>([]);
  const [recipientName, setRecipientName] = useState(user?.fullName || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [province, setProvince] = useState('Hà Nội');
  const [ward, setWard] = useState('Phường Tràng Tiền, Hoàn Kiếm');
  const [streetAddress, setStreetAddress] = useState('');
  const [addressType, setAddressType] = useState<'Nhà riêng' | 'Văn phòng' | 'Khác'>('Nhà riêng');
  const [isDefault, setIsDefault] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      setAddresses([]);
      return;
    }
    apiRequest<{ addresses: UserAddress[] }>('/api/account/addresses')
      .then((res) => setAddresses(res.addresses || []))
      .catch(() => {});
  }, [isAuthenticated]);

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      showToast('Vui lòng đăng nhập để lưu sổ địa chỉ.');
      return;
    }
    if (!recipientName.trim() || !phone.trim() || !streetAddress.trim()) {
      showToast('Vui lòng nhập đầy đủ họ tên người nhận, số điện thoại và địa chỉ cụ thể.');
      return;
    }
    setSaving(true);
    try {
      const res = await apiRequest<{ addresses: UserAddress[] }>('/api/account/addresses', {
        method: 'POST',
        body: JSON.stringify({
          recipientName: recipientName.trim(),
          phone: phone.trim(),
          province,
          ward,
          streetAddress: streetAddress.trim(),
          addressType,
          isDefault,
        }),
      });
      setAddresses(res.addresses);
      setStreetAddress('');
      setIsDefault(false);
      showToast('Đã thêm địa chỉ nhận hàng mới!');
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Không thể lưu địa chỉ.');
    } finally {
      setSaving(false);
    }
  };

  const handleSetDefault = async (id: number) => {
    try {
      const res = await apiRequest<{ addresses: UserAddress[] }>(
        `/api/account/addresses/${id}/default`,
        { method: 'PUT' }
      );
      setAddresses(res.addresses);
      showToast('Đã đặt làm địa chỉ mặc định.');
    } catch {
      showToast('Không thể cập nhật địa chỉ mặc định.');
    }
  };

  const handleDelete = async (id: number) => {
    try {
      const res = await apiRequest<{ addresses: UserAddress[] }>(`/api/account/addresses/${id}`, {
        method: 'DELETE',
      });
      setAddresses(res.addresses);
      showToast('Đã xóa địa chỉ khỏi sổ tay.');
    } catch {
      showToast('Không thể xóa địa chỉ.');
    }
  };

  const resetForm = () => {
    setStreetAddress('');
    setIsDefault(false);
  };

  return (
    <AccountShell
      breadcrumbLabel="Địa chỉ"
      pageTitle="Địa chỉ của tôi"
      pageSubtitle="Lưu địa chỉ nhận hàng để mỗi lần đặt bánh trở nên nhanh chóng hơn."
      nodeId="1245:5004"
    >
      {addresses.length === 0 ? (
        <section className="account-card account-card--compact">
          <h3>CHƯA CÓ ĐỊA CHỈ ĐÃ LƯU</h3>
          <p>Thêm địa chỉ đầu tiên bên dưới để thuận tiện hơn khi đặt hàng.</p>
        </section>
      ) : (
        <section className="account-card">
          <div className="account-card__head">
            <h2>ĐỊA CHỈ ĐÃ LƯU ({addresses.length})</h2>
            <p>Địa chỉ mặc định sẽ được điền sẵn khi bạn tiến hành thanh toán.</p>
          </div>

          <div className="account-address-list">
            {addresses.map((addr) => (
              <div key={addr.id} className="account-address-item">
                <div className="account-address-item__main">
                  <div className="account-address-item__title-row">
                    <strong>{addr.recipientName}</strong>
                    <span>·</span>
                    <span>{addr.phone}</span>
                    <span className="account-tag">{addr.addressType}</span>
                    {addr.isDefault && (
                      <span className="account-tag account-tag--crimson">Mặc định</span>
                    )}
                  </div>
                  <p>
                    {addr.streetAddress}, {addr.ward}, {addr.province}
                  </p>
                </div>

                <div className="account-address-item__actions">
                  {!addr.isDefault && (
                    <button type="button" onClick={() => handleSetDefault(addr.id)}>
                      Đặt mặc định
                    </button>
                  )}
                  <button
                    type="button"
                    className="is-danger"
                    onClick={() => handleDelete(addr.id)}
                  >
                    Xóa
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <form className="account-card" onSubmit={handleAddAddress}>
        <div className="account-card__head">
          <h2>THÊM ĐỊA CHỈ MỚI</h2>
          <p>Thông tin này được dùng để giao bánh đến đúng nơi bạn muốn.</p>
        </div>

        <div className="account-grid-2">
          <label className="account-field">
            <span>Họ và tên người nhận *</span>
            <input
              type="text"
              value={recipientName}
              onChange={(e) => setRecipientName(e.target.value)}
              placeholder="Nhập họ và tên"
            />
          </label>

          <label className="account-field">
            <span>Số điện thoại *</span>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Nhập số điện thoại"
            />
          </label>
        </div>

        <div className="account-grid-2">
          <label className="account-field">
            <span>Tỉnh / Thành phố *</span>
            <select value={province} onChange={(e) => setProvince(e.target.value)}>
              <option value="Hà Nội">Hà Nội</option>
              <option value="TP. Hồ Chí Minh">TP. Hồ Chí Minh</option>
              <option value="Đà Nẵng">Đà Nẵng</option>
            </select>
          </label>

          <label className="account-field">
            <span>Phường / Xã *</span>
            <select value={ward} onChange={(e) => setWard(e.target.value)}>
              <option value="Phường Tràng Tiền, Hoàn Kiếm">Phường Tràng Tiền, Hoàn Kiếm</option>
              <option value="Phường Bến Nghé, Quận 1">Phường Bến Nghé, Quận 1</option>
              <option value="Phường Thảo Điền">Phường Thảo Điền</option>
              <option value="Phường Điện Biên, Ba Đình">Phường Điện Biên, Ba Đình</option>
            </select>
          </label>
        </div>

        <label className="account-field">
          <span>Địa chỉ cụ thể *</span>
          <input
            type="text"
            value={streetAddress}
            onChange={(e) => setStreetAddress(e.target.value)}
            placeholder="Số nhà, tên đường, tòa nhà..."
          />
        </label>

        <div className="account-field">
          <span>Loại địa chỉ</span>
          <div className="account-seg-group">
            {(['Nhà riêng', 'Văn phòng', 'Khác'] as const).map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setAddressType(type)}
                className={`account-seg-btn ${addressType === type ? 'is-selected' : ''}`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        <label className="account-checkbox">
          <input
            type="checkbox"
            checked={isDefault}
            onChange={(e) => setIsDefault(e.target.checked)}
          />
          <span>Đặt làm địa chỉ mặc định</span>
        </label>

        <div className="account-card__actions">
          <button
            type="submit"
            disabled={saving}
            className="account-btn-primary interactive-pill"
          >
            {saving ? 'ĐANG LƯU...' : 'LƯU ĐỊA CHỈ'}
          </button>
          <button type="button" onClick={resetForm} className="account-btn-secondary">
            HỦY
          </button>
        </div>
      </form>
    </AccountShell>
  );
};

/* ==========================================================================
   3. TÀI KHOẢN — VÍ VOUCHER (NODE 1245:5194)
   ========================================================================== */
export const AccountVouchersPage: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { showToast } = useCart();

  const [wallet, setWallet] = useState<WalletVoucher[]>([]);
  const [voucherInput, setVoucherInput] = useState('');
  const [activeTab, setActiveTab] = useState<'available' | 'used' | 'expired'>('available');

  const loadVouchers = () => {
    if (!isAuthenticated) {
      setWallet([]);
      return;
    }
    apiRequest<{ wallet: WalletVoucher[] }>('/api/account/vouchers')
      .then((res) => setWallet(res.wallet || []))
      .catch(() => {});
  };

  useEffect(() => {
    loadVouchers();
  }, [isAuthenticated]);

  const handleClaim = async (codeOverride?: string) => {
    const code = (codeOverride ?? voucherInput).trim().toUpperCase();
    if (!isAuthenticated) {
      showToast('Vui lòng đăng nhập tài khoản trước khi lưu mã vào ví voucher.');
      return;
    }
    if (!code) {
      showToast('Vui lòng nhập mã voucher (ví dụ: TRONVI10, COVIET15, HOPQUA50).');
      return;
    }
    try {
      const res = await apiRequest<{ message: string }>('/api/account/vouchers/claim', {
        method: 'POST',
        body: JSON.stringify({ code }),
      });
      showToast(res.message);
      setVoucherInput('');
      loadVouchers();
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Không thể lưu mã voucher.');
    }
  };

  const availableList = wallet.filter((v) => v.walletStatus === 'available');
  const usedList = wallet.filter((v) => v.walletStatus === 'used');
  const expiredList = wallet.filter((v) => v.walletStatus === 'expired');
  const currentList =
    activeTab === 'available'
      ? availableList
      : activeTab === 'used'
        ? usedList
        : expiredList;

  return (
    <AccountShell
      breadcrumbLabel="Ví voucher"
      pageTitle="Ví voucher"
      pageSubtitle="Quản lý mã ưu đãi và chọn những điều ngọt ngào dành riêng cho bạn."
      nodeId="1245:5194"
    >
      <section className="account-card">
        <div className="account-card__head">
          <h2>BẠN CÓ MÃ ƯU ĐÃI?</h2>
          <p>Nhập mã voucher để lưu vào ví và sử dụng khi thanh toán.</p>
        </div>

        <div className="account-inline-bar">
          <input
            type="text"
            value={voucherInput}
            onChange={(e) => setVoucherInput(e.target.value)}
            placeholder="Nhập mã voucher (vd: TRONVI10, COVIET15, HOPQUA50)"
          />
          <button
            type="button"
            onClick={() => handleClaim()}
            className="account-btn-primary interactive-pill"
          >
            LƯU VÀO VÍ
          </button>
        </div>

        <div className="account-quick-codes">
          <span>Gợi ý mã đang mở:</span>
          {['BANMOI30', 'TRONVI10', 'COVIET15', 'NHANTAIQUAY', 'HOPQUA50'].map((c) => (
            <button key={c} type="button" onClick={() => handleClaim(c)}>
              + {c}
            </button>
          ))}
        </div>
      </section>

      <section className="account-card">
        <div className="account-tabs account-tabs--3">
          <button
            type="button"
            onClick={() => setActiveTab('available')}
            className={`account-tab ${activeTab === 'available' ? 'is-active' : ''}`}
          >
            Khả dụng ({availableList.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('used')}
            className={`account-tab ${activeTab === 'used' ? 'is-active' : ''}`}
          >
            Đã sử dụng ({usedList.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('expired')}
            className={`account-tab ${activeTab === 'expired' ? 'is-active' : ''}`}
          >
            Hết hạn ({expiredList.length})
          </button>
        </div>

        {currentList.length === 0 ? (
          <div className="account-empty-state">
            <h3>Chưa có voucher khả dụng</h3>
            <p>
              Các ưu đãi bạn đã lưu sẽ xuất hiện tại đây.
              <br />
              Đừng quên ghé thăm Cổ Việt để cập nhật chương trình mới nhé!
            </p>
            <Link to="/san-pham" className="account-btn-primary interactive-pill">
              KHÁM PHÁ SẢN PHẨM
            </Link>
          </div>
        ) : (
          <div className="account-voucher-grid">
            {currentList.map((v) => (
              <article key={v.walletId} className="account-voucher-card">
                <div className="account-voucher-card__badge">{v.code}</div>
                <div className="account-voucher-card__body">
                  <strong>{v.title}</strong>
                  <p>{v.description}</p>
                  <span>
                    Đơn tối thiểu {formatCurrencyVND(v.minOrderAmount)} · HSD: {v.validUntil}
                  </span>
                </div>
                {v.walletStatus === 'available' && (
                  <button
                    type="button"
                    onClick={() =>
                      navigate(v.channel === 'pickup' ? '/nhan-tai-cua-hang' : '/thanh-toan')
                    }
                    className="account-btn-secondary"
                  >
                    Dùng ngay
                  </button>
                )}
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="account-card">
        <h3 className="account-steps-heading">SỬ DỤNG VOUCHER THẬT DỄ</h3>
        <div className="account-mini-steps">
          <div>
            <strong>01 &nbsp;Lưu mã ưu đãi</strong>
            <p>Nhập mã vào ví hoặc nhận từ chương trình thành viên.</p>
          </div>
          <div>
            <strong>02 &nbsp;Chọn món yêu thích</strong>
            <p>Thêm bánh quy, bánh lạnh hoặc hộp quà vào giỏ hàng.</p>
          </div>
          <div>
            <strong>03 &nbsp;Áp dụng khi thanh toán</strong>
            <p>Nhập mã tại bước Thanh toán để trừ ưu đãi trực tiếp.</p>
          </div>
        </div>
      </section>
    </AccountShell>
  );
};

/* ==========================================================================
   4. TÀI KHOẢN — ĐƠN HÀNG (NODE 1245:5382)
   ========================================================================== */
const ORDER_TABS = [
  { key: 'all', label: 'Tất cả' },
  { key: 'pending', label: 'Chờ xác nhận' },
  { key: 'preparing', label: 'Đang chuẩn bị' },
  { key: 'shipping', label: 'Đang giao' },
  { key: 'completed', label: 'Hoàn tất' },
  { key: 'cancelled', label: 'Đã hủy' },
] as const;

const STATUS_LABELS: Record<string, { label: string; tone: string }> = {
  pending: { label: 'Chờ xác nhận', tone: 'warning' },
  confirmed: { label: 'Đã xác nhận', tone: 'info' },
  preparing: { label: 'Đang chuẩn bị', tone: 'info' },
  shipping: { label: 'Đang giao', tone: 'info' },
  completed: { label: 'Hoàn tất', tone: 'success' },
  cancelled: { label: 'Đã hủy', tone: 'danger' },
};

export const AccountOrdersPage: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [searchText, setSearchText] = useState('');
  const [activeStatus, setActiveStatus] = useState<string>('all');

  useEffect(() => {
    if (!isAuthenticated) {
      setOrders([]);
      return;
    }
    apiRequest<{ orders: OrderRecord[] }>('/api/account/orders')
      .then((res) => setOrders(res.orders || []))
      .catch(() => {});
  }, [isAuthenticated]);

  const filteredOrders = orders.filter((o) => {
    if (activeStatus !== 'all') {
      if (activeStatus === 'preparing' && !['confirmed', 'preparing'].includes(o.status)) {
        return false;
      } else if (activeStatus !== 'preparing' && o.status !== activeStatus) {
        return false;
      }
    }
    if (searchText.trim()) {
      const kw = searchText.trim().toLowerCase();
      const matchCode = o.orderCode.toLowerCase().includes(kw);
      const matchItem = o.items.some((it) => it.productName.toLowerCase().includes(kw));
      return matchCode || matchItem;
    }
    return true;
  });

  return (
    <AccountShell
      breadcrumbLabel="Đơn hàng"
      pageTitle="Đơn hàng của tôi"
      pageSubtitle="Theo dõi hành trình đơn hàng và tìm lại những món bánh yêu thích."
      nodeId="1245:5382"
    >
      <section className="account-card">
        <div className="account-card__head">
          <h2>LỊCH SỬ ĐƠN HÀNG</h2>
          <p>Xem trạng thái và thông tin các đơn bánh của bạn tại đây.</p>
        </div>

        <div className="account-inline-bar">
          <input
            type="text"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder="Tìm theo mã đơn hàng hoặc tên sản phẩm"
          />
          <button type="button" className="account-btn-primary interactive-pill">
            TÌM KIẾM
          </button>
        </div>
      </section>

      <section className="account-card">
        <div className="account-tabs account-tabs--6">
          {ORDER_TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setActiveStatus(t.key)}
              className={`account-tab ${activeStatus === t.key ? 'is-active' : ''}`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {filteredOrders.length === 0 ? (
          <div className="account-empty-state">
            <h3>Bạn chưa có đơn hàng nào</h3>
            <p>
              Những chiếc bánh ngon đang chờ bạn khám phá.
              <br />
              Đơn hàng đầu tiên của bạn sẽ được lưu lại tại đây.
            </p>
            <Link to="/san-pham" className="account-btn-primary interactive-pill">
              BẮT ĐẦU MUA SẮM
            </Link>
          </div>
        ) : (
          <div className="account-order-list">
            {filteredOrders.map((order) => {
              const st = STATUS_LABELS[order.status] || STATUS_LABELS.pending;
              return (
                <article key={order.id} className="account-order-card">
                  <div className="account-order-card__head">
                    <div>
                      <strong>#{order.orderCode}</strong>
                      <span>
                        {order.createdAt} ·{' '}
                        {order.deliveryMethod === 'pickup' ? 'Nhận tại cửa hàng' : 'Giao tận nơi'}
                      </span>
                    </div>
                    <span className={`account-status-pill account-status-pill--${st.tone}`}>
                      {st.label}
                    </span>
                  </div>

                  <div className="account-order-card__items">
                    {order.items.map((it, idx) => (
                      <div key={`${order.id}-${idx}`} className="account-order-item">
                        <img src={it.productImg} alt={it.productName} />
                        <div className="account-order-item__meta">
                          <strong>{it.productName}</strong>
                          <span>
                            {formatCurrencyVND(it.unitPrice)} × {it.quantity}
                          </span>
                        </div>
                        <em>{formatCurrencyVND(it.lineTotal)}</em>
                      </div>
                    ))}
                  </div>

                  <div className="account-order-card__foot">
                    <span>{order.addressSummary}</span>
                    <div className="account-order-card__total">
                      <span>Tổng cộng:</span>
                      <strong>{formatCurrencyVND(order.grandTotal)}</strong>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <section className="account-card">
        <h3 className="account-steps-heading">TỪ GIAN BẾP ĐẾN TAY BẠN</h3>
        <div className="account-mini-steps">
          <div>
            <strong>01 &nbsp;Đặt bánh</strong>
            <p>Chọn món và hoàn tất thanh toán.</p>
          </div>
          <div>
            <strong>02 &nbsp;Theo dõi</strong>
            <p>Cập nhật trạng thái ngay tại đây.</p>
          </div>
          <div>
            <strong>03 &nbsp;Nhận bánh</strong>
            <p>Tận hưởng khoảnh khắc ngọt ngào.</p>
          </div>
        </div>
      </section>
    </AccountShell>
  );
};
