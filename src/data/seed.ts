import {
  AppState,
  BusinessType,
  Lot,
  LotSettlement,
  MonthlyPreference,
  PooledOrder,
  SkopjeMunicipality,
  UserProfile,
} from '../types';

export const HERO_IMAGE = '/src/assets/images/hero_b2b_supply_1797776733956.jpg';

export const BUSINESS_TYPES: BusinessType[] = [
  'Кафуле',
  'Пекара',
  'Сендвичара',
  'Слаткарница',
  'Ординација',
  'Фризерско студио',
  'Канцеларија',
];

export const SKOPJE_MUNICIPALITIES: SkopjeMunicipality[] = [
  'Центар',
  'Карпош',
  'Аеродром',
  'Кисела Вода',
  'Гази Баба',
  'Бутел',
  'Чаир',
  'Ѓорче Петров',
  'Шуто Оризари',
  'Сарај',
];

export const MONTHLY_PREFERENCES: MonthlyPreference[] = [
  'Тоалетна хартија',
  'Хартиени чаши',
  'Салфетки',
  'Амбалажа за носење',
  'Средства за чистење',
  'Кафе и шеќер',
];

export const ACTIVE_CYCLE_LABEL = 'Месечен циклус: 1-ви до 15-ти';

export const LOTS: Lot[] = [
  {
    id: 'lot-toilet-paper',
    category: 'ХИГИЕНА И СУРОВИНИ',
    title: 'Тоалетна хартија (Здружен лот)',
    shortTitle: 'Тоалетна хартија',
    unit: 'ролна',
    unitPlural: 'ролни',
    description:
      'Сите брендови и формати во овој лот се собираат заедно кон прагот од 1.000 ролни за најголем количински рабат.',
    image: '/src/assets/images/lot_toilet_paper_1797776733768.jpg',
    regularPrice: 10.0,
    supplierPrice: 7.0,
    platformMargin: 0.5,
    buyerPrice: 7.5,
    thresholdQty: 1000,
    defaultStep: 50,
    minQty: 50,
    supplierName: 'МакХартија Дистрибуција ДОО',
    variants: [
      { id: 'brand-x-3ply', name: 'Бренд X (3-слојна)', spec: '150 листови · бела целулоза' },
      { id: 'brand-y-2ply', name: 'Бренд Y (2-слојна)', spec: '200 листови · стандард' },
      { id: 'eco-jumbo', name: 'Економична (Jumbo)', spec: 'голема ролна за диспанзер' },
    ],
  },
  {
    id: 'lot-coffee-cups',
    category: 'ХИГИЕНА И СУРОВИНИ',
    title: 'Хартиени чаши за кафе (200 ml)',
    shortTitle: 'Хартиени чаши',
    unit: 'парче',
    unitPlural: 'чаши',
    description:
      'Термо-отпорни еднослојни и двослојни чаши за кафе за носење. Сите варијанти учествуваат во истиот праг од 3.000 чаши.',
    image: '/src/assets/images/lot_coffee_cups_1797776734372.jpg',
    regularPrice: 5.0,
    supplierPrice: 3.2,
    platformMargin: 0.3,
    buyerPrice: 3.5,
    thresholdQty: 3000,
    defaultStep: 100,
    minQty: 100,
    supplierName: 'ЕкоПак Скопје ДООЕЛ',
    variants: [
      { id: 'cup-white', name: 'Бела класик (200 ml)', spec: 'еднослојна · без капак' },
      { id: 'cup-kraft', name: 'Крафт еко (200 ml)', spec: 'натурал картон · рециклирачка' },
      { id: 'cup-lid', name: 'Бела со капак (200 ml)', spec: 'комплет чаша + црн капак' },
    ],
  },
  {
    id: 'lot-napkins',
    category: 'ХИГИЕНА И СУРОВИНИ',
    title: 'Салфетки (пакување 100 парчиња)',
    shortTitle: 'Салфетки',
    unit: 'пакување',
    unitPlural: 'пакувања',
    description:
      'Угостителски салфетки за маси и шанкови. Недостасуваат уште 350 пакувања за отклучување на максималниот рабат.',
    image: '/src/assets/images/lot_napkins_1797776736724.jpg',
    regularPrice: 45.0,
    supplierPrice: 32.0,
    platformMargin: 2.0,
    buyerPrice: 34.0,
    thresholdQty: 1000,
    defaultStep: 50,
    minQty: 25,
    supplierName: 'МакХартија Дистрибуција ДОО',
    variants: [
      { id: 'napkin-33x33', name: 'Бели 33×33 cm (1-слојни)', spec: 'стандард за пекари и шанкови' },
      { id: 'napkin-2ply', name: 'Меки 33×33 cm (2-слојни)', spec: 'премиум за кафулиња' },
      { id: 'napkin-disp', name: 'Диспензер V-превиткување', spec: 'за брза услуга и шалтер' },
    ],
  },
  {
    id: 'lot-eco-packaging',
    category: 'ХИГИЕНА И СУРОВИНИ',
    title: 'Амбалажа за носење (еко-кутии)',
    shortTitle: 'Амбалажа за носење',
    unit: 'парче',
    unitPlural: 'парчиња',
    description:
      'Биоразградливи крафт кутии за сендвичи, пецива и топли оброци. Здружената нарачка ја намалува цената за 25%.',
    image: '/src/assets/images/lot_eco_packaging_1797776734954.jpg',
    regularPrice: 16.0,
    supplierPrice: 11.0,
    platformMargin: 1.0,
    buyerPrice: 12.0,
    thresholdQty: 1000,
    defaultStep: 50,
    minQty: 50,
    supplierName: 'ЕкоПак Скопје ДООЕЛ',
    variants: [
      { id: 'box-burger', name: 'Бургер/сендвич крафт кутија', spec: '18×12×8 cm · отпорна на маснотии' },
      { id: 'box-salad', name: 'Ланч-кутија со прозорче', spec: '750 ml · за салати и пецива' },
      { id: 'box-bagasse', name: 'Шеќерна трска (преграда)', spec: 'еко-термо кутија за носење' },
    ],
  },
];

