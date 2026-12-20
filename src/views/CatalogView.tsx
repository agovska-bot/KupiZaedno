import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Minus,
  Plus,
  Search,
  ShoppingCart,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Lot } from '../types';
import { ProductImage } from '../components/ProductImage';
import {
  formatDiscountPercent,
  formatInt,
  formatMkd,
  formatMkdSmart,
  formatPriceDecimal,
} from '../utils/format';

type FilterMode = 'all' | 'unlocked' | 'collecting';

interface LotCardProps {
  lot: Lot;
}

function LotCard({ lot }: LotCardProps) {
  const { getLotTotalQty, addToCart, state } = useStore();
  const [selectedVariantId, setSelectedVariantId] = useState(lot.variants[0].id);
  const [quantity, setQuantity] = useState<number>(lot.minQty * 2);

  const pooledQty = getLotTotalQty(lot.id);
  const pct = Math.min(100, Math.round((pooledQty / lot.thresholdQty) * 100));
  const unlocked = pooledQty >= lot.thresholdQty;
  const remaining = Math.max(0, lot.thresholdQty - pooledQty);
  const discountPct = formatDiscountPercent(lot.regularPrice, lot.buyerPrice);

  // Sum existing orders in this lot per variant so users can see the pool composition
  const variantTotals = useMemo(() => {
    const totals: Record<string, number> = {};
    state.orders
      .filter((o) => o.lotId === lot.id)
      .forEach((o) => {
        totals[o.variantId] = (totals[o.variantId] ?? 0) + o.quantity;
      });
    return totals;
  }, [state.orders, lot.id]);

  const selectedVariant =
    lot.variants.find((v) => v.id === selectedVariantId) ?? lot.variants[0];

  const lineTotal = quantity * lot.buyerPrice;
  const lineSavings = quantity * (lot.regularPrice - lot.buyerPrice);

  const handleStep = (delta: number) => {
    setQuantity((prev) => Math.max(lot.minQty, prev + delta));
  };

  return (
    <article className="bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col">
      {/* Product Image */}
      <div className="relative aspect-[16/10] bg-slate-100 overflow-hidden">
        <ProductImage
          src={lot.image}
          alt={lot.title}
          className="w-full h-full object-cover transition-transform duration-300 hover:scale-[1.02]"
        />
        <div className="absolute top-3 right-3 px-2.5 py-1 rounded-lg bg-[#10B981] text-white text-xs font-mono font-bold shadow-sm tabular-nums">
          -{discountPct}%
        </div>
      </div>

      {/* Body */}
      <div className="p-5 flex-1 flex flex-col">
        {/* Category kicker (clean unboxed text) */}
        <div className="flex items-center justify-between gap-2 text-[11px] font-medium text-slate-500">
          <span>{lot.category}</span>
          <span>·</span>
          <span className="truncate">{lot.supplierName}</span>
        </div>

        <h3 className="text-lg font-bold text-[#1B3B5C] mt-1 leading-snug">
          {lot.title}
        </h3>
        <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
          {lot.description}
        </p>

        {/* Price Comparison Row */}
        <div className="mt-4 pt-3.5 border-t border-slate-100 flex flex-wrap items-baseline justify-between gap-2">
          <div className="flex items-baseline gap-2.5">
            <span className="text-xs text-slate-400 line-through font-mono tabular-nums">
              {formatMkd(lot.regularPrice)}
            </span>
            <span className="text-xl font-bold font-mono text-[#1B3B5C] tabular-nums">
              {formatMkd(lot.buyerPrice)}
            </span>
            <span className="text-xs text-slate-500">/ {lot.unit}</span>
          </div>
          <span className="text-[11px] font-mono font-semibold text-[#C84E2F] bg-orange-50 px-2 py-0.5 rounded-md tabular-nums">
            +{formatPriceDecimal(lot.platformMargin)} ден. маржа
          </span>
        </div>
        <p className="text-[11px] text-slate-500 mt-1 font-mono tabular-nums">
          Добавувач: {formatMkd(lot.supplierPrice)} · Ваша заштеда: {formatMkd(lot.regularPrice - lot.buyerPrice)} / {lot.unit}
        </p>

        {/* Live Threshold Progress Bar */}
        <div className="mt-4">
          <div className="flex items-center justify-between text-xs mb-1.5 gap-2">
            <span className="font-mono font-semibold text-[#1B3B5C] tabular-nums">
              {formatInt(pooledQty)} / {formatInt(lot.thresholdQty)} {lot.unitPlural}
            </span>
            <span
              className={`inline-flex items-center gap-1 font-semibold whitespace-nowrap ${
                unlocked ? 'text-[#047857]' : 'text-[#1D4ED8]'
              }`}
            >
              {unlocked && <CheckCircle2 className="w-3.5 h-3.5" />}
              {unlocked
                ? 'Достигнат праг за најголем рабат!'
                : `Уште ${formatInt(remaining)} до рабат`}
            </span>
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

        {/* Brand / Variant Selector Pills */}
        <div className="mt-4">
          <p className="text-xs font-semibold text-slate-700 mb-2">
            Избери бренд / варијанта (сите се бројат заедно)
          </p>
          <div className="flex flex-wrap gap-1.5">
            {lot.variants.map((variant) => {
              const active = variant.id === selectedVariantId;
              const vQty = variantTotals[variant.id] ?? 0;
              return (
                <button
                  key={variant.id}
                  type="button"
                  onClick={() => setSelectedVariantId(variant.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors text-left min-h-[36px] ${
                    active
                      ? 'bg-[#1B3B5C] border-[#1B3B5C] text-white'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-[#3B82F6]'
                  }`}
                >
                  <span>{variant.name}</span>
                  {vQty > 0 && (
                    <span
                      className={`ml-1.5 font-mono text-[10px] tabular-nums ${
                        active ? 'text-white/75' : 'text-slate-400'
                      }`}
                    >
                      ({formatInt(vQty)})
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          <p className="text-[11px] text-slate-500 mt-1.5">
            {selectedVariant.spec}
          </p>
        </div>

        {/* Spacer */}
        <div className="flex-1" />

        {/* Quantity Stepper & Add CTA */}
        <div className="mt-5 pt-4 border-t border-slate-100 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center border border-slate-200 rounded-xl overflow-hidden bg-slate-50">
              <button
                type="button"
                onClick={() => handleStep(-lot.defaultStep)}
                className="w-10 h-10 flex items-center justify-center text-slate-700 hover:bg-slate-200 transition-colors"
                aria-label="Намали количина"
              >
                <Minus className="w-4 h-4" />
              </button>
              <input
                type="number"
                min={lot.minQty}
                step={lot.defaultStep}
                aria-label="Количина"
                value={quantity}
                onChange={(e) =>
                  setQuantity(Math.max(lot.minQty, Number(e.target.value) || lot.minQty))
                }
                className="w-20 h-10 text-center bg-white text-sm font-mono font-bold text-[#1B3B5C] tabular-nums focus:outline-none border-x border-slate-200"
              />
              <button
                type="button"
                onClick={() => handleStep(lot.defaultStep)}
                className="w-10 h-10 flex items-center justify-center text-slate-700 hover:bg-slate-200 transition-colors"
                aria-label="Зголеми количина"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <div className="text-right">
              <div className="text-sm font-mono font-bold text-[#1B3B5C] tabular-nums">
                {formatMkdSmart(lineTotal)}
              </div>
              <div className="text-[11px] font-mono font-semibold text-[#047857] tabular-nums">
                Заштеда {formatMkdSmart(lineSavings)}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => addToCart(lot.id, selectedVariantId, quantity)}
            className="w-full h-11 rounded-xl bg-[#1B3B5C] hover:bg-[#142D47] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors active:scale-[0.99]"
          >
            <ShoppingCart className="w-4 h-4" />
            <span>Додај во збирна нарачка</span>
          </button>
        </div>
      </div>
    </article>
  );
}

export function CatalogView() {
  const { state, lots, getLotTotalQty } = useStore();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<FilterMode>('all');

  const filteredLots = useMemo(() => {
    const q = search.trim().toLowerCase();
    return lots.filter((lot) => {
      const unlocked = getLotTotalQty(lot.id) >= lot.thresholdQty;
      if (filter === 'unlocked' && !unlocked) return false;
      if (filter === 'collecting' && unlocked) return false;
      if (!q) return true;
      return (
        lot.title.toLowerCase().includes(q) ||
        lot.description.toLowerCase().includes(q) ||
        lot.variants.some((v) => v.name.toLowerCase().includes(q))
      );
    });
  }, [lots, search, filter, getLotTotalQty]);

  return (
    <div className="space-y-6">
      {/* Header & Filter Bar */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500">
            {state.cycleLabel} · ХИГИЕНА И СУРОВИНИ
          </p>
          <h2 className="text-2xl font-bold text-[#1B3B5C] mt-0.5">
            Здружени лотови за набавка
          </h2>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          {/* Search Input */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Пребарај лот или бренд..."
              className="w-full sm:w-56 h-10 pl-9 pr-3.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/20 focus:border-[#3B82F6]"
            />
          </div>

          {/* Filter Tabs */}
          <div className="flex p-1 bg-slate-100 rounded-xl shrink-0">
            {(
              [
                { id: 'all', label: 'Сите' },
                { id: 'unlocked', label: 'Достигнат праг' },
                { id: 'collecting', label: 'Во собирање' },
              ] as { id: FilterMode; label: string }[]
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setFilter(item.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  filter === item.id
                    ? 'bg-white text-[#1B3B5C] shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Lots Grid */}
      {filteredLots.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center">
          <p className="text-base font-bold text-[#1B3B5C]">
            Нема пронајдено лотови за овој филтер
          </p>
          <p className="text-sm text-slate-500 mt-1">
            Променете го пребарувањето или прикажете ги сите активни лотови.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setFilter('all');
            }}
            className="mt-4 h-10 px-4 rounded-xl bg-[#1B3B5C] text-white text-xs font-semibold"
          >
            Прикажи ги сите лотови
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredLots.map((lot) => (
            <LotCard key={lot.id} lot={lot} />
          ))}
        </div>
      )}
    </div>
  );
}
