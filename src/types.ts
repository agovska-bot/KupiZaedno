export type BusinessType =
  | 'Кафуле'
  | 'Пекара'
  | 'Сендвичара'
  | 'Слаткарница'
  | 'Ординација'
  | 'Фризерско студио'
  | 'Канцеларија';

export type SkopjeMunicipality =
  | 'Центар'
  | 'Карпош'
  | 'Аеродром'
  | 'Кисела Вода'
  | 'Гази Баба'
  | 'Бутел'
  | 'Чаир'
  | 'Ѓорче Петров'
  | 'Шуто Оризари'
  | 'Сарај';

export type MonthlyPreference =
  | 'Тоалетна хартија'
  | 'Хартиени чаши'
  | 'Салфетки'
  | 'Амбалажа за носење'
  | 'Средства за чистење'
  | 'Кафе и шеќер';

export type RoleMode = 'buyer' | 'admin';

export type TabId = 'dashboard' | 'catalog' | 'orders' | 'profile';

export type OrderStatus =
  | 'awaiting_payment'
  | 'paid_escrow'
  | 'supplier_paid'
  | 'in_delivery'
  | 'delivered';

export type LotSettlementStatus =
  | 'collecting'
  | 'supplier_paid'
  | 'in_delivery'
  | 'delivered';

export interface UserProfile {
  id: string;
  email: string;
  password: string;
  businessName: string;
  businessType: BusinessType;
  city: string;
  municipality: SkopjeMunicipality;
  address: string;
  edb?: string;
  contactName: string;
  phone: string;
  preferences: MonthlyPreference[];
  isDemo?: boolean;
  createdAt: string;
}

export interface LotVariant {
  id: string;
  name: string;
  spec: string;
}

export interface Lot {
  id: string;
  category: string;
  title: string;
  shortTitle: string;
  unit: string;
  unitPlural: string;
  description: string;
  image: string;
  regularPrice: number;
  supplierPrice: number;
  platformMargin: number;
  buyerPrice: number;
  thresholdQty: number;
  defaultStep: number;
  minQty: number;
  supplierName: string;
  variants: LotVariant[];
}

export interface CartItem {
  id: string;
  lotId: string;
  variantId: string;
  quantity: number;
}

export interface PooledOrder {
  id: string;
  userId: string;
  businessName: string;
  municipality: SkopjeMunicipality;
  address: string;
  lotId: string;
  variantId: string;
  variantName: string;
  quantity: number;
  regularPriceAtOrder: number;
  supplierPriceAtOrder: number;
  platformMarginAtOrder: number;
  buyerPriceAtOrder: number;
  totalBuyerAmount: number;
  totalSupplierAmount: number;
  totalPlatformMargin: number;
  totalSavings: number;
  status: OrderStatus;
  createdAt: string;
  paidAt?: string;
  supplierPaidAt?: string;
  deliveryStartedAt?: string;
  deliveredAt?: string;
  routeName?: string;
}

export interface LotSettlement {
  lotId: string;
  status: LotSettlementStatus;
  routeName: string;
  supplierPaidAt?: string;
  deliveryStartedAt?: string;
  deliveredAt?: string;
}

export interface ToastMessage {
  id: string;
  text: string;
  tone: 'success' | 'info' | 'warning';
}

export interface AppState {
  users: UserProfile[];
  currentUserId: string | null;
  roleMode: RoleMode;
  activeTab: TabId;
  cart: CartItem[];
  orders: PooledOrder[];
  settlements: Record<string, LotSettlement>;
  cycleLabel: string;
  orderSequence: number;
}
