import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { errorMessage } from '../services/api.js';
import { EMPLOYMENT_TYPES, STATUSES, WORK_MODES } from '../utils/constants.js';

const blank = {
  companyName: '', jobTitle: '', description: '', location: '',
  employmentType: 'Full-time', workMode: 'Hybrid', salary: '',
  applicationDate: new Date().toISOString().slice(0, 10), source: '',
  status: 'Applied', interviewDate: '', jobUrl: '', notes: ''
};

function dateInput(value) {
  return value ? new Date(value).toISOString().slice(0, 10) : '';
}

export default function JobFormModal({ job, onClose, onSaved }) {
  const [form, setForm] = useState(blank);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (job) setForm({ ...blank, ...job, applicationDate: dateInput(job.applicationDate), interviewDate: dateInput(job.interviewDate) });
  }, [job]);

  const change = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, interviewDate: form.interviewDate || null, jobUrl: form.jobUrl || '' };
      if (job?._id) await api.put(`/jobs/${job._id}`, payload);
      else await api.post('/jobs', payload);
      toast.success(job ? 'Application updated' : 'Application added');
      onSaved();
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setSaving(false);
    }
  };
  const field = (label, name, props = {}) => <label className="form-field">
    <span>{label}{props.required && <b className="required-mark"> *</b>}</span>
    <input name={name} value={form[name] ?? ''} onChange={change} {...props} />
  </label>;
  const select = (label, name, options) => <label className="form-field">
    <span>{label}</span>
    <select name={name} value={form[name]} onChange={change}>{options.map((option) => <option key={option}>{option}</option>)}</select>
  </label>;

  return <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
    <section className="modal-card job-form-modal" role="dialog" aria-modal="true" aria-labelledby="job-form-title">
      <header className="modal-heading">
        <div><p className="eyebrow">{job ? 'KEEP IT UP TO DATE' : 'A NEW OPPORTUNITY'}</p><h2 id="job-form-title">{job ? 'Edit application' : 'Add an application'}</h2></div>
        <button className="icon-button" aria-label="Close dialog" onClick={onClose}><X size={19} /></button>
      </header>
      <form onSubmit={submit}>
        <div className="form-grid">
          {field('Company name', 'companyName', { required: true, maxLength: 120, placeholder: 'e.g. Linear' })}
          {field('Job title', 'jobTitle', { required: true, maxLength: 120, placeholder: 'e.g. Product designer' })}
          {field('Location', 'location', { placeholder: 'City or region' })}
          {select('Employment type', 'employmentType', EMPLOYMENT_TYPES)}
          {select('Work mode', 'workMode', WORK_MODES)}
          {field('Salary or stipend', 'salary', { placeholder: 'e.g. $80k–$100k' })}
          {field('Application date', 'applicationDate', { type: 'date', required: true })}
          {select('Application status', 'status', STATUSES)}
          {field('Application source', 'source', { placeholder: 'LinkedIn, referral…' })}
          {field('Interview date', 'interviewDate', { type: 'date' })}
          {field('Job URL', 'jobUrl', { type: 'url', placeholder: 'https://…' })}
          <label className="form-field full-field"><span>Job description</span><textarea name="description" rows="3" maxLength="10000" value={form.description} onChange={change} placeholder="What caught your eye about this role?" /></label>
          <label className="form-field full-field"><span>Personal notes</span><textarea name="notes" rows="3" maxLength="5000" value={form.notes} onChange={change} placeholder="Follow-ups, people to contact, things to prepare…" /></label>
        </div>
        <div className="modal-actions"><button type="button" className="button button-quiet" onClick={onClose}>Cancel</button><button type="submit" className="button button-primary" disabled={saving}>{saving ? 'Saving…' : job ? 'Save changes' : 'Add application'}</button></div>
      </form>
    </section>
  </div>;
}
