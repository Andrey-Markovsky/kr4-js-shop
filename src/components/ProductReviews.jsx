import { ProductReviews } from '../components/ProductReviews.jsx';
import React, { useEffect, useState } from 'react';
import { useStore } from '../context/StoreContext.jsx';

const REVIEWS_KEY = 'shopproject_reviews';

const DEFAULT_REVIEWS = {
  1: [
    {
      id: 'def-1-1',
      author: 'Дмитрий К.',
      rating: 5,
      date: '18.11.2026',
      text: 'Отличная структура БЭМ и чистые CSS-переменные. Сэкономил кучу времени на старте проекта.'
    },
    {
      id: 'def-1-2',
      author: 'Мария С.',
      rating: 5,
      date: '25.11.2026',
      text: 'Все 5 страниц аккуратно адаптируются на телефоне, навигация и формы работают без правок.'
    }
  ],
  2: [
    {
      id: 'def-2-1',
      author: 'Артём В.',
      rating: 5,
      date: '20.11.2026',
      text: 'Токены в :root реально удобные — переключил палитру под тёмную тему за пять минут.'
    }
  ],
  3: [
    {
      id: 'def-3-1',
      author: 'Елена П.',
      rating: 5,
      date: '27.11.2026',
      text: 'Нативный <dialog> с валидацией и aria-invalid прошёл аудит Lighthouse на 100 баллов.'
    }
  ]
};

function getInitialReviews(product) {
  if (DEFAULT_REVIEWS[product.id]) return DEFAULT_REVIEWS[product.id];
  return [
    {
      id: `def-${product.id}-1`,
      author: 'Иван Н.',
      rating: 5,
      date: '22.11.2026',
      text: `Комплект «${product.title}» хорошо структурирован, код легко читается и без проблем адаптируется под учебные задачи.`
    },
    {
      id: `def-${product.id}-2`,
      author: 'Ольга Т.',
      rating: 4,
      date: '29.11.2026',
      text: 'Понятная документация и продуманная доступность. Редакция Pro полностью оправдала себя.'
    }
  ];
}

function loadUserReviews() {
  try {
    const raw = localStorage.getItem(REVIEWS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function ProductReviews({ product }) {
  const { profile, showToast } = useStore();
  const [userReviewsMap, setUserReviewsMap] = useState(loadUserReviews);
  const [author, setAuthor] = useState(profile?.name || '');
  const [rating, setRating] = useState(5);
  const [text, setText] = useState('');
  const [errors, setErrors] = useState({});

  useEffect(() => {
    localStorage.setItem(REVIEWS_KEY, JSON.stringify(userReviewsMap));
  }, [userReviewsMap]);

  useEffect(() => {
    setErrors({});
    setText('');
    setRating(5);
  }, [product.id]);

  const userReviews = userReviewsMap[product.id] || [];
  const allReviews = [...userReviews, ...getInitialReviews(product)];

  const averageRating = (
    allReviews.reduce((sum, item) => sum + item.rating, 0) / allReviews.length
  ).toFixed(1);

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (author.trim().length < 2) nextErrors.author = 'Введите имя (минимум 2 символа).';
    if (text.trim().length < 5) nextErrors.text = 'Напишите отзыв (минимум 5 символов).';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const newReview = {
      id: `usr-${Date.now()}`,
      author: author.trim(),
      rating,
      date: new Date().toLocaleDateString('ru-RU'),
      text: text.trim(),
      isUser: true
    };

    setUserReviewsMap((prev) => ({
      ...prev,
      [product.id]: [newReview, ...(prev[product.id] || [])]
    }));

    setText('');
    setRating(5);
    showToast('Отзыв опубликован и сохранён!');
  };

  const handleDelete = (reviewId) => {
    setUserReviewsMap((prev) => ({
      ...prev,
      [product.id]: (prev[product.id] || []).filter((item) => item.id !== reviewId)
    }));
    showToast('Отзыв удалён');
  };

  return (
    <section className="section" id="reviews" aria-labelledby="reviews-heading">
      <div className="section-header">
        <div>
          <h2 id="reviews-heading">Отзывы о комплекте</h2>
          <p className="muted-text no-margin">
            Средняя оценка: <strong>★ {averageRating}</strong> • Всего отзывов: <strong>{allReviews.length}</strong>
          </p>
        </div>
      </div>

      <div className="reviews-layout">
        <div className="reviews-list">
          {allReviews.map((review) => (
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
              <p className="review-card__text">{review.text}</p>
              {review.isUser && (
                <button
                  type="button"
                  className="btn btn--sm btn--outline-danger"
                  onClick={() => handleDelete(review.id)}
                >
                  Удалить отзыв
                </button>
              )}
            </article>
          ))}
        </div>

        <div className="surface-card">
          <h3 className="subheading">Оставить отзыв</h3>
          <form className="order-form" onSubmit={handleSubmit} noValidate>
            <div className="order-form__field order-form__field--wide">
              <label className="order-form__label" htmlFor="rev-author">Ваше имя *</label>
              <input
                id="rev-author"
                className="order-form__input"
                type="text"
                placeholder="Иван"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                aria-invalid={Boolean(errors.author)}
                aria-describedby={errors.author ? 'rev-author-err' : undefined}
                required
              />
              {errors.author && <p id="rev-author-err" className="form-error" role="alert">{errors.author}</p>}
            </div>

            <div className="order-form__field order-form__field--wide">
              <span className="order-form__label">Оценка *</span>
              <div className="star-picker" role="group" aria-label="Выберите оценку от 1 до 5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    className={`star-picker__btn ${star <= rating ? 'is-active' : ''}`}
                    onClick={() => setRating(star)}
                    aria-pressed={star === rating}
                    aria-label={`Оценка ${star} из 5`}
                  >
                    ★
                  </button>
                ))}
                <span className="muted-text">{rating} / 5</span>
              </div>
            </div>

            <div className="order-form__field order-form__field--wide">
              <label className="order-form__label" htmlFor="rev-text">Текст отзыва *</label>
              <textarea
                id="rev-text"
                className="order-form__textarea"
                placeholder="Поделитесь впечатлением о комплекте..."
                value={text}
                onChange={(e) => setText(e.target.value)}
                aria-invalid={Boolean(errors.text)}
                aria-describedby={errors.text ? 'rev-text-err' : undefined}
                required
              />
              {errors.text && <p id="rev-text-err" className="form-error" role="alert">{errors.text}</p>}
            </div>

            <div className="order-form__field--wide">
              <button type="submit" className="btn btn--primary btn--full">
                Опубликовать отзыв
              </button>
            </div>
          </form>
        </div>
        <ProductReviews product={product} />
      </div>
    </section>
  );
}