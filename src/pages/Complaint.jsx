import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { complaintService } from '../services/complaintService';

export const Complaint = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: '',
    category: '',
    priority: 'Medium',
    block: '',
    room: '',
    date: new Date().toISOString().split('T')[0],
    description: ''
  });

  const [imagePreview, setImagePreview] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [simulateFailure, setSimulateFailure] = useState(false);

  // Auto-prefill student's assigned block and room
  useEffect(() => {
    if (user) {
      setFormData(prev => ({
        ...prev,
        block: user.block || 'Block B',
        room: user.room || ''
      }));
    }
  }, [user]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  // Image Upload and Validation (Type & Size <= 5MB)
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showToast('Please select a valid image file (PNG, JPG, JPEG).', 'fa-triangle-exclamation');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      showToast('Image file size exceeds the 5MB limit.', 'fa-triangle-exclamation');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      setImagePreview(event.target.result);
    };
    reader.readAsDataURL(file);
  };

  const removeImage = () => {
    setImagePreview('');
  };

  /**
   * PROMISE DEMONSTRATION WORKFLOW (Priority 7)
   *
   * Demonstrates:
   * - async / await syntax
   * - try / catch / finally error handling
   * - isSubmitting state to prevent duplicate submissions
   * - Loading indicator on the button
   * - Promise fulfillment handling (toast + redirect)
   * - Promise rejection handling (error display)
   */
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return; // Prevent duplicate clicks

    setErrorMessage('');
    setIsSubmitting(true);

    try {
      const payload = {
        ...formData,
        studentId: user?.studentId,
        studentName: user?.name,
        image: imagePreview
      };

      // Calls the Promise-based service method
      const result = await complaintService.submitComplaintPromise(payload, simulateFailure);

      // Fulfilled Promise State
      showToast(result.message, 'fa-circle-check');
      navigate('/history');
    } catch (err) {
      // Rejected Promise State
      setErrorMessage(err.message || 'An error occurred during submission.');
      showToast(err.message || 'Submission failed.', 'fa-triangle-exclamation');
    } finally {
      // Always resets loading state regardless of outcome
      setIsSubmitting(false);
    }
  };

  return (
    <main className="page-wrapper">
      <div className="page-header" style={{ textAlign: 'center', maxWidth: '600px', margin: '0 auto 32px' }}>
        <h1 className="page-title">Register Maintenance Complaint</h1>
        <p className="page-subtitle">Submit your hostel issue with category and priority for swift resolution.</p>
      </div>

      <div className="form-card" style={{ maxWidth: '720px', margin: '0 auto' }}>
        {/* Viva Promise Demonstration Controls Box */}
        <div
          style={{
            background: 'var(--bg-tertiary)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-md)',
            padding: '14px 16px',
            marginBottom: '24px',
            fontSize: '0.85rem'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
            <div>
              <strong style={{ color: 'var(--accent)' }}>
                <i className="fa-solid fa-code" style={{ marginRight: '6px' }}></i>
                JavaScript Promise Showcase (Evaluation 2):
              </strong>
              <div style={{ color: 'var(--text-secondary)', marginTop: '2px' }}>
                Simulates asynchronous dispatch with <code>new Promise()</code>, <code>resolve()</code>, <code>reject()</code>, and <code>async/await</code>.
              </div>
            </div>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontWeight: 600 }}>
              <input
                type="checkbox"
                checked={simulateFailure}
                onChange={(e) => setSimulateFailure(e.target.checked)}
                style={{ accentColor: '#d70015' }}
              />
              <span style={{ color: simulateFailure ? '#d70015' : 'var(--text-secondary)' }}>
                Simulate Promise Rejection (Error)
              </span>
            </label>
          </div>
        </div>

        {errorMessage && (
          <div
            style={{
              background: 'rgba(255, 59, 48, 0.12)',
              border: '1px solid #d70015',
              color: '#d70015',
              padding: '12px 16px',
              borderRadius: 'var(--radius-sm)',
              fontSize: '0.88rem',
              marginBottom: '20px'
            }}
          >
            <i className="fa-solid fa-triangle-exclamation" style={{ marginRight: '8px' }}></i>
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group full-width">
              <label className="form-label">Complaint Title</label>
              <input
                type="text"
                name="title"
                className="form-input"
                placeholder="e.g. Wi-Fi router dropping connection on 3rd floor"
                value={formData.title}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Category</label>
              <select
                name="category"
                className="form-select"
                value={formData.category}
                onChange={handleChange}
                required
              >
                <option value="">Choose Category...</option>
                <option value="Electrical">⚡ Electrical</option>
                <option value="Plumbing">🚰 Plumbing</option>
                <option value="Internet/Wi-Fi">📶 Internet / Wi-Fi</option>
                <option value="Cleaning">🧹 Cleaning & Hygiene</option>
                <option value="Furniture">🪑 Furniture</option>
                <option value="Water Supply">💧 Water Supply</option>
                <option value="Security">🛡️ Security</option>
                <option value="Food/Mess">🍱 Food / Mess</option>
                <option value="Washroom">🚿 Washroom</option>
                <option value="Other">❓ Other Issue</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Priority Level</label>
              <select
                name="priority"
                className="form-select"
                value={formData.priority}
                onChange={handleChange}
                required
              >
                <option value="Low">Low Priority (Minor issue)</option>
                <option value="Medium">Medium Priority (Normal)</option>
                <option value="High">High Priority (Urgent/Emergency)</option>
              </select>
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
                placeholder="e.g. 304"
                value={formData.room}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group full-width">
              <label className="form-label">Date of Occurrence</label>
              <input
                type="date"
                name="date"
                className="form-input"
                value={formData.date}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group full-width">
              <label className="form-label">Detailed Description</label>
              <textarea
                name="description"
                className="form-textarea"
                rows="4"
                placeholder="Please describe the exact nature of the problem (minimum 10 characters)..."
                value={formData.description}
                onChange={handleChange}
                required
              ></textarea>
            </div>

            {/* Photo Upload & Preview */}
            <div className="form-group full-width">
              <label className="form-label">Upload Evidence Photo (Optional Preview)</label>
              <div
                className="upload-area"
                onClick={() => document.getElementById('complaint-photo-input').click()}
                style={{ cursor: 'pointer' }}
              >
                <i className="fa-solid fa-cloud-arrow-up upload-icon"></i>
                <p style={{ fontWeight: 500 }}>Click to attach evidence photo</p>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Supports PNG, JPG, JPEG up to 5MB</p>
                <input
                  type="file"
                  id="complaint-photo-input"
                  accept="image/*"
                  style={{ display: 'none' }}
                  onChange={handleImageChange}
                />
              </div>

              {imagePreview && (
                <div className="image-preview-container" style={{ display: 'block', marginTop: '12px' }}>
                  <img src={imagePreview} alt="Complaint preview" />
                  <button
                    type="button"
                    className="remove-img-btn"
                    onClick={removeImage}
                    title="Remove photo"
                  >
                    <i className="fa-solid fa-xmark"></i>
                  </button>
                </div>
              )}
            </div>
          </div>

          <button
            type="submit"
            className="btn-primary"
            disabled={isSubmitting}
            style={{
              width: '100%',
              marginTop: '24px',
              justifyContent: 'center',
              padding: '14px',
              fontSize: '1rem',
              opacity: isSubmitting ? 0.7 : 1,
              cursor: isSubmitting ? 'not-allowed' : 'pointer'
            }}
          >
            {isSubmitting ? (
              <>
                <i className="fa-solid fa-circle-notch fa-spin" style={{ marginRight: '8px' }}></i>
                Submitting Complaint (Promise Pending)...
              </>
            ) : (
              <>
                <i className="fa-solid fa-paper-plane" style={{ marginRight: '8px' }}></i>
                Submit Complaint Request
              </>
            )}
          </button>
        </form>
      </div>
    </main>
  );
};
