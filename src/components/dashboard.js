import React, { useState, useEffect } from 'react';
import { employeeAPI } from '../api';
import '../styles/dashboard.css';

const Dashboard = () => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    managers: 0,
    admins: 0
  });

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    try {
      setLoading(true);
      const response = await employeeAPI.getAllEmployees();
      const data = response.data;
      
      setEmployees(data);
      
      const total = data.length;
      const active = data.filter(emp => emp.isActive).length;
      const managers = data.filter(emp => emp.role === 'Manager').length;
      const admins = data.filter(emp => emp.role === 'Admin').length;
      
      setStats({ total, active, managers, admins });
    } catch (err) {
      setError('Failed to fetch employees');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const user = JSON.parse(localStorage.getItem('user') || '{}');

  return (
    <div className="dashboard">
      <h1>Dashboard</h1>
      <div className="welcome-message">
        <h2>Welcome back, {user.firstName} {user.lastName}!</h2>
        <p>Role: {user.role}</p>
        <p>Email: {user.email}</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <h3>Total Employees</h3>
          <p className="stat-number">{stats.total}</p>
        </div>
        
        <div className="stat-card">
          <h3>Active Employees</h3>
          <p className="stat-number">{stats.active}</p>
        </div>
        
        <div className="stat-card">
          <h3>Managers</h3>
          <p className="stat-number">{stats.managers}</p>
        </div>
        
        <div className="stat-card">
          <h3>Admins</h3>
          <p className="stat-number">{stats.admins}</p>
        </div>
      </div>

      <div className="recent-employees">
        <h2>Recent Employees</h2>
        {loading ? (
          <p>Loading...</p>
        ) : error ? (
          <p className="error">{error}</p>
        ) : (
          <div className="employees-list">
            {employees.slice(0, 5).map(emp => (
              <div key={emp.id} className="employee-card">
                <div className="employee-info">
                  <h4>{emp.firstName} {emp.lastName}</h4>
                  <p>{emp.position} - {emp.department}</p>
                  <p>Employee ID: {emp.employeeId}</p>
                  <p>Status: {emp.isActive ? 'Active' : 'Inactive'}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;