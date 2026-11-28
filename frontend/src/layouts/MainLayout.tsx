import React from 'react';
import { Outlet } from 'react-router-dom';
import { Navbar } from '../components/Navbar.js';
import { InlineError } from '../components/InlineError.js';
import { useAuth } from '../features/auth/AuthContext.js';
import { Footer } from '../components/Footer.js';

export const MainLayout: React.FC = () => {
  const { sessionError, refreshUser } = useAuth();
  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Navbar />
      {sessionError && <div className="shell session-banner" role="alert"><InlineError message={sessionError} /><button type="button" className="button button-secondary button-sm" onClick={() => void refreshUser().catch(() => undefined)}>Retry connection</button></div>}
      <main style={{ flex: 1 }}>
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

