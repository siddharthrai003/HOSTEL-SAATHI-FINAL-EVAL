import React, { useState, useEffect } from 'react';

export const Captcha = ({ onGenerate }) => {
  const [captchaCode, setCaptchaCode] = useState('');

  const generateNewCaptcha = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < 6; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setCaptchaCode(code);
    if (onGenerate) {
      onGenerate(code);
    }
  };

  useEffect(() => {
    generateNewCaptcha();
  }, []);

  return (
    <div className="captcha-container">
      <span className="captcha-code">{captchaCode}</span>
      <button
        type="button"
        className="refresh-captcha"
        onClick={generateNewCaptcha}
        title="Refresh CAPTCHA"
      >
        <i className="fa-solid fa-arrows-rotate"></i>
      </button>
    </div>
  );
};
