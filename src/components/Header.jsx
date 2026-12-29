import React, { useEffect, useRef, useState } from 'react';

export default function Header({
  currentPage,
  currentUser,
  menuOpen,
  setMenuOpen,
  savedCount,
  trackedCount,
  onNavigate,
  onGoToSearch,
  onGoToJobs,
  onOpenAuth,
  onViewSaved,
  onViewTracked,
  onLogout
}) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const menuRef = useRef(null);
  const actionRef = useRef(null);

  useEffect(() => {
    const handleClick = event => {
      if (
        menuOpen &&
        menuRef.current &&
        !menuRef.current.contains(event.target) &&
        actionRef.current &&
        !actionRef.current.contains(event.target)
      ) {
        setMenuOpen(false);
      }
    };
    const handleKey = event => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        setMobileNavOpen(false);
      }
    };
    document.addEventListener('click', handleClick);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('click', handleClick);
      document.removeEventListener('keydown', handleKey);
    };
  }, [menuOpen, setMenuOpen]);

  const goMobile = fn => {
    setMobileNavOpen(false);
    fn();
  };

  return (
    <header>
      <div className="logo" onClick={() => goMobile(() => onNavigate('landing'))}>
        <div className="logo-icon">
          <img src="/images/open-book-education-logo.png" alt="Open Book Education logo" />
        </div>
        <div className="logo-text">
          <span className="logo-main">Scholly India</span>
          <span className="logo-sub">Build Your Future</span>
        </div>
      </div>

      <nav>
        <a
          className={currentPage === 'landing' ? 'active' : ''}
          id="nav-home"
          onClick={() => onNavigate('landing')}
        >
          Home
        </a>
        <a
          className={currentPage === 'search' || currentPage === 'detail' ? 'active' : ''}
          id="nav-search"
          onClick={onGoToSearch}
        >
          Browse Scholarships
        </a>
        <a
          className={currentPage === 'jobs' || currentPage === 'job-detail' ? 'active' : ''}
          id="nav-jobs"
          onClick={onGoToJobs}
        >
          Government Jobs
        </a>
        <a
          href="#page-contact"
          className={currentPage === 'contact' ? 'active' : ''}
          onClick={e => {
            e.preventDefault();
            onNavigate('contact');
          }}
        >
          Contact
        </a>
        <a
          ref={actionRef}
          className="account-cta"
          id="account-action"
          onClick={() => (currentUser ? setMenuOpen(prev => !prev) : onOpenAuth('signup'))}
        >
          {currentUser ? (
            <>
              <i className="fas fa-user-circle"></i>{' '}
              <span className="account-name-text">Hi, {currentUser.displayName}</span>{' '}
              <i className="fas fa-chevron-down account-chevron"></i>
            </>
          ) : (
            <>
              <i className="fas fa-user-plus"></i> Sign up
            </>
          )}
        </a>
        <button
          type="button"
          className="mobile-nav-toggle"
          aria-label="Toggle navigation menu"
          aria-expanded={mobileNavOpen}
          onClick={() => {
            setMenuOpen(false);
            setMobileNavOpen(prev => !prev);
          }}
        >
          <i className={`fas ${mobileNavOpen ? 'fa-times' : 'fa-bars'}`}></i>
        </button>
      </nav>

      {mobileNavOpen && (
        <div className="mobile-nav-drawer" role="menu">
          <button
            type="button"
            className={currentPage === 'landing' ? 'active' : ''}
            onClick={() => goMobile(() => onNavigate('landing'))}
          >
            <i className="fas fa-home"></i> Home
          </button>
          <button
            type="button"
            className={currentPage === 'search' || currentPage === 'detail' ? 'active' : ''}
            onClick={() => goMobile(onGoToSearch)}
          >
            <i className="fas fa-graduation-cap"></i> Browse Scholarships
          </button>
          <button
            type="button"
            className={currentPage === 'jobs' || currentPage === 'job-detail' ? 'active' : ''}
            onClick={() => goMobile(onGoToJobs)}
          >
            <i className="fas fa-landmark"></i> Government Jobs
          </button>
          <button
            type="button"
            className={currentPage === 'contact' ? 'active' : ''}
            onClick={() => goMobile(() => onNavigate('contact'))}
          >
            <i className="fas fa-envelope"></i> Contact
          </button>
        </div>
      )}

      <div className="account-menu" id="account-menu" ref={menuRef} hidden={!menuOpen}>
        <div className="account-menu-heading">
          <strong id="account-menu-name">{currentUser?.displayName || 'Student account'}</strong>
          <span id="account-menu-email">{currentUser?.email || ''}</span>
        </div>
        <button type="button" onClick={() => { onGoToSearch(); setMenuOpen(false); }}>
          <i className="fas fa-search"></i> Browse scholarships
        </button>
        <button type="button" onClick={() => { onGoToJobs(); setMenuOpen(false); }}>
          <i className="fas fa-landmark"></i> Government jobs guide
        </button>
        <button type="button" onClick={() => { setMenuOpen(false); onViewSaved(); }}>
          <i className="fas fa-bookmark"></i> Saved scholarships <span id="account-saved-count">{savedCount}</span>
        </button>
        <button type="button" onClick={() => { setMenuOpen(false); onViewTracked(); }}>
          <i className="fas fa-clipboard-check"></i> Application tracker <span id="account-tracked-count">{trackedCount}</span>
        </button>
        <div className="account-menu-divider"></div>
        <button type="button" className="account-signout" onClick={onLogout}>
          <i className="fas fa-sign-out-alt"></i> Sign out
        </button>
      </div>
    </header>
  );
}
