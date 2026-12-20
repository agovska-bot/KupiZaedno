import { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  CreditCard,
  FileText,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { OrderStatus, PooledOrder } from '../types';
import { OrderTracker } from '../components/OrderTracker';
import { PriceBreakdown } from '../components/PriceBreakdown';
import { ProformaModal } from '../components/ProformaModal';
import {
  formatInt,
  formatMkd,
  formatMkdSmart,
  formatShortDate,
} from '../utils/format';

const STATUS_META: Record<OrderStatus, { label: string; className: string }> = {
  awaiting_payment: {
    label: 'Се чека уплата',
    className: 'bg-orange-50 text-[#B8462A]',
  },
  paid_escrow: {
    label: 'Уплатено на наменска сметка',
    className: 'bg-emerald-50 text-[#047857]',
  },
  supplier_paid: {
    label: 'Исплатен добавувач',
    className: 'bg-blue-50 text-[#1D4ED8]',
  },
  in_delivery: {
    label: 'Во испорака',
    className: 'bg-blue-100 text-[#1B3B5C]',
  },
  delivered: {
    label: 'Испорачано',
    className: 'bg-emerald-100 text-[#065F46]',
  },
};

export function OrdersView() {
  const {
    state,
    currentUser,
    getLotById,
    getUserOrders,
    updateCartQty,
    removeFromCart,
    checkoutCart,
    payAllPendingForCurrentUser,
    cartTotalAmount,
    cartTotalSavings,
    setActiveTab,
  } = useStore();

  const [selectedOrderForModal, setSelectedOrderForModal] = useState<PooledOrder | null>(null);
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);

  if (!currentUser) return null;

  const myOrders = getUserOrders(currentUser.id);
  const pendingOrders = myOrders.filter((o) => o.status === 'awaiting_payment');
  const pendingTotal = pendingOrders.reduce((acc, o) => acc + o.totalBuyerAmount, 0);

  const handleCheckout = () => {
    const created = checkoutCart();
    if (created.length > 0) {
      setExpandedOrderId(created[0].id);
      setSelectedOrderForModal(created[0]);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-slate-500">
            {state.cycleLabel} · {currentUser.businessName}
          </p>
          <h2 className="text-2xl font-bold text-[#1B3B5C] mt-0.5">
            Мои нарачки и авансна уплата
          </h2>
        </div>
        {pendingOrders.length > 1 && (
          <button
            type="button"
            onClick={payAllPendingForCurrentUser}
            className="h-10 px-4 rounded-xl bg-[#10B981] hover:bg-[#059669] text-white text-xs font-semibold flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Плати сè наеднаш ({formatMkdSmart(pendingTotal)})</span>
          </button>
        )}
      </div>

      {/* Active Cart Section */}
      {state.cart.length > 0 && (
        <section className="bg-white rounded-2xl border border-[#E86A4A]/40 overflow-hidden shadow-sm">
          <div className="px-5 sm:px-6 py-4 bg-orange-50/70 border-b border-[#E86A4A]/20 flex items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-bold text-[#1B3B5C]">
                Кошничка за тековен циклус
              </h3>
              <p className="text-xs text-slate-600 mt-0.5">
                Потврдете ги ставките за да генерирате пред-фактура и да ги вклучите во збирниот лот.
              </p>
            </div>
            <span className="font-mono font-bold text-sm text-[#C84E2F] tabular-nums">
              {state.cart.length} {state.cart.length === 1 ? 'ставка' : 'ставки'}
            </span>
          </div>

          <div className="divide-y divide-slate-100">
            {state.cart.map((item) => {
              const lot = getLotById(item.lotId);
              if (!lot) return null;
              const variant = lot.variants.find((v) => v.id === item.variantId) ?? lot.variants[0];
              const rowTotal = item.quantity * lot.buyerPrice;
              const rowSavings = item.quantity * (lot.regularPrice - lot.buyerPrice);

              return (
                <div
                  key={item.id}
                  className="px-5 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="min-w-0 flex-1">
                    <h4 className="text-sm font-bold text-[#1B3B5C]">{lot.title}</h4>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {variant.name} · {formatMkd(lot.buyerPrice)} / {lot.unit}
                    </p>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4">
                    <div className="flex items-center border border-slate-200 rounded-lg overflow-hidden bg-slate-50">
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.id, item.quantity - lot.defaultStep)}
                        className="w-9 h-9 flex items-center justify-center hover:bg-slate-200 text-slate-700"
                        aria-label="Намали"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-16 text-center text-xs font-mono font-bold text-[#1B3B5C] tabular-nums">
                        {formatInt(item.quantity)}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.id, item.quantity + lot.defaultStep)}
                        className="w-9 h-9 flex items-center justify-center hover:bg-slate-200 text-slate-700"
                        aria-label="Зголеми"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="text-right min-w-[96px]">
                      <div className="text-sm font-mono font-bold text-[#1B3B5C] tabular-nums">
                        {formatMkdSmart(rowTotal)}
                      </div>
                      <div className="text-[11px] font-mono font-semibold text-[#047857] tabular-nums">
                        -{formatMkdSmart(rowSavings)}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeFromCart(item.id)}
                      className="p-2 rounded-lg text-slate-400 hover:text-[#C84E2F] hover:bg-orange-50 transition-colors"
                      aria-label="Отстрани ставка"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="px-5 sm:px-6 py-4 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="text-xs text-slate-500">Вкупно за уплата (авансно)</div>
              <div className="flex items-baseline gap-3">
                <span className="text-xl font-bold font-mono text-[#1B3B5C] tabular-nums">
                  {formatMkdSmart(cartTotalAmount)}
                </span>
                <span className="text-xs font-mono font-semibold text-[#047857] tabular-nums">
                  Вкупна заштеда: {formatMkdSmart(cartTotalSavings)}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={handleCheckout}
              className="h-11 px-5 rounded-xl bg-[#E86A4A] hover:bg-[#D45839] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
            >
              <span>Потврди и генерирај пред-фактура</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>
      )}

      {/* Submitted Orders List */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-[#1B3B5C]">
            Поднесени нарачки ({myOrders.length})
          </h3>
          <span className="text-xs text-slate-500">
            Кликнете на нарачка за 4-чекорен статус
          </span>
        </div>

        {myOrders.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center">
            <ShoppingBag className="w-9 h-9 text-slate-300 mx-auto mb-3" />
            <h4 className="text-base font-bold text-[#1B3B5C]">
              Сè уште немате поднесено нарачки
            </h4>
            <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">
              Одберете производи од здружените лотови во каталогот и заштедете до 30% со
              заедничка набавка.
            </p>
            <button
              type="button"
              onClick={() => setActiveTab('catalog')}
              className="mt-4 h-11 px-5 rounded-xl bg-[#1B3B5C] hover:bg-[#142D47] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors"
            >
              <span>Оди во каталог</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {myOrders.map((order, index) => {
              const lot = getLotById(order.lotId);
              const meta = STATUS_META[order.status];
              const isExpanded = expandedOrderId === order.id || (expandedOrderId === null && index === 0);
              const isPending = order.status === 'awaiting_payment';

              return (
                <article
                  key={order.id}
                  className="bg-white rounded-2xl border border-slate-200 overflow-hidden"
                >
                  <div className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs mb-1">
                        <span className="font-mono font-semibold text-slate-500 tabular-nums">
                          {order.id}
                        </span>
                        <span className="text-slate-300">·</span>
                        <span className="text-slate-500 tabular-nums">
                          {formatShortDate(order.createdAt)}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-md text-[11px] font-semibold ${meta.className}`}
                        >
                          {meta.label}
                        </span>
                      </div>
                      <h4 className="text-base font-bold text-[#1B3B5C]">
                        {lot?.title ?? order.lotId}
                      </h4>
                      <p className="text-xs text-slate-600 mt-0.5 tabular-nums">
                        {order.variantName} · {formatInt(order.quantity)} {lot?.unitPlural ?? 'парчиња'} ×{' '}
                        {formatMkd(order.buyerPriceAtOrder)}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-between lg:justify-end gap-4">
                      <div className="text-left lg:text-right">
                        <div className="text-lg font-bold font-mono text-[#1B3B5C] tabular-nums">
                          {formatMkdSmart(order.totalBuyerAmount)}
                        </div>
                        <div className="text-[11px] font-mono font-semibold text-[#047857] tabular-nums">
                          Заштеда {formatMkdSmart(order.totalSavings)}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {isPending ? (
                          <button
                            type="button"
                            onClick={() => setSelectedOrderForModal(order)}
                            className="h-10 px-4 rounded-xl bg-[#E86A4A] hover:bg-[#D45839] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap"
                          >
                            <CreditCard className="w-3.5 h-3.5" />
                            <span>Плати авансно</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setSelectedOrderForModal(order)}
                            className="h-10 px-3.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-[#1B3B5C] text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap"
                          >
                            <FileText className="w-3.5 h-3.5" />
                            <span>Пред-фактура</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedOrderId(isExpanded ? '__none__' : order.id)
                          }
                          className="w-10 h-10 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 flex items-center justify-center text-slate-600 transition-colors"
                          aria-label="Прикажи детали"
                        >
                          {isExpanded ? (
                            <ChevronUp className="w-4 h-4" />
                          ) : (
                            <ChevronDown className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="px-5 pb-5 pt-4 bg-slate-50/70 border-t border-slate-100">
                      <p className="text-xs font-semibold text-slate-500 mb-4">
                        Тек на пари и испорака (4 чекори)
                      </p>
                      <OrderTracker
                        status={order.status}
                        quantity={order.quantity}
                        buyerPrice={order.buyerPriceAtOrder}
                        supplierPrice={order.supplierPriceAtOrder}
                        platformMargin={order.platformMarginAtOrder}
                        routeName={order.routeName}
                        paidAt={order.paidAt}
                        supplierPaidAt={order.supplierPaidAt}
                        deliveryStartedAt={order.deliveryStartedAt}
                        deliveredAt={order.deliveredAt}
                      />
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Transparent Price Breakdown inside My Orders */}
      <PriceBreakdown />

      {/* Digital Proforma Modal */}
      <ProformaModal
        order={selectedOrderForModal}
        onClose={() => setSelectedOrderForModal(null)}
      />
    </div>
  );
}
