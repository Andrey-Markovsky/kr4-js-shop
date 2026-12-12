import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { HERO_PHOTO_ID, PRODUCTS, buildImageUrl } from '../data/products.js';
import { ProductCard } from '../components/ProductCard.jsx';
import { BundleCalculator } from '../components/BundleCalculator.jsx';
import { RecentlyViewed } from '../components/RecentlyViewed.jsx';

export function HomePage() {
  const popularProducts = PRODUCTS.filter((p) => p.isPopular);

  useEffect(() => {
    document.title = 'ShopProject — Цифровые комплекты для веб-разработчиков';
  }, []);

  const scrollToCalc = () => {
    document.getElementById('bundle-calc')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="container">
      <section className="section">
        <div className="hero">
          <div className="hero__content">
            <span className="badge badge--primary">Цифровые комплекты 2026</span>
            <h1 className="hero__title">Магазин цифровых комплектов для веб-разработчиков</h1>
            <p className="hero__lead">
              12 готовых решений: адаптивные шаблоны, дизайн-системы на CSS-переменных, доступные
              веб-формы, React-хуки и практические курсы по современной фронтенд-разработке.
            </p>
            <div className="hero__actions">
              <Link className="btn btn--primary" to="/catalog">Открыть каталог</Link>
              <Link className="btn btn--outline-primary" to="/quiz">Умный подбор</Link>
              <button type="button" className="btn btn--outline-secondary" onClick={scrollToCalc}>
                Рассчитать выгоду
              </button>
            </div>
          </div>

          <div className="hero__media">
            <picture>
              <source
                media="(min-width: 1200px)"
                type="image/webp"
                srcSet={buildImageUrl(HERO_PHOTO_ID, 1200, 'webp')}
              />
              <source
                media="(min-width: 768px)"
                type="image/webp"
                srcSet={buildImageUrl(HERO_PHOTO_ID, 800, 'webp')}
              />
              <img
                src={buildImageUrl(HERO_PHOTO_ID, 640, 'jpg')}
                alt="Рабочее пространство веб-разработчика с открытым кодом проекта ShopProject"
                width="640"
                height="400"
                className="hero__image"
              />
            </picture>
            <div className="hero__caption">
              <span>Комплект недели • Стартовый шаблон «ShopStarter UI»</span>
              <Link className="btn btn--sm btn--primary" to="/product/1">
                Смотреть карточку товара
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section pt-0">
        <div className="surface-card quiz-promo-strip">
          <div>
            <span className="badge badge--success">Подбор за 30 секунд</span>
            <h2 className="panel-heading mt-sm no-margin">Не знаете, какой комплект выбрать?</h2>
            <p className="muted-text mt-sm no-margin">
              Пройдите короткий квиз из 4 вопросов — алгоритм рассчитает процент совпадения и соберёт Топ-3 решения под ваш бюджет и уровень.
            </p>
          </div>
          <div className="header-actions">
            <Link to="/quiz" className="btn btn--primary">Запустить умный подбор</Link>
            <Link to="/compare" className="btn btn--outline-secondary">Сравнение товаров</Link>
          </div>
        </div>
      </section>

      <section className="section" id="advantages">
        <div className="section-header">
          <h2>Преимущества комплектов ShopProject</h2>
        </div>
        <div className="advantages-grid">
          <div className="advantage-card">
            <span className="badge badge--warning badge--start">Mobile First</span>
            <h3>Адаптивная вёрстка без фреймворков</h3>
            <p>Отдельный файл responsive.css с медиазапросами min-width, Flexbox и CSS Grid под экраны от 360px до 1440px.</p>
          </div>
          <div className="advantage-card">
            <span className="badge badge--success badge--start">A11y и Lighthouse</span>
            <h3>Доступность и семантика</h3>
            <p>Ссылка skip-link, видимый фокус, высокий контраст, осмысленные alt-описания и строгая иерархия заголовков.</p>
          </div>
          <div className="advantage-card">
            <span className="badge badge--primary badge--start">React и JS</span>
            <h3>Интерактивность и безопасность</h3>
            <p>Живой поиск, корзина с промокодами, сравнение, квиз-подборщик и сохранение в localStorage без innerHTML.</p>
          </div>
        </div>
      </section>

      <section className="section" id="popular">
        <div className="section-header">
          <h2>Популярные товары</h2>
          <Link className="btn btn--outline-primary" to="/catalog">Весь каталог</Link>
        </div>
        <div className="products-grid">
          {popularProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      <RecentlyViewed />

      <BundleCalculator />

      <section className="section" id="faq">
        <div className="section-header">
          <h2>Часто задаваемые вопросы</h2>
        </div>
        <div className="faq-list">
          <details className="faq-item" open>
            <summary>Чем отличаются редакции Base и Pro?</summary>
            <p>
              Базовая версия содержит исходники шаблонов и документацию. Расширенная версия Pro
              дополнительно включает закрытый Git-репозиторий, расширенные модули и поддержку.
            </p>
          </details>
          <details className="faq-item">
            <summary>Как применить промокод в корзине?</summary>
            <p>
              Добавьте комплекты в корзину, перейдите на страницу «Корзина» и введите промокод (например, STUDENT10, FIXED500, REACT20 или WELCOME25) — итоговая стоимость пересчитается автоматически.
            </p>
          </details>
          <details className="faq-item">
            <summary>Сохраняются ли корзина, сравнение и история просмотров?</summary>
            <p>
              Да, корзина, промокоды, список сравнения, история просмотренных товаров и избранное автоматически сохраняются в localStorage браузера.
            </p>
          </details>
        </div>
      </section>
    </div>
  );
}
