import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './features/auth/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navigation from './components/Navigation';
import Header from './components/Header';
import LoginPage from './features/auth/LoginPage';
import RegisterPage from './features/auth/RegisterPage';
import Dashboard from './features/dashboard/Dashboard';
import ListingsPage from './features/listings/ListingsPage';
import CreateListing from './features/listings/CreateListing';
import ListingDetail from './features/listings/ListingDetail';
import PricesPage from './features/prices/PricesPage';
import AppointmentsPage from './features/appointments/AppointmentsPage';
import BookAppointment from './features/appointments/BookAppointment';
import ForecastPage from './features/forecast/ForecastPage';
import MandiBhavPage from './features/mandi/MandiBhavPage';

function AppLayout({ children }) {
  return (
    <div className="app-layout">
      <Navigation />
      <main className="app-content">
        <Header />
        {children}
      </main>
    </div>
  );
}

function App() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="spinner-container" style={{ minHeight: '100vh' }}>
        <div className="spinner spinner-lg"></div>
      </div>
    );
  }

  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={user ? <Navigate to="/dashboard" /> : <LoginPage />} />
      <Route path="/register" element={user ? <Navigate to="/dashboard" /> : <RegisterPage />} />

      {/* Protected Routes */}
      <Route path="/dashboard" element={
        <ProtectedRoute>
          <AppLayout><Dashboard /></AppLayout>
        </ProtectedRoute>
      } />
      <Route path="/listings" element={
        <ProtectedRoute>
          <AppLayout><ListingsPage /></AppLayout>
        </ProtectedRoute>
      } />
      <Route path="/listings/new" element={
        <ProtectedRoute>
          <AppLayout><CreateListing /></AppLayout>
        </ProtectedRoute>
      } />
      <Route path="/listings/:id" element={
        <ProtectedRoute>
          <AppLayout><ListingDetail /></AppLayout>
        </ProtectedRoute>
      } />
      <Route path="/prices" element={
        <ProtectedRoute>
          <AppLayout><PricesPage /></AppLayout>
        </ProtectedRoute>
      } />
      <Route path="/appointments" element={
        <ProtectedRoute>
          <AppLayout><AppointmentsPage /></AppLayout>
        </ProtectedRoute>
      } />
      <Route path="/appointments/new" element={
        <ProtectedRoute>
          <AppLayout><BookAppointment /></AppLayout>
        </ProtectedRoute>
      } />
      <Route path="/forecast" element={
        <ProtectedRoute>
          <AppLayout><ForecastPage /></AppLayout>
        </ProtectedRoute>
      } />
      <Route path="/mandi-bhav" element={
        <ProtectedRoute>
          <AppLayout><MandiBhavPage /></AppLayout>
        </ProtectedRoute>
      } />

      {/* Default redirect */}
      <Route path="*" element={<Navigate to={user ? "/dashboard" : "/login"} />} />
    </Routes>
  );
}

export default App;
