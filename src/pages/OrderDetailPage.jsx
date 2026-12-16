import { ArrowLeft, ArrowRight, CreditCard, MapPin, PackageCheck, ShoppingBag } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api, { getApiError } from '../services/api.js';
import { formatPrice } from '../utils/format.js';
import { Spinner } from '../components/Loading.jsx';

function formatPaymentMethod(order) {
  if (order.paymentMethod === 'card') {
    return order.paymentDetails?.cardLast4 ? `Card •••• ${order.paymentDetails.cardLast4}` : 'Credit / Debit Card';
  }
  if (order.paymentMethod === 'upi') {
    return order.paymentDetails?.upiId ? `UPI (${order.paymentDetails.upiId})` : 'UPI';
  }
  return 'Cash on Delivery';
}

export default function OrderDetailPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get(`/orders/${id}`)
      .then(({ data }) => setOrder(data.order))
      .catch((requestError) => setError(getApiError(requestError)));
  }, [id]);

  if (error) return <section className="section centered-state"><span className="eyebrow">ORDER</span><h1>We couldn’t find this order.</h1><p>{error}</p><Link className="button button-dark" to="/orders">Back to your orders</Link></section>;
  if (!order) return <div className="page-loading"><Spinner label="Loading order" /></div>;

  const totalItems = order.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <section className="section order-detail-page">
      <Link to="/orders" className="back-link"><ArrowLeft size={15} /> All orders</Link>

      <div className="order-confirmation">
        <div className="confirmation-icon"><PackageCheck size={26} /></div>
        <div className="order-confirmation-meta">
          <span className="eyebrow">ORDER #{order._id.slice(-8).toUpperCase()}</span>
          <span className="order-date-pill">{new Date(order.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
        </div>
        <h1>It’s on its <em>way.</em></h1>
        <p>Thank you for your order. We’ve received it and will keep you updated as it moves.</p>
      </div>

      <div className="order-detail-layout">
        <div className="order-detail-main">
          <div className="order-detail-card">
            <div className="order-card-head">
              <span className="eyebrow">ITEMS ORDERED</span>
              <span className="cart-item-count">{totalItems} {totalItems === 1 ? 'item' : 'items'}</span>
            </div>
            <div className="order-detail-items">
              {order.items.map((item) => (
                <div className="order-detail-line" key={item.product}>
                  <Link to={`/products/${item.product}`} className="order-detail-thumb">
                    {item.image ? <img src={item.image} alt={item.name} /> : <ShoppingBag size={18} />}
                  </Link>
                  <div className="order-detail-item-info">
                    <Link to={`/products/${item.product}`}><strong>{item.name}</strong></Link>
                    <span>{formatPrice(item.price)} × {item.quantity}</span>
                  </div>
                  <b className="order-detail-line-total">{formatPrice(item.price * item.quantity)}</b>
                </div>
              ))}
            </div>
          </div>

          <div className="order-detail-actions">
            <Link to="/orders" className="order-action-primary">
              <span>View all orders</span>
              <ArrowRight size={15} />
            </Link>
            <Link to="/shop" className="order-action-secondary">
              <span>Continue shopping</span>
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>

        <aside className="order-detail-sidebar">
          <div className="order-detail-card">
            <div className="order-sidebar-title">
              <MapPin size={15} />
              <span className="eyebrow">DELIVERING TO</span>
            </div>
            <div className="order-address-block">
              <strong>{order.shippingAddress.fullName}</strong>
              <span>{order.shippingAddress.address}</span>
              <span>{order.shippingAddress.city}, {order.shippingAddress.postalCode}</span>
              <span>{order.shippingAddress.country}</span>
            </div>
          </div>

          <div className="order-detail-card">
            <div className="order-sidebar-title">
              <CreditCard size={15} />
              <span className="eyebrow">PAYMENT & SUMMARY</span>
            </div>
            <div className="summary-row"><span>Order status</span><strong className="capitalize">{order.orderStatus}</strong></div>
            <div className="summary-row"><span>Payment method</span><strong>{formatPaymentMethod(order)}</strong></div>
            <div className="summary-row"><span>Payment status</span><span className={`payment-pill is-${order.paymentStatus}`}>{order.paymentStatus}</span></div>
            {order.paymentDetails?.transactionId && <div className="summary-row"><span>Transaction ID</span><strong className="mono-text">{order.paymentDetails.transactionId}</strong></div>}
            <div className="detail-rule" />
            <div className="summary-total"><span>Total</span><strong>{formatPrice(order.totalAmount)}</strong></div>
          </div>
        </aside>
      </div>
    </section>
  );
}
