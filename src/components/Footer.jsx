import React from 'react';
import { Link } from 'react-router-dom';

export const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-col">
          <h4 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <i className="fa-solid fa-building-user" style={{ color: 'var(--accent)' }}></i> HOSTEL SAATHI
          </h4>
          <p style={{ marginTop: '8px', lineHeight: 1.6 }}>
            Empowering students with modern, seamless, and transparent hostel maintenance management.
          </p>
        </div>

        <div className="footer-col">
          <h4>Navigation</h4>
          <ul>
            <li><Link to="/">Home</Link></li>
            <li><Link to="/dashboard">Student Dashboard</Link></li>
            <li><Link to="/complaint">Register Complaint</Link></li>
            <li><Link to="/history">Complaint History</Link></li>
          </ul>
        </div>

        <div className="footer-col">
          <h4>Account & Support</h4>
          <ul>
            <li><Link to="/profile">Student Profile</Link></li>
            <li><Link to="/feedback">Submit Feedback</Link></li>
            <li><Link to="/contact">Hostel Office Contact</Link></li>
            <li><Link to="/signin">Sign In</Link></li>
          </ul>
        </div>

        <div className="footer-col">
          <h4>Hostel Office</h4>
          <p><i className="fa-solid fa-location-dot" style={{ marginRight: '6px' }}></i> Martin Luther Block, Campus Hostel</p>
          <p><i className="fa-solid fa-phone" style={{ marginRight: '6px' }}></i> +91 (011) 2874-9901</p>
          <p><i className="fa-solid fa-envelope" style={{ marginRight: '6px' }}></i> warden@hostelsaathi.edu</p>
        </div>
      </div>

      <div className="footer-bottom">
        <p>&copy; 2026 HOSTEL SAATHI. All rights reserved. MADE BY SIDDHARTH, MANIK, BHARAT</p>
        <div style={{ display: 'flex', gap: '16px' }}>
          <span style={{ cursor: 'pointer' }}>Privacy Policy</span>
          <span style={{ cursor: 'pointer' }}>Terms of Service</span>
        </div>
      </div>
    </footer>
  );
};
