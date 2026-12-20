import { BrowserRouter, Navigate, NavLink, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import AuthPage from './AuthPage.jsx';
import { useAuth } from './auth.jsx';
import Dashboard from './Dashboard.jsx';
import PCBPage from './PCBPage.jsx';
import InspectionPage from './InspectionPage.jsx';

function AccountControl() {
  const { user, signOut } = useAuth();
  if (!user) return <NavLink className="profile-link" to="/login">Sign in</NavLink>;
  return <div className="account-control"><span className="account-name">{user.name}<small>{user.role}</small></span><button className="text-button" type="button" onClick={signOut}>Sign out</button></div>;
}

function ProtectedShell() {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <main className="auth-page"><p className="empty-state">Restoring your session...</p></main>;
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  return <AppShell />;
}

function AppShell() {
  const navItems = [
    { to: '/', label: 'Overview', end: true },
    { to: '/pcbs', label: 'PCB registry' },
    { to: '/inspections', label: 'Inspections' },
  ];

  return (
    <div className="workspace">
      <aside className="sidebar">
        <NavLink className="brand" to="/" aria-label="InspectIQ home">
          <span className="brand-mark">IQ</span>
          <span>Inspect<span className="brand-accent">IQ</span></span>
        </NavLink>
        <div className="sidebar-label">WORKSPACE</div>
        <nav className="primary-nav" aria-label="Primary navigation">
          {navItems.map(({ to, label, end }) => (
            <NavLink key={to} to={to} end={end} className={({ isActive }) => `nav-link${isActive ? ' is-active' : ''}`}>
              <span className="nav-indicator" aria-hidden="true" />{label}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-foot"><span className="status-dot" /> Quality system online</div>
      </aside>
      <div className="workspace-main">
        <header className="topbar">
          <div><span className="topbar-kicker">QUALITY OPERATIONS</span><strong>Inspection control center</strong></div>
          <AccountControl />
        </header>
        <main className="page-content"><Outlet /></main>
      </div>
    </div>
  );
}

function LandingPage({ title, eyebrow, description }) {
  return (
    <section className="page-heading">
      <span className="eyebrow">{eyebrow}</span>
      <h1>{title}</h1>
      <p>{description}</p>
    </section>
  );
}

function NotFound() {
  return <LandingPage eyebrow="Page not found" title="That view is unavailable" description="Use the workspace navigation to return to an available section." />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<AuthPage />} />
        <Route path="/" element={<ProtectedShell />}>
          <Route index element={<Dashboard />} />
          <Route path="pcbs" element={<PCBPage />} />
          <Route path="inspections" element={<InspectionPage />} />
          <Route path="inspections/:id" element={<InspectionPage />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
