import React, { useEffect } from 'react';
import { HashRouter, Link, Route, Routes, useLocation } from 'react-router-dom';
import { StoreProvider, useStore } from './context/StoreContext.jsx';
import { Header } from './components/Header.jsx';
import { Footer } from './components/Footer.jsx';
import { OrderDialog } from './components/OrderDialog.jsx';
import { CompareBar } from './components/CompareBar.jsx';
import { HomePage } from './pages/HomePage.jsx';
import { CatalogPage } from './pages/CatalogPage.jsx';
import { ProductPage } from './pages/ProductPage.jsx';
import { CartPage } from './pages/CartPage.jsx';
import { OrderPage } from './pages/OrderPage.jsx';
import { ProfilePage } from './pages/ProfilePage.jsx';
import { ContactsPage } from './pages/ContactsPage.jsx';
import { ReviewsPage } from './pages/ReviewsPage.jsx';
import { ComparePage } from './pages/ComparePage.jsx';
import { QuizPage } from './pages/QuizPage.jsx';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function Layout() {
  const { toast, dismissToast } = useStore();

  const handleSkipToMain = (e) => {
    e.preventDefault();
    const main = document.getElementById('main');
    if (main) {
      main.focus();
      main.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main" onClick={handleSkipToMain}>
        Перейти к основному содержимому
      </a>
      <Header />
      <main id="main" className="main-content" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/catalog" element={<CatalogPage />} />
          <Route path="/product" element={<ProductPage />} />
          <Route path="/product/:id" element={<ProductPage />} />
          <Route path="/compare" element={<ComparePage />} />
          <Route path="/quiz" element={<QuizPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/order" element={<OrderPage />} />
          <Route path="/reviews" element={<ReviewsPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/contacts" element={<ContactsPage />} />
          <Route path="*" element={<HomePage />} />
        </Routes>
      </main>
      <Footer />
      <OrderDialog />
      <CompareBar />

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          <div className="toast__content">
            <span>{toast.text}</span>
            {toast.actionLink && (
              <Link className="toast__link" to={toast.actionLink.to} onClick={dismissToast}>
                {toast.actionLink.label}
              </Link>
            )}
          </div>
          <button
            type="button"
            className="toast__close"
            onClick={dismissToast}
            aria-label="Закрыть уведомление"
          >
            ×
          </button>
        </div>
      )}

      <button
        type="button"
        className="back-to-top"
        aria-label="Вернуться в начало страницы"
        title="Наверх"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      >
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M12 19V5" />
          <path d="M5 12l7-7 7 7" />
        </svg>
      </button>
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <HashRouter>
        <ScrollToTop />
        <Layout />
      </HashRouter>
    </StoreProvider>
  );
}