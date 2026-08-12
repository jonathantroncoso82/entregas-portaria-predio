import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import PrivateRoute from './components/PrivateRoute.jsx';
import Navbar from './components/Navbar.jsx';
import LoginPage from './pages/LoginPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import DeliveriesPage from './pages/DeliveriesPage.jsx';
import NewDeliveryPage from './pages/NewDeliveryPage.jsx';
import ResidentsPage from './pages/ResidentsPage.jsx';
import CarriersPage from './pages/CarriersPage.jsx';

function Layout({ children }) {
  return (
    <>
      <Navbar />
      <main style={{ maxWidth: '1100px', margin: '0 auto', padding: '24px 16px' }}>
        {children}
      </main>
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route
            path="/"
            element={
              <PrivateRoute>
                <Layout><DashboardPage /></Layout>
              </PrivateRoute>
            }
          />
          <Route
            path="/deliveries"
            element={
              <PrivateRoute>
                <Layout><DeliveriesPage /></Layout>
              </PrivateRoute>
            }
          />
          <Route
            path="/deliveries/new"
            element={
              <PrivateRoute>
                <Layout><NewDeliveryPage /></Layout>
              </PrivateRoute>
            }
          />
          <Route
            path="/residents"
            element={
              <PrivateRoute>
                <Layout><ResidentsPage /></Layout>
              </PrivateRoute>
            }
          />
          <Route
            path="/carriers"
            element={
              <PrivateRoute>
                <Layout><CarriersPage /></Layout>
              </PrivateRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
