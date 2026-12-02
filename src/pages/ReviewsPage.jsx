import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PRODUCTS } from '../data/products.js';
import {
  INITIAL_REVIEWS,
  loadHelpfulIds,
  loadUserReviews,
  saveHelpfulIds,
  saveUserReviews
} from '../data/reviewsData.js';
import { ReviewWizard } from '../components/ReviewWizard.jsx';
import { useStore } from '../context/StoreContext.jsx';

export function ReviewsPage() {
  const { showToast } = useStore();
  const [userReviews, setUserReviews] = useState(loadUserReviews);
  const [helpfulIds, setHelpfulIds] = useState(loadHelpfulIds);
  const [filterProduct, setFilterProduct] = useState('all');
  const [filterRating, setFilterRating] = useState('all');
  const [sortBy, setSortBy] = useState('newest');

  useEffect(() => {
    document.title = 'Отзывы покупателей и Мастер отзывов — ShopProject';
  }, []);

  useEffect(() => {
    saveUserReviews(userReviews);
  }, [userReviews]);

  useEffect(() => {
    saveHelpfulIds(helpfulIds);
  }, [helpfulIds]);

  const allReviews = [...userReviews, ...INITIAL_REVIEWS].map((rev) => ({
    ...rev,
    helpfulTotal: rev.helpful + (helpfulIds.includes(rev.id) ? 1 : 0)
  }));

  const avgRating = (
    allReviews.reduce((sum, r) => sum + r.rating, 0) / Math.max(allReviews.length, 1)
  ).toFixed(1);

  const ratingCounts = [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: allReviews.filter((r) => r.rating === star).length
  }));

  const filtered = allReviews.filter((rev) => {
    if (filterProduct !== 'all' && String(rev.productId) !== filterProduct) return false;
    if (filterRating === '5' && rev.rating !== 5) return false;
    if (filterRating === '4' && rev.rating !== 4) return false;
    if (filterRating === 'low' && rev.rating > 3) return false;
    return true;
  });

  const sorted = [...filtered].sort((a, b) => {
    if (sortBy === 'rating-desc') return b.rating - a.rating;
    if (sortBy === 'helpful') return b.helpfulTotal - a.helpfulTotal;
    return 0;
  });

  const handlePublish = (newReview) => {
    setUserReviews((prev) => [newReview, ...prev]);
  };

  const handleDelete = (reviewId) => {
    setUserReviews((prev) => prev.filter((r) => r.id !== reviewId));
    showToast('Отзыв удалён');
  };

  const toggleHelpful = (reviewId) => {
    setHelpfulIds((prev) =>
      prev.includes(reviewId) ? prev.filter((id) => id !== reviewId) : [...prev, reviewId]
    );
  };

  return (
    <div className="container">
      <nav className="breadcrumbs" aria-label="Хлебные крошки">
        <Link to="/">Главная</Link>
        <span className="breadcrumbs__sep" aria-hidden="true">/</span>
        <span>Отзывы</span>
      </nav>

      <div className="page-header">
        <h1>Отзывы покупателей и Мастер отзывов</h1>
      </div>

      {/* Сводная панель рейтинга */}
      <section className="surface-card reviews-summary mb-md" aria-label="Общая статистика отзывов">
        <div className="reviews-summary__score">
          <div className="reviews-summary__big">{avgRating}</div>
          <div className="review-card__stars" aria-hidden="true">★★★★★</div>
          <div className="muted-text">Всего отзывов: <strong>{allReviews.length}</strong></div>
        </div>

        <div className="reviews-summary__bars">
          {ratingCounts.map(({ star, count }) => {
            const ratio = allReviews.length > 0 ? count / allReviews.length : 0;
            return (
              <div key={star} className="rating-bar-row">
                <span className="rating-bar-row__label">{star} ★</span>
                <div className="calc-bar-track">
                  <div
                    className="calc-bar-fill calc-bar-fill--bundle"
                    style={{ transform: `scaleX(${Math.max(ratio, count > 0 ? 0.04 : 0)})` }}
                  />
                </div>
                <span className="rating-bar-row__count">{count}</span>
              </div>
            );
          })}
        </div>
      </section>

      <div className="reviews-layout">
        {/* Левая колонка: фильтры и сами отзывы */}
        <section aria-label="Список отзывов">
          <div className="surface-card reviews-filters mb-md">
            <div className="order-form__field">
              <label className="order-form__label" htmlFor="rev-filter-prod">Комплект</label>
              <select
                id="rev-filter-prod"
                className="order-form__select"
                value={filterProduct}
                onChange={(e) => setFilterProduct(e.target.value)}
              >
                <option value="all">Все 12 комплектов</option>
                {PRODUCTS.map((p) => (
                  <option key={p.id} value={String(p.id)}>{p.shortName}</option>
                ))}
              </select>
            </div>

            <div className="order-form__field">
              <label className="order-form__label" htmlFor="rev-filter-rate">Оценка</label>
              <select
                id="rev-filter-rate"
                className="order-form__select"
                value={filterRating}
                onChange={(e) => setFilterRating(e.target.value)}
              >
                <option value="all">Любая</option>
                <option value="5">Только 5 ★</option>
                <option value="4">Только 4 ★</option>
                <option value="low">3 ★ и ниже</option>
              </select>
            </div>

            <div className="order-form__field">
              <label className="order-form__label" htmlFor="rev-sort">Сортировка</label>
              <select
                id="rev-sort"
                className="order-form__select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="newest">Сначала новые</option>
                <option value="rating-desc">По рейтингу</option>
                <option value="helpful">По полезности</option>
              </select>
            </div>
          </div>

          {sorted.length === 0 ? (
            <div className="surface-card">
              <p className="mt-0">По выбранному фильтру отзывов пока нет. Станьте первым в Мастере отзывов!</p>
              <button
                type="button"
                className="btn btn--outline-primary"
                onClick={() => {
                  setFilterProduct('all');
                  setFilterRating('all');
                }}
              >
                Показать все отзывы
              </button>
            </div>
          ) : (
            <div className="reviews-list">
              {sorted.map((review) => {
                const prod = PRODUCTS.find((p) => p.id === review.productId);
                const liked = helpfulIds.includes(review.id);
                return (
                  <article key={review.id} className="surface-card review-card">
                    <div className="review-card__head">
                      <div>
                        <strong>{review.author}</strong>
                        <span className="review-card__date"> • {review.date}</span>
                      </div>
                      <div className="review-card__stars" aria-label={`Оценка ${review.rating} из 5`}>
                        {'★'.repeat(review.rating)}
                        {'☆'.repeat(5 - review.rating)}
                      </div>
                    </div>

                    {prod && (
                      <div className="review-card__product">
                        <Link to={`/product/${prod.id}`}>{prod.title}</Link>
                        <span className="badge badge--secondary">{review.edition}</span>
                      </div>
                    )}

                    <p className="review-card__text">{review.text}</p>

                    <div className="review-card__details">
                      <div><strong className="text-success">Плюсы:</strong> {review.pros}</div>
                      <div><strong className="muted-text">Минусы:</strong> {review.cons}</div>
                    </div>

                    <div className="header-actions">
                      <button
                        type="button"
                        className={`btn btn--sm ${liked ? 'btn--primary' : 'btn--outline-secondary'}`}
                        aria-pressed={liked}
                        onClick={() => toggleHelpful(review.id)}
                      >
                        Полезно ({review.helpfulTotal})
                      </button>
                      {review.isUser && (
                        <button
                          type="button"
                          className="btn btn--sm btn--outline-danger"
                          onClick={() => handleDelete(review.id)}
                        >
                          Удалить свой отзыв
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Правая колонка: Мастер отзывов */}
        <aside aria-label="Мастер добавления отзыва">
          <ReviewWizard onPublish={handlePublish} />
        </aside>
      </div>
    </div>
  );
}