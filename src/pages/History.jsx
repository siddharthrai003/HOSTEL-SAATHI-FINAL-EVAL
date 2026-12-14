import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { complaintService } from '../services/complaintService';
import { ComplaintModal } from '../components/ComplaintModal';

export const History = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [searchParams] = useSearchParams();

  const [complaints, setComplaints] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [selectedStatus, setSelectedStatus] = useState('ALL');
  const [selectedPriority, setSelectedPriority] = useState('ALL');

  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  const loadData = async () => {
    const studentId = user?.studentId || 'HS2024-8849';
    const data = await complaintService.getStudentComplaints(studentId);
    setComplaints(data);
    return data;
  };

  useEffect(() => {
    let active = true;
    const init = async () => {
      const list = await loadData();
      if (!active) return;
      // Check if query param ?id= was passed
      const idParam = searchParams.get('id');
      if (idParam && list.length > 0) {
        const found = list.find(c => c.id === idParam);
        if (found) {
          setSelectedComplaint(found);
          setModalOpen(true);
        }
      }
    };
    init();
    return () => { active = false; };
  }, [user, searchParams]);

  // Combined Live Search & Multi-Filter Logic
  const filteredComplaints = complaints.filter(item => {
    const matchesSearch =
      (item.id && item.id.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (item.title && item.title.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (item.description && item.description.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesCategory = selectedCategory === 'ALL' || item.category === selectedCategory;
    const matchesStatus = selectedStatus === 'ALL' || item.status === selectedStatus;
    const matchesPriority = selectedPriority === 'ALL' || item.priority === selectedPriority;

    return matchesSearch && matchesCategory && matchesStatus && matchesPriority;
  });

  const resetFilters = () => {
    setSearchTerm('');
    setSelectedCategory('ALL');
    setSelectedStatus('ALL');
    setSelectedPriority('ALL');
  };

  const handleMarkDone = async (id) => {
    const studentId = user?.studentId || 'HS2024-8849';
    const result = await complaintService.markComplaintDone(id, studentId);
    if (result.success) {
      showToast(`Complaint ${id} marked as Resolved! 🟢`, 'fa-circle-check');
      await loadData();
      if (selectedComplaint && selectedComplaint.id === id) {
        setSelectedComplaint(result.complaint);
      }
    } else {
      showToast(result.error, 'fa-triangle-exclamation');
    }
  };

  const handleUpdateComplaint = async (id, fields) => {
    const studentId = user?.studentId || 'HS2024-8849';
    const result = await complaintService.updateComplaint(id, studentId, fields);
    if (result.success) {
      showToast(`Complaint ${id} updated successfully.`, 'fa-circle-check');
      await loadData();
      setSelectedComplaint(result.complaint);
    } else {
      showToast(result.error, 'fa-triangle-exclamation');
    }
  };

  const handleDeleteComplaint = async (id) => {
    const studentId = user?.studentId || 'HS2024-8849';
    const result = await complaintService.deleteComplaint(id, studentId);
    if (result.success) {
      showToast(`Complaint ${id} deleted successfully.`, 'fa-circle-check');
      await loadData();
      setModalOpen(false);
    } else {
      showToast(result.error, 'fa-triangle-exclamation');
    }
  };

  const openDetails = (c) => {
    setSelectedComplaint(c);
    setModalOpen(true);
  };

  return (
    <main className="page-wrapper">
      <div
        className="page-header"
        style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '16px' }}
      >
        <div>
          <h1 className="page-title">Complaint History & Tracking</h1>
          <p className="page-subtitle">Track, filter, and inspect your submitted hostel maintenance requests.</p>
        </div>
        <Link to="/complaint" className="btn-primary">
          <i className="fa-solid fa-plus" style={{ marginRight: '8px' }}></i> New Complaint
        </Link>
      </div>

      {/* Search & Multi-Filter Bento Card */}
      <div className="bento-card col-12" style={{ marginBottom: '24px', padding: '24px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', alignItems: 'flex-end' }}>
          {/* Search Input */}
          <div className="form-group" style={{ gridColumn: 'span 2' }}>
            <label className="form-label">
              <i className="fa-solid fa-magnifying-glass" style={{ marginRight: '6px' }}></i> Search
            </label>
            <input
              type="text"
              className="form-input"
              placeholder="Search by ID, title, or keyword..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {/* Filter Category */}
          <div className="form-group">
            <label className="form-label">Category</label>
            <select
              className="form-select"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              <option value="ALL">All Categories</option>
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

          {/* Filter Status */}
          <div className="form-group">
            <label className="form-label">Status</label>
            <select
              className="form-select"
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
            >
              <option value="ALL">All Statuses</option>
              <option value="Pending">🟡 Pending</option>
              <option value="In Progress">🔵 In Progress</option>
              <option value="Resolved">🟢 Resolved</option>
            </select>
          </div>

          {/* Filter Priority */}
          <div className="form-group">
            <label className="form-label">Priority</label>
            <select
              className="form-select"
              value={selectedPriority}
              onChange={(e) => setSelectedPriority(e.target.value)}
            >
              <option value="ALL">All Priorities</option>
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
          </div>

          {/* Reset Filters Button */}
          <div className="form-group">
            <button
              type="button"
              className="btn-secondary"
              onClick={resetFilters}
              style={{ width: '100%', justifyContent: 'center', height: '44px' }}
            >
              <i className="fa-solid fa-rotate-left" style={{ marginRight: '6px' }}></i> Reset Filters
            </button>
          </div>
        </div>
      </div>

      {/* Complaint Records Table */}
      <div className="bento-card col-12" style={{ padding: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <span style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>
            Showing {filteredComplaints.length} of {complaints.length} complaints for your account
          </span>
        </div>

        <div className="table-responsive">
          <table className="custom-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Date</th>
                <th>Category</th>
                <th>Title</th>
                <th>Block / Room</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredComplaints.length === 0 ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: '36px', color: 'var(--text-secondary)' }}>
                    <i className="fa-solid fa-box-open" style={{ fontSize: '2rem', marginBottom: '10px', display: 'block' }}></i>
                    {complaints.length === 0 ? (
                      <>
                        <p style={{ fontWeight: 600, marginBottom: '6px' }}>No complaints registered yet.</p>
                        <Link to="/complaint" className="btn-primary" style={{ display: 'inline-flex', marginTop: '10px' }}>
                          <i className="fa-solid fa-plus" style={{ marginRight: '6px' }}></i> Register Your First Complaint
                        </Link>
                      </>
                    ) : (
                      'No matching complaints found for the selected search and filter criteria.'
                    )}
                  </td>
                </tr>
              ) : (
                filteredComplaints.map(c => (
                  <tr key={c.id}>
                    <td><strong>{c.id}</strong></td>
                    <td>{c.date}</td>
                    <td>
                      <span className="badge" style={{ background: 'var(--bg-tertiary)', color: 'var(--text-primary)' }}>
                        {c.category}
                      </span>
                    </td>
                    <td><strong>{c.title}</strong></td>
                    <td>{c.block} - {c.room}</td>
                    <td>
                      <span className={`badge priority-${c.priority.toLowerCase()}`}>
                        {c.priority}
                      </span>
                    </td>
                    <td>
                      <span className={`badge badge-${c.status.toLowerCase().replace(' ', '')}`}>
                        {c.status === 'Pending' ? '🟡' : c.status === 'In Progress' ? '🔵' : '🟢'} {c.status}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                        {c.status !== 'Resolved' ? (
                          <button
                            className="btn-success"
                            style={{ padding: '4px 10px', fontSize: '0.78rem' }}
                            onClick={() => handleMarkDone(c.id)}
                            title="Mark as completed/resolved"
                          >
                            <i className="fa-solid fa-circle-check" style={{ marginRight: '4px' }}></i> Done
                          </button>
                        ) : (
                          <span className="badge badge-resolved" style={{ padding: '4px 8px' }}>
                            <i className="fa-solid fa-check" style={{ marginRight: '4px' }}></i> Done
                          </span>
                        )}

                        <button
                          className="btn-primary"
                          style={{ padding: '4px 10px', fontSize: '0.78rem' }}
                          onClick={() => openDetails(c)}
                        >
                          Details
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Details & Edit Modal */}
      <ComplaintModal
        complaint={selectedComplaint}
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onUpdateComplaint={handleUpdateComplaint}
        onDeleteComplaint={handleDeleteComplaint}
        onMarkDone={handleMarkDone}
      />
    </main>
  );
};
