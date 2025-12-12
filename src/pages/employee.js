import React, { useState, useEffect } from 'react';
import { employeeAPI } from '../api';
import '../styles/employeepage.css';

const Employee = () => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [newEmployee, setNewEmployee] = useState({
    email: '',
    firstName: '',
    lastName: '',
    position: '',
    department: '',
    salary: '',
    phoneNumber: '',
    address: '',
    dateOfBirth: '',
    nationalId: ''
  });
  const [generatedPassword, setGeneratedPassword] = useState('');

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    try {
      setLoading(true);
      const response = await employeeAPI.getAllEmployees();
      setEmployees(response.data);
    } catch (err) {
      setError('Failed to fetch employees');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    setNewEmployee({
      ...newEmployee,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const employeeData = {
        ...newEmployee,
        salary: parseFloat(newEmployee.salary),
        dateOfBirth: newEmployee.dateOfBirth
      };

      const response = await employeeAPI.createEmployee(employeeData);
      const createdEmployee = response.data;

      setGeneratedPassword(createdEmployee.generatedPassword);
      fetchEmployees();
      
      setNewEmployee({
        email: '',
        firstName: '',
        lastName: '',
        position: '',
        department: '',
        salary: '',
        phoneNumber: '',
        address: '',
        dateOfBirth: '',
        nationalId: ''
      });
      
      alert('Employee created successfully!');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create employee');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this employee?')) {
      try {
        await employeeAPI.deleteEmployee(id);
        fetchEmployees();
        alert('Employee deleted successfully!');
      } catch (err) {
        setError('Failed to delete employee');
      }
    }
  };

  const handleDeactivate = async (id) => {
    try {
      await employeeAPI.deactivateEmployee(id);
      fetchEmployees();
      alert('Employee deactivated successfully!');
    } catch (err) {
      setError('Failed to deactivate employee');
    }
  };

  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const canCreate = user.role === 'Admin' || user.role === 'Manager';

  return (
    <div className="employee">
      <div className="employee-header">
        <h1>Employee Management</h1>
        {canCreate && (
          <button 
            className="btn btn-primary"
            onClick={() => setShowForm(!showForm)}
          >
            {showForm ? 'Cancel' : 'Add New Employee'}
          </button>
        )}
      </div>

      {showForm && canCreate && (
        <div className="employee-form-container">
          <h2>Create New Employee</h2>
          {error && <div className="error-message">{error}</div>}
          
          {generatedPassword && (
            <div className="password-alert">
              <p><strong>Employee created successfully!</strong></p>
              <p>Generated Password: <code>{generatedPassword}</code></p>
              <p>Share this password with the employee. They should change it after first login.</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="employee-form">
            <div className="form-row">
              <div className="form-group">
                <label>First Name *</label>
                <input
                  type="text"
                  name="firstName"
                  value={newEmployee.firstName}
                  onChange={handleInputChange}
                  required
                />
              </div>
              
              <div className="form-group">
                <label>Last Name *</label>
                <input
                  type="text"
                  name="lastName"
                  value={newEmployee.lastName}
                  onChange={handleInputChange}
                  required
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Email *</label>
                <input
                  type="email"
                  name="email"
                  value={newEmployee.email}
                  onChange={handleInputChange}
                  required
                />
              </div>
              
              <div className="form-group">
                <label>Date of Birth *</label>
                <input
                  type="date"
                  name="dateOfBirth"
                  value={newEmployee.dateOfBirth}
                  onChange={handleInputChange}
                  required
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Position *</label>
                <input
                  type="text"
                  name="position"
                  value={newEmployee.position}
                  onChange={handleInputChange}
                  required
                />
              </div>
              
              <div className="form-group">
                <label>Department *</label>
                <input
                  type="text"
                  name="department"
                  value={newEmployee.department}
                  onChange={handleInputChange}
                  required
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Salary *</label>
                <input
                  type="number"
                  name="salary"
                  value={newEmployee.salary}
                  onChange={handleInputChange}
                  required
                />
              </div>
              
              <div className="form-group">
                <label>Phone Number</label>
                <input
                  type="tel"
                  name="phoneNumber"
                  value={newEmployee.phoneNumber}
                  onChange={handleInputChange}
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group full-width">
                <label>Address</label>
                <input
                  type="text"
                  name="address"
                  value={newEmployee.address}
                  onChange={handleInputChange}
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>National ID *</label>
                <input
                  type="text"
                  name="nationalId"
                  value={newEmployee.nationalId}
                  onChange={handleInputChange}
                  required
                />
              </div>
            </div>

            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Creating...' : 'Create Employee'}
            </button>
          </form>
        </div>
      )}

      <div className="employees-list">
        <h2>All Employees</h2>
        
        {loading ? (
          <p>Loading employees...</p>
        ) : error ? (
          <p className="error">{error}</p>
        ) : employees.length === 0 ? (
          <p>No employees found.</p>
        ) : (
          <div className="employees-table">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Position</th>
                  <th>Department</th>
                  <th>Salary</th>
                  <th>Status</th>
                  <th>Role</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {employees.map(emp => (
                  <tr key={emp.id}>
                    <td>{emp.employeeId}</td>
                    <td>{emp.firstName} {emp.lastName}</td>
                    <td>{emp.email}</td>
                    <td>{emp.position}</td>
                    <td>{emp.department}</td>
                    <td>${emp.salary.toLocaleString()}</td>
                    <td>
                      <span className={`status ${emp.isActive ? 'active' : 'inactive'}`}>
                        {emp.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td>{emp.role}</td>
                    <td>
                      <div className="action-buttons">
                        {canCreate && (
                          <>
                            <button 
                              onClick={() => handleDeactivate(emp.id)}
                              className="btn btn-warning"
                            >
                              Deactivate
                            </button>
                            <button 
                              onClick={() => handleDelete(emp.id)}
                              className="btn btn-danger"
                            >
                              Delete
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Employee;