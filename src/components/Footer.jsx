import React from 'react';

export function FullFooter({ onNavigate, onGoToSearch, onGoToJobs, onFilterByCategory }) {
  return (
    <footer>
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
          <p>Helping students discover scholarship support and explore government career pathways across India.</p>
        </div>
        <div className="footer-col">
          <h4>Discover</h4>
          <a onClick={onGoToSearch}>All Scholarships</a>
          <a onClick={onGoToJobs}>Government Jobs Guide</a>
          <a onClick={() => onFilterByCategory('SC/ST')}>SC/ST Scholarships</a>
          <a onClick={() => onFilterByCategory('Merit')}>Merit Based</a>
          <a onClick={() => onFilterByCategory('Girls')}>Girls Scholarships</a>
        </div>
        <div className="footer-col">
          <h4>Resources</h4>
          <a onClick={() => onNavigate('how-to-apply')}>How to Apply</a>
          <a onClick={() => onNavigate('documents')}>Documents Needed</a>
          <a onClick={() => onNavigate('nsp')}>NSP Portal</a>
          <a onClick={() => onNavigate('pfms')}>PFMS Portal</a>
        </div>
        <div className="footer-col">
          <h4>About</h4>
          <a onClick={() => onNavigate('about')}>About Scholly</a>
          <a onClick={() => onNavigate('contact')}>Contact Us</a>
          <a onClick={() => onNavigate('privacy')}>Privacy Policy</a>
          <a onClick={() => onNavigate('disclaimer')}>Disclaimer</a>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© 2026 Scholly India. All rights reserved. | For students, by students.</span>
        <div className="footer-socials">
          <a href="https://www.instagram.com/blastedlimit?utm_source=ig_web_button_share_sheet&igsh=ZDNlZDc0MzIxNw==" target="_blank" rel="noopener noreferrer" aria-label="Instagram"><i className="fab fa-instagram"></i></a>
          <a href="https://www.linkedin.com/in/lakshya-mishra-03b103291?utm_source=share&utm_campaign=share_via&utm_content=profile&utm_medium=android_app" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"><i className="fab fa-linkedin-in"></i></a>
          <a href="https://www.youtube.com/@BlastedLimit" target="_blank" rel="noopener noreferrer" aria-label="YouTube"><i className="fab fa-youtube"></i></a>
        </div>
      </div>
    </footer>
  );
}

export function CompactFooter({ backLabel = '← Back to Home', onBack }) {
  return (
    <footer>
      <div className="footer-bottom" style={{ borderTop: 'none', paddingTop: 0 }}>
        <span>© 2026 Scholly India. All rights reserved.</span>
        <a onClick={onBack} style={{ color: 'var(--orange)', cursor: 'pointer', fontWeight: 600, fontSize: '13px' }}>
          {backLabel}
        </a>
      </div>
    </footer>
  );
}
