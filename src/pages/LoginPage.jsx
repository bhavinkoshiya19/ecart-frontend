import { ArrowUpRight, Eye, EyeOff } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { clearAuthError, signIn } from '../redux/slices/authSlice.js';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const dispatch = useDispatch();
  const { status, error, user } = useSelector((state) => state.auth);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => { if (user) navigate(location.state?.from?.pathname || '/profile', { replace: true }); }, [user, navigate, location.state]);
  useEffect(() => () => dispatch(clearAuthError()), [dispatch]);

  async function submit(event) {
    event.preventDefault();
    const result = await dispatch(signIn({ email, password }));
    if (signIn.fulfilled.match(result)) navigate(location.state?.from?.pathname || '/profile', { replace: true });
  }

  return (
    <section className="auth-page">
      <div className="auth-decoration"><span className="eyebrow">WELCOME TO ECART</span><div className="auth-decoration-mark">e</div><p>Shopping made<br /><em>simple.</em></p><span className="auth-decoration-bottom">YOUR EVERYDAY STORE</span></div>
      <div className="auth-panel"><div className="auth-form-wrap"><span className="eyebrow">WELCOME BACK</span><h1>Good to see<br /><em>you again.</em></h1><p className="auth-intro">{location.state?.from?.pathname === '/checkout' ? 'Sign in to continue to checkout and complete your payment.' : 'Sign in to pick up where you left off.'}</p>
        <form onSubmit={submit} className="auth-form">
          <label className="form-field"><span>Email address</span><input type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} /></label>
          <div className="form-field"><label htmlFor="login-password">Password</label><span className="password-input-wrap"><input id="login-password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} /><button className="password-visibility" type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} aria-controls="login-password" aria-pressed={showPassword} onClick={() => setShowPassword((visible) => !visible)}>{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button></span></div>
          {error && <div className="form-alert">{error}</div>}
          <button className="button button-dark auth-submit" disabled={status === 'loading'}>{status === 'loading' ? 'Signing in…' : 'Sign in'}</button>
        </form>
        <p className="auth-switch">New around here? <Link to="/register">Create an account <ArrowUpRight size={13} /></Link></p>
      </div></div>
    </section>
  );
}
