import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PRODUCTS } from '../data/products.js';
import { PROMO_CODES } from '../data/promos.js';
import { ProductCard } from '../components/ProductCard.jsx';
import { RecentlyViewed } from '../components/RecentlyViewed.jsx';
import { useStore } from '../context/StoreContext.jsx';
import { formatPrice } from '../utils/productUtils.js';

export function ProfilePage() {
  const { favorites, clearFavorites, profile, setProfile, orders, usedPromos, promoCode, showToast } = useStore();
  const [nameInput, setNameInput] = useState(profile.name);
  const [specInput, setSpecInput] = useState(profile.specialization);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    document.title = 'Личный кабинет — ShopProject';
  }, []);

  const initials = profile.name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('') || 'СП';

  const favoriteProducts = PRODUCTS.filter((p) => favorites.includes(p.id));

  const handleSave = (e) => {
    e.preventDefault();
    if (!nameInput.trim()) return;
    setProfile({ name: nameInput.trim(), specialization: specInput.trim() });
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const handleCopyCode = (code) => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(code).catch(() => {});
    }
    showToast(`Промокод ${code} скопирован! Введите его в корзине.`, {
      to: '/cart',
      label: 'В корзину'
    });
  };

  return (
    <div className="container">
      <nav className="breadcrumbs" aria-label="Хлебные крошки">
        <Link to="/">Главная</Link>
        <span className="breadcrumbs__sep" aria-hidden="true">/</span>
        <span>Личный кабинет</span>
      </nav>

      <div className="profile-layout">
        <section className="surface-card" aria-labelledby="profile-title">
          <div className="profile-card__head">
            <div className="avatar-circle" aria-hidden="true">{initials}</div>
            <div>
              <h1 id="profile-title" className="profile-card__name">{profile.name}</h1>
              <p className="profile-card__role">Личный кабинет покупателя</p>
            </div>
          </div>

          <p className="muted-text profile-card__bio">
            Интересы: {profile.specialization}
          </p>

          <hr className="divider" />

          <h2 className="subheading">Настройки профиля</h2>
          <form className="order-form" onSubmit={handleSave}>
            <div className="order-form__field order-form__field--wide">
              <label className="order-form__label" htmlFor="prof-name">Имя</label>
              <input
                id="prof-name"
                className="order-form__input"
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                required
              />
            </div>
            <div className="order-form__field order-form__field--wide">
              <label className="order-form__label" htmlFor="prof-spec">Направления разработки</label>
              <input
                id="prof-spec"
                className="order-form__input"
                type="text"
                value={specInput}
                onChange={(e) => setSpecInput(e.target.value)}
              />
            </div>
            <div className="order-form__field--wide">
              <button type="submit" className="btn btn--primary btn--full">
                Сохранить изменения
              </button>
            </div>
          </form>

          {saved && (
            <div className="alert alert--success mt-md" role="status">
              Настройки профиля сохранены в localStorage.
            </div>
          )}
        </section>

        <div className="stack-lg">
          <section className="surface-card" aria-labelledby="my-promos-heading">
            <div className="page-header">
              <div>
                <h2 id="my-promos-heading" className="no-margin">Мои промокоды</h2>
                <p className="muted-text profile-card__role">
                  Вводятся в корзине для пересчёта итоговой стоимости
                </p>
              </div>
              <Link to="/cart" className="btn btn--sm btn--primary">Открыть корзину</Link>
            </div>

            <div className="promo-grid">
              {PROMO_CODES.map((item) => {
                const used = item.oneTime && usedPromos.includes(item.code);
                const active = promoCode === item.code;
                return (
                  <div key={item.code} className={`promo-card ${active ? 'is-active' : ''}`}>
                    <div className="promo-card__top">
                      <strong className="promo-card__code">{item.code}</strong>
                      <span className={`badge badge--${used ? 'secondary' : active ? 'success' : 'primary'}`}>
                        {used ? 'Использован' : active ? 'В корзине' : item.title}
                      </span>
                    </div>
                    <p className="promo-card__desc">{item.description}</p>
                    <button
                      type="button"
                      className="btn btn--sm btn--outline-secondary"
                      disabled={used}
                      onClick={() => handleCopyCode(item.code)}
                    >
                      Скопировать код
                    </button>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="surface-card" aria-labelledby="fav-heading">
            <div className="page-header">
              <div>
                <h2 id="fav-heading" className="no-margin">Избранные комплекты</h2>
                <p className="muted-text profile-card__role">
                  Сохранённые товары для быстрого доступа
                </p>
              </div>
              <div className="header-actions">
                <Link to="/catalog" className="btn btn--sm btn--outline-primary">В каталог</Link>
                {favoriteProducts.length > 0 && (
                  <button type="button" className="btn btn--sm btn--outline-danger" onClick={clearFavorites}>
                    Очистить список
                  </button>
                )}
              </div>
            </div>

            {favoriteProducts.length === 0 ? (
              <div className="alert alert--info">
                Список избранного пуст. Нажмите на значок сердечка ♥ на карточке любого товара.
              </div>
            ) : (
              <div className="favorites-grid">
                {favoriteProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </section>

          <section className="surface-card" aria-labelledby="orders-heading">
            <h2 id="orders-heading" className="panel-heading">История оформленных заявок</h2>
            {orders.length === 0 ? (
              <p className="muted-text no-margin">
                Вы ещё не отправляли заявок. После оформления заказа история появится здесь.
              </p>
            ) : (
              <div className="specs-box">
                {orders.map((ord) => (
                  <div key={ord.id} className="specs-box__row">
                    <span>
                      <strong>{ord.id}</strong> • {ord.productTitle} ({ord.createdAt})
                    </span>
                    <strong>{ord.total !== null ? formatPrice(ord.total) : 'Заявка'}</strong>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>

      <RecentlyViewed showEmpty={true} />
    </div>
  );
}
