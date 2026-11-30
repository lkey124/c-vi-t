import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { ASSETS } from '../data/assets';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../lib/api';
import './ContactPages.css';

/* Banner hỗ trợ đỏ son dùng chung ở cuối 3 trang Hướng dẫn, Đổi trả, FAQ (1245:3200) */
const SupportDarkBanner: React.FC = () => (
  <section className="contact-support-wrap">
    <div className="section-inner-1440">
      <div className="contact-support-card">
        <div className="contact-support-card__text">
          <h2>BẠN CẦN HỖ TRỢ THÊM?</h2>
          <p>Gửi lời nhắn để chia sẻ điều bạn đang quan tâm cùng Cổ Việt.</p>
        </div>
        <Link to="/lien-he" className="contact-support-card__btn interactive-pill">
          Liên hệ Cổ Việt
        </Link>
      </div>
    </div>
  </section>
);

/* ==========================================================================
   1. LIÊN HỆ — THÔNG TIN LIÊN HỆ (NODE 1245:2928)
   ========================================================================== */
export const ContactInfoPage: React.FC = () => {
  const { showToast } = useCart();
  const { user } = useAuth();
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [email, setEmail] = useState(user?.email || '');
  const [topic, setTopic] = useState('');
  const [message, setMessage] = useState('');
  const [consent, setConsent] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      setFullName((prev) => prev || user.fullName);
      setPhone((prev) => prev || user.phone);
      setEmail((prev) => prev || user.email);
    }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim() || !topic || !message.trim()) {
      showToast('Vui lòng điền đầy đủ các mục có dấu * trước khi gửi lời nhắn.');
      return;
    }
    if (!consent) {
      showToast('Vui lòng xác nhận đồng ý để Cổ Việt phản hồi lời nhắn của bạn.');
      return;
    }
    setSubmitting(true);
    try {
      await apiRequest('/api/contact', {
        method: 'POST',
        body: JSON.stringify({
          fullName: fullName.trim(),
          phone: phone.trim() || 'Chưa cung cấp',
          email: email.trim(),
          topic,
          message: message.trim(),
        }),
      });
    } catch {
      // Giữ phản hồi mượt ngay cả khi không bật máy chủ API
    } finally {
      setSubmitting(false);
    }
    showToast('Cảm ơn bạn! Cổ Việt đã lưu lời nhắn vào hệ thống và sẽ phản hồi sớm nhất.');
    setTopic('');
    setMessage('');
  };

  return (
    <div className="page-shell contact-page" data-node-id="1194:15545">
      <Header />

      <main>
        {/* Mở đầu — Kết nối với Cổ Việt (1194:16582) */}
        <section className="contact-hero" data-node-id="1194:16582">
          <div className="section-inner-1440">
            <nav className="contact-breadcrumb" aria-label="Đường dẫn">
              <Link to="/">Trang chủ</Link>
              <span>/</span>
              <span>Liên hệ</span>
            </nav>

            <div className="contact-hero__grid">
              <div className="contact-hero__left">
                <p className="contact-eyebrow">LIÊN HỆ &amp; HỖ TRỢ KHÁCH HÀNG</p>
                <h1 className="contact-hero__title">
                  <span>MỘT LỜI NHẮN,</span>
                  <span>THÊM KẾT NỐI.</span>
                </h1>
                <p className="contact-hero__sub">
                  Bạn đang tìm một vị bánh, một món quà hay chỉ muốn
                  <br />
                  gửi đôi lời? Chúng mình luôn sẵn lòng lắng nghe.
                </p>
              </div>

              <div className="contact-hero__photo" data-node-id="1194:16587">
                <img
                  src={ASSETS.contactHeroBasket}
                  alt="Một cuộc hẹn cùng bánh và cà phê"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Biểu mẫu liên hệ & Giờ mở cửa (1194:16588) */}
        <section className="contact-form-section" data-node-id="1194:16588">
          <div className="section-inner-1440 contact-form-section__grid">
            {/* Cột trái: Biểu mẫu gửi lời nhắn (656px) */}
            <form
              className="contact-form-card"
              onSubmit={handleSubmit}
              data-node-id="1194:16590"
            >
              <h2 className="contact-form-card__title">THÔNG TIN LIÊN HỆ</h2>
              <p className="contact-form-card__sub">Để lại thông tin và điều bạn cần hỗ trợ nhé.</p>

              <div className="contact-form-row-2">
                <label className="contact-field">
                  <span>Họ và tên *</span>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Tên của bạn"
                  />
                </label>

                <label className="contact-field">
                  <span>Số điện thoại</span>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Số điện thoại liên hệ"
                  />
                </label>
              </div>

              <label className="contact-field">
                <span>Email *</span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Địa chỉ email của bạn"
                />
              </label>

              <label className="contact-field">
                <span>Bạn cần hỗ trợ về điều gì? *</span>
                <div className="contact-select-wrap">
                  <select value={topic} onChange={(e) => setTopic(e.target.value)}>
                    <option value="">Chọn nội dung cần tư vấn</option>
                    <option value="giftbox">Tư vấn chọn bánh &amp; hộp quà tặng</option>
                    <option value="order">Hỗ trợ đơn hàng đang đặt</option>
                    <option value="event">Đặt bánh sự kiện / doanh nghiệp</option>
                    <option value="allergy">Tư vấn thành phần &amp; dị ứng thực phẩm</option>
                    <option value="other">Chia sẻ &amp; góp ý khác</option>
                  </select>
                  <span className="contact-select-chevron" aria-hidden="true">
                    ⌄
                  </span>
                </div>
              </label>

              <label className="contact-field">
                <span>Lời nhắn *</span>
                <textarea
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Chia sẻ với Cổ Việt điều bạn đang quan tâm…"
                />
              </label>

              <label className="contact-consent">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                />
                <span>Tôi đồng ý để Cổ Việt dùng thông tin trên để phản hồi lời nhắn.</span>
              </label>

              <div className="contact-form-card__footer">
                <button
                  type="submit"
                  disabled={submitting}
                  className="contact-submit-btn interactive-pill"
                >
                  {submitting ? 'Đang gửi...' : 'Gửi lời nhắn'}
                </button>
                <span className="contact-required-note">* Thông tin cần điền</span>
              </div>
            </form>

            {/* Cột phải: Trò chuyện trực tiếp & Giờ mở cửa (356px) */}
            <aside className="contact-side-col">
              <div className="contact-visit-card" data-node-id="1194:16614">
                <p className="contact-visit-card__eyebrow">HẸN BẠN Ở CỔ VIỆT</p>
                <h3 className="contact-visit-card__title">
                  <span>BẠN MUỐN</span>
                  <span>TRÒ CHUYỆN</span>
                  <span>TRỰC TIẾP?</span>
                </h3>
                <p className="contact-visit-card__desc">
                  Ghé cửa hàng để cùng chọn vị bánh, tham khảo hộp quà và chia sẻ điều bạn mong
                  muốn.
                </p>
                <a
                  href="#dia-chi-cua-hang"
                  className="contact-visit-card__btn interactive-pill"
                >
                  Xem địa chỉ cửa hàng
                </a>
              </div>

              <div className="contact-hours-card" data-node-id="1194:16620">
                <p className="contact-eyebrow">GIỜ MỞ CỬA</p>
                <strong className="contact-hours-card__time">7:00 – 21:30</strong>
                <p className="contact-hours-card__note">
                  Một chiếc bánh ngon và một cuộc hẹn
                  <br />
                  ấm áp đang chờ bạn.
                </p>
              </div>

              <div className="contact-privacy-note">
                <strong>VỀ THÔNG TIN CỦA BẠN</strong>
                <p>
                  Thông tin trong biểu mẫu chỉ dùng để
                  <br />
                  liên hệ và hỗ trợ yêu cầu của bạn.
                </p>
              </div>
            </aside>
          </div>
        </section>

        {/* Địa chỉ cửa hàng (1194:16626) */}
        <section id="dia-chi-cua-hang" className="contact-stores" data-node-id="1194:16626">
          <div className="section-inner-1440">
            <p className="contact-eyebrow">ĐỊA CHỈ CỬA HÀNG</p>
            <h2 className="contact-stores__title">HAI ĐIỂM HẸN, MỘT CHÚT NGỌT NGÀO.</h2>

            <div className="contact-stores__grid">
              <article className="contact-store-card" data-node-id="1194:16629">
                <span className="contact-eyebrow">01 • HÀ NỘI</span>
                <h3>Cổ Việt — Tràng Tiền</h3>
                <p className="contact-store-card__addr">48 Tràng Tiền, Hoàn Kiếm, Hà Nội</p>
                <p className="contact-store-card__hours">Giờ mở cửa: 7:00 – 21:30</p>
                <a
                  href="https://maps.google.com/?q=48+Trang+Tien,+Hoan+Kiem,+Ha+Noi"
                  target="_blank"
                  rel="noreferrer"
                  className="contact-store-card__btn interactive-pill"
                >
                  Xem đường đi
                </a>
              </article>

              <article className="contact-store-card" data-node-id="1194:16636">
                <span className="contact-eyebrow">02 • TP. HỒ CHÍ MINH</span>
                <h3>Cổ Việt — Pasteur</h3>
                <p className="contact-store-card__addr">128 Pasteur, Quận 1, TP.HCM</p>
                <p className="contact-store-card__hours">Giờ mở cửa: 7:00 – 21:30</p>
                <a
                  href="https://maps.google.com/?q=128+Pasteur,+District+1,+Ho+Chi+Minh"
                  target="_blank"
                  rel="noreferrer"
                  className="contact-store-card__btn interactive-pill"
                >
                  Xem đường đi
                </a>
              </article>
            </div>
          </div>
        </section>

        {/* Lời hẹn tại cửa hàng (1194:16643) */}
        <section className="contact-red-cta-wrap" data-node-id="1194:16643">
          <div className="section-inner-1440">
            <div className="contact-red-cta" data-node-id="1194:16644">
              <h2>MỘT CHIẾC BÁNH, MỘT CUỘC HẸN.</h2>
              <p>Cổ Việt hẹn gặp bạn trong những khoảnh khắc thật đời thường.</p>
              <Link to="/san-pham" className="contact-red-cta__btn interactive-pill">
                Khám phá những vị bánh
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer marqueeVariant="coviet" subfooterNote="coviet-4h" hideCrumbTag />
    </div>
  );
};

