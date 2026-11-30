import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { ASSETS } from '../data/assets';
import { PRODUCTS, formatCurrencyVND } from '../data/products';
import { useCart, CartEntry } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { apiRequest, UserAddress } from '../lib/api';
import './CheckoutPages.css';

const FALLBACK_CHECKOUT_ITEMS: CartEntry[] = [
  {
    key: `${PRODUCTS[0].slug}__1 CÁI`,
    product: PRODUCTS[0],
    packLabel: '1 CÁI',
    unitPrice: PRODUCTS[0].price,
    quantity: 2,
  },
  {
    key: `${PRODUCTS[2].slug}__1 CÁI`,
    product: PRODUCTS[2],
    packLabel: '1 CÁI',
    unitPrice: PRODUCTS[2].price,
    quantity: 1,
  },
];

const RadioDot: React.FC<{ checked: boolean }> = ({ checked }) => (
  <span className={`cv-radio ${checked ? 'is-checked' : ''}`} aria-hidden="true">
    {checked && <span className="cv-radio__inner" />}
  </span>
);

/* ==========================================================================
   1. THANH TOÁN — GIAO TẬN NƠI (NODE 1245:4137)
   ========================================================================== */
export const CheckoutPage: React.FC = () => {
  const navigate = useNavigate();
  const { items, openCart, placeOrder, showToast } = useCart();
  const { user, isAuthenticated } = useAuth();

  const checkoutItems = items.length > 0 ? items : FALLBACK_CHECKOUT_ITEMS;
  const itemCount = checkoutItems.reduce((sum, entry) => sum + entry.quantity, 0);
  const subtotal = checkoutItems.reduce(
    (sum, entry) => sum + entry.unitPrice * entry.quantity,
    0
  );

  const [savedAddresses, setSavedAddresses] = useState<UserAddress[]>([]);
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [email, setEmail] = useState(user?.email || '');
  const [province, setProvince] = useState('Hà Nội');
  const [ward, setWard] = useState('Phường Tràng Tiền, Hoàn Kiếm');
  const [address, setAddress] = useState('');
  const [note, setNote] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'bank' | 'ewallet'>('cod');
  const [promoCode, setPromoCode] = useState('');
  const [appliedVoucher, setAppliedVoucher] = useState<{ code: string; discountAmount: number } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      setFullName((p) => p || user.fullName);
      setPhone((p) => p || user.phone);
      setEmail((p) => p || user.email);
    }
  }, [user]);

  useEffect(() => {
    if (!isAuthenticated) return;
    apiRequest<{ addresses: UserAddress[] }>('/api/account/addresses')
      .then((res) => {
        setSavedAddresses(res.addresses || []);
        const def = res.addresses?.find((a) => a.isDefault) || res.addresses?.[0];
        if (def) {
          setFullName(def.recipientName);
          setPhone(def.phone);
          setProvince(def.province);
          setWard(def.ward);
          setAddress(def.streetAddress);
        }
      })
      .catch(() => {});
  }, [isAuthenticated]);

  const shippingFee = subtotal >= 500000 ? 0 : 30000;
  const discountAmount = appliedVoucher ? appliedVoucher.discountAmount : 0;
  const grandTotal = Math.max(0, subtotal + shippingFee - discountAmount);

  const handleApplyPromo = async () => {
    const code = promoCode.trim().toUpperCase();
    if (!code) {
      showToast('Vui lòng nhập mã giảm giá (ví dụ: BANMOI30, COVIET15, TRONVI10).');
      return;
    }
    try {
      const res = await apiRequest<{ voucher: { code: string; title: string; discountAmount: number } }>(
        '/api/vouchers/apply',
        {
          method: 'POST',
          body: JSON.stringify({ code, subtotal, deliveryMethod: 'delivery' }),
        }
      );
      setAppliedVoucher({ code: res.voucher.code, discountAmount: res.voucher.discountAmount });
      showToast(
        `Đã áp dụng mã ${res.voucher.code}: giảm ${formatCurrencyVND(res.voucher.discountAmount)}!`
      );
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : '';
      if (msg === 'API_UNAVAILABLE' || msg.includes('Failed to fetch')) {
        if (code === 'COVIET15' || code === 'BANMOI30' || code === 'TRONVI10') {
          const fallbackDisc = code === 'BANMOI30' ? 30000 : Math.round(subtotal * 0.15);
          setAppliedVoucher({ code, discountAmount: fallbackDisc });
          showToast(`Đã áp dụng mã ${code}: giảm ${formatCurrencyVND(fallbackDisc)}!`);
          return;
        }
      }
      showToast(msg || 'Mã giảm giá chưa hợp lệ.');
    }
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim() || !address.trim()) {
      showToast('Vui lòng nhập họ tên, số điện thoại và địa chỉ cụ thể để giao bánh.');
      return;
    }
    setSubmitting(true);
    try {
      await placeOrder({
        items: checkoutItems,
        totalCount: itemCount,
        subtotal,
        shippingFee,
        discount: discountAmount,
        grandTotal,
        deliveryMethod: 'delivery',
        paymentMethod,
        customerName: fullName.trim(),
        customerPhone: phone.trim(),
        customerEmail: email.trim(),
        province,
        ward,
        streetAddress: address.trim(),
        addressSummary: [address.trim(), ward, province].filter(Boolean).join(', '),
        voucherCode: appliedVoucher?.code || '',
        note: note.trim(),
      });
      showToast('Đặt hàng thành công! Đơn hàng đã được lưu vào cơ sở dữ liệu.');
      navigate('/dat-hang-thanh-cong');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-shell checkout-page" data-node-id="1245:4137">
      <Header />

      <main className="checkout-main">
        <div className="section-inner-1440">
          <nav className="checkout-breadcrumb" aria-label="Đường dẫn">
            <Link to="/">Trang chủ</Link>
            <span>/</span>
            <button type="button" onClick={openCart} className="checkout-breadcrumb__btn">
              Giỏ hàng
            </button>
            <span>/</span>
            <span>Thanh toán</span>
          </nav>

          <h1 className="checkout-title">THANH TOÁN</h1>
          <p className="checkout-subtitle">
            Một chút nữa thôi, những chiếc bánh ngon sẽ đến bên bạn.
          </p>

          <div className="checkout-steps">
            <div className="checkout-step is-active">
              <span className="checkout-step__num">1</span>
              <span className="checkout-step__label">Giỏ hàng</span>
            </div>
            <img src={ASSETS.iconStepChevronRight} alt="" className="svg-native" />
            <div className="checkout-step is-active">
              <span className="checkout-step__num">2</span>
              <span className="checkout-step__label">Thanh toán</span>
            </div>
            <img src={ASSETS.iconStepChevronRight} alt="" className="svg-native" />
            <div className="checkout-step">
              <span className="checkout-step__num">3</span>
              <span className="checkout-step__label">Hoàn tất</span>
            </div>
          </div>

          {!isAuthenticated && (
            <div className="checkout-login-bar">
              <span>Bạn đã có tài khoản Cổ Việt? Đăng nhập để chọn nhanh địa chỉ &amp; ví voucher.</span>
              <Link to="/dang-nhap" state={{ from: '/thanh-toan' }}>
                Đăng nhập →
              </Link>
            </div>
          )}

          {/* Bố cục căn thẳng tuyệt đối: Cột trái 792px + Gap 24px + Cột phải 384px = 1200px */}
          <form className="checkout-layout" noValidate onSubmit={handlePlaceOrder}>
            <div className="checkout-left">
              <section className="checkout-card">
                <div className="checkout-card__head-row">
                  <h2 className="checkout-card__title">01  THÔNG TIN NHẬN HÀNG</h2>
                  {savedAddresses.length > 0 && (
                    <div className="checkout-saved-pills">
                      {savedAddresses.map((addr) => (
                        <button
                          key={addr.id}
                          type="button"
                          onClick={() => {
                            setFullName(addr.recipientName);
                            setPhone(addr.phone);
                            setProvince(addr.province);
                            setWard(addr.ward);
                            setAddress(addr.streetAddress);
                          }}
                        >
                          Chọn: {addr.addressType}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="checkout-row-2">
                  <label className="checkout-field">
                    <span>Họ và tên *</span>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Nhập họ và tên"
                    />
                  </label>

                  <label className="checkout-field">
                    <span>Số điện thoại *</span>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="Nhập số điện thoại"
                    />
                  </label>
                </div>

                <label className="checkout-field">
                  <span>Email</span>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Nhận thông tin xác nhận đơn hàng"
                  />
                </label>

                <div className="checkout-row-2">
                  <label className="checkout-field">
                    <span>Tỉnh / Thành phố *</span>
                    <div className="checkout-select-wrap">
                      <select value={province} onChange={(e) => setProvince(e.target.value)}>
                        <option value="Hà Nội">Hà Nội</option>
                        <option value="TP. Hồ Chí Minh">TP. Hồ Chí Minh</option>
                        <option value="Đà Nẵng">Đà Nẵng</option>
                      </select>
                      <img src={ASSETS.iconSelectChevronDown} alt="" className="svg-native" />
                    </div>
                  </label>

                  <label className="checkout-field">
                    <span>Phường / Xã *</span>
                    <div className="checkout-select-wrap">
                      <select value={ward} onChange={(e) => setWard(e.target.value)}>
                        <option value="Phường Tràng Tiền, Hoàn Kiếm">
                          Phường Tràng Tiền, Hoàn Kiếm
                        </option>
                        <option value="Phường Bến Nghé, Quận 1">Phường Bến Nghé, Quận 1</option>
                        <option value="Phường Thảo Điền">Phường Thảo Điền</option>
                        <option value="Phường Điện Biên, Ba Đình">Phường Điện Biên, Ba Đình</option>
                      </select>
                      <img src={ASSETS.iconSelectChevronDown} alt="" className="svg-native" />
                    </div>
                  </label>
                </div>

                <label className="checkout-field">
                  <span>Địa chỉ cụ thể *</span>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Số nhà, tên đường, tòa nhà..."
                  />
                </label>

                <label className="checkout-field">
                  <span>Ghi chú đơn hàng (không bắt buộc)</span>
                  <textarea
                    rows={2}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Lời nhắn viết lên thiệp hoặc lưu ý giờ giao hàng..."
                  />
                </label>
              </section>

              {/* 02 HÌNH THỨC NHẬN HÀNG */}
              <section className="checkout-card">
                <h2 className="checkout-card__title">02  HÌNH THỨC NHẬN HÀNG</h2>

                <div className="checkout-row-2">
                  <button
                    type="button"
                    className="checkout-radio-card is-selected"
                  >
                    <RadioDot checked />
                    <div className="checkout-radio-text">
                      <strong>Giao tận nơi</strong>
                      <span>Theo địa chỉ của bạn</span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => navigate('/nhan-tai-cua-hang')}
                    className="checkout-radio-card"
                  >
                    <RadioDot checked={false} />
                    <div className="checkout-radio-text">
                      <strong>Nhận tại cửa hàng</strong>
                      <span>Chọn chi nhánh &amp; khung giờ nhận (Miễn phí giao)</span>
                    </div>
                  </button>
                </div>
              </section>

              {/* 03 PHƯƠNG THỨC THANH TOÁN */}
              <section className="checkout-card">
                <h2 className="checkout-card__title">03  PHƯƠNG THỨC THANH TOÁN</h2>

                <div className="checkout-stack">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('cod')}
                    className={`checkout-radio-card ${paymentMethod === 'cod' ? 'is-selected' : ''}`}
                  >
                    <RadioDot checked={paymentMethod === 'cod'} />
                    <div className="checkout-radio-text">
                      <strong>Thanh toán khi nhận hàng (COD)</strong>
                      <span>Thanh toán trực tiếp bằng tiền mặt khi nhận bánh.</span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('bank')}
                    className={`checkout-radio-card ${paymentMethod === 'bank' ? 'is-selected' : ''}`}
                  >
                    <RadioDot checked={paymentMethod === 'bank'} />
                    <div className="checkout-radio-text">
                      <strong>Chuyển khoản ngân hàng</strong>
                      <span>Thông tin VietQR hiển thị ngay sau khi xác nhận đơn hàng.</span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('ewallet')}
                    className={`checkout-radio-card ${paymentMethod === 'ewallet' ? 'is-selected' : ''}`}
                  >
                    <RadioDot checked={paymentMethod === 'ewallet'} />
                    <div className="checkout-radio-text">
                      <strong>Thanh toán trực tuyến VNPAY / Ví điện tử</strong>
                      <span>Hỗ trợ thẻ nội địa, quốc tế và quét mã QR ngân hàng.</span>
                    </div>
                  </button>
                </div>
              </section>
            </div>

            {/* Cột phải: Tóm tắt đơn hàng (384px căn thẳng đỉnh với cột trái) */}
            <aside className="checkout-right">
              <div className="checkout-summary-card">
                <h2 className="checkout-summary-card__title">ĐƠN HÀNG CỦA BẠN</h2>

                <div className="checkout-summary-card__meta">
                  <span>{itemCount} sản phẩm</span>
                  <button type="button" onClick={openCart}>
                    Sửa giỏ hàng
                  </button>
                </div>

                <div className="checkout-item-list">
                  {checkoutItems.map((entry) => (
                    <div key={entry.key} className="checkout-item-row">
                      <img src={entry.product.catalogImg} alt={entry.product.fullName} />
                      <div className="checkout-item-row__info">
                        <strong>{entry.product.fullName}</strong>
                        <span>
                          {formatCurrencyVND(entry.unitPrice)} × {entry.quantity}
                        </span>
                        <em>{formatCurrencyVND(entry.unitPrice * entry.quantity)}</em>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="checkout-promo-row">
                  <input
                    type="text"
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value)}
                    placeholder="Mã ưu đãi (BANMOI30, COVIET15)"
                  />
                  <button type="button" onClick={handleApplyPromo}>
                    Áp dụng
                  </button>
                </div>

                <div className="checkout-divider" />

                <div className="checkout-totals">
                  <div className="checkout-totals__row">
                    <span>Tạm tính</span>
                    <strong>{formatCurrencyVND(subtotal)}</strong>
                  </div>
                  <div className="checkout-totals__row">
                    <span>Giao hàng (tạm tính)</span>
                    <strong>{shippingFee === 0 ? 'Miễn phí' : formatCurrencyVND(shippingFee)}</strong>
                  </div>
                  <div className="checkout-totals__row">
                    <span>Giảm giá {appliedVoucher ? `(${appliedVoucher.code})` : ''}</span>
                    <strong>
                      {discountAmount > 0 ? `-${formatCurrencyVND(discountAmount)}` : '0đ'}
                    </strong>
                  </div>
                </div>

                <div className="checkout-divider" />

                <div className="checkout-grand-row">
                  <strong>Tổng cộng</strong>
                  <span className="checkout-grand-amount">{formatCurrencyVND(grandTotal)}</span>
                </div>

                <p className="checkout-shipping-hint">
                  Miễn phí giao hàng cho đơn từ 500.000đ.
                </p>

                <button
                  type="submit"
                  disabled={submitting}
                  className="checkout-submit-btn interactive-pill"
                >
                  {submitting
                    ? 'ĐANG XỬ LÝ ĐƠN...'
                    : `ĐẶT HÀNG • ${formatCurrencyVND(grandTotal)}`}
                </button>

                <p className="checkout-terms-hint">
                  Đặt hàng đồng nghĩa bạn đồng ý với Điều khoản và Chính sách bảo mật của Cổ Việt.
                </p>
              </div>

              <div className="checkout-help-card">
                <div className="checkout-help-card__head">
                  <img src={ASSETS.iconSecurityShield} alt="" className="svg-native" />
                  <strong>Cần hỗ trợ đặt hàng?</strong>
                </div>
                <p>Cổ Việt luôn sẵn sàng tư vấn hộp quà và lịch giao bánh theo yêu cầu.</p>
                <Link to="/lien-he">Xem thông tin liên hệ →</Link>
              </div>
            </aside>
          </form>
        </div>
      </main>

      <Footer marqueeVariant="coviet" subfooterNote="french-motto" />
    </div>
  );
};

/* ==========================================================================
   2. NHẬN TẠI CỬA HÀNG (NODE 1245:5969)
   ========================================================================== */
export const StorePickupPage: React.FC = () => {
  const navigate = useNavigate();
  const { items, openCart, placeOrder, showToast } = useCart();
  const { user } = useAuth();

  const checkoutItems = items.length > 0 ? items : FALLBACK_CHECKOUT_ITEMS;
  const itemCount = checkoutItems.reduce((sum, entry) => sum + entry.quantity, 0);
  const subtotal = checkoutItems.reduce(
    (sum, entry) => sum + entry.unitPrice * entry.quantity,
    0
  );

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [email, setEmail] = useState(user?.email || '');
  const [note, setNote] = useState('');
  const [storeBranch, setStoreBranch] = useState<'trang-tien' | 'pasteur'>('trang-tien');
  const [pickupDate, setPickupDate] = useState<'Hôm nay' | 'Ngày mai'>('Hôm nay');
  const [pickupSlot, setPickupSlot] = useState<'09:00 – 11:00' | '14:00 – 16:00' | '18:00 – 20:00'>('09:00 – 11:00');
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'bank'>('cod');
  const [promoCode, setPromoCode] = useState('');
  const [discountAmount, setDiscountAmount] = useState(0);
  const [appliedCode, setAppliedCode] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      setFullName((p) => p || user.fullName);
      setPhone((p) => p || user.phone);
      setEmail((p) => p || user.email);
    }
  }, [user]);

  const grandTotal = Math.max(0, subtotal - discountAmount);

  const handleApplyPromo = async () => {
    const code = promoCode.trim().toUpperCase();
    if (!code) {
      showToast('Nhập mã NHANTAIQUAY hoặc BANMOI30 để nhận ưu đãi.');
      return;
    }
    try {
      const res = await apiRequest<{ voucher: { code: string; discountAmount: number } }>(
        '/api/vouchers/apply',
        {
          method: 'POST',
          body: JSON.stringify({ code, subtotal, deliveryMethod: 'pickup' }),
        }
      );
      setDiscountAmount(res.voucher.discountAmount);
      setAppliedCode(res.voucher.code);
      showToast(`Đã áp dụng mã ${res.voucher.code}: giảm ${formatCurrencyVND(res.voucher.discountAmount)}!`);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Mã giảm giá không hợp lệ.';
      if (code === 'NHANTAIQUAY') {
        setDiscountAmount(20000);
        setAppliedCode('NHANTAIQUAY');
        showToast('Đã áp dụng mã NHANTAIQUAY: giảm 20.000đ khi nhận tại quầy!');
        return;
      }
      showToast(msg);
    }
  };

  const handleConfirmPickup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim()) {
      showToast('Vui lòng điền họ tên và số điện thoại người ghé nhận bánh.');
      return;
    }
    const storeName =
      storeBranch === 'trang-tien'
        ? 'Cổ Việt — Tràng Tiền (48 Tràng Tiền, Hà Nội)'
        : 'Cổ Việt — Pasteur (128 Pasteur, Quận 1, TP.HCM)';

    setSubmitting(true);
    try {
      await placeOrder({
        items: checkoutItems,
        totalCount: itemCount,
        subtotal,
        shippingFee: 0,
        discount: discountAmount,
        grandTotal,
        deliveryMethod: 'pickup',
        paymentMethod,
        customerName: fullName.trim(),
        customerPhone: phone.trim(),
        customerEmail: email.trim(),
        pickupStoreCode: storeBranch,
        pickupStoreName: storeName,
        pickupDateLabel: pickupDate,
        pickupSlot,
        addressSummary: `${storeName} • ${pickupDate} (${pickupSlot})`,
        voucherCode: appliedCode,
        note: note.trim(),
      });
      showToast('Đã ghi nhận lịch hẹn nhận bánh tại cửa hàng!');
      navigate('/xac-nhan-don-hang');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-shell checkout-page" data-node-id="1245:5969">
      <Header />

      <main className="checkout-main">
        <div className="section-inner-1440">
          <nav className="checkout-breadcrumb" aria-label="Đường dẫn">
            <Link to="/">Trang chủ</Link>
            <span>/</span>
            <button type="button" onClick={openCart} className="checkout-breadcrumb__btn">
              Giỏ hàng
            </button>
            <span>/</span>
            <span>Nhận tại cửa hàng</span>
          </nav>

          <h1 className="checkout-title">NHẬN TẠI CỬA HÀNG</h1>
          <p className="checkout-subtitle">
            Chọn cửa hàng và khung giờ phù hợp. Cổ Việt hẹn gặp bạn tại quầy.
          </p>

          <div className="checkout-steps">
            <div className="checkout-step is-active">
              <span className="checkout-step__num">1</span>
              <span className="checkout-step__label">Giỏ hàng</span>
            </div>
            <img src={ASSETS.iconStepChevronRight} alt="" className="svg-native" />
            <div className="checkout-step is-active">
              <span className="checkout-step__num">2</span>
              <span className="checkout-step__label">Thanh toán</span>
            </div>
            <img src={ASSETS.iconStepChevronRight} alt="" className="svg-native" />
            <div className="checkout-step">
              <span className="checkout-step__num">3</span>
              <span className="checkout-step__label">Hoàn tất</span>
            </div>
          </div>

          <form className="checkout-layout" noValidate onSubmit={handleConfirmPickup}>
            <div className="checkout-left">
              {/* 01 THÔNG TIN NGƯỜI NHẬN */}
              <section className="checkout-card">
                <h2 className="checkout-card__title">01  THÔNG TIN NGƯỜI NHẬN</h2>

                <div className="checkout-row-2">
                  <label className="checkout-field">
                    <span>Họ và tên *</span>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Nhập họ và tên"
                    />
                  </label>

                  <label className="checkout-field">
                    <span>Số điện thoại *</span>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="Nhập số điện thoại"
                    />
                  </label>
                </div>

                <label className="checkout-field">
                  <span>Email</span>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Nhận thông tin xác nhận đơn hàng"
                  />
                </label>

                <label className="checkout-field">
                  <span>Ghi chú đơn hàng (không bắt buộc)</span>
                  <textarea
                    rows={2}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Lời nhắn cho Cổ Việt hoặc lưu ý đóng gói hộp quà"
                  />
                </label>
              </section>

              {/* 02 HÌNH THỨC NHẬN HÀNG */}
              <section className="checkout-card">
                <h2 className="checkout-card__title">02  HÌNH THỨC NHẬN HÀNG</h2>
                <div className="checkout-row-2">
                  <button
                    type="button"
                    onClick={() => navigate('/thanh-toan')}
                    className="checkout-radio-card"
                  >
                    <RadioDot checked={false} />
                    <div className="checkout-radio-text">
                      <strong>Giao tận nơi</strong>
                      <span>Theo địa chỉ của bạn</span>
                    </div>
                  </button>

                  <button
                    type="button"
                    className="checkout-radio-card is-selected"
                  >
                    <RadioDot checked />
                    <div className="checkout-radio-text">
                      <strong>Nhận tại cửa hàng</strong>
                      <span>Chọn cửa hàng phù hợp</span>
                    </div>
                  </button>
                </div>
              </section>

              {/* 03 CỬA HÀNG NHẬN BÁNH */}
              <section className="checkout-card">
                <h2 className="checkout-card__title">03  CỬA HÀNG NHẬN BÁNH</h2>
                <div className="checkout-row-2">
                  <button
                    type="button"
                    onClick={() => setStoreBranch('trang-tien')}
                    className={`checkout-radio-card checkout-radio-card--store ${
                      storeBranch === 'trang-tien' ? 'is-selected' : ''
                    }`}
                  >
                    <RadioDot checked={storeBranch === 'trang-tien'} />
                    <div className="checkout-radio-text">
                      <strong>Cổ Việt — Tràng Tiền</strong>
                      <span>48 Tràng Tiền, Hoàn Kiếm, Hà Nội</span>
                      <span>Giờ mở cửa: 7:00 – 21:30</span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setStoreBranch('pasteur')}
                    className={`checkout-radio-card checkout-radio-card--store ${
                      storeBranch === 'pasteur' ? 'is-selected' : ''
                    }`}
                  >
                    <RadioDot checked={storeBranch === 'pasteur'} />
                    <div className="checkout-radio-text">
                      <strong>Cổ Việt — Pasteur</strong>
                      <span>128 Pasteur, Quận 1, TP.HCM</span>
                      <span>Giờ mở cửa: 7:00 – 21:30</span>
                    </div>
                  </button>
                </div>
              </section>

              {/* 04 THỜI GIAN NHẬN */}
              <section className="checkout-card">
                <h2 className="checkout-card__title">04  THỜI GIAN NHẬN</h2>
                <div className="checkout-row-2">
                  <button
                    type="button"
                    onClick={() => setPickupDate('Hôm nay')}
                    className={`checkout-radio-card ${pickupDate === 'Hôm nay' ? 'is-selected' : ''}`}
                  >
                    <RadioDot checked={pickupDate === 'Hôm nay'} />
                    <div className="checkout-radio-text">
                      <strong>Hôm nay</strong>
                      <span>Trong giờ mở cửa</span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPickupDate('Ngày mai')}
                    className={`checkout-radio-card ${pickupDate === 'Ngày mai' ? 'is-selected' : ''}`}
                  >
                    <RadioDot checked={pickupDate === 'Ngày mai'} />
                    <div className="checkout-radio-text">
                      <strong>Ngày mai</strong>
                      <span>Trong giờ mở cửa</span>
                    </div>
                  </button>
                </div>

                <p className="checkout-slot-heading">
                  Khung giờ nhận dự kiến — cửa hàng sẽ xác nhận
                </p>
                <div className="checkout-row-3">
                  {(['09:00 – 11:00', '14:00 – 16:00', '18:00 – 20:00'] as const).map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setPickupSlot(slot)}
                      className={`checkout-radio-card checkout-radio-card--compact ${
                        pickupSlot === slot ? 'is-selected' : ''
                      }`}
                    >
                      <RadioDot checked={pickupSlot === slot} />
                      <div className="checkout-radio-text">
                        <strong>{slot}</strong>
                      </div>
                    </button>
                  ))}
                </div>
              </section>

              {/* 05 PHƯƠNG THỨC THANH TOÁN */}
              <section className="checkout-card">
                <h2 className="checkout-card__title">05  PHƯƠNG THỨC THANH TOÁN</h2>
                <div className="checkout-stack">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('cod')}
                    className={`checkout-radio-card ${paymentMethod === 'cod' ? 'is-selected' : ''}`}
                  >
                    <RadioDot checked={paymentMethod === 'cod'} />
                    <div className="checkout-radio-text">
                      <strong>Thanh toán trực tiếp tại quầy</strong>
                      <span>Thanh toán tiền mặt hoặc thẻ khi bạn ghé cửa hàng nhận bánh.</span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('bank')}
                    className={`checkout-radio-card ${paymentMethod === 'bank' ? 'is-selected' : ''}`}
                  >
                    <RadioDot checked={paymentMethod === 'bank'} />
                    <div className="checkout-radio-text">
                      <strong>Chuyển khoản giữ bánh trước</strong>
                      <span>Quầy bánh chuẩn bị sẵn hộp quà để bạn ghé nhận nhanh chóng.</span>
                    </div>
                  </button>
                </div>
              </section>
            </div>

            {/* Cột phải: Tóm tắt đơn nhận tại quầy (384px) */}
            <aside className="checkout-right">
              <div className="checkout-summary-card">
                <h2 className="checkout-summary-card__title">ĐƠN HÀNG CỦA BẠN</h2>

                <div className="checkout-summary-card__meta">
                  <span>{itemCount} sản phẩm</span>
                  <button type="button" onClick={openCart}>
                    Sửa giỏ hàng
                  </button>
                </div>

                <div className="checkout-item-list">
                  {checkoutItems.map((entry) => (
                    <div key={entry.key} className="checkout-item-row">
                      <img src={entry.product.catalogImg} alt={entry.product.fullName} />
                      <div className="checkout-item-row__info">
                        <strong>{entry.product.fullName}</strong>
                        <span>
                          {formatCurrencyVND(entry.unitPrice)} × {entry.quantity}
                        </span>
                        <em>{formatCurrencyVND(entry.unitPrice * entry.quantity)}</em>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="checkout-promo-row">
                  <input
                    type="text"
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value)}
                    placeholder="Nhập mã (vd: NHANTAIQUAY)"
                  />
                  <button type="button" onClick={handleApplyPromo}>
                    Áp dụng
                  </button>
                </div>

                <div className="checkout-divider" />

                <div className="checkout-totals">
                  <div className="checkout-totals__row">
                    <span>Tạm tính</span>
                    <strong>{formatCurrencyVND(subtotal)}</strong>
                  </div>
                  <div className="checkout-totals__row">
                    <span>Nhận tại cửa hàng</span>
                    <strong>Miễn phí (0đ)</strong>
                  </div>
                  <div className="checkout-totals__row">
                    <span>Giảm giá {appliedCode ? `(${appliedCode})` : ''}</span>
                    <strong>
                      {discountAmount > 0 ? `-${formatCurrencyVND(discountAmount)}` : '0đ'}
                    </strong>
                  </div>
                </div>

                <div className="checkout-divider" />

                <div className="checkout-grand-row">
                  <strong>Tổng cộng</strong>
                  <span className="checkout-grand-amount">{formatCurrencyVND(grandTotal)}</span>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="checkout-submit-btn interactive-pill"
                >
                  {submitting
                    ? 'ĐANG GỬI YÊU CẦU...'
                    : `ĐẶT HẸN NHẬN BÁNH • ${formatCurrencyVND(grandTotal)}`}
                </button>

                <p className="checkout-terms-hint">
                  Cửa hàng sẽ giữ bánh tươi mới đúng khung giờ {pickupSlot} ({pickupDate}).
                </p>
              </div>
            </aside>
          </form>
        </div>
      </main>

      <Footer marqueeVariant="coviet" subfooterNote="french-motto" />
    </div>
  );
};

