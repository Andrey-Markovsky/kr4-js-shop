import React from 'react';
import { Link } from 'react-router-dom';
import { BrandLogoIcon, SocialLinks } from './SocialIcons.jsx';

export function Footer() {
  return (
    <footer className="site-footer" id="contacts">
      <div className="container">
        <div className="site-footer__grid">
          <div>
            <h2 className="site-footer__brand">
              <BrandLogoIcon />
              <span>ShopProject</span>
            </h2>
            <p className="site-footer__desc">
              Интернет-магазин цифровых комплектов, дизайн-систем, доступных веб-форм и практикумов
              для веб-разработчиков.
            </p>
          </div>

          <div>
            <h2 className="site-footer__heading">Навигация</h2>
            <ul className="site-footer__nav">
              <li><Link to="/">Главная страница</Link></li>
              <li><Link to="/catalog">Каталог комплектов</Link></li>
              <li><Link to="/quiz">Умный подбор комплекта</Link></li>
              <li><Link to="/compare">Сравнение товаров</Link></li>
              <li><Link to="/reviews">Отзывы покупателей</Link></li>
              <li><Link to="/cart">Корзина и промокоды</Link></li>
              <li><Link to="/profile">Личный кабинет и Избранное</Link></li>
              <li><Link to="/contacts">Контакты редакции</Link></li>
            </ul>
          </div>

          <div>
            <h2 className="site-footer__heading">Связь с поддержкой</h2>
            <p className="site-footer__contact">
              Телефон: <a className="site-footer__phone" href="tel:+74951234567">+7 (495) 123-45-67</a>
            </p>
            <p className="site-footer__contact">
              Рабочее время: ежедневно с 09:00 до 21:00
            </p>
            <p className="site-footer__contact">
              Почта: <a href="mailto:info@shopproject.ru">info@shopproject.ru</a>
            </p>
            <SocialLinks variant="circle" />
          </div>
        </div>

        <div className="site-footer__bottom">
          © 2026 Портал «ShopProject». Все права защищены.
        </div>
      </div>
    </footer>
  );
}
