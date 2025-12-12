import React from 'react';
import { Link } from 'react-router-dom';
import '../styles/homepage.css';

const Home = () => {
  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  return (
    <div className="home">
      <div className="hero">
        <h1>Employee Management System</h1>
        <p>Streamline your employee management process with our comprehensive solution</p>
        
        {token ? (
          <div className="welcome-section">
            <h2>Welcome, {user.firstName}!</h2>
            <div className="action-buttons">
              <Link to="/dashboard" className="btn btn-primary">
                Go to Dashboard
              </Link>
              <Link to="/employee" className="btn btn-secondary">
                Manage Employees
              </Link>
            </div>
          </div>
        ) : (
          <div className="cta-section">
            <p>Please login to access the system</p>
            <Link to="/login" className="btn btn-primary">
              Login
            </Link>
          </div>
        )}
      </div>

      <div className="features">
        <div className="feature">
          <h3>Employee Management</h3>
          <p>Add, edit, and manage employee records with ease</p>
        </div>
        
        <div className="feature">
          <h3>Secure Authentication</h3>
          <p>Role-based access control with JWT security</p>
        </div>
        
        <div className="feature">
          <h3>Real-time Updates</h3>
          <p>Get instant updates on employee status and information</p>
        </div>
      </div>
    </div>
  );
};

export default Home;