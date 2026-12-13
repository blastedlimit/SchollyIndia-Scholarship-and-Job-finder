import React, { useState } from 'react';
import { CompactFooter } from '../components/Footer';

function InfoPageLayout({ id, icon, title, subtitle, onBack, children }) {
  return (
    <div className="page active" id={id}>
      <div className="info-page-hero">
        <span className="page-icon">{icon}</span>
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
      <div className="info-page-body">
        <div className="container">
          <button className="back-btn" onClick={onBack}>
            <i className="fas fa-arrow-left"></i> Back to Home
          </button>
          {children}
        </div>
      </div>
      <CompactFooter backLabel="← Back to Home" onBack={onBack} />
    </div>
  );
}

export function HowToApplyPage({ onNavigate }) {
  return (
    <InfoPageLayout
      id="page-how-to-apply"
      icon="📝"
      title="How to Apply for a Scholarship"
      subtitle="A simple step-by-step guide to help you apply successfully."
      onBack={() => onNavigate('landing')}
    >
      <div className="info-card">
        <h2><span>📌</span> Before You Begin</h2>
        <p>Applying for a scholarship can feel overwhelming, but if you follow the right steps, it becomes easy. Most scholarships in India are applied through government portals like NSP or PFMS, or directly on private organisation websites.</p>
        <p>Always read the eligibility criteria carefully before applying. Make sure you qualify before spending time on the application.</p>
      </div>
      <div className="step-grid">
        {[
          ['1', 'Search Your Scholarship', "Use Scholly India's search and filter feature to find scholarships matching your category, course, income, and academics."],
          ['2', 'Check Eligibility', 'Read details carefully — eligible categories, minimum academic %, max family income, and eligible courses.'],
          ['3', 'Gather Documents', 'Collect all required documents in advance — income certificate, caste certificate, marksheets, Aadhaar, bank details etc.'],
          ['4', 'Register on Portal', 'Visit the official scholarship portal (NSP, PFMS, or organisation website). Create account using Aadhaar or mobile number.'],
          ['5', 'Fill Application Form', 'Fill all details carefully — personal info, academic records, bank account details. Double-check before submitting.'],
          ['6', 'Upload Documents', 'Upload scanned copies of all required documents. Files must be clear and within the allowed size (usually under 200KB).'],
          ['7', 'Submit & Take Printout', 'Submit the form and download the acknowledgement slip. Keep your application number safe for tracking.'],
          ['8', 'Track Application', 'Log in periodically to check your status. Respond promptly to any requests for additional documents.']
        ].map(([num, heading, text]) => (
          <div key={num} className="step-card">
            <div className="step-num">{num}</div>
            <h3>{heading}</h3>
            <p>{text}</p>
          </div>
        ))}
      </div>
      <div className="info-card" style={{ marginTop: '32px', borderLeftColor: '#f5c842' }}>
        <h2><span>💡</span> Pro Tips</h2>
        <ul>
          <li>Apply as early as possible — don&apos;t wait for the last day.</li>
          <li>Keep soft copies of all documents ready on your phone/email.</li>
          <li>Never pay any fee to apply for a government scholarship — it is always FREE.</li>
          <li>Make sure your bank account is linked with Aadhaar for Direct Benefit Transfer (DBT).</li>
          <li>If applying on NSP, get your application verified by your institute&apos;s nodal officer.</li>
        </ul>
      </div>
    </InfoPageLayout>
  );
}

