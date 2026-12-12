import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PRODUCTS } from '../data/products.js';
import { ResponsiveImage } from '../components/ResponsiveImage.jsx';
import { useStore } from '../context/StoreContext.jsx';
import { calculateFinalPrice, formatPrice, getProductStatus } from '../utils/productUtils.js';

export function ComparePage() {
  const { compareIds, removeCompare, clearCompare, setCompareList, addToCart } = useStore();
  const [edition, setEdition] = useState('base');
  const [onlyDiffs, setOnlyDiffs] = useState(false);

  useEffect(() => {
    document.title = 'Сравнение комплектов — ShopProject';
  }, []);

  const products = compareIds
    .map((id) => PRODUCTS.find((p) => p.id === id))
    .filter(Boolean);

  const getPrice = (p) => {
    const raw = edition === 'pro' ? p.pricePro : p.price;
    return calculateFinalPrice(raw, p.discountPercent);
  };

  const minPrice = products.length > 1 ? Math.min(...products.map(getPrice)) : null;
  const maxRating = products.length > 1 ? Math.max(...products.map((p) => p.rating)) : null;

  const rows = [
    {
      key: 'sku',
      label: 'Артикул',
      getValue: (p) => (edition === 'pro' ? p.skuPro : p.skuBase)
    },
    {
      key: 'category',
      label: 'Категория',
      getValue: (p) => p.categoryLabel
    },
    {
      key: 'price',
      label: `Итоговая цена (${edition.toUpperCase()})`,
      getValue: (p) => formatPrice(getPrice(p)),
      isBest: (p) => minPrice !== null && getPrice(p) === minPrice,
      bestLabel: 'Лучшая цена'
    },
    {
      key: 'discount',
      label: 'Акционная скидка',
      getValue: (p) => (p.discountPercent > 0 ? `−${p.discountPercent}%` : 'Без акции')
    },
    {
      key: 'rating',
      label: 'Рейтинг покупателей',
      getValue: (p) => `★ ${p.rating.toFixed(1)} (${p.reviewsCount} отз.)`,
      isBest: (p) => maxRating !== null && p.rating === maxRating,
      bestLabel: 'Топ рейтинг'
    },
    {
      key: 'availability',
      label: 'Наличие',
      getValue: (p) => getProductStatus(p)
    },
    {
      key: 'mod',
      label: `Состав (${edition.toUpperCase()})`,
      getValue: (p) => (edition === 'pro' ? p.modPro : p.modBase)
    },
    {
      key: 'version',
      label: 'Версия релиза',
      getValue: (p) => p.version
    },
    {
      key: 'format',
      label: 'Формат поставки',
      getValue: (p) => p.format
    },
    {
      key: 'tags',
      label: 'Технологии',
      getValue: (p) => p.tags.join(', ')
    }
  ];

  const visibleRows = rows.filter((row) => {
    if (!onlyDiffs || products.length <= 1) return true;
    const uniqueValues = new Set(products.map((p) => row.getValue(p)));
    return uniqueValues.size > 1;
  });

  return (
    <div className="container">
      <nav className="breadcrumbs" aria-label="Хлебные крошки">
        <Link to="/">Главная</Link>
        <span className="breadcrumbs__sep" aria-hidden="true">/</span>
        <Link to="/catalog">Каталог</Link>
        <span className="breadcrumbs__sep" aria-hidden="true">/</span>
        <span>Сравнение товаров</span>
      </nav>

      <div className="page-header">
        <h1>Сравнение комплектов</h1>
        {products.length > 0 && (
          <div className="header-actions">
            <button
              type="button"
              className={`btn btn--sm ${edition === 'base' ? 'btn--primary' : 'btn--outline-secondary'}`}
              onClick={() => setEdition('base')}
            >
              Редакция Base
            </button>
            <button
              type="button"
              className={`btn btn--sm ${edition === 'pro' ? 'btn--primary' : 'btn--outline-secondary'}`}
              onClick={() => setEdition('pro')}
            >
              Редакция Pro
            </button>
            <button
              type="button"
              className="btn btn--sm btn--outline-danger"
              onClick={clearCompare}
            >
              Очистить список
            </button>
          </div>
        )}
      </div>

      {products.length === 0 ? (
        <div className="surface-card stack-lg">
          <p className="no-margin">
            Список сравнения пуст. Нажмите кнопку «Сравнить» на карточках в каталоге (до 4 комплектов)
            или загрузите готовый пример.
          </p>
          <div className="header-actions">
            <Link to="/catalog" className="btn btn--primary">Выбрать в каталоге</Link>
            <button
              type="button"
              className="btn btn--outline-primary"
              onClick={() => setCompareList([1, 2, 3])}
            >
              Сравнить популярные (SP-01, SP-02, SP-03)
            </button>
          </div>
        </div>
      ) : (
        <div className="stack-lg">
          <div className="surface-card compare-toolbar">
            <label className="filter-option">
              <input
                type="checkbox"
                checked={onlyDiffs}
                onChange={(e) => setOnlyDiffs(e.target.checked)}
              />
              <span>Показать только различия</span>
            </label>
            <Link to="/catalog" className="btn btn--sm btn--outline-primary">
              Добавить ещё комплект
            </Link>
          </div>

          <div className="table-wrapper surface-card compare-table-wrap">
            <table className="compare-table">
              <thead>
                <tr>
                  <th scope="col" className="compare-table__param">Характеристика</th>
                  {products.map((product) => (
                    <th scope="col" key={product.id} className="compare-table__col">
                      <div className="compare-head-card">
                        <ResponsiveImage
                          photoId={product.photoId}
                          alt={product.imageAlt}
                          fallbackTitle={product.title}
                          fallbackSku={product.skuBase}
                          className="compare-head-card__img"
                          sizes="220px"
                        />
                        <Link to={`/product/${product.id}`} className="compare-head-card__title">
                          {product.title}
                        </Link>
                        <div className="header-actions">
                          {product.isAvailable && (
                            <button
                              type="button"
                              className="btn btn--sm btn--primary"
                              onClick={() => addToCart(product.id, edition)}
                            >
                              В корзину
                            </button>
                          )}
                          <button
                            type="button"
                            className="btn btn--sm btn--outline-danger"
                            onClick={() => removeCompare(product.id)}
                          >
                            Убрать
                          </button>
                        </div>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {visibleRows.map((row) => (
                  <tr key={row.key}>
                    <th scope="row" className="compare-table__param">{row.label}</th>
                    {products.map((product) => {
                      const winner = row.isBest ? row.isBest(product) : false;
                      return (
                        <td
                          key={`${row.key}-${product.id}`}
                          className={winner ? 'compare-cell--best' : ''}
                        >
                          <div>{row.getValue(product)}</div>
                          {winner && (
                            <span className="badge badge--success mt-sm">{row.bestLabel}</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
