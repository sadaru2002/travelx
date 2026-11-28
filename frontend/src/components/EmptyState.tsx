import React from 'react';
import { Compass } from 'lucide-react';

export const EmptyState: React.FC<{
  title: string;
  description: string;
  actionText?: string;
  onAction?: () => void;
}> = ({ title, description, actionText, onAction }) => {
  return (
    <div style={{ textAlign: 'center', padding: '4rem 1rem' }}>
      <div
        style={{
          display: 'inline-flex',
          padding: '1rem',
          borderRadius: '50%',
          background: 'var(--color-brand-light)',
          color: 'var(--color-brand)',
          marginBottom: '1rem'
        }}
      >
        <Compass size={36} />
      </div>
      <h3 style={{ marginBottom: '0.5rem' }}>{title}</h3>
      <p style={{ color: 'var(--color-muted)', maxWidth: 440, margin: '0 auto 1.5rem' }}>
        {description}
      </p>
      {actionText && onAction && (
        <button onClick={onAction} className="button button-primary">
          {actionText}
        </button>
      )}
    </div>
  );
};

