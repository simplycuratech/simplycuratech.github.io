export interface SeatProduct {
  id: string;
  name: string;
  skuLabel: string;
  price?: number;
  who: 'Adults' | 'Kids';
  fold: boolean;
  line: string;
  color: string;
  origin: string;
  weightGrams: number;
  dimensionsCm: { length: number; width: number; height: number };
  cushionHex: string;
  pipingHex: string;
  images: string[];
  has3d?: boolean;
}

export interface CushionSwatch {
  id: string;
  label: string;
  productName: string;
  colorName: string;
  cushionHex: string;
  pipingHex: string;
  refImage: string;
  price: number;
}

const r8 = (prefix: string) => [0, 1, 2, 3, 4, 5, 6, 7].map((n) => `${prefix}${n}`);

export const PRODUCTS: SeatProduct[] = [
  {
    id: 'adult-foldable',
    name: 'Adult Foldable',
    skuLabel: 'Ultra Flex',
    price: 6500,
    who: 'Adults',
    fold: true,
    line: 'Folds up. Goes anywhere.',
    color: 'Teal Blue',
    origin: 'South Korea / China',
    weightGrams: 1200,
    dimensionsCm: { length: 42, width: 35, height: 19 },
    cushionHex: '#314e60',
    pipingHex: '#1d313d',
    images: r8('af'),
    has3d: true,
  },
  {
    id: 'adult-black',
    name: 'Adult Black',
    skuLabel: 'Ultra – Black',
    price: 5800,
    who: 'Adults',
    fold: false,
    line: 'One piece. Always ready.',
    color: 'Black',
    origin: 'South Korea / China',
    weightGrams: 850,
    dimensionsCm: { length: 42, width: 35, height: 35 },
    cushionHex: '#22242a',
    pipingHex: '#101116',
    images: r8('ab'),
  },
  {
    id: 'adult-grey',
    name: 'Adult Grey',
    skuLabel: 'Ultra – Grey',
    price: 5800,
    who: 'Adults',
    fold: false,
    line: 'One piece. Soft grey.',
    color: 'Cool Grey',
    origin: 'South Korea / China',
    weightGrams: 850,
    dimensionsCm: { length: 42, width: 35, height: 35 },
    cushionHex: '#a1a9b0',
    pipingHex: '#717a82',
    images: ['adult-grey'],
  },
  {
    id: 'kids-foldable',
    name: 'Kids Foldable',
    skuLabel: 'Essential Flex',
    price: 3800,
    who: 'Kids',
    fold: true,
    line: 'Space print. Folds for school.',
    color: 'Space Slate',
    origin: 'South Korea / China',
    weightGrams: 850,
    dimensionsCm: { length: 29, width: 29, height: 15 },
    cushionHex: '#737685',
    pipingHex: '#4c4f5e',
    images: r8('kf'),
  },
  {
    id: 'kids-black',
    name: 'Kids Black',
    skuLabel: 'Essential',
    price: 3000,
    who: 'Kids',
    fold: false,
    line: 'One piece. Made for study time.',
    color: 'Black',
    origin: 'South Korea / China',
    weightGrams: 650,
    dimensionsCm: { length: 29, width: 29, height: 32 },
    cushionHex: '#24262c',
    pipingHex: '#111216',
    images: ['kids-black'],
  },
  {
    id: 'kids-grey',
    name: 'Kids Grey',
    skuLabel: 'Essential Grey',
    who: 'Kids',
    fold: false,
    line: 'One piece. Easy to match.',
    color: 'Grey',
    origin: 'South Korea / China',
    weightGrams: 650,
    dimensionsCm: { length: 29, width: 29, height: 32 },
    cushionHex: '#8d949c',
    pipingHex: '#5f666e',
    images: r8('kg'),
  },
];

export const FEATURED_LOOP_IDS = [
  'adult-foldable',
  'adult-black',
  'adult-grey',
  'kids-foldable',
] as const;

