import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PRODUCTS } from '../data/products.js';
import { ResponsiveImage } from '../components/ResponsiveImage.jsx';
import { useStore } from '../context/StoreContext.jsx';
import { calculateFinalPrice, formatPrice } from '../utils/productUtils.js';

const QUIZ_STORAGE_KEY = 'shopproject_quiz_answers';

const QUESTIONS = [
  {
    id: 'goal',
    title: '1. Какая у вас главная задача сейчас?',
    options: [
      { value: 'layout', label: 'Адаптивная вёрстка, сетки Grid/Flex и готовые шаблоны', desc: 'Для быстрого запуска страниц и адаптации под смартфоны' },
      { value: 'react', label: 'Интерактивность, формы, таблицы и хуки на React/JS', desc: 'Для динамических интерфейсов, валидации и работы с данными' },
      { value: 'a11y', label: 'Дизайн-система, БЭМ, анимации и доступность (A11y)', desc: 'Чтобы набрать 100 баллов в Lighthouse и навести порядок в CSS' },
      { value: 'all', label: 'Максимальный стек под все задачи и портфолио', desc: 'Комплексное решение с наибольшей экономией' }
    ]
  },
  {
    id: 'level',
    title: '2. Какой у вас текущий опыт во фронтенде?',
    options: [
      { value: 'beginner', label: 'Начинаю с нуля', desc: 'Нужны базовые шаблоны, понятные конспекты и пошаговые гайды' },
      { value: 'middle', label: 'Уверенная база HTML/CSS', desc: 'Хочу углубить JavaScript, формы, таблицы и React-хуки' },
      { value: 'pro', label: 'Делаю продвинутый проект', desc: 'Нужны готовые UI-модули, дашборды и экономия времени' }
    ]
  },
  {
    id: 'budget',
    title: '3. Комфортный бюджет на один комплект?',
    options: [
      { value: 'low', label: 'До 1 800 руб.', desc: 'Ищем самые доступные решения и акционные скидки' },
      { value: 'medium', label: 'До 3 000 руб.', desc: 'Оптимальный баланс контента и стоимости' },
      { value: 'high', label: 'Бюджет не ограничен', desc: 'Главное — максимум возможностей и выгода в наборе' }
    ]
  },
  {
    id: 'edition',
    title: '4. Какая редакция комплектов вам удобнее?',
    options: [
      { value: 'base', label: 'Редакция Base', desc: 'Исходный код, документация и шаблоны для самостоятельной работы' },
      { value: 'pro', label: 'Редакция Pro', desc: 'Расширенные модули, закрытый Git-репозиторий и приоритетная поддержка' }
    ]
  }
];

function computeRecommendations(answers) {
  const edition = answers.edition || 'base';
  const budgetLimit = answers.budget === 'low' ? 1800 : answers.budget === 'medium' ? 3000 : Infinity;

  const goalCategories = {
    layout: ['templates', 'courses'],
    react: ['components', 'courses'],
    a11y: ['styles', 'courses'],
    all: ['bundles', 'templates', 'components']
  };

  const levelPreferredIds = {
    beginner: [1, 2, 4, 5, 9],
    middle: [3, 4, 7, 8, 9, 11],
    pro: [6, 8, 11, 12]
  };

  const scored = PRODUCTS.filter((p) => p.isAvailable).map((product) => {
    let score = 20;
    const reasons = [];
    const raw = edition === 'pro' ? product.pricePro : product.price;
    const finalPrice = calculateFinalPrice(raw, product.discountPercent);

    if ((goalCategories[answers.goal] || []).includes(product.category)) {
      score += 38;
      reasons.push(`Точное попадание по цели («${product.categoryLabel}»)`);
    }

    if (answers.goal === 'all' && product.id === 12) {
      score += 20;
      reasons.push('Включает все 11 комплектов каталога с максимальной выгодой');
    }

    if ((levelPreferredIds[answers.level] || []).includes(product.id)) {
      score += 22;
      reasons.push('Соответствует вашему уровню подготовки');
    }

    if (finalPrice <= budgetLimit) {
      score += 18;
      reasons.push(
        budgetLimit === Infinity
          ? 'Оптимальное наполнение без ограничений по бюджету'
          : `Укладывается в бюджет (${formatPrice(finalPrice)})`
      );
    } else if (finalPrice <= budgetLimit + 700) {
      score += 8;
    }

    if (product.discountPercent > 0) {
      score += 6;
      reasons.push(`Действует акционная скидка −${product.discountPercent}%`);
    }

    if (product.rating >= 4.9) {
      score += 4;
      reasons.push(`Высокий рейтинг покупателей ★ ${product.rating.toFixed(1)}`);
    }

    const matchPercent = Math.min(99, Math.max(58, Math.round(score)));
    return {
      product,
      finalPrice,
      matchPercent,
      reasons: reasons.slice(0, 3)
    };
  });

  return [...scored].sort((a, b) => b.matchPercent - a.matchPercent).slice(0, 3);
}

