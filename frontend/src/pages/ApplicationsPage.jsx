import { useCallback, useEffect, useMemo, useState } from 'react';
import { useOutletContext, useSearchParams } from 'react-router-dom';
import { ArrowDownUp, ChevronLeft, ChevronRight, ExternalLink, Eye, Filter, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { errorMessage } from '../services/api.js';
import { EMPLOYMENT_TYPES, STATUSES } from '../utils/constants.js';
import { formatDate } from '../utils/format.js';
import StatusBadge from '../components/StatusBadge.jsx';
import EmptyState from '../components/EmptyState.jsx';
import JobFormModal from '../components/JobFormModal.jsx';

function DetailsModal({ job, onClose }) {
  if (!job) return null;
  const rows = [['Location', job.location], ['Employment', job.employmentType], ['Work mode', job.workMode], ['Salary', job.salary], ['Applied', formatDate(job.applicationDate)], ['Interview', formatDate(job.interviewDate)], ['Source', job.source]];
  return <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}><section className="modal-card details-modal" role="dialog" aria-modal="true">
    <header className="modal-heading"><div><p className="eyebrow">APPLICATION DETAILS</p><h2>{job.jobTitle}</h2><p className="details-company">{job.companyName}</p></div><button className="icon-button" aria-label="Close details" onClick={onClose}><X size={18} /></button></header>
    <div className="details-status"><StatusBadge status={job.status} /></div><div className="details-grid">{rows.map(([label, value]) => <div key={label}><span>{label}</span><strong>{value || '—'}</strong></div>)}</div>
    {job.description && <div className="detail-block"><span>Job description</span><p>{job.description}</p></div>}{job.notes && <div className="detail-block"><span>Your notes</span><p>{job.notes}</p></div>}
    {job.jobUrl && <a className="button button-secondary detail-link" href={job.jobUrl} target="_blank" rel="noreferrer">Open job listing <ExternalLink size={15} /></a>}
  </section></div>;
}

export default function ApplicationsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [jobs, setJobs] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [status, setStatus] = useState('');
  const [employmentType, setEmploymentType] = useState('');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(null);
  const [details, setDetails] = useState(null);
  const { openAdd } = useOutletContext();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/jobs', { params: { page, limit: 10, search, status: status || undefined, employmentType: employmentType || undefined, sort } });
      setJobs(data.jobs);
      setPagination(data.pagination);
    } finally { setLoading(false); }
  }, [page, search, status, employmentType, sort]);
  useEffect(() => { load().catch((error) => toast.error(errorMessage(error))); }, [load]);
  useEffect(() => {
    const refresh = () => load().catch((error) => toast.error(errorMessage(error)));
    window.addEventListener('jobtrack:refresh', refresh);
    return () => window.removeEventListener('jobtrack:refresh', refresh);
  }, [load]);
  useEffect(() => { setSearch(searchParams.get('search') || ''); }, [searchParams]);
  const updateSearch = (value) => { setSearch(value); setPage(1); setSearchParams(value ? { search: value } : {}); };
  const remove = async (job) => {
    if (!window.confirm(`Delete the application for ${job.companyName}? This cannot be undone.`)) return;
    try {
      await api.delete(`/jobs/${job._id}`);
      toast.success('Application deleted');
      load();
    } catch (error) { toast.error(errorMessage(error)); }
  };
  const updateStatus = async (job, nextStatus) => {
    try {
      await api.patch(`/jobs/${job._id}/status`, { status: nextStatus });
      toast.success('Status updated');
      load();
    } catch (error) { toast.error(errorMessage(error)); }
  };
  const hasFilters = useMemo(() => Boolean(search || status || employmentType), [search, status, employmentType]);

  return <div className="page-container">
    <section className="page-heading-row"><div><p className="eyebrow">YOUR OPPORTUNITIES</p><h1>Applications</h1><p className="page-subtitle">A clear view of every role you’re pursuing.</p></div><button className="button button-primary" onClick={openAdd}><Plus size={17} /> Add application</button></section>
    <section className="panel applications-panel">
      <div className="table-toolbar"><div className="table-search"><Search size={16} /><input placeholder="Search companies or roles…" value={search} onChange={(event) => updateSearch(event.target.value)} /></div><div className="table-filters"><span className="filter-label"><Filter size={14} /> Filters</span><select value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }}><option value="">All statuses</option>{STATUSES.map((item) => <option key={item}>{item}</option>)}</select><select value={employmentType} onChange={(event) => { setEmploymentType(event.target.value); setPage(1); }}><option value="">All types</option>{EMPLOYMENT_TYPES.map((item) => <option key={item}>{item}</option>)}</select><button className="sort-button" onClick={() => setSort(sort === 'newest' ? 'oldest' : 'newest')}><ArrowDownUp size={14} /> {sort === 'newest' ? 'Newest' : 'Oldest'}</button></div></div>
      {loading ? <div className="table-loading"><span className="spinner" />Loading applications…</div> : jobs.length ? <><div className="table-scroll"><table className="applications-table"><thead><tr><th>COMPANY / ROLE</th><th>STATUS</th><th>TYPE</th><th>DATE APPLIED</th><th>INTERVIEW</th><th></th></tr></thead><tbody>{jobs.map((job) => <tr key={job._id}><td><button className="company-cell" onClick={() => setDetails(job)}><span className="company-avatar">{job.companyName[0]?.toUpperCase()}</span><span><strong>{job.companyName}</strong><small>{job.jobTitle}</small></span></button></td><td><select className="status-select" value={job.status} onChange={(event) => updateStatus(job, event.target.value)} aria-label={`Update status for ${job.companyName}`}><option value={job.status}>{job.status}</option>{STATUSES.filter((item) => item !== job.status).map((item) => <option key={item}>{item}</option>)}</select></td><td><span className="type-pill">{job.employmentType}</span></td><td className="date-cell">{formatDate(job.applicationDate, { month: 'short', day: 'numeric', year: 'numeric' })}</td><td className="date-cell">{formatDate(job.interviewDate, { month: 'short', day: 'numeric' })}</td><td><div className="row-actions"><button title="View details" onClick={() => setDetails(job)}><Eye size={15} /></button><button title="Edit application" onClick={() => setEditing(job)}><Pencil size={15} /></button><button title="Delete application" onClick={() => remove(job)}><Trash2 size={15} /></button></div></td></tr>)}</tbody></table></div>
        <div className="table-pagination"><span>Showing <strong>{(page - 1) * 10 + 1}–{Math.min(page * 10, pagination.total)}</strong> of <strong>{pagination.total}</strong> applications</span><div><button disabled={page <= 1} onClick={() => setPage(page - 1)} aria-label="Previous page"><ChevronLeft size={17} /></button><span>Page {page} of {Math.max(pagination.pages, 1)}</span><button disabled={page >= pagination.pages} onClick={() => setPage(page + 1)} aria-label="Next page"><ChevronRight size={17} /></button></div></div></> : <EmptyState title={hasFilters ? 'No matching applications' : 'Your next opportunity starts here'} description={hasFilters ? 'Try adjusting your search or filters.' : 'Add your first application and keep every detail in one place.'} action={hasFilters ? <button className="button button-secondary" onClick={() => { updateSearch(''); setStatus(''); setEmploymentType(''); }}>Clear filters</button> : <button className="button button-primary" onClick={openAdd}><Plus size={15} /> Add an application</button>} />}
    </section>
    {editing && <JobFormModal job={editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); load(); }} />}
    <DetailsModal job={details} onClose={() => setDetails(null)} />
  </div>;
}
