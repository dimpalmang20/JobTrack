import { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity, Bell, BriefcaseBusiness, CalendarDays, ChartNoAxesCombined, ChevronLeft,
  ChevronRight, CircleHelp, LayoutDashboard, LogOut, Menu, Plus, Search, Settings2, UserRound, X
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { initials } from '../utils/format.js';
import JobFormModal from './JobFormModal.jsx';

const navigation = [
  { label: 'Overview', path: '/', icon: LayoutDashboard },
  { label: 'Applications', path: '/applications', icon: BriefcaseBusiness },
  { label: 'Board', path: '/board', icon: Activity },
  { label: 'Calendar', path: '/calendar', icon: CalendarDays },
  { label: 'Analytics', path: '/analytics', icon: ChartNoAxesCombined }
];
const secondary = [
  { label: 'Profile', path: '/profile', icon: UserRound },
  { label: 'Settings', path: '/settings', icon: Settings2 }
];
const titles = {
  '/': 'Overview', '/applications': 'Applications', '/board': 'Board', '/calendar': 'Calendar',
  '/analytics': 'Analytics', '/profile': 'Your profile', '/settings': 'Settings'
};

export default function AppShell() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [adding, setAdding] = useState(false);
  const { user, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const title = titles[location.pathname] || 'Workspace';

  const logout = () => { signOut(); navigate('/login'); };
  const sidebar = <aside className={`sidebar ${collapsed ? 'sidebar-collapsed' : ''} ${mobileOpen ? 'sidebar-mobile-open' : ''}`}>
    <div className="brand-row"><div className="brand-mark"><Activity size={19} strokeWidth={2.7} /></div>{!collapsed && <span className="brand-name">jobtrack<span>.</span></span>}
      <button className="collapse-button" aria-label="Collapse sidebar" onClick={() => setCollapsed(!collapsed)}>{collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}</button>
    </div>
    <div className="workspace-switch"><div className="workspace-avatar">J</div>{!collapsed && <><div className="workspace-copy"><strong>My workspace</strong><span>Personal</span></div><ChevronRight size={14} /></>}</div>
    <button className="sidebar-add" onClick={() => setAdding(true)}><Plus size={17} />{!collapsed && <><span>New application</span><kbd>N</kbd></>}</button>
    <span className="nav-caption">{!collapsed ? 'WORKSPACE' : '·'}</span>
    <nav className="side-nav">{navigation.map(({ label, path, icon: Icon }) => <NavLink key={path} to={path} end={path === '/'} title={collapsed ? label : undefined} onClick={() => setMobileOpen(false)} className={({ isActive }) => `nav-link ${isActive ? 'nav-active' : ''}`}><Icon size={18} /><span>{label}</span>{path === '/applications' && !collapsed && <span className="nav-arrow">↗</span>}</NavLink>)}</nav>
    <span className="nav-caption nav-caption-lower">{!collapsed ? 'PREFERENCES' : '·'}</span>
    <nav className="side-nav">{secondary.map(({ label, path, icon: Icon }) => <NavLink key={path} to={path} title={collapsed ? label : undefined} onClick={() => setMobileOpen(false)} className={({ isActive }) => `nav-link ${isActive ? 'nav-active' : ''}`}><Icon size={18} /><span>{label}</span></NavLink>)}</nav>
    <div className="sidebar-bottom">
      <div className="sidebar-tip"><div className="tip-symbol"><CircleHelp size={17} /></div>{!collapsed && <div><strong>Keep the momentum</strong><p>A little progress, every day.</p><button onClick={() => navigate('/analytics')}>View your progress <span>→</span></button></div>}</div>
      <button className="user-switch" onClick={() => navigate('/profile')}><span className="avatar">{initials(user?.name)}</span>{!collapsed && <><span className="user-switch-copy"><strong>{user?.name}</strong><small>{user?.email}</small></span><ChevronRight size={15} /></>}</button>
    </div>
  </aside>;

  return <div className={`app-shell ${collapsed ? 'is-collapsed' : ''}`}>
    {mobileOpen && <button className="mobile-scrim" aria-label="Close navigation" onClick={() => setMobileOpen(false)} />}
    {sidebar}
    <main className="main-panel">
      <header className="topbar">
        <div className="topbar-left"><button className="mobile-menu icon-button" onClick={() => setMobileOpen(true)} aria-label="Open menu"><Menu size={20} /></button><div className="breadcrumbs"><span>Workspace</span><span className="crumb-slash">/</span><strong>{title}</strong></div></div>
        <div className="topbar-actions"><div className="topbar-search"><Search size={16} /><input placeholder="Search anything…" onKeyDown={(event) => { if (event.key === 'Enter' && event.currentTarget.value) { navigate(`/applications?search=${encodeURIComponent(event.currentTarget.value)}`); event.currentTarget.value = ''; } }} /><kbd>⌘ K</kbd></div><button className="icon-button notification-button" aria-label="Open interview calendar" title="Interview calendar" onClick={() => navigate('/calendar')}><Bell size={18} /><i /></button><button className="topbar-avatar" onClick={() => navigate('/profile')} title="Your profile">{initials(user?.name)}</button><button className="icon-button logout-icon" aria-label="Log out" title="Log out" onClick={logout}><LogOut size={17} /></button></div>
      </header>
      <div className="page-scroll"><Outlet context={{ openAdd: () => setAdding(true) }} /></div>
    </main>
    <button className="floating-add" onClick={() => setAdding(true)} aria-label="Add application"><Plus size={20} /></button>
    {adding && <JobFormModal onClose={() => setAdding(false)} onSaved={() => { setAdding(false); window.dispatchEvent(new Event('jobtrack:refresh')); }} />}
    {mobileOpen && <button className="mobile-close" aria-label="Close navigation" onClick={() => setMobileOpen(false)}><X size={18} /></button>}
  </div>;
}
