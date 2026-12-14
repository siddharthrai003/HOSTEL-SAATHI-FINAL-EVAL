import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authService } from '../services/authService';
import { useToast } from '../context/ToastContext';
import { Captcha } from '../components/Captcha';

export const ForgotPassword = () => {
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [captchaInput, setCaptchaInput] = useState('');
  const [currentCaptcha, setCurrentCaptcha] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [captchaKey, setCaptchaKey] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const refreshCaptcha = () => {
    setCaptchaKey(prev => prev + 1);
    setCaptchaInput('');
  };

  const handlePasswordReset = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    setErrorMessage('');

    if (captchaInput.trim().toUpperCase() !== currentCaptcha.toUpperCase()) {
      setErrorMessage('Incorrect CAPTCHA code. Please try again.');
      showToast('Incorrect CAPTCHA code.', 'fa-triangle-exclamation');
      refreshCaptcha();
      return;
    }

    if (!newPassword || newPassword.length < 6) {
      setErrorMessage('New password must be at least 6 characters long.');
      showToast('Password must be at least 6 characters.', 'fa-triangle-exclamation');
      return;
    }

    setIsSubmitting(true);
    const result = await authService.resetPassword(email, newPassword);
    setIsSubmitting(false);

    if (!result.success) {
      setErrorMessage(result.error);
      showToast(result.error, 'fa-triangle-exclamation');
      refreshCaptcha();
      return;
    }

    showToast('Password updated successfully! Please sign in with your new password.', 'fa-circle-check');
    setTimeout(() => {
      navigate('/signin');
    }, 1200);
  };

  return (
    <main
      className="page-wrapper"
      style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 'calc(100vh - 140px)' }}
    >
      <div className="form-card" style={{ width: '100%', maxWidth: '480px' }}>
        <div style={{ textAlign: 'center', marginBottom: '20px' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '54px',
              height: '54px',
              borderRadius: '50%',
              background: 'var(--accent-light)',
              color: 'var(--accent)',
              fontSize: '1.5rem',
              marginBottom: '12px'
            }}
          >
            <i className="fa-solid fa-key"></i>
          </div>
          <h2 className="page-title" style={{ fontSize: '1.8rem' }}>Reset Password</h2>
          <p className="page-subtitle">Update your password for your registered demo account</p>
        </div>

        {/* College Viva Prototype Disclosure Note */}
        <div
          style={{
            background: 'var(--bg-tertiary)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-md)',
            padding: '12px 14px',
            marginBottom: '20px',
            fontSize: '0.82rem',
            color: 'var(--text-secondary)',
            lineHeight: 1.5
          }}
        >
          <strong style={{ color: 'var(--text-primary)' }}>
            <i className="fa-solid fa-shield-halved" style={{ marginRight: '6px', color: 'var(--accent)' }}></i>
            Frontend Prototype Note:
          </strong><br />
          In production, a password reset link is securely dispatched via SMTP email backend. In this college demo,
          the password is direct-updated in LocalStorage for registered student accounts.
        </div>

        {errorMessage && (
          <div
            style={{
              background: 'rgba(255, 59, 48, 0.12)',
              border: '1px solid #d70015',
              color: '#d70015',
              padding: '10px 14px',
              borderRadius: 'var(--radius-sm)',
              fontSize: '0.85rem',
              marginBottom: '16px'
            }}
          >
            <i className="fa-solid fa-triangle-exclamation" style={{ marginRight: '6px' }}></i>
            {errorMessage}
          </div>
        )}

        <form onSubmit={handlePasswordReset}>
          <div className="form-group" style={{ marginBottom: '16px' }}>
            <label className="form-label">Registered Student Email</label>
            <input
              type="email"
              className="form-input"
              placeholder="e.g. aarav.sharma@hostel.edu"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group" style={{ marginBottom: '16px' }}>
            <label className="form-label">New Password (min 6 chars)</label>
            <input
              type="password"
              className="form-input"
              placeholder="Enter new password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />
          </div>

          <div className="form-group" style={{ marginBottom: '20px' }}>
            <label className="form-label">CAPTCHA Verification</label>
            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
              <input
                type="text"
                className="form-input"
                placeholder="Captcha"
                value={captchaInput}
                onChange={(e) => setCaptchaInput(e.target.value)}
                required
                style={{ flex: 1 }}
              />
              <Captcha key={captchaKey} onGenerate={setCurrentCaptcha} />
            </div>
          </div>

          <button
            type="submit"
            className="btn-primary"
            style={{ width: '100%', justifyContent: 'center', padding: '12px' }}
          >
            <i className="fa-solid fa-shield-halved" style={{ marginRight: '8px' }}></i> Update Password
          </button>

          <p style={{ textAlign: 'center', fontSize: '0.88rem', color: 'var(--text-secondary)', marginTop: '20px' }}>
            Remembered your password? <Link to="/signin" style={{ fontWeight: 600 }}>Back to Sign In</Link>
          </p>
        </form>
      </div>
    </main>
  );
};
