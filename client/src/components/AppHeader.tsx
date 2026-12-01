import React from 'react';
import { Link, useMatchRoute } from '@tanstack/react-router';
import './AppHeader.css';

interface AppHeaderProps {
  children?: React.ReactNode;
}

const NAV_ITEMS = [
  { to: '/decision/goal', label: 'Find repair help', icon: 'START' },
  { to: '/explore', label: 'Explore', icon: 'MAP' },
] as const;

const AppHeader: React.FC<AppHeaderProps> = ({ children }) => {
  const matchRoute = useMatchRoute();

  return (
    <header className="app-header">
      <div className="app-header-left">
        <Link to="/" className="app-header-logo-link">
          <div className="app-header-logo-container">
            <div className="app-header-logo-mark" aria-hidden="true">B</div>
            <div className="app-header-logo-text">
              <span className="app-header-city">CITY OF BOSTON</span>
              <span className="app-header-title">CIRCULAR ECONOMY TOOL</span>
            </div>
          </div>
        </Link>
      </div>

      {/* ── Main Navigation ── */}
      <nav className="app-header-nav" aria-label="Main navigation">
        {NAV_ITEMS.map((item) => {
          const isActive = matchRoute({ to: item.to, fuzzy: true });
          return (
            <Link
              key={item.to}
              to={item.to}
              className={`app-header-nav-link ${isActive ? 'active' : ''}`}
            >
              <span className="app-header-nav-icon" aria-hidden="true">{item.icon}</span>
              <span className="app-header-nav-label">{item.label}</span>
            </Link>
          );
        })}
        {children}
      </nav>

      <div className="app-header-right">
        <span className="app-header-account-free">No account needed</span>
        <span className="app-header-prototype-badge">PROTOTYPE</span>
      </div>
    </header>
  );
};

export default AppHeader;
