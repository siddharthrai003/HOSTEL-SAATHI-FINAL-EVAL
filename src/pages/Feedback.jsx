import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { complaintService } from '../services/complaintService';

export const Feedback = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [allStudentComplaints, setAllStudentComplaints] = useState([]);
  const [resolvedComplaints, setResolvedComplaints] = useState([]);
  const [selectedId, setSelectedId] = useState('');
  const [selectedRating, setSelectedRating] = useState(5);
  const [comment, setComment] = useState('');

  const ratingLabels = [
    '1 / 5 - Poor',
    '2 / 5 - Fair',
    '3 / 5 - Average',
    '4 / 5 - Good',
    '5 / 5 - Excellent Service'
  ];

  const loadData = async () => {
    if (user) {
      const all = await complaintService.getStudentComplaints(user.studentId);
      setAllStudentComplaints(all);

      const resolved = all.filter(c => c.status === 'Resolved');
      setResolvedComplaints(resolved);

      // Check query param ?id=
      const queryId = searchParams.get('id');
      if (queryId && resolved.some(c => c.id === queryId)) {
        setSelectedId(queryId);
      } else if (resolved.length > 0) {
        setSelectedId(resolved[0].id);
      }
    }
  };

  useEffect(() => {
    loadData();
  }, [user, searchParams]);

  // When selectedId changes, populate existing feedback if present
  useEffect(() => {
    if (selectedId) {
      const item = resolvedComplaints.find(c => c.id === selectedId);
      if (item && item.feedback) {
        setSelectedRating(item.feedback.rating);
        setComment(item.feedback.comment);
      } else {
        setSelectedRating(5);
        setComment('');
      }
    }
  }, [selectedId, resolvedComplaints]);

  const selectedItem = resolvedComplaints.find(c => c.id === selectedId);

  const handleQuickResolve = async (complaintId) => {
    const result = await complaintService.markComplaintDone(complaintId, user?.studentId);
    if (result.success) {
      showToast(`Complaint ${complaintId} marked as Resolved! Now eligible for feedback.`, 'fa-circle-check');
      await loadData();
      setSelectedId(complaintId);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!selectedId) {
      showToast('Please select a resolved complaint from the list.', 'fa-triangle-exclamation');
      return;
    }

    if (!comment.trim() || comment.trim().length < 5) {
      showToast('Please provide feedback comments (minimum 5 characters).', 'fa-triangle-exclamation');
      return;
    }

    const result = await complaintService.submitFeedback(selectedId, user.studentId, selectedRating, comment);

    if (result.success) {
      showToast(`Thank you! Feedback for ${selectedId} saved successfully.`, 'fa-circle-check');
      setTimeout(() => {
        navigate('/history');
      }, 1000);
    } else {
      showToast(result.error, 'fa-triangle-exclamation');
    }
  };

  return (
    <main className="page-wrapper">
      <div className="page-header" style={{ textAlign: 'center', maxWidth: '600px', margin: '0 auto 32px' }}>
        <h1 className="page-title">Maintenance Feedback</h1>
        <p className="page-subtitle">Rate resolved hostel repair work to help us continuously elevate hostel living standards.</p>
      </div>

      <div className="form-card" style={{ maxWidth: '640px', margin: '0 auto' }}>
        {resolvedComplaints.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '30px 10px' }}>
            <div
              style={{
                width: '60px',
                height: '60px',
                borderRadius: '50%',
                background: 'var(--bg-tertiary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 16px',
                fontSize: '1.8rem',
                color: 'var(--text-secondary)'
              }}
            >
              <i className="fa-solid fa-star-half-stroke"></i>
            </div>
            <h3 style={{ fontSize: '1.2rem', marginBottom: '8px' }}>No Resolved Complaints Yet</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '20px', lineHeight: 1.5 }}>
              Hostel rules require an issue to be completed and marked as <strong>Resolved</strong> before a student can review the repair quality.
            </p>

            {allStudentComplaints.length > 0 ? (
              <div
                style={{
                  background: 'var(--bg-tertiary)',
                  borderRadius: 'var(--radius-md)',
                  padding: '16px',
                  marginBottom: '20px',
                  textAlign: 'left'
                }}
              >
                <div style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: '8px' }}>
                  Your Unresolved Complaints ({allStudentComplaints.length}):
                </div>
                {allStudentComplaints.map(c => (
                  <div
                    key={c.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '8px 0',
                      borderBottom: '1px solid var(--border)',
                      fontSize: '0.85rem'
                    }}
                  >
                    <span>
                      <strong>{c.id}</strong>: {c.title}
                    </span>
                    <button
                      type="button"
                      className="btn-success"
                      style={{ padding: '3px 8px', fontSize: '0.72rem' }}
                      onClick={() => handleQuickResolve(c.id)}
                    >
                      <i className="fa-solid fa-check" style={{ marginRight: '4px' }}></i> Mark Done
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <Link to="/complaint" className="btn-primary" style={{ display: 'inline-flex' }}>
                <i className="fa-solid fa-plus" style={{ marginRight: '8px' }}></i> Register a Complaint First
              </Link>
            )}
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="form-group" style={{ marginBottom: '20px' }}>
              <label className="form-label">Select Resolved Complaint</label>
              <select
                className="form-select"
                value={selectedId}
                onChange={(e) => setSelectedId(e.target.value)}
                required
              >
                {resolvedComplaints.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.id} - {c.title} ({c.date}) {c.feedback ? '✓ (Feedback Saved)' : ''}
                  </option>
                ))}
              </select>
            </div>

            {selectedItem && (
              <div
                style={{
                  background: 'var(--bg-tertiary)',
                  padding: '14px 16px',
                  borderRadius: 'var(--radius-md)',
                  marginBottom: '20px',
                  fontSize: '0.88rem'
                }}
              >
                <div>
                  <strong>{selectedItem.id}</strong>: <span>{selectedItem.title}</span>
                </div>
                <div style={{ color: 'var(--text-secondary)', marginTop: '4px' }}>
                  Category: {selectedItem.category} • Location: {selectedItem.block}, Room {selectedItem.room}
                </div>
                {selectedItem.feedback && (
                  <div style={{ marginTop: '8px', color: 'var(--accent)', fontWeight: 600 }}>
                    <i className="fa-solid fa-circle-check" style={{ marginRight: '4px' }}></i>
                    You have already reviewed this complaint ({selectedItem.feedback.rating} Stars). Submitting below will update your review.
                  </div>
                )}
              </div>
            )}

            {/* Star Rating Section */}
            <div className="form-group" style={{ marginBottom: '24px', textAlign: 'center' }}>
              <label className="form-label">Rate Repair Quality (1 to 5 Stars)</label>
              <div className="star-rating" style={{ justifyContent: 'center', marginBottom: '8px' }}>
                {[1, 2, 3, 4, 5].map(star => (
                  <i
                    key={star}
                    className={`fa-solid fa-star ${star <= selectedRating ? 'active' : ''}`}
                    onClick={() => setSelectedRating(star)}
                    style={{ cursor: 'pointer' }}
                    title={`${star} Star`}
                  ></i>
                ))}
              </div>
              <span style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--accent)' }}>
                {ratingLabels[selectedRating - 1]}
              </span>
            </div>

            <div className="form-group" style={{ marginBottom: '24px' }}>
              <label className="form-label">Feedback Message / Remarks</label>
              <textarea
                className="form-textarea"
                rows="4"
                placeholder="Share your experience regarding response speed, technician behavior, and repair quality..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                required
              ></textarea>
            </div>

            <button
              type="submit"
              className="btn-primary"
              style={{ width: '100%', justifyContent: 'center', padding: '12px', fontSize: '1rem' }}
            >
              <i className="fa-solid fa-paper-plane" style={{ marginRight: '8px' }}></i>
              {selectedItem?.feedback ? 'Update Feedback' : 'Submit Feedback'}
            </button>
          </form>
        )}
      </div>
    </main>
  );
};
