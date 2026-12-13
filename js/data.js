/* ==========================================================================
   KHO DỮ LIỆU & TÀI NGUYÊN NỘI BỘ CỔ VIỆT v4 (JAVASCRIPT THUẦN)
   Bao gồm 27 dòng bánh (9 Bánh Quy/Ngọt + 9 Bánh Trung Thu mới 1496:8824 + 9 Đặc tuyển)
   ========================================================================== */
(function () {
  'use strict';

  const ASSETS = {
    logoMarkEmblem: './assets/v3/3ef36106-a568-42b4-84e0-5564d93f9e15.svg',
    logoWordmark: './assets/v3/04fe894c-b87a-4d7a-bceb-967a359cfb3d.svg',
    iconHeaderSearch: './assets/v3/4c0140c8-a8f0-436f-8d5c-949352c89338.svg',
    iconHeaderCart: './assets/v3/5df60b55-2a7e-4f11-8f30-51c9b11f95c8.svg',
    iconHeaderUser: './assets/v3/d0f23b0b-11e1-4765-94f6-7840862dd643.svg',
    iconCardBag: './assets/v3/abb2d8b5-9ce2-4412-adae-997a540662a8.svg',
    iconSearchDark: './assets/v3/ed8da8e1-143c-471d-97dd-f809638c75f2.svg',
    heroMooncakeHome: './assets/v3/efdb3962-568e-4ce1-8d8f-f16c3b2a2bf0.webp',
    heroMatcha: './assets/v3/cb900308a4f73200.webp',
    heroKhoaiMon: './assets/v3/6c986c1aa802fb77.webp',
    heroMeDen: './assets/v3/fc44baf5be8edd09.webp',
    heroSealRing: './assets/v3/32305d878a192c57.svg',
    moonArchCream: './assets/v3/97c969b3047351ff.svg',
    homeBoxAtelier: './assets/v3/9a9ef43fcc95ccae.webp',
    homeMacro1: './assets/v3/3c3e080a8314c9cc.webp',
    homeMacro2: './assets/v3/9f09d4b749d43d1a.webp',
    homeGiftBox: './assets/v3/4013ece2fc9507a2.webp',
    aboutKitchenBasket: './assets/v3/8ef43365-525d-4b8c-948d-ca7c07254761.webp',
    aboutCreamMacro: './assets/v3/1f466c19-954a-4a7b-a4a8-957b82af140a.webp',
    aboutGiftBox: './assets/v3/82ced8c9-e00f-4318-a4fe-18836b693ee3.webp',
    contactHeroBasket: './assets/f2990761-6e3b-4927-b567-a7efdcc3c4c7.webp',
    authPastryBasket: './assets/2ce480b6-0d9f-44f8-aa8c-8259bc52b88b.webp',
    authLoginPhoto: './assets/v3/40501800c5375965.webp',
    authRegisterPhoto: './assets/v3/f585efdc44794056.webp',
    iconGoogle: './assets/v3/0b207d9b6ef85988.svg',
    iconFacebook: './assets/v3/9e6a3b05488dc807.svg',
    iconTikTok: './assets/v3/078f8a2ff120cd50.svg',
    iconEyeClosed: './assets/v3/46004da89dd1cefb.svg',
    iconMailDark: './assets/v3/8616e09cdb4e7a1e.svg',
    iconLockLight: './assets/v3/36ce000e9bfed5e2.svg',
    iconCheckEmerald: './assets/v3/7ec1e973fa23affb.svg',
  };

  const CATEGORIES = [
    { slug: 'all', name: 'Tất cả' },
    { slug: 'banh-trung-thu', name: 'Bánh trung thu' },
    { slug: 'banh-quy', name: 'Bánh quy' },
    { slug: 'banh-ngot', name: 'Bánh ngọt' },
    { slug: 'socola', name: 'Socola' },
    { slug: 'banh-dung-lanh', name: 'Bánh dùng lạnh' },
    { slug: 'hop-qua', name: 'Hộp quà' },
  ];

  function normalizeImgPath(p) {
    if (!p) return './assets/v3/ef552316-d20a-41c3-9b44-fd68574c5236.webp';
    if (p.startsWith('/assets/')) return '.' + p;
    return p;
  }

  function formatVND(amount) {
    return Math.round(Number(amount) || 0).toLocaleString('vi-VN') + 'đ';
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function makeSpecs(taste, ing, store) {
    return [
      { num: '01', title: 'KẾT CẤU & HƯƠNG VỊ', body: taste },
      { num: '02', title: 'THÀNH PHẦN NỔI BẬT', body: ing },
      { num: '03', title: 'BẢO QUẢN & THƯỞNG THỨC', body: store },
    ];
  }

  const FALLBACK_PRODUCTS = [
    // --- 9 SẢN PHẨM TRANG SẢN PHẨM 1 (1245:1280) ---
    {
      id: '1', sku: 'CV-BQ-001', slug: 'banh-dong-tien-ngu-hat',
      category: 'banh-quy', categoryLabel: 'Bánh quy', extraCategories: ['hop-qua'],
      fullName: 'BÁNH ĐỒNG TIỀN NGŨ HẠT', nameLines: ['BÁNH ĐỒNG TIỀN', 'NGŨ HẠT'],
      badgeText: 'BÁN CHẠY', price: 70000, unitLabel: '/ cái', stock: 64,
      shortSummary: 'Đế bánh giòn tan, hạt bùi béo và trái cây sấy chua ngọt.',
      detailDescription: 'Lớp đế bánh giòn tan, hòa quyện cùng vị bùi béo của hạnh nhân, hạt điều, hạt bí và vị chua ngọt của trái cây sấy.',
      storyHeadline: ['GIÒN TAN.', 'BÙI BÉO.', 'ĐẬM VỊ HẠNH NHÂN.'],
      storyBody: 'Từng chiếc bánh được nướng vàng giòn, hòa quyện cùng hương thơm đặc trưng của ngũ hạt rang mộc và vị ngọt thanh tự nhiên.',
      storyMotto: 'Nhâm nhi bánh thơm, tận hưởng phút bình yên.',
      specs: makeSpecs(
        'Lớp bánh giòn xốp kết hợp cùng hạnh nhân, hạt bí, hạt điều thơm bùi.',
        'Ngũ hạt dinh dưỡng tuyển chọn và trái cây sấy dẻo tự nhiên.',
        'Bảo quản nơi khô thoáng, đậy kín sau khi mở hộp; ngon hơn khi dùng cùng trà nóng.'
      ),
      catalogImg: './assets/v3/ef552316-d20a-41c3-9b44-fd68574c5236.webp',
      homeImg: './assets/v3/a7b85417-3773-42ed-bde6-daed662a15a3.webp',
      gallery: [
        './assets/v3/de2c589d-98a2-4f36-8ecf-2aaff4eff196.webp',
        './assets/v3/c2c76590-2297-4d1d-b519-20a2ae85b1ff.webp',
        './assets/v3/a472a24b-5862-4448-b5cc-ab4ef0e2c8ad.webp',
      ],
      isCatalogMain: true, isFeaturedHome: true, sortOrder: 1,
    },
    {
      id: '2', sku: 'CV-BQ-002', slug: 'banh-quy-hanh-nhan-nho-kho',
      category: 'banh-quy', categoryLabel: 'Bánh quy', extraCategories: ['hop-qua'],
      fullName: 'BÁNH QUY HẠNH NHÂN NHO KHÔ', nameLines: ['BÁNH QUY HẠNH NHÂN', 'NHO KHÔ'],
      badgeText: 'YÊU THÍCH', price: 70000, unitLabel: '/ cái', stock: 52,
      shortSummary: 'Hạnh nhân bùi béo, yến mạch thơm nhẹ và nho khô ngọt dịu.',
      detailDescription: 'Bánh quy nướng vàng giòn kết hợp cùng hạnh nhân bùi béo, yến mạch thơm nhẹ và nho khô ngọt dịu hài hòa.',
      storyHeadline: ['GIÒN XỐP.', 'NGỌT THANH.', 'THƠM VỊ HẠNH NHÂN.'],
      storyBody: 'Sự kết hợp tinh tế giữa bánh quy nướng vàng, hạnh nhân bùi béo, yến mạch và nho khô ngọt dịu.',
      storyMotto: 'Thêm một tách trà, trọn vị thảnh thơi.',
      specs: makeSpecs(
        'Bánh giòn xốp, thơm bùi vị hạnh nhân xen vị ngọt dịu của nho khô.',
        'Hạnh nhân California, yến mạch cán dẹt và nho khô tự nhiên.',
        'Bảo quản nơi khô mát, tránh ánh nắng trực tiếp.'
      ),
      catalogImg: './assets/v3/e12bd38b-41bf-4ed5-bfe7-1ab351b2a8fc.webp',
      homeImg: './assets/v3/4e51f0d3-a0bd-4daf-ab74-1a11ad7e48b7.webp',
      gallery: [
        './assets/v3/19a12b38-1701-4923-b41e-38523bdc57c7.webp',
        './assets/v3/7acb2e7b-0ebc-4684-b565-ba62cad543cf.webp',
        './assets/v3/f9d91d7f-d224-4e73-968f-d106f6c9756a.webp',
      ],
      isCatalogMain: true, isFeaturedHome: true, sortOrder: 2,
    },
    {
      id: '3', sku: 'CV-BQ-003', slug: 'banh-quy-hanh-nhan',
      category: 'banh-quy', categoryLabel: 'Bánh quy', extraCategories: ['hop-qua'],
      fullName: 'BÁNH QUY HẠNH NHÂN', nameLines: ['BÁNH QUY', 'HẠNH NHÂN'],
      badgeText: 'ĐẶC TRƯNG', price: 75000, unitLabel: '/ cái', stock: 48,
      shortSummary: 'Bánh quy giòn, phủ hạnh nhân lát thơm bùi, ngọt dịu.',
      detailDescription: 'Bánh quy nướng vàng giòn phủ lớp hạnh nhân lát thơm bùi, hòa quyện cùng vị bơ béo nhẹ.',
      storyHeadline: ['GIÒN TAN.', 'NGỌT DỊU.', 'THƠM BÙI HẠNH NHÂN.'],
      storyBody: 'Bánh quy hạnh nhân được nướng vàng óng, phủ dày lớp hạnh nhân lát thơm giòn cuốn hút.',
      storyMotto: 'Trọn vị bánh thơm, nâng niu từng khoảnh khắc.',
      specs: makeSpecs(
        'Giòn xốp, phủ hạnh nhân lát thơm bùi, hậu vị béo nhẹ.',
        'Hạnh nhân lát rang vàng cùng bơ tươi nguyên chất.',
        'Đóng kín hộp sau khi sử dụng, thưởng thức cùng trà nóng hoặc cà phê.'
      ),
      catalogImg: './assets/v3/527a6344-6db3-4a69-a4cc-8d5786f02a93.webp',
      homeImg: './assets/v3/19c231fb-0814-4f3b-9c37-273ad223bc3b.webp',
      gallery: [
        './assets/v3/250c4d78-49b9-47dd-a3d0-ad8320e3f3ab.webp',
        './assets/v3/5e80b4e6-ec7e-4caa-b98c-d012ceda2fc3.webp',
        './assets/v3/671841ad-1873-46a0-af6b-09cfb3419062.webp',
      ],
      isCatalogMain: true, isFeaturedHome: true, sortOrder: 3,
    },
    {
      id: '4', sku: 'CV-BQ-004', slug: 'banh-quy-cacao',
      category: 'socola', categoryLabel: 'Socola', extraCategories: ['banh-quy'],
      fullName: 'BÁNH QUY CACAO', nameLines: ['BÁNH QUY', 'CACAO'],
      badgeText: 'CACAO ĐẬM', price: 70000, unitLabel: '/ cái', stock: 44,
      shortSummary: 'Bánh que giòn, cacao đậm đà hòa quyện hạnh nhân thơm bùi.',
      detailDescription: 'Bánh quy dạng que giòn hòa quyện cùng vị cacao đậm đà và hạnh nhân thơm bùi.',
      storyHeadline: ['GIÒN TAN.', 'THƠM BÙI.', 'ĐẬM VỊ CACAO.'],
      storyBody: 'Từng thanh bánh được nướng giòn kết hợp hương cacao nồng nàn và hạnh nhân béo bùi.',
      storyMotto: 'Nhâm nhi bánh giòn, tận hưởng vị cacao.',
      specs: makeSpecs(
        'Dạng que giòn xốp, vị cacao đắng nhẹ hòa hạnh nhân bùi.',
        'Bột cacao nguyên chất, bơ Pháp và hạnh nhân cắt hạt.',
        'Bảo quản nơi khô ráo, dùng cùng sữa tươi, trà hoặc cà phê.'
      ),
      catalogImg: './assets/v3/e4e3917b-ce88-4d1d-88ae-10756593b739.webp',
      homeImg: './assets/v3/2dfd1617-ecfa-44ef-8d7a-f15bd844e772.webp',
      gallery: [
        './assets/v3/3d510bac-a37c-486b-bc70-5bb74be3a451.webp',
        './assets/v3/886c61c6-dd39-4cc3-a69f-3efb224ed458.webp',
        './assets/v3/a4a97568-57cc-4d69-8af3-d4f7a4d70c37.webp',
      ],
      isCatalogMain: true, isFeaturedHome: true, sortOrder: 4,
    },
    {
      id: '5', sku: 'CV-BQ-005', slug: 'banh-quy-socola',
      category: 'socola', categoryLabel: 'Socola', extraCategories: ['banh-quy'],
      fullName: 'BÁNH QUY SOCOLA', nameLines: ['BÁNH QUY', 'SOCOLA'],
      badgeText: 'MỚI RA LÒ', price: 40000, unitLabel: '/ cái', stock: 80,
      shortSummary: 'Bánh quy giòn tan, socola thơm béo, ngọt dịu và đắng nhẹ.',
      detailDescription: 'Lớp bánh quy vàng ươm giòn tan kết hợp cùng thanh socola thơm béo, ngọt dịu xen đắng nhẹ.',
      storyHeadline: ['GIÒN TAN.', 'THƠM BÉO.', 'ĐẬM VỊ SOCOLA.'],
      storyBody: 'Từng chiếc bánh quy nướng vàng giòn kết hợp hoàn hảo cùng lớp socola mịn mượt.',
      storyMotto: 'Nhâm nhi bánh thơm, tận hưởng phút bình yên.',
      specs: makeSpecs(
        'Bánh quy giòn xốp kết hợp socola thơm béo cân bằng.',
        'Sô-cô-la đen tuyển chọn và bột mì bơ Pháp.',
        'Bảo quản nơi thoáng mát, tránh nhiệt độ cao.'
      ),
      catalogImg: './assets/v3/a469aaa0-bcef-4ea3-a7db-80f1f7c1bd70.webp',
      homeImg: './assets/v3/a469aaa0-bcef-4ea3-a7db-80f1f7c1bd70.webp',
      gallery: [
        './assets/v3/6674799c-470b-4c33-8e30-1d5aff1bb533.webp',
        './assets/v3/1cd38b1f-7ca9-43e1-8b79-9abc3500e955.webp',
        './assets/v3/59f115b4-1492-498f-92c5-ed1afe171f09.webp',
      ],
      isCatalogMain: true, isFeaturedHome: false, sortOrder: 5,
    },
    {
      id: '6', sku: 'CV-BQ-006', slug: 'banh-quy-bo-sua',
      category: 'banh-quy', categoryLabel: 'Bánh quy', extraCategories: ['banh-ngot'],
      fullName: 'BÁNH QUY BƠ SỮA', nameLines: ['BÁNH QUY', 'BƠ SỮA'],
      badgeText: 'BƠ TƯƠI', price: 50000, unitLabel: '/ cái', stock: 72,
      shortSummary: 'Bánh vàng giòn xốp, thơm hương bơ và vị sữa ngọt dịu.',
      detailDescription: 'Bánh quy nướng vàng ươm giòn xốp, hòa quyện hương bơ thơm béo và vị sữa ngọt dịu.',
      storyHeadline: ['GIÒN XỐP.', 'THƠM BƠ.', 'NGỌT DỊU VỊ SỮA.'],
      storyBody: 'Kết cấu giòn xốp tan nhẹ khi thưởng thức, mang đến hương vị mộc mạc tinh tế.',
      storyMotto: 'Thưởng vị bánh thơm, lưu giữ phút an nhiên.',
      specs: makeSpecs(
        'Giòn xốp, thơm béo vị bơ hòa quyện vị sữa dịu nhẹ.',
        'Bơ lạt nguyên chất và sữa tươi nguyên kem.',
        'Bảo quản nơi khô ráo, đậy kín sau khi dùng.'
      ),
      catalogImg: './assets/v3/95f9afed-b5f0-4ba2-a818-a8e99775c63e.webp',
      homeImg: './assets/v3/95f9afed-b5f0-4ba2-a818-a8e99775c63e.webp',
      gallery: [
        './assets/v3/23936a82-7e7c-4f58-8197-b30d50da418e.webp',
        './assets/v3/a2ce39d6-9013-4b6e-be69-ec9450715133.webp',
        './assets/v3/f67f2d4a-626f-4f31-a8f8-8382a130131c.webp',
      ],
      isCatalogMain: true, isFeaturedHome: false, sortOrder: 6,
    },
    {
      id: '7', sku: 'CV-BQ-007', slug: 'banh-quy-gau-nhan-kem',
      category: 'banh-quy', categoryLabel: 'Bánh quy', extraCategories: ['banh-ngot'],
      fullName: 'BÁNH QUY GẤU NHÂN KEM', nameLines: ['BÁNH QUY GẤU', 'NHÂN KEM'],
      badgeText: 'NGỘ NGHĨNH', price: 70000, unitLabel: '/ cái', stock: 38,
      shortSummary: 'Bánh quy hình gấu giòn tan, nhân kem ngọt dịu, thơm béo.',
      detailDescription: 'Bánh quy giòn tan với tạo hình chú gấu đáng yêu kết hợp lớp nhân kem ngọt dịu, thơm béo.',
      storyHeadline: ['GIÒN TAN.', 'THƠM BÉO.', 'NGỌT NGÀO VỊ KEM.'],
      storyBody: 'Từng chiếc bánh nhỏ xinh hòa quyện giữa vỏ giòn thơm và nhân kem béo dịu.',
      storyMotto: 'Bánh nhỏ xinh, trao ngọt ngào.',
      specs: makeSpecs(
        'Vỏ bánh giòn xốp kết hợp nhân kem mềm mịn ngọt dịu.',
        'Bơ sữa tự nhiên và kem trái cây thanh nhẹ.',
        'Bảo quản nơi thoáng mát, đậy kín hộp sau khi mở.'
      ),
      catalogImg: './assets/v3/da3b5fd6-cda9-4e75-a2b0-82d99b7bdc93.webp',
      homeImg: './assets/v3/da3b5fd6-cda9-4e75-a2b0-82d99b7bdc93.webp',
      gallery: [
        './assets/v3/4873f019-149b-423c-988b-0da7c448fbe1.webp',
        './assets/v3/efc5ea44-f22e-404e-96ee-1010f9948f7c.webp',
        './assets/v3/4670477d-b5da-42e2-b0a6-bd5e17b41f76.webp',
      ],
      isCatalogMain: true, isFeaturedHome: false, sortOrder: 7,
    },
    {
      id: '8', sku: 'CV-BQ-008', slug: 'banh-quy-bo-nhan-mut',
      category: 'banh-ngot', categoryLabel: 'Bánh ngọt', extraCategories: ['banh-quy'],
      fullName: 'BÁNH QUY BƠ NHÂN MỨT', nameLines: ['BÁNH QUY BƠ', 'NHÂN MỨT'],
      badgeText: 'TRÁI CÂY', price: 70000, unitLabel: '/ cái', stock: 46,
      shortSummary: 'Bánh quy giòn xốp, thơm bơ, nhân mứt trái cây chua ngọt.',
      detailDescription: 'Lớp bánh quy giòn xốp thơm lừng hương bơ kết hợp nhân mứt trái cây chua ngọt.',
      storyHeadline: ['GIÒN XỐP.', 'THƠM BƠ.', 'NGỌT DỊU VỊ MỨT.'],
      storyBody: 'Vị bơ thơm béo hòa quyện cùng tâm mứt trái cây nấu chậm chua ngọt nhẹ nhàng.',
      storyMotto: 'Nhâm nhi bánh thơm, tận hưởng vị ngọt.',
      specs: makeSpecs(
        'Bánh giòn xốp thơm bơ điểm nhân mứt dẻo chua ngọt.',
        'Bơ tươi Pháp và mứt dâu mâm xôi cô đặc tự nhiên.',
        'Bảo quản nơi khô thoáng, thưởng thức cùng trà chiều.'
      ),
      catalogImg: './assets/v3/afb00a41-bcca-4b1d-8d59-95b4886dd87d.webp',
      homeImg: './assets/v3/afb00a41-bcca-4b1d-8d59-95b4886dd87d.webp',
      gallery: [
        './assets/v3/393daa4e-dc01-4a09-92dd-37ce5d38b0b6.webp',
        './assets/v3/38148dfa-d0e7-4d63-917f-45c19d2429f0.webp',
        './assets/v3/249b0865-ba6d-4ccb-9a23-1f0c8e59ff2a.webp',
      ],
      isCatalogMain: true, isFeaturedHome: false, sortOrder: 8,
    },
    {
      id: '9', sku: 'CV-BDL-009', slug: 'banh-tiramisu',
      category: 'banh-dung-lanh', categoryLabel: 'Bánh dùng lạnh', extraCategories: ['banh-ngot'],
      fullName: 'BÁNH TIRAMISU', nameLines: ['BÁNH', 'TIRAMISU'],
      badgeText: 'MÁT LẠNH', price: 50000, unitLabel: '/ cái', stock: 32,
      shortSummary: 'Kem mềm mịn, hương cà phê thơm nồng và cacao đậm đà.',
      detailDescription: 'Lớp kem mascarpone mềm mịn hòa quyện cốt bánh thấm đẫm hương espresso và bột cacao nguyên chất.',
      storyHeadline: ['MỀM MỊN.', 'THƠM NỒNG.', 'ĐẬM ĐÀ CACAO.'],
      storyBody: 'Từng lớp kem phô mai mascarpone béo thanh xếp chồng trên cốt bánh mềm ẩm.',
      storyMotto: 'Chạm nhẹ đầu môi, lan tỏa hương cà phê.',
      specs: makeSpecs(
        'Cốt bánh thấm vị espresso quyện kem mascarpone bông nhẹ.',
        'Phô mai Mascarpone Ý, cà phê rang mộc và bột cacao.',
        'Bảo quản ngăn mát tủ lạnh 2–6°C, dùng ngon trong 48 giờ.'
      ),
      catalogImg: './assets/v3/59afc3bc-b90e-46d0-9012-5c3082a1fb0a.webp',
      homeImg: './assets/v3/59afc3bc-b90e-46d0-9012-5c3082a1fb0a.webp',
      gallery: [
        './assets/v3/59afc3bc-b90e-46d0-9012-5c3082a1fb0a.webp',
        './assets/v3/6e1b3cd4-64d8-4ef0-b776-b42021d609a0.webp',
        './assets/v3/e4f5565b-d3ff-4af9-aab5-cd1b7b3be3ae.webp',
      ],
      isCatalogMain: true, isFeaturedHome: false, sortOrder: 9,
    },

    // --- 9 DÒNG BÁNH TRUNG THU MỚI TỪ FIGMA FRAME 1496:8824 ---
    {
      id: '19', sku: 'CV-TT-001', slug: 'banh-trung-thu-dau-xanh',
      category: 'banh-trung-thu', categoryLabel: 'Bánh trung thu', extraCategories: ['hop-qua'],
      fullName: 'BÁNH TRUNG THU ĐẬU XANH', nameLines: ['BÁNH TRUNG THU', 'ĐẬU XANH'],
      badgeText: 'TRUYỀN THỐNG', price: 70000, unitLabel: '/ cái', stock: 60,
      shortSummary: 'Vỏ bánh nướng vàng thơm, ôm lớp nhân đậu xanh mềm mịn, bùi nhẹ.',
      detailDescription: 'Vỏ bánh nướng vàng thơm màu mật ong, ôm trọn lớp nhân đậu xanh sên chậm mềm mịn, bùi nhẹ chuẩn vị truyền thống.',
      storyHeadline: ['VỎ VÀNG THƠM.', 'NHÂN ĐẬU MỊN.', 'TRỌN VỊ ĐOÀN VIÊN.'],
      storyBody: 'Đậu xanh đãi vỏ ninh nhuyễn và sên tay tỉ mỉ để giữ độ ẩm mịn tự nhiên, vị ngọt thanh không gắt.',
      storyMotto: 'Gìn giữ vị quen. Kết nối tình thân.',
      specs: makeSpecs(
        'Vỏ bánh nướng mềm thơm ôm lớp nhân đậu xanh nhuyễn mịn, bùi thanh.',
        'Đậu xanh tuyển chọn hạt mẩy và mật đường ủ truyền thống.',
        'Bảo quản nơi khô thoáng, thưởng thức cùng chén trà sen nóng.'
      ),
      catalogImg: './assets/v3/a633cf64-571c-4290-90df-d0b84a388493.webp',
      homeImg: './assets/v3/a633cf64-571c-4290-90df-d0b84a388493.webp',
      gallery: [
        './assets/v3/a633cf64-571c-4290-90df-d0b84a388493.webp',
        './assets/v3/cb86066e-b610-41d3-a567-dc47317a2620.webp',
        './assets/v3/c6d21d28-9ed8-4f24-a0d5-422984b28fbc.webp',
      ],
      isCatalogMain: true, isFeaturedHome: false, sortOrder: 19,
    },
    {
      id: '20', sku: 'CV-TT-002', slug: 'banh-trung-thu-macha-trung-muoi',
      category: 'banh-trung-thu', categoryLabel: 'Bánh trung thu', extraCategories: ['hop-qua'],
      fullName: 'BÁNH TRUNG THU MATCHA TRỨNG MUỐI', nameLines: ['BÁNH TRUNG THU', 'MATCHA TRỨNG MUỐI'],
      badgeText: 'BÁN CHẠY', price: 70000, unitLabel: '/ cái', stock: 55,
      shortSummary: 'Nhân matcha thơm vị trà, đắng nhẹ, cân bằng với vị mặn béo của trứng.',
      detailDescription: 'Nhân trà xanh matcha thơm mát, chát dịu nhẹ nhàng cân bằng hoàn hảo với lòng đỏ trứng muối bùi mặn béo.',
      storyHeadline: ['THƠM VỊ TRÀ.', 'MẶN BÉO.', 'CÂN BẰNG TINH TẾ.'],
      storyBody: 'Sự giao thoa hiện đại giữa bột trà xanh thanh khiết và lòng đỏ trứng muối vàng ươm.',
      storyMotto: 'Chút thanh mát trà xanh giữa đêm trăng sáng.',
      specs: makeSpecs(
        'Nhân matcha dẻo mịn, hậu trà thơm nhẹ quyện trứng muối mặn bùi.',
        'Bột trà xanh nguyên chất, hạt sen nền mịn và trứng vịt muối.',
        'Đậy kín sau khi cắt bánh, dùng kèm trà ô long ấm.'
      ),
      catalogImg: './assets/v3/2419c3cb-04ce-49ce-996e-95b0d59ea31d.webp',
      homeImg: './assets/v3/2419c3cb-04ce-49ce-996e-95b0d59ea31d.webp',
      gallery: [
        './assets/v3/2419c3cb-04ce-49ce-996e-95b0d59ea31d.webp',
        './assets/v3/a633cf64-571c-4290-90df-d0b84a388493.webp',
        './assets/v3/c6d21d28-9ed8-4f24-a0d5-422984b28fbc.webp',
      ],
      isCatalogMain: true, isFeaturedHome: false, sortOrder: 20,
    },
    {
      id: '21', sku: 'CV-TT-003', slug: 'banh-trung-thu-thap-cam',
      category: 'banh-trung-thu', categoryLabel: 'Bánh trung thu', extraCategories: ['hop-qua'],
      fullName: 'BÁNH TRUNG THU THẬP CẨM', nameLines: ['BÁNH TRUNG THU', 'THẬP CẨM'],
      badgeText: 'ĐẶC TRƯNG', price: 75000, unitLabel: '/ cái', stock: 68,
      shortSummary: 'Nhân thập cẩm mặn ngọt hài hòa, xen chút giòn bùi của các loại hạt.',
      detailDescription: 'Nhân thập cẩm truyền thống mặn ngọt hài hòa, quy tụ hạt điều, hạt dưa, mứt bí, lạp xưởng, lá chanh và trứng muối.',
      storyHeadline: ['ĐẦY ĐẶN.', 'HÀI HÒA.', 'HỒN CỐT TRĂNG XƯA.'],
      storyBody: 'Lưu giữ đúng hương lá chanh thanh mảnh và độ giòn bùi của ngũ hạt rang mộc.',
      storyMotto: 'Vẹn vị đoàn viên trong từng lát cắt.',
      specs: makeSpecs(
        'Nhân hạt giòn bùi đan xen vị mặn ngọt đậm đà và hương lá chanh.',
        'Ngũ hạt rang mới, mứt cổ truyền, lạp xưởng thượng hạng và trứng muối.',
        'Bảo quản nơi thoáng mát, nhâm nhi cùng trà mạn đậm vị.'
      ),
      catalogImg: './assets/v3/2b94f885-72d6-4a19-b89a-83d8dc504c16.webp',
      homeImg: './assets/v3/2b94f885-72d6-4a19-b89a-83d8dc504c16.webp',
      gallery: [
        './assets/v3/2b94f885-72d6-4a19-b89a-83d8dc504c16.webp',
        './assets/v3/efdb3962-568e-4ce1-8d8f-f16c3b2a2bf0.webp',
        './assets/v3/c6d21d28-9ed8-4f24-a0d5-422984b28fbc.webp',
      ],
      isCatalogMain: true, isFeaturedHome: false, sortOrder: 21,
    },
    {
      id: '22', sku: 'CV-TT-004', slug: 'banh-trung-thu-socola',
      category: 'banh-trung-thu', categoryLabel: 'Bánh trung thu', extraCategories: ['socola', 'hop-qua'],
      fullName: 'BÁNH TRUNG THU SOCOLA', nameLines: ['BÁNH TRUNG THU', 'SOCOLA'],
      badgeText: 'HIỆN ĐẠI', price: 70000, unitLabel: '/ cái', stock: 48,
      shortSummary: 'Nhân socola mềm mịn, thơm đậm vị cacao, ngọt dịu và hơi đắng nhẹ.',
      detailDescription: 'Nhân socola đen mềm mịn, thơm đậm vị cacao nguyên chất, vị ngọt dịu cân bằng cùng hậu đắng thanh lịch.',
      storyHeadline: ['ĐẬM CACAO.', 'MỀM MỊN.', 'PHÁ CÁCH HIỆN ĐẠI.'],
      storyBody: 'Kết hợp kỹ nghệ bánh nướng Á Đông với sô-cô-la nguyên chất đầy cuốn hút.',
      storyMotto: 'Ngọt đắng tinh tế, gắn kết yêu thương.',
      specs: makeSpecs(
        'Nhân cacao dẻo mượt, đậm hương socola với hậu đắng nhẹ.',
        'Bột cacao nguyên chất, sô-cô-la đen 70% và hạt sen nền mịn.',
        'Dùng ngon ở nhiệt độ phòng hoặc làm mát nhẹ trước khi cắt.'
      ),
      catalogImg: './assets/v3/da3aa489-22b3-4c1c-ad86-79675108efaf.webp',
      homeImg: './assets/v3/da3aa489-22b3-4c1c-ad86-79675108efaf.webp',
      gallery: [
        './assets/v3/da3aa489-22b3-4c1c-ad86-79675108efaf.webp',
        './assets/v3/2419c3cb-04ce-49ce-996e-95b0d59ea31d.webp',
        './assets/v3/c6d21d28-9ed8-4f24-a0d5-422984b28fbc.webp',
      ],
      isCatalogMain: true, isFeaturedHome: false, sortOrder: 22,
    },
    {
      id: '23', sku: 'CV-TT-005', slug: 'banh-trung-thu-khoai-mon',
      category: 'banh-trung-thu', categoryLabel: 'Bánh trung thu', extraCategories: ['hop-qua'],
      fullName: 'BÁNH TRUNG THU KHOAI MÔN', nameLines: ['BÁNH TRUNG THU', 'KHOAI MÔN'],
      badgeText: 'BÙI DẺO', price: 40000, unitLabel: '/ cái', stock: 52,
      shortSummary: 'Nhân khoai môn mềm dẻo, bùi béo, có hương thơm nhẹ và vị ngọt dịu.',
      detailDescription: 'Nhân khoai môn tím tự nhiên mềm dẻo, bùi béo, lan tỏa hương thơm mộc mạc và vị ngọt dịu dàng.',
      storyHeadline: ['MỀM DẺO.', 'BÙI BÉO.', 'SẮC TÍM DỊU DÀNG.'],
      storyBody: 'Khoai môn sáp hấp chín sên chậm giữ trọn sắc tím tự nhiên và vị bùi dẻo thân thuộc.',
      storyMotto: 'Mộc mạc vị khoai, ấm áp tình thân.',
      specs: makeSpecs(
        'Vỏ nướng mỏng mềm ôm nhân khoai môn dẻo bùi, ít ngọt.',
        'Khoai môn sáp tươi tuyển chọn, hạt dưa rang và mật đường thanh.',
        'Bảo quản nơi khô mát, dùng kèm trà lài hoặc trà xanh.'
      ),
      catalogImg: './assets/v3/f0236d86-b294-439a-9fe3-6de3bf76fcf7.webp',
      homeImg: './assets/v3/f0236d86-b294-439a-9fe3-6de3bf76fcf7.webp',
      gallery: [
        './assets/v3/f0236d86-b294-439a-9fe3-6de3bf76fcf7.webp',
        './assets/v3/a633cf64-571c-4290-90df-d0b84a388493.webp',
        './assets/v3/c6d21d28-9ed8-4f24-a0d5-422984b28fbc.webp',
      ],
      isCatalogMain: true, isFeaturedHome: false, sortOrder: 23,
    },
    {
      id: '24', sku: 'CV-TT-006', slug: 'banh-trung-thu-sau-rieng',
      category: 'banh-trung-thu', categoryLabel: 'Bánh trung thu', extraCategories: ['hop-qua'],
      fullName: 'BÁNH TRUNG THU SẦU RIÊNG', nameLines: ['BÁNH TRUNG THU', 'SẦU RIÊNG'],
      badgeText: 'ĐẬM HƯƠNG', price: 50000, unitLabel: '/ cái', stock: 44,
      shortSummary: 'Nhân sầu riêng béo mịn, dậy hương đặc trưng ngay từ miếng đầu tiên.',
      detailDescription: 'Nhân sầu riêng chín cây hòa quyện đậu xanh mịn màng, béo thơm dậy hương đặc trưng.',
      storyHeadline: ['BÉO MỊN.', 'DẬY HƯƠNG.', 'NGỌT NGÀO PHƯƠNG NAM.'],
      storyBody: 'Thịt sầu riêng tươi chín tự nhiên sên cùng nền đậu xanh mịn giữ trọn hương thơm nồng nàn.',
      storyMotto: 'Hương vị nồng nàn cho đêm trăng đáng nhớ.',
      specs: makeSpecs(
        'Lớp vỏ mềm dẻo ôm nhân sầu riêng sánh mịn, thơm béo.',
        'Cơm sầu riêng Ri6 chín cây và đậu xanh đãi vỏ.',
        'Đậy kín hộp sau khi mở, thưởng thức cùng trà nóng.'
      ),
      catalogImg: './assets/v3/7210fb82-126e-4496-b450-da007c47cf78.webp',
      homeImg: './assets/v3/7210fb82-126e-4496-b450-da007c47cf78.webp',
      gallery: [
        './assets/v3/7210fb82-126e-4496-b450-da007c47cf78.webp',
        './assets/v3/4d534a7f-1b79-4991-89d1-d3f305d75553.webp',
        './assets/v3/c6d21d28-9ed8-4f24-a0d5-422984b28fbc.webp',
      ],
      isCatalogMain: true, isFeaturedHome: false, sortOrder: 24,
    },
    {
      id: '25', sku: 'CV-TT-007', slug: 'banh-trung-thu-hat-sen',
      category: 'banh-trung-thu', categoryLabel: 'Bánh trung thu', extraCategories: ['hop-qua'],
      fullName: 'BÁNH TRUNG THU HẠT SEN', nameLines: ['BÁNH TRUNG THU', 'HẠT SEN'],
      badgeText: 'THANH TAO', price: 70000, unitLabel: '/ cái', stock: 58,
      shortSummary: 'Nhân hạt sen mịn màng, bùi thanh và để lại vị ngọt nhẹ nơi đầu lưỡi.',
      detailDescription: 'Nhân hạt sen Huế sên nhuyễn mịn màng, bùi thanh thuần khiết và để lại vị ngọt nhẹ nơi đầu lưỡi.',
      storyHeadline: ['MỊN MÀNG.', 'BÙI THANH.', 'TINH HOA SEN VIỆT.'],
      storyBody: 'Từ những hạt sen bở thơm được tách tâm kỹ lưỡng và sên nhỏ lửa nhiều giờ.',
      storyMotto: 'Thanh tao hương sen, sum vầy đêm trăng.',
      specs: makeSpecs(
        'Nhân sen mượt mà tan nhẹ, vị ngọt thanh thoang thoảng.',
        'Hạt sen Huế tuyển chọn, hạt dưa tách vỏ và mật đường.',
        'Thưởng thức hoàn hảo cùng ấm trà ướp sen Tây Hồ.'
      ),
      catalogImg: './assets/v3/4d534a7f-1b79-4991-89d1-d3f305d75553.webp',
      homeImg: './assets/v3/4d534a7f-1b79-4991-89d1-d3f305d75553.webp',
      gallery: [
        './assets/v3/4d534a7f-1b79-4991-89d1-d3f305d75553.webp',
        './assets/v3/a633cf64-571c-4290-90df-d0b84a388493.webp',
        './assets/v3/cb86066e-b610-41d3-a567-dc47317a2620.webp',
      ],
      isCatalogMain: true, isFeaturedHome: false, sortOrder: 25,
    },
    {
      id: '26', sku: 'CV-TT-008', slug: 'banh-trung-thu-dau-do',
      category: 'banh-trung-thu', categoryLabel: 'Bánh trung thu', extraCategories: ['hop-qua'],
      fullName: 'BÁNH TRUNG THU ĐẬU ĐỎ', nameLines: ['BÁNH TRUNG THU', 'ĐẬU ĐỎ'],
      badgeText: 'NGỌT DỊU', price: 70000, unitLabel: '/ cái', stock: 50,
      shortSummary: 'Nhân đậu đỏ mềm mịn, thơm vị đậu, bùi nhẹ và ngọt vừa.',
      detailDescription: 'Nhân đậu đỏ Azuki ninh mềm sên mịn, thơm vị đậu tự nhiên, bùi nhẹ và ngọt vừa phải.',
      storyHeadline: ['MỀM MỊN.', 'THƠM BÙI.', 'MAY MẮN ĐOÀN VIÊN.'],
      storyBody: 'Đậu đỏ tượng trưng cho lời chúc may mắn và an lành được chế biến ít ngọt.',
      storyMotto: 'Trao sắc đỏ may mắn, gửi trọn chân tình.',
      specs: makeSpecs(
        'Nhân đậu đỏ mịn dẻo, bùi thơm hòa cùng vỏ nướng vàng ươm.',
        'Đậu đỏ Azuki hạt nhỏ thơm bùi và mật đường thủ công.',
        'Bảo quản nơi khô thoáng, dùng cùng trà gạo rang.'
      ),
      catalogImg: './assets/v3/d1e79cfb-6b4b-43de-baf8-ef1ea8331d81.webp',
      homeImg: './assets/v3/d1e79cfb-6b4b-43de-baf8-ef1ea8331d81.webp',
      gallery: [
        './assets/v3/d1e79cfb-6b4b-43de-baf8-ef1ea8331d81.webp',
        './assets/v3/f0236d86-b294-439a-9fe3-6de3bf76fcf7.webp',
        './assets/v3/c6d21d28-9ed8-4f24-a0d5-422984b28fbc.webp',
      ],
      isCatalogMain: true, isFeaturedHome: false, sortOrder: 26,
    },
    {
      id: '27', sku: 'CV-TT-009', slug: 'banh-trung-thu-me-den',
      category: 'banh-trung-thu', categoryLabel: 'Bánh trung thu', extraCategories: ['hop-qua'],
      fullName: 'BÁNH TRUNG THU MÈ ĐEN', nameLines: ['BÁNH TRUNG THU', 'MÈ ĐEN'],
      badgeText: 'THƯỢNG HẠNG', price: 50000, unitLabel: '/ cái', stock: 46,
      shortSummary: 'Nhân mè đen dậy mùi mè rang, vị béo bùi đậm đà và ngọt nhẹ.',
      detailDescription: 'Vỏ bánh tinh than tre ôm lớp nhân mè đen rang mộc dậy hương thơm nồng cùng tâm kem sữa mềm mượt.',
      storyHeadline: ['THƠM MÈ RANG.', 'BÉO BÙI.', 'DƯ VỊ SÂU LẮNG.'],
      storyBody: 'Mè đen hạt chắc được rang vừa lửa rồi xay mịn sên chậm, mang lại sắc đen sang trọng.',
      storyMotto: 'Đậm đà hương mè rang, tinh tế vị trăng rằm.',
      specs: makeSpecs(
        'Nhân mè đen sánh mịn dậy mùi thơm rang mộc cùng tâm kem béo dịu.',
        'Mè đen rang thủ công, nhân kem sữa nhẹ và vỏ bánh mềm.',
        'Bảo quản nơi thoáng mát, nhâm nhi cùng trà ô long.'
      ),
      catalogImg: './assets/v3/eeb1ce21-91c5-40de-a575-23a00c66819c.webp',
      homeImg: './assets/v3/eeb1ce21-91c5-40de-a575-23a00c66819c.webp',
      gallery: [
        './assets/v3/eeb1ce21-91c5-40de-a575-23a00c66819c.webp',
        './assets/v3/da3aa489-22b3-4c1c-ad86-79675108efaf.webp',
        './assets/v3/c6d21d28-9ed8-4f24-a0d5-422984b28fbc.webp',
      ],
      isCatalogMain: true, isFeaturedHome: false, sortOrder: 27,
    },

    // --- CÁC DÒNG HỘP QUÀ & ĐẶC TUYỂN BẾP CỔ VIỆT ---
    {
      id: '14', sku: 'CV-HQ-001', slug: 'hop-qua-tu-nguyet',
      category: 'hop-qua', categoryLabel: 'Hộp quà', extraCategories: ['banh-trung-thu'],
      fullName: 'HỘP QUÀ TỨ NGUYỆT', nameLines: ['HỘP QUÀ', 'TỨ NGUYỆT'],
      badgeText: 'QUÀ BIẾU', price: 265000, unitLabel: '/ hộp', stock: 25,
      shortSummary: 'Bốn chiếc bánh trung thu tuyển chọn trong hộp sơn đỏ sang trọng kèm thiệp chúc.',
      detailDescription: 'Hộp quà Tứ Nguyệt gồm bốn hương vị đặc sắc nhất của Cổ Việt trong thiết kế hộp đỏ son sang trọng.',
      storyHeadline: ['TRỌN VẸN.', 'CHỈN CHU.', 'ĐẬM TÌNH THÂN.'],
      storyBody: 'Đóng gói tỉ mỉ kèm túi giấy và thiệp chúc tay để trao gửi tấm lòng trân quý mùa đoàn viên.',
      storyMotto: 'Món quà đoàn viên, lưu giữ vị quen.',
      specs: makeSpecs(
        'Kết hợp 4 vị bánh nướng thập cẩm, hạt sen, matcha và đậu xanh.',
        'Hộp cứng ép kim cao cấp kèm túi xách đồng bộ.',
        'Bảo quản nơi thoáng mát, dùng trong vòng 15 ngày.'
      ),
      catalogImg: './assets/v3/c6d21d28-9ed8-4f24-a0d5-422984b28fbc.webp',
      homeImg: './assets/v3/0e40e42c-d3ba-47a9-8e2d-03bb33b3d714.webp',
      gallery: [
        './assets/v3/c6d21d28-9ed8-4f24-a0d5-422984b28fbc.webp',
        './assets/v3/0e40e42c-d3ba-47a9-8e2d-03bb33b3d714.webp',
        './assets/v3/82ced8c9-e00f-4318-a4fe-18836b693ee3.webp',
      ],
      isCatalogMain: false, isFeaturedHome: false, sortOrder: 14,
    },
    {
      id: '15', sku: 'CV-HQ-002', slug: 'banh-kim-nguyet',
      category: 'hop-qua', categoryLabel: 'Hộp quà', extraCategories: ['banh-trung-thu'],
      fullName: 'HỘP QUÀ KIM NGUYỆT', nameLines: ['HỘP QUÀ', 'KIM NGUYỆT'],
      badgeText: 'CAO CẤP', price: 380000, unitLabel: '/ hộp', stock: 30,
      shortSummary: 'Bộ hộp quà Kim Nguyệt kết hợp bánh nướng trứng muối và trà sen thượng hạng.',
      detailDescription: 'Vỏ bánh nướng vàng óng ả ôm trọn nhân hạt sen trứng muối bùi béo đi kèm hộp trà sen Tây Hồ.',
      storyHeadline: ['VÀNG ÓNG.', 'ĐẬM ĐÀ.', 'VỊ ĐOÀN VIÊN.'],
      storyBody: 'Thức quà biếu trang trọng dành tặng gia đình và đối tác thân thiết.',
      storyMotto: 'Gìn giữ vị quen. Kết nối tình thân.',
      specs: makeSpecs(
        'Bánh nướng mềm thơm kết hợp trà sen thanh khiết.',
        'Hạt sen Huế, lòng đỏ trứng muối ủ vừa độ và trà sen.',
        'Bảo quản nơi thoáng mát, tránh ẩm.'
      ),
      catalogImg: './assets/v3/cb86066e-b610-41d3-a567-dc47317a2620.webp',
      homeImg: './assets/v3/cb86066e-b610-41d3-a567-dc47317a2620.webp',
      gallery: [
        './assets/v3/cb86066e-b610-41d3-a567-dc47317a2620.webp',
        './assets/v3/b5fd242e-2ee3-4bbc-a50d-9c8569711ecd.webp',
        './assets/v3/e20a7dac-1ff3-403c-a7b4-e52a585e2931.webp',
      ],
      isCatalogMain: false, isFeaturedHome: false, sortOrder: 15,
    },
    {
      id: '13', sku: 'CV-VN-001', slug: 'croissant-bo-normandy',
      category: 'banh-ngot', categoryLabel: 'Bánh ngọt', extraCategories: [],
      fullName: 'CROISSANT BƠ NORMANDY', nameLines: ['CROISSANT BƠ', 'NORMANDY'],
      badgeText: 'NÓNG HỔI', price: 55000, unitLabel: '/ cái', stock: 54,
      shortSummary: 'Ngàn lớp bánh vàng óng, giòn nhẹ bên ngoài, thơm lừng bơ AOP.',
      detailDescription: 'Cán gập 27 lớp chuẩn Pháp từ bột mì hữu cơ và bơ tươi lên men Charentes-Poitou AOP 84%.',
      storyHeadline: ['NGÀN LỚP.', 'VÀNG RUỘM.', 'THƠM BƠ PHÁP.'],
      storyBody: 'Ủ lạnh chậm 48 giờ giúp từng thớ bánh nở tổ ong mềm xốp bên trong.',
      storyMotto: 'Bữa sáng chuẩn vị cùng tách cà phê ấm.',
      specs: makeSpecs(
        'Vỏ ngàn lớp giòn tan, ruột tổ ong mềm dai thơm bơ.',
        'Bơ tươi Charentes-Poitou AOP 84% và bột mì hữu cơ T55.',
        'Làm nóng nhẹ ở 170°C trong 3 phút trước khi dùng.'
      ),
      catalogImg: './assets/5b866788-f917-49e9-bd22-67521b4fdd24.webp',
      homeImg: './assets/5b866788-f917-49e9-bd22-67521b4fdd24.webp',
      gallery: [
        './assets/v3/2fc21c3e-39aa-4d7c-9797-60445bab3ac3.webp',
        './assets/v3/6e90a72e-ab41-4b84-b8d0-19a95e2a840f.webp',
        './assets/5b866788-f917-49e9-bd22-67521b4fdd24.webp',
      ],
      isCatalogMain: false, isFeaturedHome: false, sortOrder: 13,
    },
    {
      id: '16', sku: 'CV-BDL-002', slug: 'banh-mousse-viet-quat',
      category: 'banh-dung-lanh', categoryLabel: 'Bánh dùng lạnh', extraCategories: [],
      fullName: 'BÁNH MOUSSE VIỆT QUẤT', nameLines: ['BÁNH MOUSSE', 'VIỆT QUẤT'],
      badgeText: 'THANH MÁT', price: 55000, unitLabel: '/ cái', stock: 26,
      shortSummary: 'Lớp mousse mềm mịn kết hợp vị việt quất chua ngọt và đế cacao.',
      detailDescription: 'Lớp mousse mềm mịn kết hợp vị việt quất tươi chua ngọt tự nhiên và đế bông lan cacao.',
      storyHeadline: ['MỀM MỊN.', 'CHUA THANH.', 'MÁT LẠNH.'],
      storyBody: 'Việt quất tươi xay nhuyễn hòa quyện kem lạnh tạo sắc tím trang nhã.',
      storyMotto: 'Chút dịu mát cho ngày thêm thư thái.',
      specs: makeSpecs(
        'Mousse tan mịn trên đầu lưỡi, chua nhẹ cân bằng béo dịu.',
        'Việt quất tươi, kem whipping Pháp và cốt bông lan cacao.',
        'Giữ lạnh 2–6°C trước khi dùng.'
      ),
      catalogImg: './assets/v3/9f9de482-e741-4556-8c92-51af615bb480.webp',
      homeImg: './assets/v3/9f9de482-e741-4556-8c92-51af615bb480.webp',
      gallery: [
        './assets/v3/9f9de482-e741-4556-8c92-51af615bb480.webp',
        './assets/v3/6158f9e2-2449-4288-9d25-848cc0385c96.webp',
        './assets/v3/1f0746a5-735e-4a54-8ff5-220448f28c48.webp',
      ],
      isCatalogMain: false, isFeaturedHome: false, sortOrder: 16,
    },
  ];

  window.CoVietData = {
    ASSETS: ASSETS,
    CATEGORIES: CATEGORIES,
    FALLBACK_PRODUCTS: FALLBACK_PRODUCTS,
    normalizeImgPath: normalizeImgPath,
    formatVND: formatVND,
    escapeHtml: escapeHtml,
  };
})();
