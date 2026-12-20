import { useState } from 'react';
import { Calculator } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  formatDiscountPercent,
  formatInt,
  formatMkd,
  formatMkdSmart,
  formatPriceDecimal,
} from '../utils/format';

interface PriceBreakdownProps {
  defaultLotId?: string;
  compact?: boolean;
}

export function PriceBreakdown({ defaultLotId = 'lot-toilet-paper', compact = false }: PriceBreakdownProps) {
  const { lots, getLotTotalQty } = useStore();
  const [selectedLotId, setSelectedLotId] = useState(defaultLotId);
  const [customQty, setCustomQty] = useState<number>(10000);

  const lot = lots.find((l) => l.id === selectedLotId) ?? lots[0];
  const currentPooledQty = getLotTotalQty(lot.id);

  const supplierPct = (lot.supplierPrice / lot.regularPrice) * 100;
  const marginPct = (lot.platformMargin / lot.regularPrice) * 100;
  const savingsUnit = Number((lot.regularPrice - lot.buyerPrice).toFixed(2));
  const savingsPct = (savingsUnit / lot.regularPrice) * 100;
  const discountLabel = formatDiscountPercent(lot.regularPrice, lot.buyerPrice);

  const totalPlatformEarnings = customQty * lot.platformMargin;
  const totalSupplierPayout = customQty * lot.supplierPrice;
  const totalBuyerSavings = customQty * savingsUnit;
  const totalCollected = customQty * lot.buyerPrice;

  return (
    <section
      id="admin-breakdown"
      className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div>
          <p className="text-xs font-medium text-slate-500">
            Чекор 2 · Транспарентна распределба на цената
          </p>
          <h3 className="text-lg font-bold text-[#1B3B5C] mt-0.5">
            Како се формира цената по {lot.unit}
          </h3>
        </div>

        {/* Interactive Lot Selector */}
        <select
          aria-label="Избери лот за пресметка"
          value={lot.id}
          onChange={(e) => setSelectedLotId(e.target.value)}
          className="h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 text-xs sm:text-sm font-semibold text-[#1B3B5C] focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/20 focus:border-[#3B82F6] max-w-full"
        >
          {lots.map((item) => (
            <option key={item.id} value={item.id}>
              {item.shortTitle} ({formatPriceDecimal(item.buyerPrice)} ден.)
            </option>
          ))}
        </select>
      </div>

      {/* Stacked Visual Comparison Bar */}
      <div className="space-y-4">
        {/* Regular Retail Baseline */}
        <div>
          <div className="flex items-baseline justify-between text-xs sm:text-sm mb-1.5">
            <span className="font-medium text-slate-600">
              Редовна цена на пазарот (на мало)
            </span>
            <span className="font-mono font-semibold text-slate-500 line-through tabular-nums">
              {formatMkd(lot.regularPrice)}
            </span>
          </div>
          <div className="h-4 w-full rounded-lg bg-slate-200 overflow-hidden" />
        </div>

        {/* Pooled Price Breakdown Stacked Bar */}
        <div>
          <div className="flex items-baseline justify-between text-xs sm:text-sm mb-1.5">
            <span className="font-semibold text-[#1B3B5C]">
              Крајна цена на Купи Заедно (со рабат)
            </span>
            <span className="font-mono font-bold text-[#1B3B5C] tabular-nums">
              {formatMkd(lot.buyerPrice)} · Заштеда -{discountLabel}%
            </span>
          </div>
          <div className="h-9 w-full rounded-xl overflow-hidden flex bg-slate-100 border border-slate-200/80">
            <div
              style={{ width: `${supplierPct}%` }}
              className="bg-[#3B82F6] text-white flex items-center justify-center text-[11px] sm:text-xs font-mono font-semibold whitespace-nowrap overflow-hidden px-1 transition-all duration-300"
              title={`Добавувачот добива ${formatMkd(lot.supplierPrice)}`}
            >
              {formatPriceDecimal(lot.supplierPrice)} ден.
            </div>
            <div
              style={{ width: `${Math.max(marginPct, 6)}%` }}
              className="bg-[#E86A4A] text-white flex items-center justify-center text-[10px] sm:text-xs font-mono font-semibold whitespace-nowrap overflow-hidden px-1 transition-all duration-300"
              title={`Маржа за Купи Заедно: +${formatMkd(lot.platformMargin)}`}
            >
              +{formatPriceDecimal(lot.platformMargin)}
            </div>
            <div
              style={{ width: `${Math.max(savingsPct - (marginPct < 6 ? 6 - marginPct : 0), 8)}%` }}
              className="bg-[#10B981]/18 text-[#047857] flex items-center justify-center text-[10px] sm:text-xs font-mono font-bold whitespace-nowrap overflow-hidden px-1 border-l border-dashed border-[#10B981] transition-all duration-300"
              title={`Заштеда за купувачот: ${formatMkd(savingsUnit)}`}
            >
              -{formatPriceDecimal(savingsUnit)} ден.
            </div>
          </div>
        </div>

        {/* Clean 4-item Legend Row */}
        <div className={`grid grid-cols-2 ${compact ? 'sm:grid-cols-2' : 'lg:grid-cols-4'} gap-3 pt-2`}>
          <div className="py-2.5 border-t border-slate-100">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span className="w-2.5 h-2.5 rounded-sm bg-slate-300 shrink-0" />
              <span>Пазарна цена</span>
            </div>
            <div className="font-mono font-semibold text-base text-slate-600 mt-1 tabular-nums">
              {formatMkd(lot.regularPrice)}
            </div>
            <div className="text-[11px] text-slate-500">Малопродажен просек</div>
          </div>

          <div className="py-2.5 border-t border-slate-100">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#3B82F6] shrink-0" />
              <span>Добавувач добива</span>
            </div>
            <div className="font-mono font-bold text-base text-[#1B3B5C] mt-1 tabular-nums">
              {formatMkd(lot.supplierPrice)}
            </div>
            <div className="text-[11px] text-slate-500">Количински рабат</div>
          </div>

          <div className="py-2.5 border-t border-slate-100">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#E86A4A] shrink-0" />
              <span>Маржа за платформа</span>
            </div>
            <div className="font-mono font-bold text-base text-[#C84E2F] mt-1 tabular-nums">
              +{formatMkd(lot.platformMargin)}
            </div>
            <div className="text-[11px] text-slate-500">За Купи Заедно</div>
          </div>

          <div className="py-2.5 border-t border-slate-100">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#10B981] shrink-0" />
              <span>Заштеда за купувач</span>
            </div>
            <div className="font-mono font-bold text-base text-[#047857] mt-1 tabular-nums">
              {formatMkd(savingsUnit)} (-{discountLabel}%)
            </div>
            <div className="text-[11px] text-slate-500">По секоја {lot.unit}</div>
          </div>
        </div>
      </div>

      {/* Dynamic Volume Calculator */}
      <div className="mt-5 pt-5 border-t border-slate-200">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center text-[#1B3B5C] shrink-0">
              <Calculator className="w-4 h-4" />
            </div>
            <div>
              <p className="text-sm font-semibold text-[#1B3B5C]">
                Калкулатор на волумен
              </p>
              <p className="text-xs text-slate-500">
                Променете ја количината за моментална пресметка
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {[currentPooledQty, lot.thresholdQty, 5000, 10000]
              .filter((val, idx, arr) => val > 0 && arr.indexOf(val) === idx)
              .map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setCustomQty(preset)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold tabular-nums transition-colors ${
                    customQty === preset
                      ? 'bg-[#1B3B5C] text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {formatInt(preset)}
                </button>
              ))}
            <input
              type="number"
              min={50}
              step={50}
              aria-label="Прилагодена количина"
              value={customQty}
              onChange={(e) => setCustomQty(Math.max(0, Number(e.target.value) || 0))}
              className="w-28 h-9 px-3 rounded-lg border border-slate-200 bg-white text-sm font-mono font-semibold text-[#1B3B5C] text-right tabular-nums focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/20 focus:border-[#3B82F6]"
            />
          </div>
        </div>

        <div className="mt-4 rounded-xl bg-slate-50 px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-sm text-slate-700 leading-relaxed">
            За <span className="font-mono font-bold text-[#1B3B5C] tabular-nums">{formatInt(customQty)}</span> парчиња →
            Платформата заработува:{' '}
            <span className="font-mono font-bold text-[#C84E2F] tabular-nums">
              {formatMkdSmart(totalPlatformEarnings)}
            </span>{' '}
            <span className="text-xs text-slate-500 font-mono tabular-nums">
              ({formatPriceDecimal(lot.platformMargin)} ден. × {formatInt(customQty)})
            </span>
          </p>
        </div>

        <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-slate-50/70">
            <span className="text-slate-600">Вкупно уплати од купувачи</span>
            <span className="font-mono font-semibold text-[#1B3B5C] tabular-nums">
              {formatMkdSmart(totalCollected)}
            </span>
          </div>
          <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-blue-50/60">
            <span className="text-slate-600">Исплата кон добавувач</span>
            <span className="font-mono font-semibold text-[#1D4ED8] tabular-nums">
              {formatMkdSmart(totalSupplierPayout)}
            </span>
          </div>
          <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-emerald-50/70">
            <span className="text-slate-600">Заштеда за локалите</span>
            <span className="font-mono font-semibold text-[#047857] tabular-nums">
              {formatMkdSmart(totalBuyerSavings)}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
