import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Header from './components/Header';
import AuthModal from './components/AuthModal';
import LandingPage from './pages/LandingPage';
import ScholarshipsPage from './pages/ScholarshipsPage';
import ScholarshipDetailPage from './pages/ScholarshipDetailPage';
import JobsPage from './pages/JobsPage';
import JobDetailPage from './pages/JobDetailPage';
import {
  HowToApplyPage,
  DocumentsPage,
  NspPage,
  PfmsPage,
  AboutPage,
  ContactPage,
  PrivacyPage,
  DisclaimerPage
} from './pages/InfoPages';
import {
  buildScholarshipTfIdfIndex,
  localKeys,
  localRead,
  localWrite
} from './utils/scholarshipEngine';

const DEFAULT_SCHOLARSHIP_FILTERS = {
  q: '',
  status: '',
  category: '',
  dedicatedOnly: false,
  course: '',
  deadline: '',
  state: '',
  income: '',
  percent: ''
};

const DEFAULT_JOB_FILTERS = {
  query: '',
  status: '',
  sheet: '',
  region: '',
  qualification: ''
};

export default function App() {
  const [currentPage, setCurrentPage] = useState('landing');
  const [currentUser, setCurrentUser] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);

  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState('signup');
  const [resetToken, setResetToken] = useState(() => new URLSearchParams(window.location.search).get('reset') || '');

  const [scholarships, setScholarships] = useState([]);
  const [scholarshipTotal, setScholarshipTotal] = useState(0);
  const [isPreview, setIsPreview] = useState(false);
  const [scholLoading, setScholLoading] = useState(false);
  const [scholError, setScholError] = useState('');
  const [selectedScholarship, setSelectedScholarship] = useState(null);

  const [filters, setFilters] = useState(DEFAULT_SCHOLARSHIP_FILTERS);
  const [sort, setSort] = useState('deadline_asc');
  const [showingSaved, setShowingSaved] = useState(false);
  const [showingTracked, setShowingTracked] = useState(false);
  const [savedList, setSavedList] = useState(() => localRead(localKeys.saved, []));
  const [trackerMap, setTrackerMap] = useState(() => localRead(localKeys.tracker, {}));

  const [jobs, setJobs] = useState([]);
  const [jobsTotal, setJobsTotal] = useState(0);
  const [jobsPreview, setJobsPreview] = useState(false);
  const [jobResources, setJobResources] = useState({});
  const [jobsLoading, setJobsLoading] = useState(false);
  const [jobsError, setJobsError] = useState('');
  const [selectedJob, setSelectedJob] = useState(null);

  const [jobFilters, setJobFilters] = useState(DEFAULT_JOB_FILTERS);
  const [jobSort, setJobSort] = useState('closing_asc');
  const [showSavedJobsOnly, setShowSavedJobsOnly] = useState(false);
  const [savedJobs, setSavedJobs] = useState(() => localRead(localKeys.savedJobs, []));

  const pageScrollPositions = useRef({});
  const currentPageRef = useRef('landing');
  const scholarshipsRef = useRef([]);
  const jobsRef = useRef([]);

  useEffect(() => {
    currentPageRef.current = currentPage;
  }, [currentPage]);

  useEffect(() => {
    scholarshipsRef.current = scholarships;
  }, [scholarships]);

  useEffect(() => {
    jobsRef.current = jobs;
  }, [jobs]);

  useEffect(() => {
    document.body.classList.toggle('modal-open', authOpen);
    return () => document.body.classList.remove('modal-open');
  }, [authOpen]);

  const navigate = useCallback((pageId, options = {}) => {
    const prevPage = currentPageRef.current;
    const {
      pushHistory = true,
      restoreScroll = (prevPage === 'detail' && pageId === 'search') || (prevPage === 'job-detail' && pageId === 'jobs'),
      state = {}
    } = options;

    if (prevPage && prevPage !== pageId) {
      pageScrollPositions.current[prevPage] = window.scrollY;
    }

    setCurrentPage(pageId);
    currentPageRef.current = pageId;

    if (pushHistory && prevPage !== pageId && window.history.pushState) {
      window.history.pushState({ page: pageId, ...state }, '');
    }

    if (restoreScroll) {
      const savedY = pageScrollPositions.current[pageId] ?? 0;
      requestAnimationFrame(() => window.scrollTo(0, savedY));
    } else if (prevPage !== pageId) {
      window.scrollTo(0, 0);
    }
  }, []);

  const refreshScholarships = useCallback(async () => {
    setScholLoading(true);
    setScholError('');
    try {
      const res = await fetch('/api/scholarships', { cache: 'no-store', credentials: 'same-origin' });
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        throw new Error(`Scholarship API returned a non-JSON response (${res.status}).`);
      }
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || `Request failed (${res.status})`);
      setScholarships(result.data || []);
      setScholarshipTotal(result.totalCount ?? result.count ?? (result.data || []).length);
      setIsPreview(Boolean(result.preview));
      return result;
    } catch (err) {
      setScholError(err.message);
      return null;
    } finally {
      setScholLoading(false);
    }
  }, []);

  const refreshJobs = useCallback(async () => {
    setJobsLoading(true);
    setJobsError('');
    try {
      const res = await fetch('/api/jobs', { cache: 'no-store', credentials: 'same-origin' });
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        throw new Error(`The jobs API returned a non-JSON response (${res.status}).`);
      }
      const body = await res.json();
      if (!res.ok) throw new Error(body.error || `Could not load jobs (${res.status}).`);
      setJobs(body.data || []);
      setJobsTotal(body.totalCount ?? (body.data || []).length);
      setJobsPreview(Boolean(body.preview));
      setJobResources(body.metadata?.resources || {});
      return body;
    } catch (err) {
      setJobsError(err.message);
      return null;
    } finally {
      setJobsLoading(false);
    }
  }, []);

  useEffect(() => {
    async function init() {
      try {
        const authRes = await fetch('/api/auth/me', { credentials: 'same-origin' });
        const authBody = await authRes.json();
        setCurrentUser(authBody.user || null);
      } catch {
        // silent
      }
      await Promise.all([refreshScholarships(), refreshJobs()]);
    }
    init();

    if (resetToken) {
      setAuthMode('reset');
      setAuthOpen(true);
    }

    if (window.history.replaceState) {
      window.history.replaceState({ page: 'landing' }, '');
    }

    const handlePopState = event => {
      const targetPage = event.state?.page || 'landing';
      if (targetPage === 'detail' && event.state?.scholName) {
        const found = scholarshipsRef.current.find(item => item.scholarship_name === event.state.scholName);
        if (found) {
          setSelectedScholarship(found);
          navigate('detail', { pushHistory: false });
          return;
        }
      }
      if (targetPage === 'job-detail' && event.state?.jobId) {
        const found = jobsRef.current.find(item => item.jobId === event.state.jobId);
        if (found) {
          setSelectedJob(found);
          navigate('job-detail', { pushHistory: false });
          return;
        }
      }
      navigate(targetPage, { pushHistory: false, restoreScroll: true });
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [navigate, refreshJobs, refreshScholarships, resetToken]);

  const tfidfIndex = useMemo(() => buildScholarshipTfIdfIndex(scholarships), [scholarships]);

  const topReward = useMemo(() => {
    const withAmount = scholarships.filter(s => s.reward_amount_text);
    if (!withAmount.length) return '₹ Lakhs';
    const sorted = [...withAmount].sort((a, b) => {
      const aNum = parseFloat((a.reward_amount_text || '').replace(/[^0-9.]/g, '')) || 0;
      const bNum = parseFloat((b.reward_amount_text || '').replace(/[^0-9.]/g, '')) || 0;
      return bNum - aNum;
    });
    return sorted[0].reward_amount_text || '—';
  }, [scholarships]);

  const openAuth = (mode = 'signup') => {
    setAuthMode(mode);
    setAuthOpen(true);
  };

  const requireAccount = () => {
    if (currentUser) return true;
    openAuth('signup');
    return false;
  };

  const handleAuthSuccess = async user => {
    setCurrentUser(user);
    setAuthOpen(false);
    await Promise.all([refreshScholarships(), refreshJobs()]);
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST', cache: 'no-store', credentials: 'same-origin' });
    setCurrentUser(null);
    setShowingSaved(false);
    setShowingTracked(false);
    setMenuOpen(false);
    await Promise.all([refreshScholarships(), refreshJobs()]);
  };

  const handleGoToSearch = async () => {
    navigate('search');
    if (!scholarships.length) await refreshScholarships();
  };

  const handleGoToJobs = async () => {
    navigate('jobs', { restoreScroll: currentPageRef.current === 'job-detail' });
    if (!jobs.length) await refreshJobs();
  };

  const handleClearFilters = () => {
    setFilters(DEFAULT_SCHOLARSHIP_FILTERS);
    setSort('deadline_asc');
    setShowingSaved(false);
    setShowingTracked(false);
  };

  const handleClearJobFilters = () => {
    setJobFilters(DEFAULT_JOB_FILTERS);
    setJobSort('closing_asc');
    setShowSavedJobsOnly(false);
  };

  const handleFilterByCategory = async cat => {
    const normalized = cat.trim().toLowerCase();
    setShowingSaved(false);
    setShowingTracked(false);
    setSort('deadline_asc');
    if (normalized === 'engineering' || normalized === 'medical') {
      setFilters({ ...DEFAULT_SCHOLARSHIP_FILTERS, course: normalized });
    } else {
      setFilters({ ...DEFAULT_SCHOLARSHIP_FILTERS, category: normalized === 'sc/st' ? 'SC/ST' : cat });
    }
    await handleGoToSearch();
  };

  const handleToggleSaved = (name, clearAll = false) => {
    if (clearAll) {
      localWrite(localKeys.saved, []);
      setSavedList([]);
      return;
    }
    if (!requireAccount()) return;
    setSavedList(prev => {
      const next = prev.includes(name) ? prev.filter(item => item !== name) : [...prev, name];
      localWrite(localKeys.saved, next);
      return next;
    });
  };

  const handleSetTracker = (name, status) => {
    if (!requireAccount()) return;
    setTrackerMap(prev => {
      const next = { ...prev };
      if (status) next[name] = status;
      else delete next[name];
      localWrite(localKeys.tracker, next);
      return next;
    });
  };

  const handleToggleSavedJob = jobId => {
    setSavedJobs(prev => {
      const next = prev.includes(jobId) ? prev.filter(id => id !== jobId) : [...prev, jobId];
      localWrite(localKeys.savedJobs, next);
      return next;
    });
  };

  const handleSelectScholarship = s => {
    setSelectedScholarship(s);
    navigate('detail', { state: { scholName: s.scholarship_name } });
  };

  const handleSelectJob = job => {
    setSelectedJob(job);
    navigate('job-detail', { state: { jobId: job.jobId } });
  };

  const trackedCount = useMemo(() => Object.values(trackerMap).filter(Boolean).length, [trackerMap]);

  return (
    <>
      <Header
        currentPage={currentPage}
        currentUser={currentUser}
        menuOpen={menuOpen}
        setMenuOpen={setMenuOpen}
        savedCount={savedList.length}
        trackedCount={trackedCount}
        onNavigate={navigate}
        onGoToSearch={handleGoToSearch}
        onGoToJobs={handleGoToJobs}
        onOpenAuth={openAuth}
        onViewSaved={async () => {
          if (!requireAccount()) return;
          await handleGoToSearch();
          setShowingSaved(true);
          setShowingTracked(false);
        }}
        onViewTracked={async () => {
          if (!requireAccount()) return;
          await handleGoToSearch();
          setShowingSaved(false);
          setShowingTracked(true);
        }}
        onLogout={handleLogout}
      />

      {currentPage === 'landing' && (
        <LandingPage
          scholarshipCountLabel={scholarshipTotal || scholarships.length || '200+'}
          jobCountLabel={`${jobsTotal || jobs.length || 230}+`}
          topReward={topReward}
          onNavigate={navigate}
          onGoToSearch={handleGoToSearch}
          onGoToJobs={handleGoToJobs}
          onFilterByCategory={handleFilterByCategory}
        />
      )}

      {currentPage === 'search' && (
        <ScholarshipsPage
          scholarships={scholarships}
          totalCount={scholarshipTotal}
          isPreview={isPreview}
          loading={scholLoading}
          error={scholError}
          filters={filters}
          setFilters={setFilters}
          sort={sort}
          setSort={setSort}
          showingSaved={showingSaved}
          setShowingSaved={setShowingSaved}
          showingTracked={showingTracked}
          setShowingTracked={setShowingTracked}
          savedList={savedList}
          trackerMap={trackerMap}
          tfidfIndex={tfidfIndex}
          onClearFilters={handleClearFilters}
          onToggleSaved={handleToggleSaved}
          onSetTracker={handleSetTracker}
          onSelectScholarship={handleSelectScholarship}
          onOpenAuth={openAuth}
          onRequireAccount={requireAccount}
          onNavigate={navigate}
        />
      )}

      {currentPage === 'detail' && (
        <ScholarshipDetailPage scholarship={selectedScholarship} onNavigate={navigate} />
      )}

      {currentPage === 'jobs' && (
        <JobsPage
          jobs={jobs}
          jobsTotal={jobsTotal}
          jobsPreview={jobsPreview}
          resources={jobResources}
          loading={jobsLoading}
          error={jobsError}
          jobFilters={jobFilters}
          setJobFilters={setJobFilters}
          jobSort={jobSort}
          setJobSort={setJobSort}
          showSavedJobsOnly={showSavedJobsOnly}
          setShowSavedJobsOnly={setShowSavedJobsOnly}
          savedJobs={savedJobs}
          onToggleSavedJob={handleToggleSavedJob}
          onClearJobFilters={handleClearJobFilters}
          onSelectJob={handleSelectJob}
          onRetry={refreshJobs}
          onOpenAuth={openAuth}
          onNavigate={navigate}
          onGoToSearch={handleGoToSearch}
        />
      )}

      {currentPage === 'job-detail' && (
        <JobDetailPage
          job={selectedJob}
          savedJobs={savedJobs}
          onToggleSavedJob={handleToggleSavedJob}
          onNavigate={navigate}
        />
      )}

      {currentPage === 'how-to-apply' && <HowToApplyPage onNavigate={navigate} />}
      {currentPage === 'documents' && <DocumentsPage onNavigate={navigate} />}
      {currentPage === 'nsp' && <NspPage onNavigate={navigate} />}
      {currentPage === 'pfms' && <PfmsPage onNavigate={navigate} />}
      {currentPage === 'about' && <AboutPage onNavigate={navigate} />}
      {currentPage === 'contact' && <ContactPage onNavigate={navigate} />}
      {currentPage === 'privacy' && <PrivacyPage onNavigate={navigate} />}
      {currentPage === 'disclaimer' && <DisclaimerPage onNavigate={navigate} />}

      <AuthModal
        open={authOpen}
        mode={authMode}
        setMode={setAuthMode}
        resetToken={resetToken}
        onClose={() => setAuthOpen(false)}
        onAuthSuccess={handleAuthSuccess}
        onClearResetToken={() => setResetToken('')}
      />
    </>
  );
}
