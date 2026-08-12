import React from 'react';
import { NavLink } from 'react-router-dom';

const styles = {
  nav: {
    background: '#1a365d',
    padding: '0 2rem',
    display: 'flex',
    alignItems: 'center',
    gap: '2rem',
    boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
  },
  brand: {
    color: '#fff',
    fontWeight: 700,
    fontSize: '1.2rem',
    padding: '1rem 0',
    textDecoration: 'none',
    letterSpacing: '0.5px',
  },
  link: {
    color: '#bee3f8',
    textDecoration: 'none',
    padding: '1rem 0.5rem',
    fontSize: '0.95rem',
    borderBottom: '3px solid transparent',
    transition: 'color 0.2s, border-color 0.2s',
  },
  activeLink: {
    color: '#fff',
    borderBottom: '3px solid #63b3ed',
  },
};

export default function Navbar() {
  return (
    <nav style={styles.nav}>
      <span style={styles.brand}>📦 Recepção</span>
      <NavLink
        to="/"
        end
        style={({ isActive }) => ({ ...styles.link, ...(isActive ? styles.activeLink : {}) })}
      >
        Entregas
      </NavLink>
      <NavLink
        to="/nova-entrega"
        style={({ isActive }) => ({ ...styles.link, ...(isActive ? styles.activeLink : {}) })}
      >
        + Nova Entrega
      </NavLink>
      <NavLink
        to="/destinatarios"
        style={({ isActive }) => ({ ...styles.link, ...(isActive ? styles.activeLink : {}) })}
      >
        Destinatários
      </NavLink>
    </nav>
  );
}
