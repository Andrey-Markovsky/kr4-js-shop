import React from 'react';
import { Link } from 'react-router-dom';
import { PRODUCTS } from '../data/products.js';
import { ResponsiveImage } from './ResponsiveImage.jsx';
import { useStore } from '../context/StoreContext.jsx';
import { calculateFinalPrice, formatPrice } from '../utils/productUtils.js';

export function RecentlyViewed({ excludeId = null, title = 'Вы недавно смотрели', showEmpty = false }) {
  const { viewedHistory, clearViewedHistory, addToCart } = useStore();

  const items = viewedHistory
    .filter((entry) => entry.id !== Number(excludeId))
    .map((entry) => {
      const product = PRODUCTS.find((p) => p.id === entry.id);
      if (!product) return null;
      return { ...entry, product };
    })
    .filter(Boolean);

  if (items.length === 0) {
    if (!showEmpty) return null;
    return (
      <section className="surface-card" aria-labelledby="recent-empty-heading">
        <h2 id="recent-empty-heading" className="panel-heading">История просмотренных товаров</h2>
        <p className="muted-text no-margin">
          Вы пока не открывали карточки комплектов. После просмотра любого товара история появится здесь.
        </p>
      </section>
    );
  }

  return (
    <section className="section" aria-labelledby="recent-heading">
      <div className="section-header">
        <div>
          <h2 id="recent-heading">{title}</h2>
          <p className="muted-text no-margin">
            Автоматически сохраняется в localStorage
          </p>
        </div>
        <button
          type="button"
          className="btn btn--sm btn--outline-secondary"
          onClick={clearViewedHistory}
        >
          Очистить историю
        </button>
      </div>

      <div className="recent-grid">
        {items.map(({ product, viewedAt }) => {
          const finalPrice = calculateFinalPrice(product.price, product.discountPercent);
          const timeStr = new Date(viewedAt).toLocaleTimeString('ru-RU', {
            hour: '2-digit',
            minute: '2-digit'
          });
          return (
            <article key={product.id} className="surface-card recent-card">
              <Link to={`/product/${product.id}`} className="recent-card__media">
                <ResponsiveImage
                  photoId={product.photoId}
                  alt={product.imageAlt}
                  fallbackTitle={product.title}
                  fallbackSku={product.skuBase}
                  className="recent-card__img"
                  sizes="(max-width: 639px) 100vw, 240px"
                />
              </Link>
              <div className="recent-card__body">
                <div className="recent-card__time">Просмотрено в {timeStr}</div>
                <h3 className="recent-card__title">
                  <Link to={`/product/${product.id}`}>{product.title}</Link>
                </h3>
                <div className="recent-card__price">{formatPrice(finalPrice)}</div>
                <div className="header-actions">
                  <Link to={`/product/${product.id}`} className="btn btn--sm btn--outline-primary">
                    Открыть
                  </Link>
                  {product.isAvailable && (
                    <button
                      type="button"
                      className="btn btn--sm btn--primary"
                      onClick={() => addToCart(product.id, 'base')}
                    >
                      В корзину
                    </button>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
