import { ArrowRight, Menu, Search, ShoppingBag, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { signOut } from '../redux/slices/authSlice.js';

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const user = useSelector((state) => state.auth.user);
  const cartCount = useSelector((state) =>
    state.cart.items.reduce((total, item) => total + item.quantity, 0)
  );
  const dispatch = useDispatch();
  const location = useLocation();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');

  useEffect(() => {
    setSearch(new URLSearchParams(location.search).get('search') || '');
  }, [location.search]);

  function logout() {
    dispatch(signOut());
    setMenuOpen(false);
    navigate('/');
  }

  function submitSearch(event) {
    event.preventDefault();
    const query = search.trim();
    navigate(query ? `/shop?search=${encodeURIComponent(query)}` : '/shop');
    setMenuOpen(false);
  }

  return (
    <header className="site-header">
      <nav className="nav-shell">
        <button className="mobile-menu icon-button" aria-label="Toggle navigation" onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
        <Link to="/" className="brand" aria-label="eCart home">
          <span className="brand-mark"><ShoppingBag size={18} strokeWidth={2} /></span>
          <span>eCart</span>
        </Link>
        <form className="nav-search" role="search" onSubmit={submitSearch}>
          <Search size={17} aria-hidden="true" />
          <input
            type="search"
            aria-label="Search products"
            placeholder="Search products"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <button type="submit" aria-label="Submit product search"><ArrowRight size={16} /></button>
        </form>
        <div className={`nav-links ${menuOpen ? 'is-open' : ''}`}>
          <NavLink to="/" onClick={() => setMenuOpen(false)}>Home</NavLink>
          <NavLink to="/shop" onClick={() => setMenuOpen(false)}>Products</NavLink>
          {user?.role === 'admin' && <NavLink to="/admin/products" onClick={() => setMenuOpen(false)}>Manage products</NavLink>}
          {user ? (
            <>
              <NavLink to="/orders" onClick={() => setMenuOpen(false)}>Orders</NavLink>
              <NavLink to="/profile" onClick={() => setMenuOpen(false)}>Hello, {user.name.split(' ')[0]}</NavLink>
              <button className="nav-text-button" onClick={logout}>Sign out</button>
            </>
          ) : (
            <NavLink to="/login" onClick={() => setMenuOpen(false)}>Sign in</NavLink>
          )}
        </div>
        <Link to="/cart" className="cart-link" aria-label={`Cart with ${cartCount} items`}>
          <ShoppingBag size={20} strokeWidth={1.8} />
          <span className="cart-count">{cartCount}</span>
        </Link>
      </nav>
    </header>
  );
}
