import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Compass, LogOut, LayoutDashboard, Menu, X } from 'lucide-react';
import { useAuth } from '../features/auth/AuthContext.js';
import { NotificationBadge } from '../features/notifications/NotificationBadge.js';
import { InlineError } from './InlineError.js';

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const isLanding = location.pathname === '/';
  const [menuOpen, setMenuOpen] = useState(false);
  const [logoutError, setLogoutError] = useState('');
  useEffect(() => setMenuOpen(false), [location.pathname]);

  const handleLogout = async () => {
    setLogoutError('');
    try { await logout(); navigate('/'); }
    catch (error) { setLogoutError(error instanceof Error ? error.message : 'Could not sign out. Please try again.'); }
  };

  return (
    <header className="header">
      <div className="shell header-content">
        <Link to="/" className="logo" aria-label="TravelX home">
          {isLanding ? <span>Travel<span className="logo-x">X</span></span> :
            <><span className="logo-symbol"><Compass size={23} /></span><span>travel<span className="logo-x">x</span></span></>}
        </Link>
        <nav className={`nav-links ${menuOpen ? 'nav-open' : ''}`} aria-label="Main navigation" id="mobile-navigation">
          {isLanding ? (
            <>
              <a href="#explore" className="nav-link" onClick={() => setMenuOpen(false)}>Explore tours</a>
              <a href="#booking" className="nav-link" onClick={() => setMenuOpen(false)}>How it works</a>
            </>
          ) : (
            <>
              <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>Explore tours</NavLink>
              <NavLink to="/about" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>How it works</NavLink>
            </>
          )}
          {user && <NavLink to="/dashboard" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>My dashboard</NavLink>}
          {user ? <button className="nav-mobile-logout" onClick={handleLogout} type="button">Sign out</button> : <div className="nav-mobile-auth"><Link to="/login" className="button button-secondary">Sign in</Link><Link to="/register" className="button button-primary">Get started</Link></div>}
        </nav>
        <div className="header-actions">
          {user ? <><NotificationBadge /><Link to="/dashboard" className="button button-secondary button-sm header-profile"><LayoutDashboard size={16} /> <span>{user.name.split(' ')[0]}</span></Link><button type="button" onClick={handleLogout} className="button button-secondary button-sm desktop-logout" aria-label="Sign out"><LogOut size={16} /></button></> : <><Link to="/login" className="button button-secondary button-sm header-login">Sign in</Link><Link to="/register" className="button button-primary button-sm header-register">Get started</Link></>}
          <button type="button" className="mobile-menu-toggle" aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-controls="mobile-navigation" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X size={23} /> : <Menu size={23} />}</button>
        </div>
      </div>
      {logoutError && <div className="shell nav-error"><InlineError message={logoutError} /></div>}
    </header>
  );
};
