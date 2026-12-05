import React from 'react';
import { Compass } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Footer: React.FC<{ isLanding: boolean }> = ({ isLanding }) => {
  if (isLanding) {
    return (
      <footer className="footer landing-footer">
        <div className="shell footer-content">
          <Link to="/" className="logo" aria-label="TravelX home">Travel<span className="logo-x">X</span></Link>
          <nav aria-label="Footer navigation">
            <a href="#explore">Explore tours</a>
            <Link to="/about">How it works</Link>
            <a href="/photos/credits.html">Photo credits</a>
          </nav>
        </div>
      </footer>
    );
  }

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
          <div><a href="/photos/credits.html">Photo credits</a></div>
          <div>MERN Microservices Architecture (MongoDB • Express • React • Node.js)</div>
        </div>
      </div>
    </footer>
  );
};

