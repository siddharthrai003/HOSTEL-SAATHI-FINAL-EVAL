import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Captcha } from '../components/Captcha';
import { notificationService } from '../services/notificationService';

export const Contact = () => {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });

  const [captchaInput, setCaptchaInput] = useState('');
  const [currentCaptcha, setCurrentCaptcha] = useState('');
  const [captchaKey, setCaptchaKey] = useState(0);

  useEffect(() => {
    if (user) {
      setFormData(prev => ({
        ...prev,
        name: user.name || '',
        email: user.email || ''
      }));
    }
  }, [user]);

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

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (captchaInput.trim().toUpperCase() !== currentCaptcha.toUpperCase()) {
      showToast('Incorrect CAPTCHA code. Please try again.', 'fa-triangle-exclamation');
      refreshCaptcha();
      return;
    }

    const result = await notificationService.sendContactEnquiry(formData);
    if (!result.success) {
      showToast(result.error || 'Failed to send enquiry.', 'fa-triangle-exclamation');
      return;
    }

    showToast('Thank you! Your official enquiry has been transmitted to the Warden office.', 'fa-circle-check');
    setFormData(prev => ({
      ...prev,
      subject: '',
      message: ''
    }));
    refreshCaptcha();
  };

  return (
    <main className="page-wrapper">
      <div className="page-header" style={{ textAlign: 'center', maxWidth: '600px', margin: '0 auto 32px' }}>
        <h1 className="page-title">Hostel Administration & Support</h1>
        <p className="page-subtitle">Get in touch with warden office, emergency caretakers, or send an official query.</p>
      </div>

      {/* Office Contact Cards Bento Grid */}
      <div className="bento-grid" style={{ marginBottom: '40px' }}>
        <div className="bento-card col-3">
          <div className="bento-icon"><i className="fa-solid fa-user-shield"></i></div>
          <h4 className="bento-title">Chief Warden Office</h4>
          <p className="bento-desc">
            <i className="fa-solid fa-phone" style={{ color: 'var(--accent)', marginRight: '6px' }}></i>
            <a href="tel:+9101128749901" style={{ color: 'inherit', textDecoration: 'underline' }}>+91 (011) 2874-9901</a>
          </p>
          <p className="bento-desc">
            <i className="fa-solid fa-envelope" style={{ color: 'var(--accent)', marginRight: '6px' }}></i>
            <a href="mailto:warden@hostelsaathi.edu" style={{ color: 'inherit', textDecoration: 'underline' }}>warden@hostelsaathi.edu</a>
          </p>
          <p className="bento-desc" style={{ fontSize: '0.8rem', marginTop: '8px' }}>Mon - Sat: 9:00 AM - 5:00 PM</p>
        </div>

        <div className="bento-card col-3">
          <div className="bento-icon"><i className="fa-solid fa-wrench"></i></div>
          <h4 className="bento-title">Maintenance Desk</h4>
          <p className="bento-desc">
            <i className="fa-solid fa-phone" style={{ color: 'var(--accent)', marginRight: '6px' }}></i>
            <a href="tel:+9101128749902" style={{ color: 'inherit', textDecoration: 'underline' }}>+91 (011) 2874-9902</a>
          </p>
          <p className="bento-desc">
            <i className="fa-solid fa-envelope" style={{ color: 'var(--accent)', marginRight: '6px' }}></i>
            <a href="mailto:maintenance@hostelsaathi.edu" style={{ color: 'inherit', textDecoration: 'underline' }}>maintenance@hostelsaathi.edu</a>
          </p>
          <p className="bento-desc" style={{ fontSize: '0.8rem', marginTop: '8px' }}>24/7 On-call Technician</p>
        </div>

        <div className="bento-card col-3">
          <div className="bento-icon"><i className="fa-solid fa-shield-halved"></i></div>
          <h4 className="bento-title">Gate Security</h4>
          <p className="bento-desc">
            <i className="fa-solid fa-phone" style={{ color: 'var(--accent)', marginRight: '6px' }}></i>
            <a href="tel:+9101128749909" style={{ color: 'inherit', textDecoration: 'underline' }}>+91 (011) 2874-9909</a>
          </p>
          <p className="bento-desc">
            <i className="fa-solid fa-envelope" style={{ color: 'var(--accent)', marginRight: '6px' }}></i>
            <a href="mailto:security@hostelsaathi.edu" style={{ color: 'inherit', textDecoration: 'underline' }}>security@hostelsaathi.edu</a>
          </p>
          <p className="bento-desc" style={{ fontSize: '0.8rem', marginTop: '8px' }}>24/7 Security Control Room</p>
        </div>

        <div className="bento-card col-3">
          <div className="bento-icon"><i className="fa-solid fa-location-dot"></i></div>
          <h4 className="bento-title">Office Address</h4>
          <p className="bento-desc">Martin Luther Block, Campus Hostel Office, Chitkara University, Rajpura, Punjab</p>
        </div>
      </div>

      {/* Contact Form & FAQ Bento Grid */}
      <div className="bento-grid">
        <div className="bento-card col-7">
          <h3 className="bento-title" style={{ marginBottom: '20px' }}>
            <i className="fa-solid fa-paper-plane" style={{ color: 'var(--accent)', marginRight: '8px' }}></i>
            Send Official Enquiry
          </h3>

          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Your Name</label>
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

              <div className="form-group full-width">
                <label className="form-label">Subject</label>
                <input
                  type="text"
                  name="subject"
                  className="form-input"
                  placeholder="Inquiry regarding room allotment / facility"
                  value={formData.subject}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group full-width">
                <label className="form-label">Message</label>
                <textarea
                  name="message"
                  className="form-textarea"
                  rows="4"
                  placeholder="Type your inquiry here..."
                  value={formData.message}
                  onChange={handleChange}
                  required
                ></textarea>
              </div>

              <div className="form-group full-width">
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
            </div>

            <button type="submit" className="btn-primary" style={{ marginTop: '24px', padding: '12px 28px' }}>
              <i className="fa-solid fa-paper-plane" style={{ marginRight: '8px' }}></i> Send Message
            </button>
          </form>
        </div>

        {/* FAQ Bento Card */}
        <div className="bento-card col-5">
          <h3 className="bento-title" style={{ marginBottom: '16px' }}>
            <i className="fa-solid fa-circle-question" style={{ color: 'var(--accent)', marginRight: '8px' }}></i>
            Frequently Asked Questions
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', fontSize: '0.88rem' }}>
            <div>
              <strong>Q: What is the average resolution time for complaints?</strong>
              <p style={{ color: 'var(--text-secondary)', marginTop: '4px', lineHeight: 1.5 }}>
                High priority issues (electrical outages, water leakage) are addressed within 2-4 hours. Medium & low priority issues are resolved within 24 hours.
              </p>
            </div>

            <div>
              <strong>Q: Can I request maintenance during specific hours?</strong>
              <p style={{ color: 'var(--text-secondary)', marginTop: '4px', lineHeight: 1.5 }}>
                Yes, specify your preferred time slot in the complaint description during registration.
              </p>
            </div>

            <div>
              <strong>Q: How do I escalate unresolved complaints?</strong>
              <p style={{ color: 'var(--text-secondary)', marginTop: '4px', lineHeight: 1.5 }}>
                If a complaint remains pending for over 48 hours, call the Chief Warden hotline directly or visit the admin maintenance desk.
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};
