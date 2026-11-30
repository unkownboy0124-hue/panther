export interface ProductSizeSpec {
  size: 'S' | 'M' | 'L' | 'XL';
  chestCm: number;
  lengthCm: number;
  shoulderCm: number;
  stock: number;
}

export interface ProductGalleryView {
  id: string;
  label: string;
  src: string;
  alt: string;
}

export interface CapsuleProduct {
  id: string;
  name: string;
  subtitle: string;
  price: number;
  edition: string;
  description: string;
  materials: string[];
  images: ProductGalleryView[];
  sizes: ProductSizeSpec[];
}

export interface CampaignScene {
  id: string;
  indexLabel: string;
  title: string;
  caption: string;
  src: string;
  alt: string;
  focalClass: string;
}

export const CAMPAIGN_IMAGES = {
  pantherHero: '/src/assets/images/hero_panther_crimson_1796034641206.jpg',
  modelPanther: '/src/assets/images/campaign_model_panther_1796034641871.jpg',
  macroLeather: '/src/assets/images/macro_rosette_leather_1796034642518.jpg',
  bomberFront: '/src/assets/images/product_bomber_front_1796034643609.jpg',
  bomberBack: '/src/assets/images/product_bomber_back_1796034644489.jpg',
  lookbookPortrait: '/src/assets/images/lookbook_portrait_split_1796034643984.jpg',
} as const;

export const CAMPAIGN_SCENES: CampaignScene[] = [
  {
    id: 'scene-panther',
    indexLabel: '01',
    title: 'BORN BLACK.',
    caption: 'Studio I — Panthera Pardus on Crimson Cyclorama',
    src: CAMPAIGN_IMAGES.pantherHero,
    alt: 'Black panther snarling against vivid crimson studio backdrop',
    focalClass: 'object-cover object-[70%_center]',
  },
  {
    id: 'scene-walk',
    indexLabel: '02',
    title: 'SHADOW WALK.',
    caption: 'Studio II — Drop 01 Rosette Silhouette',
    src: CAMPAIGN_IMAGES.modelPanther,
    alt: 'Model in black rosette-embossed leather bomber walking beside black panther on crimson floor',
    focalClass: 'object-cover object-center',
  },
  {
    id: 'scene-calfskin',
    indexLabel: '03',
    title: 'ITALIAN GRAIN.',
    caption: 'Studio III — Tonal Rosette Calfskin & Polished Hardware',
    src: CAMPAIGN_IMAGES.macroLeather,
    alt: 'Macro view of black rosette-embossed Italian leather jacket and silver Italia zipper',
    focalClass: 'object-cover object-center',
  },
  {
    id: 'scene-stare',
    indexLabel: '04',
    title: 'NOIR ATELIER.',
    caption: 'Studio IV — Limited Numbered Edition of 10',
    src: CAMPAIGN_IMAGES.lookbookPortrait,
    alt: 'Close-up editorial portrait of model in glossy black embossed leather bomber on red studio wall',
    focalClass: 'object-cover object-top',
  },
];

export const ROSETTE_BOMBER: CapsuleProduct = {
  id: 'milanist-rosette-bomber',
  name: 'THE ROSETTE BOMBER',
  subtitle: 'Drop 01 · Milan Atelier',
  price: 1980,
  edition: 'Numbered Edition 1 / 10',
  description:
    'Cropped architectural bomber crafted from drum-dyed Tuscan calfskin, heat-embossed with tonal leopard rosettes. Finished with a heavy brushed silver two-way zipper, dropped shoulders, and matte virgin-wool ribbing.',
  materials: [
    '100% Vegetable-tanned Italian calfskin',
    'Custom tonal leopard rosette embossing',
    'Riri M8 solid polished silver hardware',
    '100% Cupro jacquard midnight lining',
  ],
  images: [
    {
      id: 'front',
      label: 'Front View',
      src: CAMPAIGN_IMAGES.bomberFront,
      alt: 'The Rosette Bomber front studio view on crimson background',
    },
    {
      id: 'back',
      label: 'Back View',
      src: CAMPAIGN_IMAGES.bomberBack,
      alt: 'The Rosette Bomber back studio view showing paneled yoke on crimson background',
    },
    {
      id: 'detail',
      label: 'Macro Detail',
      src: CAMPAIGN_IMAGES.macroLeather,
      alt: 'Macro close-up of rosette embossed calfskin and polished silver zipper',
    },
  ],
  sizes: [
    { size: 'S', chestCm: 116, lengthCm: 61, shoulderCm: 51, stock: 2 },
    { size: 'M', chestCm: 122, lengthCm: 63, shoulderCm: 53, stock: 4 },
    { size: 'L', chestCm: 128, lengthCm: 65, shoulderCm: 55, stock: 3 },
    { size: 'XL', chestCm: 134, lengthCm: 67, shoulderCm: 57, stock: 1 },
  ],
};

export interface CompanionPiece {
  id: string;
  name: string;
  category: string;
  price: number;
  sizes: ('S' | 'M' | 'L' | 'XL')[];
  note: string;
}

export const LOOKBOOK_COMPANIONS: CompanionPiece[] = [
  {
    id: 'milanist-wool-trouser',
    name: 'PLEATED VIRGIN WOOL TROUSER',
    category: 'Drop 01 · Tailoring',
    price: 640,
    sizes: ['S', 'M', 'L', 'XL'],
    note: 'Wide architectural drape in heavyweight Como barathea wool.',
  },
  {
    id: 'milanist-lug-boot',
    name: 'VIBRAM LUG CHELSEA BOOT',
    category: 'Drop 01 · Footwear',
    price: 890,
    sizes: ['S', 'M', 'L', 'XL'],
    note: 'Goodyear-welted black box calfskin with 45mm sculpted sole.',
  },
];
