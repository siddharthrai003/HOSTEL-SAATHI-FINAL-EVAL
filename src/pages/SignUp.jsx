import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Captcha } from '../components/Captcha';

export const SignUp = () => {
  const { user, register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    studentId: '',
    email: '',
    phone: '',
    block: 'Block B',
    room: '',
    password: '',
    confirmPassword: ''
  });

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

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const refreshCaptcha = () => {
    setCaptchaKey(prev => prev + 1);
    setCaptchaInput('');
  };

  const handleSignUp = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    setErrorMessage('');

    const { name, studentId, email, phone, block, room, password, confirmPassword } = formData;

    // 1. Validation checks
    if (!name.trim() || name.trim().length < 2) {
      setErrorMessage('Please enter a valid full name (minimum 2 characters).');
      showToast('Name must be at least 2 characters.', 'fa-triangle-exclamation');
      return;
    }

    if (!studentId.trim() || studentId.trim().length < 3) {
      setErrorMessage('Please enter a valid Student Roll/ID.');
      showToast('Invalid Student Roll/ID.', 'fa-triangle-exclamation');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setErrorMessage('Please enter a valid email address.');
      showToast('Invalid email address format.', 'fa-triangle-exclamation');
      return;
    }

    const phoneDigits = phone.replace(/[^0-9]/g, '');
    if (phoneDigits.length < 10) {
      setErrorMessage('Please enter a valid 10-digit phone number.');
      showToast('Phone number must have at least 10 digits.', 'fa-triangle-exclamation');
      return;
    }

    if (!block) {
      setErrorMessage('Please select your hostel block.');
      return;
    }

    if (!room.trim()) {
      setErrorMessage('Please enter your room number.');
      return;
    }

    if (!password || password.length < 6) {
      setErrorMessage('Password must be at least 6 characters long.');
      showToast('Password is too short (min 6 chars).', 'fa-triangle-exclamation');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match. Please verify your passwords.');
      showToast('Passwords do not match!', 'fa-triangle-exclamation');
      return;
    }

    if (captchaInput.trim().toUpperCase() !== currentCaptcha.toUpperCase()) {
      setErrorMessage('Incorrect CAPTCHA code. Please try again.');
      showToast('Incorrect CAPTCHA.', 'fa-triangle-exclamation');
      refreshCaptcha();
      return;
    }

    // 2. Register via AuthContext (REST API)
    setIsSubmitting(true);
    const result = await register({
      name,
      studentId,
      email,
      phone,
      block,
      room,
      password
    });
    setIsSubmitting(false);

    if (!result.success) {
      setErrorMessage(result.error);
      showToast(result.error, 'fa-triangle-exclamation');
      refreshCaptcha();
      return;
    }

    // 3. Success
    showToast(`Account created! Welcome to Hostel Saathi, ${result.user.name}.`, 'fa-circle-check');
    navigate('/dashboard');
  };

  return (
    <main
      className="page-wrapper"
      style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 'calc(100vh - 140px)' }}
    >
      <div className="form-card" style={{ width: '100%', maxWidth: '650px' }}>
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
            <i className="fa-solid fa-user-plus"></i>
          </div>
          <h2 className="page-title" style={{ fontSize: '1.8rem' }}>Create Student Account</h2>
          <p className="page-subtitle">Register to access your hostel complaint portal</p>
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

        <form onSubmit={handleSignUp}>
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input
                type="text"
                name="name"
                className="form-input"
                placeholder="e.g. Aarav Sharma"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Student Roll/ID</label>
              <input
                type="text"
                name="studentId"
                className="form-input"
                placeholder="e.g. HS2024-8849"
                value={formData.studentId}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input
                type="email"
                name="email"
                className="form-input"
                placeholder="student@hostel.edu"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Phone Number</label>
              <input
                type="tel"
                name="phone"
                className="form-input"
                placeholder="+91 98765 43210"
                value={formData.phone}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Hostel Block</label>
              <select
                name="block"
                className="form-select"
                value={formData.block}
                onChange={handleChange}
                required
              >
                <option value="">Select Block...</option>
                <option value="Block A">Block A (Boys)</option>
                <option value="Block B">Block B (Boys)</option>
                <option value="Block C">Block C (Boys)</option>
                <option value="Block D">Block D (Girls)</option>
                <option value="International">International Hostel</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Room Number</label>
              <input
                type="text"
                name="room"
                className="form-input"
                placeholder="e.g. 304"
                value={formData.room}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Password (min 6 chars)</label>
              <input
                type="password"
                name="password"
                className="form-input"
                placeholder="••••••••"
                value={formData.password}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Confirm Password</label>
              <input
                type="password"
                name="confirmPassword"
                className="form-input"
                placeholder="••••••••"
                value={formData.confirmPassword}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group full-width">
              <label className="form-label">CAPTCHA Verification</label>
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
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
          </div>

          <button
            type="submit"
            className="btn-primary"
            style={{ width: '100%', marginTop: '24px', justifyContent: 'center', padding: '12px' }}
          >
            <i className="fa-solid fa-user-check" style={{ marginRight: '8px' }}></i> Complete Registration
          </button>

          <p style={{ textAlign: 'center', fontSize: '0.88rem', color: 'var(--text-secondary)', marginTop: '18px' }}>
            Already have an account? <Link to="/signin" style={{ fontWeight: 600 }}>Sign In</Link>
          </p>
        </form>
      </div>
    </main>
  );
};
