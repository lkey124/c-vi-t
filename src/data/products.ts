import { ASSETS } from './assets';

export interface ProductItem {
  id: string;
  slug: string;
  category: 'eclair' | 'choux' | 'giftbox' | 'viennoiserie' | 'drink';
  categoryLabel: string;
  nameLines: string[];
  fullName: string;
  badgeText: string;
  badgeTheme: 'dark' | 'crimson' | 'gold';
  homeSummaryLines: string[];
  catalogSummary: string;
  detailDescription: string;
  price: number;
  priceFormatted: string;
  homeImg: string;
  catalogImg: string;
  detailImg: string;
  cropStyle: { width: string; left: string };
  flavor: 'chocolate' | 'berry' | 'vanilla' | 'caramel' | 'butter';
  freshToday?: boolean;
}

export const PRODUCTS: ProductItem[] = [
  {
    id: 'valrhona-classic',
    slug: 'valrhona-co-dien',
    category: 'eclair',
    categoryLabel: 'Éclair',
    nameLines: ['VALRHONA', 'CỔ ĐIỂN'],
    fullName: 'VALRHONA CỔ ĐIỂN',
    badgeText: 'ĐẶC TRƯNG',
    badgeTheme: 'dark',
    homeSummaryLines: ['Kem sô-cô-la đen 70% Guanaja &', 'tráng gương cacao'],
    catalogSummary: 'Kem sô-cô-la đen 70% Guanaja & tráng gương cacao Grand Cru óng ả.',
    detailDescription:
      'Vỏ su nướng giòn hai lửa, bơm đầy kem sô-cô-la đen 70% Guanaja, phủ tráng gương cacao Grand Cru óng ả.',
    price: 68000,
    priceFormatted: '68.000đ',
    homeImg: ASSETS.homeProdValrhona,
    catalogImg: ASSETS.prodValrhona,
    detailImg: ASSETS.detailMainValrhona,
    cropStyle: { width: '179.02%', left: '-39.51%' },
    flavor: 'chocolate',
    freshToday: true,
  },
  {
    id: 'wild-raspberry-rose',
    slug: 'dau-rung-hoa-hong',
    category: 'eclair',
    categoryLabel: 'Éclair',
    nameLines: ['DÂU RỪNG', 'HOA HỒNG'],
    fullName: 'DÂU RỪNG HOA HỒNG',
    badgeText: 'YÊU THÍCH ♥',
    badgeTheme: 'crimson',
    homeSummaryLines: ['Mứt mâm xôi chua ngọt & kem mây', 'mascarpone'],
    catalogSummary: 'Mứt mứt mâm xôi chua ngọt tươi mới & kem mây béo mềm thanh khiết.'.replace(
      'Mứt mứt',
      'Mứt'
    ),
    detailDescription:
      'Sự giao hòa tinh tế giữa mứt mâm xôi rừng nấu chậm chua thanh, hương nước hoa hồng dịu nhẹ và lớp kem mascarpone đánh bông.',
    price: 75000,
    priceFormatted: '75.000đ',
    homeImg: ASSETS.homeProdRaspberry,
    catalogImg: ASSETS.prodRaspberry,
    detailImg: ASSETS.detailRecRaspberry,
    cropStyle: { width: '179.02%', left: '-39.51%' },
    flavor: 'berry',
    freshToday: true,
  },
  {
    id: 'tahitian-vanilla',
    slug: 'vani-tahiti-nguyen-ban',
    category: 'choux',
    categoryLabel: 'Bánh choux giòn',
    nameLines: ['VANI TAHITI', 'NGUYÊN BẢN'],
    fullName: 'VANI TAHITI NGUYÊN BẢN',
    badgeText: 'VANI THƯỢNG HẠNG',
    badgeTheme: 'gold',
    homeSummaryLines: ['Hạt vani tự nhiên & hạt ngọc đường', 'giòn'],
    catalogSummary: 'Hạt vani tự nhiên & hạt ngọc đường giòn rụm thơm lừng.',
    detailDescription:
      'Kem diplomat ủ lạnh 24 giờ cùng quả vani Tahiti nguyên trái giàu hương hoa cỏ, điểm xuyết hạt ngọc đường giòn tan.',
    price: 65000,
    priceFormatted: '65.000đ',
    homeImg: ASSETS.homeProdVanilla,
    catalogImg: ASSETS.prodVanilla,
    detailImg: ASSETS.prodVanilla,
    cropStyle: { width: '183.51%', left: '-41.76%' },
    flavor: 'vanilla',
    freshToday: true,
  },
  {
    id: 'salted-butter-caramel',
    slug: 'caramel-muoi-guerande',
    category: 'eclair',
    categoryLabel: 'Éclair',
    nameLines: ['CARAMEL MUỐI', 'GUÉRANDE'],
    fullName: 'CARAMEL MUỐI GUÉRANDE',
    badgeText: 'MUỐI BIỂN PHÁP',
    badgeTheme: 'dark',
    homeSummaryLines: ['Sốt bơ caramel nấu chậm & muối hoa', 'biển giòn'],
    catalogSummary: 'Sốt bơ caramel nấu chậm thơm béo hòa nhịp hạt muối biển giòn tan.',
    detailDescription:
      'Sốt caramel bơ mặn nấu thủ công bằng bơ Normandy chuẩn AOP, điểm hạt muối hoa biển Guérande cân bằng vị ngọt sâu.',
    price: 70000,
    priceFormatted: '70.000đ',
    homeImg: ASSETS.homeProdCaramel,
    catalogImg: ASSETS.prodCaramel,
    detailImg: ASSETS.prodCaramel,
    cropStyle: { width: '183.51%', left: '-41.76%' },
    flavor: 'caramel',
    freshToday: true,
  },
  {
    id: 'croissant-normandy',
    slug: 'croissant-bo-normandy',
    category: 'viennoiserie',
    categoryLabel: 'Viennoiserie',
    nameLines: ['CROISSANT BƠ', 'NORMANDY'],
    fullName: 'CROISSANT BƠ NORMANDY',
    badgeText: 'NÓNG HỔI',
    badgeTheme: 'crimson',
    homeSummaryLines: ['Bột ngàn lớp xốp giòn rụm, thơm', 'lừng bơ AOP Charentes béo ngậy…'],
    catalogSummary: 'Bột ngàn lớp xốp giòn rụm, thơm lừng bơ AOP Charentes béo ngậy…',
    detailDescription:
      'Cán gập lamination 27 lớp chuẩn Pháp từ bột mì hữu cơ xay cối đá và bơ tươi lên men Charentes-Poitou AOP 84%.',
    price: 55000,
    priceFormatted: '55.000đ',
    homeImg: ASSETS.prodCroissant,
    catalogImg: ASSETS.prodCroissant,
    detailImg: ASSETS.prodCroissant,
    cropStyle: { width: '183.51%', left: '-41.76%' },
    flavor: 'butter',
    freshToday: true,
  },
  {
    id: 'pain-au-chocolat',
    slug: 'pain-au-chocolat',
    category: 'viennoiserie',
    categoryLabel: 'Viennoiserie',
    nameLines: ['PAIN AU', 'CHOCOLAT'],
    fullName: 'PAIN AU CHOCOLAT',
    badgeText: 'MỚI RA LÒ',
    badgeTheme: 'dark',
    homeSummaryLines: ['Hai thanh sô-cô-la Valrhona đậm đà', 'cuộn trong từng nếp bột bơ vàng…'],
    catalogSummary: 'Hai thanh sô-cô-la Valrhona đậm đà cuộn trong từng nếp bột bơ vàng…',
    detailDescription:
      'Hai thanh sô-cô-la đen Valrhona tan chảy ấm nóng ẩn mình giữa lớp vỏ ngàn lớp vàng ruộm thơm bơ Pháp.',
    price: 58000,
    priceFormatted: '58.000đ',
    homeImg: ASSETS.prodPainAuChocolat,
    catalogImg: ASSETS.prodPainAuChocolat,
    detailImg: ASSETS.prodPainAuChocolat,
    cropStyle: { width: '183.51%', left: '-41.76%' },
    flavor: 'chocolate',
    freshToday: true,
  },
];

// Lưới 9 thẻ sản phẩm khớp chính xác 100% bố cục 3x3 trên màn hình Sản Phẩm (1194:1802)
export interface CatalogGridEntry {
  gridKey: string;
  product: ProductItem;
  extraCategory?: 'giftbox' | 'drink';
}

export const CATALOG_GRID_9: CatalogGridEntry[] = [
  { gridKey: 'r1-1', product: PRODUCTS[0] },
  { gridKey: 'r1-2', product: PRODUCTS[1] },
  { gridKey: 'r1-3', product: PRODUCTS[2] },
  { gridKey: 'r2-1', product: PRODUCTS[3], extraCategory: 'giftbox' },
  { gridKey: 'r2-2', product: PRODUCTS[4] },
  { gridKey: 'r2-3', product: PRODUCTS[5] },
  { gridKey: 'r3-1', product: PRODUCTS[3], extraCategory: 'giftbox' },
  { gridKey: 'r3-2', product: PRODUCTS[4], extraCategory: 'drink' },
  { gridKey: 'r3-3', product: PRODUCTS[5], extraCategory: 'giftbox' },
];

export function formatCurrencyVND(amount: number): string {
  return `${amount.toLocaleString('vi-VN')}đ`;
}
