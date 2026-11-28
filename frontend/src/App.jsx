import React, { useEffect } from 'react';
import { BrowserRouter, useNavigate, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { ToastProvider, useToast } from './context/ToastContext';
import ErrorBoundary from './components/ui/ErrorBoundary';
import AppRoutes from './routes/AppRoutes';

const ScrollToTop = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: 'smooth',
    });
  }, [pathname]);

  return null;
};

const SessionExpiryListener = () => {
  const { warning, error } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    const handleExpired = (e) => {
      warning(
        e.detail?.message || 'Your session has expired. Please log in again.',
        'Session Expired'
      );
      navigate('/login');
    };

    const handleForbidden = (e) => {
      error(
        e.detail?.message || 'Access denied for the requested resource.',
        'Forbidden'
      );
    };

    window.addEventListener('auth:session_expired', handleExpired);
    window.addEventListener('auth:forbidden', handleForbidden);

    return () => {
      window.removeEventListener('auth:session_expired', handleExpired);
      window.removeEventListener('auth:forbidden', handleForbidden);
    };
  }, [warning, error, navigate]);

  return null;
};

function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <CartProvider>
            <ScrollToTop />
            <SessionExpiryListener />
            <ErrorBoundary>
              <AppRoutes />
            </ErrorBoundary>
          </CartProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}

export default App;
