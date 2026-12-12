import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ResponsiveImage } from './ResponsiveImage.jsx';
import { FavoriteButton } from './FavoriteButton.jsx';
import { useStore } from '../context/StoreContext.jsx';
import { calculateFinalPrice, formatPrice, getProductStatus } from '../utils/productUtils.js';

export function ProductCard({ product }) {
  const { addToCart, openQuickOrder, compareIds, toggleCompare } = useStore();
  const [justAdded, setJustAdded] = useState(false);

  const finalPrice = calculateFinalPrice(product.price, product.discountPercent);
  const status = getProductStatus(product);
  const inCompare = compareIds.includes(product.id);

  const handleAdd = () => {
    const ok = addToCart(product.id, 'base');
    if (ok) {
      setJustAdded(true);
      setTimeout(() => setJustAdded(false), 1600);
    }
  };

  return (
    <article className="product-card">
      <div className="product-card__media">
        <ResponsiveImage
          photoId={product.photoId}
          alt={product.imageAlt}
          fallbackTitle={product.title}
          fallbackSku={product.skuBase}
          className="product-card__image"
        />
      </div>

      <div className="product-card__body">
        <div className="product-card__top">
          <h3 className="product-card__title">{product.title}</h3>
          <span className={`badge badge--${product.badgeVariant}`}>{product.badge}</span>
        </div>

        <p className="product-card__meta">
          {product.skuBase} • ★ {product.rating.toFixed(1)} •{' '}
          <span className={product.isAvailable ? 'product-card__status' : 'product-card__status--out'}>
            {status}
          </span>
        </p>

        <p className="product-card__description">{product.description}</p>

        <ul className="product-card__mini-features">
          {product.features.slice(0, 2).map((feat) => (
            <li key={feat}>{feat}</li>
          ))}
        </ul>

        <div className="product-card__price-row">
          {product.discountPercent > 0 && (
            <span className="product-card__old-price">{formatPrice(product.price)}</span>
          )}
          <span>{formatPrice(finalPrice)}</span>
        </div>

        <div className="product-card__actions">
          <Link className="btn btn--sm btn--primary" to={`/product/${product.id}`}>
            Подробнее
          </Link>
          {product.isAvailable ? (
            <button
              type="button"
              className={`btn btn--sm ${justAdded ? 'btn--success' : 'btn--outline-primary'}`}
              onClick={handleAdd}
            >
              {justAdded ? 'Добавлено' : 'В корзину'}
            </button>
          ) : (
            <button
              type="button"
              className="btn btn--sm btn--outline-secondary"
              onClick={() => openQuickOrder(`${product.title} (Предзаказ)`)}
            >
              Предзаказ
            </button>
          )}
          <FavoriteButton productId={product.id} productTitle={product.title} />
        </div>

        <div className="product-card__footer-links">
          <button
            type="button"
            className={`product-card__compare-link ${inCompare ? 'is-active' : ''}`}
            aria-pressed={inCompare}
            onClick={() => toggleCompare(product.id)}
          >
            {inCompare ? 'В сравнении (убрать)' : '+ Сравнить'}
          </button>
          {product.isAvailable && (
            <button
              type="button"
              className="product-card__quick-link"
              onClick={() => openQuickOrder(product.title)}
            >
              Быстрый заказ
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
