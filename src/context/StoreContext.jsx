import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { PRODUCTS } from '../data/products.js';
import { evaluatePromo } from '../data/promos.js';
import { calculateFinalPrice } from '../utils/productUtils.js';

const StoreContext = createContext(null);

const KEYS = {
  cart: 'shopproject_cart',
  favorites: 'shopproject_favorites',
  profile: 'shopproject_profile',
  promo: 'shopproject_promo',
  usedPromos: 'shopproject_used_promos',
  orders: 'shopproject_orders',
  compare: 'shopproject_compare',
  viewed: 'shopproject_viewed'
};

const DEFAULT_PROFILE = {
  name: 'Андрей Марковский',
  specialization: 'Адаптивная вёрстка, CSS-архитектура, доступность (A11y) и React'
};

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function StoreProvider({ children }) {
  const [cart, setCart] = useState(() => readStorage(KEYS.cart, []));
  const [favorites, setFavorites] = useState(() => readStorage(KEYS.favorites, [1, 3]));
  const [profile, setProfile] = useState(() => readStorage(KEYS.profile, DEFAULT_PROFILE));
  const [promoCode, setPromoCode] = useState(() => readStorage(KEYS.promo, ''));
  const [usedPromos, setUsedPromos] = useState(() => readStorage(KEYS.usedPromos, []));
  const [orders, setOrders] = useState(() => readStorage(KEYS.orders, []));
  const [compareIds, setCompareIds] = useState(() => readStorage(KEYS.compare, []));
  const [viewedHistory, setViewedHistory] = useState(() => readStorage(KEYS.viewed, []));
  const [quickOrderProduct, setQuickOrderProduct] = useState(null);
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  useEffect(() => { localStorage.setItem(KEYS.cart, JSON.stringify(cart)); }, [cart]);
  useEffect(() => { localStorage.setItem(KEYS.favorites, JSON.stringify(favorites)); }, [favorites]);
  useEffect(() => { localStorage.setItem(KEYS.profile, JSON.stringify(profile)); }, [profile]);
  useEffect(() => { localStorage.setItem(KEYS.promo, JSON.stringify(promoCode)); }, [promoCode]);
  useEffect(() => { localStorage.setItem(KEYS.usedPromos, JSON.stringify(usedPromos)); }, [usedPromos]);
  useEffect(() => { localStorage.setItem(KEYS.orders, JSON.stringify(orders)); }, [orders]);
  useEffect(() => { localStorage.setItem(KEYS.compare, JSON.stringify(compareIds)); }, [compareIds]);
  useEffect(() => { localStorage.setItem(KEYS.viewed, JSON.stringify(viewedHistory)); }, [viewedHistory]);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast(null);
  }, []);

  const showToast = useCallback((text, actionLink = null) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ text, actionLink, id: Date.now() });
    toastTimerRef.current = setTimeout(() => setToast(null), 3500);
  }, []);

  const addToCart = (productId, edition = 'base') => {
    const product = PRODUCTS.find((item) => item.id === productId);
    if (!product || !product.isAvailable) return false;

    setCart((prev) => {
      const existing = prev.find((item) => item.id === productId && item.edition === edition);
      if (existing) {
        return prev.map((item) =>
          item.id === productId && item.edition === edition
            ? { ...item, qty: item.qty + 1 }
            : item
        );
      }
      return [...prev, { id: productId, edition, qty: 1 }];
    });

    showToast(`Добавлено в корзину: ${product.title} (${edition.toUpperCase()})`, {
      to: '/cart',
      label: 'Открыть корзину'
    });
    return true;
  };

  const addManyToCart = (productIds, edition = 'base') => {
    const availableProducts = PRODUCTS.filter(
      (p) => productIds.includes(p.id) && p.isAvailable
    );
    if (availableProducts.length === 0) {
      showToast('Выберите хотя бы один доступный комплект.');
      return 0;
    }

    setCart((prev) => {
      let next = [...prev];
      availableProducts.forEach((product) => {
        const exists = next.find((item) => item.id === product.id && item.edition === edition);
        if (exists) {
          next = next.map((item) =>
            item.id === product.id && item.edition === edition
              ? { ...item, qty: item.qty + 1 }
              : item
          );
        } else {
          next.push({ id: product.id, edition, qty: 1 });
        }
      });
      return next;
    });

    showToast(
      `В корзину добавлено комплектов: ${availableProducts.length} (${edition.toUpperCase()})`,
      { to: '/cart', label: 'Открыть корзину' }
    );
    return availableProducts.length;
  };

  const updateCartQty = (productId, edition, delta) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.id === productId && item.edition === edition
            ? { ...item, qty: item.qty + delta }
            : item
        )
        .filter((item) => item.qty > 0)
    );
  };

  const switchCartEdition = (productId, oldEdition, newEdition) => {
    if (oldEdition === newEdition) return;
    setCart((prev) => {
      const source = prev.find((i) => i.id === productId && i.edition === oldEdition);
      if (!source) return prev;
      const target = prev.find((i) => i.id === productId && i.edition === newEdition);
      const filtered = prev.filter((i) => !(i.id === productId && i.edition === oldEdition));
      if (target) {
        return filtered.map((i) =>
          i.id === productId && i.edition === newEdition
            ? { ...i, qty: i.qty + source.qty }
            : i
        );
      }
      return [...filtered, { id: productId, edition: newEdition, qty: source.qty }];
    });
  };

  const removeFromCart = (productId, edition) => {
    setCart((prev) => prev.filter((item) => !(item.id === productId && item.edition === edition)));
  };

  const clearCart = () => {
    setCart([]);
    setPromoCode('');
  };

  const toggleFavorite = (productId) => {
    const product = PRODUCTS.find((p) => p.id === productId);
    const exists = favorites.includes(productId);
    setFavorites((prev) =>
      exists ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
    if (product) {
      showToast(
        exists
          ? `Убрано из избранного: ${product.title}`
          : `Добавлено в избранное: ${product.title}`,
        exists ? null : { to: '/profile', label: 'Открыть кабинет' }
      );
    }
  };

  const clearFavorites = () => setFavorites([]);

  const toggleCompare = (productId) => {
    const product = PRODUCTS.find((p) => p.id === productId);
    if (!product) return false;
    if (compareIds.includes(productId)) {
      setCompareIds((prev) => prev.filter((id) => id !== productId));
      showToast(`Убрано из сравнения: ${product.title}`);
      return false;
    }
    if (compareIds.length >= 4) {
      showToast('Можно сравнивать не более 4 комплектов одновременно.', {
        to: '/compare',
        label: 'Открыть сравнение'
      });
      return false;
    }
    setCompareIds((prev) => [...prev, productId]);
    showToast(`Добавлено к сравнению: ${product.title}`, {
      to: '/compare',
      label: 'Сравнить'
    });
    return true;
  };

  const removeCompare = (productId) => {
    setCompareIds((prev) => prev.filter((id) => id !== productId));
  };

  const clearCompare = () => setCompareIds([]);

  const setCompareList = (ids) => {
    setCompareIds(ids.slice(0, 4));
  };

  const recordProductView = useCallback((productId) => {
    const numericId = Number(productId);
    if (!numericId) return;
    setViewedHistory((prev) => {
      const withoutCurrent = prev.filter((entry) => entry.id !== numericId);
      return [{ id: numericId, viewedAt: Date.now() }, ...withoutCurrent].slice(0, 6);
    });
  }, []);

  const clearViewedHistory = () => {
    setViewedHistory([]);
    showToast('История просмотров очищена');
  };

  const addOrderRecord = (orderData) => {
    const record = {
      id: `SP-${String(Date.now()).slice(-5)}`,
      createdAt: new Date().toLocaleString('ru-RU'),
      ...orderData
    };
    setOrders((prev) => [record, ...prev].slice(0, 10));
    return record;
  };

  const cartDetailed = cart
    .map((entry) => {
      const product = PRODUCTS.find((p) => p.id === entry.id);
      if (!product) return null;
      const baseUnitPrice = entry.edition === 'pro' ? product.pricePro : product.price;
      const finalUnitPrice = calculateFinalPrice(baseUnitPrice, product.discountPercent);
      return {
        ...entry,
        product,
        baseUnitPrice,
        finalUnitPrice,
        lineBaseTotal: baseUnitPrice * entry.qty,
        lineTotal: finalUnitPrice * entry.qty,
        lineSavings: (baseUnitPrice - finalUnitPrice) * entry.qty
      };
    })
    .filter(Boolean);

  const cartRawTotal = cartDetailed.reduce((sum, item) => sum + item.lineBaseTotal, 0);
  const cartSubtotal = cartDetailed.reduce((sum, item) => sum + item.lineTotal, 0);
  const cartProductSavings = cartDetailed.reduce((sum, item) => sum + item.lineSavings, 0);

  const promoEvaluation = promoCode
    ? evaluatePromo(promoCode, cartDetailed, cartSubtotal, usedPromos)
    : { ok: false, promo: null, discount: 0, message: '' };

  const activePromo = promoEvaluation.promo;
  const isPromoApplicable = promoEvaluation.ok;
  const promoDiscount = promoEvaluation.ok ? promoEvaluation.discount : 0;

  const cartTotal = Math.max(0, cartSubtotal - promoDiscount);
  const cartTotalSavings = cartProductSavings + promoDiscount;

  const applyPromoCode = (rawInput) => {
    const result = evaluatePromo(rawInput, cartDetailed, cartSubtotal, usedPromos);
    if (!result.ok) {
      return result;
    }
    setPromoCode(result.promo.code);
    showToast(result.message);
    return result;
  };

  const removePromoCode = () => {
    setPromoCode('');
    showToast('Промокод снят');
  };

  const completeCartOrder = () => {
    if (isPromoApplicable && activePromo?.oneTime) {
      setUsedPromos((prev) =>
        prev.includes(activePromo.code) ? prev : [...prev, activePromo.code]
      );
    }
    clearCart();
  };

  return (
    <StoreContext.Provider
      value={{
        cart,
        cartDetailed,
        cartRawTotal,
        cartSubtotal,
        cartProductSavings,
        cartTotal,
        cartTotalSavings,
        promoCode,
        activePromo,
        promoEvaluation,
        isPromoApplicable,
        promoDiscount,
        usedPromos,
        applyPromoCode,
        removePromoCode,
        completeCartOrder,
        addToCart,
        addManyToCart,
        updateCartQty,
        switchCartEdition,
        removeFromCart,
        clearCart,
        favorites,
        toggleFavorite,
        clearFavorites,
        compareIds,
        toggleCompare,
        removeCompare,
        clearCompare,
        setCompareList,
        viewedHistory,
        recordProductView,
        clearViewedHistory,
        profile,
        setProfile,
        orders,
        addOrderRecord,
        quickOrderProduct,
        openQuickOrder: (productName) => setQuickOrderProduct(productName),
        closeQuickOrder: () => setQuickOrderProduct(null),
        toast,
        showToast,
        dismissToast
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  return useContext(StoreContext);
}
