import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import PrivateRoute from './components/PrivateRoute.jsx';
import Navbar from './components/Navbar.jsx';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Entregas from './pages/Entregas.jsx';
import NovaEntrega from './pages/NovaEntrega.jsx';
import Destinatarios from './pages/Destinatarios.jsx';
import Entregadores from './pages/Entregadores.jsx';
import { useAuth } from './context/AuthContext.jsx';

function Layout({ children }) {
  return (
    <>
      <Navbar />
      <main className="main-content">{children}</main>
    </>
  );
}

export default function App() {
  const { autenticado } = useAuth();

  return (
    <Routes>
      <Route
        path="/login"
        element={autenticado ? <Navigate to="/" replace /> : <Login />}
      />
      <Route element={<PrivateRoute />}>
        <Route path="/" element={<Layout><Dashboard /></Layout>} />
        <Route path="/entregas" element={<Layout><Entregas /></Layout>} />
        <Route path="/entregas/nova" element={<Layout><NovaEntrega /></Layout>} />
        <Route path="/destinatarios" element={<Layout><Destinatarios /></Layout>} />
        <Route path="/entregadores" element={<Layout><Entregadores /></Layout>} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
