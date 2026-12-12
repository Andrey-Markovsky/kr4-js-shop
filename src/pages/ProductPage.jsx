import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { PRODUCTS, buildImageUrl, createFallbackCoverSvg } from '../data/products.js';
import { ResponsiveImage } from '../components/ResponsiveImage.jsx';
import { FavoriteButton } from '../components/FavoriteButton.jsx';
import { RecentlyViewed } from '../components/RecentlyViewed.jsx';
import { useStore } from '../context/StoreContext.jsx';
import { calculateFinalPrice, formatPrice, getProductStatus } from '../utils/productUtils.js';

export function ProductPage() {
  const { id } = useParams();
  const { addToCart, openQuickOrder, compareIds, toggleCompare, recordProductView } = useStore();
  const product = PRODUCTS.find((p) => String(p.id) === String(id)) || PRODUCTS[0];

  const [activePhoto, setActivePhoto] = useState(product.photoId);
  const [edition, setEdition] = useState('base');
  const [justAdded, setJustAdded] = useState(false);

  const inCompare = compareIds.includes(product.id);

  useEffect(() => {
    setActivePhoto(product.photoId);
    setEdition('base');
    setJustAdded(false);
    document.title = `${product.title} — ShopProject`;
    recordProductView(product.id);
  }, [product.id, product.photoId, product.title, recordProductView]);

  const rawPrice = edition === 'pro' ? product.pricePro : product.price;
  const finalPrice = calculateFinalPrice(rawPrice, product.discountPercent);
  const baseFinal = calculateFinalPrice(product.price, product.discountPercent);
  const proFinal = calculateFinalPrice(product.pricePro, product.discountPercent);
  const currentSku = edition === 'pro' ? product.skuPro : product.skuBase;

  const scrollToComparison = () => {
    document.getElementById('comparison')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleAdd = () => {
    const ok = addToCart(product.id, edition);
    if (ok) {
      setJustAdded(true);
      setTimeout(() => setJustAdded(false), 1800);
    }
  };

  return (
    <div className="container">
      <nav className="breadcrumbs" aria-label="Хлебные крошки">
        <Link to="/">Главная</Link>
        <span className="breadcrumbs__sep" aria-hidden="true">/</span>
        <Link to="/catalog">Каталог</Link>
        <span className="breadcrumbs__sep" aria-hidden="true">/</span>
        <span>{product.title}</span>
      </nav>

      <nav className="surface-card product-switcher" aria-label="Быстрый выбор комплекта">
        <span className="product-switcher__label">Все комплекты каталога:</span>
        <div className="product-switcher__pills">
          {PRODUCTS.map((item) => (
            <Link
              key={item.id}
              to={`/product/${item.id}`}
              className={`switcher-pill ${item.id === product.id ? 'is-active' : ''}`}
            >
              {item.shortName}
            </Link>
          ))}
        </div>
      </nav>

      <section className="section pt-0">
        <h1>{product.h1}</h1>

        <article className="surface-card product-detail">
          <div>
            <ResponsiveImage
              photoId={activePhoto}
              alt={product.imageAlt}
              fallbackTitle={product.title}
              fallbackSku={currentSku}
              className="product-detail__main-img"
              sizes="(max-width: 899px) 100vw, 45vw"
              lazy={false}
            />

            <div className="product-detail__thumbs" role="group" aria-label="Миниатюры галереи">
              {product.thumbs.map((thumbId, idx) => (
                <button
                  key={`${product.id}-${thumbId}-${idx}`}
                  type="button"
                  className={`thumb-btn ${activePhoto === thumbId ? 'is-active' : ''}`}
                  onClick={() => setActivePhoto(thumbId)}
                  aria-label={`Показать скриншот ${idx + 1} для ${product.title}`}
                >
                  <img
                    src={buildImageUrl(thumbId, 320, 'webp')}
                    alt={`Превью ${idx + 1} — ${product.title}`}
                    width="180"
                    height="112"
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.src = createFallbackCoverSvg(currentSku, `Превью ${idx + 1}`);
                    }}
                  />
                </button>
              ))}
            </div>

            <div className="tag-list" aria-label="Используемые технологии">
              {product.tags.map((tag) => (
                <span key={tag} className="tag-chip">{tag}</span>
              ))}
            </div>
          </div>

          <div className="product-detail__info">
            <div className="header-actions">
              <span className={`badge badge--${product.badgeVariant}`}>{product.badge}</span>
              <span className="badge badge--secondary">{product.categoryLabel}</span>
            </div>

            <p className="product-card__meta product-detail__meta">
              Артикул: <strong>{currentSku}</strong> • ★ {product.rating.toFixed(1)} ({product.reviewsCount} отз.) •{' '}
              <span className={product.isAvailable ? 'product-card__status' : 'product-card__status--out'}>
                {getProductStatus(product)}
              </span>
            </p>

            {!product.isAvailable && (
              <div className="alert alert--info">
                Релиз v2.0 готовится к выходу. Вы можете оформить предзаказ, чтобы получить ссылку сразу после публикации.
              </div>
            )}

            <p className="no-margin">{product.description}</p>

            <div>
              <h2 className="subheading">Что входит в комплект:</h2>
              <ul className="feature-list">
                {product.features.map((feat) => (
                  <li key={feat}>{feat}</li>
                ))}
              </ul>
            </div>

            <div className="specs-box">
              <div className="specs-box__row">
                <span>Версия релиза:</span>
                <strong>{product.version}</strong>
              </div>
              <div className="specs-box__row">
                <span>Формат файлов:</span>
                <strong>{product.format}</strong>
              </div>
              <div className="specs-box__row">
                <span>Получение:</span>
                <strong>Мгновенная ссылка после заявки</strong>
              </div>
            </div>

            <fieldset className="edition-fieldset">
              <legend className="edition-fieldset__legend">Редакция комплекта</legend>
              <label className="filter-option">
                <input
                  type="radio"
                  name="product-edition"
                  value="base"
                  checked={edition === 'base'}
                  onChange={() => setEdition('base')}
                />
                <span>
                  <strong>Base</strong> — {product.modBase} ({formatPrice(baseFinal)})
                </span>
              </label>
              <label className="filter-option">
                <input
                  type="radio"
                  name="product-edition"
                  value="pro"
                  checked={edition === 'pro'}
                  onChange={() => setEdition('pro')}
                />
                <span>
                  <strong>Pro</strong> — {product.modPro} ({formatPrice(proFinal)})
                </span>
              </label>
            </fieldset>

            <div className="product-card__price-row product-detail__price">
              {product.discountPercent > 0 && (
                <span className="product-card__old-price">{formatPrice(rawPrice)}</span>
              )}
              <span>Итого: {formatPrice(finalPrice)}</span>
            </div>

            <div className="product-card__actions">
              {product.isAvailable ? (
                <>
                  <button
                    type="button"
                    className={`btn ${justAdded ? 'btn--success' : 'btn--primary'}`}
                    onClick={handleAdd}
                  >
                    {justAdded
                      ? `Добавлено (${edition.toUpperCase()})`
                      : `Добавить в корзину (${edition.toUpperCase()})`}
                  </button>
                  <button
                    type="button"
                    className="btn btn--outline-primary"
                    onClick={() => openQuickOrder(`${product.title} (${edition.toUpperCase()})`)}
                  >
                    Быстрый заказ
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  className="btn btn--primary"
                  onClick={() => openQuickOrder(`${product.title} (${edition.toUpperCase()} — предзаказ)`)}
                >
                  Оформить предзаказ ({edition.toUpperCase()})
                </button>
              )}
              <button
                type="button"
                className={`btn ${inCompare ? 'btn--success' : 'btn--outline-secondary'}`}
                aria-pressed={inCompare}
                onClick={() => toggleCompare(product.id)}
              >
                {inCompare ? 'В сравнении' : 'Сравнить'}
              </button>
              <button
                type="button"
                className="btn btn--outline-secondary"
                onClick={scrollToComparison}
              >
                Base и Pro
              </button>
              <FavoriteButton productId={product.id} productTitle={product.title} />
            </div>
          </div>
        </article>
      </section>

      <section className="section" id="comparison">
        <h2>Характеристики и сравнение комплектаций</h2>
        <div className="table-wrapper">
          <table className="product-table">
            <caption>Сравнение редакций Base и Pro: {product.title}</caption>
            <thead>
              <tr>
                <th scope="col">Параметр</th>
                <th scope="col">Базовая версия (Base)</th>
                <th scope="col">Расширенная версия (Pro)</th>
                <th scope="col">Примечание</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">Артикул</th>
                <td data-label="Base">{product.skuBase}</td>
                <td data-label="Pro">{product.skuPro}</td>
                <td data-label="Примечание">Код каталога ShopProject</td>
              </tr>
              <tr>
                <th scope="row">Состав пакета</th>
                <td data-label="Base">{product.modBase}</td>
                <td data-label="Pro">{product.modPro}</td>
                <td data-label="Примечание">Подходит для КР №1–5</td>
              </tr>
              <tr>
                <th scope="row">Формат поставки</th>
                <td data-label="Base">Цифровой ZIP-архив</td>
                <td data-label="Pro">ZIP + закрытый Git-репозиторий</td>
                <td data-label="Примечание">Мгновенный доступ</td>
              </tr>
              <tr>
                <th scope="row">Поддержка</th>
                <td data-label="Base">По электронной почте</td>
                <td data-label="Pro">Приоритетная + код-ревью</td>
                <td data-label="Примечание">Ежедневно 09:00–21:00</td>
              </tr>
              <tr>
                <th scope="row">Обновления</th>
                <td data-label="Base">6 месяцев</td>
                <td data-label="Pro">12 месяцев</td>
                <td data-label="Примечание">Бесплатные патчи</td>
              </tr>
              <tr>
                <th scope="row">Стоимость</th>
                <td data-label="Base">{formatPrice(baseFinal)}</td>
                <td data-label="Pro">{formatPrice(proFinal)}</td>
                <td data-label="Примечание">С учётом действующей скидки</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <RecentlyViewed excludeId={product.id} title="Вы недавно смотрели" />
    </div>
  );
}
