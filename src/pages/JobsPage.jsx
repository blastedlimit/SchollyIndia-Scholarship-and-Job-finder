import React, { useMemo } from 'react';
import StatusBadge from '../components/StatusBadge';
import { formatLiveDate, getApplicationUrl } from '../utils/scholarshipEngine';

const QUALIFICATION_PATTERNS = {
  '8th': /8th|class viii|middle school/,
  '10th': /10th|class x|matric/,
  '12th': /12th|class xii|senior secondary|higher secondary/,
  iti: /\biti\b|industrial training/,
  diploma: /diploma|polytechnic/,
  bachelor: /bachelor|graduate|degree|\bllb\b|b\.? ?tech|b\.? ?e\b/,
  degree: /degree|graduate|bachelor|master|\bllb\b/,
  engineering: /engineering|\bb\.? ?tech\b|\bb\.? ?e\b|\bm\.? ?tech\b/,
  medical: /medical|mbbs|nursing|pharmacy|doctor/,
  law: /\blaw\b|\bllb\b|judicial|legal/
};

export default function JobsPage({
  jobs,
  jobsTotal,
  jobsPreview,
  resources,
  loading,
  error,
  jobFilters,
  setJobFilters,
  jobSort,
  setJobSort,
  showSavedJobsOnly,
  setShowSavedJobsOnly,
  savedJobs,
  onToggleSavedJob,
  onClearJobFilters,
  onSelectJob,
  onRetry,
  onOpenAuth,
  onNavigate,
  onGoToSearch
}) {
  const statusCounts = useMemo(() => {
    let open = 0;
    let closing = 0;
    let upcoming = 0;
    let closed = 0;
    for (const j of jobs) {
      const st = String(j.listingStatus || '').toUpperCase();
      if (st === 'CLOSING_SOON') {
        closing++;
        open++;
      } else if (st === 'OPEN') {
        open++;
      } else if (st === 'UPCOMING') {
        upcoming++;
      } else if (st === 'CLOSED') {
        closed++;
      }
    }
    return { all: jobs.length, open, closing, upcoming, closed };
  }, [jobs]);

  const regions = useMemo(
    () => [...new Set(jobs.map(job => job.region).filter(Boolean))].sort((a, b) => a.localeCompare(b)),
    [jobs]
  );

  const filteredJobs = useMemo(() => {
    const query = jobFilters.query.trim().toLowerCase();
    const saved = new Set(savedJobs);
    const statusFilter = jobFilters.status.toUpperCase();

    const results = jobs.filter(job => {
      if (jobFilters.sheet && job.sourceSheet !== jobFilters.sheet) return false;
      if (jobFilters.region && job.region !== jobFilters.region) return false;
      if (showSavedJobsOnly && !saved.has(job.jobId)) return false;
      if (jobFilters.qualification) {
        const value = `${job.qualification || ''} ${job.minimumMarks || ''}`.toLowerCase();
        if (!QUALIFICATION_PATTERNS[jobFilters.qualification]?.test(value)) return false;
      }
      if (statusFilter) {
        const jStatus = String(job.listingStatus || '').toUpperCase();
        if (statusFilter === 'OPEN' && jStatus !== 'OPEN' && jStatus !== 'CLOSING_SOON') return false;
        if (statusFilter === 'CLOSING_SOON' && jStatus !== 'CLOSING_SOON') return false;
        if (statusFilter === 'UPCOMING' && jStatus !== 'UPCOMING') return false;
        if (statusFilter === 'CLOSED' && jStatus !== 'CLOSED') return false;
      }
      return !query || Object.values(job).some(value => String(value || '').toLowerCase().includes(query));
    });

    results.sort((a, b) => {
      if (jobSort === 'closing_asc') {
        const aDate = a.applicationCloseDate || '9999-99-99';
        const bDate = b.applicationCloseDate || '9999-99-99';
        return aDate.localeCompare(bDate);
      }
      if (jobSort === 'region') {
        return (
          String(a.region || a.employmentType || '').localeCompare(String(b.region || b.employmentType || '')) ||
          String(a.title || '').localeCompare(String(b.title || ''))
        );
      }
      return String(a.title || '').localeCompare(String(b.title || ''));
    });

    return results;
  }, [jobs, jobFilters, jobSort, showSavedJobsOnly, savedJobs]);

  const sheetLabel = {
    'National Exams': 'National Exam',
    'State-UT Routes': 'State / UT Vacancy',
    'Sector Routes': 'Specialist Sector'
  };

  return (
    <div className="page active" id="page-jobs">
      <div className="search-hero jobs-hero">
        <div className="live-tag-pill">
          <i className="fas fa-circle-dot live-pulse-dot"></i> 2026–2027 ACTIVE VACANCIES & EXAMS
        </div>
        <h1>Live Government Vacancies & Exam Hub</h1>
        <p>Track current vacancies, confirmed online application windows, exam dates, admit cards, and direct portal links across India.</p>
        <div className="main-search-bar">
          <input
            type="search"
            id="jobs-query"
            placeholder="Search by exam, recruiter (UPSC, SSC, RRB), role, or qualification..."
            value={jobFilters.query}
            onChange={e => setJobFilters(prev => ({ ...prev, query: e.target.value }))}
          />
          <button type="button">
            <i className="fas fa-search"></i> Search
          </button>
        </div>
      </div>

      <div className="jobs-content">
        <div className="jobs-caveat live-recruitment-banner">
          <i className="fas fa-satellite-dish"></i>
          <div>
            <strong>🔴 LIVE RECRUITMENT FEED (2026–2027 CYCLES)</strong>
            <span>Real-time tracking of active notifications, confirmed opening & closing dates, total posts, salary levels, and verified direct links to official recruitment portals.</span>
          </div>
        </div>

        <section className="jobs-planning-tools" aria-label="Recruitment planning tools">
          {!jobsPreview ? (
            <>
              <div className="jobs-tools-heading" id="jobs-tools-heading">
                <div>
                  <span className="jobs-tools-kicker">Candidate Toolkit</span>
                  <h2>Prepare before you apply</h2>
                </div>
                <p>Use the resources below to shortlist routes by qualification, inspect requirements, and review state gateways.</p>
              </div>
              <div className="jobs-tools-grid" id="jobs-tools-grid">
                <details className="job-resource-panel" name="jobs-resource">
                  <summary><i className="fas fa-graduation-cap"></i> Find vacancies by your qualification</summary>
                  <div className="job-resource-grid" id="job-qualification-guides">
                    {(resources?.qualificationFinder || []).map((item, idx) => (
                      <article key={idx} className="job-resource-card">
                        <strong>{item.Qualification || ''}</strong>
                        <p>{item['Recruitment routes to explore'] || ''}</p>
                        <p><b>Reminder:</b> {item['Eligibility reminder'] || ''}</p>
                        <p><b>Routes:</b> {item['Related IDs / sheets'] || ''}</p>
                        <p><b>Key Info:</b> {item['Important limitation'] || ''}</p>
                      </article>
                    ))}
                  </div>
                </details>

                <details className="job-resource-panel" name="jobs-resource">
                  <summary><i className="fas fa-list-check"></i> Standard Application Checklist</summary>
                  <div id="job-application-checklist">
                    <div className="job-checklist">
                      {(resources?.applicationChecklist || []).map((item, idx) => (
                        <div key={idx} className="job-checklist-item">
                          <span>{item.Step || String(idx + 1)}</span>
                          <div>
                            <strong>{item.Check || ''}</strong>
                            <br />
                            {item['What to verify'] || ''}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </details>

                <details className="job-resource-panel" name="jobs-resource">
                  <summary><i className="fas fa-calendar-days"></i> Annual Exam & Notification Calendar</summary>
                  <div className="job-resource-grid" id="job-month-planner">
                    {(resources?.monthPlanner || []).map((item, idx) => (
                      <article key={idx} className="job-resource-card">
                        <strong>{item['Exam family'] || ''}</strong>
                        <p><b>Application Window:</b> {item['Application watch window'] || ''}</p>
                        <p><b>Exam Schedule:</b> {item['Exam watch window'] || ''}</p>
                        <p>{item['How to use safely'] || ''}</p>
                      </article>
                    ))}
                  </div>
                </details>

                <details className="job-resource-panel" name="jobs-resource">
                  <summary><i className="fas fa-link"></i> State / UT Official Recruiting Gateways Directory</summary>
                  <div id="job-source-directory">
                    <h4 className="job-resource-heading">State and UT gateways</h4>
                    <div className="job-directory-list">
                      {(resources?.stateDirectory || []).map((item, idx) => {
                        const url = getApplicationUrl(item['Official gateway']);
                        return url ? (
                          <a key={idx} href={url} target="_blank" rel="noopener noreferrer">
                            <strong>{item['State / UT'] || ''}:</strong> {item['Primary recruiting authority'] || ''} ↗
                          </a>
                        ) : null;
                      })}
                    </div>
                    <h4 className="job-resource-heading">Official source index</h4>
                    <div className="job-directory-list">
                      {(resources?.officialSources || []).map((item, idx) => {
                        const url = getApplicationUrl(item.URL);
                        return url ? (
                          <a key={idx} href={url} target="_blank" rel="noopener noreferrer">
                            <strong>{item['Source ID'] || ''}:</strong> {item['Official document / gateway'] || ''} ↗
                          </a>
                        ) : null;
                      })}
                    </div>
                  </div>
                </details>
              </div>
            </>
          ) : (
            <div className="jobs-tools-lock" id="jobs-tools-lock">
              <i className="fas fa-lock"></i>
              <div>
                <strong>Career planning tools are for signed-in students</strong>
                <span>Create a free account to unlock the qualification finder, application checklist, exam planner, and official source directory.</span>
              </div>
              <button type="button" onClick={() => onOpenAuth('signup')}>Unlock tools</button>
            </div>
          )}
        </section>

        <div className="live-status-tabs" id="jobs-status-tabs" style={{ marginTop: '24px', marginBottom: '20px' }}>
          {[
            ['', `All Vacancies (${statusCounts.all})`, ''],
            ['OPEN', `Applications Open (${statusCounts.open})`, 'tab-open'],
            ['CLOSING_SOON', `⚡ Closing Soon (${statusCounts.closing})`, 'tab-closing'],
            ['UPCOMING', `Upcoming Cycles (${statusCounts.upcoming})`, 'tab-upcoming'],
            ['CLOSED', `Completed Cycles (${statusCounts.closed})`, 'tab-closed']
          ].map(([val, label, cls]) => (
            <button
              key={val || 'all'}
              className={`status-tab ${cls} ${jobFilters.status === val ? 'active' : ''}`}
              data-status={val}
              onClick={() => setJobFilters(prev => ({ ...prev, status: val }))}
            >
              {val === 'OPEN' && <span className="live-dot-inline"></span>}
              {label}
            </button>
          ))}
        </div>

        <div className="search-content jobs-search-content">
          <aside className="filters-panel jobs-filters-panel">
            <div className="filters-header">
              <h3><i className="fas fa-sliders-h" style={{ color: 'var(--orange)', marginRight: '8px' }}></i>Filters</h3>
              <button className="clear-btn" type="button" onClick={onClearJobFilters}>Clear all</button>
            </div>
            <div className="saved-shortcut-row">
              <button type="button" id="jobs-saved-toggle" onClick={() => setShowSavedJobsOnly(prev => !prev)}>
                {showSavedJobsOnly ? <><i className="fas fa-bookmark"></i> Showing saved routes</> : <><i className="far fa-bookmark"></i> View saved routes</>}
              </button>
            </div>

            <div className="filter-group">
              <label htmlFor="jobs-status-filter">Application Status</label>
              <div className="filter-select-wrap">
                <select id="jobs-status-filter" value={jobFilters.status} onChange={e => setJobFilters(prev => ({ ...prev, status: e.target.value }))}>
                  <option value="">All Statuses</option>
                  <option value="OPEN">🟢 Open / Accepting Applications</option>
                  <option value="CLOSING_SOON">⚡ Closing Soon (&le; 15 Days)</option>
                  <option value="UPCOMING">🟡 Upcoming / Opening Soon</option>
                  <option value="CLOSED">🔴 Completed Cycles</option>
                </select>
              </div>
            </div>

            <div className="filter-group">
              <label htmlFor="jobs-sheet-filter">Route type</label>
              <div className="filter-select-wrap">
                <select id="jobs-sheet-filter" value={jobFilters.sheet} onChange={e => setJobFilters(prev => ({ ...prev, sheet: e.target.value }))}>
                  <option value="">All route types</option>
                  <option value="National Exams">National exams</option>
                  <option value="State-UT Routes">State / UT routes</option>
                  <option value="Sector Routes">Specialist sectors</option>
                </select>
              </div>
            </div>

            <div className="filter-group">
              <label htmlFor="jobs-region-filter">State / UT</label>
              <div className="filter-select-wrap">
                <select id="jobs-region-filter" value={jobFilters.region} onChange={e => setJobFilters(prev => ({ ...prev, region: e.target.value }))}>
                  <option value="">All states and regions</option>
                  {regions.map(region => <option key={region} value={region}>{region}</option>)}
                </select>
              </div>
            </div>

            <div className="filter-group">
              <label htmlFor="jobs-qualification-filter">Minimum qualification</label>
              <div className="filter-select-wrap">
                <select id="jobs-qualification-filter" value={jobFilters.qualification} onChange={e => setJobFilters(prev => ({ ...prev, qualification: e.target.value }))}>
                  <option value="">Any qualification</option>
                  <option value="8th">8th pass</option>
                  <option value="10th">10th pass</option>
                  <option value="12th">12th pass</option>
                  <option value="iti">ITI</option>
                  <option value="diploma">Diploma</option>
                  <option value="bachelor">Bachelor degree</option>
                  <option value="degree">Degree</option>
                  <option value="engineering">Engineering</option>
                  <option value="medical">Medical</option>
                  <option value="law">Law</option>
                </select>
              </div>
            </div>
          </aside>

          <div className="results-area">
            <div className="results-top">
              <div className="results-count">
                Showing <strong id="jobs-result-count">{filteredJobs.length}</strong> live career opportunities{' '}
                <span id="jobs-source-date" className="jobs-source-date">Live Synchronized: 2026–2027</span>
              </div>
              <select className="sort-select" id="jobs-sort-select" value={jobSort} onChange={e => setJobSort(e.target.value)}>
                <option value="closing_asc">Sort: Closing Soonest</option>
                <option value="name">Sort: A-Z</option>
                <option value="region">Sort: State / region</option>
              </select>
            </div>

            {jobsPreview && (
              <div className="preview-notice jobs-preview-notice" id="jobs-preview-notice">
                <div>
                  <strong>You&apos;re viewing a preview</strong>
                  <span>{jobs.length} of {jobsTotal} government vacancies shown. Create a free account or sign in to browse all active recruitment drives.</span>
                </div>
                <button type="button" onClick={() => onOpenAuth('signup')}>Unlock all vacancies</button>
              </div>
            )}

            <div className="cards-grid jobs-grid" id="jobs-grid">
              {loading ? (
                <div className="jobs-loading"><i className="fas fa-spinner fa-spin"></i> Synchronizing live government recruitment feed…</div>
              ) : error ? (
                <div className="jobs-empty">
                  <h3>Could not load live government vacancies</h3>
                  <p>{error}</p>
                  <button className="jobs-reset" type="button" onClick={onRetry}>Try again</button>
                </div>
              ) : filteredJobs.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon"><i className="fas fa-magnifying-glass"></i></div>
                  <h3>No active vacancies match your criteria</h3>
                  <p>Try clearing filters or changing status tabs to see more opportunities.</p>
                </div>
              ) : (
                filteredJobs.map((job, i) => {
                  const routeSummary = job.roles || job.recruitmentFamily || job.selection || '';
                  const location = job.region || job.employmentType || 'All India';
                  const qualification = job.qualification || 'Check current notice';
                  const selected = savedJobs.includes(job.jobId);
                  const vacanciesText = job.vacancies || 'Multiple Posts';
                  const payText = job.salaryOrPay || 'Govt Pay Scale';
                  const applyWindow = job.applicationCloseDate
                    ? `${formatLiveDate(job.applicationOpenDate)} – ${formatLiveDate(job.applicationCloseDate)}`
                    : 'Active Notification Cycle';
                  const examDate = job.examDate ? formatLiveDate(job.examDate) : 'Refer to Portal';

                  return (
                    <article
                      key={job.jobId}
                      className="schol-card job-result-card"
                      role="button"
                      tabIndex={0}
                      onClick={() => onSelectJob(job)}
                      onKeyDown={e => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onSelectJob(job);
                        }
                      }}
                      style={{ animationDelay: `${Math.min(i * 0.04, 0.5)}s` }}
                    >
                      <div className="card-top-row">
                        <span className={`card-type-badge ${job.sourceSheet === 'State-UT Routes' ? 'badge-state' : 'badge-national'}`}>
                          {sheetLabel[job.sourceSheet] || job.kind || 'Career'}
                        </span>
                        <StatusBadge status={job.listingStatus} daysLeft={job.daysLeft} />
                      </div>
                      <div className="card-name">{job.title || job.recruitmentFamily || 'Government Recruitment'}</div>
                      <div className="job-card-recruiter">{job.recruiter || job.employmentType || ''}</div>
                      {routeSummary ? <p className="job-card-summary">{routeSummary}</p> : null}

                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', margin: '10px 0' }}>
                        <span className="vacancies-pill"><i className="fas fa-users-gear"></i> {vacanciesText}</span>
                        <span className="pay-pill"><i className="fas fa-indian-rupee-sign"></i> {payText}</span>
                      </div>

                      <div className="card-dates-box">
                        <div className="card-dates-row">
                          <span className="card-dates-label"><i className="fas fa-calendar-check" style={{ color: '#059669' }}></i> Application Window:</span>
                          <span className="card-dates-value">{applyWindow}</span>
                        </div>
                        {job.examDate ? (
                          <div className="card-dates-row" style={{ marginTop: '4px' }}>
                            <span className="card-dates-label"><i className="fas fa-pen-nib" style={{ color: '#2563eb' }}></i> Exam Date:</span>
                            <span className="card-dates-value">{examDate}</span>
                          </div>
                        ) : null}
                      </div>

                      <div className="card-meta">
                        <span className="meta-chip"><i className="fas fa-graduation-cap"></i> {qualification}</span>
                        <span className="meta-chip"><i className="fas fa-location-dot"></i> {location}</span>
                      </div>

                      <div className="card-footer">
                        <div className="card-deadline">
                          <i className="fas fa-hourglass-half"></i> {job.daysLeft >= 0 ? `${job.daysLeft} days left` : 'Cycle ended'}
                        </div>
                        <button
                          className="view-btn"
                          type="button"
                          onClick={e => {
                            e.stopPropagation();
                            onSelectJob(job);
                          }}
                        >
                          View Live Details <i className="fas fa-arrow-right"></i>
                        </button>
                      </div>
                      <div className="student-actions" onClick={e => e.stopPropagation()}>
                        <button type="button" onClick={() => onToggleSavedJob(job.jobId)}>
                          {selected ? '★ Saved Route' : '☆ Save Route'}
                        </button>
                      </div>
                    </article>
                  );
                })
              )}
            </div>
          </div>
        </div>

        <div className="jobs-footer-note">
          Scholly India Live Feed synchronizes with official government portals. For candidate security, always complete payments and final submission through the linked official gateways.
        </div>
      </div>

      <footer className="jobs-site-footer">
        <div className="footer-grid">
          <div className="footer-brand">
            <div className="logo" onClick={() => onNavigate('landing')}>
              <div className="logo-icon">
                <img src="/images/open-book-education-logo.png" alt="Open Book Education logo" />
              </div>
              <div className="logo-text">
                <span className="logo-main" style={{ color: 'white' }}>Scholly India</span>
                <span className="logo-sub">Build Your Future</span>
              </div>
            </div>
            <p>Discover education funding and explore career pathways from one place. Confirm current details with the official provider or recruiter.</p>
          </div>
          <div className="footer-col">
            <h4>Explore</h4>
            <a onClick={onGoToSearch}>Scholarships</a>
            <a onClick={() => onNavigate('jobs')}>Government career guide</a>
          </div>
          <div className="footer-col">
            <h4>Scholarship resources</h4>
            <a onClick={() => onNavigate('how-to-apply')}>How to apply</a>
            <a onClick={() => onNavigate('documents')}>Documents needed</a>
            <a onClick={() => onNavigate('nsp')}>NSP portal</a>
            <a onClick={() => onNavigate('pfms')}>PFMS portal</a>
          </div>
          <div className="footer-col">
            <h4>About</h4>
            <a onClick={() => onNavigate('about')}>About Scholly India</a>
            <a onClick={() => onNavigate('contact')}>Contact</a>
            <a onClick={() => onNavigate('privacy')}>Privacy policy</a>
            <a onClick={() => onNavigate('disclaimer')}>Disclaimer</a>
          </div>
        </div>
        <div className="footer-bottom">
          <span>&copy; 2026 Scholly India. For students, by students.</span>
          <a onClick={() => onNavigate('landing')} className="jobs-footer-home">
            <i className="fas fa-arrow-up"></i> Back to home
          </a>
        </div>
      </footer>
    </div>
  );
}