export const CUSHION_SWATCHES: CushionSwatch[] = [
  {
    id: 'adult-foldable',
    label: 'Ultra Flex',
    productName: 'Adult Foldable',
    colorName: 'Teal Blue',
    cushionHex: '#314e60',
    pipingHex: '#1d313d',
    refImage: '/img/af0.webp',
    price: 6500,
  },
  {
    id: 'adult-black',
    label: 'Ultra – Black',
    productName: 'Adult Black',
    colorName: 'Charcoal Black',
    cushionHex: '#181a1f',
    pipingHex: '#0c0d10',
    refImage: '/img/ab0.webp',
    price: 5800,
  },
  {
    id: 'adult-grey',
    label: 'Ultra – Grey',
    productName: 'Adult Grey',
    colorName: 'Cool Grey',
    cushionHex: '#96a0a8',
    pipingHex: '#687178',
    refImage: '/img/adult-grey.webp',
    price: 5800,
  },
  {
    id: 'kids-foldable',
    label: 'Essential Flex',
    productName: 'Kids Foldable',
    colorName: 'Space Slate',
    cushionHex: '#646878',
    pipingHex: '#40434f',
    refImage: '/img/kf0.webp',
    price: 3800,
  },
];

export const formatINR = (amount: number) => `₹${amount.toLocaleString('en-IN')}`;

export const getProductById = (id: string) => PRODUCTS.find((p) => p.id === id);

export const STORIES = [
  {
    tag: 'Work',
    quote:
      'Within a week of using Simply Cura, my lower back discomfort reduced, and I feel noticeably less tired by the end of the day.',
    author: 'Sandeep Muralidaran, 34, remote IT professional',
  },
  {
    tag: 'Home',
    quote: 'It gives me the support I need, and my back feels much more relaxed.',
    author: 'Lakshmi R, 42, homemaker',
  },
  {
    tag: 'Family',
    quote:
      'I noticed he naturally sits with better posture while studying and drawing, without repeated reminders.',
    author: 'Manvi Gupta, 36, parent of an 8-year-old',
  },
  {
    tag: 'Work',
    quote:
      'Simply Cura fits perfectly on my office chair and helps me maintain proper sitting posture throughout the workday.',
    author: 'Nikhil Ponnappa, 31, automotive design engineer',
  },
  {
    tag: 'Home',
    quote:
      'Simply Cura gives me comfort while sitting, reading, or watching TV, and helps me sit for longer periods with much less discomfort.',
    author: 'Satyanarayana, 70, retired banker',
  },
  {
    tag: 'On the move',
    quote:
      'Now, when I sit and rest using Simply Cura in the evening or having dinner, I feel so relaxed that I forget the strain of the day.',
    author: 'Irfan Ahmed, 40, delivery agent',
  },
  {
    tag: 'Work',
    quote:
      'Simply Cura reduces the strain on my back and helps me stay comfortable and supported during my workday.',
    author: 'Anusha Vignesh, 36, HR at an IT company',
  },
  {
    tag: 'On the move',
    quote:
      'After using Simply Cura, my posture awareness improved and I feel more supported both at work and during travel.',
    author: 'Praveen N, 29, software engineer and biker',
  },
];

export const FAQ_ITEMS = [
  {
    q: 'What is it?',
    a: 'A posture seat with back support. Place it on a chair, sofa or floor and sit in it.',
  },
  {
    q: 'Is there one for kids?',
    a: 'Yes. Three kids seats, one of them foldable.',
  },
  {
    q: 'Do I wear it?',
    a: 'No. There are no straps or belts.',
  },
  {
    q: 'How long should I use it?',
    a: 'Start with 20 to 30 minutes a day. Build up over three weeks. Keep taking breaks to move.',
  },
  {
    q: 'Will it cure my back pain?',
    a: 'No product can promise that. It supports better sitting. If pain continues, see a doctor or physiotherapist.',
  },
  {
    q: 'Can I use it in a car?',
    a: 'Yes, on car seats. Make sure your seat belt still fits properly before you set off.',
  },
  {
    q: 'How do I clean it?',
    a: 'Wipe the shell with a damp cloth. Keep it away from strong heat.',
  },
];

