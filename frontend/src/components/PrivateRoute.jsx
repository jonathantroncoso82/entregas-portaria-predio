import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function PrivateRoute() {
  const { autenticado, carregando } = useAuth();

  if (carregando) {
    return <div className="loading">Carregando...</div>;
  }

  return autenticado ? <Outlet /> : <Navigate to="/login" replace />;
}
