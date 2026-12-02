import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext.jsx';
import { formatPrice } from '../utils/productUtils.js';

export function CartPage() {
  const { cartDetailed, cartTotal, cartSavings, updateCartQty, removeFromCart, clearCart } = useStore();

  useEffect(() => {
    document.title = 'Корзина — ShopProject';
  }, []);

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
        <div className="surface-card">
          <p className="mt-0">В корзине пока нет выбранных комплектов.</p>
          <Link to="/catalog" className="btn btn--primary">Перейти в каталог</Link>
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
                    Редакция: <strong>{entry.edition.toUpperCase()}</strong> • Цена за шт.:{' '}
                    <strong>{formatPrice(entry.finalUnitPrice)}</strong>
                  </p>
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

          <div className="surface-card">
            <div className="specs-box mb-md">
              <div className="specs-box__row">
                <span>Скидка по акциям:</span>
                <strong className="text-success">{formatPrice(cartSavings)}</strong>
              </div>
              <div className="specs-box__row">
                <span>Итого к оплате:</span>
                <strong className="cart-total-sum">{formatPrice(cartTotal)}</strong>
              </div>
            </div>
            <div className="header-actions">
              <Link to="/order" className="btn btn--success">Перейти к оформлению заявки</Link>
              <Link to="/catalog" className="btn btn--outline-secondary">Продолжить выбор</Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