export function DocumentsPage({ onNavigate }) {
  const docs = [
    ['🪪', 'Aadhaar Card', 'Mandatory identity proof for all government scholarships'],
    ['📸', 'Passport Size Photo', 'Recent photograph with white background (JPEG, <100KB)'],
    ['🏫', '10th Marksheet', 'Board marksheet as proof of secondary qualification'],
    ['🎓', '12th Marksheet', 'Required for undergraduate scholarships'],
    ['📜', 'Caste Certificate', 'For SC, ST, OBC, EWS category (issued by Tehsildar)'],
    ['💰', 'Income Certificate', 'Family income proof issued by Revenue Officer/Tehsildar'],
    ['🏦', 'Bank Passbook', "Account in student's name, linked with Aadhaar"],
    ['🏛️', 'Institute Bonafide', 'Certificate from college confirming enrollment'],
    ['📱', 'Mobile Number', 'Active mobile linked with Aadhaar for OTP'],
    ['📧', 'Email Address', 'Valid email for receiving updates'],
    ['🏠', 'Domicile Certificate', 'Proof of state residence — needed for state scholarships'],
    ['♿', 'Disability Certificate', 'If applying under PwD category (issued by CMO)']
  ];
  return (
    <InfoPageLayout
      id="page-documents"
      icon="📂"
      title="Documents Required"
      subtitle="Keep these documents ready before applying for any scholarship in India."
      onBack={() => onNavigate('landing')}
    >
      <div className="info-card">
        <h2><span>📋</span> Why Documents Matter</h2>
        <p>Scholarship applications require proof of identity, academic performance, income, and category. Preparing documents in advance will save time and prevent rejection. Keep both originals and scanned copies.</p>
      </div>
      <div className="doc-grid">
        {docs.map(([icon, name, desc]) => (
          <div key={name} className="doc-item">
            <div className="doc-icon">{icon}</div>
            <div>
              <h4>{name}</h4>
              <p>{desc}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="info-card" style={{ marginTop: '28px', borderLeftColor: '#2563eb' }}>
        <h2><span>⚙️</span> Document Scan Tips</h2>
        <ul>
          <li>Scan all documents at 200 DPI — good clarity, small file size.</li>
          <li>Most portals accept PDF or JPEG format only.</li>
          <li>Maximum file size is usually 200KB per document.</li>
          <li>Ensure text is fully visible — no shadows or cut-off corners.</li>
          <li>Keep a Google Drive folder with all documents for easy access.</li>
        </ul>
      </div>
    </InfoPageLayout>
  );
}

export function NspPage({ onNavigate }) {
  return (
    <InfoPageLayout
      id="page-nsp"
      icon="🏛️"
      title="National Scholarship Portal (NSP)"
      subtitle="India's largest scholarship platform — managed by the Government of India for students from pre-matric to PhD level."
      onBack={() => onNavigate('landing')}
    >
      <div className="portal-card">
        <div className="portal-logo">🏛️</div>
        <div className="portal-info">
          <h2>National Scholarship Portal (NSP)</h2>
          <p>NSP is the One-Stop solution for end-to-end scholarship process for students from pre-matric to PhD level. It covers scholarships from Central Ministries like Minority Affairs, Social Justice, Tribal Affairs, Labour, and more.</p>
          <p>NSP is the official Government of India portal under MeitY. It ensures timely disbursement directly to student bank accounts via DBT.</p>
          <a href="https://scholarships.gov.in" target="_blank" rel="noopener noreferrer" className="portal-link">
            <i className="fas fa-external-link-alt"></i> Visit NSP Portal
          </a>
        </div>
      </div>
      <div className="info-card">
        <h2><span>📋</span> Scholarships Available on NSP</h2>
        <ul>
          <li><strong>Pre-Matric Scholarship</strong> — For SC/ST/OBC/Minority students in Class 9-10</li>
          <li><strong>Post-Matric Scholarship</strong> — For SC/ST/OBC/Minority students in Class 11 and above</li>
          <li><strong>Merit-cum-Means Scholarship</strong> — For Minority students in professional & technical courses</li>
          <li><strong>Top Class Education Scholarship</strong> — For SC students in top-rated institutions</li>
          <li><strong>National Fellowship</strong> — For SC/ST PhD scholars</li>
          <li><strong>Pragati & Saksham</strong> — AICTE scholarships for girl students in technical education</li>
        </ul>
      </div>
      <div className="info-card" style={{ borderLeftColor: '#059669' }}>
        <h2><span>✅</span> How to Register on NSP</h2>
        <ul>
          <li>Visit <strong>scholarships.gov.in</strong> and click &quot;New Registration&quot;</li>
          <li>Select your state, scholarship type, and provide Aadhaar details</li>
          <li>Verify mobile OTP and create your login credentials</li>
          <li>Fill in the application form with your academic and personal details</li>
          <li>Upload required documents and submit</li>
          <li>Get the application verified by your institute&apos;s nodal officer</li>
        </ul>
      </div>
    </InfoPageLayout>
  );
}

export function PfmsPage({ onNavigate }) {
  return (
    <InfoPageLayout
      id="page-pfms"
      icon="💳"
      title="PFMS – Public Financial Management System"
      subtitle="The Government of India's unified payment platform for direct benefit transfers to students."
      onBack={() => onNavigate('landing')}
    >
      <div className="portal-card">
        <div className="portal-logo">💳</div>
        <div className="portal-info">
          <h2>PFMS Portal</h2>
          <p>PFMS (Public Financial Management System) is operated by the Controller General of Accounts, Ministry of Finance. It is used for payment of scholarships directly to students&apos; bank accounts through Direct Benefit Transfer (DBT).</p>
          <p>If your scholarship amount is being credited via PFMS, you can track your payment status using your bank account number or NSP application number.</p>
          <a href="https://pfms.nic.in" target="_blank" rel="noopener noreferrer" className="portal-link">
            <i className="fas fa-external-link-alt"></i> Visit PFMS Portal
          </a>
        </div>
      </div>
      <div className="info-card">
        <h2><span>🔍</span> How to Track Payment on PFMS</h2>
        <ul>
          <li>Visit <strong>pfms.nic.in</strong></li>
          <li>Click on <strong>&quot;Know Your Payment&quot;</strong></li>
          <li>Select your bank and enter your bank account number</li>
          <li>Enter the captcha and click &quot;Search&quot;</li>
          <li>You will see all DBT payments received in your account</li>
        </ul>
      </div>
      <div className="info-card" style={{ borderLeftColor: '#f5c842' }}>
        <h2><span>⚠️</span> Important Notes</h2>
        <ul>
          <li>Your bank account must be linked with Aadhaar for DBT to work.</li>
          <li>Only one bank account can be registered per Aadhaar — make sure it is active.</li>
          <li>If payment is pending, contact your district nodal officer or NIC helpdesk.</li>
          <li>PFMS helpline: <strong>1800-111-555</strong> (Toll Free)</li>
          <li>Contact: <strong><a href="#page-contact" onClick={e => { e.preventDefault(); onNavigate('contact'); }}>Contact form</a></strong></li>
        </ul>
      </div>
    </InfoPageLayout>
  );
}

export function AboutPage({ onNavigate }) {
  return (
    <InfoPageLayout
      id="page-about"
      icon="🎓"
      title="About Scholly India"
      subtitle="India's most comprehensive and student-friendly scholarship discovery platform."
      onBack={() => onNavigate('landing')}
    >
      <div className="info-card">
        <h2><span>🌟</span> Our Mission</h2>
        <p>Scholly India was built with one mission — <strong>no deserving student should miss a scholarship just because they didn&apos;t know it existed.</strong></p>
        <p>We aggregate hundreds of scholarships from Central Government, State Governments, and Private Organisations and present them in a searchable, filterable, student-friendly interface — completely free of cost.</p>
      </div>
      <div className="info-card" style={{ borderLeftColor: '#2563eb' }}>
        <h2><span>📖</span> Our Story</h2>
        <p>Scholly India started as a college project with a simple goal: make scholarship information accessible to every Indian student regardless of their background, state, or category.</p>
        <p>We believe financial constraints should never be a barrier to education. Every year, thousands of crores worth of scholarships go unclaimed in India simply because students are unaware. Scholly India bridges that gap.</p>
      </div>
      <div className="info-card" style={{ borderLeftColor: '#059669' }}>
        <h2><span>🏆</span> What We Offer</h2>
        <ul>
          <li>Curated database of scholarships — National, State-level and Private</li>
          <li>Smart search with TF-IDF semantic ranking &amp; filters — category, course, income, academic %</li>
          <li>Direct application links to official portals</li>
          <li>Guides on how to apply, documents needed, NSP and PFMS portals</li>
          <li>Mobile-friendly React SPA accessible on any device</li>
          <li>100% free — no ads, no hidden charges</li>
        </ul>
      </div>
    </InfoPageLayout>
  );
}

export function ContactPage({ onNavigate }) {
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState('');

  const handleSubmit = event => {
    event.preventDefault();
    if (!subject.trim() || !message.trim()) return;
    const mailto = `mailto:blastedlimit@gmail.com?subject=${encodeURIComponent(subject.trim())}&body=${encodeURIComponent(message.trim())}`;
    setStatus('Opening your email app to send this message to blastedlimit@gmail.com.');
    window.location.href = mailto;
  };

  return (
    <InfoPageLayout
      id="page-contact"
      icon="📬"
      title="Contact Us"
      subtitle="Have a question, suggestion, or found incorrect information? Reach out to us!"
      onBack={() => onNavigate('landing')}
    >
      <div className="contact-grid">
        <div className="contact-info-card">
          <h3>📞 Get in Touch</h3>
          <p style={{ color: 'var(--gray)', fontSize: '14px', lineHeight: 1.7 }}>
            Questions or corrections? Send us an email at <a href="mailto:blastedlimit@gmail.com">blastedlimit@gmail.com</a>. The form opens your email app; this site does not store your message.
          </p>
          <form id="contact-form" style={{ display: 'grid', gap: '12px', marginTop: '18px' }} onSubmit={handleSubmit}>
            <label htmlFor="contact-subject">Subject</label>
            <input id="contact-subject" name="subject" required maxLength={120} placeholder="Question or listing correction" value={subject} onChange={e => setSubject(e.target.value)} />
            <label htmlFor="contact-message">Message</label>
            <textarea id="contact-message" name="message" required maxLength={2000} rows={5} placeholder="Include the scholarship name and relevant official link." value={message} onChange={e => setMessage(e.target.value)} />
            <button className="btn-primary" type="submit">Open email app</button>
            <p id="contact-status" role="status" aria-live="polite" style={{ color: 'var(--gray)', fontSize: '12px' }}>{status}</p>
          </form>
        </div>

        <div className="contact-info-card">
          <h3>❓ Frequently Asked Questions</h3>
          {[
            ['Is Scholly India free to use?', 'Yes, completely free. No registration required to preview scholarships and government routes.'],
            ['Can I apply directly through Scholly India?', 'No — we provide the direct link to the official portal. Applications are always on the official website.'],
            ['I found incorrect information in a listing.', 'Use the contact section to report the scholarship name and correction needed.'],
            ['How do I suggest a new scholarship?', 'Use the form to prepare a message with the scholarship name, official link, and details for review.']
          ].map(([q, a], idx, arr) => (
            <div key={q} style={idx < arr.length - 1 ? { marginBottom: '16px', paddingBottom: '16px', borderBottom: '1px solid var(--light-gray)' } : undefined}>
              <p style={{ fontWeight: 700, color: 'var(--navy)', marginBottom: '6px', fontSize: '14px' }}>{q}</p>
              <p style={{ color: 'var(--gray)', fontSize: '14px' }}>{a}</p>
            </div>
          ))}
        </div>
      </div>
    </InfoPageLayout>
  );
}

export function PrivacyPage({ onNavigate }) {
  return (
    <InfoPageLayout
      id="page-privacy"
      icon="🔒"
      title="Privacy Policy"
      subtitle="Last updated: January 2026 | We are committed to protecting your privacy."
      onBack={() => onNavigate('landing')}
    >
      <div className="info-card">
        <h2><span>ℹ️</span> Overview</h2>
        <p>Scholly India is a scholarship discovery platform. This Privacy Policy explains what information we collect, how we use it, and how we protect it.</p>
      </div>
      <div className="info-card">
        <h2><span>📊</span> Information We Collect</h2>
        <p>Search filtering runs in your browser and is not submitted to our API. We do <strong>not</strong> collect Aadhaar numbers, financial information, or sensitive personal documents.</p>
      </div>
      <div className="info-card" style={{ borderLeftColor: '#059669' }}>
        <h2><span>🔗</span> Third-Party Links</h2>
        <p>Scholly India links to official external portals (NSP, PFMS, UPSC, SSC). Once you leave Scholly India, external privacy policies apply.</p>
      </div>
    </InfoPageLayout>
  );
}

export function DisclaimerPage({ onNavigate }) {
  return (
    <InfoPageLayout
      id="page-disclaimer"
      icon="⚠️"
      title="Disclaimer"
      subtitle="Please read this disclaimer carefully before using information provided on Scholly India."
      onBack={() => onNavigate('landing')}
    >
      <div className="info-card">
        <h2><span>📢</span> General Disclaimer</h2>
        <p>Scholly India is an <strong>independent scholarship discovery platform</strong> compiled from publicly available official sources for informational and educational purposes only.</p>
      </div>
      <div className="info-card" style={{ borderLeftColor: '#e53e3e' }}>
        <h2><span>❗</span> Accuracy of Information</h2>
        <p>Scholarship and exam dates, amounts, and rules are subject to change without notice. Always verify details on the <strong>official portal</strong> before applying.</p>
      </div>
      <div className="info-card" style={{ borderLeftColor: '#f5c842' }}>
        <h2><span>🚫</span> No Application Processing</h2>
        <p>We do not process applications or charge fees. <strong>Government scholarships are always FREE to apply.</strong></p>
      </div>
    </InfoPageLayout>
  );
}
