import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { PRODUCTS } from '../data/products.js';
import { useStore } from '../context/StoreContext.jsx';

export function CompareBar() {
  const { compareIds, removeCompare, clearCompare } = useStore();
  const location = useLocation();

  if (compareIds.length === 0 || location.pathname === '/compare') {
    return null;
  }

  const items = compareIds
    .map((id) => PRODUCTS.find((p) => p.id === id))
    .filter(Boolean);

  return (
    <aside className="compare-bar" aria-label="Панель сравнения товаров">
      <div className="compare-bar__info">
        <span className="compare-bar__title">В сравнении: {items.length} из 4</span>
        <div className="compare-bar__chips">
          {items.map((item) => (
            <span key={item.id} className="compare-bar__chip">
              <span>{item.shortName}</span>
              <button
                type="button"
                className="compare-bar__chip-remove"
                onClick={() => removeCompare(item.id)}
                aria-label={`Убрать ${item.title} из сравнения`}
              >
                ×
              </button>
            </span>
          ))}
        </div>
      </div>

      <div className="header-actions">
        <Link to="/compare" className="btn btn--sm btn--primary">
          Сравнить
        </Link>
        <button
          type="button"
          className="btn btn--sm btn--outline-light"
          onClick={clearCompare}
        >
          Очистить
        </button>
      </div>
    </aside>
  );
}
