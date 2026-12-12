import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PRODUCTS } from '../data/products.js';
import { useStore } from '../context/StoreContext.jsx';
import { calculateFinalPrice, formatPrice } from '../utils/productUtils.js';

export function OrderPage() {
  const {
    cartDetailed,
    cartTotal,
    activePromo,
    isPromoApplicable,
    promoDiscount,
    completeCartOrder,
    addOrderRecord,
    showToast
  } = useStore();

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    product: cartDetailed.length > 0 ? 'cart' : '1-base',
    date: '',
    comment: '',
    agree: false
  });
  const [errors, setErrors] = useState({});
  const [lastOrder, setLastOrder] = useState(null);

  useEffect(() => {
    document.title = 'Оформление заявки — ShopProject';
  }, []);

  useEffect(() => {
    if (cartDetailed.length === 0 && form.product === 'cart') {
      setForm((prev) => ({ ...prev, product: '1-base' }));
    }
  }, [cartDetailed.length, form.product]);

  const validate = () => {
    const next = {};
    if (form.name.trim().length < 2) next.name = 'Введите имя (минимум 2 символа).';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) next.email = 'Введите корректный e-mail.';
    if (form.phone.replace(/\D/g, '').length < 10) next.phone = 'Введите корректный телефон (не менее 10 цифр).';
    if (!form.product) next.product = 'Выберите комплект из списка.';
    if (!form.agree) next.agree = 'Подтвердите согласие на обработку данных.';
    return next;
  };

  const resolveOrderSummary = () => {
    if (form.product === 'cart') {
      const promoLabel = isPromoApplicable && activePromo ? `, промокод ${activePromo.code}` : '';
      return {
        productTitle: `Заказ из корзины (${cartDetailed.length} поз.${promoLabel})`,
        total: cartTotal
      };
    }
    const [idStr, ed] = form.product.split('-');
    const found = PRODUCTS.find((p) => String(p.id) === idStr);
    if (!found) return { productTitle: 'Комплект ShopProject', total: null };
    const raw = ed === 'pro' ? found.pricePro : found.price;
    return {
      productTitle: `${found.title} (${ed.toUpperCase()})`,
      total: calculateFinalPrice(raw, found.discountPercent)
    };
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const summary = resolveOrderSummary();
    const record = addOrderRecord({
      customerName: form.name.trim(),
      email: form.email.trim(),
      ...summary
    });

    if (form.product === 'cart') completeCartOrder();
    setLastOrder(record);
    showToast(`Заявка ${record.id} успешно отправлена!`);
    setForm({ name: '', email: '', phone: '', product: '1-base', date: '', comment: '', agree: false });
  };

  const updateField = (patch) => {
    if (lastOrder) setLastOrder(null);
    setForm((prev) => ({ ...prev, ...patch }));
  };

  return (
    <div className="container">
      <nav className="breadcrumbs" aria-label="Хлебные крошки">
        <Link to="/">Главная</Link>
        <span className="breadcrumbs__sep" aria-hidden="true">/</span>
        <span>Оформление заявки</span>
      </nav>

      <h1>Оформление заказа и заявки</h1>

      <div className="surface-card">
        <p className="muted-text mt-0">
          Поля со звёздочкой (*) обязательны для заполнения.
        </p>

        {cartDetailed.length > 0 && (
          <div className="alert alert--info mb-md">
            В вашей корзине позиций: <strong>{cartDetailed.length}</strong> на итоговую сумму{' '}
            <strong>{formatPrice(cartTotal)}</strong>
            {isPromoApplicable && activePromo
              ? ` (учтён промокод ${activePromo.code}: −${formatPrice(promoDiscount)})`
              : '.'}
          </div>
        )}

        <form className="order-form" onSubmit={handleSubmit} noValidate>
          <div className="order-form__field">
            <label className="order-form__label" htmlFor="ord-name">Имя *</label>
            <input
              id="ord-name"
              className="order-form__input"
              type="text"
              autoComplete="given-name"
              placeholder="Александр"
              value={form.name}
              onChange={(e) => updateField({ name: e.target.value })}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? 'ord-name-err' : undefined}
              required
            />
            {errors.name && <p id="ord-name-err" className="form-error" role="alert">{errors.name}</p>}
          </div>

          <div className="order-form__field">
            <label className="order-form__label" htmlFor="ord-email">E-mail *</label>
            <input
              id="ord-email"
              className="order-form__input"
              type="email"
              autoComplete="email"
              placeholder="student@mail.ru"
              value={form.email}
              onChange={(e) => updateField({ email: e.target.value })}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? 'ord-email-err' : undefined}
              required
            />
            {errors.email && <p id="ord-email-err" className="form-error" role="alert">{errors.email}</p>}
          </div>

          <div className="order-form__field">
            <label className="order-form__label" htmlFor="ord-phone">Телефон *</label>
            <input
              id="ord-phone"
              className="order-form__input"
              type="tel"
              autoComplete="tel"
              placeholder="+7 (900) 000-00-00"
              value={form.phone}
              onChange={(e) => updateField({ phone: e.target.value })}
              aria-invalid={Boolean(errors.phone)}
              aria-describedby={errors.phone ? 'ord-phone-err' : undefined}
              required
            />
            {errors.phone && <p id="ord-phone-err" className="form-error" role="alert">{errors.phone}</p>}
          </div>

          <div className="order-form__field">
            <label className="order-form__label" htmlFor="ord-date">Желаемая дата связи</label>
            <input
              id="ord-date"
              className="order-form__input"
              type="date"
              value={form.date}
              onChange={(e) => updateField({ date: e.target.value })}
            />
          </div>

          <div className="order-form__field order-form__field--wide">
            <label className="order-form__label" htmlFor="ord-product">Выбранный комплект *</label>
            <select
              id="ord-product"
              className="order-form__select"
              value={form.product}
              onChange={(e) => updateField({ product: e.target.value })}
              aria-invalid={Boolean(errors.product)}
              required
            >
              {cartDetailed.length > 0 && (
                <option value="cart">Весь заказ из корзины ({formatPrice(cartTotal)})</option>
              )}
              {PRODUCTS.map((p) => (
                <React.Fragment key={p.id}>
                  <option value={`${p.id}-base`}>
                    {p.title} — Base ({formatPrice(calculateFinalPrice(p.price, p.discountPercent))})
                  </option>
                  <option value={`${p.id}-pro`}>
                    {p.title} — Pro ({formatPrice(calculateFinalPrice(p.pricePro, p.discountPercent))})
                  </option>
                </React.Fragment>
              ))}
            </select>
          </div>

          <div className="order-form__field order-form__field--wide">
            <label className="order-form__label" htmlFor="ord-comment">Комментарий к заказу</label>
            <textarea
              id="ord-comment"
              className="order-form__textarea"
              placeholder="Укажите пожелания по комплектации или консультации..."
              value={form.comment}
              onChange={(e) => updateField({ comment: e.target.value })}
            />
          </div>

          <div className="order-form__field order-form__field--wide">
            <label className="filter-option" htmlFor="ord-agree">
              <input
                id="ord-agree"
                type="checkbox"
                checked={form.agree}
                onChange={(e) => updateField({ agree: e.target.checked })}
                aria-invalid={Boolean(errors.agree)}
              />
              <span>Я согласен на обработку персональных данных *</span>
            </label>
            {errors.agree && <p className="form-error" role="alert">{errors.agree}</p>}
          </div>

          <div className="order-form__field--wide header-actions">
            <button type="submit" className="btn btn--primary">Отправить заявку</button>
            <button
              type="button"
              className="btn btn--outline-secondary"
              onClick={() => {
                setErrors({});
                setLastOrder(null);
                setForm({ name: '', email: '', phone: '', product: '1-base', date: '', comment: '', agree: false });
              }}
            >
              Очистить поля
            </button>
          </div>
        </form>

        {lastOrder && (
          <div className="alert alert--success mt-md" role="status" aria-live="polite">
            <strong>Заявка {lastOrder.id} принята!</strong> Комплект: {lastOrder.productTitle}
            {lastOrder.total !== null ? ` (${formatPrice(lastOrder.total)})` : ''}. Подтверждение отправлено на {lastOrder.email}.
          </div>
        )}
      </div>
    </div>
  );
}