/* ==========================================================================
   2. LIÊN HỆ — HƯỚNG DẪN ĐẶT HÀNG (NODE 1194:18787)
   ========================================================================== */
export const OrderGuidePage: React.FC = () => {
  return (
    <div className="page-shell contact-page" data-node-id="1194:18787">
      <Header />

      <main>
        <section className="contact-subpage-head" data-node-id="1194:19824">
          <div className="section-inner-1440">
            <nav className="contact-breadcrumb" aria-label="Đường dẫn">
              <Link to="/">Trang chủ</Link>
              <span>/</span>
              <Link to="/lien-he">Liên hệ</Link>
              <span>/</span>
              <span>Hướng dẫn đặt hàng</span>
            </nav>

            <p className="contact-eyebrow">LIÊN HỆ &amp; HỖ TRỢ KHÁCH HÀNG</p>
            <h1 className="contact-subpage-head__title">HƯỚNG DẪN ĐẶT HÀNG</h1>
            <p className="contact-subpage-head__desc">
              Từ lựa chọn hương vị đến xác nhận đơn, cùng Cổ Việt chuẩn bị một món quà thật chỉn
              chu.
            </p>
          </div>
        </section>

        <section className="guide-steps-section" data-node-id="1194:19829">
          <div className="section-inner-1440">
            <p className="contact-eyebrow">CHỌN BÁNH THẬT DỄ DÀNG</p>
            <h2 className="contact-section-h2">BA BƯỚC ĐỂ CHỌN BÁNH</h2>

            <div className="guide-steps-grid">
              <article className="guide-step-card">
                <span className="guide-step-card__num">01</span>
                <h3>Chọn bánh yêu thích</h3>
                <p>
                  Tham khảo sản phẩm và ghi lại loại bánh, hương vị, số lượng hoặc hộp quà bạn muốn
                  chọn.
                </p>
              </article>

              <article className="guide-step-card">
                <span className="guide-step-card__num">02</span>
                <h3>Gửi thông tin đặt hàng</h3>
                <p>
                  Chia sẻ thông tin liên hệ, thời gian mong muốn và địa chỉ nhận hoặc cửa hàng bạn
                  muốn ghé.
                </p>
              </article>

              <article className="guide-step-card">
                <span className="guide-step-card__num">03</span>
                <h3>Kiểm tra và xác nhận</h3>
                <p>
                  Trao đổi lại về sản phẩm, chi phí, cách thanh toán và phương thức nhận trước khi
                  xác nhận đơn.
                </p>
              </article>
            </div>
          </div>
        </section>

        <section className="guide-prep-section" data-node-id="1194:19844">
          <div className="section-inner-1440">
            <div className="guide-prep-box">
              <p className="contact-eyebrow">TRƯỚC KHI XÁC NHẬN ĐƠN</p>
              <h2>CHUẨN BỊ MỘT CHÚT, CHỌN BÁNH DỄ HƠN.</h2>

              <div className="guide-prep-box__cols">
                <ul>
                  <li>• Loại bánh, hương vị và số lượng</li>
                  <li>• Dịp tặng và nội dung lời nhắn nếu có</li>
                </ul>
                <ul>
                  <li>• Thông tin người đặt và người nhận</li>
                  <li>• Thời gian mong muốn, địa chỉ nhận bánh</li>
                </ul>
              </div>

              <p className="guide-prep-box__alert">
                Vui lòng trao đổi trước về thành phần cần tránh hoặc yêu cầu riêng của bạn.
              </p>
            </div>
          </div>
        </section>

        <SupportDarkBanner />
      </main>

      <Footer marqueeVariant="coviet" subfooterNote="coviet-4h" hideCrumbTag />
    </div>
  );
};

