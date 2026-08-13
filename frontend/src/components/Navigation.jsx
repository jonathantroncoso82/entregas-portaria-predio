import React from 'react';
import { Link } from 'react-router-dom';
import './Navigation.css';

const Navigation = () => {
  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo">
          Nava Flow
        </Link>
        <ul className="nav-menu">
          <li className="nav-item">
            <Link to="/" className="nav-link">
              Home
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/queries" className="nav-link">
              Queries
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/reports" className="nav-link">
              Reports
            </Link>
          </li>
        </ul>
      </div>
    </nav>
  );
};

export default Navigation;
