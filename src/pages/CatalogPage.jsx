import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CATEGORIES, PRODUCTS } from '../data/products.js';
import { ProductCard } from '../components/ProductCard.jsx';
import { BundleCalculator } from '../components/BundleCalculator.jsx';
import { calculateFinalPrice } from '../utils/productUtils.js';

export function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const [category, setCategory] = useState('all');
  const [priceFrom, setPriceFrom] = useState('');
  const [priceTo, setPriceTo] = useState('');
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [onlyDiscount, setOnlyDiscount] = useState(false);
  const [sortBy, setSortBy] = useState('default');

  useEffect(() => {
    document.title = 'Каталог комплектов — ShopProject';
  }, []);

  useEffect(() => {
    const q = searchParams.get('q');
    if (q !== null) setSearchQuery(q);
  }, [searchParams]);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filtered = PRODUCTS.filter((p) => {
    const finalPrice = calculateFinalPrice(p.price, p.discountPercent);
    if (normalizedQuery) {
      const hit =
        p.title.toLowerCase().includes(normalizedQuery) ||
        p.skuBase.toLowerCase().includes(normalizedQuery) ||
        p.description.toLowerCase().includes(normalizedQuery) ||
        p.tags.some((t) => t.toLowerCase().includes(normalizedQuery));
      if (!hit) return false;
    }
    if (category !== 'all' && p.category !== category) return false;
    if (onlyAvailable && !p.isAvailable) return false;
    if (onlyDiscount && p.discountPercent <= 0) return false;
    if (priceFrom !== '' && finalPrice < Number(priceFrom)) return false;
    if (priceTo !== '' && finalPrice > Number(priceTo)) return false;
    return true;
  });

  const sorted = [...filtered].sort((a, b) => {
    const priceA = calculateFinalPrice(a.price, a.discountPercent);
    const priceB = calculateFinalPrice(b.price, b.discountPercent);
    if (sortBy === 'price-asc') return priceA - priceB;
    if (sortBy === 'price-desc') return priceB - priceA;
    if (sortBy === 'rating-desc') return b.rating - a.rating;
    if (sortBy === 'title-asc') return a.title.localeCompare(b.title, 'ru');
    return a.id - b.id;
  });

  const resetFilters = () => {
    setSearchQuery('');
    setSearchParams({});
    setCategory('all');
    setPriceFrom('');
    setPriceTo('');
    setOnlyAvailable(false);
    setOnlyDiscount(false);
    setSortBy('default');
  };

  const scrollToCalc = () => {
    document.getElementById('bundle-calc')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="container">
      <nav className="breadcrumbs" aria-label="Хлебные крошки">
        <Link to="/">Главная</Link>
        <span className="breadcrumbs__sep" aria-hidden="true">/</span>
        <span>Каталог</span>
      </nav>

      <div className="page-header">
        <h1>Каталог цифровых комплектов</h1>
        <div className="header-actions">
          <Link className="btn btn--primary" to="/quiz">Подобрать комплект</Link>
          <Link className="btn btn--outline-primary" to="/compare">Сравнение</Link>
          <button type="button" className="btn btn--outline-secondary" onClick={scrollToCalc}>
            Калькулятор выгоды
          </button>
        </div>
      </div>

      <div className="catalog-layout">
        <aside className="catalog-filters surface-card" aria-label="Фильтры каталога">
          <h2 className="panel-heading">Фильтры и сортировка</h2>

          <div className="order-form__field mb-md">
            <label className="order-form__label" htmlFor="catalog-search">Поиск по каталогу</label>
            <input
              id="catalog-search"
              className="order-form__input"
              type="search"
              placeholder="Название, артикул или тег..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <fieldset className="filter-group">
            <legend>Категория</legend>
            {CATEGORIES.map((cat) => (
              <label key={cat.id} className="filter-option">
                <input
                  type="radio"
                  name="catalog-category"
                  value={cat.id}
                  checked={category === cat.id}
                  onChange={() => setCategory(cat.id)}
                />
                <span>{cat.label}</span>
              </label>
            ))}
          </fieldset>

          <fieldset className="filter-group">
            <legend>Цена (руб.)</legend>
            <div className="order-form__field mb-sm">
              <label className="order-form__label" htmlFor="filter-from">От</label>
              <input
                id="filter-from"
                className="order-form__input"
                type="number"
                min="0"
                placeholder="0"
                value={priceFrom}
                onChange={(e) => setPriceFrom(e.target.value)}
              />
            </div>
            <div className="order-form__field">
              <label className="order-form__label" htmlFor="filter-to">До</label>
              <input
                id="filter-to"
                className="order-form__input"
                type="number"
                min="0"
                placeholder="10000"
                value={priceTo}
                onChange={(e) => setPriceTo(e.target.value)}
              />
            </div>
          </fieldset>

          <div className="order-form__field mb-md">
            <label className="order-form__label" htmlFor="catalog-sort">Сортировка</label>
            <select
              id="catalog-sort"
              className="order-form__select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="default">По умолчанию</option>
              <option value="price-asc">Сначала дешевле</option>
              <option value="price-desc">Сначала дороже</option>
              <option value="rating-desc">По рейтингу</option>
              <option value="title-asc">По названию (А–Я)</option>
            </select>
          </div>

          <div className="filter-toggles mb-md">
            <label className="filter-option">
              <input
                type="checkbox"
                checked={onlyAvailable}
                onChange={(e) => setOnlyAvailable(e.target.checked)}
              />
              <span>Только в наличии</span>
            </label>
            <label className="filter-option">
              <input
                type="checkbox"
                checked={onlyDiscount}
                onChange={(e) => setOnlyDiscount(e.target.checked)}
              />
              <span>Только со скидкой</span>
            </label>
          </div>

          <button type="button" className="btn btn--outline-secondary btn--full" onClick={resetFilters}>
            Сбросить фильтры
          </button>
        </aside>

        <section aria-label="Список товаров">
          <p className="muted-text mt-0">
            Показано комплектов: <strong>{sorted.length}</strong> из {PRODUCTS.length}
          </p>

          {sorted.length === 0 ? (
            <div className="surface-card">
              <p className="mt-0">По выбранным фильтрам товары не найдены.</p>
              <button type="button" className="btn btn--primary" onClick={resetFilters}>
                Показать все товары
              </button>
            </div>
          ) : (
            <div className="products-grid">
              {sorted.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </section>
      </div>

      <BundleCalculator />
    </div>
  );
}
