import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const styles = {
  nav: {
    background: '#1a1a2e',
    color: '#fff',
    padding: '0 24px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: '60px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
  },
  brand: {
    fontWeight: 700,
    fontSize: '1.2rem',
    color: '#e94560',
    letterSpacing: '0.5px',
  },
  links: {
    display: 'flex',
    gap: '8px',
    alignItems: 'center',
  },
  link: (active) => ({
    padding: '6px 14px',
    borderRadius: '6px',
    color: active ? '#e94560' : '#ccc',
    fontWeight: active ? 600 : 400,
    fontSize: '0.9rem',
    background: active ? 'rgba(233,69,96,0.12)' : 'transparent',
    transition: 'all 0.2s',
  }),
  logoutBtn: {
    marginLeft: '16px',
    padding: '6px 14px',
    borderRadius: '6px',
    background: '#e94560',
    color: '#fff',
    border: 'none',
    fontWeight: 600,
    fontSize: '0.9rem',
    cursor: 'pointer',
  },
};

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path || location.pathname.startsWith(path + '/');

  return (
    <nav style={styles.nav}>
      <span style={styles.brand}>📦 Recepção</span>
      {user && (
        <div style={styles.links}>
          <Link to="/dashboard" style={styles.link(isActive('/dashboard'))}>Dashboard</Link>
          <Link to="/deliveries" style={styles.link(isActive('/deliveries'))}>Entregas</Link>
          <Link to="/residents" style={styles.link(isActive('/residents'))}>Moradores</Link>
          <Link to="/carriers" style={styles.link(isActive('/carriers'))}>Transportadoras</Link>
          <Link to="/buildings" style={styles.link(isActive('/buildings'))}>Prédios</Link>
          <button style={styles.logoutBtn} onClick={handleLogout}>Sair</button>
        </div>
      )}
    </nav>
  );
}
