import React from 'react';
import { Compass, Heart } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="footer">
      <div className="shell footer-content">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <Compass size={24} color="var(--color-brand)" />
          <div>
            <strong>TravelX Platform</strong> — Multi-Operator Tour Booking System
            <div style={{ fontSize: '0.8rem', color: 'var(--color-muted)' }}>
              ITS4243 Microservices and Cloud Computing (Assignment 01)
            </div>
          </div>
        </div>

        <div style={{ fontSize: '0.825rem', color: 'var(--color-muted)', textAlign: 'right' }}>
          <div>Group Members: A.T.L. Sandaruwan, R.A.H.G. Ranasingha, P.L.C. Madhushan</div>
          <div>MERN Microservices Architecture (MongoDB • Express • React • Node.js)</div>
        </div>
      </div>
    </footer>
  );
};