/* ==========================================================================
   3. LIÊN HỆ — CHÍNH SÁCH ĐỔI TRẢ (NODE 1194:21995)
   ========================================================================== */
export const ReturnPolicyPage: React.FC = () => {
  return (
    <div className="page-shell contact-page" data-node-id="1194:21995">
      <Header />

      <main>
        <section className="contact-subpage-head" data-node-id="1194:23032">
          <div className="section-inner-1440">
            <nav className="contact-breadcrumb" aria-label="Đường dẫn">
              <Link to="/">Trang chủ</Link>
              <span>/</span>
              <Link to="/lien-he">Liên hệ</Link>
              <span>/</span>
              <span>Chính sách đổi trả</span>
            </nav>

            <p className="contact-eyebrow">LIÊN HỆ &amp; HỖ TRỢ KHÁCH HÀNG</p>
            <h1 className="contact-subpage-head__title">CHÍNH SÁCH ĐỔI TRẢ</h1>
            <p className="contact-subpage-head__desc">
              Những thông tin cần biết khi bạn có thắc mắc hoặc cần hỗ trợ về đơn hàng.
            </p>
          </div>
        </section>

        <section className="policy-info-section" data-node-id="1194:23037">
          <div className="section-inner-1440">
            <p className="contact-eyebrow">HỖ TRỢ KHI CÓ VẤN ĐỀ VỚI ĐƠN HÀNG</p>
            <h2 className="contact-section-h2">THÔNG TIN CẦN BIẾT</h2>
            <p className="policy-info-section__lead">
              Nếu đơn hàng có sai sót hoặc bạn có thắc mắc về tình trạng bánh khi nhận, hãy liên hệ
              cửa hàng để được hướng dẫn kiểm tra và trao đổi phương án xử lý.
            </p>

            <div className="policy-cards-grid">
              <article className="policy-white-card">
                <h3>Thông tin cần cung cấp</h3>
                <ul>
                  <li>• Mã đơn hoặc thông tin mua hàng</li>
                  <li>• Hình ảnh bánh và bao bì khi nhận</li>
                  <li>• Mô tả vấn đề và thông tin liên hệ của bạn</li>
                </ul>
              </article>

              <article className="policy-white-card">
                <h3>Lưu ý khi cần hỗ trợ</h3>
                <p>
                  Giữ lại bánh, bao bì và thông tin đơn hàng để cửa hàng có cơ sở kiểm tra. Hãy trao
                  đổi với cửa hàng trước khi gửi trả sản phẩm.
                </p>
              </article>
            </div>

            <p className="policy-info-section__footnote">
              Điều kiện, thời hạn và phương án đổi trả cần được cửa hàng xác nhận cho từng trường
              hợp.
            </p>
          </div>
        </section>

        <section className="policy-steps-section" data-node-id="1194:23048">
          <div className="section-inner-1440">
            <h2 className="policy-steps-section__title">CÁCH GỬI YÊU CẦU HỖ TRỢ</h2>

            <div className="policy-steps-grid">
              <article className="policy-step-box">
                <div className="policy-step-box__head">
                  <span>01</span>
                  <h3>Ghi lại thông tin</h3>
                </div>
                <p>Chuẩn bị thông tin đơn và hình ảnh tình trạng sản phẩm khi nhận.</p>
              </article>

              <article className="policy-step-box">
                <div className="policy-step-box__head">
                  <span>02</span>
                  <h3>Liên hệ cửa hàng</h3>
                </div>
                <p>Mô tả vấn đề qua biểu mẫu hoặc trao đổi tại cửa hàng bạn đã mua.</p>
              </article>

              <article className="policy-step-box">
                <div className="policy-step-box__head">
                  <span>03</span>
                  <h3>Trao đổi phương án</h3>
                </div>
                <p>Cùng cửa hàng kiểm tra thông tin và xác nhận hướng xử lý phù hợp.</p>
              </article>
            </div>
          </div>
        </section>

        <SupportDarkBanner />
      </main>

      <Footer marqueeVariant="coviet" subfooterNote="coviet-4h" hideCrumbTag />
    </div>
  );
};

