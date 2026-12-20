import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  AppState,
  CartItem,
  Lot,
  PooledOrder,
  RoleMode,
  TabId,
  ToastMessage,
  UserProfile,
} from '../types';
import { LOTS, createInitialSeedState } from '../data/seed';

const STORAGE_KEY = 'kupi_zaedno_state_v1';

interface RegisterPayload {
  email: string;
  password: string;
  businessName: string;
  businessType: UserProfile['businessType'];
  city: string;
  municipality: UserProfile['municipality'];
  address: string;
  edb?: string;
  contactName: string;
  phone: string;
  preferences: UserProfile['preferences'];
}

interface StoreContextValue {
  state: AppState;
  lots: Lot[];
  currentUser: UserProfile | null;
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
  showToast: (text: string, tone?: ToastMessage['tone']) => void;
  setActiveTab: (tab: TabId) => void;
  setRoleMode: (mode: RoleMode) => void;
  demoLogin: (userId: string) => void;
  login: (email: string, password: string) => { ok: boolean; error?: string };
  register: (payload: RegisterPayload) => { ok: boolean; error?: string };
  logout: () => void;
  updateProfile: (patch: Partial<Omit<UserProfile, 'id' | 'createdAt'>>) => void;
  addToCart: (lotId: string, variantId: string, quantity: number) => void;
  updateCartQty: (cartItemId: string, quantity: number) => void;
  removeFromCart: (cartItemId: string) => void;
  clearCart: () => void;
  checkoutCart: () => PooledOrder[];
  payOrder: (orderId: string) => void;
  payAllPendingForCurrentUser: () => void;
  closeLotAndPaySupplier: (lotId: string) => void;
  advanceLotRoute: (lotId: string, nextStage: 'in_delivery' | 'delivered') => void;
  updateLotRouteName: (lotId: string, routeName: string) => void;
  resetDemoData: () => void;
  getLotById: (lotId: string) => Lot | undefined;
  getLotTotalQty: (lotId: string) => number;
  getUserOrders: (userId: string) => PooledOrder[];
  cartCount: number;
  cartTotalAmount: number;
  cartTotalSavings: number;
}

const StoreContext = createContext<StoreContextValue | null>(null);

