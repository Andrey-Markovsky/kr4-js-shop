import React, { useState } from 'react';
import { PRODUCTS } from '../data/products.js';
import { useStore } from '../context/StoreContext.jsx';
import { calculateFinalPrice, formatPrice } from '../utils/productUtils.js';

export function BundleCalculator() {
  const { addToCart, addManyToCart } = useStore();
  const individualItems = PRODUCTS.filter((p) => p.id !== 12);
  const bundleProduct = PRODUCTS.find((p) => p.id === 12);

  const [selectedIds, setSelectedIds] = useState([1, 2, 3, 4, 5]);
  const [edition, setEdition] = useState('base');
  const [bundleAdded, setBundleAdded] = useState(false);
  const [selectedAdded, setSelectedAdded] = useState(false);

  const toggleItem = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const selectedItems = individualItems.filter((p) => selectedIds.includes(p.id));
  const selectedAvailableIds = selectedItems.filter((p) => p.isAvailable).map((p) => p.id);

  const separateTotal = selectedItems.reduce((sum, p) => {
    const raw = edition === 'pro' ? p.pricePro : p.price;
    return sum + calculateFinalPrice(raw, p.discountPercent);
  }, 0);

  const bundleRaw = edition === 'pro' ? bundleProduct.pricePro : bundleProduct.price;
  const bundlePrice = calculateFinalPrice(bundleRaw, bundleProduct.discountPercent);
  const savings = Math.max(0, separateTotal - bundlePrice);
  const savingsPercent = separateTotal > 0 ? Math.round((savings / separateTotal) * 100) : 0;
  const maxVal = Math.max(separateTotal, bundlePrice, 1);

  const separateRatio = Math.max(0.05, separateTotal / maxVal);
  const bundleRatio = Math.max(0.05, bundlePrice / maxVal);

  const handleAddBundle = () => {
    const ok = addToCart(bundleProduct.id, edition);
    if (ok) {
      setBundleAdded(true);
      setTimeout(() => setBundleAdded(false), 1800);
    }
  };

  const handleAddSelected = () => {
    const count = addManyToCart(selectedAvailableIds, edition);
    if (count > 0) {
      setSelectedAdded(true);
      setTimeout(() => setSelectedAdded(false), 1800);
    }
  };

  return (
    <section id="bundle-calc" className="section" aria-labelledby="calc-heading">
      <div className="calc-card">
        <div className="calc-card__header">
          <h2 id="calc-heading">Калькулятор выгоды комплекта «Frontend-разработчик 2026»</h2>
        </div>

        <div className="calc-card__body">
          <div className="calc-toolbar">
            <p className="muted-text no-margin">
              Отметьте нужные продукты каталога и сравните покупку по отдельности с полным бандлом SP-12.
            </p>
            <div className="header-actions" role="group" aria-label="Настройки калькулятора">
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
                className="btn btn--sm btn--outline-primary"
                onClick={() => setSelectedIds(individualItems.map((p) => p.id))}
              >
                Выбрать все
              </button>
              <button
                type="button"
                className="btn btn--sm btn--outline-secondary"
                onClick={() => setSelectedIds([1, 2, 3])}
              >
                Стартовый набор
              </button>
            </div>
          </div>

          <div className="calc-checklist">
            {individualItems.map((item) => {
              const raw = edition === 'pro' ? item.pricePro : item.price;
              const price = calculateFinalPrice(raw, item.discountPercent);
              return (
                <label key={item.id} className="calc-check-item">
                  <span className="calc-check-item__name">
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(item.id)}
                      onChange={() => toggleItem(item.id)}
                    />
                    <span>
                      {item.title}
                      {!item.isAvailable ? ' (предзаказ)' : ''}
                    </span>
                  </span>
                  <span className="calc-check-item__price-wrap">
                    {item.discountPercent > 0 && (
                      <span className="calc-discount-tag">−{item.discountPercent}%</span>
                    )}
                    <strong className="calc-check-item__price">{formatPrice(price)}</strong>
                  </span>
                </label>
              );
            })}
            <div className="calc-summary-tile">
              <span>Отмечено комплектов: <strong>{selectedIds.length}</strong> из {individualItems.length}</span>
              <span className="muted-text">Учтены актуальные акции каталога</span>
            </div>
          </div>

          <div className="calc-visual-box">
            <div className="calc-metrics">
              <div className="calc-metric">
                <div className="calc-metric__label">По отдельности</div>
                <div className="calc-metric__value">{formatPrice(separateTotal)}</div>
              </div>
              <div className="calc-metric">
                <div className="calc-metric__label">Полный бандл SP-12 ({edition.toUpperCase()})</div>
                <div className="calc-metric__value text-success">{formatPrice(bundlePrice)}</div>
              </div>
              <div className="calc-metric">
                <div className="calc-metric__label">Выгода бандла</div>
                <div className="calc-metric__value text-primary">
                  {formatPrice(savings)}
                  {savingsPercent > 0 ? ` (−${savingsPercent}%)` : ''}
                </div>
              </div>
            </div>

            <div className="calc-bar-block">
              <div className="calc-bar-label">
                <span>Выбранные товары по отдельности</span>
                <strong>{formatPrice(separateTotal)}</strong>
              </div>
              <div className="calc-bar-track">
                <div
                  className="calc-bar-fill calc-bar-fill--separate"
                  style={{ transform: `scaleX(${separateRatio})` }}
                />
              </div>
            </div>

            <div className="calc-bar-block">
              <div className="calc-bar-label">
                <span>Полный бандл SP-12 (все 11 комплектов, скидка −25%)</span>
                <strong className="text-success">{formatPrice(bundlePrice)}</strong>
              </div>
              <div className="calc-bar-track">
                <div
                  className="calc-bar-fill calc-bar-fill--bundle"
                  style={{ transform: `scaleX(${bundleRatio})` }}
                />
              </div>
            </div>

            <div className="header-actions">
              <button
                type="button"
                className="btn btn--success"
                onClick={handleAddBundle}
              >
                {bundleAdded
                  ? `Бандл SP-12 (${edition.toUpperCase()}) добавлен`
                  : `Добавить полный бандл (${edition.toUpperCase()}) в корзину`}
              </button>
              <button
                type="button"
                className={`btn ${selectedAdded ? 'btn--success' : 'btn--outline-primary'}`}
                disabled={selectedAvailableIds.length === 0}
                onClick={handleAddSelected}
              >
                {selectedAdded
                  ? 'Выбранные комплекты добавлены'
                  : 'Добавить отмеченные по отдельности'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}