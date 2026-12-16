import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { clearAuthError, signUp } from '../redux/slices/authSlice.js';

export default function RegisterPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const dispatch = useDispatch();
  const { status, error, user } = useSelector((state) => state.auth);
  const navigate = useNavigate();

  useEffect(() => { if (user) navigate('/profile', { replace: true }); }, [user, navigate]);
  useEffect(() => () => dispatch(clearAuthError()), [dispatch]);

  async function submit(event) {
    event.preventDefault();
    const result = await dispatch(signUp({ name, email, password }));
    if (signUp.fulfilled.match(result)) navigate('/profile', { replace: true });
  }

  return (
    <section className="auth-page">
      <div className="auth-decoration register-decoration"><span className="eyebrow">WELCOME TO ECART</span><div className="auth-decoration-mark">e</div><p>Discover your next<br /><em>favorite thing.</em></p><span className="auth-decoration-bottom">YOUR EVERYDAY STORE</span></div>
      <div className="auth-panel"><div className="auth-form-wrap"><span className="eyebrow">COME ON IN</span><h1>Let’s make<br /><em>it personal.</em></h1><p className="auth-intro">Create an account. Your next favorite thing is waiting.</p>
        <form onSubmit={submit} className="auth-form">
          <label className="form-field"><span>Your name</span><input autoComplete="name" required minLength="2" value={name} onChange={(event) => setName(event.target.value)} /></label>
          <label className="form-field"><span>Email address</span><input type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} /></label>
          <label className="form-field"><span>Password <small>8 characters or more</small></span><input type="password" autoComplete="new-password" required minLength="8" value={password} onChange={(event) => setPassword(event.target.value)} /></label>
          {error && <div className="form-alert">{error}</div>}
          <button className="button button-dark auth-submit" disabled={status === 'loading'}>{status === 'loading' ? 'Creating your account…' : <>Create account <ArrowRight size={16} /></>}</button>
        </form>
        <p className="auth-switch">Already have an account? <Link to="/login">Sign in <ArrowUpRight size={13} /></Link></p>
      </div></div>
    </section>
  );
}
