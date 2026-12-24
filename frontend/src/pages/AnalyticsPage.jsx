import { useEffect, useState } from 'react';
import { ArrowDownRight, ArrowUpRight, BriefcaseBusiness, Target, TrendingUp } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import toast from 'react-hot-toast';
import api, { errorMessage } from '../services/api.js';
import { STATUS_COLORS, STATUSES } from '../utils/constants.js';
import EmptyState from '../components/EmptyState.jsx';

export default function AnalyticsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    api.get('/dashboard/analytics')
      .then((response) => setData(response.data))
      .catch((error) => toast.error(errorMessage(error)))
      .finally(() => setLoading(false));
  }, []);
  if (loading) return <div className="page-loader"><span className="spinner" />Finding your patterns…</div>;
  if (!data) return <div className="page-container"><EmptyState title="Insights are taking a breather" description="We couldn’t load your analytics. Check your connection and try again." action={<button className="button button-secondary" onClick={() => window.location.reload()}>Try again</button>} /></div>;
  return <div className="page-container analytics-page">
    <section className="page-heading-row"><div><p className="eyebrow">YOUR SEARCH, IN PERSPECTIVE</p><h1>Insights that move you forward.</h1><p className="page-subtitle">A little clarity on where your effort is going.</p></div><div className="analytics-total"><span><BriefcaseBusiness size={15} /> All time</span><strong>{data.total}</strong><small>applications tracked</small></div></section>
    <section className="insight-grid">
      <article className="insight-card"><span className="insight-icon amber-insight"><Target size={18} /></span><span className="insight-label">Interview conversion</span><strong>{data.interviewConversionRate}%</strong><small><span className="insight-accent">{data.byStatus.find((item) => item.name === 'Interview')?.value || 0}</span> at the interview stage or beyond</small><span className="insight-trend"><ArrowUpRight size={14} /> Keep the momentum going</span></article>
      <article className="insight-card"><span className="insight-icon green-insight"><TrendingUp size={18} /></span><span className="insight-label">Offer conversion</span><strong>{data.offerConversionRate}%</strong><small><span className="insight-accent">{data.byStatus.find((item) => item.name === 'Offer')?.value || 0}</span> offers from your applications</small><span className="insight-trend"><ArrowUpRight size={14} /> Every step counts</span></article>
      <article className="insight-card"><span className="insight-icon blue-insight"><BriefcaseBusiness size={18} /></span><span className="insight-label">Top employment type</span><strong className="top-type">{data.employmentTypes[0]?.name || '—'}</strong><small>{data.employmentTypes[0]?.value || 0} applications in this category</small><span className="insight-trend"><ArrowDownRight size={14} /> Based on your pipeline</span></article>
    </section>
    <section className="analytics-chart-grid">
      <article className="panel analytics-chart-panel"><div className="panel-heading"><div><h2>Application activity</h2><p>Applications submitted, month by month</p></div><span className="panel-chip"><span className="legend-dot blue-dot" /> Applications</span></div><div className="analytics-chart">{data.byMonth.some((item) => item.applications) ? <ResponsiveContainer width="100%" height="100%"><BarChart data={data.byMonth} margin={{ top: 10, right: 8, left: -20, bottom: 0 }}><CartesianGrid stroke="#eef0f4" strokeDasharray="3 5" vertical={false} /><XAxis dataKey="month" tick={{ fontSize: 11, fill: '#9299a8' }} axisLine={false} tickLine={false} /><YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#9299a8' }} axisLine={false} tickLine={false} /><Tooltip contentStyle={{ borderRadius: 10, border: '1px solid #e8ebf0', fontSize: 12 }} /><Bar dataKey="applications" fill="#6d89e7" radius={[5, 5, 0, 0]} maxBarSize={32} /></BarChart></ResponsiveContainer> : <div className="chart-empty">Your application activity will show here.</div>}</div></article>
      <article className="panel analytics-chart-panel"><div className="panel-heading"><div><h2>Pipeline breakdown</h2><p>Where your applications stand</p></div></div><div className="analytics-pie-wrap">{data.total ? <><ResponsiveContainer width="100%" height={205}><PieChart><Pie data={data.byStatus.filter((item) => item.value > 0)} dataKey="value" innerRadius={61} outerRadius={84} paddingAngle={4} stroke="none">{data.byStatus.map((item) => <Cell key={item.name} fill={STATUS_COLORS[item.name]} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer><div className="pie-center"><strong>{data.total}</strong><span>total</span></div></> : <div className="chart-empty">Your pipeline will appear here.</div>}</div><div className="analytics-status-list">{STATUSES.map((status) => <div key={status}><span className="legend-dot" style={{ background: STATUS_COLORS[status] }} />{status}<strong>{data.byStatus.find((item) => item.name === status)?.value || 0}</strong></div>)}</div></article>
    </section>
    <section className="panel employment-panel"><div className="panel-heading"><div><h2>Employment types</h2><p>The kind of opportunities you’re pursuing</p></div></div>{data.employmentTypes.length ? <div className="employment-bars">{data.employmentTypes.map((item) => <div className="employment-row" key={item.name}><span>{item.name}</span><div className="employment-track"><i style={{ width: `${Math.max(4, item.value / data.total * 100)}%` }} /></div><strong>{item.value}</strong></div>)}</div> : <EmptyState title="No trends just yet" description="Add applications to uncover your search patterns." />}</section>
  </div>;
}
