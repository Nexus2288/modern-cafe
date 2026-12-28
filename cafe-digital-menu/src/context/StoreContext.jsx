import { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import { INITIAL_SEED } from '../data/seedData';
import {
  STORAGE_KEYS,
  getCookie,
  setCookie,
  readStorage,
  writeStorage,
  removeStorage,
  deleteCookie,
} from '../utils/storage';

const StoreContext = createContext(null);

function generateOrderId() {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yy = String(now.getFullYear()).slice(-2);
  const seq = String(Math.floor(Math.random() * 900) + 100);
  return `PB-${dd}${mm}${yy}-0${seq}`;
}

export function StoreProvider({ children }) {
  const [data, setData] = useState(() => {
    const saved = readStorage(STORAGE_KEYS.STATE, null);
    if (!saved || !saved.menu || !saved.brand) return INITIAL_SEED;
    return { ...INITIAL_SEED, ...saved };
  });

  const [cart, setCart] = useState(() => readStorage(STORAGE_KEYS.CART, []));

  const [customerProfile, setCustomerProfile] = useState(() => {
    const fromCookie = getCookie(STORAGE_KEYS.CUSTOMER);
    if (fromCookie && typeof fromCookie === 'object') return fromCookie;
    return {
      name: 'Varaun',
      phone: '8569478569',
      table: '',
      address: '',
    };
  });

  const [appliedCouponCode, setAppliedCouponCode] = useState(
    () => getCookie(STORAGE_KEYS.PROMO) || ''
  );

  const [cookieConsent, setCookieConsent] = useState(() =>
    getCookie(STORAGE_KEYS.COOKIE_CONSENT)
  );

  const [scannedTable, setScannedTable] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    const t = params.get('table');
    if (t) {
      setCookie(STORAGE_KEYS.LAST_TABLE, t, 1);
      return t;
    }
    return getCookie(STORAGE_KEYS.LAST_TABLE) || '';
  });

  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'info') => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  // Persist main store to localStorage (swap with API calls later)
  useEffect(() => {
    writeStorage(STORAGE_KEYS.STATE, data);
  }, [data]);

  // Persist cart
  useEffect(() => {
    writeStorage(STORAGE_KEYS.CART, cart);
  }, [cart]);

  // Persist customer profile in cookie if personalization cookies allowed (or unset default)
  useEffect(() => {
    const allowPersonal = !cookieConsent || cookieConsent.personalization !== false;
    if (allowPersonal) {
      setCookie(STORAGE_KEYS.CUSTOMER, customerProfile, 30);
    }
  }, [customerProfile, cookieConsent]);

  // Sync promo code cookie
  useEffect(() => {
    if (appliedCouponCode) {
      setCookie(STORAGE_KEYS.PROMO, appliedCouponCode, 7);
    } else {
      deleteCookie(STORAGE_KEYS.PROMO);
    }
  }, [appliedCouponCode]);

  // Cross-tab sync when someone opens Customer & Admin in separate tabs
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === STORAGE_KEYS.STATE && e.newValue) {
        try {
          setData(JSON.parse(e.newValue));
        } catch {
          // ignore
        }
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  // Dynamic accent color CSS variable
  useEffect(() => {
    if (data.brand?.accentColor) {
      document.documentElement.style.setProperty('--terracotta', data.brand.accentColor);
    }
  }, [data.brand?.accentColor]);

  // Pre-fill table when scanned via QR
  useEffect(() => {
    if (scannedTable) {
      setCustomerProfile((prev) => ({ ...prev, table: scannedTable }));
    }
  }, [scannedTable]);

  // Cookie consent handlers
  const saveCookieConsent = useCallback(
    (prefs) => {
      const saved = {
        essential: true,
        personalization: Boolean(prefs.personalization),
        analytics: Boolean(prefs.analytics),
        updatedAt: new Date().toISOString(),
      };
      setCookieConsent(saved);
      setCookie(STORAGE_KEYS.COOKIE_CONSENT, saved, 180);
      addToast('Cookie preferences saved', 'success');
    },
    [addToast]
  );

  // Cart helpers
  const addToCart = useCallback(
    (item) => {
      const key = `${item.id}|${item.sizeLabel || ''}|${(item.addons || [])
        .map((a) => a.id)
        .sort()
        .join(',')}|${item.notes || ''}`;
      setCart((prev) => {
        const idx = prev.findIndex((c) => c.key === key);
        if (idx >= 0) {
          const updated = [...prev];
          updated[idx] = {
            ...updated[idx],
            qty: updated[idx].qty + (item.qty || 1),
          };
          return updated;
        }
        return [
          ...prev,
          {
            key,
            id: item.id,
            name: item.name,
            image: item.image,
            sizeLabel: item.sizeLabel || '',
            addons: item.addons || [],
            notes: item.notes || '',
            unitPrice: item.unitPrice,
            qty: item.qty || 1,
          },
        ];
      });
      addToast(`${item.name} added to bag`, 'success');
    },
    [addToast]
  );

  const updateCartQty = useCallback((key, delta) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, qty: item.qty + delta } : item
        )
        .filter((item) => item.qty > 0)
    );
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
    addToast('Order bag cleared');
  }, [addToast]);

  const applyCoupon = useCallback(
    (rawCode) => {
      const code = (rawCode || '').trim().toUpperCase();
      if (!code) {
        setAppliedCouponCode('');
        return { ok: false, msg: 'Enter a promo code' };
      }
      const found = data.coupons.find(
        (c) => c.code.toUpperCase() === code && c.active
      );
      if (!found) {
        addToast(`Invalid or inactive coupon: ${code}`, 'error');
        return { ok: false, msg: 'Invalid coupon code' };
      }
      setAppliedCouponCode(found.code);
      addToast(`Coupon ${found.code} applied!`, 'success');
      return { ok: true, coupon: found };
    },
    [data.coupons, addToast]
  );

  const computeTotals = useCallback(
    (mode = 'Dine-In') => {
      const subtotal = cart.reduce((sum, i) => sum + i.unitPrice * i.qty, 0);
      let discount = 0;
      const activeCoupon = data.coupons.find(
        (c) => c.code.toUpperCase() === appliedCouponCode.toUpperCase() && c.active
      );
      if (activeCoupon && subtotal >= activeCoupon.minOrder) {
        discount =
          activeCoupon.type === 'percent'
            ? Math.round((subtotal * activeCoupon.value) / 100)
            : activeCoupon.value;
      }
      const deliveryFee =
        mode === 'Delivery' && subtotal > 0 && subtotal < data.brand.freeDeliveryAbove
          ? data.brand.deliveryFee
          : 0;
      const taxable = Math.max(0, subtotal - discount);
      const gstAmount = data.brand.gstEnabled
        ? Math.round((taxable * data.brand.gstPercent) / 100)
        : 0;
      const total = Math.max(0, taxable + deliveryFee + gstAmount);
      return {
        subtotal,
        discount,
        deliveryFee,
        gstAmount,
        total,
        activeCoupon: activeCoupon && subtotal >= activeCoupon.minOrder ? activeCoupon : null,
      };
    },
    [cart, data.coupons, data.brand, appliedCouponCode]
  );

  // Place live order -> pushes immediately into Orders & Live Tracking & Admin!
  const placeOrder = useCallback(
    ({ mode, name, phone, table, address, paymentMode, utr }) => {
      const totals = computeTotals(mode);
      const now = new Date();
      const dateLabel = now.toISOString().slice(0, 10);
      const timeLabel = now.toLocaleTimeString('en-IN', {
        hour: 'numeric',
        minute: '2-digit',
      });
      const newOrder = {
        id: generateOrderId(),
        customerName: name.trim(),
        phone: phone.trim(),
        mode,
        table: mode === 'Dine-In' ? table : '',
        address: mode === 'Delivery' ? address.trim() : '',
        paymentMode,
        paymentStatus: 'Pending Verification',
        utr: paymentMode === 'UPI' ? (utr || '').trim() : '',
        status: 'Pending',
        coupon: totals.activeCoupon ? totals.activeCoupon.code : '',
        subtotal: totals.subtotal,
        discount: totals.discount,
        deliveryFee: totals.deliveryFee,
        gstAmount: totals.gstAmount,
        total: totals.total,
        deliveryPartner: { name: '', phone: '' },
        createdAt: now.toISOString(),
        dateLabel,
        timeLabel,
        items: cart.map((c) => ({
          name: `${c.name}${c.sizeLabel ? ` (${c.sizeLabel})` : ''}${
            c.addons?.length ? ` + ${c.addons.map((a) => a.name).join(', ')}` : ''
          }`,
          qty: c.qty,
          price: c.unitPrice,
          notes: c.notes || '',
        })),
      };

      setData((prev) => {
        const existsIdx = prev.customers.findIndex((c) => c.phone === phone.trim());
        const customers = [...prev.customers];
        if (existsIdx >= 0) {
          customers[existsIdx] = {
            ...customers[existsIdx],
            name: name.trim(),
            orders: customers[existsIdx].orders + 1,
            spent: customers[existsIdx].spent + totals.total,
          };
        } else {
          customers.unshift({
            id: `c-${Date.now()}`,
            name: name.trim(),
            phone: phone.trim(),
            orders: 1,
            spent: totals.total,
            udhar: 0,
          });
        }
        const coupons = prev.coupons.map((c) =>
          totals.activeCoupon && c.code === totals.activeCoupon.code
            ? { ...c, uses: (c.uses || 0) + 1 }
            : c
        );
        return {
          ...prev,
          orders: [newOrder, ...prev.orders],
          customers,
          coupons,
        };
      });

      setCustomerProfile((prev) => ({ ...prev, name: name.trim(), phone: phone.trim(), table, address }));
      setCart([]);
      setAppliedCouponCode('');
      addToast(`Order ${newOrder.id} placed successfully!`, 'success');
      return newOrder;
    },
    [cart, computeTotals, addToast]
  );

  // Admin & Shared mutations
  const addReview = useCallback(
    (review) => {
      const entry = {
        id: `rev-${Date.now()}`,
        name: review.name.trim(),
        dish: review.dish.trim() || 'Signature Dish',
        rating: Number(review.rating) || 5,
        quote: review.quote.trim(),
        verified: true,
        createdAt: new Date().toISOString().slice(0, 10),
      };
      setData((prev) => ({ ...prev, reviews: [entry, ...prev.reviews] }));
      addToast('Thank you! Your review is live.', 'success');
    },
    [addToast]
  );

  const deleteReview = useCallback(
    (id) => {
      setData((prev) => ({
        ...prev,
        reviews: prev.reviews.filter((r) => r.id !== id),
      }));
      addToast('Review removed');
    },
    [addToast]
  );

  const updateOrder = useCallback((id, patch) => {
    setData((prev) => ({
      ...prev,
      orders: prev.orders.map((o) => (o.id === id ? { ...o, ...patch } : o)),
    }));
  }, []);

  const updateOrderStatus = useCallback(
    (id, status) => {
      updateOrder(id, { status });
      addToast(`Order ${id} → ${status}`, 'success');
    },
    [updateOrder, addToast]
  );

  const settleOrderPayment = useCallback(
    (id) => {
      updateOrder(id, { paymentStatus: 'Paid' });
      addToast(`Payment verified & settled for ${id}`, 'success');
    },
    [updateOrder, addToast]
  );

  const saveMenuItem = useCallback(
    (item) => {
      setData((prev) => {
        const exists = prev.menu.some((m) => m.id === item.id);
        return {
          ...prev,
          menu: exists
            ? prev.menu.map((m) => (m.id === item.id ? item : m))
            : [item, ...prev.menu],
        };
      });
      addToast(`Saved "${item.name}"`, 'success');
    },
    [addToast]
  );

  const deleteMenuItem = useCallback(
    (id) => {
      setData((prev) => ({ ...prev, menu: prev.menu.filter((m) => m.id !== id) }));
      addToast('Dish deleted');
    },
    [addToast]
  );

  const saveCombo = useCallback(
    (combo) => {
      setData((prev) => {
        const exists = prev.combos.some((c) => c.id === combo.id);
        return {
          ...prev,
          combos: exists
            ? prev.combos.map((c) => (c.id === combo.id ? combo : c))
            : [combo, ...prev.combos],
        };
      });
      addToast(`Combo "${combo.name}" saved`, 'success');
    },
    [addToast]
  );

  const deleteCombo = useCallback(
    (id) => {
      setData((prev) => ({ ...prev, combos: prev.combos.filter((c) => c.id !== id) }));
      addToast('Combo removed');
    },
    [addToast]
  );

  const addExpense = useCallback(
    (exp) => {
      setData((prev) => ({
        ...prev,
        expenses: [{ ...exp, id: `exp-${Date.now()}` }, ...prev.expenses],
      }));
      addToast('Expense logged', 'success');
    },
    [addToast]
  );

  const deleteExpense = useCallback(
    (id) => {
      setData((prev) => ({
        ...prev,
        expenses: prev.expenses.filter((e) => e.id !== id),
      }));
      addToast('Expense deleted');
    },
    [addToast]
  );

  const saveCoupon = useCallback(
    (coupon) => {
      setData((prev) => {
        const code = coupon.code.toUpperCase();
        const exists = prev.coupons.some((c) => c.code === code);
        return {
          ...prev,
          coupons: exists
            ? prev.coupons.map((c) => (c.code === code ? { ...c, ...coupon, code } : c))
            : [{ ...coupon, code, uses: 0 }, ...prev.coupons],
        };
      });
      addToast(`Coupon ${coupon.code.toUpperCase()} saved`, 'success');
    },
    [addToast]
  );

  const deleteCoupon = useCallback(
    (code) => {
      setData((prev) => ({
        ...prev,
        coupons: prev.coupons.filter((c) => c.code !== code),
      }));
      addToast('Coupon removed');
    },
    [addToast]
  );

  const updateCustomerUdhar = useCallback(
    (id, newUdhar) => {
      setData((prev) => ({
        ...prev,
        customers: prev.customers.map((c) =>
          c.id === id ? { ...c, udhar: Math.max(0, Number(newUdhar) || 0) } : c
        ),
      }));
      addToast('Customer Udhar updated', 'success');
    },
    [addToast]
  );

  const updateWaTemplate = useCallback(
    (id, body) => {
      setData((prev) => ({
        ...prev,
        waTemplates: prev.waTemplates.map((t) => (t.id === id ? { ...t, body } : t)),
      }));
      addToast('WhatsApp template saved', 'success');
    },
    [addToast]
  );

  const updateBrand = useCallback(
    (patch) => {
      setData((prev) => ({ ...prev, brand: { ...prev.brand, ...patch } }));
      addToast('Storefront settings saved', 'success');
    },
    [addToast]
  );

  const resetDemoData = useCallback(() => {
    removeStorage(STORAGE_KEYS.STATE);
    removeStorage(STORAGE_KEYS.CART);
    setData(INITIAL_SEED);
    setCart([]);
    setAppliedCouponCode('');
    addToast('Demo data reset to defaults', 'success');
  }, [addToast]);

  const cartCount = useMemo(
    () => cart.reduce((sum, i) => sum + i.qty, 0),
    [cart]
  );

  const kpis = useMemo(() => {
    const newRequests = data.orders.filter((o) => o.status === 'Pending').length;
    const completedSales = data.orders
      .filter((o) => o.status === 'Completed' || o.paymentStatus === 'Paid')
      .reduce((sum, o) => sum + (Number(o.total) || 0), 0);
    const totalExpenses = data.expenses.reduce(
      (sum, e) => sum + (Number(e.amount) || 0),
      0
    );
    const netProfit = completedSales - totalExpenses;
    const pendingUdhar = data.customers.reduce(
      (sum, c) => sum + (Number(c.udhar) || 0),
      0
    );
    return { newRequests, completedSales, totalExpenses, netProfit, pendingUdhar };
  }, [data.orders, data.expenses, data.customers]);

  const value = {
    data,
    cart,
    cartCount,
    customerProfile,
    setCustomerProfile,
    appliedCouponCode,
    setAppliedCouponCode,
    applyCoupon,
    computeTotals,
    cookieConsent,
    saveCookieConsent,
    scannedTable,
    setScannedTable,
    toasts,
    addToast,
    addToCart,
    updateCartQty,
    clearCart,
    placeOrder,
    addReview,
    deleteReview,
    updateOrder,
    updateOrderStatus,
    settleOrderPayment,
    saveMenuItem,
    deleteMenuItem,
    saveCombo,
    deleteCombo,
    addExpense,
    deleteExpense,
    saveCoupon,
    deleteCoupon,
    updateCustomerUdhar,
    updateWaTemplate,
    updateBrand,
    resetDemoData,
    kpis,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
