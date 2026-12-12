import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { PRODUCTS } from '../data/products.js';
import { BrandLogoIcon } from './SocialIcons.jsx';
import { calculateFinalPrice, formatPrice } from '../utils/productUtils.js';

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [theme, setTheme] = useState(() => localStorage.getItem('shopproject_theme') || 'light');
  const searchRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('shopproject_theme', theme);
  }, [theme]);

  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const onOutsideClick = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setSearchOpen(false);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setSearchOpen(false);
        setMenuOpen(false);
      }
    };
    document.addEventListener('click', onOutsideClick);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('click', onOutsideClick);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const normalized = query.trim().toLowerCase();
  const matches = normalized
    ? PRODUCTS.filter(
        (p) =>
          p.title.toLowerCase().includes(normalized) ||
          p.skuBase.toLowerCase().includes(normalized) ||
          p.categoryLabel.toLowerCase().includes(normalized) ||
          p.tags.some((t) => t.toLowerCase().includes(normalized))
      )
    : [];

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!normalized) return;
    if (matches.length === 1) {
      navigate(`/product/${matches[0].id}`);
    } else {
      navigate(`/catalog?q=${encodeURIComponent(query.trim())}`);
    }
    setSearchOpen(false);
  };

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const navClass = ({ isActive }) =>
    `site-nav__link ${isActive ? 'site-nav__link--active' : ''}`;

  const isProductRoute = location.pathname.startsWith('/product');

  return (
    <header className="site-header">
      <div className="container site-header__bar">
        <Link className="site-header__brand" to="/">
          <BrandLogoIcon />
          <span>ShopProject</span>
        </Link>

        <button
          type="button"
          className="nav-toggle"
          aria-expanded={menuOpen}
          aria-controls="main-nav-collapse"
          aria-label="Переключить меню навигации"
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          <span aria-hidden="true">{menuOpen ? '✕' : '☰'}</span>
        </button>

        <div id="main-nav-collapse" className={`site-header__collapse ${menuOpen ? 'is-open' : ''}`}>
          <nav aria-label="Основная навигация">
            <ul className="site-nav__list">
              <li><NavLink className={navClass} to="/" end>Главная</NavLink></li>
              <li><NavLink className={navClass} to="/catalog">Каталог</NavLink></li>
              <li>
                <Link
                  className={`site-nav__link ${isProductRoute ? 'site-nav__link--active' : ''}`}
                  to="/product/1"
                  aria-current={isProductRoute ? 'page' : undefined}
                >
                  Товар
                </Link>
              </li>
              <li><NavLink className={navClass} to="/order">Заказ</NavLink></li>
              <li><NavLink className={navClass} to="/reviews">Отзывы</NavLink></li>
              <li><NavLink className={navClass} to="/contacts">Контакты</NavLink></li>
            </ul>
          </nav>

          <form className="header-search" ref={searchRef} onSubmit={handleSearchSubmit} role="search">
            <input
              type="search"
              className="header-search__input"
              placeholder="Поиск комплекта или тега..."
              aria-label="Поиск комплекта или технологии"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setSearchOpen(true);
              }}
              onFocus={() => query.trim() && setSearchOpen(true)}
            />
            {searchOpen && normalized && (
              <div className="header-search__dropdown" aria-live="polite">
                {matches.length === 0 ? (
                  <div className="header-search__empty">
                    Ничего не найдено по запросу «{query}»
                  </div>
                ) : (
                  <ul className="header-search__list">
                    {matches.map((p) => (
                      <li key={p.id}>
                        <Link
                          to={`/product/${p.id}`}
                          className="header-search__item"
                          onClick={() => {
                            setSearchOpen(false);
                            setQuery('');
                          }}
                        >
                          <div className="header-search__title">{p.title}</div>
                          <div className="header-search__meta">
                            {p.skuBase} • {formatPrice(calculateFinalPrice(p.price, p.discountPercent))}
                          </div>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </form>

          <div className="header-actions">
            <button
              type="button"
              className="btn btn--sm btn--outline-light icon-btn theme-toggle-btn"
              onClick={toggleTheme}
              aria-pressed={theme === 'dark'}
              aria-label={theme === 'dark' ? 'Включить светлую тему' : 'Включить тёмную тему'}
              title={theme === 'dark' ? 'Светлая тема' : 'Тёмная тема'}
            >
              {theme === 'dark' ? '☀' : '☾'}
            </button>

            <NavLink
              to="/profile"
              className={({ isActive }) =>
                `btn btn--sm btn--outline-light icon-btn ${isActive ? 'btn--light-active' : ''}`
              }
              aria-label="Личный кабинет"
              title="Личный кабинет"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
            </NavLink>

            <NavLink
              to="/cart"
              className={({ isActive }) =>
                `btn btn--sm btn--primary icon-btn ${isActive ? 'btn--primary-active' : ''}`
              }
              aria-label="Корзина"
              title="Корзина"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="9" cy="21" r="1" />
                <circle cx="20" cy="21" r="1" />
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
              </svg>
            </NavLink>
          </div>
        </div>
      </div>
    </header>
  );
}