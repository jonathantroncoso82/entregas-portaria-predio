import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const styles = {
  nav: {
    background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)',
    padding: '0 24px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: '60px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
  },
  brand: {
    color: '#e94560',
    fontWeight: 700,
    fontSize: '1.1rem',
    textDecoration: 'none',
    letterSpacing: '0.5px',
  },
  links: {
    display: 'flex',
    gap: '8px',
    alignItems: 'center',
  },
  link: (active) => ({
    color: active ? '#e94560' : '#a8b2d8',
    textDecoration: 'none',
    padding: '6px 14px',
    borderRadius: '6px',
    fontSize: '0.9rem',
    fontWeight: active ? 600 : 400,
    background: active ? 'rgba(233,69,96,0.12)' : 'transparent',
    transition: 'all 0.2s',
  }),
  logoutBtn: {
    background: '#e94560',
    color: '#fff',
    border: 'none',
    padding: '6px 14px',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '0.9rem',
    fontWeight: 600,
    marginLeft: '8px',
  },
  userInfo: {
    color: '#a8b2d8',
    fontSize: '0.85rem',
    marginRight: '8px',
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
      <Link to="/dashboard" style={styles.brand}>📦 Recepção</Link>
      <div style={styles.links}>
        <Link to="/dashboard" style={styles.link(isActive('/dashboard'))}>Dashboard</Link>
        <Link to="/deliveries" style={styles.link(isActive('/deliveries'))}>Entregas</Link>
        <Link to="/residents" style={styles.link(isActive('/residents'))}>Moradores</Link>
        <Link to="/carriers" style={styles.link(isActive('/carriers'))}>Transportadoras</Link>
        <span style={styles.userInfo}>| {user?.name || user?.username}</span>
        <button style={styles.logoutBtn} onClick={handleLogout}>Sair</button>
      </div>
    </nav>
  );
}
