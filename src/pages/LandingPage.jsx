import React, { useState } from 'react';
import { FullFooter } from '../components/Footer';

export default function LandingPage({
  scholarshipCountLabel,
  jobCountLabel,
  topReward,
  onNavigate,
  onGoToSearch,
  onGoToJobs,
  onHeroSearch,
  onFilterByCategory
}) {
  const [heroQuery, setHeroQuery] = useState('');

  return (
    <div className="page active" id="page-landing">
      <section className="hero">
        <div className="hero-content">
          <div className="hero-badge">
            <i className="fas fa-circle-dot live-pulse-dot"></i> Live Feed: Active Scholarships & Government Vacancies
          </div>
          <h1>
            Build Your <span>Future</span>
          </h1>
          <p>
            Real-time updates on active scholarships, live application deadlines, upcoming government exams, and verified
            career vacancies across India. Apply directly through official portals.
          </p>
          <div className="hero-actions">
            <button className="hero-action-primary" onClick={onGoToSearch}>
              <i className="fas fa-graduation-cap"></i> Explore Live Scholarships
            </button>
            <button className="hero-action-secondary" onClick={onGoToJobs}>
              <i className="fas fa-landmark"></i> Live Government Careers
            </button>
          </div>
          <div className="hero-stats">
            <div className="stat">
              <div className="stat-num" id="total-count">
                <span>{scholarshipCountLabel}</span>
              </div>
              <div className="stat-label">Scholarships Listed</div>
            </div>
            <div className="stat">
              <div className="stat-num" id="job-route-count">
                {jobCountLabel}
              </div>
              <div className="stat-label">Live Vacancies & Exam Routes</div>
            </div>
            <div className="stat">
              <div className="stat-num">
                ₹<span>Lakhs</span>
              </div>
              <div className="stat-label">In Rewards Available</div>
            </div>
          </div>
        </div>
        <div className="hero-image">
          <img src="https://images.unsplash.com/photo-1606761568499-6d2451b23c66?w=900&q=80" alt="College Students India" loading="eager" />
          <div className="hero-floating-card hfc-1">
            <div className="hfc-icon">🏆</div>
            <div className="hfc-label">Top Reward</div>
            <div className="hfc-value" id="top-reward">
              {topReward || 'Loading…'}
            </div>
          </div>
          <div className="hero-floating-card hfc-2">
            <div className="hfc-icon">🔴</div>
            <div className="hfc-label">Live Status</div>
            <div className="hfc-value" style={{ color: '#059669', fontWeight: 800 }}>
              <i className="fas fa-circle-check"></i> 2026-27 Active
            </div>
          </div>
        </div>
      </section>

      <section className="offerings-section">
        <div className="section-tag">Choose your next step</div>
        <h2 className="section-title">Two live feeds. One place to succeed.</h2>
        <p className="section-sub">Explore active education funding or apply for current government vacancies.</p>
        <div className="offerings-grid">
          <article className="offering-card scholarship-offer">
            <div className="offering-icon">
              <i className="fas fa-graduation-cap"></i>
            </div>
            <span className="offering-kicker">Live education funding</span>
            <h3>Find scholarships that fit your journey</h3>
            <p>
              Browse active national, state, and private scholarships with verified application deadlines, eligibility
              criteria, and direct application links.
            </p>
            <div className="offering-points">
              <span>
                <i className="fas fa-check"></i> Real-time opening and closing dates
              </span>
              <span>
                <i className="fas fa-check"></i> Live countdowns and deadline alerts
              </span>
              <span>
                <i className="fas fa-check"></i> Save and track your applications
              </span>
            </div>
            <button className="offering-link" onClick={onGoToSearch}>
              Explore live scholarships <i className="fas fa-arrow-right"></i>
            </button>
          </article>

          <article className="offering-card careers-offer">
            <div className="offering-icon">
              <i className="fas fa-landmark"></i>
            </div>
            <span className="offering-kicker">Live public service vacancies</span>
            <h3>Explore government exams and live vacancies</h3>
            <p>
              Track current recruitment notifications, verified application windows, post counts, pay scales, and exam
              schedules across national and state bodies.
            </p>
            <div className="offering-points">
              <span>
                <i className="fas fa-check"></i> Active vacancies by qualification & state
              </span>
              <span>
                <i className="fas fa-check"></i> Exam calendars & admit card timelines
              </span>
              <span>
                <i className="fas fa-check"></i> Direct links to official recruitment portals
              </span>
            </div>
            <button className="offering-link" onClick={onGoToJobs}>
              Explore government vacancies <i className="fas fa-arrow-right"></i>
            </button>
          </article>
        </div>
      </section>

      <section className="trust-section">
        <div className="section-tag">Real-Time Data</div>
        <h2 className="section-title">Verified dates. Complete details.</h2>
        <div className="trust-grid">
          <article>
            <i className="fas fa-bolt"></i>
            <h3>Live Deadlines & Status</h3>
            <p>Every scholarship and government recruitment drive shows real opening dates, closing timestamps, and live countdowns.</p>
          </article>
          <article>
            <i className="fas fa-file-invoice"></i>
            <h3>Complete Requirements</h3>
            <p>Detailed breakdown of qualifications, minimum marks, age cutoffs, fees, and required documents right on your screen.</p>
          </article>
          <article>
            <i className="fas fa-arrow-up-right-from-square"></i>
            <h3>Direct Official Gateways</h3>
            <p>Direct links to official portals (NSP, UPSC, SSC, State PSCs) for instant application without intermediaries.</p>
          </article>
        </div>
      </section>

      <section className="cta-section">
        <h2>Build your future, one step at a time.</h2>
        <p>Find support for your education or explore a government career pathway.</p>
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap', marginBottom: '12px' }}>
          <button className="btn-primary" onClick={onGoToSearch}>
            <i className="fas fa-graduation-cap"></i> Explore Scholarships
          </button>
          <button className="btn-secondary" onClick={onGoToJobs}>
            <i className="fas fa-landmark"></i> Explore Government Careers
          </button>
        </div>
      </section>

      <FullFooter
        onNavigate={onNavigate}
        onGoToSearch={onGoToSearch}
        onGoToJobs={onGoToJobs}
        onFilterByCategory={onFilterByCategory}
      />
    </div>
  );
}
