import { CheckCircle2, Copy, ShieldCheck, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { PooledOrder } from '../types';
import {
  formatInt,
  formatMkd,
  formatMkdSmart,
  formatShortDate,
} from '../utils/format';

interface ProformaModalProps {
  order: PooledOrder | null;
  onClose: () => void;
}

export function ProformaModal({ order, onClose }: ProformaModalProps) {
  const { currentUser, getLotById, payOrder, showToast } = useStore();

  if (!order) return null;

  const lot = getLotById(order.lotId);
  const isPaid = order.status !== 'awaiting_payment';
  const escrowAccount = '210-0000192837465-01';

  const copyAccount = () => {
    try {
      navigator.clipboard.writeText(escrowAccount);
      showToast('Бројот на наменска сметка е копиран.', 'info');
    } catch {
      showToast('Сметка: 210-0000192837465-01', 'info');
    }
  };

  const handleConfirm = () => {
    payOrder(order.id);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="proforma-title"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-2xl shadow-xl overflow-hidden max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile grab handle */}
        <div className="sm:hidden w-10 h-1.5 bg-slate-300 rounded-full mx-auto mt-3" />

        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-500">
              Дигитална пред-фактура / уплатница
            </p>
            <h2 id="proforma-title" className="text-lg font-bold text-[#1B3B5C] font-mono tabular-nums">
              {order.id}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-500 transition-colors"
            aria-label="Затвори"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-5">
          {/* Status Banner */}
          <div
            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium ${
              isPaid
                ? 'bg-emerald-50 text-[#047857]'
                : 'bg-orange-50 text-[#B8462A]'
            }`}
          >
            {isPaid ? (
              <CheckCircle2 className="w-5 h-5 shrink-0" />
            ) : (
              <ShieldCheck className="w-5 h-5 shrink-0" />
            )}
            <span>
              {isPaid
                ? `Уплатено на наменска сметка${order.paidAt ? ` (${formatShortDate(order.paidAt)})` : ''}.`
                : 'Авансната уплата се чува на наменска сметка на Купи Заедно до затворање на лотот.'}
            </span>
          </div>

          {/* Buyer & Recipient Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <p className="text-slate-500 font-medium mb-1">Нарачател (Купувач)</p>
              <p className="text-sm font-bold text-[#1B3B5C]">{order.businessName}</p>
              <p className="text-slate-600 mt-0.5">
                {order.address}, {order.municipality}
              </p>
              {currentUser?.edb && currentUser.id === order.userId && (
                <p className="text-slate-500 font-mono mt-0.5">ЕДБ: {currentUser.edb}</p>
              )}
            </div>
            <div>
              <p className="text-slate-500 font-medium mb-1">Примач (Наменска сметка)</p>
              <p className="text-sm font-bold text-[#1B3B5C]">Купи Заедно ДОО Скопје</p>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="font-mono font-semibold text-slate-700 tabular-nums">
                  {escrowAccount}
                </span>
                <button
                  type="button"
                  onClick={copyAccount}
                  className="p-1 rounded hover:bg-slate-100 text-slate-500 hover:text-[#1B3B5C]"
                  title="Копирај сметка"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
              </div>
              <p className="text-slate-500 mt-0.5">Повикување на број: {order.id}</p>
            </div>
          </div>

          {/* Itemized Summary */}
          <div className="border-t border-b border-slate-200 py-4 space-y-2.5">
            <div className="flex items-start justify-between gap-4 text-sm">
              <div>
                <p className="font-semibold text-slate-900">
                  {lot?.title ?? order.lotId}
                </p>
                <p className="text-xs text-slate-500 mt-0.5">
                  {order.variantName} · {formatInt(order.quantity)} {lot?.unitPlural ?? 'парчиња'} ×{' '}
                  {formatMkd(order.buyerPriceAtOrder)}
                </p>
              </div>
              <span className="font-mono font-bold text-[#1B3B5C] whitespace-nowrap tabular-nums">
                {formatMkdSmart(order.totalBuyerAmount)}
              </span>
            </div>

            <div className="pt-2 border-t border-dashed border-slate-200 space-y-1 text-xs text-slate-600">
              <div className="flex justify-between">
                <span>Од тоа за добавувач ({formatMkd(order.supplierPriceAtOrder)}/{lot?.unit ?? 'парче'})</span>
                <span className="font-mono tabular-nums">{formatMkdSmart(order.totalSupplierAmount)}</span>
              </div>
              <div className="flex justify-between">
                <span>Услуга на платформата (+{formatMkd(order.platformMarginAtOrder)}/{lot?.unit ?? 'парче'})</span>
                <span className="font-mono tabular-nums text-[#C84E2F]">{formatMkdSmart(order.totalPlatformMargin)}</span>
              </div>
              <div className="flex justify-between font-semibold text-[#047857] pt-1">
                <span>Ваша заштеда споредено со малопродажна цена</span>
                <span className="font-mono tabular-nums">-{formatMkdSmart(order.totalSavings)}</span>
              </div>
            </div>
          </div>

          {/* Grand Total */}
          <div className="flex items-baseline justify-between">
            <span className="text-sm font-semibold text-slate-700">Вкупно за авансна уплата</span>
            <span className="text-2xl font-bold font-mono text-[#1B3B5C] tabular-nums">
              {formatMkdSmart(order.totalBuyerAmount)}
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 h-11 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold transition-colors"
          >
            Затвори
          </button>
          {!isPaid && (
            <button
              type="button"
              onClick={handleConfirm}
              className="flex-[1.5] h-11 rounded-xl bg-[#10B981] hover:bg-[#059669] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Потврди уплата (Демо)</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
