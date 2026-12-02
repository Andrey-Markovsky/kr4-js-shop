import React, { useState } from 'react';
import { PRODUCTS } from '../data/products.js';
import { useStore } from '../context/StoreContext.jsx';

const STEPS = [
  { num: 1, title: 'Товар' },
  { num: 2, title: 'Оценка' },
  { num: 3, title: 'Отзыв' }
];

export function ReviewWizard({ defaultProductId = 1, onPublish }) {
  const { profile, showToast } = useStore();
  const [step, setStep] = useState(1);
  const [productId, setProductId] = useState(Number(defaultProductId) || 1);
  const [edition, setEdition] = useState('Base');
  const [rating, setRating] = useState(5);
  const [pros, setPros] = useState('');
  const [cons, setCons] = useState('');
  const [author, setAuthor] = useState(profile?.name || '');
  const [text, setText] = useState('');
  const [errors, setErrors] = useState({});
  const [done, setDone] = useState(false);

  const selectedProduct = PRODUCTS.find((p) => p.id === Number(productId)) || PRODUCTS[0];

  const validateStep = (targetStep) => {
    const next = {};
    if (targetStep === 2) {
      if (rating < 1 || rating > 5) next.rating = 'Выберите оценку от 1 до 5.';
      if (pros.trim().length < 3) next.pros = 'Укажите хотя бы одно достоинство (от 3 символов).';
    }
    if (targetStep === 3) {
      if (author.trim().length < 2) next.author = 'Введите имя (минимум 2 символа).';
      if (text.trim().length < 10) next.text = 'Напишите развёрнутый отзыв (минимум 10 символов).';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleNext = () => {
    if (step === 1) {
      setErrors({});
      setStep(2);
      return;
    }
    if (step === 2 && validateStep(2)) {
      setStep(3);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validateStep(3)) return;

    const newReview = {
      id: `usr-${Date.now()}`,
      productId: Number(productId),
      edition,
      author: author.trim(),
      rating,
      pros: pros.trim(),
      cons: cons.trim() || 'Не обнаружены',
      text: text.trim(),
      date: new Date().toLocaleDateString('ru-RU'),
      helpful: 0,
      isUser: true
    };

    onPublish(newReview);
    showToast('Отзыв успешно опубликован!');
    setDone(true);
  };

  const resetWizard = () => {
    setStep(1);
    setRating(5);
    setPros('');
    setCons('');
    setText('');
    setErrors({});
    setDone(false);
  };

  return (
    <div className="surface-card wizard-card">
      <div className="wizard-card__head">
        <h2 className="panel-heading no-margin">Мастер отзывов</h2>
        <p className="muted-text wizard-card__sub">
          Оставьте отзыв в 3 простых шага — он сразу появится в ленте
        </p>
      </div>

      {/* Индикатор шагов мастера */}
      <ol className="wizard-steps" aria-label="Шаги мастера отзывов">
        {STEPS.map((item) => (
          <li
            key={item.num}
            className={`wizard-step ${step === item.num ? 'is-current' : ''} ${
              step > item.num || done ? 'is-done' : ''
            }`}
            aria-current={step === item.num && !done ? 'step' : undefined}
          >
            <span className="wizard-step__num">{item.num}</span>
            <span className="wizard-step__title">{item.title}</span>
          </li>
        ))}
      </ol>

      {done ? (
        <div className="stack-lg">
          <div className="alert alert--success" role="status">
            <strong>Спасибо! Ваш отзыв добавлен.</strong>
            <p className="no-margin mt-md">
              Отзыв на комплект «{selectedProduct.title}» сохранён в localStorage и уже виден в общей ленте.
            </p>
          </div>
          <button type="button" className="btn btn--primary" onClick={resetWizard}>
            Написать ещё один отзыв
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate>
          {step === 1 && (
            <div className="order-form">
              <div className="order-form__field order-form__field--wide">
                <label className="order-form__label" htmlFor="wiz-product">
                  1. Выберите комплект *
                </label>
                <select
                  id="wiz-product"
                  className="order-form__select"
                  value={productId}
                  onChange={(e) => setProductId(Number(e.target.value))}
                >
                  {PRODUCTS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.shortName} — {p.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="order-form__field order-form__field--wide">
                <span className="order-form__label">Редакция комплекта</span>
                <div className="header-actions" role="group" aria-label="Редакция комплекта">
                  <button
                    type="button"
                    className={`btn btn--sm ${edition === 'Base' ? 'btn--primary' : 'btn--outline-secondary'}`}
                    onClick={() => setEdition('Base')}
                  >
                    Base
                  </button>
                  <button
                    type="button"
                    className={`btn btn--sm ${edition === 'Pro' ? 'btn--primary' : 'btn--outline-secondary'}`}
                    onClick={() => setEdition('Pro')}
                  >
                    Pro
                  </button>
                </div>
              </div>

              <div className="order-form__field--wide wizard-actions">
                <button type="button" className="btn btn--primary btn--full" onClick={handleNext}>
                  Далее: Оценка и плюсы →
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="order-form">
              <div className="order-form__field order-form__field--wide">
                <span className="order-form__label">2. Ваша оценка *</span>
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
                  <strong>{rating} / 5</strong>
                </div>
              </div>

              <div className="order-form__field order-form__field--wide">
                <label className="order-form__label" htmlFor="wiz-pros">Достоинства *</label>
                <input
                  id="wiz-pros"
                  className="order-form__input"
                  type="text"
                  placeholder="Например: чистый код, отличная адаптивность"
                  value={pros}
                  onChange={(e) => setPros(e.target.value)}
                  aria-invalid={Boolean(errors.pros)}
                  aria-describedby={errors.pros ? 'wiz-pros-err' : undefined}
                />
                {errors.pros && <p id="wiz-pros-err" className="form-error" role="alert">{errors.pros}</p>}
              </div>

              <div className="order-form__field order-form__field--wide">
                <label className="order-form__label" htmlFor="wiz-cons">Недостатки (необязательно)</label>
                <input
                  id="wiz-cons"
                  className="order-form__input"
                  type="text"
                  placeholder="Если замечаний нет — оставьте пустым"
                  value={cons}
                  onChange={(e) => setCons(e.target.value)}
                />
              </div>

              <div className="order-form__field--wide wizard-actions">
                <button type="button" className="btn btn--outline-secondary" onClick={() => setStep(1)}>
                  ← Назад
                </button>
                <button type="button" className="btn btn--primary" onClick={handleNext}>
                  Далее: Текст отзыва →
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="order-form">
              <div className="order-form__field order-form__field--wide">
                <label className="order-form__label" htmlFor="wiz-author">3. Ваше имя *</label>
                <input
                  id="wiz-author"
                  className="order-form__input"
                  type="text"
                  placeholder="Андрей Марковский"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  aria-invalid={Boolean(errors.author)}
                  aria-describedby={errors.author ? 'wiz-author-err' : undefined}
                />
                {errors.author && <p id="wiz-author-err" className="form-error" role="alert">{errors.author}</p>}
              </div>

              <div className="order-form__field order-form__field--wide">
                <label className="order-form__label" htmlFor="wiz-text">Текст отзыва *</label>
                <textarea
                  id="wiz-text"
                  className="order-form__textarea"
                  placeholder="Расскажите подробнее об использовании комплекта..."
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  aria-invalid={Boolean(errors.text)}
                  aria-describedby={errors.text ? 'wiz-text-err' : undefined}
                />
                {errors.text && <p id="wiz-text-err" className="form-error" role="alert">{errors.text}</p>}
              </div>

              <div className="order-form__field--wide wizard-preview">
                <div className="wizard-preview__label">Предпросмотр публикации:</div>
                <div>
                  <strong>{selectedProduct.title}</strong> ({edition}) •{' '}
                  <span className="review-card__stars">{'★'.repeat(rating)}</span>
                </div>
                <div className="muted-text">Плюсы: {pros}</div>
              </div>

              <div className="order-form__field--wide wizard-actions">
                <button type="button" className="btn btn--outline-secondary" onClick={() => setStep(2)}>
                  ← Назад
                </button>
                <button type="submit" className="btn btn--success">
                  Опубликовать отзыв
                </button>
              </div>
            </div>
          )}
        </form>
      )}
    </div>
  );
}