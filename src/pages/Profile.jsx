import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { authService } from '../services/authService';

export const Profile = () => {
  const { user, updateProfile } = useAuth();
  const { showToast } = useToast();

  const [formData, setFormData] = useState({
    name: 'Aarav Sharma',
    studentId: 'HS2024-8849',
    email: 'aarav.sharma@hostel.edu',
    phone: '+91 98765 43210',
    block: 'Block B',
    room: '304',
    avatar: ''
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmNewPassword: ''
  });

  useEffect(() => {
    const activeUser = user || authService.getCurrentUser();
    if (activeUser) {
      setFormData({
        name: activeUser.name || 'Aarav Sharma',
        studentId: activeUser.studentId || 'HS2024-8849',
        email: activeUser.email || 'aarav.sharma@hostel.edu',
        phone: activeUser.phone || '+91 98765 43210',
        block: activeUser.block || 'Block B',
        room: activeUser.room || '304',
        avatar: activeUser.avatar || ''
      });
    }
  }, [user]);

  const handleProfileChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleAvatarUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        showToast('Please select a valid image file.', 'fa-triangle-exclamation');
        return;
      }
      if (file.size > 3 * 1024 * 1024) {
        showToast('Avatar image must be under 3MB.', 'fa-triangle-exclamation');
        return;
      }
      const reader = new FileReader();
      reader.onload = async (event) => {
        const newAvatar = event.target.result;
        setFormData(prev => ({ ...prev, avatar: newAvatar }));
        const result = await updateProfile({ ...formData, avatar: newAvatar });
        if (result && result.success) {
          showToast('Profile picture updated successfully!', 'fa-circle-check');
        } else {
          showToast(result?.error || 'Avatar update failed.', 'fa-triangle-exclamation');
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || formData.name.trim().length < 2) {
      showToast('Name must be at least 2 characters.', 'fa-triangle-exclamation');
      return;
    }
    if (!formData.phone.trim() || formData.phone.replace(/[^0-9]/g, '').length < 10) {
      showToast('Please enter a valid 10-digit phone number.', 'fa-triangle-exclamation');
      return;
    }

    const result = await updateProfile(formData);
    if (result && result.success) {
      showToast('Profile updated successfully!', 'fa-circle-check');
    } else {
      showToast(result?.error || 'Profile update failed.', 'fa-triangle-exclamation');
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (!passwordData.currentPassword) {
      showToast('Please enter your current password.', 'fa-triangle-exclamation');
      return;
    }
    if (passwordData.newPassword.length < 6) {
      showToast('New password must be at least 6 characters.', 'fa-triangle-exclamation');
      return;
    }
    if (passwordData.newPassword !== passwordData.confirmNewPassword) {
      showToast('New passwords do not match.', 'fa-triangle-exclamation');
      return;
    }

    const active = user || authService.getCurrentUser();
    const email = active?.email || formData.email;
    const result = await authService.resetPassword(
      email,
      passwordData.newPassword,
      passwordData.currentPassword
    );
    if (result.success) {
      showToast('Password changed successfully!', 'fa-circle-check');
      setPasswordData({ currentPassword: '', newPassword: '', confirmNewPassword: '' });
    } else {
      showToast(result.error, 'fa-triangle-exclamation');
    }
  };

  return (
    <main className="page-wrapper">
      <div className="page-header" style={{ textAlign: 'center', maxWidth: '600px', margin: '0 auto 32px' }}>
        <h1 className="page-title">Student Profile</h1>
        <p className="page-subtitle">Manage your personal credentials, hostel assignment, and security settings.</p>
      </div>

      <div className="bento-grid" style={{ maxWidth: '900px', margin: '0 auto' }}>
        {/* Left Bento: Avatar & Summary */}
        <div className="bento-card col-4" style={{ textAlign: 'center', alignItems: 'center' }}>
          <div style={{ position: 'relative', marginBottom: '20px' }}>
            <div
              style={{
                width: '120px',
                height: '120px',
                borderRadius: '50%',
                overflow: 'hidden',
                background: 'var(--bg-tertiary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: '3px solid var(--accent)',
                boxShadow: 'var(--shadow-card)'
              }}
            >
              {formData.avatar ? (
                <img
                  src={formData.avatar}
                  alt="Student Avatar"
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              ) : (
                <i className="fa-solid fa-user-graduate" style={{ fontSize: '3.5rem', color: 'var(--text-secondary)' }}></i>
              )}
            </div>
            <button
              type="button"
              className="btn-primary"
              style={{
                position: 'absolute',
                bottom: 0,
                right: 0,
                padding: '6px',
                width: '34px',
                height: '34px',
                borderRadius: '50%',
                justifyContent: 'center'
              }}
              onClick={() => document.getElementById('profile-avatar-input').click()}
              title="Change Profile Picture"
            >
              <i className="fa-solid fa-camera" style={{ fontSize: '0.85rem' }}></i>
            </button>
            <input
              type="file"
              id="profile-avatar-input"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={handleAvatarUpload}
            />
          </div>

          <h3 className="bento-title" style={{ marginBottom: '4px' }}>
            {formData.name || 'Student Name'}
          </h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--accent)', fontWeight: 600, marginBottom: '12px' }}>
            Roll ID: {formData.studentId}
          </p>

          <div
            style={{
              width: '100%',
              borderTop: '1px solid var(--border)',
              paddingTop: '16px',
              textAlign: 'left',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
              fontSize: '0.88rem'
            }}
          >
            <div>
              <i className="fa-solid fa-building" style={{ color: 'var(--accent)', width: '22px' }}></i>
              <span>{formData.block}</span>
            </div>
            <div>
              <i className="fa-solid fa-door-closed" style={{ color: 'var(--accent)', width: '22px' }}></i>
              <span>Room {formData.room}</span>
            </div>
            <div>
              <i className="fa-solid fa-envelope" style={{ color: 'var(--accent)', width: '22px' }}></i>
              <span style={{ wordBreak: 'break-all' }}>{formData.email}</span>
            </div>
            <div>
              <i className="fa-solid fa-phone" style={{ color: 'var(--accent)', width: '22px' }}></i>
              <span>{formData.phone}</span>
            </div>
          </div>
        </div>

        {/* Right Bento: Edit Details & Password */}
        <div className="bento-card col-8">
          <h3 className="bento-title" style={{ marginBottom: '20px' }}>
            <i className="fa-solid fa-user-pen" style={{ color: 'var(--accent)', marginRight: '8px' }}></i>
            Edit Profile Details
          </h3>

          <form onSubmit={handleProfileSubmit}>
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input
                  type="text"
                  name="name"
                  className="form-input"
                  value={formData.name}
                  onChange={handleProfileChange}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Student ID (Read-only)</label>
                <input
                  type="text"
                  className="form-input"
                  value={formData.studentId}
                  readOnly
                  style={{ opacity: 0.7, cursor: 'not-allowed' }}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input
                  type="email"
                  name="email"
                  className="form-input"
                  value={formData.email}
                  onChange={handleProfileChange}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <input
                  type="tel"
                  name="phone"
                  className="form-input"
                  value={formData.phone}
                  onChange={handleProfileChange}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Hostel Block</label>
                <select
                  name="block"
                  className="form-select"
                  value={formData.block}
                  onChange={handleProfileChange}
                  required
                >
                  <option value="Block A">Block A</option>
                  <option value="Block B">Block B</option>
                  <option value="Block C">Block C</option>
                  <option value="Block D">Block D (Girls)</option>
                  <option value="International">International Block</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Room Number</label>
                <input
                  type="text"
                  name="room"
                  className="form-input"
                  value={formData.room}
                  onChange={handleProfileChange}
                  required
                />
              </div>
            </div>

            <button type="submit" className="btn-primary" style={{ marginTop: '24px', padding: '10px 24px' }}>
              <i className="fa-solid fa-floppy-disk" style={{ marginRight: '6px' }}></i> Save Profile Info
            </button>
          </form>

          <hr style={{ margin: '30px 0', border: 'none', borderTop: '1px solid var(--border)' }} />

          {/* Change Password Section */}
          <h3 className="bento-title" style={{ marginBottom: '20px' }}>
            <i className="fa-solid fa-key" style={{ color: 'var(--accent)', marginRight: '8px' }}></i>
            Change Account Password
          </h3>

          <form onSubmit={handlePasswordSubmit}>
            <div className="form-grid">
              <div className="form-group full-width">
                <label className="form-label">Current Password</label>
                <input
                  type="password"
                  className="form-input"
                  placeholder="Enter current password (demo: password123)"
                  value={passwordData.currentPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">New Password (min 6 chars)</label>
                <input
                  type="password"
                  className="form-input"
                  placeholder="Enter new password"
                  value={passwordData.newPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Confirm New Password</label>
                <input
                  type="password"
                  className="form-input"
                  placeholder="Confirm new password"
                  value={passwordData.confirmNewPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, confirmNewPassword: e.target.value })}
                  required
                />
              </div>
            </div>

            <button type="submit" className="btn-secondary" style={{ marginTop: '18px', padding: '10px 24px' }}>
              <i className="fa-solid fa-shield-halved" style={{ marginRight: '6px' }}></i> Update Password
            </button>
          </form>
        </div>
      </div>
    </main>
  );
};
