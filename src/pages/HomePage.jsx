import { ArrowRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { getApiError } from '../services/api.js';
import ProductCard from '../components/ProductCard.jsx';
import { ProductSkeletons } from '../components/Loading.jsx';

export default function HomePage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadFeatured() {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/products', { params: { page: 1, limit: 6 } });
      setProducts(data.products);
    } catch (requestError) {
      setError(getApiError(requestError));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadFeatured(); }, []);

  return (
    <>
      <section className="section home-page">
        <div className="home-heading">
          <span className="eyebrow">DISCOVER SOMETHING GOOD</span>
          <h1>Featured Products</h1>
          <p>Find something you’ll love, picked just for you.</p>
        </div>
        <div className="home-section-link">
          <span className="eyebrow">OUR COLLECTION</span>
          <Link className="text-link" to="/shop">View all products <ArrowRight size={15} /></Link>
        </div>
        {loading ? <ProductSkeletons count={6} /> : error ? (
          <div className="notice notice-error"><p>{error}</p><button className="text-link" onClick={loadFeatured}>Try again <ArrowRight size={15} /></button></div>
        ) : products.length ? (
          <div className="product-grid product-grid-featured">{products.map((product) => <ProductCard key={product._id} product={product} />)}</div>
        ) : (
          <div className="empty-products">
            <div className="empty-products-icon"><ArrowRight size={20} /></div>
            <h2>No products yet</h2>
            <p>Products and their images will appear here once they’re added to the catalog.</p>
          </div>
        )}
      </section>
    </>
  );
}
