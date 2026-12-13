import React from 'react';
import StatusBadge from '../components/StatusBadge';
import { CompactFooter } from '../components/Footer';
import { formatLiveDate, getApplicationUrl, getTypeBadge } from '../utils/scholarshipEngine';

export default function ScholarshipDetailPage({ scholarship: s, onNavigate }) {
  if (!s) return null;
  const badge = getTypeBadge(s);
  const applicationUrl = getApplicationUrl(s.application_link);
  const cats = s.eligible_categories ? s.eligible_categories.split(/[,;]/).map(c => c.trim()).filter(Boolean) : ['All categories'];
  const crs = s.eligible_courses ? s.eligible_courses.split(/[,;]/).map(c => c.trim()).filter(Boolean) : ['All courses'];
  const docs = s.documents_required || [
    'Aadhaar Card (linked with active bank account for DBT)',
    'Current Admission Year Bonafide Student Certificate / College ID Card',
    'Previous Year / Semester Marksheet',
    'Competent Authority Family Income Certificate',
    'Caste / Community Certificate (SC/ST/OBC/EWS if applicable)',
    'Bank Passbook Copy showing student name, IFSC code, and account number'
  ];
  const steps = s.how_to_apply || [
    'Step 1: Verify eligibility criteria (Marks, Category, Family Income, and Course).',
    `Step 2: Visit the official portal at ${s.application_link}`,
    'Step 3: Register and generate your student login / One-Time Registration (OTR).',
    'Step 4: Fill the scholarship form with academic and institutional enrollment details.',
    'Step 5: Upload clear scanned copies of required documents.',
    'Step 6: Submit online and submit a copy to your college nodal officer for institutional verification.'
  ];

  return (
    <div className="page detail-page active" id="page-detail">
      <div className="breadcrumb">
        <a onClick={() => onNavigate('landing')}>
          <i className="fas fa-home"></i> Home
        </a>
        <i className="fas fa-chevron-right"></i>
        <a onClick={() => onNavigate('search')}>Scholarships</a>
        <i className="fas fa-chevron-right"></i>
        <span id="bc-name" style={{ color: 'var(--navy)', fontWeight: 600 }}>
          {s.scholarship_name || 'Details'}
        </span>
      </div>

      <div className="detail-content">
        <div className="detail-grid" id="detail-grid">
          <div className="detail-main">
            <div className="detail-hero-band">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '14px' }}>
                <div className={`type-badge ${badge.cls}`}>{badge.label}</div>
                <StatusBadge status={s.listing_status} daysLeft={s.days_left} />
              </div>
              <div className="detail-title">{s.scholarship_name || 'Scholarship Details'}</div>
              <div className="detail-amount-display">
                <div>
                  <div className="label">Reward / Financial Assistance</div>
                  <div className="value">{s.reward_amount_text || 'Scholarship grant'}</div>
                </div>
              </div>
            </div>

            <div className="detail-body">
              <div className="timeline-container">
                <div className="info-section-title">
                  <i className="fas fa-calendar-days"></i> 2026–2027 Live Application Schedule
                </div>
                <div className="timeline-grid">
                  <div className={`timeline-step ${s.listing_status === 'OPEN' || s.listing_status === 'CLOSING_SOON' ? 'active' : ''}`}>
                    <div className="t-icon"><i className="fas fa-door-open"></i></div>
                    <div className="t-label">Applications Open</div>
                    <div className="t-date">{formatLiveDate(s.open_date)}</div>
                  </div>
                  <div className={`timeline-step ${s.days_left <= 15 && s.days_left >= 0 ? 'urgent' : ''}`}>
                    <div className="t-icon"><i className="fas fa-hourglass-end"></i></div>
                    <div className="t-label">Application Deadline</div>
                    <div className="t-date">{formatLiveDate(s.close_date)}</div>
                  </div>
                  <div className="timeline-step">
                    <div className="t-icon"><i className="fas fa-school-flag"></i></div>
                    <div className="t-label">Institute Verification</div>
                    <div className="t-date">{formatLiveDate(s.verification_deadline)}</div>
                  </div>
                  <div className="timeline-step">
                    <div className="t-icon"><i className="fas fa-money-bill-transfer"></i></div>
                    <div className="t-label">Disbursement Mode</div>
                    <div className="t-date">Direct DBT via PFMS</div>
                  </div>
                </div>
              </div>

              <div className="info-section">
                <div className="info-section-title"><i className="fas fa-users"></i> Eligibility Matrix</div>
                <div className="info-row">
                  <div className="info-icon"><i className="fas fa-id-card"></i></div>
                  <div>
                    <div className="info-label">Eligible Categories</div>
                    <div className="info-value">
                      <div className="tags-wrap">
                        {cats.map((c, idx) => <span key={idx} className="tag">{c}</span>)}
                      </div>
                    </div>
                  </div>
                </div>
                <div className="info-row">
                  <div className="info-icon"><i className="fas fa-graduation-cap"></i></div>
                  <div>
                    <div className="info-label">Eligible Courses / Streams</div>
                    <div className="info-value">
                      <div className="tags-wrap">
                        {crs.map((c, idx) => <span key={idx} className="tag">{c}</span>)}
                      </div>
                    </div>
                  </div>
                </div>
                {s.min_academic_percentage ? (
                  <div className="info-row">
                    <div className="info-icon"><i className="fas fa-chart-line"></i></div>
                    <div>
                      <div className="info-label">Minimum Academic Percentage</div>
                      <div className="info-value">{s.min_academic_percentage}% or above in qualifying examination</div>
                    </div>
                  </div>
                ) : null}
                {s.max_family_income_inr && Number(s.max_family_income_inr) < 9999999 ? (
                  <div className="info-row">
                    <div className="info-icon"><i className="fas fa-rupee-sign"></i></div>
                    <div>
                      <div className="info-label">Maximum Family Income Ceiling</div>
                      <div className="info-value">₹{Number(s.max_family_income_inr).toLocaleString('en-IN')} per annum</div>
                    </div>
                  </div>
                ) : null}
                <div className="info-row">
                  <div className="info-icon"><i className="fas fa-users-viewfinder"></i></div>
                  <div>
                    <div className="info-label">Total Beneficiaries / Quota</div>
                    <div className="info-value">{s.seats_quota || 'All Eligible Candidates'}</div>
                  </div>
                </div>
              </div>

              <div className="info-section">
                <div className="info-section-title"><i className="fas fa-file-lines"></i> Mandatory Documents Required</div>
                <div className="checklist-box">
                  {docs.map((doc, idx) => (
                    <div key={idx} className="checklist-item">
                      <i className="fas fa-circle-check"></i>
                      <div>{doc}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="info-section">
                <div className="info-section-title"><i className="fas fa-list-check"></i> Step-by-Step How to Apply</div>
                <div className="checklist-box">
                  {steps.map((step, idx) => (
                    <div key={idx} className="checklist-item">
                      <i className="fas fa-arrow-right" style={{ color: 'var(--orange)' }}></i>
                      <div>{step}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="detail-sidebar">
            <div className="sidebar-card">
              {applicationUrl ? (
                <a className="apply-big-btn" href={applicationUrl} target="_blank" rel="noopener noreferrer">
                  <i className="fas fa-arrow-up-right-from-square"></i> Apply Online Now
                </a>
              ) : (
                <button className="apply-big-btn" style={{ cursor: 'default', opacity: 0.7 }} type="button">
                  <i className="fas fa-info-circle"></i> Official Portal
                </button>
              )}
              <p style={{ textAlign: 'center', fontSize: '12px', color: 'var(--gray)', marginTop: '12px' }}>
                Direct verified gateway to the official portal
              </p>
            </div>

            <div className="sidebar-card">
              <h3>📋 Live Application Summary</h3>
              <div className="quick-info">
                <div className="qi-row">
                  <span className="qi-label"><i className="fas fa-bolt"></i> Live Status</span>
                  <span className="qi-value"><StatusBadge status={s.listing_status} daysLeft={s.days_left} /></span>
                </div>
                <div className="qi-row">
                  <span className="qi-label"><i className="fas fa-gift"></i> Reward</span>
                  <span className="qi-value">{s.reward_amount_text || '—'}</span>
                </div>
                <div className="qi-row">
                  <span className="qi-label"><i className="fas fa-calendar"></i> Deadline</span>
                  <span className="qi-value">{formatLiveDate(s.close_date)}</span>
                </div>
                <div className="qi-row">
                  <span className="qi-label"><i className="fas fa-wallet"></i> Application Fee</span>
                  <span className="qi-value" style={{ color: '#059669', fontWeight: 800 }}>₹0 (Free)</span>
                </div>
                <div className="qi-row">
                  <span className="qi-label"><i className="fas fa-percent"></i> Min %</span>
                  <span className="qi-value">{s.min_academic_percentage ? `${s.min_academic_percentage}%` : 'Not specified'}</span>
                </div>
                <div className="qi-row">
                  <span className="qi-label"><i className="fas fa-rupee-sign"></i> Max Income</span>
                  <span className="qi-value">
                    {s.max_family_income_inr && Number(s.max_family_income_inr) < 9999999
                      ? `₹${Number(s.max_family_income_inr).toLocaleString('en-IN')}`
                      : 'No limit'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <CompactFooter backLabel="← Back to Search" onBack={() => onNavigate('search')} />
    </div>
  );
}
