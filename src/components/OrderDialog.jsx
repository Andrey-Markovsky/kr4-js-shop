import React, { useEffect, useRef, useState } from 'react';
import { useStore } from '../context/StoreContext.jsx';

export function OrderDialog() {
  const { quickOrderProduct, closeQuickOrder, addOrderRecord, showToast } = useStore();
  const dialogRef = useRef(null);
  const [form, setForm] = useState({ name: '', email: '', phone: '', agree: false });
  const [errors, setErrors] = useState({});
  const [createdOrder, setCreatedOrder] = useState(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (quickOrderProduct) {
      setForm({ name: '', email: '', phone: '', agree: false });
      setErrors({});
      setCreatedOrder(null);
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [quickOrderProduct]);

  const validate = () => {
    const next = {};
    if (form.name.trim().length < 2) next.name = 'Введите имя (минимум 2 символа).';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) next.email = 'Введите корректный e-mail.';
    if (form.phone.replace(/\D/g, '').length < 10) next.phone = 'Введите номер телефона (от 10 цифр).';
    if (!form.agree) next.agree = 'Необходимо согласие на обработку данных.';
    return next;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const record = addOrderRecord({
      customerName: form.name.trim(),
      email: form.email.trim(),
      productTitle: quickOrderProduct,
      total: null
    });
    setCreatedOrder(record);
    showToast(`Заявка ${record.id} оформлена!`, { to: '/profile', label: 'История заявок' });
  };

  return (
    <dialog
      ref={dialogRef}
      className="order-dialog"
      aria-labelledby="quick-dialog-title"
      aria-describedby="quick-dialog-desc"
      onCancel={(e) => {
        e.preventDefault();
        closeQuickOrder();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) closeQuickOrder();
      }}
    >
      <div className="order-dialog__header">
        <h2 id="quick-dialog-title">Быстрый заказ комплекта</h2>
        <button
          type="button"
          className="order-dialog__close"
          onClick={closeQuickOrder}
          aria-label="Закрыть окно заказа"
        >
          <span aria-hidden="true">×</span>
        </button>
      </div>

      <div className="order-dialog__body">
        {createdOrder ? (
          <div className="stack-lg">
            <div className="alert alert--success" role="status">
              <strong>Заявка {createdOrder.id} успешно принята!</strong>
              <p className="no-margin mt-md">
                Комплект: <strong>{createdOrder.productTitle}</strong><br />
                Подтверждение направлено на: <strong>{createdOrder.email}</strong>
              </p>
            </div>
            <button type="button" className="btn btn--primary" onClick={closeQuickOrder}>
              Готово
            </button>
          </div>
        ) : (
          <>
            <p id="quick-dialog-desc" className="muted-text mt-0">
              Выбранный продукт: <strong>{quickOrderProduct || ''}</strong>
            </p>

            <form className="order-form" onSubmit={handleSubmit} noValidate>
              <div className="order-form__field order-form__field--wide">
                <label className="order-form__label" htmlFor="dlg-name">Ваше имя *</label>
                <input
                  id="dlg-name"
                  className="order-form__input"
                  type="text"
                  autoComplete="given-name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? 'dlg-name-err' : undefined}
                  required
                />
                {errors.name && <p id="dlg-name-err" className="form-error" role="alert">{errors.name}</p>}
              </div>

              <div className="order-form__field">
                <label className="order-form__label" htmlFor="dlg-email">E-mail *</label>
                <input
                  id="dlg-email"
                  className="order-form__input"
                  type="email"
                  autoComplete="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? 'dlg-email-err' : undefined}
                  required
                />
                {errors.email && <p id="dlg-email-err" className="form-error" role="alert">{errors.email}</p>}
              </div>

              <div className="order-form__field">
                <label className="order-form__label" htmlFor="dlg-phone">Телефон *</label>
                <input
                  id="dlg-phone"
                  className="order-form__input"
                  type="tel"
                  autoComplete="tel"
                  placeholder="+7 (900) 000-00-00"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  aria-invalid={Boolean(errors.phone)}
                  aria-describedby={errors.phone ? 'dlg-phone-err' : undefined}
                  required
                />
                {errors.phone && <p id="dlg-phone-err" className="form-error" role="alert">{errors.phone}</p>}
              </div>

              <div className="order-form__field order-form__field--wide">
                <label className="filter-option" htmlFor="dlg-agree">
                  <input
                    id="dlg-agree"
                    type="checkbox"
                    checked={form.agree}
                    onChange={(e) => setForm({ ...form, agree: e.target.checked })}
                    aria-invalid={Boolean(errors.agree)}
                  />
                  <span>Я согласен на обработку персональных данных *</span>
                </label>
                {errors.agree && <p className="form-error" role="alert">{errors.agree}</p>}
              </div>

              <div className="order-form__field--wide header-actions">
                <button type="submit" className="btn btn--primary">Отправить заявку</button>
                <button type="button" className="btn btn--outline-secondary" onClick={closeQuickOrder}>
                  Отмена
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </dialog>
  );
}