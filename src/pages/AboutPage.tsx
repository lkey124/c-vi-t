import React from 'react';
import { Link } from 'react-router-dom';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { ASSETS } from '../data/assets';
import './AboutPage.css';

export const AboutPage: React.FC = () => {
  return (
    <div className="page-shell about-page" data-node-id="1194:13357">
      <Header />

      <main>
        {/* SECTION 1 — Câu chuyện từ căn bếp (1194:14406) */}
        <section className="about-hero" data-node-id="1194:14406">
          <div className="section-inner-1440 about-hero__grid">
            <div className="about-hero__left">
              <p className="about-eyebrow" data-node-id="1194:14408">
                TỪ CĂN BẾP CỔ VIỆT
              </p>

              <h1 className="about-hero__title" data-node-id="1194:14409">
                <span>HƠN CẢ MỘT</span>
                <span>MÓN TRÁNG MIỆNG.</span>
              </h1>

              <p className="about-hero__p" data-node-id="1194:14410">
                Cổ Việt tin rằng những điều giản dị có thể làm nên một ngày thật đặc biệt: hương bơ
                ấm, lớp vỏ giòn và phần nhân mềm mịn vừa đủ ngọt.
              </p>

              <p className="about-hero__p" data-node-id="1194:14411">
                Chúng mình chăm chút từng công đoạn, từ lựa chọn nguyên liệu đến khi chiếc bánh
                được đặt ngay ngắn trong hộp — để mỗi lần mở nắp đều là một niềm vui nhỏ.
              </p>

              <p className="about-hero__motto" data-node-id="1194:14412">
                Gìn giữ vị quen. Kết nối tình thân.
              </p>
            </div>

            <div className="about-hero__photo" data-node-id="1194:14407">
              <img
                src={ASSETS.aboutKitchenBasket}
                alt="Hộp bánh thủ công — Câu chuyện căn bếp"
              />
            </div>
          </div>
        </section>

        {/* SECTION 2 — Ba điều làm nên Cổ Việt (1194:14413) */}
        <section className="about-pillars" data-node-id="1194:14413">
          <div className="section-inner-1440">
            <p className="about-eyebrow" data-node-id="1194:14414">
              ĐIỀU LÀM NÊN CỔ VIỆT
            </p>
            <h2 className="about-pillars__title" data-node-id="1194:14415">
              CHÂN THÀNH TRONG TỪNG CHI TIẾT.
            </h2>

            <div className="about-pillars__grid">
              <article className="about-pillar-card" data-node-id="1194:14416">
                <span className="about-pillar-card__num">01</span>
                <h3>Nguyên liệu có chọn lọc</h3>
                <p>
                  Trân trọng hương vị nguyên bản, để mỗi thành phần đều có câu chuyện riêng trong
                  chiếc bánh.
                </p>
              </article>

              <article className="about-pillar-card" data-node-id="1194:14420">
                <span className="about-pillar-card__num">02</span>
                <h3>Tỉ mỉ bằng đôi tay</h3>
                <p>
                  Từng lớp bột, từng lớp kem được chăm chút với sự kiên nhẫn và tình yêu dành cho
                  nghề bánh.
                </p>
              </article>

              <article className="about-pillar-card" data-node-id="1194:14424">
                <span className="about-pillar-card__num">03</span>
                <h3>Gói ghém cả tấm lòng</h3>
                <p>
                  Một chiếc hộp chỉn chu, một lời nhắn nhỏ — để món quà thay bạn nói những điều
                  thân thương.
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* SECTION 3 — Tỉ mỉ trong từng công đoạn (1194:14428) */}
        <section className="about-craft" data-node-id="1194:14428">
          <div className="section-inner-1440 about-craft__grid" data-node-id="1194:14429">
            <div className="about-craft__left">
              <p className="about-craft__eyebrow" data-node-id="1194:14431">
                MỘT CHIẾC BÁNH, NHIỀU CHÚT TỈ MỈ
              </p>

              <h2 className="about-craft__title" data-node-id="1194:14432">
                <span>LÀM BẰNG TAY.</span>
                <span>GỬI BẰNG TÂM.</span>
              </h2>

              <div className="about-craft__steps">
                <div className="about-craft__step">
                  <span className="about-craft__step-num">01</span>
                  <div>
                    <h3>Chọn vị</h3>
                    <p>Cân bằng hương vị và kết cấu cho từng loại bánh.</p>
                  </div>
                </div>

                <div className="about-craft__step">
                  <span className="about-craft__step-num">02</span>
                  <div>
                    <h3>Chăm từng mẻ</h3>
                    <p>Tỉ mỉ từ lớp vỏ đến phần nhân bên trong.</p>
                  </div>
                </div>

                <div className="about-craft__step">
                  <span className="about-craft__step-num">03</span>
                  <div>
                    <h3>Gói trọn vẹn</h3>
                    <p>Hoàn thiện chỉn chu trước khi gửi đến bạn.</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="about-craft__photo" data-node-id="1194:14430">
              <img src={ASSETS.aboutCreamMacro} alt="Lớp kem mềm mịn — Chi tiết nguyên liệu" />
            </div>
          </div>
        </section>

        {/* SECTION 4 — Gửi trao một chút ngọt ngào (1194:14442) */}
        <section className="about-gift" data-node-id="1194:14442">
          <div className="section-inner-1440 about-gift__grid">
            <div className="about-gift__photo" data-node-id="1194:14448">
              <img src={ASSETS.aboutGiftBox} alt="Hộp bánh quà tặng Cổ Việt" />
            </div>

            <div className="about-gift__right">
              <p className="about-eyebrow" data-node-id="1194:14443">
                TỪ MỘT CHIẾC BÁNH ĐẾN MỘT MÓN QUÀ
              </p>

              <h2 className="about-gift__title" data-node-id="1194:14444">
                <span>GỬI TRAO</span>
                <span>MỘT CHÚT NGỌT NGÀO.</span>
              </h2>

              <p className="about-gift__desc" data-node-id="1194:14445">
                Cho buổi cà phê cùng bạn, một lời cảm ơn chân thành hay mùa trăng sum họp — Cổ Việt
                luôn trân trọng khoảnh khắc bạn chọn sẻ chia.
              </p>

              <Link
                to="/san-pham"
                className="about-gift__cta interactive-pill"
                data-node-id="1194:14446"
              >
                Chọn hộp quà của bạn
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer marqueeVariant="coviet" subfooterNote="coviet-4h" hideCrumbTag />
    </div>
  );
};