export const DEMO_USERS: UserProfile[] = [
  {
    id: 'user-cafe-a',
    email: 'kafule.a@demo.mk',
    password: 'demo',
    businessName: 'Кафуле А',
    businessType: 'Кафуле',
    city: 'Скопје',
    municipality: 'Центар',
    address: 'Ул. Македонија бр. 24',
    edb: '4030019582140',
    contactName: 'Марко Петровски',
    phone: '070 245 810',
    preferences: ['Тоалетна хартија', 'Хартиени чаши', 'Салфетки', 'Кафе и шеќер'],
    isDemo: true,
    createdAt: '2026-10-02T09:00:00.000Z',
  },
  {
    id: 'user-bakery-b',
    email: 'pekara.b@demo.mk',
    password: 'demo',
    businessName: 'Пекара Б',
    businessType: 'Пекара',
    city: 'Скопје',
    municipality: 'Карпош',
    address: 'Бул. Партизански Одреди бр. 62',
    edb: '4030021456789',
    contactName: 'Елена Стојанова',
    phone: '071 390 214',
    preferences: ['Тоалетна хартија', 'Хартиени чаши', 'Салфетки', 'Амбалажа за носење'],
    isDemo: true,
    createdAt: '2026-10-05T11:30:00.000Z',
  },
  {
    id: 'user-sandwich-c',
    email: 'sendvicara.v@demo.mk',
    password: 'demo',
    businessName: 'Сендвичара В',
    businessType: 'Сендвичара',
    city: 'Скопје',
    municipality: 'Аеродром',
    address: 'Бул. Јане Сандански бр. 88',
    edb: '4030022987321',
    contactName: 'Давид Николов',
    phone: '072 518 640',
    preferences: ['Тоалетна хартија', 'Хартиени чаши', 'Салфетки', 'Амбалажа за носење', 'Средства за чистење'],
    isDemo: true,
    createdAt: '2026-10-12T08:15:00.000Z',
  },
];

function createOrder(
  id: string,
  user: UserProfile,
  lot: Lot,
  variantId: string,
  quantity: number,
  status: PooledOrder['status'],
  createdAt: string,
  paidAt?: string
): PooledOrder {
  const variant = lot.variants.find((v) => v.id === variantId) ?? lot.variants[0];
  return {
    id,
    userId: user.id,
    businessName: user.businessName,
    municipality: user.municipality,
    address: user.address,
    lotId: lot.id,
    variantId: variant.id,
    variantName: variant.name,
    quantity,
    regularPriceAtOrder: lot.regularPrice,
    supplierPriceAtOrder: lot.supplierPrice,
    platformMarginAtOrder: lot.platformMargin,
    buyerPriceAtOrder: lot.buyerPrice,
    totalBuyerAmount: Number((quantity * lot.buyerPrice).toFixed(2)),
    totalSupplierAmount: Number((quantity * lot.supplierPrice).toFixed(2)),
    totalPlatformMargin: Number((quantity * lot.platformMargin).toFixed(2)),
    totalSavings: Number((quantity * (lot.regularPrice - lot.buyerPrice)).toFixed(2)),
    status,
    createdAt,
    paidAt,
    routeName: 'Рута Скопје — Центар / Карпош / Аеродром',
  };
}

