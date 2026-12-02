export const REVIEWS_STORAGE_KEY = 'shopproject_user_reviews_v2';
export const HELPFUL_STORAGE_KEY = 'shopproject_helpful_reviews_v2';

export const INITIAL_REVIEWS = [
  {
    id: 'init-1',
    productId: 1,
    edition: 'Pro',
    author: 'Дмитрий Соколов',
    rating: 5,
    pros: 'Чистая БЭМ-структура, удобные переменные :root, ничего лишнего',
    cons: 'Хотелось бы ещё шаблон страницы 404 в базовой версии',
    text: 'Брал «ShopStarter UI» для учебного магазина. Все 5 страниц без проблем адаптировались под 360px, сэкономил пару вечеров на настройке сеток.',
    date: '18.11.2026',
    helpful: 7
  },
  {
    id: 'init-2',
    productId: 2,
    edition: 'Pro',
    author: 'Артём Волков',
    rating: 5,
    pros: 'Готовые токены под светлую и тёмную тему, высокий контраст WCAG',
    cons: 'Нет',
    text: 'Очень аккуратная дизайн-система «RootTokens CSS». Подключил переменные — переключение тем заработало сразу без перекрашивания каждого блока вручную.',
    date: '20.11.2026',
    helpful: 5
  },
  {
    id: 'init-3',
    productId: 3,
    edition: 'Base',
    author: 'Елена Петрова',
    rating: 5,
    pros: 'Нативный <dialog>, связка aria-invalid и role="alert", защита от XSS',
    cons: 'Маску телефона донастраивала под свой формат',
    text: 'Поставила формы из «SmartForms & Dialog» — Lighthouse Accessibility сразу показал 100 баллов. Отдельный плюс за понятную клиентскую валидацию.',
    date: '22.11.2026',
    helpful: 9
  },
  {
    id: 'init-4',
    productId: 4,
    edition: 'Pro',
    author: 'Максим Орлов',
    rating: 5,
    pros: 'Много реальных примеров Mobile First и CSS Grid с minmax(0, 1fr)',
    cons: 'Часть заданий довольно сложные для новичков',
    text: 'После практикума «Мастер сеток» наконец перестал путаться, где лучше Flexbox, а где Grid. Боковой фильтр каталога перестроил за 10 минут.',
    date: '24.11.2026',
    helpful: 4
  },
  {
    id: 'init-5',
    productId: 5,
    edition: 'Base',
    author: 'Мария Смирнова',
    rating: 4,
    pros: 'Подробный чек-лист по A11y, skip-link и клавиатурной навигации',
    cons: 'Хотелось бы больше примеров с React-компонентами',
    text: 'Хорошее руководство по БЭМ и доступности. По чек-листу быстро нашла все ошибки с контрастом и пустыми alt-атрибутами перед защитой.',
    date: '26.11.2026',
    helpful: 3
  },
  {
    id: 'init-6',
    productId: 8,
    edition: 'Pro',
    author: 'Никита Громов',
    rating: 5,
    pros: 'Готовые хуки useLocalStorage и useEscapeKey, чистый код ES6+',
    cons: 'Нет',
    text: '«HooksFlow Pro» реально ускоряет разработку на React + Vite. Сразу взял оттуда паттерн безопасной работы с localStorage и закрытие выпадашек по Esc.',
    date: '28.11.2026',
    helpful: 6
  },
  {
    id: 'init-7',
    productId: 12,
    edition: 'Pro',
    author: 'Алексей Морозов',
    rating: 5,
    pros: 'Огромная экономия по сравнению с покупкой по отдельности, есть всё',
    cons: 'Архив весит 180 МБ, долго скачивался на мобильном интернете',
    text: 'Взял полный бандл «Frontend-разработчик 2026» со скидкой 25% и промокодом STUDENT10. Внутри все 11 комплектов — закрывает все контрольные работы разом.',
    date: '01.12.2026',
    helpful: 11
  }
];

export function loadUserReviews() {
  try {
    const raw = localStorage.getItem(REVIEWS_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveUserReviews(list) {
  localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify(list));
}

export function loadHelpfulIds() {
  try {
    const raw = localStorage.getItem(HELPFUL_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveHelpfulIds(ids) {
  localStorage.setItem(HELPFUL_STORAGE_KEY, JSON.stringify(ids));
}