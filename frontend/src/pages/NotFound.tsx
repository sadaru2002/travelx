import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, ArrowLeft } from 'lucide-react';

export const NotFound: React.FC = () => {
  return (
    <div className="shell" style={{ textAlign: 'center', padding: '6rem 1rem' }}>
      <Compass size={64} color="var(--color-accent)" style={{ margin: '0 auto 1.5rem' }} />
      <h1 className="serif" style={{ fontSize: '3rem', marginBottom: '1rem' }}>404</h1>
      <h2 style={{ marginBottom: '1rem' }}>Page Not Found</h2>
      <p style={{ color: 'var(--color-muted)', maxWidth: 460, margin: '0 auto 2rem' }}>
        The page you are looking for does not exist or has been relocated in the TravelX platform.
      </p>
      <Link to="/" className="button button-primary">
        <ArrowLeft size={16} /> Return to Home
      </Link>
    </div>
  );
};

