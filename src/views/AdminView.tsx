import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Landmark,
  Package,
  RotateCcw,
  TrendingUp,
  Truck,
  Users,
  Wallet,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { OrderStatus } from '../types';
import { PriceBreakdown } from '../components/PriceBreakdown';
import {
  formatInt,
  formatMkd,
  formatMkdSmart,
  formatPriceDecimal,
} from '../utils/format';

const STATUS_LABELS: Record<OrderStatus, { label: string; cls: string }> = {
  awaiting_payment: { label: 'Се чека уплата', cls: 'bg-orange-50 text-[#B8462A]' },
  paid_escrow: { label: 'Уплатено', cls: 'bg-emerald-50 text-[#047857]' },
  supplier_paid: { label: 'Платен добавувач', cls: 'bg-blue-50 text-[#1D4ED8]' },
  in_delivery: { label: 'Во испорака', cls: 'bg-blue-100 text-[#1B3B5C]' },
  delivered: { label: 'Испорачано', cls: 'bg-emerald-100 text-[#065F46]' },
};

export function AdminView() {
  const {
    state,
    lots,
    getLotById,
    closeLotAndPaySupplier,
    advanceLotRoute,
    updateLotRouteName,
    resetDemoData,
    setRoleMode,
  } = useStore();

  const [lotFilter, setLotFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const totals = useMemo(() => {
    const totalVolume = state.orders.reduce((acc, o) => acc + o.quantity, 0);
    const totalCollected = state.orders
      .filter((o) => o.status !== 'awaiting_payment')
      .reduce((acc, o) => acc + o.totalBuyerAmount, 0);
    const totalPendingCollection = state.orders
      .filter((o) => o.status === 'awaiting_payment')
      .reduce((acc, o) => acc + o.totalBuyerAmount, 0);
    const totalSupplierDue = state.orders
      .filter((o) => o.status === 'paid_escrow' || o.status === 'supplier_paid' || o.status === 'in_delivery' || o.status === 'delivered')
      .reduce((acc, o) => acc + o.totalSupplierAmount, 0);
    const realizedSupplierPaid = state.orders
      .filter((o) => o.status === 'supplier_paid' || o.status === 'in_delivery' || o.status === 'delivered')
      .reduce((acc, o) => acc + o.totalSupplierAmount, 0);
    const totalMarginPotential = state.orders.reduce((acc, o) => acc + o.totalPlatformMargin, 0);
    const realizedCommission = state.orders
      .filter((o) => o.status === 'delivered')
      .reduce((acc, o) => acc + o.totalPlatformMargin, 0);

    return {
      totalVolume,
      totalCollected,
      totalPendingCollection,
      totalSupplierDue,
      realizedSupplierPaid,
      totalMarginPotential,
      realizedCommission,
    };
  }, [state.orders]);

  const filteredOrders = useMemo(() => {
    return state.orders.filter((o) => {
      if (lotFilter !== 'all' && o.lotId !== lotFilter) return false;
      if (statusFilter !== 'all' && o.status !== statusFilter) return false;
      return true;
    });
  }, [state.orders, lotFilter, statusFilter]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500">
            Преглед на платформата · {state.cycleLabel}
          </p>
          <h2 className="text-2xl font-bold text-[#1B3B5C] mt-0.5">
            Админ конзола — Купи Заедно
          </h2>
        </div>

        <div className="flex flex-wrap gap-2 shrink-0">
          <button
            type="button"
            onClick={resetDemoData}
            className="h-10 px-3.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Ресетирај демо</span>
          </button>
          <button
            type="button"
            onClick={() => setRoleMode('buyer')}
            className="h-10 px-4 rounded-xl bg-[#1B3B5C] hover:bg-[#142D47] text-white text-xs font-semibold transition-colors whitespace-nowrap"
          >
            Назад кон Купувач
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <section id="admin-kpis" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <Package className="w-4 h-4 text-[#1B3B5C]" />
            <span>Вкупен волумен (парчиња)</span>
          </div>
          <div className="mt-2.5 text-2xl font-bold font-mono text-[#1B3B5C] tabular-nums">
            {formatInt(totals.totalVolume)}
          </div>
          <p className="text-xs text-slate-500 mt-1 tabular-nums">
            {state.orders.length} нарачки од {state.users.length} бизниси
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <Wallet className="w-4 h-4 text-[#10B981]" />
            <span>Вкупно собрани уплати</span>
          </div>
          <div className="mt-2.5 text-2xl font-bold font-mono text-[#1B3B5C] tabular-nums">
            {formatMkdSmart(totals.totalCollected)}
          </div>
          <p className="text-xs text-slate-500 mt-1 tabular-nums">
            {totals.totalPendingCollection > 0
              ? `Уште ${formatMkdSmart(totals.totalPendingCollection)} се чекаат`
              : 'Сите уплати се на наменска сметка'}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <Landmark className="w-4 h-4 text-[#3B82F6]" />
            <span>За исплата кон добавувач</span>
          </div>
          <div className="mt-2.5 text-2xl font-bold font-mono text-[#1D4ED8] tabular-nums">
            {formatMkdSmart(totals.totalSupplierDue)}
          </div>
          <p className="text-xs text-slate-500 mt-1 tabular-nums">
            Исплатено: {formatMkdSmart(totals.realizedSupplierPaid)}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-[#E86A4A]/35 p-5">
          <div className="flex items-center gap-2 text-xs font-medium text-[#C84E2F]">
            <TrendingUp className="w-4 h-4" />
            <span>Заработка на Купи Заедно</span>
          </div>
          <div className="mt-2.5 text-2xl font-bold font-mono text-[#C84E2F] tabular-nums">
            {formatMkdSmart(totals.realizedCommission)}
          </div>
          <p className="text-xs text-slate-600 mt-1 tabular-nums">
            {totals.realizedCommission > 0 ? (
              <span className="font-semibold text-[#047857]">Чиста провизија книжена</span>
            ) : (
              <span>Во резерва: {formatMkdSmart(totals.totalMarginPotential)}</span>
            )}
          </p>
        </div>
      </section>

      {/* Lot Settlement & Route Console (Steps 2, 3, 4) */}
      <section
        id="admin-settlements"
        className="bg-white rounded-2xl border border-slate-200 overflow-hidden"
      >
        <div className="px-5 sm:px-6 py-4 border-b border-slate-100">
          <p className="text-xs font-medium text-slate-500">
            Чекори 2, 3 и 4 · Управување со лотови и испорака по рута
          </p>
          <h3 className="text-lg font-bold text-[#1B3B5C] mt-0.5">
            Затворање на збирни нарачки и рути
          </h3>
        </div>

        <div className="divide-y divide-slate-100">
          {lots.map((lot) => {
            const lotOrders = state.orders.filter((o) => o.lotId === lot.id);
            const totalQty = lotOrders.reduce((acc, o) => acc + o.quantity, 0);
            const paidEscrowOrders = lotOrders.filter((o) => o.status === 'paid_escrow');
            const supplierPaidOrders = lotOrders.filter((o) => o.status === 'supplier_paid');
            const inDeliveryOrders = lotOrders.filter((o) => o.status === 'in_delivery');
            const deliveredOrders = lotOrders.filter((o) => o.status === 'delivered');
            const awaitingOrders = lotOrders.filter((o) => o.status === 'awaiting_payment');

            const paidSupplierSum = lotOrders
              .filter((o) => o.status !== 'awaiting_payment')
              .reduce((acc, o) => acc + o.totalSupplierAmount, 0);
            const marginSum = lotOrders.reduce((acc, o) => acc + o.totalPlatformMargin, 0);
            const settlement = state.settlements[lot.id];
            const routeName =
              settlement?.routeName ?? 'Рута Скопје — Центар / Карпош';
            const thresholdMet = totalQty >= lot.thresholdQty;
            const stage =
              deliveredOrders.length > 0 &&
              paidEscrowOrders.length === 0 &&
              supplierPaidOrders.length === 0 &&
              inDeliveryOrders.length === 0
                ? 'delivered'
                : inDeliveryOrders.length > 0
                  ? 'in_delivery'
                  : supplierPaidOrders.length > 0
                    ? 'supplier_paid'
                    : 'collecting';

            return (
              <div key={lot.id} className="p-5 sm:p-6 space-y-4">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs mb-1">
                      <span className="font-semibold text-slate-500">
                        {lot.supplierName}
                      </span>
                      <span className="text-slate-300">·</span>
                      <span
                        className={`font-semibold tabular-nums ${
                          thresholdMet ? 'text-[#047857]' : 'text-[#1D4ED8]'
                        }`}
                      >
                        {formatInt(totalQty)} / {formatInt(lot.thresholdQty)} {lot.unitPlural}
                      </span>
                      {awaitingOrders.length > 0 && (
                        <>
                          <span className="text-slate-300">·</span>
                          <span className="text-[#B8462A] font-medium">
                            {awaitingOrders.length} чека уплата
                          </span>
                        </>
                      )}
                    </div>
                    <h4 className="text-base font-bold text-[#1B3B5C]">
                      {lot.title}
                    </h4>
                    <p className="text-xs text-slate-600 mt-1 font-mono tabular-nums">
                      Исплата кон добавувач: <span className="font-semibold text-[#1D4ED8]">{formatMkdSmart(paidSupplierSum)}</span> ({formatPriceDecimal(lot.supplierPrice)} ден./{lot.unit}) · Маржа: <span className="font-semibold text-[#C84E2F]">{formatMkdSmart(marginSum)}</span> (+{formatPriceDecimal(lot.platformMargin)} ден./{lot.unit})
                    </p>
                  </div>

                  {/* Step Action Buttons */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {paidEscrowOrders.length > 0 && (
                      <button
                        type="button"
                        onClick={() => closeLotAndPaySupplier(lot.id)}
                        className="h-10 px-4 rounded-xl bg-[#3B82F6] hover:bg-[#2563EB] text-white text-xs font-semibold flex items-center gap-2 transition-colors whitespace-nowrap"
                      >
                        <Landmark className="w-4 h-4" />
                        <span>
                          Затвори и префрли {formatPriceDecimal(lot.supplierPrice)} ден./{lot.unit}
                        </span>
                      </button>
                    )}

                    {supplierPaidOrders.length > 0 && (
                      <button
                        type="button"
                        onClick={() => advanceLotRoute(lot.id, 'in_delivery')}
                        className="h-10 px-4 rounded-xl bg-[#1B3B5C] hover:bg-[#142D47] text-white text-xs font-semibold flex items-center gap-2 transition-colors whitespace-nowrap"
                      >
                        <Truck className="w-4 h-4" />
                        <span>Означи: Во испорака</span>
                      </button>
                    )}

                    {inDeliveryOrders.length > 0 && (
                      <button
                        type="button"
                        onClick={() => advanceLotRoute(lot.id, 'delivered')}
                        className="h-10 px-4 rounded-xl bg-[#10B981] hover:bg-[#059669] text-white text-xs font-semibold flex items-center gap-2 transition-colors whitespace-nowrap"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Испорачано до сите локали</span>
                      </button>
                    )}

                    {stage === 'delivered' && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-50 text-[#047857] text-xs font-bold whitespace-nowrap">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Завршено · Провизија книжена</span>
                      </span>
                    )}
                  </div>
                </div>

                {/* Route Input */}
                <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 text-xs">
                  <label
                    htmlFor={`route-${lot.id}`}
                    className="font-semibold text-slate-600 whitespace-nowrap"
                  >
                    План на рута:
                  </label>
                  <input
                    id={`route-${lot.id}`}
                    type="text"
                    value={routeName}
                    onChange={(e) => updateLotRouteName(lot.id, e.target.value)}
                    className="flex-1 max-w-md h-9 px-3 rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:border-[#3B82F6] focus:outline-none text-xs font-medium text-slate-800"
                  />
                  <span className="text-slate-400 hidden sm:inline">·</span>
                  <span className="text-slate-500 font-medium">
                    Фаза:{' '}
                    <span className="text-[#1B3B5C] font-semibold">
                      {stage === 'delivered'
                        ? 'Испорачано и наплатено'
                        : stage === 'in_delivery'
                          ? 'Во испорака по рута'
                          : stage === 'supplier_paid'
                            ? 'Платен добавувач'
                            : 'Собирање нарачки'}
                    </span>
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Pooled Orders Table */}
      <section
        id="admin-table"
        className="bg-white rounded-2xl border border-slate-200 overflow-hidden"
      >
        <div className="px-5 sm:px-6 py-4 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-[#1B3B5C]">
              Табела на збирни нарачки ({filteredOrders.length})
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Детален преглед кој локал кој бренд го нарачал и статус на уплатата.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <select
              aria-label="Филтрирај по лот"
              value={lotFilter}
              onChange={(e) => setLotFilter(e.target.value)}
              className="h-9 px-3 rounded-lg border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700"
            >
              <option value="all">Сите лотови</option>
              {lots.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.shortTitle}
                </option>
              ))}
            </select>
            <select
              aria-label="Филтрирај по статус"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-9 px-3 rounded-lg border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700"
            >
              <option value="all">Сите статуси</option>
              <option value="awaiting_payment">Се чека уплата</option>
              <option value="paid_escrow">Уплатено</option>
              <option value="supplier_paid">Платен добавувач</option>
              <option value="in_delivery">Во испорака</option>
              <option value="delivered">Испорачано</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[780px]">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold text-slate-500">
                <th className="py-3 px-5">Нарачка / Бизнис</th>
                <th className="py-3 px-4">Лот и бренд / варијанта</th>
                <th className="py-3 px-4 text-right">Количина</th>
                <th className="py-3 px-4 text-right">Уплата</th>
                <th className="py-3 px-4 text-right">Добавувач</th>
                <th className="py-3 px-4 text-right">Маржа</th>
                <th className="py-3 px-5 text-right">Статус</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredOrders.map((order) => {
                const lot = getLotById(order.lotId);
                const statusInfo = STATUS_LABELS[order.status];
                return (
                  <tr key={order.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-5">
                      <div className="font-semibold text-[#1B3B5C]">
                        {order.businessName}
                      </div>
                      <div className="text-[11px] text-slate-500 font-mono tabular-nums">
                        {order.id} · {order.municipality}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-medium text-slate-800">
                        {lot?.shortTitle ?? order.lotId}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {order.variantName}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-semibold text-[#1B3B5C] tabular-nums whitespace-nowrap">
                      {formatInt(order.quantity)} {lot?.unitPlural ?? 'пар.'}
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-semibold text-[#1B3B5C] tabular-nums whitespace-nowrap">
                      {formatMkdSmart(order.totalBuyerAmount)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-[#1D4ED8] tabular-nums whitespace-nowrap">
                      {formatMkdSmart(order.totalSupplierAmount)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-semibold text-[#C84E2F] tabular-nums whitespace-nowrap">
                      +{formatMkdSmart(order.totalPlatformMargin)}
                    </td>
                    <td className="py-3 px-5 text-right">
                      <span
                        className={`inline-block px-2.5 py-1 rounded-md text-[11px] font-semibold whitespace-nowrap ${statusInfo.cls}`}
                      >
                        {statusInfo.label}
                      </span>
                    </td>
                  </tr>
                );
              })}
              {filteredOrders.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-sm text-slate-500">
                    Нема нарачки за избраните филтри.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Transparent Price Breakdown */}
      <PriceBreakdown />

      {/* Benefits Footer Strip matching diagram */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="w-9 h-9 rounded-xl bg-emerald-50 text-[#10B981] flex items-center justify-center mb-3">
            <Users className="w-5 h-5" />
          </div>
          <h4 className="text-sm font-bold text-[#1B3B5C]">
            За купувачите
          </h4>
          <p className="text-sm text-slate-600 mt-1">
            Пониски цени и помалку време
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#3B82F6] flex items-center justify-center mb-3">
            <Truck className="w-5 h-5" />
          </div>
          <h4 className="text-sm font-bold text-[#1B3B5C]">
            За добавувачите
          </h4>
          <p className="text-sm text-slate-600 mt-1">
            Една голема нарачка и полесна логистика
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="w-9 h-9 rounded-xl bg-orange-50 text-[#E86A4A] flex items-center justify-center mb-3">
            <TrendingUp className="w-5 h-5" />
          </div>
          <h4 className="text-sm font-bold text-[#1B3B5C]">
            За платформата
          </h4>
          <p className="text-sm text-slate-600 mt-1">
            Чиста провизија од волумен
          </p>
        </div>
      </section>

      {/* Quiet Footer Summary */}
      <p className="text-center text-xs text-slate-400 pt-2">
        Пример модел: Тоалетна хартија {formatMkd(10)} → добавувач {formatMkd(7)} + маржа {formatMkd(0.5)} = купувач {formatMkd(7.5)} (-25%).
      </p>
    </div>
  );
}
