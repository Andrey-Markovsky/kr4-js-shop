import { formatPrice } from '../utils/productUtils.js';

export const PROMO_CODES = [
  {
    code: 'STUDENT10',
    type: 'percent',
    value: 10,
    minTotal: 0,
    category: null,
    oneTime: false,
    title: 'Студенческий',
    description: 'Скидка 10% на всю сумму корзины'
  },
  {
    code: 'FIXED500',
    type: 'fixed',
    value: 500,
    minTotal: 2500,
    category: null,
    oneTime: false,
    title: 'Фиксированный',
    description: 'Минус 500 руб. при заказе от 2 500 руб.'
  },
  {
    code: 'REACT20',
    type: 'category',
    value: 20,
    minTotal: 0,
    category: 'components',
    oneTime: false,
    title: 'Категорийный',
    description: 'Скидка 20% на категорию «Компоненты и React»'
  },
  {
    code: 'WELCOME25',
    type: 'percent',
    value: 25,
    minTotal: 1500,
    category: null,
    oneTime: true,
    title: 'Одноразовый',
    description: 'Скидка 25% на первый заказ от 1 500 руб.'
  }
];

export function evaluatePromo(rawCode, cartDetailed, cartSubtotal, usedPromos = []) {
  const normalized = String(rawCode || '').trim().toUpperCase();
  if (!normalized) {
    return { ok: false, promo: null, discount: 0, message: 'Введите код промокода.' };
  }

  const promo = PROMO_CODES.find((item) => item.code === normalized);
  if (!promo) {
    return {
      ok: false,
      promo: null,
      discount: 0,
      message: 'Промокод не найден. Попробуйте STUDENT10, FIXED500, REACT20 или WELCOME25.'
    };
  }

  if (promo.oneTime && usedPromos.includes(promo.code)) {
    return {
      ok: false,
      promo,
      discount: 0,
      message: `Одноразовый промокод ${promo.code} уже был использован ранее.`
    };
  }

  if (cartSubtotal <= 0) {
    return {
      ok: false,
      promo,
      discount: 0,
      message: 'Добавьте товары в корзину, чтобы применить промокод.'
    };
  }

  if (cartSubtotal < promo.minTotal) {
    return {
      ok: false,
      promo,
      discount: 0,
      message: `Промокод ${promo.code} действует от ${formatPrice(promo.minTotal)}.`
    };
  }

  let discount = 0;

  if (promo.type === 'percent') {
    discount = Math.round((cartSubtotal * promo.value) / 100);
  } else if (promo.type === 'fixed') {
    discount = Math.min(promo.value, cartSubtotal);
  } else if (promo.type === 'category') {
    const categorySubtotal = cartDetailed
      .filter((entry) => entry.product.category === promo.category)
      .reduce((sum, entry) => sum + entry.lineTotal, 0);

    if (categorySubtotal <= 0) {
      return {
        ok: false,
        promo,
        discount: 0,
        message: 'Для REACT20 добавьте в корзину товар из категории «Компоненты и React» (SP-03, SP-08 или SP-11).'
      };
    }
    discount = Math.round((categorySubtotal * promo.value) / 100);
  }

  return {
    ok: true,
    promo,
    discount,
    message: `Промокод ${promo.code} применён! Скидка составила ${formatPrice(discount)}.`
  };
}
