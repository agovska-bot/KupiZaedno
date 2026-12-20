import {
  CheckCircle2,
  CreditCard,
  Landmark,
  TrendingUp,
  Truck,
} from 'lucide-react';
import { OrderStatus } from '../types';
import { formatMkdSmart, formatPriceDecimal, formatShortDate } from '../utils/format';

interface OrderTrackerProps {
  status: OrderStatus;
  quantity: number;
  buyerPrice: number;
  supplierPrice: number;
  platformMargin: number;
  routeName?: string;
  paidAt?: string;
  supplierPaidAt?: string;
  deliveryStartedAt?: string;
  deliveredAt?: string;
}

export function OrderTracker({
  status,
  quantity,
  buyerPrice,
  supplierPrice,
  platformMargin,
  routeName = 'Рута Скопје — Центар / Карпош',
  paidAt,
  supplierPaidAt,
  deliveryStartedAt,
  deliveredAt,
}: OrderTrackerProps) {
  const rank: Record<OrderStatus, number> = {
    awaiting_payment: 0,
    paid_escrow: 1,
    supplier_paid: 2,
    in_delivery: 3,
    delivered: 4,
  };

  const currentRank = rank[status];

  const steps = [
    {
      index: 1,
      title: 'Нарачка и уплата (Авансно плаќање)',
      subtitle:
        currentRank >= 1
          ? `Уплатено ${formatMkdSmart(quantity * buyerPrice)} на наменска сметка${paidAt ? ` · ${formatShortDate(paidAt)}` : ''}`
          : `Очекува уплата од ${formatMkdSmart(quantity * buyerPrice)} (${formatPriceDecimal(buyerPrice)} ден./парче)`,
      done: currentRank >= 1,
      active: currentRank === 0,
      icon: CreditCard,
      badge: currentRank >= 1 ? 'Уплатено' : 'Се чека уплата',
    },
    {
      index: 2,
      title: 'Збирно плаќање кон добавувачот',
      subtitle:
        currentRank >= 2
          ? `Префрлени ${formatPriceDecimal(supplierPrice)} ден./парче (${formatMkdSmart(quantity * supplierPrice)})${supplierPaidAt ? ` · ${formatShortDate(supplierPaidAt)}` : ''}`
          : `По затворање на лотот, ${formatPriceDecimal(supplierPrice)} ден./парче се префрлаат на добавувачот.`,
      done: currentRank >= 2,
      active: currentRank === 1,
      icon: Landmark,
      badge: currentRank >= 2 ? 'Исплатено' : 'На чекање',
    },
    {
      index: 3,
      title: 'Испорака по рута',
      subtitle:
        currentRank >= 4
          ? `Испорачано до локалот (${routeName})${deliveredAt ? ` · ${formatShortDate(deliveredAt)}` : ''}`
          : currentRank === 3
            ? `Во испорака · ${routeName}${deliveryStartedAt ? ` · ${formatShortDate(deliveryStartedAt)}` : ''}`
            : `Планирано: ${routeName}`,
      done: currentRank >= 4,
      active: currentRank === 2 || currentRank === 3,
      icon: Truck,
      badge:
        currentRank >= 4
          ? 'Испорачано'
          : currentRank === 3
            ? 'Во испорака'
            : 'Во подготовка',
    },
    {
      index: 4,
      title: 'Заработка на платформата',
      subtitle:
        currentRank >= 4
          ? `Книжена чиста маржа: ${formatMkdSmart(quantity * platformMargin)} (+${formatPriceDecimal(platformMargin)} ден./парче)`
          : `По успешна испорака, ${formatPriceDecimal(platformMargin)} ден./парче остануваат за Купи Заедно.`,
      done: currentRank >= 4,
      active: currentRank === 3,
      icon: TrendingUp,
      badge: currentRank >= 4 ? 'Реализирано' : 'Резервирано',
    },
  ];

  return (
    <ol className="relative space-y-4">
      {steps.map((step, idx) => {
        const Icon = step.done ? CheckCircle2 : step.icon;
        const isLast = idx === steps.length - 1;
        return (
          <li key={step.index} className="relative flex gap-3.5">
            {/* Connector line */}
            {!isLast && (
              <span
                aria-hidden="true"
                className={`absolute left-[15px] top-8 bottom-[-18px] w-[2px] ${
                  step.done ? 'bg-[#10B981]' : 'bg-slate-200'
                }`}
              />
            )}

            {/* Node Icon */}
            <div
              className={`relative z-10 w-8 h-8 rounded-full flex items-center justify-center shrink-0 border transition-colors ${
                step.done
                  ? 'bg-[#10B981] border-[#10B981] text-white'
                  : step.active
                    ? 'bg-[#3B82F6]/10 border-[#3B82F6] text-[#1D4ED8]'
                    : 'bg-slate-50 border-slate-200 text-slate-400'
              }`}
            >
              <Icon className="w-4 h-4" />
            </div>

            {/* Step Content */}
            <div className="flex-1 min-w-0 pb-1">
              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                <p
                  className={`text-sm font-semibold ${
                    step.done || step.active ? 'text-[#1B3B5C]' : 'text-slate-500'
                  }`}
                >
                  Чекор {step.index}: {step.title}
                </p>
                <span
                  className={`text-[11px] font-semibold whitespace-nowrap ${
                    step.done
                      ? 'text-[#047857]'
                      : step.active
                        ? 'text-[#1D4ED8]'
                        : 'text-slate-400'
                  }`}
                >
                  {step.badge}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                {step.subtitle}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
