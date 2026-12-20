import React, { useEffect, useState } from 'react';
import {
  Building2,
  Check,
  LogOut,
  RotateCcw,
  Save,
  ShieldCheck,
  TrendingDown,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  BUSINESS_TYPES,
  MONTHLY_PREFERENCES,
  SKOPJE_MUNICIPALITIES,
} from '../data/seed';
import { BusinessType, MonthlyPreference, SkopjeMunicipality } from '../types';
import { formatInt, formatMkdSmart } from '../utils/format';

export function ProfileView() {
  const {
    state,
    currentUser,
    updateProfile,
    setRoleMode,
    getUserOrders,
    logout,
    resetDemoData,
  } = useStore();

  const [businessName, setBusinessName] = useState(currentUser?.businessName ?? '');
  const [businessType, setBusinessType] = useState<BusinessType>(
    currentUser?.businessType ?? 'Кафуле'
  );
  const [city, setCity] = useState(currentUser?.city ?? 'Скопје');
  const [municipality, setMunicipality] = useState<SkopjeMunicipality>(
    currentUser?.municipality ?? 'Центар'
  );
  const [address, setAddress] = useState(currentUser?.address ?? '');
  const [edb, setEdb] = useState(currentUser?.edb ?? '');
  const [contactName, setContactName] = useState(currentUser?.contactName ?? '');
  const [phone, setPhone] = useState(currentUser?.phone ?? '');
  const [preferences, setPreferences] = useState<MonthlyPreference[]>(
    currentUser?.preferences ?? []
  );

  useEffect(() => {
    if (!currentUser) return;
    setBusinessName(currentUser.businessName);
    setBusinessType(currentUser.businessType);
    setCity(currentUser.city);
    setMunicipality(currentUser.municipality);
    setAddress(currentUser.address);
    setEdb(currentUser.edb ?? '');
    setContactName(currentUser.contactName);
    setPhone(currentUser.phone);
    setPreferences(currentUser.preferences);
  }, [currentUser]);

  if (!currentUser) return null;

  const myOrders = getUserOrders(currentUser.id);
  const totalSavings = myOrders.reduce((acc, o) => acc + o.totalSavings, 0);
  const totalSpent = myOrders.reduce((acc, o) => acc + o.totalBuyerAmount, 0);
  const totalUnits = myOrders.reduce((acc, o) => acc + o.quantity, 0);
  const savingsPct =
    totalSpent + totalSavings > 0
      ? Math.round((totalSavings / (totalSpent + totalSavings)) * 100)
      : 0;
  const pendingCount = myOrders.filter((o) => o.status === 'awaiting_payment').length;
  const currentCycleStatus =
    myOrders.length === 0
      ? 'Нема активни нарачки'
      : pendingCount > 0
        ? `${pendingCount} нарачка чека уплата`
        : myOrders.every((o) => o.status === 'delivered')
          ? 'Испорачано'
          : 'Уплатено / Активно';

  const togglePreference = (pref: MonthlyPreference) => {
    setPreferences((prev) =>
      prev.includes(pref) ? prev.filter((p) => p !== pref) : [...prev, pref]
    );
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      businessName: businessName.trim() || currentUser.businessName,
      businessType,
      city: city.trim() || 'Скопје',
      municipality,
      address: address.trim(),
      edb: edb.trim(),
      contactName: contactName.trim(),
      phone: phone.trim(),
      preferences,
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <p className="text-xs font-medium text-slate-500">
          {currentUser.email} · {state.cycleLabel}
        </p>
        <h2 className="text-2xl font-bold text-[#1B3B5C] mt-0.5">
          Профил на бизнис и заштеди
        </h2>
      </div>

      {/* Savings Summary Card */}
      <section className="rounded-2xl bg-[#1B3B5C] text-white p-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-white/75">
              <TrendingDown className="w-4 h-4 text-[#10B981]" />
              <span>Мои заштеди досега</span>
            </div>
            <div className="mt-2 text-2xl sm:text-3xl font-bold font-mono tabular-nums">
              {formatMkdSmart(totalSavings)}
            </div>
            <p className="text-xs text-[#10B981] font-semibold mt-1 tabular-nums">
              {savingsPct > 0 ? `-${savingsPct}% помалку од малопродажба` : 'Приклучете се кон лот'}
            </p>
          </div>

          <div className="sm:border-l sm:border-white/15 sm:pl-6">
            <div className="text-xs font-medium text-white/75">
              Вкупно нарачани парчиња
            </div>
            <div className="mt-2 text-2xl sm:text-3xl font-bold font-mono tabular-nums">
              {formatInt(totalUnits)}
            </div>
            <p className="text-xs text-white/70 mt-1 tabular-nums">
              Низ {myOrders.length} поднесени нарачки
            </p>
          </div>

          <div className="sm:border-l sm:border-white/15 sm:pl-6">
            <div className="text-xs font-medium text-white/75">
              Статус во тековен циклус
            </div>
            <div className="mt-2 text-lg sm:text-xl font-bold leading-snug">
              {currentCycleStatus}
            </div>
            <p className="text-xs text-white/70 mt-1">
              {currentUser.municipality}, {currentUser.city}
            </p>
          </div>
        </div>
      </section>

      {/* Role Switcher Card */}
      <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-[#1B3B5C]">
              Префрлање на улога (Демо приказ)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Погледнете го целиот екосистем од перспектива на мал бизнис или администратор на Купи Заедно.
            </p>
          </div>
          <div className="flex p-1 bg-slate-100 rounded-xl shrink-0">
            <button
              type="button"
              onClick={() => setRoleMode('buyer')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                state.roleMode === 'buyer'
                  ? 'bg-white text-[#1B3B5C] shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Building2 className="w-4 h-4" />
              <span>Купувач (Мал бизнис)</span>
            </button>
            <button
              type="button"
              onClick={() => setRoleMode('admin')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                state.roleMode === 'admin'
                  ? 'bg-[#1B3B5C] text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Админ на платформата</span>
            </button>
          </div>
        </div>
      </section>

      {/* Editable Business Profile Form */}
      <form
        onSubmit={handleSave}
        className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-5"
      >
        <div>
          <h3 className="text-lg font-bold text-[#1B3B5C]">
            Податоци за деловниот субјект
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Овие податоци автоматски се прикажуваат на секоја пред-фактура и рута за испорака.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Име на локал / компанија
            </label>
            <input
              type="text"
              required
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:border-[#3B82F6] focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/20 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Тип на бизнис
            </label>
            <select
              value={businessType}
              onChange={(e) => setBusinessType(e.target.value as BusinessType)}
              className="w-full h-11 px-3 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:border-[#3B82F6] focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/20 text-sm"
            >
              {BUSINESS_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Град
            </label>
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:border-[#3B82F6] focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/20 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Општина
            </label>
            <select
              value={municipality}
              onChange={(e) => setMunicipality(e.target.value as SkopjeMunicipality)}
              className="w-full h-11 px-3 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:border-[#3B82F6] focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/20 text-sm"
            >
              {SKOPJE_MUNICIPALITIES.map((mun) => (
                <option key={mun} value={mun}>
                  {mun}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Адреса за испорака
            </label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:border-[#3B82F6] focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/20 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              ЕДБ / Даночен број
            </label>
            <input
              type="text"
              value={edb}
              onChange={(e) => setEdb(e.target.value)}
              placeholder="Опционално демо поле"
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:border-[#3B82F6] focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/20 text-sm font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Лице за контакт
            </label>
            <input
              type="text"
              value={contactName}
              onChange={(e) => setContactName(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:border-[#3B82F6] focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/20 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Телефон
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:border-[#3B82F6] focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/20 text-sm font-mono"
            />
          </div>
        </div>

        {/* Monthly Preferences */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-2">
            Месечни преференции за набавка
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {MONTHLY_PREFERENCES.map((pref) => {
              const active = preferences.includes(pref);
              return (
                <button
                  key={pref}
                  type="button"
                  onClick={() => togglePreference(pref)}
                  className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold border transition-colors text-left min-h-[44px] ${
                    active
                      ? 'border-[#3B82F6] bg-blue-50/70 text-[#1B3B5C]'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <span
                    className={`w-4 h-4 rounded flex items-center justify-center shrink-0 border ${
                      active
                        ? 'bg-[#3B82F6] border-[#3B82F6] text-white'
                        : 'border-slate-300 bg-white'
                    }`}
                  >
                    {active && <Check className="w-3 h-3" />}
                  </span>
                  <span>{pref}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
          <button
            type="submit"
            className="h-11 px-6 rounded-xl bg-[#1B3B5C] hover:bg-[#142D47] text-white text-sm font-semibold flex items-center gap-2 transition-colors"
          >
            <Save className="w-4 h-4" />
            <span>Зачувај промени</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={resetDemoData}
              className="h-11 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Ресетирај демо</span>
            </button>
            <button
              type="button"
              onClick={logout}
              className="h-11 px-4 rounded-xl border border-orange-200 bg-orange-50 hover:bg-orange-100 text-[#C84E2F] text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Одјава</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
