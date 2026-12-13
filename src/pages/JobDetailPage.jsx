import React from 'react';
import StatusBadge from '../components/StatusBadge';
import { formatLiveDate, getApplicationUrl } from '../utils/scholarshipEngine';

function DetailRow({ icon, label, value }) {
  if (!value) return null;
  return (
    <div className="info-row">
      <div className="info-icon"><i className={`fas ${icon}`}></i></div>
      <div>
        <div className="info-label">{label}</div>
        <div className="info-value">{value}</div>
      </div>
    </div>
  );
}

export default function JobDetailPage({ job, savedJobs, onToggleSavedJob, onNavigate }) {
  if (!job) return null;
  const title = job.title || job.recruitmentFamily || 'Government Career Route';
  const url = getApplicationUrl(job.officialUrl);
  const sourceSheet =
    {
      'National Exams': 'National Exam Cycle',
      'State-UT Routes': 'State / UT Recruitment',
      'Sector Routes': 'Specialist Sector'
    }[job.sourceSheet] || 'Recruitment';
  const isSaved = savedJobs.includes(job.jobId);
  const steps = job.howToApply || [
    `Step 1: Verify your qualification requirements on Scholly India and visit the official gateway at ${job.officialUrl}`,
    'Step 2: Complete the One-Time Registration (OTR) with your mobile number and Aadhaar.',
    'Step 3: Fill in your personal information, address, and upload educational certificates and photo.',
    'Step 4: Pay the applicable examination fee through the online payment gateway.',
    'Step 5: Download and save the final application acknowledgement slip with Registration Number.'
  ];

  return (
    <div className="page detail-page active" id="page-job-detail">
      <div className="breadcrumb">
        <a onClick={() => onNavigate('landing')}><i className="fas fa-home"></i> Home</a>
        <i className="fas fa-chevron-right"></i>
        <a onClick={() => onNavigate('jobs')}>Government careers</a>
        <i className="fas fa-chevron-right"></i>
        <span id="job-bc-name" style={{ color: 'var(--navy)', fontWeight: 600 }}>{title}</span>
      </div>

      <div className="detail-content">
        <div className="detail-grid" id="job-detail-grid">
          <div className="detail-main">
            <div className="detail-hero-band job-detail-hero">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '12px' }}>
                <span className="job-detail-badge">{sourceSheet}</span>
                <StatusBadge status={job.listingStatus} daysLeft={job.daysLeft} />
              </div>
              <div className="detail-title">{title}</div>
              <p className="job-detail-subtitle">{job.roles || job.recruitmentFamily || job.recruiter || ''}</p>
              <div className="job-detail-location"><i className="fas fa-location-dot"></i> {job.region || job.employmentType || 'All India'}</div>
            </div>

            <div className="detail-body">
              <div className="timeline-container">
                <div className="info-section-title"><i className="fas fa-calendar-days"></i> Confirmed 2026–2027 Recruitment Schedule</div>
                <div className="timeline-grid">
                  <div className={`timeline-step ${job.listingStatus === 'OPEN' || job.listingStatus === 'CLOSING_SOON' ? 'active' : ''}`}>
                    <div className="t-icon"><i className="fas fa-folder-open"></i></div>
                    <div className="t-label">Applications Open</div>
                    <div className="t-date">{formatLiveDate(job.applicationOpenDate)}</div>
                  </div>
                  <div className={`timeline-step ${job.daysLeft <= 15 && job.daysLeft >= 0 ? 'urgent' : ''}`}>
                    <div className="t-icon"><i className="fas fa-calendar-xmark"></i></div>
                    <div className="t-label">Last Date to Apply</div>
                    <div className="t-date">{formatLiveDate(job.applicationCloseDate)}</div>
                  </div>
                  <div className="timeline-step">
                    <div className="t-icon"><i className="fas fa-id-badge"></i></div>
                    <div className="t-label">Admit Card</div>
                    <div className="t-date">{formatLiveDate(job.admitCardDate)}</div>
                  </div>
                  <div className="timeline-step">
                    <div className="t-icon"><i className="fas fa-pen-nib"></i></div>
                    <div className="t-label">Exam / Screening</div>
                    <div className="t-date">{formatLiveDate(job.examDate)}</div>
                  </div>
                </div>
              </div>

              <section className="info-section">
                <div className="info-section-title"><i className="fas fa-briefcase"></i> Vacancies & Compensation</div>
                <DetailRow icon="fa-users-gear" label="Total Notified Vacancies / Posts" value={job.vacancies || 'See detailed notification'} />
                <DetailRow icon="fa-indian-rupee-sign" label="Pay Scale & Emoluments" value={job.salaryOrPay || 'Govt pay scale applicable'} />
                <DetailRow icon="fa-money-bill-wave" label="Application Fee" value={job.applicationFee || '₹100 (Exemptions for SC/ST/Female/PwD)'} />
              </section>

              <section className="info-section">
                <div className="info-section-title"><i className="fas fa-user-check"></i> Eligibility Criteria</div>
                <DetailRow icon="fa-graduation-cap" label="Minimum Educational Qualification" value={job.qualification} />
                <DetailRow icon="fa-percent" label="Minimum Qualifying Marks" value={job.minimumMarks || 'Pass class / recognized equivalent'} />
                <DetailRow icon="fa-user-clock" label="Age Limit & Cut-off" value={job.ageLimit || job.age || 'Refer to notification'} />
                <DetailRow icon="fa-passport" label="Nationality & Domicile" value={job.eligibility || 'Citizen of India'} />
                <DetailRow icon="fa-clipboard-list" label="Additional Requirements / Skills" value={job.additionalRequirements} />
              </section>

              <section className="info-section">
                <div className="info-section-title"><i className="fas fa-route"></i> Selection Process & Exam Stages</div>
                <DetailRow icon="fa-list-check" label="Selection Stages" value={job.selectionStages || job.selection || 'Written Test → Skill/Interview → Document Verification'} />
                <DetailRow
                  icon="fa-circle-info"
                  label="Official Source Reference"
                  value={job.officialSourceNote ? `${job.officialSourceNote} (Ref: ${job.sourceId || job.jobId})` : job.sourceId ? `Reference ID: ${job.sourceId}` : 'Recruiting Authority Official Notice'}
                />
              </section>

              <section className="info-section">
                <div className="info-section-title"><i className="fas fa-list-ol"></i> Step-by-Step How to Apply</div>
                <div className="checklist-box">
                  {steps.map((step, idx) => (
                    <div key={idx} className="checklist-item">
                      <i className="fas fa-circle-check"></i>
                      <div>{step}</div>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </div>

          <aside className="detail-sidebar">
            <div className="sidebar-card job-portal-card">
              {url ? (
                <a className="apply-big-btn" href={url} target="_blank" rel="noopener noreferrer">
                  <i className="fas fa-arrow-up-right-from-square"></i> Apply Online Now
                </a>
              ) : (
                <div className="job-source-placeholder">
                  <i className="fas fa-circle-info"></i>
                  <span>{job.officialUrl || 'Use the recruiting authority named in the notification.'}</span>
                </div>
              )}
              <p className="job-portal-note">Direct verified link to the official application gateway</p>
              <button
                className={`job-save-detail ${isSaved ? 'saved' : ''}`}
                type="button"
                onClick={() => onToggleSavedJob(job.jobId)}
              >
                {isSaved ? '★ Saved in My Tracker' : '☆ Save this Route'}
              </button>
            </div>

            <div className="sidebar-card">
              <h3>📋 Live Vacancy Summary</h3>
              <div className="quick-info">
                <div className="qi-row"><span className="qi-label"><i className="fas fa-building"></i> Recruiter</span><span className="qi-value">{job.recruiter || 'Govt Department'}</span></div>
                <div className="qi-row"><span className="qi-label"><i className="fas fa-users"></i> Vacancies</span><span className="qi-value">{job.vacancies || 'Open'}</span></div>
                <div className="qi-row"><span className="qi-label"><i className="fas fa-calendar"></i> Deadline</span><span className="qi-value">{formatLiveDate(job.applicationCloseDate)}</span></div>
                <div className="qi-row"><span className="qi-label"><i className="fas fa-pen"></i> Exam Date</span><span className="qi-value">{formatLiveDate(job.examDate)}</span></div>
                <div className="qi-row"><span className="qi-label"><i className="fas fa-wallet"></i> Fee</span><span className="qi-value">{job.applicationFee || '₹100 / Nil'}</span></div>
              </div>
            </div>
          </aside>
        </div>
      </div>

      <footer className="jobs-site-footer">
        <div className="footer-bottom">
          <span>&copy; 2026 Scholly India. For students, by students.</span>
          <a onClick={() => onNavigate('jobs')} className="jobs-footer-home">
            <i className="fas fa-arrow-left"></i> Back to government careers
          </a>
        </div>
      </footer>
    </div>
  );
}
