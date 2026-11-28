import React from 'react';
import type { BookingStatus } from '@travelx/contracts';

export const StatusBadge: React.FC<{ status: BookingStatus | string }> = ({ status }) => {
  const norm = status.toLowerCase();
  let badgeClass = 'badge-pending';

  if (['confirmed'].includes(norm)) {
    badgeClass = 'badge-confirmed';
  } else if (['declined', 'failed'].includes(norm)) {
    badgeClass = 'badge-declined';
  } else if (['cancelled', 'expired'].includes(norm)) {
    badgeClass = 'badge-cancelled';
  }

  return <span className={`badge ${badgeClass}`}>{status}</span>;
};