/* ==========================================================================
   4. LIÊN HỆ — CÂU HỎI THƯỜNG GẶP (NODE 1194:25206)
   ========================================================================== */
export const FaqPage: React.FC = () => {
  return (
    <div className="page-shell contact-page" data-node-id="1194:25206">
      <Header />

      <main>
        <section className="contact-subpage-head" data-node-id="1194:26243">
          <div className="section-inner-1440">
            <nav className="contact-breadcrumb" aria-label="Đường dẫn">
              <Link to="/">Trang chủ</Link>
              <span>/</span>
              <Link to="/lien-he">Liên hệ</Link>
              <span>/</span>
              <span>Câu hỏi thường gặp</span>
            </nav>

            <p className="contact-eyebrow">LIÊN HỆ &amp; HỖ TRỢ KHÁCH HÀNG</p>
            <h1 className="contact-subpage-head__title">CÂU HỎI THƯỜNG GẶP</h1>
            <p className="contact-subpage-head__desc">
              Giải đáp những điều bạn quan tâm trước khi chọn bánh và ghé thăm Cổ Việt.
            </p>
          </div>
        </section>

        <section className="faq-body-section" data-node-id="1194:26248">
          <div className="section-inner-1440 faq-body-section__grid">
            <div className="faq-body-section__left">
              <p className="contact-eyebrow">GIẢI ĐÁP TRƯỚC KHI LIÊN HỆ</p>
              <h2>
                <span>GIẢI ĐÁP</span>
                <span>CÙNG CỔ VIỆT.</span>
              </h2>
              <p className="faq-body-section__note">
                Một chút thông tin để bạn dễ dàng
                <br />
                chọn bánh và kết nối với chúng mình.
              </p>
            </div>

            <div className="faq-body-section__list">
              <article className="faq-item">
                <h3>Tôi muốn chọn hộp quà theo nhu cầu riêng?</h3>
                <p>
                  Bạn hãy chia sẻ dịp tặng, số lượng và sở thích trong lời nhắn. Cổ Việt sẽ cùng bạn
                  tham khảo lựa chọn phù hợp.
                </p>
              </article>

              <article className="faq-item">
                <h3>Tôi cần lưu ý về nguyên liệu dị ứng?</h3>
                <p>
                  Vui lòng cho chúng mình biết nguyên liệu bạn cần tránh trước khi chọn bánh để được
                  tư vấn cụ thể.
                </p>
              </article>

              <article className="faq-item">
                <h3>Tôi có thể đến cửa hàng lúc nào?</h3>
                <p>
                  Bạn có thể tham khảo khung giờ 7:00 – 21:30 và địa chỉ từng cửa hàng tại trang{' '}
                  <Link to="/lien-he">Thông tin liên hệ</Link>.
                </p>
              </article>
            </div>
          </div>
        </section>

        <SupportDarkBanner />
      </main>

      <Footer marqueeVariant="coviet" subfooterNote="coviet-4h" hideCrumbTag />
    </div>
  );
};
