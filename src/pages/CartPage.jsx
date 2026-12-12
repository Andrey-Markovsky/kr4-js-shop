import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PROMO_CODES } from '../data/promos.js';
import { useStore } from '../context/StoreContext.jsx';
import { formatPrice } from '../utils/productUtils.js';

export function CartPage() {
  const {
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
    updateCartQty,
    switchCartEdition,
    removeFromCart,
    clearCart
  } = useStore();

  const [promoInput, setPromoInput] = useState(promoCode);
  const [promoFeedback, setPromoFeedback] = useState(null);

  useEffect(() => {
    document.title = 'Корзина и промокоды — ShopProject';
  }, []);

  useEffect(() => {
    setPromoInput(promoCode);
  }, [promoCode]);

  const handlePromoSubmit = (e) => {
    e.preventDefault();
    const res = applyPromoCode(promoInput);
    setPromoFeedback(res);
  };

  const handleQuickApply = (code) => {
    setPromoInput(code);
    const res = applyPromoCode(code);
    setPromoFeedback(res);
  };

  const getPromoBadge = (item) => {
    if (item.oneTime && usedPromos.includes(item.code)) {
      return { text: 'Использован', variant: 'secondary', disabled: true };
    }
    if (promoCode === item.code && isPromoApplicable) {
      return { text: 'Применён', variant: 'success', disabled: false };
    }
    if (cartSubtotal < item.minTotal) {
      return { text: `От ${formatPrice(item.minTotal)}`, variant: 'warning', disabled: false };
    }
    return { text: 'Доступен', variant: 'primary', disabled: false };
  };

  return (
    <div className="container">
      <nav className="breadcrumbs" aria-label="Хлебные крошки">
        <Link to="/">Главная</Link>
        <span className="breadcrumbs__sep" aria-hidden="true">/</span>
        <span>Корзина</span>
      </nav>

      <div className="page-header">
        <h1>Корзина комплектов</h1>
        {cartDetailed.length > 0 && (
          <button type="button" className="btn btn--sm btn--outline-danger" onClick={clearCart}>
            Очистить корзину
          </button>
        )}
      </div>

      {cartDetailed.length === 0 ? (
        <div className="stack-lg">
          <div className="surface-card">
            <p className="mt-0">В корзине пока нет выбранных комплектов.</p>
            <div className="header-actions">
              <Link to="/catalog" className="btn btn--primary">Перейти в каталог</Link>
              <Link to="/quiz" className="btn btn--outline-primary">Умный подбор комплекта</Link>
            </div>
          </div>

          <section className="surface-card" aria-labelledby="empty-promos-heading">
            <h2 id="empty-promos-heading" className="panel-heading">Доступные промокоды для заказа</h2>
            <p className="muted-text mt-0">
              Добавьте комплекты в корзину и введите один из промокодов для пересчёта итоговой цены:
            </p>
            <div className="promo-grid">
              {PROMO_CODES.map((item) => {
                const used = item.oneTime && usedPromos.includes(item.code);
                return (
                  <div key={item.code} className="promo-card">
                    <div className="promo-card__top">
                      <strong className="promo-card__code">{item.code}</strong>
                      <span className={`badge badge--${used ? 'secondary' : 'primary'}`}>
                        {used ? 'Использован' : item.title}
                      </span>
                    </div>
                    <p className="promo-card__desc">{item.description}</p>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      ) : (
        <div className="stack-lg">
          <div className="cart-list">
            {cartDetailed.map((entry) => (
              <div key={`${entry.id}-${entry.edition}`} className="cart-item">
                <div>
                  <h2 className="cart-item__title">
                    <Link to={`/product/${entry.id}`}>{entry.product.title}</Link>
                  </h2>
                  <p className="product-card__meta">
                    Категория: {entry.product.categoryLabel} • Цена за шт.:{' '}
                    {entry.product.discountPercent > 0 && (
                      <span className="product-card__old-price">{formatPrice(entry.baseUnitPrice)} </span>
                    )}
                    <strong>{formatPrice(entry.finalUnitPrice)}</strong>
                    {entry.product.discountPercent > 0 && (
                      <span className="calc-discount-tag" style={{ marginLeft: 8 }}>
                        −{entry.product.discountPercent}%
                      </span>
                    )}
                  </p>
                  <div className="header-actions mt-md">
                    <button
                      type="button"
                      className={`btn btn--sm ${entry.edition === 'base' ? 'btn--primary' : 'btn--outline-secondary'}`}
                      onClick={() => switchCartEdition(entry.id, entry.edition, 'base')}
                    >
                      Base
                    </button>
                    <button
                      type="button"
                      className={`btn btn--sm ${entry.edition === 'pro' ? 'btn--primary' : 'btn--outline-secondary'}`}
                      onClick={() => switchCartEdition(entry.id, entry.edition, 'pro')}
                    >
                      Pro
                    </button>
                  </div>
                </div>

                <div className="cart-item__controls">
                  <button
                    type="button"
                    className="btn btn--sm btn--outline-secondary"
                    onClick={() => updateCartQty(entry.id, entry.edition, -1)}
                    aria-label={`Уменьшить количество «${entry.product.title}»`}
                  >
                    −
                  </button>
                  <span className="cart-item__qty">{entry.qty}</span>
                  <button
                    type="button"
                    className="btn btn--sm btn--outline-secondary"
                    onClick={() => updateCartQty(entry.id, entry.edition, 1)}
                    aria-label={`Увеличить количество «${entry.product.title}»`}
                  >
                    +
                  </button>
                  <strong className="cart-item__sum">{formatPrice(entry.lineTotal)}</strong>
                  <button
                    type="button"
                    className="btn btn--sm btn--outline-danger"
                    onClick={() => removeFromCart(entry.id, entry.edition)}
                    aria-label={`Удалить «${entry.product.title}» из корзины`}
                  >
                    Удалить
                  </button>
                </div>
              </div>
            ))}
          </div>

          <section className="surface-card" aria-labelledby="cart-promo-heading">
            <h2 id="cart-promo-heading" className="panel-heading">Ввод промокода</h2>
            <p className="muted-text mt-0">
              Введите промокод — итоговая стоимость заказа пересчитается автоматически.
            </p>

            <form className="promo-row mb-md" onSubmit={handlePromoSubmit}>
              <label htmlFor="cart-promo-input" className="visually-hidden">Введите промокод</label>
              <input
                id="cart-promo-input"
                type="text"
                className="order-form__input"
                placeholder="Например: STUDENT10, FIXED500, REACT20 или WELCOME25"
                value={promoInput}
                onChange={(e) => {
                  setPromoInput(e.target.value);
                  if (promoFeedback) setPromoFeedback(null);
                }}
              />
              <button type="submit" className="btn btn--primary">Применить промокод</button>
              {promoCode && (
                <button
                  type="button"
                  className="btn btn--outline-danger"
                  onClick={() => {
                    removePromoCode();
                    setPromoFeedback(null);
                  }}
                >
                  Снять
                </button>
              )}
            </form>

            {promoFeedback && (
              <div
                className={`alert mb-md ${promoFeedback.ok ? 'alert--success' : 'alert--danger'}`}
                role="status"
                aria-live="polite"
              >
                {promoFeedback.message}
              </div>
            )}

            {promoCode && !isPromoApplicable && promoEvaluation.message && (
              <div className="alert alert--danger mb-md" role="status">
                {promoEvaluation.message}
              </div>
            )}

            <div className="promo-grid mb-md">
              {PROMO_CODES.map((item) => {
                const badge = getPromoBadge(item);
                return (
                  <div
                    key={item.code}
                    className={`promo-card ${promoCode === item.code && isPromoApplicable ? 'is-active' : ''}`}
                  >
                    <div className="promo-card__top">
                      <strong className="promo-card__code">{item.code}</strong>
                      <span className={`badge badge--${badge.variant}`}>{badge.text}</span>
                    </div>
                    <p className="promo-card__desc">{item.description}</p>
                    <button
                      type="button"
                      className="btn btn--sm btn--outline-primary"
                      disabled={badge.disabled}
                      onClick={() => handleQuickApply(item.code)}
                    >
                      {promoCode === item.code && isPromoApplicable ? 'Применён' : 'Применить'}
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="specs-box mb-md">
              <div className="specs-box__row">
                <span>Стоимость без скидок:</span>
                <span>{formatPrice(cartRawTotal)}</span>
              </div>
              <div className="specs-box__row">
                <span>Скидки по акциям каталога:</span>
                <strong className="text-success">−{formatPrice(cartProductSavings)}</strong>
              </div>
              <div className="specs-box__row">
                <span>Сумма до промокода:</span>
                <strong>{formatPrice(cartSubtotal)}</strong>
              </div>
              <div className="specs-box__row">
                <span>
                  Скидка по промокоду{isPromoApplicable && activePromo ? ` (${activePromo.code})` : ''}:
                </span>
                <strong className="text-success">−{formatPrice(promoDiscount)}</strong>
              </div>
              <div className="specs-box__row">
                <span>Общая экономия:</span>
                <strong className="text-primary">{formatPrice(cartTotalSavings)}</strong>
              </div>
              <div className="specs-box__row">
                <span>Итого к оплате:</span>
                <span className="cart-total-wrap">
                  {promoDiscount > 0 && (
                    <span className="product-card__old-price">{formatPrice(cartSubtotal)}</span>
                  )}
                  <strong className="cart-total-sum">{formatPrice(cartTotal)}</strong>
                </span>
              </div>
            </div>

            <div className="header-actions">
              <Link to="/order" className="btn btn--success">Перейти к оформлению заявки</Link>
              <Link to="/catalog" className="btn btn--outline-secondary">Продолжить выбор</Link>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
