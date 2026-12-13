import React from 'react';
import { Link } from 'react-router-dom';

export const Home = () => {
  return (
    <main>
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-badge">
          <i className="fa-solid fa-sparkles"></i> Hostel Management Redefined
        </div>
        <h1 className="hero-title">
          Hostel Living, Refined.<br />Maintenance Simplified.
        </h1>
        <p className="hero-subtitle">
          HOSTEL SAATHI provides a sleek, transparent platform for students to report issues, track real-time repair
          progress, and enjoy premium campus living.
        </p>
        <div className="hero-cta">
          <Link to="/complaint" className="btn-primary" style={{ padding: '12px 28px', fontSize: '1rem' }}>
            <i className="fa-solid fa-plus-circle" style={{ marginRight: '8px' }}></i> Register Complaint
          </Link>
          <Link to="/dashboard" className="btn-secondary" style={{ padding: '12px 28px', fontSize: '1rem' }}>
            <i className="fa-solid fa-chart-line" style={{ marginRight: '8px' }}></i> View Dashboard
          </Link>
        </div>

        <div className="hero-media-wrapper">
          <img src="/assets/images/hero.png" alt="Modern Hostel Suite" loading="lazy" />
        </div>
      </section>

      {/* About Section */}
      <section className="page-wrapper" style={{ paddingTop: '20px' }}>
        <div className="page-header" style={{ textAlign: 'center', maxWidth: '700px', margin: '0 auto 40px' }}>
          <h2 className="page-title">Designed for Ease. Built for Speed.</h2>
          <p className="page-subtitle">
            Experience lightning-fast resolution with complete transparency at every step of your maintenance request.
          </p>
        </div>

        <div className="bento-grid">
          <div className="bento-card col-4">
            <div className="bento-icon"><i className="fa-solid fa-bolt"></i></div>
            <h3 className="bento-title">Instant Dispatch</h3>
            <p className="bento-desc">
              Complaints are routed to specific maintenance departments immediately upon submission for prompt action.
            </p>
          </div>
          <div className="bento-card col-4">
            <div className="bento-icon"><i className="fa-solid fa-eye"></i></div>
            <h3 className="bento-title">Live Tracking</h3>
            <p className="bento-desc">
              Follow your issue in real-time from Pending 🟡 to In Progress 🔵 and final Resolution 🟢 with status alerts.
            </p>
          </div>
          <div className="bento-card col-4">
            <div className="bento-icon"><i className="fa-solid fa-star"></i></div>
            <h3 className="bento-title">Direct Feedback</h3>
            <p className="bento-desc">
              Rate the quality of resolved complaints and provide valuable feedback to elevate hostel living standards.
            </p>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section
        style={{
          background: 'var(--bg-secondary)',
          padding: '70px 24px',
          borderTop: '1px solid var(--border)',
          borderBottom: '1px solid var(--border)'
        }}
      >
        <div style={{ maxWidth: 'var(--max-width)', margin: '0 auto' }}>
          <div className="page-header" style={{ textAlign: 'center' }}>
            <h2 className="page-title">How Hostel Saathi Works</h2>
            <p className="page-subtitle">Four simple steps to get any hostel maintenance issue resolved seamlessly.</p>
          </div>

          <div className="bento-grid">
            <div className="bento-card col-3" style={{ textAlign: 'center', alignItems: 'center' }}>
              <div
                style={{
                  width: '50px',
                  height: '50px',
                  borderRadius: '50%',
                  background: 'var(--accent)',
                  color: 'white',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 700,
                  fontSize: '1.2rem',
                  marginBottom: '16px'
                }}
              >
                1
              </div>
              <h4 className="bento-title" style={{ fontSize: '1.1rem' }}>Submit Details</h4>
              <p className="bento-desc" style={{ fontSize: '0.88rem' }}>
                Select category, hostel block, room number, priority, and upload photo preview.
              </p>
            </div>

            <div className="bento-card col-3" style={{ textAlign: 'center', alignItems: 'center' }}>
              <div
                style={{
                  width: '50px',
                  height: '50px',
                  borderRadius: '50%',
                  background: 'var(--accent)',
                  color: 'white',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 700,
                  fontSize: '1.2rem',
                  marginBottom: '16px'
                }}
              >
                2
              </div>
              <h4 className="bento-title" style={{ fontSize: '1.1rem' }}>Admin Assignment</h4>
              <p className="bento-desc" style={{ fontSize: '0.88rem' }}>
                Hostel warden assigns specialized technician (electrical, plumbing, Wi-Fi, cleaning).
              </p>
            </div>

            <div className="bento-card col-3" style={{ textAlign: 'center', alignItems: 'center' }}>
              <div
                style={{
                  width: '50px',
                  height: '50px',
                  borderRadius: '50%',
                  background: 'var(--accent)',
                  color: 'white',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 700,
                  fontSize: '1.2rem',
                  marginBottom: '16px'
                }}
              >
                3
              </div>
              <h4 className="bento-title" style={{ fontSize: '1.1rem' }}>Resolution Execution</h4>
              <p className="bento-desc" style={{ fontSize: '0.88rem' }}>
                Technician visits your room and resolves the issue with live notification updates.
              </p>
            </div>

            <div className="bento-card col-3" style={{ textAlign: 'center', alignItems: 'center' }}>
              <div
                style={{
                  width: '50px',
                  height: '50px',
                  borderRadius: '50%',
                  background: 'var(--accent)',
                  color: 'white',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 700,
                  fontSize: '1.2rem',
                  marginBottom: '16px'
                }}
              >
                4
              </div>
              <h4 className="bento-title" style={{ fontSize: '1.1rem' }}>Rate & Close</h4>
              <p className="bento-desc" style={{ fontSize: '0.88rem' }}>
                Provide a 5-star rating and review for continuous quality assurance.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Facilities Showcase */}
      <section className="page-wrapper">
        <div className="page-header" style={{ textAlign: 'center', marginBottom: '40px' }}>
          <h2 className="page-title">Supported Hostel Services & Facilities</h2>
          <p className="page-subtitle">We manage complaints across all major campus infrastructure categories.</p>
        </div>

        <div className="bento-grid">
          <div className="bento-card col-6" style={{ padding: 0, overflow: 'hidden', minHeight: '320px' }}>
            <img
              src="/assets/images/study.png"
              alt="Wi-Fi & Study Rooms"
              style={{ width: '100%', height: '200px', objectFit: 'cover' }}
            />
            <div style={{ padding: '24px' }}>
              <h3 className="bento-title">
                <i className="fa-solid fa-wifi" style={{ color: 'var(--accent)', marginRight: '8px' }}></i>
                Internet & Quiet Study Lounges
              </h3>
              <p className="bento-desc">
                Dedicated fiber-optic connectivity and round-the-clock technical Wi-Fi resolution across all blocks.
              </p>
            </div>
          </div>

          <div className="bento-card col-6" style={{ padding: 0, overflow: 'hidden', minHeight: '320px' }}>
            <img
              src="/assets/images/dining.png"
              alt="Mess & Dining"
              style={{ width: '100%', height: '200px', objectFit: 'cover' }}
            />
            <div style={{ padding: '24px' }}>
              <h3 className="bento-title">
                <i className="fa-solid fa-utensils" style={{ color: 'var(--accent)', marginRight: '8px' }}></i>
                Mess & Dining Hygiene
              </h3>
              <p className="bento-desc">
                Quality food, clean dining halls, and instant complaint management for food standards and mess hygiene.
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};