/* ==========================================================================
   3. XÁC NHẬN ĐƠN HÀNG — CHỜ XÁC NHẬN (NODE 1245:6148)
   ========================================================================== */
export const OrderPendingPage: React.FC = () => {
  const { lastOrder } = useCart();

  return (
    <div className="page-shell checkout-page" data-node-id="1245:6148">
      <Header overrideCartCount={0} />

      <main className="checkout-main">
        <div className="section-inner-1440">
          <nav className="checkout-breadcrumb" aria-label="Đường dẫn">
            <Link to="/">Trang chủ</Link>
            <span>/</span>
            <Link to="/thanh-toan">Thanh toán</Link>
            <span>/</span>
            <span>Xác nhận đơn</span>
          </nav>

          <h1 className="checkout-title">ĐƠN HÀNG ĐÃ ĐƯỢC GHI NHẬN</h1>
          <p className="checkout-subtitle">
            Mã đơn: <strong>#{lastOrder.orderCode}</strong> &nbsp;•&nbsp; Cửa hàng sẽ liên hệ xác nhận
            yêu cầu của bạn.
          </p>

          <div className="checkout-steps">
            <div className="checkout-step is-active">
              <span className="checkout-step__num">1</span>
              <span className="checkout-step__label">Giỏ hàng</span>
            </div>
            <img src={ASSETS.iconStepChevronRight} alt="" className="svg-native" />
            <div className="checkout-step is-active">
              <span className="checkout-step__num">2</span>
              <span className="checkout-step__label">Thanh toán</span>
            </div>
            <img src={ASSETS.iconStepChevronRight} alt="" className="svg-native" />
            <div className="checkout-step is-active">
              <span className="checkout-step__num">3</span>
              <span className="checkout-step__label">Hoàn tất</span>
            </div>
          </div>

          <div className="checkout-layout">
            <div className="checkout-left">
              <section className="checkout-card">
                <h2 className="checkout-card__title">THÔNG TIN NHẬN BÁNH</h2>
                <div className="pending-kv-grid">
                  <div className="pending-kv-row">
                    <span>Người nhận</span>
                    <strong>
                      {lastOrder.customerName} • {lastOrder.customerPhone}
                    </strong>
                  </div>
                  <div className="pending-kv-row">
                    <span>Hình thức nhận</span>
                    <strong>
                      {lastOrder.deliveryMethod === 'pickup' ? 'Nhận tại cửa hàng' : 'Giao tận nơi'}
                    </strong>
                  </div>
                  <div className="pending-kv-row">
                    <span>Chi tiết điểm nhận</span>
                    <strong>{lastOrder.addressSummary}</strong>
                  </div>
                </div>
                <p className="checkout-shipping-hint">
                  Cổ Việt sẽ liên hệ xác nhận thông tin và thời gian chuẩn bị mẻ bánh tươi mới trước
                  khi giao hoặc hẹn nhận tại quầy.
                </p>
              </section>

              <section className="checkout-card">
                <h2 className="checkout-card__title">PHƯƠNG THỨC THANH TOÁN</h2>
                <p className="pending-pay-method">
                  {lastOrder.paymentMethod === 'bank'
                    ? 'Chuyển khoản ngân hàng'
                    : lastOrder.paymentMethod === 'ewallet'
                      ? 'Thanh toán trực tuyến VNPAY'
                      : 'Thanh toán khi nhận bánh (COD)'}
                </p>
                <p className="pending-pay-badge">Trạng thái: Chờ xác nhận</p>
                <p className="checkout-shipping-hint">
                  Bạn có thể kiểm tra tiến độ xử lý đơn trực tiếp trong mục Đơn hàng của tôi.
                </p>
              </section>

              <div className="success-actions success-actions--left">
                <Link to="/tai-khoan/don-hang" className="success-btn-primary interactive-pill">
                  THEO DÕI ĐƠN HÀNG
                </Link>
                <Link to="/san-pham" className="success-btn-outline interactive-pill">
                  TIẾP TỤC MUA BÁNH
                </Link>
              </div>
            </div>

            <aside className="checkout-right">
              <div className="checkout-summary-card">
                <h2 className="checkout-summary-card__title">ĐƠN HÀNG CỦA BẠN</h2>
                <p className="success-summary-count">{lastOrder.totalCount} sản phẩm</p>

                <div className="checkout-item-list">
                  {lastOrder.items.map((entry) => (
                    <div key={entry.key} className="checkout-item-row">
                      <img src={entry.product.catalogImg} alt={entry.product.fullName} />
                      <div className="checkout-item-row__info">
                        <strong>{entry.product.fullName}</strong>
                        <span>
                          {formatCurrencyVND(entry.unitPrice)} × {entry.quantity}
                        </span>
                        <em>{formatCurrencyVND(entry.unitPrice * entry.quantity)}</em>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="checkout-divider" />

                <div className="checkout-totals">
                  <div className="checkout-totals__row">
                    <span>Tạm tính</span>
                    <strong>{formatCurrencyVND(lastOrder.subtotal)}</strong>
                  </div>
                  <div className="checkout-totals__row">
                    <span>Phí giao hàng</span>
                    <strong>{formatCurrencyVND(lastOrder.shippingFee)}</strong>
                  </div>
                  <div className="checkout-totals__row">
                    <span>Giảm giá</span>
                    <strong>
                      {lastOrder.discount > 0 ? `-${formatCurrencyVND(lastOrder.discount)}` : '0đ'}
                    </strong>
                  </div>
                </div>

                <div className="checkout-divider" />

                <div className="checkout-grand-row">
                  <strong>Tổng dự kiến</strong>
                  <span className="checkout-grand-amount">
                    {formatCurrencyVND(lastOrder.grandTotal)}
                  </span>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </main>

      <Footer marqueeVariant="coviet" subfooterNote="french-motto" />
    </div>
  );
};

/* ==========================================================================
   4. HOÀN TẤT — ĐẶT HÀNG THÀNH CÔNG (NODE 1245:4387)
   ========================================================================== */
export const OrderSuccessPage: React.FC = () => {
  const { lastOrder } = useCart();

  return (
    <div className="page-shell checkout-page" data-node-id="1245:4387">
      <Header overrideCartCount={0} />

      <main className="checkout-main">
        <div className="section-inner-1440">
          <nav className="checkout-breadcrumb" aria-label="Đường dẫn">
            <Link to="/">Trang chủ</Link>
            <span>/</span>
            <Link to="/thanh-toan">Thanh toán</Link>
            <span>/</span>
            <span>Hoàn tất</span>
          </nav>

          <div className="checkout-steps checkout-steps--success">
            <div className="checkout-step is-active">
              <span className="checkout-step__num">1</span>
              <span className="checkout-step__label">Giỏ hàng</span>
            </div>
            <img src={ASSETS.iconStepChevronRight} alt="" className="svg-native" />
            <div className="checkout-step is-active">
              <span className="checkout-step__num">2</span>
              <span className="checkout-step__label">Thanh toán</span>
            </div>
            <img src={ASSETS.iconStepChevronRight} alt="" className="svg-native" />
            <div className="checkout-step is-active">
              <span className="checkout-step__num">3</span>
              <span className="checkout-step__label">Hoàn tất</span>
            </div>
          </div>

          <section className="success-hero-card">
            <img
              src={ASSETS.iconOrderSuccessCheck}
              alt="Đơn hàng đã ghi nhận"
              className="success-hero-card__icon svg-native"
            />
            <h1>ĐẶT HÀNG THÀNH CÔNG!</h1>
            <p className="success-hero-card__desc">
              Cảm ơn bạn đã chọn Cổ Việt!
              <br />
              Đơn hàng đã được lưu trên hệ thống và đang chờ cửa hàng xác nhận.
            </p>
            <p className="success-hero-card__code">
              Mã đơn hàng: #{lastOrder.orderCode} &nbsp;•&nbsp; Chờ xác nhận
            </p>
          </section>

          {/* Lưới 2 cột dưới căn thẳng 1200px (792px + 24px + 384px = 1200px) */}
          <div className="checkout-layout">
            <div className="checkout-left">
              <section className="checkout-card">
                <h2 className="checkout-card__title">GIAO HÀNG &amp; THANH TOÁN</h2>

                <div className="success-info-row">
                  <img src={ASSETS.iconDeliveryTruck} alt="" className="svg-native" />
                  <div>
                    <strong>
                      {lastOrder.deliveryMethod === 'pickup'
                        ? 'Nhận tại cửa hàng'
                        : 'Giao tận nơi'}
                    </strong>
                    <p>
                      {lastOrder.customerName} ({lastOrder.customerPhone}) —{' '}
                      {lastOrder.addressSummary}
                    </p>
                  </div>
                </div>

                <div className="checkout-divider" />

                <div className="success-info-row">
                  <div className="success-lock-wrap">
                    <img src={ASSETS.iconLockCheck} alt="" className="svg-native" />
                  </div>
                  <div>
                    <strong>
                      {lastOrder.paymentMethod === 'bank'
                        ? 'Chuyển khoản ngân hàng'
                        : lastOrder.paymentMethod === 'ewallet'
                          ? 'Thanh toán trực tuyến VNPAY'
                          : 'Thanh toán khi nhận hàng (COD)'}
                    </strong>
                    <p>
                      Chưa thanh toán • Tổng thanh toán {formatCurrencyVND(lastOrder.grandTotal)}
                    </p>
                  </div>
                </div>
              </section>

              <section className="checkout-card">
                <h2 className="checkout-card__title">TIẾP THEO LÀ GÌ?</h2>

                <div className="success-step-item">
                  <span className="success-step-item__num">01</span>
                  <div>
                    <strong>Cổ Việt xác nhận đơn hàng</strong>
                    <p>Cửa hàng liên hệ để kiểm tra thông tin người nhận và giờ giao bánh.</p>
                  </div>
                </div>

                <div className="success-step-item">
                  <span className="success-step-item__num">02</span>
                  <div>
                    <strong>Chuẩn bị bánh tươi &amp; trao đến bạn</strong>
                    <p>Bánh được đóng gói chỉn chu ngay sau khi đơn được xác nhận.</p>
                  </div>
                </div>
              </section>
            </div>

            <aside className="checkout-right">
              <div className="checkout-summary-card">
                <h2 className="checkout-summary-card__title">ĐƠN HÀNG CỦA BẠN</h2>
                <p className="success-summary-count">{lastOrder.totalCount} sản phẩm</p>

                <div className="checkout-item-list">
                  {lastOrder.items.map((entry) => (
                    <div key={entry.key} className="checkout-item-row">
                      <img src={entry.product.catalogImg} alt={entry.product.fullName} />
                      <div className="checkout-item-row__info">
                        <strong>{entry.product.fullName}</strong>
                        <span>
                          {formatCurrencyVND(entry.unitPrice)} × {entry.quantity}
                        </span>
                        <em>{formatCurrencyVND(entry.unitPrice * entry.quantity)}</em>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="checkout-divider" />

                <div className="checkout-totals">
                  <div className="checkout-totals__row">
                    <span>Tạm tính</span>
                    <strong>{formatCurrencyVND(lastOrder.subtotal)}</strong>
                  </div>
                  <div className="checkout-totals__row">
                    <span>Giao hàng</span>
                    <strong>{formatCurrencyVND(lastOrder.shippingFee)}</strong>
                  </div>
                  <div className="checkout-totals__row">
                    <span>Giảm giá</span>
                    <strong>
                      {lastOrder.discount > 0 ? `-${formatCurrencyVND(lastOrder.discount)}` : '0đ'}
                    </strong>
                  </div>
                </div>

                <div className="checkout-divider" />

                <div className="checkout-grand-row">
                  <strong>Tổng dự kiến</strong>
                  <span className="checkout-grand-amount">
                    {formatCurrencyVND(lastOrder.grandTotal)}
                  </span>
                </div>
              </div>
            </aside>
          </div>

          <div className="success-actions">
            <Link to="/tai-khoan/don-hang" className="success-btn-primary interactive-pill">
              XEM ĐƠN HÀNG CỦA TÔI
            </Link>
            <Link to="/xac-nhan-don-hang" className="success-btn-outline interactive-pill">
              CHI TIẾT XÁC NHẬN ĐƠN
            </Link>
            <Link to="/san-pham" className="success-btn-outline interactive-pill">
              TIẾP TỤC MUA SẮM
            </Link>
          </div>

          <p className="success-support-footnote">
            Cần hỗ trợ? <Link to="/lien-he">Liên hệ Cổ Việt</Link> để được tư vấn ngay.
          </p>
        </div>
      </main>

      <Footer marqueeVariant="coviet" subfooterNote="french-motto" />
    </div>
  );
};