function loadState(): AppState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialSeedState();
    const parsed = JSON.parse(raw) as AppState;
    if (!parsed || !Array.isArray(parsed.users) || !Array.isArray(parsed.orders)) {
      return createInitialSeedState();
    }
    return parsed;
  } catch {
    return createInitialSeedState();
  }
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(() => loadState());
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in restricted environments
    }
  }, [state]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((text: string, tone: ToastMessage['tone'] = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-2), { id, text, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const currentUser = useMemo(() => {
    if (!state.currentUserId) return null;
    return state.users.find((u) => u.id === state.currentUserId) ?? null;
  }, [state.currentUserId, state.users]);

  const getLotById = useCallback((lotId: string) => LOTS.find((l) => l.id === lotId), []);

  const getLotTotalQty = useCallback(
    (lotId: string) => {
      const ordersSum = state.orders
        .filter((o) => o.lotId === lotId)
        .reduce((acc, o) => acc + o.quantity, 0);
      return ordersSum;
    },
    [state.orders]
  );

  const getUserOrders = useCallback(
    (userId: string) =>
      state.orders
        .filter((o) => o.userId === userId)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [state.orders]
  );

  const setActiveTab = useCallback((tab: TabId) => {
    setState((prev) => ({ ...prev, activeTab: tab }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const setRoleMode = useCallback(
    (mode: RoleMode) => {
      setState((prev) => ({
        ...prev,
        roleMode: mode,
        activeTab: mode === 'buyer' ? prev.activeTab : prev.activeTab,
      }));
      showToast(
        mode === 'admin'
          ? 'Префрлено во режим: Админ на платформата (Купи Заедно).'
          : 'Префрлено во режим: Купувач (Мал бизнис).',
        'info'
      );
    },
    [showToast]
  );

  const demoLogin = useCallback(
    (userId: string) => {
      const found = state.users.find((u) => u.id === userId);
      if (!found) return;
      setState((prev) => ({
        ...prev,
        currentUserId: userId,
        roleMode: 'buyer',
        activeTab: 'dashboard',
        cart: [],
      }));
      showToast(`Добредојдовте, ${found.businessName}!`);
    },
    [state.users, showToast]
  );

  const login = useCallback(
    (email: string, password: string) => {
      const normalized = email.trim().toLowerCase();
      const found = state.users.find(
        (u) => u.email.toLowerCase() === normalized && u.password === password
      );
      if (!found) {
        return { ok: false, error: 'Невалидна е-пошта или лозинка. Обидете се со демо најава.' };
      }
      setState((prev) => ({
        ...prev,
        currentUserId: found.id,
        roleMode: 'buyer',
        activeTab: 'dashboard',
        cart: [],
      }));
      showToast(`Успешна најава како ${found.businessName}!`);
      return { ok: true };
    },
    [state.users, showToast]
  );

  const register = useCallback(
    (payload: RegisterPayload) => {
      const normalized = payload.email.trim().toLowerCase();
      if (!normalized || !payload.password || !payload.businessName.trim()) {
        return { ok: false, error: 'Ве молиме пополнете ги задолжителните полиња.' };
      }
      if (state.users.some((u) => u.email.toLowerCase() === normalized)) {
        return { ok: false, error: 'Веќе постои профил со оваа е-пошта.' };
      }
      const newUser: UserProfile = {
        id: `user-${Date.now()}`,
        email: normalized,
        password: payload.password,
        businessName: payload.businessName.trim(),
        businessType: payload.businessType,
        city: payload.city || 'Скопје',
        municipality: payload.municipality,
        address: payload.address.trim() || 'Центар, Скопје',
        edb: payload.edb?.trim(),
        contactName: payload.contactName.trim() || 'Контакт лице',
        phone: payload.phone.trim() || '070 000 000',
        preferences: payload.preferences,
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        users: [...prev.users, newUser],
        currentUserId: newUser.id,
        roleMode: 'buyer',
        activeTab: 'dashboard',
        cart: [],
      }));
      showToast(`Профилот за ${newUser.businessName} е успешно креиран!`);
      return { ok: true };
    },
    [state.users, showToast]
  );

  const logout = useCallback(() => {
    setState((prev) => ({
      ...prev,
      currentUserId: null,
      roleMode: 'buyer',
      cart: [],
    }));
    showToast('Успешно се одјавивте.', 'info');
  }, [showToast]);

  const updateProfile = useCallback(
    (patch: Partial<Omit<UserProfile, 'id' | 'createdAt'>>) => {
      setState((prev) => {
        if (!prev.currentUserId) return prev;
        const users = prev.users.map((u) =>
          u.id === prev.currentUserId ? { ...u, ...patch } : u
        );
        const updatedBusiness = patch.businessName;
        const orders = updatedBusiness
          ? prev.orders.map((o) =>
              o.userId === prev.currentUserId
                ? {
                    ...o,
                    businessName: updatedBusiness,
                    municipality: patch.municipality ?? o.municipality,
                    address: patch.address ?? o.address,
                  }
                : o
            )
          : prev.orders;
        return { ...prev, users, orders };
      });
      showToast('Деловниот профил е зачуван.');
    },
    [showToast]
  );

  const addToCart = useCallback(
    (lotId: string, variantId: string, quantity: number) => {
      const lot = LOTS.find((l) => l.id === lotId);
      if (!lot || quantity <= 0) return;
      const safeQty = Math.max(lot.minQty, Math.round(quantity));

      setState((prev) => {
        const existingIndex = prev.cart.findIndex(
          (item) => item.lotId === lotId && item.variantId === variantId
        );
        const nextCart = [...prev.cart];
        if (existingIndex >= 0) {
          nextCart[existingIndex] = {
            ...nextCart[existingIndex],
            quantity: nextCart[existingIndex].quantity + safeQty,
          };
        } else {
          const item: CartItem = {
            id: `${lotId}-${variantId}-${Date.now()}`,
            lotId,
            variantId,
            quantity: safeQty,
          };
          nextCart.push(item);
        }
        return { ...prev, cart: nextCart };
      });
      showToast('Успешно додадено во збирната нарачка!');
    },
    [showToast]
  );

  const updateCartQty = useCallback((cartItemId: string, quantity: number) => {
    setState((prev) => {
      if (quantity <= 0) {
        return { ...prev, cart: prev.cart.filter((i) => i.id !== cartItemId) };
      }
      return {
        ...prev,
        cart: prev.cart.map((i) =>
          i.id === cartItemId ? { ...i, quantity: Math.round(quantity) } : i
        ),
      };
    });
  }, []);

  const removeFromCart = useCallback(
    (cartItemId: string) => {
      setState((prev) => ({
        ...prev,
        cart: prev.cart.filter((i) => i.id !== cartItemId),
      }));
      showToast('Ставката е отстранета од кошничката.', 'info');
    },
    [showToast]
  );

  const clearCart = useCallback(() => {
    setState((prev) => ({ ...prev, cart: [] }));
  }, []);

  const checkoutCart = useCallback((): PooledOrder[] => {
    if (!currentUser || state.cart.length === 0) return [];
    const now = new Date().toISOString();
    const created: PooledOrder[] = [];
    let seq = state.orderSequence;

    for (const item of state.cart) {
      const lot = LOTS.find((l) => l.id === item.lotId);
      if (!lot) continue;
      const variant = lot.variants.find((v) => v.id === item.variantId) ?? lot.variants[0];
      const settlement = state.settlements[lot.id];
      const order: PooledOrder = {
        id: `KZ-2026-${seq++}`,
        userId: currentUser.id,
        businessName: currentUser.businessName,
        municipality: currentUser.municipality,
        address: currentUser.address,
        lotId: lot.id,
        variantId: variant.id,
        variantName: variant.name,
        quantity: item.quantity,
        regularPriceAtOrder: lot.regularPrice,
        supplierPriceAtOrder: lot.supplierPrice,
        platformMarginAtOrder: lot.platformMargin,
        buyerPriceAtOrder: lot.buyerPrice,
        totalBuyerAmount: Number((item.quantity * lot.buyerPrice).toFixed(2)),
        totalSupplierAmount: Number((item.quantity * lot.supplierPrice).toFixed(2)),
        totalPlatformMargin: Number((item.quantity * lot.platformMargin).toFixed(2)),
        totalSavings: Number((item.quantity * (lot.regularPrice - lot.buyerPrice)).toFixed(2)),
        status: 'awaiting_payment',
        createdAt: now,
        routeName: settlement?.routeName ?? 'Рута Скопје — Центар / Карпош / Аеродром',
      };
      created.push(order);
    }

    setState((prev) => ({
      ...prev,
      orders: [...created, ...prev.orders],
      cart: [],
      orderSequence: seq,
      activeTab: 'orders',
    }));
    showToast('Нарачката е поднесена! Потврдете ја авансната уплата.');
    return created;
  }, [currentUser, state.cart, state.orderSequence, state.settlements, showToast]);

  const payOrder = useCallback(
    (orderId: string) => {
      const now = new Date().toISOString();
      setState((prev) => ({
        ...prev,
        orders: prev.orders.map((o) =>
          o.id === orderId && o.status === 'awaiting_payment'
            ? { ...o, status: 'paid_escrow', paidAt: now }
            : o
        ),
      }));
      showToast('Уплатата е потврдена на наменската сметка!');
    },
    [showToast]
  );

  const payAllPendingForCurrentUser = useCallback(() => {
    if (!currentUser) return;
    const now = new Date().toISOString();
    let count = 0;
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) => {
        if (o.userId === currentUser.id && o.status === 'awaiting_payment') {
          count += 1;
          return { ...o, status: 'paid_escrow', paidAt: now };
        }
        return o;
      }),
    }));
    if (count > 0) {
      showToast(`Уплатени се ${count} нарачки на наменска сметка!`);
    }
  }, [currentUser, showToast]);

  const closeLotAndPaySupplier = useCallback(
    (lotId: string) => {
      const lot = LOTS.find((l) => l.id === lotId);
      const now = new Date().toISOString();
      setState((prev) => {
        const nextOrders = prev.orders.map((o) => {
          if (o.lotId === lotId && o.status === 'paid_escrow') {
            return { ...o, status: 'supplier_paid' as const, supplierPaidAt: now };
          }
          return o;
        });
        const currentSettlement = prev.settlements[lotId] ?? {
          lotId,
          status: 'collecting' as const,
          routeName: 'Рута Скопје — Центар / Карпош / Аеродром',
        };
        return {
          ...prev,
          orders: nextOrders,
          settlements: {
            ...prev.settlements,
            [lotId]: {
              ...currentSettlement,
              status: 'supplier_paid',
              supplierPaidAt: now,
            },
          },
        };
      });
      showToast(
        lot
          ? `Збирната нарачка за ${lot.shortTitle} е затворена и платена кон добавувачот!`
          : 'Збирната нарачка е префрлена кон добавувачот!'
      );
    },
    [showToast]
  );

  const advanceLotRoute = useCallback(
    (lotId: string, nextStage: 'in_delivery' | 'delivered') => {
      const now = new Date().toISOString();
      setState((prev) => {
        const nextOrders = prev.orders.map((o) => {
          if (o.lotId !== lotId) return o;
          if (nextStage === 'in_delivery' && o.status === 'supplier_paid') {
            return { ...o, status: 'in_delivery' as const, deliveryStartedAt: now };
          }
          if (
            nextStage === 'delivered' &&
            (o.status === 'in_delivery' || o.status === 'supplier_paid')
          ) {
            return {
              ...o,
              status: 'delivered' as const,
              deliveryStartedAt: o.deliveryStartedAt ?? now,
              deliveredAt: now,
            };
          }
          return o;
        });
        const currentSettlement = prev.settlements[lotId] ?? {
          lotId,
          status: 'supplier_paid' as const,
          routeName: 'Рута Скопје — Центар / Карпош / Аеродром',
        };
        return {
          ...prev,
          orders: nextOrders,
          settlements: {
            ...prev.settlements,
            [lotId]: {
              ...currentSettlement,
              status: nextStage,
              deliveryStartedAt:
                nextStage === 'in_delivery' ? now : currentSettlement.deliveryStartedAt ?? now,
              deliveredAt: nextStage === 'delivered' ? now : currentSettlement.deliveredAt,
            },
          },
        };
      });
      showToast(
        nextStage === 'in_delivery'
          ? 'Статусот е ажуриран: Во испорака по рута!'
          : 'Испорачано до сите локали! Маржата е книжена во приходи.'
      );
    },
    [showToast]
  );

  const updateLotRouteName = useCallback((lotId: string, routeName: string) => {
    setState((prev) => {
      const currentSettlement = prev.settlements[lotId] ?? {
        lotId,
        status: 'collecting' as const,
        routeName,
      };
      return {
        ...prev,
        settlements: {
          ...prev.settlements,
          [lotId]: { ...currentSettlement, routeName },
        },
        orders: prev.orders.map((o) => (o.lotId === lotId ? { ...o, routeName } : o)),
      };
    });
  }, []);

  const resetDemoData = useCallback(() => {
    const fresh = createInitialSeedState();
    setState({
      ...fresh,
      currentUserId: state.currentUserId ? 'user-cafe-a' : null,
      roleMode: 'buyer',
      activeTab: 'dashboard',
    });
    showToast('Демо податоците се вратени во почетна состојба.', 'info');
  }, [state.currentUserId, showToast]);

  const cartCount = useMemo(
    () => state.cart.reduce((acc, item) => acc + item.quantity, 0),
    [state.cart]
  );

  const cartTotalAmount = useMemo(
    () =>
      state.cart.reduce((acc, item) => {
        const lot = LOTS.find((l) => l.id === item.lotId);
        return acc + (lot ? item.quantity * lot.buyerPrice : 0);
      }, 0),
    [state.cart]
  );

  const cartTotalSavings = useMemo(
    () =>
      state.cart.reduce((acc, item) => {
        const lot = LOTS.find((l) => l.id === item.lotId);
        return acc + (lot ? item.quantity * (lot.regularPrice - lot.buyerPrice) : 0);
      }, 0),
    [state.cart]
  );

  const value: StoreContextValue = {
    state,
    lots: LOTS,
    currentUser,
    toasts,
    dismissToast,
    showToast,
    setActiveTab,
    setRoleMode,
    demoLogin,
    login,
    register,
    logout,
    updateProfile,
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    checkoutCart,
    payOrder,
    payAllPendingForCurrentUser,
    closeLotAndPaySupplier,
    advanceLotRoute,
    updateLotRouteName,
    resetDemoData,
    getLotById,
    getLotTotalQty,
    getUserOrders,
    cartCount,
    cartTotalAmount,
    cartTotalSavings,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore мора да се користи во рамки на StoreProvider.');
  return ctx;
}
