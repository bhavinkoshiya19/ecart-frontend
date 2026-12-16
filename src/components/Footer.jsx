import { ArrowUpRight, Mail, ShoppingBag } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-main">
        <div className="footer-brand-block">
          <Link to="/" className="brand footer-brand"><span className="brand-mark"><ShoppingBag size={17} /></span><span>eCart</span></Link>
          <p>Everyday finds, easy browsing, and a smoother way to shop.</p>
          <Link to="/shop" className="footer-shop-link">Explore the shop <ArrowUpRight size={15} /></Link>
        </div>
        <nav className="footer-links" aria-label="Shop">
          <span className="eyebrow">SHOP</span>
          <Link to="/shop">Shop all</Link>
          <Link to="/cart">Your cart</Link>
          <Link to="/">Featured products</Link>
        </nav>
        <nav className="footer-links" aria-label="Your account">
          <span className="eyebrow">YOUR ACCOUNT</span>
          <Link to="/profile">Profile</Link>
          <Link to="/orders">Order history</Link>
          <Link to="/login">Sign in</Link>
        </nav>
        <div className="footer-note">
          <span className="eyebrow">NEED A HAND?</span>
          <p>Questions about an order or a product? Get in touch with us.</p>
          <a href="mailto:hello@ecart.example"><Mail size={15} /> Contact eCart <ArrowUpRight size={14} /></a>
        </div>
      </div>
      <div className="footer-bottom"><span>© {new Date().getFullYear()} eCart</span><span>Shopping made simple, every day.</span></div>
    </footer>
  );
}
