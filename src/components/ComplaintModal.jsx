import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useToast } from '../context/ToastContext';

export const ComplaintModal = ({
  complaint,
  isOpen,
  onClose,
  onUpdateComplaint,
  onDeleteComplaint,
  onMarkDone
}) => {
  const { showToast } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  // Edit form state
  const [editTitle, setEditTitle] = useState('');
  const [editCategory, setEditCategory] = useState('');
  const [editPriority, setEditPriority] = useState('');
  const [editDesc, setEditDesc] = useState('');

  useEffect(() => {
    setIsEditing(false);
    setShowDeleteConfirm(false);
  }, [isOpen, complaint?.id]);

  if (!isOpen || !complaint) return null;

  const handleStartEdit = () => {
    setEditTitle(complaint.title);
    setEditCategory(complaint.category);
    setEditPriority(complaint.priority);
    setEditDesc(complaint.description);
    setIsEditing(true);
    setShowDeleteConfirm(false);
  };

  const handleSaveEdit = (e) => {
    e.preventDefault();
    if (!editTitle.trim() || editTitle.trim().length < 5) {
      showToast('Title must be at least 5 characters.', 'fa-triangle-exclamation');
      return;
    }
    if (!editDesc.trim() || editDesc.trim().length < 10) {
      showToast('Description must be at least 10 characters.', 'fa-triangle-exclamation');
      return;
    }

    onUpdateComplaint(complaint.id, {
      title: editTitle,
      category: editCategory,
      priority: editPriority,
      description: editDesc
    });
    setIsEditing(false);
  };

  const handleDelete = () => {
    onDeleteComplaint(complaint.id);
    setShowDeleteConfirm(false);
    onClose();
  };

  return (
    <div className={`modal-backdrop active`} onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
          <div>
            <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--accent)' }}>
              {complaint.id}
            </span>
            <h3 style={{ fontSize: '1.3rem', marginTop: '4px' }}>
              {isEditing ? 'Edit Complaint' : complaint.title}
            </h3>
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--text-secondary)',
              cursor: 'pointer',
              fontSize: '1.2rem'
            }}
            aria-label="Close modal"
          >
            <i className="fa-solid fa-xmark"></i>
          </button>
        </div>

        {/* Delete Confirmation Alert Box */}
        {showDeleteConfirm && (
          <div
            style={{
              background: 'rgba(255, 59, 48, 0.12)',
              border: '1px solid #d70015',
              borderRadius: 'var(--radius-md)',
              padding: '16px',
              marginBottom: '16px'
            }}
          >
            <p style={{ fontWeight: 600, color: '#d70015', marginBottom: '8px' }}>
              <i className="fa-solid fa-triangle-exclamation" style={{ marginRight: '6px' }}></i>
              Are you sure you want to delete complaint {complaint.id}?
            </p>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '12px' }}>
              This action cannot be undone. Only Pending complaints can be deleted.
            </p>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                className="btn-primary"
                style={{ background: '#d70015', borderColor: '#d70015', padding: '6px 14px', fontSize: '0.82rem' }}
                onClick={handleDelete}
              >
                Yes, Delete
              </button>
              <button
                className="btn-secondary"
                style={{ padding: '6px 14px', fontSize: '0.82rem' }}
                onClick={() => setShowDeleteConfirm(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Content Body */}
        {isEditing ? (
          <form onSubmit={handleSaveEdit}>
            <div className="form-group" style={{ marginBottom: '12px' }}>
              <label className="form-label">Complaint Title</label>
              <input
                type="text"
                className="form-input"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                required
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
              <div className="form-group">
                <label className="form-label">Category</label>
                <select
                  className="form-select"
                  value={editCategory}
                  onChange={(e) => setEditCategory(e.target.value)}
                  required
                >
                  <option value="Electrical">Electrical</option>
                  <option value="Plumbing">Plumbing</option>
                  <option value="Internet/Wi-Fi">Internet/Wi-Fi</option>
                  <option value="Cleaning">Cleaning</option>
                  <option value="Furniture">Furniture</option>
                  <option value="Water Supply">Water Supply</option>
                  <option value="Security">Security</option>
                  <option value="Food/Mess">Food/Mess</option>
                  <option value="Washroom">Washroom</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Priority</label>
                <select
                  className="form-select"
                  value={editPriority}
                  onChange={(e) => setEditPriority(e.target.value)}
                  required
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: '16px' }}>
              <label className="form-label">Detailed Description</label>
              <textarea
                className="form-textarea"
                rows="4"
                value={editDesc}
                onChange={(e) => setEditDesc(e.target.value)}
                required
              ></textarea>
            </div>

            <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setIsEditing(false)}
              >
                Cancel
              </button>
              <button type="submit" className="btn-primary">
                <i className="fa-solid fa-floppy-disk" style={{ marginRight: '6px' }}></i> Save Changes
              </button>
            </div>
          </form>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', fontSize: '0.92rem' }}>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
              <span className={`badge badge-${complaint.status.toLowerCase().replace(' ', '')}`}>
                {complaint.status === 'Pending' ? '🟡' : complaint.status === 'In Progress' ? '🔵' : '🟢'}{' '}
                {complaint.status}
              </span>
              <span className={`badge priority-${complaint.priority.toLowerCase()}`}>
                Priority: {complaint.priority}
              </span>
              <span className="badge" style={{ background: 'var(--bg-tertiary)', color: 'var(--text-primary)' }}>
                {complaint.category}
              </span>
            </div>

            <p>
              <strong>Hostel Location:</strong> {complaint.block}, Room {complaint.room}
            </p>
            <p>
              <strong>Date Reported:</strong> {complaint.date}
            </p>

            <div>
              <strong>Description:</strong>
              <p style={{ color: 'var(--text-secondary)', marginTop: '4px', lineHeight: 1.5 }}>
                {complaint.description}
              </p>
            </div>

            {complaint.image && (
              <div>
                <strong>Attached Photo Evidence:</strong>
                <img
                  src={complaint.image}
                  alt="Evidence"
                  style={{
                    width: '100%',
                    maxHeight: '220px',
                    objectFit: 'cover',
                    borderRadius: 'var(--radius-md)',
                    marginTop: '6px',
                    border: '1px solid var(--border)'
                  }}
                />
              </div>
            )}

            {complaint.feedback && (
              <div
                style={{
                  background: 'var(--accent-light)',
                  padding: '12px 16px',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--accent)',
                  marginTop: '6px'
                }}
              >
                <strong>Feedback Received ({complaint.feedback.rating} Stars ⭐):</strong>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-primary)', marginTop: '4px' }}>
                  "{complaint.feedback.comment}"
                </p>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                  Submitted on {complaint.feedback.submittedAt}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Footer Actions */}
        {!isEditing && (
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginTop: '24px',
              borderTop: '1px solid var(--border)',
              paddingTop: '16px',
              flexWrap: 'wrap',
              gap: '10px'
            }}
          >
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {complaint.status !== 'Resolved' && (
                <button
                  className="btn-primary"
                  style={{ padding: '6px 14px', fontSize: '0.82rem', background: '#24a148', borderColor: '#24a148' }}
                  onClick={() => onMarkDone(complaint.id)}
                >
                  <i className="fa-solid fa-circle-check" style={{ marginRight: '6px' }}></i> Mark as Resolved
                </button>
              )}

              {complaint.status === 'Pending' && (
                <>
                  <button
                    className="btn-secondary"
                    style={{ padding: '6px 14px', fontSize: '0.82rem' }}
                    onClick={handleStartEdit}
                  >
                    <i className="fa-solid fa-pen-to-square" style={{ marginRight: '6px' }}></i> Edit
                  </button>
                  <button
                    className="btn-secondary"
                    style={{ padding: '6px 14px', fontSize: '0.82rem', color: '#d70015' }}
                    onClick={() => setShowDeleteConfirm(true)}
                  >
                    <i className="fa-solid fa-trash" style={{ marginRight: '6px' }}></i> Delete
                  </button>
                </>
              )}

              {complaint.status === 'Resolved' && !complaint.feedback && (
                <Link
                  to={`/feedback?id=${complaint.id}`}
                  className="btn-primary"
                  style={{ padding: '6px 14px', fontSize: '0.82rem' }}
                  onClick={onClose}
                >
                  <i className="fa-solid fa-star" style={{ marginRight: '6px' }}></i> Submit Feedback
                </Link>
              )}
            </div>

            <button className="btn-secondary" onClick={onClose}>
              Close Window
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