export function QuizPage() {
  const { addToCart, addManyToCart, toggleCompare, compareIds, setCompareList } = useStore();
  const navigate = useNavigate();

  const [answers, setAnswers] = useState(() => {
    try {
      const raw = localStorage.getItem(QUIZ_STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  const initialFinished = QUESTIONS.every((q) => Boolean(answers[q.id]));
  const [stepIndex, setStepIndex] = useState(0);
  const [finished, setFinished] = useState(initialFinished);

  useEffect(() => {
    document.title = 'Умный подбор комплекта — ShopProject';
  }, []);

  useEffect(() => {
    localStorage.setItem(QUIZ_STORAGE_KEY, JSON.stringify(answers));
  }, [answers]);

  const currentQuestion = QUESTIONS[stepIndex];
  const currentAnswer = answers[currentQuestion.id];
  const progressRatio = finished ? 1 : (stepIndex + 1) / QUESTIONS.length;

  const handleSelect = (value) => {
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: value }));
  };

  const handleNext = () => {
    if (!currentAnswer) return;
    if (stepIndex < QUESTIONS.length - 1) {
      setStepIndex((prev) => prev + 1);
    } else {
      setFinished(true);
    }
  };

  const handleRestart = () => {
    setAnswers({});
    setStepIndex(0);
    setFinished(false);
    localStorage.removeItem(QUIZ_STORAGE_KEY);
  };

  const recommendations = finished ? computeRecommendations(answers) : [];
  const chosenEdition = answers.edition || 'base';
  const bundleSum = recommendations.reduce((sum, item) => sum + item.finalPrice, 0);

  return (
    <div className="container">
      <nav className="breadcrumbs" aria-label="Хлебные крошки">
        <Link to="/">Главная</Link>
        <span className="breadcrumbs__sep" aria-hidden="true">/</span>
        <span>Умный подбор комплекта</span>
      </nav>

      <div className="page-header">
        <div>
          <h1>Умный подборщик комплекта</h1>
          <p className="muted-text no-margin">
            Ответьте на 4 вопроса — алгоритм рассчитает процент совпадения и подберёт Топ-3 решения из каталога
          </p>
        </div>
      </div>

      {!finished ? (
        <section className="surface-card quiz-card" aria-labelledby="quiz-q-title">
          <div className="quiz-progress">
            <div className="calc-bar-label">
              <span>Шаг {stepIndex + 1} из {QUESTIONS.length}</span>
              <strong>{Math.round(progressRatio * 100)}%</strong>
            </div>
            <div className="calc-bar-track">
              <div
                className="calc-bar-fill calc-bar-fill--bundle"
                style={{ transform: `scaleX(${progressRatio})` }}
              />
            </div>
          </div>

          <h2 id="quiz-q-title" className="panel-heading">{currentQuestion.title}</h2>

          <div className="quiz-options" role="radiogroup" aria-labelledby="quiz-q-title">
            {currentQuestion.options.map((opt) => {
              const selected = currentAnswer === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  className={`quiz-option ${selected ? 'is-selected' : ''}`}
                  onClick={() => handleSelect(opt.value)}
                >
                  <strong className="quiz-option__label">{opt.label}</strong>
                  <span className="quiz-option__desc">{opt.desc}</span>
                </button>
              );
            })}
          </div>

          <div className="wizard-actions">
            <button
              type="button"
              className="btn btn--outline-secondary"
              disabled={stepIndex === 0}
              onClick={() => setStepIndex((prev) => Math.max(0, prev - 1))}
            >
              ← Назад
            </button>
            <button
              type="button"
              className="btn btn--primary"
              disabled={!currentAnswer}
              onClick={handleNext}
            >
              {stepIndex === QUESTIONS.length - 1 ? 'Показать рекомендации' : 'Далее →'}
            </button>
          </div>
        </section>
      ) : (
        <section className="stack-lg" aria-label="Результаты подбора">
          <div className="surface-card quiz-result-banner">
            <div>
              <h2 className="panel-heading no-margin">Ваши Топ-3 рекомендации ({chosenEdition.toUpperCase()})</h2>
              <p className="muted-text mt-sm no-margin">
                Суммарная стоимость подобранной тройки: <strong>{formatPrice(bundleSum)}</strong>
              </p>
            </div>
            <div className="header-actions">
              <button
                type="button"
                className="btn btn--success"
                onClick={() =>
                  addManyToCart(
                    recommendations.map((r) => r.product.id),
                    chosenEdition
                  )
                }
              >
                Добавить весь набор в корзину
              </button>
              <button
                type="button"
                className="btn btn--outline-primary"
                onClick={() => {
                  setCompareList(recommendations.map((r) => r.product.id));
                  navigate('/compare');
                }}
              >
                Сравнить эти 3 комплекта
              </button>
              <button type="button" className="btn btn--outline-secondary" onClick={handleRestart}>
                Пройти заново
              </button>
            </div>
          </div>

          <div className="products-grid">
            {recommendations.map(({ product, finalPrice, matchPercent, reasons }, index) => {
              const inCompare = compareIds.includes(product.id);
              return (
                <article key={product.id} className="product-card">
                  <div className="product-card__media">
                    <ResponsiveImage
                      photoId={product.photoId}
                      alt={product.imageAlt}
                      fallbackTitle={product.title}
                      fallbackSku={product.skuBase}
                      className="product-card__image"
                    />
                  </div>
                  <div className="product-card__body">
                    <div className="product-card__top">
                      <span className="badge badge--success">#{index + 1} • Совпадение {matchPercent}%</span>
                      <span className="badge badge--secondary">{chosenEdition.toUpperCase()}</span>
                    </div>

                    <div className="calc-bar-track">
                      <div
                        className="calc-bar-fill calc-bar-fill--bundle"
                        style={{ transform: `scaleX(${matchPercent / 100})` }}
                      />
                    </div>

                    <h3 className="product-card__title">{product.title}</h3>

                    <div className="quiz-reasons">
                      <div className="quiz-reasons__title">Почему подходит:</div>
                      <ul className="product-card__mini-features">
                        {reasons.map((reason) => (
                          <li key={reason}>{reason}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="product-card__price-row">
                      <span>{formatPrice(finalPrice)}</span>
                    </div>

                    <div className="product-card__actions">
                      <Link className="btn btn--sm btn--primary" to={`/product/${product.id}`}>
                        Подробнее
                      </Link>
                      <button
                        type="button"
                        className="btn btn--sm btn--outline-primary"
                        onClick={() => addToCart(product.id, chosenEdition)}
                      >
                        В корзину
                      </button>
                      <button
                        type="button"
                        className={`btn btn--sm ${inCompare ? 'btn--success' : 'btn--outline-secondary'}`}
                        aria-pressed={inCompare}
                        onClick={() => toggleCompare(product.id)}
                      >
                        {inCompare ? 'В сравнении' : 'Сравнить'}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
