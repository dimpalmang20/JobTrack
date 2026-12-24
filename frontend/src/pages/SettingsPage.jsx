import { useState } from 'react';
import { Download, KeyRound, LogOut, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import api, { errorMessage } from '../services/api.js';

export default function SettingsPage() {
  const [password, setPassword] = useState({ currentPassword: '', newPassword: '' });
  const [saving, setSaving] = useState(false);
  const [exporting, setExporting] = useState(false);
  const { signOut } = useAuth();
  const navigate = useNavigate();
  const change = (event) => setPassword((current) => ({ ...current, [event.target.name]: event.target.value }));
  const updatePassword = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.patch('/users/change-password', password);
      toast.success(data.message);
      setPassword({ currentPassword: '', newPassword: '' });
    } catch (error) { toast.error(errorMessage(error)); }
    finally { setSaving(false); }
  };
  const exportData = async () => {
    setExporting(true);
    try {
      const { data: firstPage } = await api.get('/jobs', { params: { limit: 100, page: 1 } });
      const remainingPages = await Promise.all(
        Array.from({ length: Math.max(0, firstPage.pagination.pages - 1) }, (_, index) =>
          api.get('/jobs', { params: { limit: 100, page: index + 2 } })
        )
      );
      const applications = [
        ...firstPage.jobs,
        ...remainingPages.flatMap((response) => response.data.jobs)
      ];
      const blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), applications }, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = 'jobtrack-applications.json';
      anchor.click();
      URL.revokeObjectURL(url);
      toast.success('Your application data is ready');
    } catch (error) { toast.error(errorMessage(error)); }
    finally { setExporting(false); }
  };
  const logout = () => { signOut(); navigate('/login'); };
  return <div className="page-container">
    <section className="page-heading-row"><div><p className="eyebrow">YOUR SPACE, YOUR WAY</p><h1>Settings</h1><p className="page-subtitle">Keep your account secure and your data close.</p></div></section>
    <div className="settings-stack">
      <section className="panel settings-section"><div className="settings-section-icon"><ShieldCheck size={19} /></div><div className="settings-section-content"><div className="settings-section-heading"><div><h2>Security</h2><p>Change your password to keep your account protected.</p></div></div><form className="password-form" onSubmit={updatePassword}><label className="form-field"><span>Current password</span><input type="password" name="currentPassword" autoComplete="current-password" value={password.currentPassword} onChange={change} required /></label><label className="form-field"><span>New password</span><input type="password" name="newPassword" autoComplete="new-password" value={password.newPassword} onChange={change} minLength={8} required /><small className="field-note">Use at least 8 characters.</small></label><button className="button button-primary" disabled={saving}>{saving ? 'Updating…' : <><KeyRound size={15} /> Update password</>}</button></form></div></section>
      <section className="panel settings-section"><div className="settings-section-icon export-icon"><Download size={19} /></div><div className="settings-section-content"><div className="settings-section-heading"><div><h2>Your data</h2><p>Take a copy of your applications with you.</p></div><button className="button button-secondary" onClick={exportData} disabled={exporting}>{exporting ? 'Preparing…' : <><Download size={15} /> Export JSON</>}</button></div><p className="settings-detail">Your export includes the applications currently available in your workspace.</p></div></section>
      <section className="panel settings-section settings-danger"><div className="settings-section-icon logout-setting"><LogOut size={18} /></div><div className="settings-section-content"><div className="settings-section-heading"><div><h2>Sign out</h2><p>Sign out of JobTrack on this device.</p></div><button className="button button-danger" onClick={logout}>Sign out <LogOut size={15} /></button></div></div></section>
    </div>
  </div>;
}
