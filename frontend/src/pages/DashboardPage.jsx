import { useCallback, useEffect, useState } from 'react';
import { useOutletContext, useNavigate } from 'react-router-dom';
import { ArrowDownRight, ArrowRight, ArrowUpRight, BriefcaseBusiness, CalendarDays, CircleCheck, Clock3, Plus, Sparkles } from 'lucide-react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis, Area, AreaChart, CartesianGrid } from 'recharts';
import api from '../services/api.js';
import { STATUS_COLORS, STATUSES } from '../utils/constants.js';
import { formatDate } from '../utils/format.js';
import StatusBadge from '../components/StatusBadge.jsx';
import EmptyState from '../components/EmptyState.jsx';

const cards = [
  { label: 'Total applications', key: 'total', icon: BriefcaseBusiness, tone: 'violet' },
  { label: 'Applied', key: 'Applied', icon: ArrowUpRight, tone: 'blue' },
  { label: 'Assessments', key: 'Assessment', icon: CircleCheck, tone: 'purple' },
  { label: 'Interviews', key: 'Interview', icon: CalendarDays, tone: 'amber' },
  { label: 'Offers', key: 'Offer', icon: Sparkles, tone: 'green' },
  { label: 'Rejected', key: 'Rejected', icon: ArrowDownRight, tone: 'rose' }
];

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const { openAdd } = useOutletContext();
  const navigate = useNavigate();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [statsResponse, analyticsResponse] = await Promise.all([api.get('/dashboard/stats'), api.get('/dashboard/analytics')]);
      setStats(statsResponse.data);
      setAnalytics(analyticsResponse.data);
    } finally { setLoading(false); }
  }, []);
  useEffect(() => {
    load().catch(() => {});
    const refresh = () => load().catch(() => {});
    window.addEventListener('jobtrack:refresh', refresh);
    return () => window.removeEventListener('jobtrack:refresh', refresh);
  }, [load]);

  if (loading && !stats) return <div className="page-loader"><span className="spinner" />Gathering your progress…</div>;
  if (!stats) return <div className="page-container"><EmptyState title="We couldn't load your workspace" description="Check your connection and refresh to try again." action={<button className="button button-primary" onClick={() => load()}>Try again</button>} /></div>;

  return <div className="page-container dashboard-page">
    <section className="welcome-row"><div><p className="eyebrow"><span className="live-dot" /> YOUR CAREER WORKSPACE</p><h1>Your next move, <em>in motion.</em></h1><p className="welcome-sub">Every application is a step closer. Here’s where things stand today.</p></div><button className="button button-primary" onClick={openAdd}><Plus size={17} /> Add application</button></section>
    <section className="stats-grid">{cards.map(({ label, key, icon: Icon, tone }) => <article className="stat-card" key={key}><div className={`stat-icon ${tone}`}><Icon size={17} /></div><p>{label}</p><div className="stat-value">{key === 'total' ? stats.total : stats.byStatus?.[key] || 0}</div><span className="stat-foot">{key === 'total' ? 'In your workspace' : `${label === 'Applied' ? 'submitted' : label.toLowerCase()} so far`}</span></article>)}</section>
    <section className="dashboard-charts">
      <article className="panel activity-panel"><div className="panel-heading"><div><h2>Application activity</h2><p>Your momentum over the last 12 months</p></div><span className="panel-chip"><span className="legend-dot blue-dot" /> Applications</span></div>
        <div className="chart-area">{analytics?.byMonth?.some((item) => item.applications > 0) ? <ResponsiveContainer width="100%" height="100%"><AreaChart data={analytics.byMonth} margin={{ top: 12, right: 12, left: -20, bottom: 0 }}><defs><linearGradient id="activityFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#6487ed" stopOpacity={0.19} /><stop offset="95%" stopColor="#6487ed" stopOpacity={0} /></linearGradient></defs><CartesianGrid stroke="#eef0f4" strokeDasharray="3 5" vertical={false} /><XAxis dataKey="month" tick={{ fontSize: 11, fill: '#9299a8' }} axisLine={false} tickLine={false} /><YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#9299a8' }} axisLine={false} tickLine={false} /><Tooltip contentStyle={{ borderRadius: 10, border: '1px solid #e8ebf0', fontSize: 12 }} /><Area type="monotone" dataKey="applications" stroke="#6888e8" strokeWidth={2.4} fill="url(#activityFill)" activeDot={{ r: 5 }} /></AreaChart></ResponsiveContainer> : <div className="chart-empty">Add an application to see your activity here.</div>}</div>
      </article>
      <article className="panel status-panel"><div className="panel-heading"><div><h2>Application status</h2><p>A snapshot of your pipeline</p></div></div>
        <div className="status-chart-wrap">{stats.total ? <><ResponsiveContainer width="100%" height={185}><PieChart><Pie data={STATUSES.map((name) => ({ name, value: stats.byStatus?.[name] || 0 })).filter((item) => item.value > 0)} dataKey="value" innerRadius={57} outerRadius={78} paddingAngle={4} stroke="none">{STATUSES.map((status) => <Cell key={status} fill={STATUS_COLORS[status]} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer><div className="pie-center"><strong>{stats.total}</strong><span>total</span></div></> : <div className="chart-empty">Your status mix will appear here.</div>}</div>
        <div className="status-legend">{STATUSES.map((status) => <div key={status}><span className="legend-dot" style={{ background: STATUS_COLORS[status] }} />{status}<strong>{stats.byStatus?.[status] || 0}</strong></div>)}</div>
      </article>
    </section>
    <section className="dashboard-lower">
      <article className="panel recent-panel"><div className="panel-heading"><div><h2>Recent applications</h2><p>The latest roles in your pipeline</p></div><button className="text-link" onClick={() => navigate('/applications')}>View all <ArrowRight size={14} /></button></div>
        {stats.recent?.length ? <div className="recent-list">{stats.recent.map((job) => <button className="recent-row" key={job._id} onClick={() => navigate('/applications')}><div className="company-avatar">{job.companyName?.[0]?.toUpperCase()}</div><div className="recent-info"><strong>{job.companyName}</strong><span>{job.jobTitle}</span></div><StatusBadge status={job.status} /><span className="recent-date">{formatDate(job.applicationDate, { month: 'short', day: 'numeric' })}</span></button>)}</div> : <EmptyState title="A fresh start" description="Your applications will show up here." action={<button className="button button-secondary" onClick={openAdd}><Plus size={15} /> Add your first</button>} />}
      </article>
      <article className="panel interview-panel"><div className="panel-heading"><div><h2>Coming up</h2><p>Your next interview dates</p></div><span className="heading-icon"><Clock3 size={16} /></span></div>
        {stats.interviews?.length ? <div className="interview-list">{stats.interviews.map((job) => <div className="interview-row" key={job._id}><div className="interview-date-chip"><span>{new Date(job.interviewDate).toLocaleString('en', { month: 'short' })}</span><strong>{new Date(job.interviewDate).getDate()}</strong></div><div><strong>{job.companyName}</strong><span>{job.jobTitle}</span></div></div>)}<button className="text-link interview-calendar" onClick={() => navigate('/calendar')}>Open calendar <ArrowRight size={14} /></button></div> : <div className="interview-empty"><div className="interview-empty-icon"><CalendarDays size={20} /></div><strong>No interviews scheduled</strong><span>When you add an interview date, it’ll appear here.</span></div>}
      </article>
    </section>
    <section className="momentum-banner"><div className="momentum-icon"><Sparkles size={20} /></div><div><strong>You’re building something good.</strong><p>{stats.total ? `Your interview conversion is ${stats.interviewConversionRate}% — keep showing up for the next opportunity.` : 'Every great career starts with one application. Your next chapter is waiting.'}</p></div><button className="momentum-link" onClick={() => navigate('/analytics')}>See your insights <ArrowRight size={15} /></button></section>
  </div>;
}
