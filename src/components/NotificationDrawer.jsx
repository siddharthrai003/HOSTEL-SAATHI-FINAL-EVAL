import React, { useState, useEffect } from 'react';
import { notificationService } from '../services/notificationService';

export const NotificationDrawer = ({ isOpen, onClose, onNotificationsChange }) => {
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    if (isOpen) {
      notificationService.getNotifications().then(setNotifications);
    }
  }, [isOpen]);

  const markAllAsRead = async () => {
    const updated = await notificationService.markAllRead();
    setNotifications(updated);
    if (onNotificationsChange) onNotificationsChange();
  };

  const clearAll = async () => {
    const updated = await notificationService.clearAll();
    setNotifications(updated);
    if (onNotificationsChange) onNotificationsChange();
  };

  if (!isOpen) return null;

  return (
    <div className={`notification-panel ${isOpen ? 'open' : ''}`}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderBottom: '1px solid var(--border)',
          paddingBottom: '12px'
        }}
      >
        <h3 style={{ fontSize: '1.1rem', fontWeight: 600 }}>
          <i className="fa-solid fa-bell" style={{ color: 'var(--accent)', marginRight: '6px' }}></i>
          Notifications
        </h3>
        <button
          onClick={onClose}
          style={{
            background: 'none',
            border: 'none',
            color: 'var(--text-secondary)',
            cursor: 'pointer',
            fontSize: '1.1rem'
          }}
          aria-label="Close notifications"
        >
          <i className="fa-solid fa-xmark"></i>
        </button>
      </div>

      <div style={{ display: 'flex', gap: '8px', margin: '12px 0' }}>
        <button
          className="btn-secondary"
          style={{ padding: '4px 10px', fontSize: '0.75rem' }}
          onClick={markAllAsRead}
        >
          Mark all read
        </button>
        <button
          className="btn-secondary"
          style={{ padding: '4px 10px', fontSize: '0.75rem' }}
          onClick={clearAll}
        >
          Clear
        </button>
      </div>

      <ul className="notification-list">
        {notifications.length === 0 ? (
          <p style={{ color: 'var(--text-secondary)', textAlign: 'center', marginTop: '24px' }}>
            No notifications available.
          </p>
        ) : (
          notifications.map(n => (
            <li
              key={n.id}
              className="notification-item"
              style={{ opacity: n.read ? 0.75 : 1 }}
            >
              <div style={{ fontWeight: n.read ? 400 : 600 }}>{n.text}</div>
              <div className="notification-time">{n.time}</div>
            </li>
          ))
        )}
      </ul>
    </div>
  );
};
