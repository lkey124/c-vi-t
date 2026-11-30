import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { ASSETS } from '../data/assets';
import { PRODUCTS, formatCurrencyVND } from '../data/products';
import { useCart, CartEntry } from '../context/CartContext';
import './CheckoutPages.css';

const FALLBACK_CHECKOUT_ITEMS: CartEntry[] = [
  {
    key: `${PRODUCTS[0].id}__1 CÁI`,
    product: PRODUCTS[0],
    packLabel: '1 CÁI',
    unitPrice: PRODUCTS[0].price,
    quantity: 2,
  },
  {
    key: `${PRODUCTS[1].id}__1 CÁI`,
    product: PRODUCTS[1],
    packLabel: '1 CÁI',
    unitPrice: PRODUCTS[1].price,
    quantity: 1,
  },
];

/* ==========================================================================
   1. THANH TOÁN (NODE 1203:5412)
   ========================================================================== */
export const CheckoutPage: React.FC = () => {
  const navigate = useNavigate();
  const { items, openCart, placeOrder, showToast } = useCart();

  const checkoutItems = items.length > 0 ? items : FALLBACK_CHECKOUT_ITEMS;
  const itemCount = checkoutItems.reduce((sum, entry) => sum + entry.quantity, 0);
  const subtotal = checkoutItems.reduce(
    (sum, entry) => sum + entry.unitPrice * entry.quantity,
    0
  );

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [province, setProvince] = useState('');
  const [ward, setWard] = useState('');
  const [address, setAddress] = useState('');
  const [note, setNote] = useState('');
  const [deliveryMethod, setDeliveryMethod] = useState<'delivery' | 'pickup'>('delivery');
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'bank'>('cod');
  const [promoCode, setPromoCode] = useState('');
  const [discountRate, setDiscountRate] = useState(0);

  const shippingFee = deliveryMethod === 'delivery' ? 30000 : 0;
  const discountAmount = Math.round(subtotal * discountRate);
  const grandTotal = Math.max(0, subtotal + shippingFee - discountAmount);

  const handleApplyPromo = () => {
    const code = promoCode.trim().toUpperCase();
    if (code === 'COVIET15' || code === 'ECLERO15') {
      setDiscountRate(0.15);
      showToast('Áp dụng thành công mã ưu đãi giảm 15%!');
    } else if (!code) {
      showToast('Vui lòng nhập mã giảm giá (ví dụ: COVIET15).');
    } else {
      showToast('Mã giảm giá không hợp lệ. Hãy thử mã COVIET15.');
    }
  };

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    placeOrder({
      items: checkoutItems,
      totalCount: itemCount,
      subtotal,
      shippingFee,
      discount: discountAmount,
      grandTotal,
      deliveryMethod,
      paymentMethod,
      customerName: fullName.trim() || 'Khách hàng Cổ Việt',
      customerPhone: phone.trim(),
      addressSummary:
        deliveryMethod === 'pickup'
          ? 'Nhận trực tiếp tại cửa hàng Cổ Việt'
          : [address.trim(), ward, province].filter(Boolean).join(', '),
    });
    showToast('Đặt hàng thành công! Đơn hàng của bạn đã được ghi nhận.');
    navigate('/dat-hang-thanh-cong');
  };

  return (
    <div className="page-shell checkout-page" data-node-id="1203:5412">
      <Header />

      <main className="checkout-main" data-node-id="1203:6449">
        <div className="section-inner-1440">
          {/* Đường dẫn */}
          <nav className="checkout-breadcrumb" aria-label="Đường dẫn" data-node-id="1203:7552">
            <Link to="/">Trang chủ</Link>
            <span>/</span>
            <button type="button" onClick={openCart} className="checkout-breadcrumb__btn">
              Giỏ hàng
            </button>
            <span>/</span>
            <span>Thanh toán</span>
          </nav>

          {/* Tiêu đề & Tiến trình 3 bước */}
          <h1 className="checkout-title" data-node-id="1203:7553">
            THANH TOÁN
          </h1>
          <p className="checkout-subtitle" data-node-id="1203:7554">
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

          <form className="checkout-layout" noValidate onSubmit={handlePlaceOrder}>
            {/* Cột trái (640px) */}
            <div className="checkout-left">
              {/* Đăng nhập nhanh (1203:7546) */}
              <div className="checkout-login-bar" data-node-id="1203:7546">
                <span>Bạn đã có tài khoản Cổ Việt?</span>
                <Link to="/dang-nhap">Đăng nhập</Link>
              </div>

              {/* 01 THÔNG TIN NHẬN HÀNG (1203:7547) */}
              <section className="checkout-card" data-node-id="1203:7547">
                <h2 className="checkout-card__title">01  THÔNG TIN NHẬN HÀNG</h2>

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
                        <option value="">Chọn tỉnh / thành phố</option>
                        <option value="TP. Hồ Chí Minh">TP. Hồ Chí Minh</option>
                        <option value="Hà Nội">Hà Nội</option>
                        <option value="Đà Nẵng">Đà Nẵng</option>
                      </select>
                      <img src={ASSETS.iconSelectChevronDown} alt="" className="svg-native" />
                    </div>
                  </label>

                  <label className="checkout-field">
                    <span>Phường / Xã *</span>
                    <div className="checkout-select-wrap">
                      <select value={ward} onChange={(e) => setWard(e.target.value)}>
                        <option value="">Chọn phường / xã</option>
                        <option value="Phường Bến Nghé, Quận 1">Phường Bến Nghé, Quận 1</option>
                        <option value="Phường Tràng Tiền, Hoàn Kiếm">
                          Phường Tràng Tiền, Hoàn Kiếm
                        </option>
                        <option value="Phường Thảo Điền">Phường Thảo Điền</option>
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
                    placeholder="Lời nhắn cho Cổ Việt hoặc lưu ý khi giao hàng"
                  />
                </label>
              </section>

              {/* 02 HÌNH THỨC NHẬN HÀNG (1203:7548) */}
              <section className="checkout-card" data-node-id="1203:7548">
                <h2 className="checkout-card__title">02  HÌNH THỨC NHẬN HÀNG</h2>

                <div className="checkout-row-2">
                  <button
                    type="button"
                    onClick={() => setDeliveryMethod('delivery')}
                    className={`checkout-radio-card ${
                      deliveryMethod === 'delivery' ? 'is-selected' : ''
                    }`}
                  >
                    <span className="checkout-radio-icon">
                      {deliveryMethod === 'delivery' ? (
                        <>
                          <img src={ASSETS.iconRadioCheckedRing} alt="" className="svg-native" />
                          <img
                            src={ASSETS.iconRadioCheckedDot}
                            alt=""
                            className="svg-native checkout-radio-dot"
                          />
                        </>
                      ) : (
                        <img src={ASSETS.iconRadioUnchecked} alt="" className="svg-native" />
                      )}
                    </span>
                    <div className="checkout-radio-text">
                      <strong>Giao tận nơi</strong>
                      <span>Theo địa chỉ của bạn</span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setDeliveryMethod('pickup')}
                    className={`checkout-radio-card ${
                      deliveryMethod === 'pickup' ? 'is-selected' : ''
                    }`}
                  >
                    <span className="checkout-radio-icon">
                      {deliveryMethod === 'pickup' ? (
                        <>
                          <img src={ASSETS.iconRadioCheckedRing} alt="" className="svg-native" />
                          <img
                            src={ASSETS.iconRadioCheckedDot}
                            alt=""
                            className="svg-native checkout-radio-dot"
                          />
                        </>
                      ) : (
                        <img src={ASSETS.iconRadioUnchecked} alt="" className="svg-native" />
                      )}
                    </span>
                    <div className="checkout-radio-text">
                      <strong>Nhận tại cửa hàng</strong>
                      <span>Chọn cửa hàng phù hợp</span>
                    </div>
                  </button>
                </div>
              </section>

              {/* 03 PHƯƠNG THỨC THANH TOÁN (1203:7549) */}
              <section className="checkout-card" data-node-id="1203:7549">
                <h2 className="checkout-card__title">03  PHƯƠNG THỨC THANH TOÁN</h2>

                <div className="checkout-stack">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('cod')}
                    className={`checkout-radio-card ${
                      paymentMethod === 'cod' ? 'is-selected' : ''
                    }`}
                  >
                    <span className="checkout-radio-icon">
                      {paymentMethod === 'cod' ? (
                        <>
                          <img src={ASSETS.iconRadioCheckedRing} alt="" className="svg-native" />
                          <img
                            src={ASSETS.iconRadioCheckedDot}
                            alt=""
                            className="svg-native checkout-radio-dot"
                          />
                        </>
                      ) : (
                        <img src={ASSETS.iconRadioUnchecked} alt="" className="svg-native" />
                      )}
                    </span>
                    <div className="checkout-radio-text">
                      <strong>Thanh toán khi nhận hàng (COD)</strong>
                      <span>Thanh toán trực tiếp cho nhân viên giao hàng.</span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('bank')}
                    className={`checkout-radio-card ${
                      paymentMethod === 'bank' ? 'is-selected' : ''
                    }`}
                  >
                    <span className="checkout-radio-icon">
                      {paymentMethod === 'bank' ? (
                        <>
                          <img src={ASSETS.iconRadioCheckedRing} alt="" className="svg-native" />
                          <img
                            src={ASSETS.iconRadioCheckedDot}
                            alt=""
                            className="svg-native checkout-radio-dot"
                          />
                        </>
                      ) : (
                        <img src={ASSETS.iconRadioUnchecked} alt="" className="svg-native" />
                      )}
                    </span>
                    <div className="checkout-radio-text">
                      <strong>Chuyển khoản ngân hàng</strong>
                      <span>Thông tin chuyển khoản hiển thị sau khi đặt hàng.</span>
                    </div>
                  </button>
                </div>
              </section>
            </div>

            {/* Cột phải: Tóm tắt đơn hàng (376px) */}
            <aside className="checkout-right">
              <div className="checkout-summary-card" data-node-id="1203:7550">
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
                    placeholder="Nhập mã giảm giá"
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
                    <strong>{formatCurrencyVND(shippingFee)}</strong>
                  </div>
                  <div className="checkout-totals__row">
                    <span>Giảm giá</span>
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
                  Phí giao hàng sẽ cập nhật theo địa chỉ
                  <br />
                  nhận hàng của bạn.
                </p>

                <button type="submit" className="checkout-submit-btn interactive-pill">
                  ĐẶT HÀNG • {formatCurrencyVND(grandTotal)}
                </button>

                <p className="checkout-terms-hint">
                  Đặt hàng đồng nghĩa bạn đồng ý với
                  <br />
                  Điều khoản và Chính sách bảo mật.
                </p>
              </div>

              {/* Hỗ trợ đặt hàng (1203:7551) */}
              <div className="checkout-help-card" data-node-id="1203:7551">
                <div className="checkout-help-card__head">
                  <img src={ASSETS.iconSecurityShield} alt="" className="svg-native" />
                  <strong>Cần hỗ trợ đặt hàng?</strong>
                </div>
                <p>Cổ Việt luôn sẵn sàng tư vấn cho bạn.</p>
                <Link to="/lien-he">Xem thông tin liên hệ</Link>
              </div>
            </aside>
          </form>
        </div>
      </main>

      <Footer marqueeVariant="products" subfooterNote="french-motto" />
    </div>
  );
};

