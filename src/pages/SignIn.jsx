import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Captcha } from '../components/Captcha';

export const SignIn = () => {
  const { user, login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [captchaInput, setCaptchaInput] = useState('');
  const [currentCaptcha, setCurrentCaptcha] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [captchaKey, setCaptchaKey] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // If already logged in, redirect to dashboard
  useEffect(() => {
    if (user) {
      navigate('/dashboard', { replace: true });
    }
  }, [user, navigate]);

  const refreshCaptcha = () => {
    setCaptchaKey(prev => prev + 1);
    setCaptchaInput('');
  };

  const handleSignIn = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    setErrorMessage('');

    // 1. Validate CAPTCHA
    if (captchaInput.trim().toUpperCase() !== currentCaptcha.toUpperCase()) {
      setErrorMessage('Incorrect CAPTCHA code. Please try again.');
      showToast('Incorrect CAPTCHA code.', 'fa-triangle-exclamation');
      refreshCaptcha();
      return;
    }

    // 2. Perform Login verification via REST API
    setIsSubmitting(true);
    const result = await login(identifier, password);
    setIsSubmitting(false);

    if (!result.success) {
      setErrorMessage(result.error);
      showToast(result.error, 'fa-triangle-exclamation');
      refreshCaptcha();
      return;
    }

    // 3. Success
    showToast(`Welcome back, ${result.user.name}!`, 'fa-circle-check');
    const redirectPath = location.state?.from?.pathname || '/dashboard';
    navigate(redirectPath, { replace: true });
  };

  // Helper button to quick-fill demo accounts for evaluator convenience
  const fillDemoAccount = (email, pass) => {
    setIdentifier(email);
    setPassword(pass);
    setErrorMessage('');
  };

  return (
    <main
      className="page-wrapper"
      style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 'calc(100vh - 140px)' }}
    >
      <div className="form-card" style={{ width: '100%', maxWidth: '460px' }}>
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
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
            <i className="fa-solid fa-lock"></i>
          </div>
          <h2 className="page-title" style={{ fontSize: '1.8rem' }}>Student Sign In</h2>
          <p className="page-subtitle">Access your hostel maintenance account</p>
        </div>

        {/* Demo Credentials Helper Box for College Evaluator */}
        <div
          style={{
            background: 'var(--bg-tertiary)',
            border: '1px dashed var(--border-strong)',
            borderRadius: 'var(--radius-md)',
            padding: '12px 14px',
            marginBottom: '20px',
            fontSize: '0.82rem'
          }}
        >
          <div style={{ fontWeight: 600, color: 'var(--accent)', marginBottom: '6px' }}>
            <i className="fa-solid fa-circle-info" style={{ marginRight: '6px' }}></i>
            Demo Evaluation Accounts:
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
            <span><strong>Aarav Sharma:</strong> aarav.sharma@hostel.edu</span>
            <button
              type="button"
              className="btn-secondary"
              style={{ padding: '2px 8px', fontSize: '0.72rem' }}
              onClick={() => fillDemoAccount('aarav.sharma@hostel.edu', 'password123')}
            >
              Fill
            </button>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span><strong>Priya Patel:</strong> priya.patel@hostel.edu</span>
            <button
              type="button"
              className="btn-secondary"
              style={{ padding: '2px 8px', fontSize: '0.72rem' }}
              onClick={() => fillDemoAccount('priya.patel@hostel.edu', 'password123')}
            >
              Fill
            </button>
          </div>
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

        <form onSubmit={handleSignIn}>
          <div className="form-group" style={{ marginBottom: '16px' }}>
            <label className="form-label">Email or Student ID</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g. aarav.sharma@hostel.edu or HS2024-8849"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              required
            />
          </div>

          <div className="form-group" style={{ marginBottom: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label className="form-label">Password</label>
              <Link to="/forgot-password" style={{ fontSize: '0.8rem' }}>Forgot password?</Link>
            </div>
            <input
              type="password"
              className="form-input"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <div className="form-group" style={{ marginBottom: '20px' }}>
            <label className="form-label">CAPTCHA Verification</label>
            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
              <input
                type="text"
                className="form-input"
                placeholder="Enter CAPTCHA"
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
            <i className="fa-solid fa-arrow-right-to-bracket" style={{ marginRight: '8px' }}></i> Sign In to Portal
          </button>

          <p style={{ textAlign: 'center', fontSize: '0.88rem', color: 'var(--text-secondary)', marginTop: '20px' }}>
            Don't have an account? <Link to="/signup" style={{ fontWeight: 600 }}>Sign Up</Link>
          </p>
        </form>
      </div>
    </main>
  );
};
