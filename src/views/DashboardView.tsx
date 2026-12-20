import {
  ArrowRight,
  CheckCircle2,
  Clock,
  ShoppingBag,
  TrendingDown,
  Truck,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { HERO_IMAGE } from '../data/seed';
import { PriceBreakdown } from '../components/PriceBreakdown';
import { ProductImage } from '../components/ProductImage';
import {
  formatDiscountPercent,
  formatInt,
  formatMkd,
  formatMkdSmart,
} from '../utils/format';

export function DashboardView() {
  const {
    state,
    lots,
    currentUser,
    setActiveTab,
    getLotTotalQty,
    getUserOrders,
    cartCount,
    cartTotalSavings,
  } = useStore();

  if (!currentUser) return null;

  const myOrders = getUserOrders(currentUser.id);
  const myTotalSavings = myOrders.reduce((acc, o) => acc + o.totalSavings, 0);
  const myTotalSpent = myOrders.reduce((acc, o) => acc + o.totalBuyerAmount, 0);
  const myTotalUnits = myOrders.reduce((acc, o) => acc + o.quantity, 0);
  const myPendingOrders = myOrders.filter((o) => o.status === 'awaiting_payment');
  const myInDelivery = myOrders.filter((o) => o.status === 'in_delivery').length;
  const mySavingsPct =
    myTotalSpent + myTotalSavings > 0
      ? Math.round((myTotalSavings / (myTotalSpent + myTotalSavings)) * 100)
      : 0;

  const unlockedLotsCount = lots.filter(
    (lot) => getLotTotalQty(lot.id) >= lot.thresholdQty
  ).length;

  return (
    <div className="space-y-6">
      {/* Editorial Hero Banner */}
      <section className="relative overflow-hidden rounded-2xl bg-[#1B3B5C] text-white">
        <div className="absolute inset-0">
          <ProductImage
            src={HERO_IMAGE}
            alt="Активен месечен циклус Купи Заедно"
            className="w-full h-full object-cover opacity-25"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#1B3B5C] via-[#1B3B5C]/92 to-[#1B3B5C]/70" />
        </div>

        <div className="relative z-10 p-6 sm:p-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-xl">
            <p className="text-xs font-medium text-white/75 mb-2">
              {state.cycleLabel} · {currentUser.municipality}, {currentUser.city}
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-balance">
              Добредојдовте, {currentUser.businessName}
            </h2>
            <p className="mt-2.5 text-sm sm:text-[15px] text-white/80 leading-relaxed">
              {unlockedLotsCount} од {lots.length} здружени лотови го достигнаа прагот за
              најголем рабат. Приклучете се кон отворените категории за да заштедите и до 30%.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab('catalog')}
              className="h-11 px-5 rounded-xl bg-[#E86A4A] hover:bg-[#D45839] text-white text-sm font-semibold flex items-center gap-2 transition-colors whitespace-nowrap"
            >
              <span>Отвори каталог</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            {myPendingOrders.length > 0 && (
              <button
                type="button"
                onClick={() => setActiveTab('orders')}
                className="h-11 px-5 rounded-xl bg-white/12 hover:bg-white/20 text-white text-sm font-semibold transition-colors whitespace-nowrap"
              >
                Уплати чекаат ({myPendingOrders.length})
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Summary KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <TrendingDown className="w-4 h-4 text-[#10B981]" />
            <span>Мои заштеди досега</span>
          </div>
          <div className="mt-2 text-xl sm:text-2xl font-bold font-mono text-[#047857] tabular-nums">
            {formatMkdSmart(myTotalSavings)}
          </div>
          <p className="text-xs text-slate-500 mt-1 tabular-nums">
            Просечна заштеда -{mySavingsPct}%
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <ShoppingBag className="w-4 h-4 text-[#3B82F6]" />
            <span>Нарачани парчиња</span>
          </div>
          <div className="mt-2 text-xl sm:text-2xl font-bold font-mono text-[#1B3B5C] tabular-nums">
            {formatInt(myTotalUnits)}
          </div>
          <p className="text-xs text-slate-500 mt-1 tabular-nums">
            {myOrders.length} активни ставки во циклус
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <Clock className="w-4 h-4 text-[#E86A4A]" />
            <span>За авансна уплата</span>
          </div>
          <div className="mt-2 text-xl sm:text-2xl font-bold font-mono text-[#1B3B5C] tabular-nums">
            {formatMkdSmart(
              myPendingOrders.reduce((acc, o) => acc + o.totalBuyerAmount, 0)
            )}
          </div>
          <p className="text-xs text-slate-500 mt-1">
            {myPendingOrders.length > 0
              ? `${myPendingOrders.length} нарачка чека уплата`
              : 'Сè е уплатено навреме'}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <Truck className="w-4 h-4 text-[#1B3B5C]" />
            <span>Отклучени лотови</span>
          </div>
          <div className="mt-2 text-xl sm:text-2xl font-bold font-mono text-[#1B3B5C] tabular-nums">
            {unlockedLotsCount} / {lots.length}
          </div>
          <p className="text-xs text-slate-500 mt-1">
            {myInDelivery > 0
              ? `${myInDelivery} нарачка е во испорака`
              : 'Рута Скопје · во подготовка'}
          </p>
        </div>
      </section>

      {/* Active Cart Callout */}
      {cartCount > 0 && (
        <section className="rounded-2xl bg-orange-50 border border-[#E86A4A]/25 px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-sm font-bold text-[#1B3B5C]">
              Имате {state.cart.length} ставка во кошничката ({formatInt(cartCount)} парчиња)
            </p>
            <p className="text-xs text-slate-600 mt-0.5 tabular-nums">
              Очекувана заштеда од кошничката: <span className="font-mono font-semibold text-[#047857]">{formatMkdSmart(cartTotalSavings)}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('orders')}
            className="h-10 px-4 rounded-xl bg-[#E86A4A] hover:bg-[#D45839] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            Потврди нарачка и уплата
          </button>
        </section>
      )}

      {/* Active Pooled Lots Progress List */}
      <section className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="px-5 sm:px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-500">
              Чекор 1 · Збирна набавка (ХИГИЕНА И СУРОВИНИ)
            </p>
            <h3 className="text-lg font-bold text-[#1B3B5C] mt-0.5">
              Состојба на активните лотови
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('catalog')}
            className="text-xs sm:text-sm font-semibold text-[#3B82F6] hover:text-[#1D4ED8] flex items-center gap-1 whitespace-nowrap shrink-0"
          >
            <span>Види сите</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="divide-y divide-slate-100">
          {lots.map((lot) => {
            const totalQty = getLotTotalQty(lot.id);
            const pct = Math.min(100, Math.round((totalQty / lot.thresholdQty) * 100));
            const unlocked = totalQty >= lot.thresholdQty;
            const remaining = Math.max(0, lot.thresholdQty - totalQty);
            const discountPct = formatDiscountPercent(lot.regularPrice, lot.buyerPrice);

            return (
              <div
                key={lot.id}
                className="px-5 sm:px-6 py-4 flex flex-col md:flex-row md:items-center gap-4 hover:bg-slate-50/70 transition-colors"
              >
                <div className="flex items-center gap-3.5 md:w-[36%] min-w-0">
                  <ProductImage
                    src={lot.image}
                    alt={lot.title}
                    className="w-14 h-14 rounded-xl shrink-0 bg-slate-100"
                  />
                  <div className="min-w-0">
                    <h4 className="text-sm font-bold text-[#1B3B5C] truncate">
                      {lot.title}
                    </h4>
                    <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5 tabular-nums">
                      <span className="line-through">{formatMkd(lot.regularPrice)}</span>
                      <span className="font-mono font-bold text-[#1B3B5C]">
                        {formatMkd(lot.buyerPrice)}
                      </span>
                      <span className="font-semibold text-[#047857]">-{discountPct}%</span>
                    </div>
                  </div>
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between text-xs mb-1.5 gap-2">
                    <span className="font-mono font-semibold text-[#1B3B5C] tabular-nums">
                      {formatInt(totalQty)} / {formatInt(lot.thresholdQty)} {lot.unitPlural}
                    </span>
                    {unlocked ? (
                      <span className="inline-flex items-center gap-1 font-semibold text-[#047857] whitespace-nowrap">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Достигнат праг!</span>
                      </span>
                    ) : (
                      <span className="text-slate-500 whitespace-nowrap tabular-nums">
                        Недостасуваат {formatInt(remaining)} {lot.unitPlural}
                      </span>
                    )}
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      style={{ width: `${pct}%` }}
                      className={`h-full rounded-full transition-all duration-300 ${
                        unlocked ? 'bg-[#10B981]' : 'bg-[#3B82F6]'
                      }`}
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveTab('catalog')}
                  className="md:w-auto h-9 px-4 rounded-lg bg-slate-100 hover:bg-[#1B3B5C] hover:text-white text-[#1B3B5C] text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
                >
                  Додај во лот
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Transparent Price Model Preview */}
      <PriceBreakdown compact />
    </div>
  );
}
