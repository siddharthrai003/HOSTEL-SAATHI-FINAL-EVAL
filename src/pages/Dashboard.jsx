import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { complaintService } from '../services/complaintService';
import { ComplaintModal } from '../components/ComplaintModal';

export const Dashboard = () => {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [studentComplaints, setStudentComplaints] = useState([]);
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  // Load student complaints on mount and whenever user changes
  const loadData = async () => {
    if (user && user.studentId) {
      const data = await complaintService.getStudentComplaints(user.studentId);
      setStudentComplaints(data);
    }
  };

  useEffect(() => {
    loadData();
  }, [user]);

  // Derived Statistics (Demonstrating JavaScript array methods)
  const totalCount = studentComplaints.length;
  const pendingCount = studentComplaints.filter(c => c.status === 'Pending').length;
  const inProgressCount = studentComplaints.filter(c => c.status === 'In Progress').length;
  const resolvedCount = studentComplaints.filter(c => c.status === 'Resolved').length;

  // Status Chart Percentages
  const chartTotal = totalCount || 1;
  const pendingPct = Math.round((pendingCount / chartTotal) * 100);
  const inProgressPct = Math.round((inProgressCount / chartTotal) * 100);
  const resolvedPct = Math.round((resolvedCount / chartTotal) * 100);

  // Category counts using Array.prototype.reduce
  const categoryCounts = studentComplaints.reduce((acc, curr) => {
    acc[curr.category] = (acc[curr.category] || 0) + 1;
    return acc;
  }, {});

  const maxCategoryCount = Math.max(...Object.values(categoryCounts), 1);

  // Handlers
  const handleMarkDone = async (id) => {
    const result = await complaintService.markComplaintDone(id, user.studentId);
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
    const result = await complaintService.updateComplaint(id, user.studentId, fields);
    if (result.success) {
      showToast(`Complaint ${id} updated successfully.`, 'fa-circle-check');
      await loadData();
      setSelectedComplaint(result.complaint);
    } else {
      showToast(result.error, 'fa-triangle-exclamation');
    }
  };

  const handleDeleteComplaint = async (id) => {
    const result = await complaintService.deleteComplaint(id, user.studentId);
    if (result.success) {
      showToast(`Complaint ${id} deleted successfully.`, 'fa-circle-check');
      await loadData();
      setModalOpen(false);
    } else {
      showToast(result.error, 'fa-triangle-exclamation');
    }
  };

  const openDetails = (complaint) => {
    setSelectedComplaint(complaint);
    setModalOpen(true);
  };

  return (
    <main className="page-wrapper">
      {/* Welcome Header */}
      <div
        className="page-header"
        style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '16px' }}
      >
        <div>
          <h1 className="page-title">Welcome back, {user?.name || 'Student'}</h1>
          <p className="page-subtitle">
            {user?.block} • Room {user?.room} • Roll ID: {user?.studentId}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <Link to="/complaint" className="btn-primary">
            <i className="fa-solid fa-plus" style={{ marginRight: '8px' }}></i> New Complaint
          </Link>
          <Link to="/history" className="btn-secondary">
            <i className="fa-solid fa-list-check" style={{ marginRight: '8px' }}></i> View History
          </Link>
        </div>
      </div>

      {/* Quick Statistics Cards */}
      <div className="bento-grid" style={{ marginBottom: '30px' }}>
        <div className="stat-card col-3">
          <div className="stat-header">
            <span>Total Complaints</span>
            <i className="fa-solid fa-folder-open" style={{ color: 'var(--accent)' }}></i>
          </div>
          <div className="stat-value">{totalCount}</div>
        </div>

        <div className="stat-card col-3">
          <div className="stat-header">
            <span>Pending Issues</span>
            <span style={{ color: 'var(--status-pending-color)', fontSize: '1.2rem' }}>🟡</span>
          </div>
          <div className="stat-value" style={{ color: 'var(--status-pending-color)' }}>
            {pendingCount}
          </div>
        </div>

        <div className="stat-card col-3">
          <div className="stat-header">
            <span>In Progress</span>
            <span style={{ color: 'var(--status-inprogress-color)', fontSize: '1.2rem' }}>🔵</span>
          </div>
          <div className="stat-value" style={{ color: 'var(--status-inprogress-color)' }}>
            {inProgressCount}
          </div>
        </div>

        <div className="stat-card col-3">
          <div className="stat-header">
            <span>Resolved</span>
            <span style={{ color: 'var(--status-resolved-color)', fontSize: '1.2rem' }}>🟢</span>
          </div>
          <div className="stat-value" style={{ color: 'var(--status-resolved-color)' }}>
            {resolvedCount}
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="bento-grid" style={{ marginBottom: '30px' }}>
        {/* Status Distribution Donut Chart */}
        <div className="bento-card col-6">
          <h3 className="bento-title">
            <i className="fa-solid fa-chart-pie" style={{ color: 'var(--accent)', marginRight: '8px' }}></i>
            Resolution Status Breakdown
          </h3>
          <p className="bento-desc" style={{ marginBottom: '20px' }}>
            Visual summary of your complaint lifecycle.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '220px', gap: '16px' }}>
            <div
              style={{
                width: '140px',
                height: '140px',
                borderRadius: '50%',
                background: totalCount === 0
                  ? 'var(--bg-tertiary)'
                  : `conic-gradient(#d97706 0% ${pendingPct}%, #0071e3 ${pendingPct}% ${pendingPct + inProgressPct}%, #24a148 ${pendingPct + inProgressPct}% 100%)`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                position: 'relative'
              }}
            >
              <div
                style={{
                  width: '90px',
                  height: '90px',
                  borderRadius: '50%',
                  background: 'var(--card-solid)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 700
                }}
              >
                <span style={{ fontSize: '1.5rem', color: 'var(--text-primary)' }}>{totalCount}</span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Total</span>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '16px', fontSize: '0.85rem', fontWeight: 500, flexWrap: 'wrap', justifyContent: 'center' }}>
              <span style={{ color: '#d97706' }}>🟡 Pending ({pendingPct}%)</span>
              <span style={{ color: '#0071e3' }}>🔵 In Progress ({inProgressPct}%)</span>
              <span style={{ color: '#24a148' }}>🟢 Resolved ({resolvedPct}%)</span>
            </div>
          </div>
        </div>

        {/* Category Breakdown Progress Bars */}
        <div className="bento-card col-6">
          <h3 className="bento-title">
            <i className="fa-solid fa-chart-simple" style={{ color: 'var(--accent)', marginRight: '8px' }}></i>
            Complaints by Category
          </h3>
          <p className="bento-desc" style={{ marginBottom: '20px' }}>
            Volume across maintenance departments.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', minHeight: '220px', justifyContent: 'center' }}>
            {Object.keys(categoryCounts).length === 0 ? (
              <p style={{ color: 'var(--text-secondary)', textAlign: 'center' }}>
                No complaint records found for your account.
              </p>
            ) : (
              Object.entries(categoryCounts).slice(0, 5).map(([cat, count]) => {
                const pct = Math.round((count / maxCategoryCount) * 100);
                return (
                  <div key={cat}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', fontWeight: 500, marginBottom: '4px' }}>
                      <span>{cat}</span>
                      <span style={{ color: 'var(--text-secondary)' }}>{count} complaints</span>
                    </div>
                    <div style={{ height: '8px', width: '100%', background: 'var(--bg-tertiary)', borderRadius: '980px', overflow: 'hidden' }}>
                      <div
                        style={{
                          height: '100%',
                          width: `${pct}%`,
                          background: 'var(--accent)',
                          borderRadius: '980px',
                          transition: 'width 0.6s ease'
                        }}
                      ></div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Recent Complaints Table */}
      <div className="bento-card col-12" style={{ padding: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <div>
            <h3 className="bento-title" style={{ fontSize: '1.2rem' }}>Recent Complaints</h3>
            <p className="bento-desc">Latest maintenance updates from your room</p>
          </div>
          <Link to="/history" style={{ fontSize: '0.9rem', fontWeight: 600 }}>
            View All ({totalCount}) &rarr;
          </Link>
        </div>

        <div className="table-responsive">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Complaint ID</th>
                <th>Date</th>
                <th>Category</th>
                <th>Title</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {studentComplaints.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '30px', color: 'var(--text-secondary)' }}>
                    No complaints registered yet. Click "New Complaint" to submit one.
                  </td>
                </tr>
              ) : (
                studentComplaints.slice(0, 4).map(c => (
                  <tr key={c.id}>
                    <td><strong>{c.id}</strong></td>
                    <td>{c.date}</td>
                    <td>
                      <span className="badge" style={{ background: 'var(--bg-tertiary)', color: 'var(--text-primary)' }}>
                        {c.category}
                      </span>
                    </td>
                    <td>{c.title}</td>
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
                      <div style={{ display: 'flex', gap: '6px' }}>
                        {c.status !== 'Resolved' && (
                          <button
                            className="btn-success"
                            style={{ padding: '4px 8px', fontSize: '0.75rem' }}
                            onClick={() => handleMarkDone(c.id)}
                          >
                            <i className="fa-solid fa-check" style={{ marginRight: '4px' }}></i> Done
                          </button>
                        )}
                        <button
                          className="btn-secondary"
                          style={{ padding: '4px 10px', fontSize: '0.78rem' }}
                          onClick={() => openDetails(c)}
                        >
                          View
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

      {/* Quick Action Bento Grid */}
      <div className="bento-grid" style={{ marginTop: '30px' }}>
        <Link to="/complaint" className="bento-card col-4" style={{ cursor: 'pointer', textDecoration: 'none' }}>
          <div className="bento-icon"><i className="fa-solid fa-plus-circle"></i></div>
          <h4 className="bento-title">Register Complaint</h4>
          <p className="bento-desc">Report electrical, plumbing, Wi-Fi, cleaning, or furniture issues.</p>
        </Link>

        <Link to="/feedback" className="bento-card col-4" style={{ cursor: 'pointer', textDecoration: 'none' }}>
          <div className="bento-icon"><i className="fa-solid fa-star"></i></div>
          <h4 className="bento-title">Give Feedback</h4>
          <p className="bento-desc">Share your 5-star rating on completed repair work.</p>
        </Link>

        <Link to="/contact" className="bento-card col-4" style={{ cursor: 'pointer', textDecoration: 'none' }}>
          <div className="bento-icon"><i className="fa-solid fa-headset"></i></div>
          <h4 className="bento-title">Contact Office</h4>
          <p className="bento-desc">Get emergency warden phone numbers and caretaker contacts.</p>
        </Link>
      </div>

      {/* Complaint Detail Modal */}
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
