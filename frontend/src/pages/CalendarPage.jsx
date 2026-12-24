import { useCallback, useEffect, useMemo, useState } from 'react';
import { addMonths, eachDayOfInterval, endOfMonth, endOfWeek, format, isSameDay, isSameMonth, isToday, startOfMonth, startOfWeek, subMonths } from 'date-fns';
import { ChevronLeft, ChevronRight, Clock3, MapPin } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { errorMessage } from '../services/api.js';
import { formatDate } from '../utils/format.js';
import EmptyState from '../components/EmptyState.jsx';

export default function CalendarPage() {
  const [month, setMonth] = useState(new Date());
  const [jobs, setJobs] = useState([]);
  const [selected, setSelected] = useState(new Date());
  const [loading, setLoading] = useState(true);
  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/jobs', { params: { limit: 100 } });
      setJobs(data.jobs.filter((job) => job.interviewDate));
    } finally { setLoading(false); }
  }, []);
  useEffect(() => { load().catch((error) => toast.error(errorMessage(error))); }, [load]);
  const days = useMemo(() => eachDayOfInterval({
    start: startOfWeek(startOfMonth(month), { weekStartsOn: 1 }),
    end: endOfWeek(endOfMonth(month), { weekStartsOn: 1 })
  }), [month]);
  const interviewsOn = (day) => jobs.filter((job) => isSameDay(new Date(job.interviewDate), day));
  const selectedInterviews = interviewsOn(selected);
  const upcoming = [...jobs].filter((job) => new Date(job.interviewDate) >= new Date(new Date().setHours(0, 0, 0, 0))).sort((a, b) => new Date(a.interviewDate) - new Date(b.interviewDate));

  return <div className="page-container">
    <section className="page-heading-row"><div><p className="eyebrow">MAKE ROOM FOR THE MOMENT</p><h1>Interview calendar</h1><p className="page-subtitle">Every conversation, in one place.</p></div><div className="calendar-month-switch"><button aria-label="Previous month" onClick={() => setMonth((date) => subMonths(date, 1))}><ChevronLeft size={18} /></button><strong>{format(month, 'MMMM yyyy')}</strong><button aria-label="Next month" onClick={() => setMonth((date) => addMonths(date, 1))}><ChevronRight size={18} /></button></div></section>
    <section className="calendar-layout">
      <article className="panel calendar-panel"><div className="calendar-weekdays">{['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => <span key={day}>{day}</span>)}</div><div className="calendar-grid">{days.map((day) => {
        const events = interviewsOn(day);
        return <button key={day.toISOString()} className={`calendar-day ${!isSameMonth(day, month) ? 'outside-month' : ''} ${isToday(day) ? 'today' : ''} ${isSameDay(day, selected) ? 'selected-day' : ''}`} onClick={() => setSelected(day)}><span className="calendar-day-number">{format(day, 'd')}</span>{events.slice(0, 2).map((job) => <span className="calendar-event" key={job._id}>{job.companyName}</span>)}{events.length > 2 && <span className="calendar-more">+{events.length - 2} more</span>}</button>;
      })}</div><div className="calendar-key"><span><i className="today-key" /> Today</span><span><i className="event-key" /> Interview</span></div></article>
      <article className="panel calendar-agenda"><header className="agenda-heading"><div><p className="eyebrow">DAY AT A GLANCE</p><h2>{format(selected, 'EEEE, MMMM d')}</h2></div><span className="agenda-day-count">{selectedInterviews.length}</span></header>
        {loading ? <div className="table-loading"><span className="spinner" />Loading interviews…</div> : selectedInterviews.length ? <div className="agenda-events">{selectedInterviews.map((job) => <div className="agenda-event" key={job._id}><span className="agenda-event-dot" /><div><strong>{job.companyName}</strong><span>{job.jobTitle}</span>{job.location && <small><MapPin size={12} />{job.location}</small>}<small><Clock3 size={12} />{formatDate(job.interviewDate, { hour: 'numeric', minute: '2-digit' })}</small></div></div>)}</div> : <div className="agenda-empty"><div className="interview-empty-icon"><Clock3 size={19} /></div><strong>A little breathing room</strong><span>No interviews on this day.</span></div>}
      </article>
    </section>
    <section className="panel upcoming-panel"><div className="panel-heading"><div><h2>Coming up next</h2><p>Your upcoming conversations</p></div><span className="upcoming-total">{upcoming.length} scheduled</span></div>{upcoming.length ? <div className="upcoming-list">{upcoming.slice(0, 6).map((job) => <div className="upcoming-row" key={job._id}><div className="upcoming-date"><strong>{format(new Date(job.interviewDate), 'd')}</strong><span>{format(new Date(job.interviewDate), 'MMM')}</span></div><div><strong>{job.companyName}</strong><span>{job.jobTitle}</span></div><span className="upcoming-full-date">{formatDate(job.interviewDate, { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}</span></div>)}</div> : <EmptyState title="No interviews on the horizon" description="Add an interview date to an application and we’ll keep it here." />}</section>
  </div>;
}