export const BLOGS = [
  {
    title: 'How to sit at a desk',
    sub: 'Seven small fixes. Two minutes.',
    paragraphs: [
      'Start with your hips. Slide them to the back of the seat, so your lower back is supported.',
      'Put both feet flat. Your knees should be about as high as your hips. Use a footrest if your feet hang.',
      'Bring the screen to eye level and the keyboard close. Keep your elbows near your body, bent between 90 and 120 degrees.',
      'Then break the pose. Even a good posture is bad if you hold it all day. Stand up and walk for a few minutes, often.',
    ],
  },
  {
    title: 'Your phone and your neck',
    sub: 'Lift the phone. Not the load.',
    paragraphs: [
      'Your head weighs about 5 kg when it sits straight above your shoulders.',
      'Tilt it forward and your neck works harder. A 2014 computer model put the load at about 12 kg at 15 degrees and 27 kg at 60 degrees. It is an estimate, but the direction is clear.',
      'The fix is simple. Raise the phone towards your eyes. Rest your elbows on a cushion or table. Look away and move your neck now and then.',
    ],
  },
  {
    title: 'Three weeks to a better habit',
    sub: 'Start small. Build up.',
    paragraphs: [
      'Week one: use your posture seat for 20 to 30 minutes a day. Mild awareness of your posture is normal. Pain is not, so stop if you feel any.',
      'Week two: go up to 30 to 60 minutes a day, and no more than two hours.',
      'Week three: build up to 4 to 6 hours if it feels comfortable.',
      'Keep taking breaks. A seat helps you sit well. Moving is still your job.',
    ],
  },
];

export const CHECK_QUESTIONS = [
  { q: 'Do you sit all the way back?', fix: 'Slide your hips to the back of the seat.' },
  { q: 'Is your lower back supported?', fix: 'Add support behind your lower back.' },
  { q: 'Are both feet flat?', fix: 'Lower your seat, or use a footrest.' },
  { q: 'Is your screen at eye level?', fix: 'Raise your screen.' },
  { q: 'Are your shoulders relaxed?', fix: 'Drop your shoulders. Bring the keyboard closer.' },
  { q: 'Have you stood up in the past 45 minutes?', fix: 'Stand up now. Then set a reminder.' },
  { q: 'Did you move for 30 minutes today?', fix: 'Take a walk today.' },
];

export const SEVEN_POINTS = [
  { title: 'Back', desc: 'Fully supported.' },
  { title: 'Thighs', desc: 'Supported, level with the floor.' },
  { title: 'Knees', desc: 'About hip height.' },
  { title: 'Feet', desc: 'Flat on the floor.' },
  { title: 'Shoulders', desc: 'Relaxed.' },
  { title: 'Elbows', desc: 'Close in, bent 90 to 120 degrees.' },
  { title: 'Head', desc: 'Level, facing forward.' },
];

export const ADVICE_ITEMS = [
  {
    title: 'Stay active.',
    body: 'Regular movement helps keep low back pain from coming back.',
    src: 'WHO',
    href: 'https://www.who.int/news-room/fact-sheets/detail/low-back-pain',
  },
  {
    title: 'Support your back.',
    body: 'Sit upright or lean back slightly, with your lower back supported.',
    src: 'OSHA',
    href: 'https://osha.gov/etools/computer-workstations/positions',
  },
  {
    title: 'Change position.',
    body: 'Even a good posture is bad if you hold it all day.',
    src: 'OSHA',
    href: 'https://osha.gov/etools/computer-workstations/positions',
  },
  {
    title: 'Do not wait.',
    body: 'See a doctor if pain does not improve in a few weeks.',
    src: 'NHS',
    href: 'https://www.nhs.uk/conditions/back-pain/',
  },
];

export const PLACE_NAMES = ['Office chair', 'Sofa', 'Floor', 'Park', 'Car', 'Yoga'] as const;
export type PlaceName = (typeof PLACE_NAMES)[number];
