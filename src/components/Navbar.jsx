import React, { useState, useEffect } from 'react';
import { NavLink, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { notificationService } from '../services/notificationService';
import { NotificationDrawer } from './NotificationDrawer';

export const Navbar = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifPanelOpen, setNotifPanelOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const refreshUnreadCount = async () => {
    const notifications = await notificationService.getNotifications();
    setUnreadCount(notifications.filter(n => !n.read).length);
  };

  useEffect(() => {
    refreshUnreadCount();
  }, [notifPanelOpen, location.pathname, user]);

  const handleLogout = () => {
    logout();
    showToast('You have been logged out successfully.', 'fa-circle-check');
    navigate('/signin');
  };

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
  };

  return (
    <>
      <header className="navbar">
        <div className="nav-container">
          <Link to="/" className="brand-logo" onClick={closeMobileMenu}>
            <i className="fa-solid fa-building-user"></i>
            <span>HOSTEL SAATHI</span>
          </Link>

          <nav aria-label="Main Navigation">
            <ul
              className="nav-links"
              style={{
                display: mobileMenuOpen ? 'flex' : undefined,
                flexDirection: mobileMenuOpen ? 'column' : undefined,
                position: mobileMenuOpen ? 'absolute' : undefined,
                top: mobileMenuOpen ? 'var(--nav-height)' : undefined,
                left: mobileMenuOpen ? '0' : undefined,
                right: mobileMenuOpen ? '0' : undefined,
                background: mobileMenuOpen ? 'var(--card-solid)' : undefined,
                padding: mobileMenuOpen ? '20px 24px' : undefined,
                borderBottom: mobileMenuOpen ? '1px solid var(--border)' : undefined,
                boxShadow: mobileMenuOpen ? 'var(--shadow-hover)' : undefined,
                zIndex: mobileMenuOpen ? 2500 : undefined,
                gap: mobileMenuOpen ? '14px' : undefined
              }}
            >
              <li className="nav-item">
                <NavLink
                  to="/"
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                  onClick={closeMobileMenu}
                >
                  <i className="fa-solid fa-house"></i> Home
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink
                  to="/dashboard"
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                  onClick={closeMobileMenu}
                >
                  <i className="fa-solid fa-chart-pie"></i> Dashboard
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink
                  to="/complaint"
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                  onClick={closeMobileMenu}
                >
                  <i className="fa-solid fa-pen-to-square"></i> Register Complaint
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink
                  to="/history"
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                  onClick={closeMobileMenu}
                >
                  <i className="fa-solid fa-clock-rotate-left"></i> History
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink
                  to="/profile"
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                  onClick={closeMobileMenu}
                >
                  <i className="fa-solid fa-user"></i> Profile
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink
                  to="/feedback"
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                  onClick={closeMobileMenu}
                >
                  <i className="fa-solid fa-star"></i> Feedback
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink
                  to="/contact"
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                  onClick={closeMobileMenu}
                >
                  <i className="fa-solid fa-envelope"></i> Contact
                </NavLink>
              </li>
            </ul>
          </nav>

          <div className="nav-actions">
            <button
              className="icon-btn"
              onClick={toggleTheme}
              title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
              type="button"
            >
              <i className={`fa-solid ${theme === 'dark' ? 'fa-sun' : 'fa-moon'}`}></i>
            </button>

            <button
              className="icon-btn"
              onClick={() => setNotifPanelOpen(!notifPanelOpen)}
              title="Notifications"
              type="button"
              style={{ position: 'relative' }}
            >
              <i className="fa-solid fa-bell"></i>
              {unreadCount > 0 && <span className="badge-dot"></span>}
            </button>

            {user ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span
                  style={{
                    fontSize: '0.82rem',
                    color: 'var(--text-secondary)',
                    fontWeight: 500,
                    maxWidth: '120px',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis'
                  }}
                  title={user.name}
                >
                  {user.name.split(' ')[0]}
                </span>
                <button
                  onClick={handleLogout}
                  className="btn-secondary"
                  style={{ padding: '6px 14px', fontSize: '0.82rem' }}
                  type="button"
                >
                  <i className="fa-solid fa-arrow-right-from-bracket"></i> Logout
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', gap: '8px' }}>
                <Link
                  to="/signin"
                  className="btn-secondary"
                  style={{ padding: '6px 14px', fontSize: '0.82rem' }}
                  onClick={closeMobileMenu}
                >
                  <i className="fa-solid fa-right-to-bracket"></i> Sign In
                </Link>
                <Link
                  to="/signup"
                  className="btn-primary"
                  style={{ padding: '6px 14px', fontSize: '0.82rem' }}
                  onClick={closeMobileMenu}
                >
                  <i className="fa-solid fa-user-plus"></i> Sign Up
                </Link>
              </div>
            )}

            <button
              className="mobile-toggle"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              type="button"
              aria-label="Toggle Navigation Menu"
            >
              <i className={`fa-solid ${mobileMenuOpen ? 'fa-xmark' : 'fa-bars'}`}></i>
            </button>
          </div>
        </div>
      </header>

      <NotificationDrawer
        isOpen={notifPanelOpen}
        onClose={() => setNotifPanelOpen(false)}
        onNotificationsChange={refreshUnreadCount}
      />
    </>
  );
};
