import { useState } from 'react';
import { Camera, Check, Mail, UserRound } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext.jsx';
import api, { errorMessage } from '../services/api.js';
import { initials } from '../utils/format.js';

export default function ProfilePage() {
  const { user, setUser } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [saving, setSaving] = useState(false);
  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.put('/users/profile', { name, email });
      setUser(data.user);
      toast.success('Profile updated');
    } catch (error) { toast.error(errorMessage(error)); }
    finally { setSaving(false); }
  };
  return <div className="page-container profile-page">
    <section className="page-heading-row"><div><p className="eyebrow">THE PERSON BEHIND THE PLAN</p><h1>Your profile</h1><p className="page-subtitle">A little about you and your JobTrack workspace.</p></div></section>
    <section className="profile-layout"><article className="panel profile-card"><div className="profile-cover"><div className="profile-cover-orb" /></div><div className="profile-avatar-wrap"><div className="profile-avatar">{initials(user?.name)}</div><button title="Profile photo (coming soon)" className="profile-camera" aria-label="Profile photo coming soon"><Camera size={14} /></button></div><h2>{user?.name}</h2><p>{user?.email}</p><span className="profile-member"><span /> Active member</span><div className="profile-card-note"><Check size={15} /> Your job search is private to you.</div></article>
      <article className="panel profile-edit-panel"><div className="panel-heading"><div><h2>Personal information</h2><p>Make sure we know how to reach you.</p></div></div><form onSubmit={save} className="profile-form"><label className="form-field"><span>Full name</span><div className="input-icon-wrap"><UserRound size={16} /><input value={name} onChange={(event) => setName(event.target.value)} maxLength={80} required /></div></label><label className="form-field"><span>Email address</span><div className="input-icon-wrap"><Mail size={16} /><input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required /></div><small className="field-note">Your email is used to sign in to JobTrack.</small></label><div className="profile-save-row"><button className="button button-primary" disabled={saving}>{saving ? 'Saving…' : 'Save changes'}</button></div></form></article>
    </section>
  </div>;
}
