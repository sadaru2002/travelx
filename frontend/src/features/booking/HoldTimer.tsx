import React, { useState, useEffect } from 'react';
import { Clock } from 'lucide-react';
import { formatTimeRemaining } from '../../utils/formatters.js';

export const HoldTimer: React.FC<{ expiresAt: string | Date; onExpired?: () => void }> = ({
  expiresAt,
  onExpired
}) => {
  const targetTime = new Date(expiresAt).getTime();
  const [remaining, setRemaining] = useState<number>(targetTime - Date.now());

  useEffect(() => {
    let notified = false;
    const tick = () => {
      const diff = Math.max(0, targetTime - Date.now());
      setRemaining(diff);
      if (diff === 0 && !notified) {
        notified = true;
        onExpired?.();
      }
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [targetTime, onExpired]);

  const isWarning = remaining < 5 * 60 * 1000; // Less than 5 minutes

  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.4rem',
        padding: '0.35rem 0.75rem',
        borderRadius: 'var(--radius-full)',
        background: isWarning ? 'var(--color-danger-bg)' : 'var(--color-warning-bg)',
        color: isWarning ? 'var(--color-danger)' : '#92400e',
        fontSize: '0.825rem',
        fontWeight: 700
      }}
    >
      <Clock size={14} />
      <span>Hold expires in: {formatTimeRemaining(remaining)}</span>
    </div>
  );
};

