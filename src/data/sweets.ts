export type SweetCategory =
  | 'All'
  | 'Signature Burfi'
  | 'Desi Ghee Laddus'
  | 'Milk & Khoya'
  | 'Dry Fruit Mithai'
  | 'Syrupy Classics'
  | 'Gift Boxes';

export type PackWeight = '250g' | '500g' | '1kg' | '2kg';

export interface SweetItem {
  id: string;
  name: string;
  punjabiSubtitle: string;
  category: Exclude<SweetCategory, 'All'>;
  pricePerKg: number;
  description: string;
  ingredients: string[];
  shelfLife: string;
  badge?: 'Bestseller' | 'Urlana Signature' | 'Fresh Batch' | 'Sugar-Free' | 'Festive Pack';
  isDesiGhee: boolean;
  isSugarFree?: boolean;
  rating: number;
  reviewCount: number;
  image?: string;
  accentColor: string;
  motif: 'burfi' | 'laddu' | 'kalakand' | 'katli' | 'jamun' | 'box';
  availableWeights: PackWeight[];
}

export const WEIGHT_MULTIPLIERS: Record<PackWeight, { factor: number; discount: number; label: string }> = {
  '250g': { factor: 0.25, discount: 1.04, label: '250 g' },
  '500g': { factor: 0.5, discount: 1.0, label: '500 g' },
  '1kg': { factor: 1.0, discount: 0.96, label: '1 kg' },
  '2kg': { factor: 2.0, discount: 0.92, label: '2 kg Family Pack' },
};

export function calculatePackPrice(pricePerKg: number, weight: PackWeight): number {
  const { factor, discount } = WEIGHT_MULTIPLIERS[weight];
  return Math.round((pricePerKg * factor * discount) / 5) * 5;
}

export const CATEGORIES: SweetCategory[] = [
  'All',
  'Signature Burfi',
  'Desi Ghee Laddus',
  'Milk & Khoya',
  'Dry Fruit Mithai',
  'Syrupy Classics',
  'Gift Boxes',
];

