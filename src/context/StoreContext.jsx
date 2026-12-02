import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { PRODUCTS, PROMO_CODES } from '../data/products.js';
import { calculateDiscount, calculateFinalPrice } from '../utils/productUtils.js';

const StoreContext = createContext(null);

const KEYS = {
  cart: 'shopproject_cart',
  favorites: 'shopproject_favorites',
  profile: 'shopproject_profile',
  promo: 'shopproject_promo',
  orders: 'shopproject_orders'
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
  const [orders, setOrders] = useState(() => readStorage(KEYS.orders, []));
  const [quickOrderProduct, setQuickOrderProduct] = useState(null);
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  useEffect(() => {
    localStorage.setItem(KEYS.cart, JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem(KEYS.favorites, JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem(KEYS.profile, JSON.stringify(profile));
  }, [profile]);

  useEffect(() => {
    localStorage.setItem(KEYS.promo, JSON.stringify(promoCode));
  }, [promoCode]);

  useEffect(() => {
    localStorage.setItem(KEYS.orders, JSON.stringify(orders));
  }, [orders]);

  const dismissToast = () => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast(null);
  };

  const showToast = (text, actionLink = null) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ text, actionLink, id: Date.now() });
    toastTimerRef.current = setTimeout(() => setToast(null), 3500);
  };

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

  const activePromo = promoCode ? PROMO_CODES[promoCode] || null : null;
  const isPromoApplicable = Boolean(activePromo && cartSubtotal >= activePromo.minTotal);
  const promoDiscount = isPromoApplicable
    ? calculateDiscount(cartSubtotal, activePromo.percent)
    : 0;

  const cartTotal = Math.max(0, cartSubtotal - promoDiscount);
  const cartTotalSavings = cartProductSavings + promoDiscount;

  const applyPromoCode = (rawInput) => {
    const code = rawInput.trim().toUpperCase();
    const found = PROMO_CODES[code];
    if (!found) {
      return { ok: false, message: 'Промокод не найден. Попробуйте STUDENT10 или MIREA15.' };
    }
    if (cartSubtotal < found.minTotal) {
      return {
        ok: false,
        message: `Промокод ${found.code} действует при сумме корзины от ${found.minTotal.toLocaleString('ru-RU')} руб.`
      };
    }
    setPromoCode(found.code);
    showToast(`Промокод ${found.code} применён (−${found.percent}%)`);
    return { ok: true, message: `Применена скидка −${found.percent}% по промокоду ${found.code}.` };
  };

  const removePromoCode = () => {
    setPromoCode('');
    showToast('Промокод снят');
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
        isPromoApplicable,
        promoDiscount,
        applyPromoCode,
        removePromoCode,
        addToCart,
        addManyToCart,
        updateCartQty,
        switchCartEdition,
        removeFromCart,
        clearCart,
        favorites,
        toggleFavorite,
        clearFavorites,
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
