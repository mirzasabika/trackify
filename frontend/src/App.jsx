import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import AppLayout from './components/layout/AppLayout';
import { LoadingPage } from './components/ui/Skeleton';

// Eager-load auth (small, always needed)
import AuthPage from './pages/Auth/AuthPage';

// Lazy-load all app pages
const Dashboard    = lazy(() => import('./pages/Dashboard/Dashboard'));
const Transactions = lazy(() => import('./pages/Transactions/Transactions'));
const Analytics    = lazy(() => import('./pages/Analytics/Analytics'));
const Budget       = lazy(() => import('./pages/Budget/Budget'));
const Settings     = lazy(() => import('./pages/Settings/Settings'));

function PrivateRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <LoadingPage />;
  return user ? children : <Navigate to="/login" replace />;
}

function PublicRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <LoadingPage />;
  return !user ? children : <Navigate to="/" replace />;
}

function AppRoutes() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/login" element={
        <PublicRoute><AuthPage /></PublicRoute>
      } />

      {/* Protected */}
      <Route path="/" element={
        <PrivateRoute>
          <AppLayout />
        </PrivateRoute>
      }>
        <Route index element={
          <Suspense fallback={<LoadingPage />}><Dashboard /></Suspense>
        } />
        <Route path="transactions" element={
          <Suspense fallback={<LoadingPage />}><Transactions /></Suspense>
        } />
        <Route path="analytics" element={
          <Suspense fallback={<LoadingPage />}><Analytics /></Suspense>
        } />
        <Route path="budget" element={
          <Suspense fallback={<LoadingPage />}><Budget /></Suspense>
        } />
        <Route path="settings" element={
          <Suspense fallback={<LoadingPage />}><Settings /></Suspense>
        } />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </ThemeProvider>
  );
}
