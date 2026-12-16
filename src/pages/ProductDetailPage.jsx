import { ArrowLeft, Minus, Plus, RotateCcw, ShieldCheck, ShoppingBag, Star, Truck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import api, { getApiError } from '../services/api.js';
import { addToCart } from '../redux/slices/cartSlice.js';
import { addToast } from '../redux/slices/toastSlice.js';
import { formatPrice } from '../utils/format.js';
import { Spinner } from '../components/Loading.jsx';

export default function ProductDetailPage() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');
  const dispatch = useDispatch();

  useEffect(() => {
    let active = true;
    api.get(`/products/${id}`)
      .then(({ data }) => { if (active) { setProduct(data.product); setStatus('idle'); } })
      .catch((requestError) => { if (active) { setError(getApiError(requestError)); setStatus('error'); } });
    return () => { active = false; };
  }, [id]);

  function addItem() {
    dispatch(addToCart({ product, quantity }));
    dispatch(addToast(`${product.name} added to your bag`));
  }

  if (status === 'loading') return <div className="page-loading"><Spinner label="Loading product" /></div>;
  if (error) return <section className="section centered-state"><span className="eyebrow">NOT FOUND</span><h1>We couldn’t find that piece.</h1><p>{error}</p><Link className="button button-dark" to="/shop">Back to the collection</Link></section>;

  return (
    <section className="section product-detail">
      <Link to="/shop" className="back-link"><ArrowLeft size={15} /> Back to collection</Link>
      <div className="detail-layout">
        <div className="detail-image">
          {product.category && <span className="detail-category-badge">{product.category}</span>}
          {product.image ? (
            <img src={product.image} alt={product.name} />
          ) : (
            <ShoppingBag size={42} strokeWidth={1.3} />
          )}
        </div>
        <div className="detail-copy">
          <div className="detail-meta-row">
            <span className="eyebrow">{product.category}</span>
            {product.rating > 0 && (
              <span className="detail-rating">
                <Star size={14} fill="currentColor" />
                <strong>{product.rating.toFixed(1)}</strong>
                <span>Rated</span>
              </span>
            )}
          </div>
          <h1>{product.name}</h1>
          <div className="detail-price-row">
            <p className="detail-price">{formatPrice(product.price)}</p>
            <span className={`stock-pill${product.stock > 0 ? ' is-in' : ' is-out'}`}>
              {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
            </span>
          </div>
          <div className="detail-rule" />
          <p className="detail-description">{product.description}</p>
          {product.stock > 0 && (
            <div className="detail-buy-row">
              <div className="quantity-control">
                <button type="button" aria-label="Decrease quantity" onClick={() => setQuantity(Math.max(1, quantity - 1))}>
                  <Minus size={14} />
                </button>
                <span>{quantity}</span>
                <button type="button" aria-label="Increase quantity" disabled={quantity >= product.stock} onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}>
                  <Plus size={14} />
                </button>
              </div>
              <button type="button" className="detail-add-btn" onClick={addItem}>
                <ShoppingBag size={16} />
                <span>Add to bag — {formatPrice(product.price * quantity)}</span>
              </button>
            </div>
          )}
          <div className="detail-perks">
            <div className="detail-perk"><Truck size={16} /><span>Complimentary shipping over $100</span></div>
            <div className="detail-perk"><RotateCcw size={16} /><span>30-day easy returns</span></div>
            <div className="detail-perk"><ShieldCheck size={16} /><span>Secure, encrypted checkout</span></div>
          </div>
        </div>
      </div>
    </section>
  );
}
