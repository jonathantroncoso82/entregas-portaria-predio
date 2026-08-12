import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Navbar() {
  const { usuario, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo">
          📦 Recepção
        </Link>
        <ul className="nav-menu">
          <li className="nav-item">
            <Link to="/" className="nav-link">Dashboard</Link>
          </li>
          <li className="nav-item">
            <Link to="/entregas" className="nav-link">Entregas</Link>
          </li>
          <li className="nav-item">
            <Link to="/destinatarios" className="nav-link">Destinatários</Link>
          </li>
          <li className="nav-item">
            <Link to="/entregadores" className="nav-link">Entregadores</Link>
          </li>
          <li className="nav-item user-info">
            <span>{usuario?.nome || 'Usuário'}</span>
            <button onClick={handleLogout} className="logout-btn">Sair</button>
          </li>
        </ul>
      </div>
    </nav>
  );
}
