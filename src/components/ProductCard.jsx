import { ArrowUpRight, ImageOff, Plus, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { useEffect, useState } from 'react';
import { addToCart } from '../redux/slices/cartSlice.js';
import { addToast } from '../redux/slices/toastSlice.js';
import { formatPrice } from '../utils/format.js';

export default function ProductCard({ product }) {
  const dispatch = useDispatch();
  const [imageUnavailable, setImageUnavailable] = useState(!product.image);

  useEffect(() => {
    setImageUnavailable(!product.image);
  }, [product.image]);

  function addItem() {
    if (product.stock < 1) {
      dispatch(addToast('This piece is currently out of stock.', 'error'));
      return;
    }
    dispatch(addToCart({ product }));
    dispatch(addToast(`${product.name} added to your bag`));
  }

  return (
    <article className="product-card">
      <Link to={`/products/${product._id}`} className="product-image-wrap">
        {imageUnavailable ? (
          <span className="product-image-fallback"><ImageOff size={28} /><span>Image unavailable</span></span>
        ) : (
          <img src={product.image} alt={product.name} loading="lazy" onError={() => setImageUnavailable(true)} />
        )}
        <span className="product-category">{product.category}</span>
        <span className="product-view"><ArrowUpRight size={17} /></span>
      </Link>
      <div className="product-meta">
        <div>
          <Link to={`/products/${product._id}`} className="product-name">{product.name}</Link>
          {product.rating > 0 && <span className="product-rating"><Star size={12} fill="currentColor" /> {product.rating.toFixed(1)}</span>}
          <p className="product-description">{product.description}</p>
        </div>
        <span className="product-price">{formatPrice(product.price)}</span>
      </div>
      <button className="quick-add" onClick={addItem} disabled={product.stock < 1}>
        {product.stock < 1 ? 'Out of stock' : 'Add to cart'} <span><Plus size={15} /></span>
      </button>
    </article>
  );
}
