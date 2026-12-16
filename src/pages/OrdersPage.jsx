import { ArrowRight, Package } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { getApiError } from '../services/api.js';
import { formatPrice } from '../utils/format.js';
import { Spinner } from '../components/Loading.jsx';

const PAYMENT_LABELS = {
  card: 'Card',
  upi: 'UPI',
  cod: 'Cash on Delivery',
};

function formatItemSummary(items) {
  if (!items.length) return '0 items';
  const first = items[0].name;
  return items.length === 1 ? first : `${first} + ${items.length - 1} more`;
}

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');

  async function loadOrders() {
    setStatus('loading');
    try {
      const { data } = await api.get('/orders');
      setOrders(data.orders);
      setError('');
      setStatus('idle');
    } catch (requestError) {
      setError(getApiError(requestError));
      setStatus('error');
    }
  }

  useEffect(() => { loadOrders(); }, []);

  return (
    <section className="section orders-page">
      <div className="page-title"><span className="eyebrow">THE THINGS YOU CHOSE</span><h1>Your orders<span>.</span></h1><p>A little history of the good things headed your way.</p></div>
      {status === 'loading' ? <Spinner label="Loading orders" /> : error ? <div className="notice notice-error"><p>{error}</p><button className="text-link" onClick={loadOrders}>Try again <ArrowRight size={15} /></button></div> : orders.length ? (
        <div className="orders-list">{orders.map((order) => (
          <Link className="order-card" to={`/orders/${order._id}`} key={order._id}>
            <div className="order-icon"><Package size={20} /></div>
            <div className="order-card-info">
              <span className="eyebrow">ORDER {order._id.slice(-8).toUpperCase()} · {new Date(order.createdAt).toLocaleDateString()}</span>
              <strong>{formatItemSummary(order.items)}</strong>
              <span className="order-card-meta">
                <span className="capitalize">{order.orderStatus}</span>
                <span>·</span>
                <span>{PAYMENT_LABELS[order.paymentMethod] || 'Payment'}: </span>
                <span className={`payment-pill is-${order.paymentStatus}`}>{order.paymentStatus}</span>
              </span>
            </div>
            <div className="order-card-actions">
              <strong className="order-card-total">{formatPrice(order.totalAmount)}</strong>
              <span className="order-view-btn">
                <span>View Order</span>
                <ArrowRight size={14} />
              </span>
            </div>
          </Link>
        ))}</div>
      ) : <div className="empty-collection"><span className="empty-flower">✳</span><h3>No orders, for now.</h3><p>When something good finds its way home, it’ll show up here.</p><Link to="/shop" className="button button-dark">Explore the collection</Link></div>}
    </section>
  );
}
