import React from 'react';

export default function StatusBadge({ status, daysLeft }) {
  const s = String(status || '').toUpperCase();
  if (s === 'CLOSING_SOON' || (s === 'OPEN' && daysLeft !== null && daysLeft <= 15 && daysLeft >= 0)) {
    return (
      <span className="badge-status-closing">
        <i className="fas fa-fire"></i> Closes in {daysLeft}d
      </span>
    );
  }
  if (s === 'OPEN') {
    return (
      <span className="badge-status-open">
        <span className="live-pulse-dot"></span> Open Now {daysLeft != null ? `(${daysLeft}d left)` : ''}
      </span>
    );
  }
  if (s === 'UPCOMING') {
    return (
      <span className="badge-status-upcoming">
        <i className="fas fa-clock"></i> Upcoming
      </span>
    );
  }
  if (s === 'CLOSED') {
    return (
      <span className="badge-status-closed">
        <i className="fas fa-circle-check"></i> Cycle Closed
      </span>
    );
  }
  return (
    <span className="badge-status-open">
      <span className="live-pulse-dot"></span> Active
    </span>
  );
}
