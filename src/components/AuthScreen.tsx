import React, { useState } from 'react';
import {
  ArrowRight,
  Building2,
  Check,
  Coffee,
  Croissant,
  Sandwich,
  ShieldCheck,
  TrendingDown,
  Truck,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  BUSINESS_TYPES,
  DEMO_USERS,
  HERO_IMAGE,
  MONTHLY_PREFERENCES,
  SKOPJE_MUNICIPALITIES,
} from '../data/seed';
import { BusinessType, MonthlyPreference, SkopjeMunicipality } from '../types';
import { ProductImage } from './ProductImage';

export function AuthScreen() {
  const { demoLogin, login, register } = useStore();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [error, setError] = useState('');

  // Login form state
  const [loginEmail, setLoginEmail] = useState('kafule.a@demo.mk');
  const [loginPassword, setLoginPassword] = useState('demo');

  // Register form state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [businessType, setBusinessType] = useState<BusinessType>('Кафуле');
  const [city, setCity] = useState('Скопје');
  const [municipality, setMunicipality] = useState<SkopjeMunicipality>('Центар');
  const [address, setAddress] = useState('');
  const [edb, setEdb] = useState('');
  const [contactName, setContactName] = useState('');
  const [phone, setPhone] = useState('');
  const [preferences, setPreferences] = useState<MonthlyPreference[]>([
    'Тоалетна хартија',
    'Хартиени чаши',
  ]);

  const togglePreference = (pref: MonthlyPreference) => {
    setPreferences((prev) =>
      prev.includes(pref) ? prev.filter((p) => p !== pref) : [...prev, pref]
    );
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const result = login(loginEmail, loginPassword);
    if (!result.ok && result.error) setError(result.error);
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const result = register({
      email,
      password,
      businessName,
      businessType,
      city,
      municipality,
      address,
      edb,
      contactName,
      phone,
      preferences,
    });
    if (!result.ok && result.error) setError(result.error);
  };

  const demoIcons: Record<string, React.ReactNode> = {
    'user-cafe-a': <Coffee className="w-5 h-5 text-[#1B3B5C]" />,
    'user-bakery-b': <Croissant className="w-5 h-5 text-[#E86A4A]" />,
    'user-sandwich-c': <Sandwich className="w-5 h-5 text-[#3B82F6]" />,
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col lg:flex-row">
      {/* Left Brand / Editorial Panel (Desktop) */}
      <div className="relative lg:w-[48%] xl:w-[50%] bg-[#1B3B5C] text-white flex flex-col justify-between overflow-hidden">
        <div className="absolute inset-0">
          <ProductImage
            src={HERO_IMAGE}
            alt="Модерно кафуле и пекара во Скопје"
            className="w-full h-full object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1B3B5C] via-[#1B3B5C]/80 to-[#1B3B5C]/65" />
        </div>

        <div className="relative z-10 p-6 sm:p-10 lg:p-12">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white text-[#1B3B5C] flex items-center justify-center font-bold text-lg shadow-sm">
              КЗ
            </div>
            <span className="text-xl font-bold tracking-tight whitespace-nowrap">
              Купи Заедно
            </span>
          </div>

          <div className="mt-10 lg:mt-16 max-w-lg">
            <p className="text-xs font-medium text-white/75 tracking-wide mb-3">
              B2B збирна набавка · Северна Македонија
            </p>
            <h1 className="text-3xl sm:text-4xl lg:text-[2.65rem] font-bold leading-[1.15] tracking-tight text-balance">
              Заедничка моќ за пониски набавни цени.
            </h1>
            <p className="mt-4 text-base text-white/80 leading-relaxed max-w-md">
              Малите локали ги обединуваат месечните потреби за хигиена и амбалажа во еден
              здружен лот, со целосно транспарентна цена и наменска сметка.
            </p>
          </div>
        </div>

        <div className="relative z-10 p-6 sm:p-10 lg:p-12 pt-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-white/15 pt-6">
            <div>
              <div className="flex items-center gap-2 text-white font-semibold text-sm">
                <TrendingDown className="w-4 h-4 text-[#10B981]" />
                <span>До -30% пониски цени</span>
              </div>
              <p className="text-xs text-white/70 mt-1">
                Количински рабати резервирани за големи купувачи.
              </p>
            </div>
            <div>
              <div className="flex items-center gap-2 text-white font-semibold text-sm">
                <ShieldCheck className="w-4 h-4 text-[#3B82F6]" />
                <span>Наменска сметка</span>
              </div>
              <p className="text-xs text-white/70 mt-1">
                Јасна пред-фактура и авансно плаќање со целосен увид.
              </p>
            </div>
            <div>
              <div className="flex items-center gap-2 text-white font-semibold text-sm">
                <Truck className="w-4 h-4 text-[#E86A4A]" />
                <span>Испорака по рута</span>
              </div>
              <p className="text-xs text-white/70 mt-1">
                Една оптимизирана достава низ Скопје до вашиот локал.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Right Auth & Demo Login Panel */}
      <div className="flex-1 flex flex-col justify-center px-5 py-8 sm:px-10 lg:px-14 xl:px-20">
        <div className="w-full max-w-lg mx-auto">
          {/* Quick 1-Click Demo Login */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold text-[#1B3B5C]">
                Брза демо најава со еден клик
              </h2>
              <span className="text-xs text-slate-500">Тековен циклус · 1–15</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {DEMO_USERS.map((demo) => (
                <button
                  key={demo.id}
                  type="button"
                  onClick={() => demoLogin(demo.id)}
                  className="group flex sm:flex-col items-center sm:items-start gap-3 sm:gap-2 p-3.5 bg-white rounded-xl border border-slate-200 hover:border-[#3B82F6] hover:bg-blue-50/30 transition-all text-left min-h-[48px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
                >
                  <div className="w-9 h-9 rounded-lg bg-slate-100 group-hover:bg-white flex items-center justify-center shrink-0 transition-colors">
                    {demoIcons[demo.id] ?? <Building2 className="w-5 h-5 text-[#1B3B5C]" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-semibold text-slate-900 truncate">
                      {demo.businessName}
                    </div>
                    <div className="text-xs text-slate-500 truncate">
                      {demo.municipality}, {demo.city}
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#3B82F6] sm:hidden shrink-0" />
                </button>
              ))}
            </div>
          </div>

          {/* Auth Card */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-7 shadow-sm shadow-slate-900/[0.03]">
            {/* Mode Switch */}
            <div className="flex p-1 bg-slate-100 rounded-xl mb-6" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'login'}
                onClick={() => {
                  setMode('login');
                  setError('');
                }}
                className={`flex-1 py-2.5 text-sm font-semibold rounded-lg transition-all whitespace-nowrap ${
                  mode === 'login'
                    ? 'bg-white text-[#1B3B5C] shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Најава
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'register'}
                onClick={() => {
                  setMode('register');
                  setError('');
                }}
                className={`flex-1 py-2.5 text-sm font-semibold rounded-lg transition-all whitespace-nowrap ${
                  mode === 'register'
                    ? 'bg-white text-[#1B3B5C] shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Регистрација на бизнис
              </button>
            </div>

            {error && (
              <div className="mb-4 px-3.5 py-2.5 rounded-xl bg-orange-50 border border-[#E86A4A]/30 text-sm text-[#B8462A]">
                {error}
              </div>
            )}

            {mode === 'login' ? (
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Е-пошта
                  </label>
                  <input
                    type="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="primer@biznis.mk"
                    className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:border-[#3B82F6] focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/20 text-sm transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Лозинка
                  </label>
                  <input
                    type="password"
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Внесете лозинка"
                    className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:border-[#3B82F6] focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/20 text-sm transition-colors"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full h-11 mt-2 bg-[#1B3B5C] hover:bg-[#142D47] text-white font-semibold text-sm rounded-xl flex items-center justify-center gap-2 transition-colors"
                >
                  <span>Најави се на платформата</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <p className="text-xs text-slate-500 text-center pt-1">
                  Демо лозинка за постоечките профили е <span className="font-mono font-medium text-slate-700">demo</span>
                </p>
              </form>
            ) : (
              <form onSubmit={handleRegisterSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Име на локал / компанија *
                    </label>
                    <input
                      type="text"
                      required
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      placeholder="пр. Бистро Мост"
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
                      {BUSINESS_TYPES.map((type) => (
                        <option key={type} value={type}>
                          {type}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Е-пошта *
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="info@biznis.mk"
                      className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:border-[#3B82F6] focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/20 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Лозинка *
                    </label>
                    <input
                      type="password"
                      required
                      minLength={4}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Мин. 4 карактери"
                      className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:border-[#3B82F6] focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/20 text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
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
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Адреса за испорака
                    </label>
                    <input
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Ул. и број"
                      className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:border-[#3B82F6] focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/20 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      ЕДБ / Даночен број (опционално)
                    </label>
                    <input
                      type="text"
                      value={edb}
                      onChange={(e) => setEdb(e.target.value)}
                      placeholder="40300..."
                      className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:border-[#3B82F6] focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/20 text-sm font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Лице за контакт
                    </label>
                    <input
                      type="text"
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      placeholder="Име и презиме"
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
                      placeholder="070 000 000"
                      className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:border-[#3B82F6] focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/20 text-sm font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-2">
                    Месечни преференции за набавка
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {MONTHLY_PREFERENCES.map((pref) => {
                      const active = preferences.includes(pref);
                      return (
                        <button
                          key={pref}
                          type="button"
                          onClick={() => togglePreference(pref)}
                          className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium border transition-colors text-left ${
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
                          <span className="truncate">{pref}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full h-11 mt-2 bg-[#E86A4A] hover:bg-[#D45839] text-white font-semibold text-sm rounded-xl flex items-center justify-center gap-2 transition-colors"
                >
                  <span>Креирај бизнис профил</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