export function createInitialSeedState(): AppState {
  const [cafeA, bakeryB, sandwichC] = DEMO_USERS;
  const [tpLot, cupLot, napkinLot, packLot] = LOTS;

  const orders: PooledOrder[] = [
    // Lot 1: Тоалетна хартија (1.000 ролни -> Праг достигнат!)
    createOrder(
      'KZ-2026-1001',
      cafeA,
      tpLot,
      'brand-x-3ply',
      200,
      'paid_escrow',
      '2026-12-03T09:20:00.000Z',
      '2026-12-03T11:05:00.000Z'
    ),
    createOrder(
      'KZ-2026-1002',
      bakeryB,
      tpLot,
      'brand-y-2ply',
      300,
      'paid_escrow',
      '2026-12-04T10:15:00.000Z',
      '2026-12-04T14:20:00.000Z'
    ),
    createOrder(
      'KZ-2026-1003',
      sandwichC,
      tpLot,
      'eco-jumbo',
      500,
      'paid_escrow',
      '2026-12-05T08:45:00.000Z',
      '2026-12-05T12:10:00.000Z'
    ),

    // Lot 2: Хартиени чаши за кафе (3.000 чаши -> Праг достигнат!)
    createOrder(
      'KZ-2026-1004',
      cafeA,
      cupLot,
      'cup-white',
      500,
      'paid_escrow',
      '2026-12-06T09:00:00.000Z',
      '2026-12-06T10:30:00.000Z'
    ),
    createOrder(
      'KZ-2026-1005',
      bakeryB,
      cupLot,
      'cup-kraft',
      1000,
      'paid_escrow',
      '2026-12-07T13:10:00.000Z',
      '2026-12-07T15:40:00.000Z'
    ),
    createOrder(
      'KZ-2026-1006',
      sandwichC,
      cupLot,
      'cup-lid',
      1500,
      'paid_escrow',
      '2026-12-08T08:25:00.000Z',
      '2026-12-08T11:50:00.000Z'
    ),

    // Lot 3: Салфетки (650 / 1.000 -> Во собирање)
    createOrder(
      'KZ-2026-1007',
      cafeA,
      napkinLot,
      'napkin-2ply',
      150,
      'awaiting_payment',
      '2026-12-10T10:40:00.000Z'
    ),
    createOrder(
      'KZ-2026-1008',
      bakeryB,
      napkinLot,
      'napkin-33x33',
      250,
      'paid_escrow',
      '2026-12-10T14:00:00.000Z',
      '2026-12-10T16:15:00.000Z'
    ),
    createOrder(
      'KZ-2026-1009',
      sandwichC,
      napkinLot,
      'napkin-disp',
      250,
      'paid_escrow',
      '2026-12-11T09:10:00.000Z',
      '2026-12-11T10:50:00.000Z'
    ),

    // Lot 4: Амбалажа за носење (400 / 1.000 -> Во собирање)
    createOrder(
      'KZ-2026-1010',
      bakeryB,
      packLot,
      'box-salad',
      150,
      'paid_escrow',
      '2026-12-11T12:20:00.000Z',
      '2026-12-11T13:45:00.000Z'
    ),
    createOrder(
      'KZ-2026-1011',
      sandwichC,
      packLot,
      'box-burger',
      250,
      'paid_escrow',
      '2026-12-12T08:05:00.000Z',
      '2026-12-12T09:30:00.000Z'
    ),
  ];

  const settlements: Record<string, LotSettlement> = {
    'lot-toilet-paper': {
      lotId: 'lot-toilet-paper',
      status: 'collecting',
      routeName: 'Рута Скопје — Центар / Карпош / Аеродром',
    },
    'lot-coffee-cups': {
      lotId: 'lot-coffee-cups',
      status: 'collecting',
      routeName: 'Рута Скопје — Центар / Карпош / Аеродром',
    },
    'lot-napkins': {
      lotId: 'lot-napkins',
      status: 'collecting',
      routeName: 'Рута Скопје — Центар / Карпош / Аеродром',
    },
    'lot-eco-packaging': {
      lotId: 'lot-eco-packaging',
      status: 'collecting',
      routeName: 'Рута Скопје — Центар / Карпош / Аеродром',
    },
  };

  return {
    users: DEMO_USERS,
    currentUserId: null,
    roleMode: 'buyer',
    activeTab: 'dashboard',
    cart: [],
    orders,
    settlements,
    cycleLabel: ACTIVE_CYCLE_LABEL,
    orderSequence: 1012,
  };
}