/* ==========================================================================
   2. HOÀN TẤT — ĐẶT HÀNG THÀNH CÔNG (NODE 1203:7654)
   ========================================================================== */
export const OrderSuccessPage: React.FC = () => {
  const { lastOrder } = useCart();

  return (
    <div className="page-shell checkout-page" data-node-id="1203:7654">
      <Header overrideCartCount={0} />

      <main className="checkout-main" data-node-id="1203:8691">
        <div className="section-inner-1440">
          <nav className="checkout-breadcrumb" aria-label="Đường dẫn" data-node-id="1203:9792">
            <Link to="/">Trang chủ</Link>
            <span>/</span>
            <Link to="/thanh-toan">Thanh toán</Link>
            <span>/</span>
            <span>Hoàn tất</span>
          </nav>

          {/* Tiến trình 3 bước hoàn tất */}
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

          {/* Khối Đặt hàng thành công (1203:9788) */}
          <section className="success-hero-card" data-node-id="1203:9788">
            <img
              src={ASSETS.iconOrderSuccessCheck}
              alt="Đơn hàng đã ghi nhận"
              className="success-hero-card__icon svg-native"
            />
            <h1>ĐẶT HÀNG THÀNH CÔNG!</h1>
            <p className="success-hero-card__desc">
              Cảm ơn bạn đã chọn Cổ Việt!
              <br />
              Đơn hàng đã được ghi nhận và đang chờ cửa hàng xác nhận.
            </p>
            <p className="success-hero-card__code">
              Mã đơn minh họa: {lastOrder.orderCode}  •  Chờ xác nhận
            </p>
          </section>

          {/* Lưới 2 cột dưới (616px + 24px + 400px = 1040px) */}
          <div className="success-grid">
            <div className="success-left-col">
              {/* Giao hàng và thanh toán (1203:9789) */}
              <section className="checkout-card success-info-card" data-node-id="1203:9789">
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
                      Thông tin người nhận theo đơn đặt hàng.
                      <br />
                      Cổ Việt sẽ liên hệ để xác nhận địa chỉ và phí giao hàng.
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
                        : 'Thanh toán khi nhận hàng (COD)'}
                    </strong>
                    <p>
                      Chưa thanh toán • Tổng dự kiến {formatCurrencyVND(lastOrder.grandTotal)}
                    </p>
                  </div>
                </div>
              </section>

              {/* Các bước tiếp theo (1203:9790) */}
              <section className="checkout-card success-next-card" data-node-id="1203:9790">
                <h2 className="checkout-card__title">TIẾP THEO LÀ GÌ?</h2>

                <div className="success-step-item">
                  <span className="success-step-item__num">01</span>
                  <div>
                    <strong>Cổ Việt xác nhận đơn hàng</strong>
                    <p>Cửa hàng liên hệ để kiểm tra thông tin nhận hàng.</p>
                  </div>
                </div>

                <div className="success-step-item">
                  <span className="success-step-item__num">02</span>
                  <div>
                    <strong>Chuẩn bị bánh &amp; giao đến bạn</strong>
                    <p>Bánh được chuẩn bị sau khi đơn hàng được xác nhận.</p>
                  </div>
                </div>
              </section>
            </div>

            {/* Đơn hàng của bạn (1203:9791) */}
            <aside className="checkout-summary-card success-summary-card" data-node-id="1203:9791">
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
                  <span>Giao hàng (tạm tính)</span>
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
            </aside>
          </div>

          {/* Cụm nút hành động cuối trang */}
          <div className="success-actions">
            <Link to="/san-pham" className="success-btn-primary interactive-pill">
              TIẾP TỤC MUA SẮM
            </Link>
            <Link to="/" className="success-btn-outline interactive-pill">
              VỀ TRANG CHỦ
            </Link>
          </div>

          <p className="success-support-footnote">
            Cần hỗ trợ? <Link to="/lien-he">Liên hệ Cổ Việt</Link> để được tư vấn.
          </p>
        </div>
      </main>

      <Footer marqueeVariant="products" subfooterNote="french-motto" />
    </div>
  );
};
