import { ArrowRight, ArrowUpRight, LogOut, Mail, Package, ShieldCheck, ShoppingBag } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { signOut } from '../redux/slices/authSlice.js';
import api, { getApiError } from '../services/api.js';

export default function ProfilePage() {
  const user = useSelector((state) => state.auth.user);
  const [profile, setProfile] = useState(user);
  const [error, setError] = useState('');
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const firstName = profile?.name?.trim().split(/\s+/)[0];
  const initials = profile?.name?.trim().split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0].toUpperCase()).join('') || '?';
  const isAdmin = profile?.role === 'admin';

  useEffect(() => {
    api.get('/auth/profile')
      .then(({ data }) => setProfile(data.user))
      .catch((requestError) => {
        setError(getApiError(requestError));
        if (requestError.response?.status === 401) {
          dispatch(signOut());
          navigate('/login', { replace: true });
        }
      });
  }, [dispatch, navigate]);

  return (
    <section className="section profile-page">
      <div className="page-title">
        <span className="eyebrow">YOUR ACCOUNT</span>
        <h1>Welcome back, <span>{firstName || 'there'}.</span></h1>
        <p>Your account, orders, and shopping—all together.</p>
      </div>
      {error && <div className="notice notice-error">{error}</div>}
      <div className="profile-layout">
        <section className="profile-card">
          <div className="profile-card-header">
            <div className="profile-avatar" aria-hidden="true">{initials}</div>
            <span className={`profile-role-badge${isAdmin ? ' is-admin' : ''}`}><ShieldCheck size={14} /> {isAdmin ? 'Administrator' : 'Customer'}</span>
          </div>
          <div className="profile-card-info">
            <span className="eyebrow">ACCOUNT DETAILS</span>
            <h2>{profile?.name || 'Your account'}</h2>
            <p className="profile-email"><Mail size={16} /> {profile?.email}</p>
          </div>
          <div className="profile-rule" />
          {isAdmin && <Link to="/admin/products" className="profile-link"><span><Package size={18} /> Manage products</span><ArrowRight size={17} /></Link>}
          <Link to="/orders" className="profile-link"><span><ShoppingBag size={18} /> View your orders</span><ArrowRight size={17} /></Link>
          <button className="profile-link profile-signout" onClick={() => { dispatch(signOut()); navigate('/'); }}><span><LogOut size={18} /> Sign out</span><ArrowRight size={17} /></button>
        </section>
        <aside className="profile-note">
          <span className="eyebrow">{isAdmin ? 'STORE DASHBOARD' : 'YOUR NEXT DISCOVERY'}</span>
          <h2>{isAdmin ? <>A great storefront<br /><em>starts here.</em></> : <>Find something<br /><em>to love.</em></>}</h2>
          <p>{isAdmin ? 'Keep your catalog fresh and make it easy for customers to find their next favorite.' : 'Explore the collection and find something that feels just right for you.'}</p>
          <Link className="profile-note-link" to={isAdmin ? '/admin/products' : '/shop'}>
            {isAdmin ? 'Manage your catalog' : 'Explore products'} <ArrowUpRight size={16} />
          </Link>
          <div className="profile-note-mark" aria-hidden="true">e</div>
        </aside>
      </div>
    </section>
  );
}
