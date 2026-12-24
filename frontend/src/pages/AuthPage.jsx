import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ArrowRight, Activity, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext.jsx';
import { errorMessage } from '../services/api.js';

export default function AuthPage({ mode }) {
  const isRegister = mode === 'register';
  const { user, signIn, signUp } = useAuth();
  const navigate = useNavigate();
  const [values, setValues] = useState({ name: '', email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  if (user) return <Navigate to="/" replace />;

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    try {
      if (isRegister) await signUp(values);
      else await signIn({ email: values.email, password: values.password });
      toast.success(isRegister ? 'Your workspace is ready' : 'Welcome back');
      navigate('/', { replace: true });
    } catch (error) {
      toast.error(errorMessage(error));
    } finally { setBusy(false); }
  };
  const update = (event) => setValues((current) => ({ ...current, [event.target.name]: event.target.value }));

  return <div className="auth-page">
    <div className="auth-visual">
      <Link to="/login" className="auth-brand"><span className="brand-mark"><Activity size={19} strokeWidth={2.7} /></span> jobtrack<span className="brand-period">.</span></Link>
      <div className="auth-story"><span className="auth-kicker"><span /> YOUR NEXT CHAPTER STARTS HERE</span><h1>Make every<br />application <em>count.</em></h1><p>A calmer way to keep track of the opportunities that move your career forward.</p>
        <div className="auth-preview"><div className="preview-top"><span>YOUR CAREER, AT A GLANCE</span><strong>IN MOTION</strong></div><div className="preview-bars">{[31, 48, 39, 67, 55, 82, 61, 93, 74, 100, 70, 88].map((height, index) => <span key={index} style={{ height: `${height}%`, opacity: index === 9 ? 1 : .28 + index * .035 }} />)}</div><div className="preview-labels"><span>ONE STEP</span><span>AT A TIME</span><span>FORWARD</span></div></div>
      </div>
      <div className="auth-footer"><span>Built for the next step in your career.</span><span>Thoughtful by design <b>✳</b></span></div>
      <div className="auth-orb auth-orb-one" /><div className="auth-orb auth-orb-two" />
    </div>
    <div className="auth-panel"><div className="auth-form-wrap">
      <div className="auth-mobile-brand"><span className="brand-mark"><Activity size={18} /></span> jobtrack<span>.</span></div>
      <div className="auth-heading"><span className="eyebrow">{isRegister ? 'START YOUR JOURNEY' : 'WELCOME BACK'}</span><h2>{isRegister ? 'Create your account' : 'Good to see you again.'}</h2><p>{isRegister ? 'Your job search, organized from day one.' : 'Pick up right where you left off.'}</p></div>
      <form className="auth-form" onSubmit={submit}>
        {isRegister && <label className="form-field"><span>Full name</span><input name="name" value={values.name} onChange={update} placeholder="Alex Morgan" autoComplete="name" maxLength={80} required /></label>}
        <label className="form-field"><span>Email address</span><input name="email" type="email" value={values.email} onChange={update} placeholder="you@example.com" autoComplete="email" required /></label>
        <label className="form-field"><span>Password</span><div className="password-input"><input name="password" type={showPassword ? 'text' : 'password'} value={values.password} onChange={update} placeholder={isRegister ? 'At least 8 characters' : 'Enter your password'} autoComplete={isRegister ? 'new-password' : 'current-password'} minLength={isRegister ? 8 : undefined} required /><button type="button" aria-label="Toggle password visibility" onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div></label>
        <button className="button button-primary auth-submit" type="submit" disabled={busy}>{busy ? 'Please wait…' : isRegister ? 'Create account' : 'Sign in'}{!busy && <ArrowRight size={17} />}</button>
      </form>
      <p className="auth-switch">{isRegister ? 'Already have an account?' : 'New to JobTrack?'} <Link to={isRegister ? '/login' : '/register'}>{isRegister ? 'Sign in' : 'Create an account'}</Link></p>
      <div className="auth-secure"><ShieldCheck size={15} /> Your data is encrypted and only visible to you.</div>
    </div></div>
  </div>;
}
