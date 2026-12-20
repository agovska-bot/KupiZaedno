import React from 'react';
import {
  Building2,
  Home,
  LayoutGrid,
  LogOut,
  ShieldCheck,
  ShoppingBag,
  User,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { TabId } from '../types';

interface LayoutProps {
  children: React.ReactNode;
}

const NAV_ITEMS: { id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'dashboard', label: 'Почетна', icon: Home },
  { id: 'catalog', label: 'Каталог', icon: LayoutGrid },
  { id: 'orders', label: 'Мои нарачки', icon: ShoppingBag },
  { id: 'profile', label: 'Профил', icon: User },
];

export function Layout({ children }: LayoutProps) {
  const {
    state,
    currentUser,
    setActiveTab,
    setRoleMode,
    logout,
    cartCount,
    getUserOrders,
  } = useStore();

  const isAdmin = state.roleMode === 'admin';
  const pendingOrdersCount = currentUser
    ? getUserOrders(currentUser.id).filter((o) => o.status === 'awaiting_payment').length
    : 0;
  const orderBadgeCount = state.cart.length + pendingOrdersCount;

  const pageTitles: Record<TabId, string> = {
    dashboard: 'Почетна',
    catalog: 'Каталог на здружени лотови',
    orders: 'Мои нарачки и уплата',
    profile: 'Деловен профил',
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 lg:left-0 bg-white border-r border-slate-200 z-30">
        <div className="px-6 py-5 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#1B3B5C] text-white flex items-center justify-center font-bold text-sm shrink-0">
              КЗ
            </div>
            <span className="text-lg font-bold tracking-tight text-[#1B3B5C] whitespace-nowrap">
              Купи Заедно
            </span>
          </div>
        </div>

        {/* Role Switcher inside Sidebar */}
        <div className="px-4 pt-5 pb-3">
          <p className="text-xs font-medium text-slate-500 px-2 mb-2">Режим на приказ</p>
          <div className="flex flex-col gap-1 bg-slate-100 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setRoleMode('buyer')}
              className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
                !isAdmin
                  ? 'bg-white text-[#1B3B5C] shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Building2 className="w-4 h-4 shrink-0" />
              <span className="truncate">Купувач (Мал бизнис)</span>
            </button>
            <button
              type="button"
              onClick={() => setRoleMode('admin')}
              className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
                isAdmin
                  ? 'bg-[#1B3B5C] text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span className="truncate">Админ на платформата</span>
            </button>
          </div>
        </div>

        {/* Primary Navigation */}
        <nav className="flex-1 px-4 py-3 space-y-1" aria-label="Главна навигација">
          {!isAdmin ? (
            NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = state.activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap min-h-[44px] ${
                    active
                      ? 'bg-[#1B3B5C] text-white'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="w-[18px] h-[18px] shrink-0" />
                    <span>{item.label}</span>
                  </span>
                  {item.id === 'orders' && orderBadgeCount > 0 && (
                    <span
                      className={`text-xs font-mono font-semibold px-2 py-0.5 rounded-md tabular-nums ${
                        active
                          ? 'bg-[#E86A4A] text-white'
                          : 'bg-orange-100 text-[#C84E2F]'
                      }`}
                    >
                      {orderBadgeCount}
                    </span>
                  )}
                </button>
              );
            })
          ) : (
            <div className="px-2 py-2">
              <div className="text-xs font-medium text-slate-500 mb-2">Админ секции</div>
              <div className="space-y-1 text-sm">
                <a
                  href="#admin-kpis"
                  className="block px-3 py-2 rounded-lg font-medium text-[#1B3B5C] bg-slate-100"
                >
                  Преглед на платформата
                </a>
                <a
                  href="#admin-settlements"
                  className="block px-3 py-2 rounded-lg font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                >
                  Плаќање и рути
                </a>
                <a
                  href="#admin-table"
                  className="block px-3 py-2 rounded-lg font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                >
                  Збирни нарачки
                </a>
                <a
                  href="#admin-breakdown"
                  className="block px-3 py-2 rounded-lg font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                >
                  Распределба на цена
                </a>
              </div>
            </div>
          )}
        </nav>

        {/* Bottom User Card */}
        {currentUser && (
          <div className="p-4 border-t border-slate-100">
            <div className="flex items-center gap-3 px-2 py-1.5 mb-2">
              <div className="w-9 h-9 rounded-full bg-[#1B3B5C]/10 text-[#1B3B5C] font-bold text-xs flex items-center justify-center shrink-0">
                {currentUser.businessName.slice(0, 2).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-slate-900 truncate">
                  {currentUser.businessName}
                </p>
                <p className="text-xs text-slate-500 truncate">
                  {currentUser.municipality}, {currentUser.city}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={logout}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:text-[#C84E2F] hover:bg-orange-50 transition-colors min-h-[40px]"
            >
              <LogOut className="w-4 h-4" />
              <span>Одјава</span>
            </button>
          </div>
        )}
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col lg:pl-64 min-h-screen">
        {/* Top Header */}
        <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-slate-200 h-14 lg:h-16 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="lg:hidden w-8 h-8 rounded-lg bg-[#1B3B5C] text-white flex items-center justify-center font-bold text-xs shrink-0">
              КЗ
            </div>
            <div className="min-w-0">
              <h1 className="text-base lg:text-lg font-bold text-[#1B3B5C] truncate whitespace-nowrap">
                {isAdmin ? 'Админ конзола · Купи Заедно' : pageTitles[state.activeTab]}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Compact Mobile/Tablet Role Toggle */}
            <button
              type="button"
              onClick={() => setRoleMode(isAdmin ? 'buyer' : 'admin')}
              className={`lg:hidden px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 min-h-[36px] ${
                isAdmin
                  ? 'bg-[#1B3B5C] text-white'
                  : 'bg-slate-100 text-[#1B3B5C] hover:bg-slate-200'
              }`}
            >
              {isAdmin ? 'Купувач' : 'Админ'}
            </button>

            {/* Desktop Cycle Indicator (clean unboxed text) */}
            <span className="hidden md:inline text-xs font-medium text-slate-500 whitespace-nowrap">
              {state.cycleLabel}
            </span>

            {/* Single Primary Header Action when Buyer has items in cart */}
            {!isAdmin && cartCount > 0 && (
              <button
                type="button"
                onClick={() => setActiveTab('orders')}
                className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#E86A4A] hover:bg-[#D45839] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 min-h-[36px]"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                <span className="tabular-nums">Кошничка ({state.cart.length})</span>
              </button>
            )}
          </div>
        </header>

        {/* Scrollable Content */}
        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-12">
          {children}
        </main>
      </div>

      {/* Mobile Persistent Bottom Navigation Bar */}
      <nav
        aria-label="Мобилна навигација"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200 h-16 pb-safe"
      >
        <div className="grid grid-cols-4 h-full">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = !isAdmin && state.activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (isAdmin) setRoleMode('buyer');
                  setActiveTab(item.id);
                }}
                className={`relative flex flex-col items-center justify-center gap-1 min-h-[44px] transition-colors ${
                  active ? 'text-[#1B3B5C]' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <div className="relative">
                  <Icon className="w-[21px] h-[21px]" />
                  {item.id === 'orders' && orderBadgeCount > 0 && (
                    <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-[#E86A4A] text-white text-[10px] font-mono font-bold flex items-center justify-center tabular-nums">
                      {orderBadgeCount}
                    </span>
                  )}
                </div>
                <span className={`text-[11px] leading-none whitespace-nowrap ${active ? 'font-bold' : 'font-medium'}`}>
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
