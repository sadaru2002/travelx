import React from 'react';
import { AlertCircle } from 'lucide-react';

export const InlineError: React.FC<{ message: string }> = ({ message }) => {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem',
        padding: '1rem',
        borderRadius: 'var(--radius-md)',
        background: 'var(--color-danger-bg)',
        color: '#991b1b',
        fontSize: '0.9rem',
        margin: '1rem 0'
      }}
    >
      <AlertCircle size={20} style={{ flexShrink: 0 }} />
      <span>{message}</span>
    </div>
  );
};

