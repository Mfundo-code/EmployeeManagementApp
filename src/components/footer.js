import React from 'react';
import '../styles/footerstyels.css';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-container">
        <p>&copy; {new Date().getFullYear()} Employee Management System</p>
        <p>All rights reserved</p>
      </div>
    </footer>
  );
};

export default Footer;