export const SWEETS_CATALOG: SweetItem[] = [
  {
    id: 'urlana-plain-khoya-burfi',
    name: 'Urlana Special Khoya Burfi',
    punjabiSubtitle: 'ਅਸਲੀ ਖੋਏ ਦੀ ਬਰਫ਼ੀ',
    category: 'Signature Burfi',
    pricePerKg: 580,
    description:
      'Our flagship recipe since day one in Urlana. Slow-simmered fresh morning buffalo milk khoya, lightly sweetened and scented with freshly pounded green cardamom.',
    ingredients: ['Fresh Farm Buffalo Milk Khoya', 'Sulphur-Free Cane Sugar', 'Green Cardamom', 'Pure Desi Ghee'],
    shelfLife: '7 days (cool & dry) · 14 days refrigerated',
    badge: 'Urlana Signature',
    isDesiGhee: true,
    rating: 4.9,
    reviewCount: 418,
    image: '/images/hero-burfi.jpg',
    accentColor: '#D4942A',
    motif: 'burfi',
    availableWeights: ['250g', '500g', '1kg', '2kg'],
  },
  {
    id: 'shahi-pista-kesar-burfi',
    name: 'Shahi Pista & Kesar Burfi',
    punjabiSubtitle: 'ਪਿਸਤਾ ਕੇਸਰ ਬਰਫ਼ੀ',
    category: 'Signature Burfi',
    pricePerKg: 680,
    description:
      'Velvety pistachio-infused khoya burfi steeped with Pampore saffron strands and crowned with roasted pistachio slivers.',
    ingredients: ['Pure Milk Khoya', 'Roasted Pistachios', 'Kashmiri Saffron', 'Cardamom', 'Desi Ghee'],
    shelfLife: '7 days (cool & dry) · 14 days refrigerated',
    badge: 'Bestseller',
    isDesiGhee: true,
    rating: 4.9,
    reviewCount: 312,
    image: '/images/pista-burfi.jpg',
    accentColor: '#4B7B54',
    motif: 'burfi',
    availableWeights: ['250g', '500g', '1kg', '2kg'],
  },
  {
    id: 'danedar-kalakand',
    name: 'Danedar Milk Cake (Kalakand)',
    punjabiSubtitle: 'ਦਾਣੇਦਾਰ ਮਿਲਕ ਕੇਕ',
    category: 'Milk & Khoya',
    pricePerKg: 620,
    description:
      'Slow-caramelized grainy milk fudge cooked in heavy iron kadhais for 4 hours until a rich golden-brown caramelized heart forms.',
    ingredients: ['Full-Cream Farm Milk', 'Cane Sugar', 'Pure Cow Ghee', 'Pistachio Slivers'],
    shelfLife: '6 days (cool & dry) · 12 days refrigerated',
    badge: 'Bestseller',
    isDesiGhee: true,
    rating: 4.9,
    reviewCount: 287,
    image: undefined,
    accentColor: '#A96024',
    motif: 'kalakand',
    availableWeights: ['250g', '500g', '1kg', '2kg'],
  },
  {
    id: 'desi-ghee-besan-laddu',
    name: 'Desi Ghee Besan Laddu',
    punjabiSubtitle: 'ਦੇਸੀ ਘਿਓ ਦੇ ਬੇਸਣ ਲੱਡੂ',
    category: 'Desi Ghee Laddus',
    pricePerKg: 540,
    description:
      'Coarse stone-ground chana besan roasted patiently in pure desi ghee until nutty and fragrant, studded with crunchy almonds and melon seeds.',
    ingredients: ['Coarse Chana Besan', 'Pure Cow Desi Ghee', 'Bura Sugar', 'Almonds', 'Magaz Seeds'],
    shelfLife: '21 days at room temperature',
    badge: 'Fresh Batch',
    isDesiGhee: true,
    rating: 4.8,
    reviewCount: 245,
    image: undefined,
    accentColor: '#C98A1B',
    motif: 'laddu',
    availableWeights: ['250g', '500g', '1kg', '2kg'],
  },
  {
    id: 'royal-kaju-katli',
    name: 'Royal Kaju Katli',
    punjabiSubtitle: 'ਸ਼ਾਹੀ ਕਾਜੂ ਕਤਲੀ',
    category: 'Dry Fruit Mithai',
    pricePerKg: 1080,
    description:
      'Ultra-smooth cashew fudge crafted from premium W180 whole cashews and lightly finished with pure edible silver leaf.',
    ingredients: ['Whole W180 Cashews', 'Organic Sugar', 'Rose Water', 'Edible Silver Varq'],
    shelfLife: '15 days (cool & dry)',
    badge: 'Bestseller',
    isDesiGhee: true,
    rating: 4.9,
    reviewCount: 356,
    image: undefined,
    accentColor: '#B89B72',
    motif: 'katli',
    availableWeights: ['250g', '500g', '1kg', '2kg'],
  },
  {
    id: 'shahi-motichoor-laddu',
    name: 'Shahi Motichoor Laddu',
    punjabiSubtitle: 'ਮੋਤੀਚੂਰ ਦੇ ਲੱਡੂ',
    category: 'Desi Ghee Laddus',
    pricePerKg: 560,
    description:
      'Melt-in-mouth saffron-kissed tiny boondi pearls fried in pure desi ghee, gently bound with roasted melon seeds and cardamom.',
    ingredients: ['Fine Gram Flour', 'Pure Desi Ghee', 'Saffron Syrup', 'Melon Seeds', 'Pistachios'],
    shelfLife: '5 days (cool & dry) · 10 days refrigerated',
    badge: 'Fresh Batch',
    isDesiGhee: true,
    rating: 4.8,
    reviewCount: 198,
    image: undefined,
    accentColor: '#D96B27',
    motif: 'laddu',
    availableWeights: ['250g', '500g', '1kg', '2kg'],
  },
  {
    id: 'malai-doda-burfi',
    name: 'Punjabi Malai Doda Burfi',
    punjabiSubtitle: 'ਪੰਜਾਬੀ ਡੋਡਾ ਬਰਫ਼ੀ',
    category: 'Milk & Khoya',
    pricePerKg: 640,
    description:
      'Traditional chewy, rich caramelized fudge made from sprouted wheat dalia, thick milk cream, liquid jaggery tones, and crunchy walnuts & cashews.',
    ingredients: ['Sprouted Wheat Dalia', 'Fresh Malai & Milk', 'Desi Ghee', 'Walnuts', 'Cashews'],
    shelfLife: '10 days (cool & dry)',
    badge: 'Urlana Signature',
    isDesiGhee: true,
    rating: 4.9,
    reviewCount: 229,
    accentColor: '#7A3E20',
    motif: 'kalakand',
    availableWeights: ['250g', '500g', '1kg', '2kg'],
  },
  {
    id: 'roasted-besan-burfi',
    name: 'Kesar Besan & Badam Burfi',
    punjabiSubtitle: 'ਬੇਸਣ ਬਦਾਮ ਬਰਫ਼ੀ',
    category: 'Signature Burfi',
    pricePerKg: 560,
    description:
      'Golden square-cut besan burfi enriched with fresh khoya and topped with toasted Mamra almond slivers.',
    ingredients: ['Roasted Besan', 'Milk Khoya', 'Pure Desi Ghee', 'Sliced Almonds', 'Nutmeg'],
    shelfLife: '14 days at room temperature',
    isDesiGhee: true,
    rating: 4.7,
    reviewCount: 164,
    accentColor: '#C57F1F',
    motif: 'burfi',
    availableWeights: ['250g', '500g', '1kg', '2kg'],
  },
  {
    id: 'sugar-free-anjeer-barfi',
    name: 'Sugar-Free Anjeer & Dry Fruit Barfi',
    punjabiSubtitle: 'ਸ਼ੂਗਰ-ਫ੍ਰੀ ਅੰਜੀਰ ਬਰਫ਼ੀ',
    category: 'Dry Fruit Mithai',
    pricePerKg: 1160,
    description:
      'Naturally sweetened with sun-dried Afghani figs and Arabian dates, packed with roasted almonds, pistachios, walnuts, and poppy seeds.',
    ingredients: ['Afghani Figs (Anjeer)', 'Seedless Dates', 'Almonds', 'Pistachios', 'Poppy Seeds'],
    shelfLife: '20 days (cool & dry)',
    badge: 'Sugar-Free',
    isDesiGhee: true,
    isSugarFree: true,
    rating: 4.8,
    reviewCount: 142,
    accentColor: '#6B2D3C',
    motif: 'burfi',
    availableWeights: ['250g', '500g', '1kg'],
  },
  {
    id: 'desi-ghee-gulab-jamun',
    name: 'Hot Desi Ghee Gulab Jamun',
    punjabiSubtitle: 'ਗਰਮਾ-ਗਰਮ ਗੁਲਾਬ ਜਾਮੁਨ',
    category: 'Syrupy Classics',
    pricePerKg: 480,
    description:
      'Soft, pillowy khoya & chenna dumplings fried gently in desi ghee and soaked in aromatic saffron-cardamom rose syrup.',
    ingredients: ['Fresh Khoya', 'Paneer Chenna', 'Saffron Rose Syrup', 'Cardamom', 'Pistachio Dust'],
    shelfLife: '4 days refrigerated (best served warm)',
    badge: 'Fresh Batch',
    isDesiGhee: true,
    rating: 4.9,
    reviewCount: 305,
    image: undefined,
    accentColor: '#8B341C',
    motif: 'jamun',
    availableWeights: ['500g', '1kg', '2kg'],
  },
  {
    id: 'gond-atta-dryfruit-laddu',
    name: 'Winter Gond & Desi Ghee Panjiri Laddu',
    punjabiSubtitle: 'ਗੂੰਦ ਤੇ ਆਟੇ ਦੇ ਲੱਡੂ',
    category: 'Desi Ghee Laddus',
    pricePerKg: 720,
    description:
      'Nourishing family favorite crafted with puffed edible gum (gond), whole wheat flour, crushed dry fruits, and pure A2 cow ghee.',
    ingredients: ['Edible Gond', 'Whole Wheat Atta', 'Pure Cow Ghee', 'Almonds', 'Cashews', 'Jaggery'],
    shelfLife: '25 days at room temperature',
    isDesiGhee: true,
    rating: 4.9,
    reviewCount: 186,
    accentColor: '#9E5826',
    motif: 'laddu',
    availableWeights: ['500g', '1kg', '2kg'],
  },
  {
    id: 'urlana-shagun-gift-box',
    name: 'Urlana Shagun 4-Assorted Gift Box',
    punjabiSubtitle: 'ਸ਼ਗਨ ਮਠਿਆਈ ਡੱਬਾ',
    category: 'Gift Boxes',
    pricePerKg: 760,
    description:
      'Signature gold-embossed rigid keepsake box filled with Urlana Khoya Burfi, Shahi Pista Burfi, Kaju Katli, and Desi Ghee Besan Laddu.',
    ingredients: ['Khoya Burfi (250g)', 'Pista Burfi (250g)', 'Kaju Katli (250g)', 'Besan Laddu (250g)'],
    shelfLife: '10 days (cool & dry)',
    badge: 'Festive Pack',
    isDesiGhee: true,
    rating: 5.0,
    reviewCount: 174,
    image: undefined,
    accentColor: '#6B1D2F',
    motif: 'box',
    availableWeights: ['1kg', '2kg'],
  },
];

export const CUSTOM_BOX_ELIGIBLE_IDS = [
  'urlana-plain-khoya-burfi',
  'shahi-pista-kesar-burfi',
  'danedar-kalakand',
  'desi-ghee-besan-laddu',
  'royal-kaju-katli',
  'shahi-motichoor-laddu',
  'malai-doda-burfi',
  'sugar-free-anjeer-barfi',
];
