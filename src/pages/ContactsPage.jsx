import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { SocialLinks } from '../components/SocialIcons.jsx';

export function ContactsPage() {
  const [msg, setMsg] = useState({ name: '', email: '', text: '' });
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(false);

  useEffect(() => {
    document.title = 'Контакты — ShopProject';
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    const next = {};
    if (msg.name.trim().length < 2) next.name = 'Введите имя (минимум 2 символа).';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(msg.email.trim())) next.email = 'Введите корректный e-mail.';
    if (msg.text.trim().length < 5) next.text = 'Введите сообщение (минимум 5 символов).';
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setSent(true);
    setMsg({ name: '', email: '', text: '' });
  };

  return (
    <div className="container">
      <nav className="breadcrumbs" aria-label="Хлебные крошки">
        <Link to="/">Главная</Link>
        <span className="breadcrumbs__sep" aria-hidden="true">/</span>
        <span>Контакты</span>
      </nav>

      <h1>Контактная информация</h1>

      <div className="contacts-grid">
        <section className="surface-card">
          <h2 className="panel-heading">Связь с командой ShopProject</h2>
          <p className="muted-text">
            Команда проекта ежедневно консультирует по цифровым комплектам, редакциям Base/Pro и настройке исходников.
          </p>

          <ul className="contact-list">
            <li className="contact-list__item">
              <div className="contact-list__label">Телефон</div>
              <a className="contact-list__value" href="tel:+74951234567">+7 (495) 123-45-67</a>
            </li>
            <li className="contact-list__item">
              <div className="contact-list__label">Рабочее время</div>
              <div className="contact-list__value">Ежедневно с 09:00 до 21:00</div>
            </li>
            <li className="contact-list__item">
              <div className="contact-list__label">Электронная почта</div>
              <a className="contact-list__value contact-list__value--primary" href="mailto:info@shopproject.ru">
                info@shopproject.ru
              </a>
            </li>
            <li className="contact-list__item">
              <div className="contact-list__label">Адрес</div>
              <div className="contact-list__value">г. Москва, учебный проект</div>
            </li>
          </ul>

          <h3 className="contacts-socials-title">Официальные каналы и мессенджеры</h3>
          <SocialLinks variant="buttons" />
        </section>

        <section className="surface-card">
          <h2 className="panel-heading">Обратная связь</h2>
          <p className="muted-text">
            Оставьте вопрос или пожелание — ответим на указанную электронную почту в течение 2 часов.
          </p>

          <form className="order-form" onSubmit={handleSubmit} noValidate>
            <div className="order-form__field">
              <label className="order-form__label" htmlFor="cnt-name">Ваше имя *</label>
              <input
                id="cnt-name"
                className="order-form__input"
                type="text"
                autoComplete="given-name"
                value={msg.name}
                onChange={(e) => setMsg({ ...msg, name: e.target.value })}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? 'cnt-name-err' : undefined}
                required
              />
              {errors.name && <p id="cnt-name-err" className="form-error" role="alert">{errors.name}</p>}
            </div>

            <div className="order-form__field">
              <label className="order-form__label" htmlFor="cnt-email">E-mail *</label>
              <input
                id="cnt-email"
                className="order-form__input"
                type="email"
                autoComplete="email"
                value={msg.email}
                onChange={(e) => setMsg({ ...msg, email: e.target.value })}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? 'cnt-email-err' : undefined}
                required
              />
              {errors.email && <p id="cnt-email-err" className="form-error" role="alert">{errors.email}</p>}
            </div>

            <div className="order-form__field order-form__field--wide">
              <label className="order-form__label" htmlFor="cnt-text">Сообщение *</label>
              <textarea
                id="cnt-text"
                className="order-form__textarea"
                value={msg.text}
                onChange={(e) => setMsg({ ...msg, text: e.target.value })}
                aria-invalid={Boolean(errors.text)}
                aria-describedby={errors.text ? 'cnt-text-err' : undefined}
                required
              />
              {errors.text && <p id="cnt-text-err" className="form-error" role="alert">{errors.text}</p>}
            </div>

            <div className="order-form__field--wide">
              <button type="submit" className="btn btn--primary">Отправить сообщение</button>
            </div>
          </form>

          {sent && (
            <div className="alert alert--success mt-md" role="status" aria-live="polite">
              Сообщение отправлено! Поддержка ответит в рабочее время.
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
