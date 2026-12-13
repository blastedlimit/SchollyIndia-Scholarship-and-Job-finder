import React, { useMemo } from 'react';
import StatusBadge from '../components/StatusBadge';
import { CompactFooter } from '../components/Footer';
import {
  formatLiveDate,
  getTypeBadge,
  profileHasSignals,
  TFIDF_SYNONYMS,
  tokenizeText,
  computeTfIdfCosineSimilarity,
  isDedicatedCategoryMatch,
  categoryMatches,
  courseMatches,
  computeSmartMatches
} from '../utils/scholarshipEngine';

export default function ScholarshipsPage({
  scholarships,
  totalCount,
  isPreview,
  loading,
  error,
  filters,
  setFilters,
  sort,
  setSort,
  showingSaved,
  setShowingSaved,
  showingTracked,
  setShowingTracked,
  savedList,
  trackerMap,
  tfidfIndex,
  onClearFilters,
  onToggleSaved,
  onSetTracker,
  onSelectScholarship,
  onOpenAuth,
  onRequireAccount,
  onNavigate
}) {
  const statusCounts = useMemo(() => {
    let open = 0;
    let closing = 0;
    let upcoming = 0;
    let closed = 0;
    for (const s of scholarships) {
      const st = String(s.listing_status || '').toUpperCase();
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
    return { all: scholarships.length, open, closing, upcoming, closed };
  }, [scholarships]);

  const matchResults = useMemo(
    () => computeSmartMatches(scholarships, filters, tfidfIndex),
    [scholarships, filters, tfidfIndex]
  );

  const filteredData = useMemo(() => {
    const q = filters.q.trim().toLowerCase();
    const cat = filters.category.trim().toLowerCase();
    const course = filters.course;
    const deadline = filters.deadline.trim().toLowerCase();
    const statusFilter = filters.status.toUpperCase();
    const income = filters.income === '' ? null : Number(filters.income);
    const myPct = filters.percent === '' ? null : Number(filters.percent);
    const state = filters.state.trim().toLowerCase();

    const data = scholarships.filter(s => {
      if (showingSaved && !savedList.includes(s.scholarship_name)) return false;
      if (showingTracked && !trackerMap[s.scholarship_name]) return false;

      if (statusFilter) {
        const sStatus = String(s.listing_status || '').toUpperCase();
        if (statusFilter === 'OPEN' && sStatus !== 'OPEN' && sStatus !== 'CLOSING_SOON') return false;
        if (statusFilter === 'CLOSING_SOON' && sStatus !== 'CLOSING_SOON') return false;
        if (statusFilter === 'UPCOMING' && sStatus !== 'UPCOMING') return false;
        if (statusFilter === 'CLOSED' && sStatus !== 'CLOSED') return false;
      }

      if (q) {
        const haystack = [
          s.scholarship_name,
          s.provider_name,
          s.eligible_categories,
          s.eligible_courses,
          s.reward_amount_text,
          s.scholarship_type,
          s.target_state,
          s.target_gender,
          s.deadline_month
        ]
          .map(v => (v || '').toLowerCase())
          .join(' ');
        const words = tokenizeText(q, false);
        const exactMatch =
          !words.length ||
          words.every(word => {
            const syns = TFIDF_SYNONYMS[word] || [word];
            return syns.some(syn => haystack.includes(syn));
          });
        const cosineMatch = computeTfIdfCosineSimilarity(q, s, tfidfIndex) > 0.05;
        if (!exactMatch && !cosineMatch) return false;
      }

      if (cat && !categoryMatches(s, cat, filters.dedicatedOnly)) return false;
      const eligibleCourses = (s.eligible_courses || '')
        .split(/[;,]/)
        .map(v => v.trim().toLowerCase());
      if (course && !eligibleCourses.includes('all') && !courseMatches(s, course)) return false;

      const targetState = (s.target_state || '').trim().toLowerCase();
      if (state && targetState !== 'all' && targetState && !targetState.includes(state)) return false;

      if (
        deadline &&
        (s.deadline_month || '').toLowerCase() !== 'varies' &&
        !(s.deadline_month || '').toLowerCase().includes(deadline)
      ) {
        return false;
      }

      const incomeLimit = Number(s.max_family_income_inr);
      const hasIncomeLimit =
        s.max_family_income_inr !== null &&
        s.max_family_income_inr !== '' &&
        Number.isFinite(incomeLimit) &&
        incomeLimit > 0 &&
        incomeLimit < 9999999;
      if (income !== null && Number.isFinite(income) && hasIncomeLimit && income > incomeLimit) return false;

      const minimumPercentage = Number(s.min_academic_percentage);
      const hasMinimumPercentage =
        s.min_academic_percentage !== null &&
        s.min_academic_percentage !== '' &&
        Number.isFinite(minimumPercentage) &&
        minimumPercentage > 0;
      if (myPct !== null && Number.isFinite(myPct) && hasMinimumPercentage && minimumPercentage > myPct) return false;

      return true;
    });

    if (sort === 'match' || (sort === 'deadline_asc' && q)) {
      data.sort((a, b) => (matchResults.get(b)?.score || 0) - (matchResults.get(a)?.score || 0));
    } else if (sort === 'deadline_asc') {
      data.sort((a, b) => {
        if (cat) {
          const aDed = isDedicatedCategoryMatch(a, cat) ? 1 : 0;
          const bDed = isDedicatedCategoryMatch(b, cat) ? 1 : 0;
          if (bDed !== aDed) return bDed - aDed;
        }
        const aDate = a.close_date || '9999-99-99';
        const bDate = b.close_date || '9999-99-99';
        return aDate.localeCompare(bDate);
      });
    } else if (sort === 'name') {
      data.sort((a, b) => (a.scholarship_name || '').localeCompare(b.scholarship_name || ''));
    } else if (sort === 'amount') {
      const amount = value => parseFloat((value || '').replace(/[^0-9.]/g, '')) || 0;
      data.sort((a, b) => amount(b.reward_amount_text) - amount(a.reward_amount_text));
    }

    return data;
  }, [scholarships, filters, sort, showingSaved, showingTracked, savedList, trackerMap, tfidfIndex, matchResults]);

  const hasSignals = profileHasSignals(filters);

  return (
    <div className="page active" id="page-search">
      <div className="search-hero">
        <div className="live-tag-pill">
          <i className="fas fa-circle-dot live-pulse-dot"></i> 2026–2027 LIVE SCHOLARSHIP PORTAL
        </div>
        <h1>Find Live Scholarships For You</h1>
        <p>Real-time opening dates, countdown timers, and verified official application portals across India.</p>
        <div className="main-search-bar">
          <input
            type="text"
            id="search-input"
            placeholder="Search by scholarship name, provider, course, or state…"
            value={filters.q}
            onChange={e => setFilters(prev => ({ ...prev, q: e.target.value }))}
          />
          <button type="button">
            <i className="fas fa-search"></i> Search
          </button>
        </div>
      </div>

      <div className="search-content">
        <aside className="filters-panel">
          <div className="filters-header">
            <h3>
              <i className="fas fa-sliders-h" style={{ color: 'var(--orange)', marginRight: '8px' }}></i>Filters
            </h3>
            <button className="clear-btn" type="button" onClick={onClearFilters}>
              Clear All
            </button>
          </div>

          <div className="saved-shortcut-row">
            <button
              type="button"
              id="saved-toggle"
              onClick={() => {
                if (!onRequireAccount()) return;
                setShowingSaved(prev => !prev);
                setShowingTracked(false);
              }}
            >
              {showingSaved ? '★ Showing saved' : '★ View saved'} (<span id="saved-count">{savedList.length}</span>)
            </button>
            <button
              type="button"
              onClick={() => {
                onToggleSaved(null, true);
                setShowingSaved(false);
                setShowingTracked(false);
              }}
            >
              Clear saved
            </button>
          </div>

          <div className="filter-group">
            <label>Live Application Status</label>
            <div className="filter-select-wrap">
              <select
                id="f-status"
                value={filters.status}
                onChange={e => setFilters(prev => ({ ...prev, status: e.target.value }))}
              >
                <option value="">All Statuses</option>
                <option value="OPEN">🟢 Open Now</option>
                <option value="CLOSING_SOON">⚡ Closing Soon (&le; 15 Days)</option>
                <option value="UPCOMING">🟡 Upcoming Cycle</option>
                <option value="CLOSED">🔴 Closed / Past Cycle</option>
              </select>
            </div>
          </div>

          <div className="filter-group">
            <label>Category</label>
            <div className="filter-select-wrap">
              <select
                id="f-category"
                value={filters.category}
                onChange={e => setFilters(prev => ({ ...prev, category: e.target.value }))}
              >
                <option value="">All Categories</option>
                <option value="SC/ST">SC / ST / OBC</option>
                <option value="Minority">Minority</option>
                <option value="General">General / EWS</option>
                <option value="Girls">Girls / Women</option>
                <option value="Merit">Merit Based</option>
              </select>
            </div>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '8px', fontWeight: 500, fontSize: '12px', textTransform: 'none', letterSpacing: 0, color: 'var(--slate)', cursor: 'pointer' }}>
              <input
                type="checkbox"
                id="f-dedicated-only"
                checked={filters.dedicatedOnly}
                onChange={e => setFilters(prev => ({ ...prev, dedicatedOnly: e.target.checked }))}
                style={{ width: 'auto', margin: 0 }}
              />
              Only category-specific schemes
            </label>
          </div>

          <div className="filter-group">
            <label>Course / Stream</label>
            <div className="filter-select-wrap">
              <select
                id="f-course"
                value={filters.course}
                onChange={e => setFilters(prev => ({ ...prev, course: e.target.value }))}
              >
                <option value="">All Courses</option>
                <option value="engineering">Engineering / B.Tech</option>
                <option value="medical">Medical / MBBS</option>
                <option value="science">Science / B.Sc</option>
                <option value="arts">Arts / Commerce</option>
                <option value="pg">Post Graduate / PhD</option>
                <option value="iti">ITI / Diploma</option>
              </select>
            </div>
          </div>

          <div className="filter-group">
            <label>Deadline Month</label>
            <div className="filter-select-wrap">
              <select
                id="f-deadline"
                value={filters.deadline}
                onChange={e => setFilters(prev => ({ ...prev, deadline: e.target.value }))}
              >
                <option value="">Any Month</option>
                {['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'].map(m => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="filter-group">
            <label>State / Region</label>
            <input
              type="text"
              id="f-state"
              placeholder="e.g. Maharashtra"
              value={filters.state}
              onChange={e => setFilters(prev => ({ ...prev, state: e.target.value }))}
            />
          </div>

          <div className="filter-group">
            <label>Max Family Income (₹/yr)</label>
            <input
              type="number"
              id="f-income"
              placeholder="e.g. 250000"
              value={filters.income}
              onChange={e => setFilters(prev => ({ ...prev, income: e.target.value }))}
            />
          </div>

          <div className="filter-group">
            <label>Min Academic %</label>
            <input
              type="number"
              id="f-percent"
              placeholder="e.g. 75"
              min="0"
              max="100"
              value={filters.percent}
              onChange={e => setFilters(prev => ({ ...prev, percent: e.target.value }))}
            />
          </div>
        </aside>

        <div className="results-area">
          <div className="live-status-tabs" id="schol-status-tabs">
            {[
              ['', `All Opportunities (${statusCounts.all})`, ''],
              ['OPEN', `Open Now (${statusCounts.open})`, 'tab-open'],
              ['CLOSING_SOON', `⚡ Closing Soon (${statusCounts.closing})`, 'tab-closing'],
              ['UPCOMING', `Upcoming (${statusCounts.upcoming})`, 'tab-upcoming'],
              ['CLOSED', `Past Cycles (${statusCounts.closed})`, 'tab-closed']
            ].map(([val, label, cls]) => (
              <button
                key={val || 'all'}
                className={`status-tab ${cls} ${filters.status === val ? 'active' : ''}`}
                data-status={val}
                onClick={() => setFilters(prev => ({ ...prev, status: val }))}
              >
                {val === 'OPEN' && <span className="live-dot-inline"></span>}
                {label}
              </button>
            ))}
          </div>

          <div className="results-top">
            <div className="results-count">
              Showing <strong id="result-count">{filteredData.length}</strong> active scholarships
            </div>
            <select
              className="sort-select"
              id="sort-select"
              value={sort}
              onChange={e => setSort(e.target.value)}
            >
              <option value="deadline_asc">Sort: Closing Soonest</option>
              <option value="amount">Sort: Highest Reward</option>
              <option value="name">Sort: A-Z</option>
              <option value="match">Sort: Best TF-IDF Match</option>
            </select>
          </div>

          {hasSignals && (
            <div className="match-explainer" id="match-explainer">
              <i className="fas fa-wand-magic-sparkles"></i>
              <span>Smart matches rank scholarships using TF-IDF & Cosine Similarity combined with your active filter criteria.</span>
            </div>
          )}

          {isPreview && (
            <div className="preview-notice" id="preview-notice">
              <div>
                <strong>You&apos;re viewing a preview</strong>
                <span>
                  {scholarships.length} of {totalCount} live scholarships shown. Create a free account to unlock the full live
                  catalogue, save scholarships, and track application deadlines.
                </span>
              </div>
              <button type="button" onClick={() => onOpenAuth('signup')}>
                Unlock all scholarships
              </button>
            </div>
          )}

          <div className="cards-grid" id="cards-container">
            {loading ? (
              <div className="loader">
                <div className="spinner"></div>
                <p>Fetching live scholarships from database…</p>
              </div>
            ) : error ? (
              <div className="empty-state">
                <div className="empty-icon">❌</div>
                <h3>Could not load data</h3>
                <p>{error}</p>
              </div>
            ) : filteredData.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">🔍</div>
                <h3>No Scholarships Found</h3>
                <p>Try adjusting your filters or status tabs to view more opportunities.</p>
              </div>
            ) : (
              filteredData.map((s, i) => {
                const badge = getTypeBadge(s);
                const cats = s.eligible_categories
                  ? s.eligible_categories.split(/[,;]/).slice(0, 2).map(c => c.trim()).join(', ')
                  : '—';
                const crs = s.eligible_courses
                  ? s.eligible_courses.split(/[,;]/).slice(0, 2).map(c => c.trim()).join(', ')
                  : '—';
                const saved = savedList.includes(s.scholarship_name);
                const tracked = trackerMap[s.scholarship_name] || '';
                const match = hasSignals ? matchResults.get(s) : null;
                const applyWindow = s.close_date
                  ? `${formatLiveDate(s.open_date)} – ${formatLiveDate(s.close_date)}`
                  : 'Annual cycle active';
                const quotaText = s.seats_quota || 'All Eligible Students';

                return (
                  <div
                    key={s.id || s.scholarship_name + i}
                    className="schol-card"
                    onClick={() => onSelectScholarship(s)}
                    style={{ animationDelay: `${Math.min(i * 0.04, 0.5)}s` }}
                  >
                    <div className="card-top-row">
                      <span className={`card-type-badge ${badge.cls}`}>{badge.label}</span>
                      <StatusBadge status={s.listing_status} daysLeft={s.days_left} />
                    </div>
                    <div className="card-name">{s.scholarship_name || 'Scholarship Scheme'}</div>
                    <div className="card-amount">
                      <div className="amount-pill">{s.reward_amount_text || 'Scholarship grant'}</div>
                    </div>

                    {match && (
                      <div className="ai-match-card">
                        <strong>
                          <i className="fas fa-wand-magic-sparkles"></i> {match.score}% TF-IDF match
                        </strong>
                        <span>{match.reasons.join(' · ')}.</span>
                      </div>
                    )}

                    <div className="card-dates-box">
                      <div className="card-dates-row">
                        <span className="card-dates-label">
                          <i className="fas fa-calendar-check" style={{ color: '#059669' }}></i> Application Window:
                        </span>
                        <span className="card-dates-value">{applyWindow}</span>
                      </div>
                      <div className="card-dates-row" style={{ marginTop: '4px' }}>
                        <span className="card-dates-label">
                          <i className="fas fa-users-viewfinder" style={{ color: '#2563eb' }}></i> Beneficiaries:
                        </span>
                        <span className="card-dates-value" style={{ fontSize: '11px' }}>
                          {quotaText}
                        </span>
                      </div>
                    </div>

                    <div className="card-meta">
                      <div className="meta-chip">
                        <i className="fas fa-users"></i> {cats}
                      </div>
                      <div className="meta-chip">
                        <i className="fas fa-book"></i> {crs}
                      </div>
                      {s.min_academic_percentage ? (
                        <div className="meta-chip">
                          <i className="fas fa-percent"></i> {s.min_academic_percentage}%+
                        </div>
                      ) : null}
                    </div>

                    <div className="card-footer">
                      <div className="card-deadline">
                        <i className="fas fa-hourglass-half"></i>
                        {s.days_left >= 0 ? `${s.days_left} days left` : 'Cycle ended'}
                      </div>
                      <button className="view-btn" type="button">
                        View Live Details <i className="fas fa-arrow-right"></i>
                      </button>
                    </div>

                    <div className="student-actions" onClick={e => e.stopPropagation()}>
                      <button type="button" onClick={() => onToggleSaved(s.scholarship_name)}>
                        {saved ? '★ Saved' : '☆ Save'}
                      </button>
                      <label>
                        Status{' '}
                        <select
                          aria-label="Application status"
                          value={tracked}
                          onChange={e => onSetTracker(s.scholarship_name, e.target.value)}
                        >
                          <option value="">Not tracking</option>
                          <option>Interested</option>
                          <option>Preparing documents</option>
                          <option>Applied</option>
                        </select>
                      </label>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      <CompactFooter backLabel="← Back to Home" onBack={() => onNavigate('landing')} />
    </div>
  );
}
