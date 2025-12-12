import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import '../styles/headerstyles.css';

const Header = () => {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <header className="header">
      <div className="header-container">
        <div className="logo">
          <Link to="/">Employee Management</Link>
        </div>
        
        <nav className="nav">
          <Link to="/">Home</Link>
          
          {token ? (
            <>
              <Link to="/dashboard">Dashboard</Link>
              <Link to="/employee">Employees</Link>
              <span className="user-info">
                Welcome, {user.firstName || 'User'} ({user.role})
              </span>
              <button onClick={handleLogout} className="logout-btn">
                Logout
              </button>
            </>
          ) : (
            <Link to="/login">Login</Link>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Header;