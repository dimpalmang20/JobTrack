import { useCallback, useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { CalendarDays, MapPin, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { errorMessage } from '../services/api.js';
import { STATUSES, STATUS_COLORS } from '../utils/constants.js';
import { formatDate } from '../utils/format.js';
import EmptyState from '../components/EmptyState.jsx';

export default function BoardPage() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [moving, setMoving] = useState(null);
  const [draggedId, setDraggedId] = useState(null);
  const { openAdd } = useOutletContext();
  const load = useCallback(async () => {
    setLoading(true);
    try { const { data } = await api.get('/jobs', { params: { limit: 100 } }); setJobs(data.jobs); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load().catch((error) => toast.error(errorMessage(error))); }, [load]);
  useEffect(() => {
    const refresh = () => load().catch((error) => toast.error(errorMessage(error)));
    window.addEventListener('jobtrack:refresh', refresh);
    return () => window.removeEventListener('jobtrack:refresh', refresh);
  }, [load]);
  const moveJob = async (job, status) => {
    if (!job || job.status === status || moving) return;
    setMoving(job._id);
    const previous = jobs;
    setJobs((current) => current.map((item) => item._id === job._id ? { ...item, status } : item));
    try { await api.patch(`/jobs/${job._id}/status`, { status }); }
    catch (error) { setJobs(previous); toast.error(errorMessage(error)); }
    finally { setMoving(null); setDraggedId(null); }
  };
  return <div className="page-container board-page">
    <section className="page-heading-row"><div><p className="eyebrow">THE BIG PICTURE</p><h1>Application board</h1><p className="page-subtitle">Drag a role to move it through your pipeline.</p></div><button className="button button-primary" onClick={openAdd}><Plus size={17} /> Add application</button></section>
    {loading ? <div className="page-loader"><span className="spinner" />Loading your board…</div> : <div className="kanban-scroll"><div className="kanban-board">{STATUSES.map((status) => {
      const columnJobs = jobs.filter((job) => job.status === status);
      return <section className={`kanban-column ${draggedId ? 'drag-active' : ''}`} key={status} onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); const job = jobs.find((item) => item._id === draggedId); moveJob(job, status); }}>
        <header className="kanban-column-heading"><span className="kanban-dot" style={{ background: STATUS_COLORS[status] }} /><strong>{status}</strong><span className="column-count">{columnJobs.length}</span></header>
        <div className="kanban-cards">{columnJobs.map((job) => <article className={`kanban-card ${draggedId === job._id ? 'card-dragging' : ''}`} key={job._id} draggable onDragStart={() => setDraggedId(job._id)} onDragEnd={() => setDraggedId(null)}>
          <div className="kanban-card-top"><span className="company-avatar">{job.companyName[0]?.toUpperCase()}</span><span className="kanban-card-company">{job.companyName}</span><span className="kanban-card-mark" /></div>
          <h3>{job.jobTitle}</h3>
          {job.location && <span className="kanban-meta"><MapPin size={12} />{job.location}</span>}
          <footer><span className="kanban-type">{job.employmentType}</span>{job.interviewDate && <span className="kanban-meta interview-meta"><CalendarDays size={12} />{formatDate(job.interviewDate, { month: 'short', day: 'numeric' })}</span>}</footer>
        </article>)}
          {!columnJobs.length && <div className="kanban-empty">{jobs.length ? 'Drop an application here' : <EmptyState title=" " description="No applications yet." action={<button className="text-link" onClick={openAdd}><Plus size={14} /> Add one</button>} />}</div>}
        </div>
      </section>;
    })}</div></div>}
  </div>;
}
