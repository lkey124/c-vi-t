import { ASSETS } from './assets';

export interface ProductItem {
  id: string;
  slug: string;
  category: 'eclair' | 'choux' | 'viennoiserie' | 'giftbox';
  nameLines: string[];
  fullName: string;
  badgeText: string;
  badgeTheme: 'dark' | 'crimson' | 'gold';
  homeSummaryLines: string[];
  catalogSummaryLines: string[];
  detailDescription: string;
  price: number;
  priceFormatted: string;
  homeImg: string;
  catalogImg: string;
  detailImg: string;
  recImg?: string;
  cropStyle: { width: string; left: string };
  batchTime?: string;
  stockText?: string;
  tags?: Array<{ text: string; variant: 'gold' | 'amber' | 'soft' }>;
  packOptions?: string[];
  recEyebrow?: string;
}

export const PRODUCTS: ProductItem[] = [
  {
    id: 'valrhona-classic',
    slug: 'valrhona-co-dien',
    category: 'eclair',
    nameLines: ['VALRHONA', 'CỔ ĐIỂN'],
    fullName: 'VALRHONA CỔ ĐIỂN',
    badgeText: 'ĐẶC TRƯNG',
    badgeTheme: 'dark',
    homeSummaryLines: ['Kem sô-cô-la đen 70% Guanaja &', 'tráng gương cacao'],
    catalogSummaryLines: ['Kem sô-cô-la đen 70% Guanaja &', 'tráng gương cacao Grand Cru óng ả.'],
    detailDescription:
      'Vỏ su nướng giòn hai lửa, bơm đầy kem sô-cô-la đen 70% Guanaja, phủ tráng gương cacao Grand Cru óng ả.',
    price: 68000,
    priceFormatted: '68.000đ',
    homeImg: ASSETS.homeProdValrhona,
    catalogImg: ASSETS.prodValrhona,
    detailImg: ASSETS.detailMainValrhona,
    cropStyle: { width: '179.02%', left: '-39.51%' },
    stockText: 'CÒN 8 CHIẾC',
    recEyebrow: '70% GUANAJA GRAND CRU',
  },
  {
    id: 'wild-raspberry-rose',
    slug: 'dau-rung-hoa-hong',
    category: 'eclair',
    nameLines: ['DÂU RỪNG', 'HOA HỒNG'],
    fullName: 'DÂU RỪNG HOA HỒNG',
    badgeText: 'YÊU THÍCH ♥',
    badgeTheme: 'crimson',
    homeSummaryLines: ['Mứt mâm xôi chua ngọt & kem mây', 'mascarpone'],
    catalogSummaryLines: ['Mứt mâm xôi chua ngọt tươi mới &', 'kem mây béo mềm thanh khiết.'],
    detailDescription:
      'Sự giao hòa tinh tế giữa mứt mâm xôi rừng nấu chậm chua thanh, hương nước hoa hồng dịu nhẹ và lớp kem mascarpone đánh bông.',
    price: 75000,
    priceFormatted: '75.000đ',
    homeImg: ASSETS.homeProdRaspberry,
    catalogImg: ASSETS.prodRaspberry,
    detailImg: ASSETS.detailRecRaspberry,
    recImg: ASSETS.detailRecRaspberry,
    cropStyle: { width: '179.02%', left: '-39.51%' },
    stockText: 'CÒN 12 CHIẾC',
    recEyebrow: 'MASCARPONE & HOA HỒNG',
  },
  {
    id: 'tahitian-vanilla',
    slug: 'vani-tahiti-nguyen-ban',
    category: 'eclair',
    nameLines: ['VANI TAHITI', 'NGUYÊN BẢN'],
    fullName: 'VANI TAHITI NGUYÊN BẢN',
    badgeText: 'VANI THƯỢNG HẠNG',
    badgeTheme: 'gold',
    homeSummaryLines: ['Hạt vani tự nhiên & hạt ngọc đường', 'giòn'],
    catalogSummaryLines: ['Hạt vani tự nhiên & hạt ngọc đường', 'giòn rụm thơm lừng.'],
    detailDescription:
      'Kem diplomat ủ lạnh 24 giờ cùng quả vani Tahiti nguyên trái giàu hương hoa cỏ, điểm xuyết hạt ngọc đường giòn tan.',
    price: 65000,
    priceFormatted: '65.000đ',
    homeImg: ASSETS.homeProdVanilla,
    catalogImg: ASSETS.prodVanilla,
    detailImg: ASSETS.detailRecVanilla,
    recImg: ASSETS.detailRecVanilla,
    cropStyle: { width: '183.51%', left: '-41.76%' },
    stockText: 'CÒN 14 CHIẾC',
    recEyebrow: 'VANI TAHITI TỰ NHIÊN',
  },
  {
    id: 'salted-butter-caramel',
    slug: 'caramel-muoi-guerande',
    category: 'eclair',
    nameLines: ['CARAMEL', 'MUỐI', 'GUÉRANDE'],
    fullName: 'CARAMEL MUỐI GUÉRANDE',
    badgeText: 'MUỐI BIỂN PHÁP',
    badgeTheme: 'dark',
    homeSummaryLines: ['Sốt bơ caramel nấu chậm & muối hoa', 'biển giòn'],
    catalogSummaryLines: ['Sốt bơ caramel nấu chậm thơm béo', 'hòa nhịp hạt muối biển giòn tan.'],
    detailDescription:
      'Sốt caramel bơ mặn nấu thủ công bằng bơ Normandy chuẩn AOP, điểm hạt muối hoa biển Guérande cân bằng vị ngọt sâu.',
    price: 70000,
    priceFormatted: '70.000đ',
    homeImg: ASSETS.homeProdCaramel,
    catalogImg: ASSETS.prodCaramel,
    detailImg: ASSETS.detailRecCaramel,
    recImg: ASSETS.detailRecCaramel,
    cropStyle: { width: '183.51%', left: '-41.76%' },
    stockText: 'CÒN 9 CHIẾC',
    recEyebrow: 'MUỐI HOA GUÉRANDE',
  },
  {
    id: 'croissant-normandy',
    slug: 'croissant-bo-normandy',
    category: 'viennoiserie',
    nameLines: ['CROISSANT', 'BƠ', 'NORMANDY'],
    fullName: 'CROISSANT BƠ NORMANDY',
    badgeText: 'NÓNG HỔI',
    badgeTheme: 'crimson',
    homeSummaryLines: ['Bột ngàn lớp xốp giòn rụm, thơm', 'lừng bơ AOP Charentes béo ngậy…'],
    catalogSummaryLines: ['Bột ngàn lớp xốp giòn rụm, thơm', 'lừng bơ AOP Charentes béo ngậy…'],
    detailDescription:
      'Cán gập lamination 27 lớp chuẩn Pháp từ bột mì hữu cơ xay cối đá và bơ tươi lên men Charentes-Poitou AOP 84%.',
    price: 55000,
    priceFormatted: '55.000đ',
    homeImg: ASSETS.prodCroissant,
    catalogImg: ASSETS.prodCroissant,
    detailImg: ASSETS.detailRecCroissant,
    recImg: ASSETS.detailRecCroissant,
    cropStyle: { width: '183.51%', left: '-41.76%' },
    batchTime: 'Mẻ mới 10p',
    stockText: 'Còn 16 chiếc',
    tags: [
      { text: 'BƠ AOP 84%', variant: 'gold' },
      { text: 'Ngàn lớp giòn tan', variant: 'soft' },
    ],
    packOptions: ['1 Cái', 'Combo 3', 'Hộp 6'],
    recEyebrow: 'BƠ AOP 84%',
  },
  {
    id: 'pain-au-chocolat',
    slug: 'pain-au-chocolat',
    category: 'viennoiserie',
    nameLines: ['PAIN AU', 'CHOCOLAT'],
    fullName: 'PAIN AU CHOCOLAT',
    badgeText: 'MỚI RA LÒ',
    badgeTheme: 'dark',
    homeSummaryLines: ['Hai thanh sô-cô-la Valrhona đậm đà', 'cuộn trong từng nếp bột bơ vàng…'],
    catalogSummaryLines: ['Hai thanh sô-cô-la Valrhona đậm đà', 'cuộn trong từng nếp bột bơ vàng…'],
    detailDescription:
      'Hai thanh sô-cô-la đen Valrhona tan chảy ấm nóng ẩn mình giữa lớp vỏ ngàn lớp vàng ruộm thơm bơ Pháp.',
    price: 58000,
    priceFormatted: '58.000đ',
    homeImg: ASSETS.prodPainAuChocolat,
    catalogImg: ASSETS.prodPainAuChocolat,
    detailImg: ASSETS.prodPainAuChocolat,
    cropStyle: { width: '183.51%', left: '-41.76%' },
    batchTime: 'Mẻ mới 25p',
    stockText: 'Còn 10 chiếc',
    tags: [
      { text: '2 THANH VALRHONA', variant: 'amber' },
      { text: 'Bột bơ lên men', variant: 'soft' },
    ],
    packOptions: ['1 Cái', 'Combo 3', 'Hộp 6'],
  },
  {
    id: 'danish-pecan-almond',
    slug: 'danish-ho-dao-hanh-nhan',
    category: 'viennoiserie',
    nameLines: ['DANISH HỒ', 'ĐÀO & HẠNH', 'NHÂN'],
    fullName: 'DANISH HỒ ĐÀO & HẠNH NHÂN',
    badgeText: 'GIỚI HẠN',
    badgeTheme: 'gold',
    homeSummaryLines: ['Hạt hồ đào nướng caramen bùi béo', 'quyện sốt mật ong rừng tự nhiên.'],
    catalogSummaryLines: ['Hạt hồ đào nướng caramen bùi béo', 'quyện sốt mật ong rừng tự nhiên.'],
    detailDescription:
      'Đế bột ngàn lớp xoắn giòn rụm phủ kem hạnh nhân frangipane, hạt hồ đào nướng caramen và mật ong hoa rừng.',
    price: 68000,
    priceFormatted: '68.000đ',
    homeImg: ASSETS.prodDanish,
    catalogImg: ASSETS.prodDanish,
    detailImg: ASSETS.prodDanish,
    cropStyle: { width: '183.51%', left: '-41.76%' },
    batchTime: 'Mẻ mới 35p',
    stockText: 'Còn 7 chiếc',
    tags: [
      { text: 'HỒ ĐÀO CARAMEL', variant: 'amber' },
      { text: 'Mật ong hoa rừng', variant: 'soft' },
    ],
    packOptions: ['1 Cái', 'Combo 3', 'Hộp 6'],
  },
  {
    id: 'choux-vanilla-craquelin',
    slug: 'choux-vani-craquelin',
    category: 'choux',
    nameLines: ['CHOUX VANI', 'CRAQUELIN'],
    fullName: 'CHOUX VANI CRAQUELIN',
    badgeText: 'BÁN CHẠY',
    badgeTheme: 'crimson',
    homeSummaryLines: ['Vỏ xù giòn rụm hạnh nhân giòn rụm,', 'đong đầy kem diplomat ngọt dịu…'],
    catalogSummaryLines: ['Vỏ xù giòn rụm hạnh nhân giòn rụm,', 'đong đầy kem diplomat ngọt dịu…'],
    detailDescription:
      'Lớp vỏ craquelin đường nâu bơ Pháp nướng giòn rụm ôm trọn nhân kem diplomat vani Tahiti tươi mát mịn.',
    price: 48000,
    priceFormatted: '48.000đ',
    homeImg: ASSETS.prodChoux,
    catalogImg: ASSETS.prodChoux,
    detailImg: ASSETS.prodChoux,
    cropStyle: { width: '183.51%', left: '-41.76%' },
    batchTime: 'Mẻ mới 50p',
    stockText: 'Còn 22 chiếc',
    tags: [
      { text: 'KEM DIPLOMAT TƯƠI', variant: 'amber' },
      { text: 'Vỏ xù giòn tan', variant: 'soft' },
    ],
    packOptions: ['1 Cái', 'Hộp 4', 'Hộp 8'],
  },
];

export function formatCurrencyVND(amount: number): string {
  return `${amount.toLocaleString('vi-VN')}đ`;
}
