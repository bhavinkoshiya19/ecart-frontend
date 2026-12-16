import { ArrowLeft, ArrowRight, Banknote, CreditCard, LockKeyhole, Smartphone } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { clearCart } from '../redux/slices/cartSlice.js';
import { addToast } from '../redux/slices/toastSlice.js';
import api, { getApiError } from '../services/api.js';
import { formatPrice } from '../utils/format.js';

const initialAddress = { fullName: '', address: '', city: '', postalCode: '', country: '' };
const initialPayment = { cardHolder: '', cardNumber: '', expiry: '', cvv: '', upiId: '' };

const PAYMENT_OPTIONS = [
  { id: 'card', label: 'Credit / Debit Card', note: 'Visa, Mastercard, RuPay', Icon: CreditCard },
  { id: 'upi', label: 'UPI', note: 'Instant bank transfer', Icon: Smartphone },
  { id: 'cod', label: 'Cash on Delivery', note: 'Pay when delivered', Icon: Banknote },
];

function formatCardNumber(value) {
  return value.replace(/\D/g, '').slice(0, 19).replace(/(.{4})/g, '$1 ').trim();
}

function formatExpiry(value) {
  const digits = value.replace(/\D/g, '').slice(0, 4);
  return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
}

export default function CheckoutPage() {
  const user = useSelector((state) => state.auth.user);
  const [address, setAddress] = useState({ ...initialAddress, fullName: user?.name || '' });
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [payment, setPayment] = useState({ ...initialPayment, cardHolder: user?.name || '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const items = useSelector((state) => state.cart.items);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const total = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  function buildPaymentPayload() {
    if (paymentMethod === 'card') {
      return {
        cardHolder: payment.cardHolder.trim(),
        cardNumber: payment.cardNumber.replace(/\s+/g, ''),
        expiry: payment.expiry.trim(),
        cvv: payment.cvv.trim(),
      };
    }
    if (paymentMethod === 'upi') {
      return { upiId: payment.upiId.trim() };
    }
    return undefined;
  }

  async function submitOrder(event) {
    event.preventDefault();
    if (!items.length) return;
    setSubmitting(true);
    setError('');
    try {
      await api.delete('/cart');
      for (const item of items) {
        await api.post('/cart', { productId: item.product._id, quantity: item.quantity });
      }
      const payload = {
        shippingAddress: address,
        paymentMethod,
        ...(paymentMethod !== 'cod' ? { paymentDetails: buildPaymentPayload() } : {}),
      };
      const { data } = await api.post('/orders', payload);
      dispatch(clearCart());
      dispatch(
        addToast(
          paymentMethod === 'cod'
            ? 'Order confirmed! Pay on delivery.'
            : 'Payment successful! Your order is confirmed.'
        )
      );
      navigate(`/orders/${data.order._id}`);
    } catch (requestError) {
      setError(getApiError(requestError));
    } finally {
      setSubmitting(false);
    }
  }

  if (!items.length) {
    return <section className="section centered-state"><span className="eyebrow">CHECKOUT</span><h1>Your bag is taking a breather.</h1><p>Add something you love before checking out.</p><Link className="button button-dark" to="/shop">Explore the collection</Link></section>;
  }

  return (
    <section className="section checkout-page">
      <Link to="/cart" className="back-link"><ArrowLeft size={15} /> Back to your bag</Link>
      <div className="checkout-heading"><div><span className="eyebrow">THE FINAL DETAILS</span><h1>Make it <em>yours.</em></h1><p>We’ll send the order details to {user.email}.</p></div><div className="checkout-step">01 SHIPPING <span>—</span> 02 PAYMENT</div></div>
      <div className="checkout-layout">
        <form className="checkout-form" onSubmit={submitOrder}>
          <div className="form-section-title"><span>01</span><div><h2>Where should it go?</h2><p>We’ll take good care of it on the way.</p></div></div>
          <div className="form-grid">
            <label className="form-field full"><span>Full name</span><input required autoComplete="name" value={address.fullName} onChange={(event) => setAddress({ ...address, fullName: event.target.value })} /></label>
            <label className="form-field full"><span>Street address</span><input required autoComplete="street-address" value={address.address} onChange={(event) => setAddress({ ...address, address: event.target.value })} /></label>
            <label className="form-field"><span>City</span><input required autoComplete="address-level2" value={address.city} onChange={(event) => setAddress({ ...address, city: event.target.value })} /></label>
            <label className="form-field"><span>Postal code</span><input required autoComplete="postal-code" value={address.postalCode} onChange={(event) => setAddress({ ...address, postalCode: event.target.value })} /></label>
            <label className="form-field full"><span>Country</span><input required autoComplete="country-name" value={address.country} onChange={(event) => setAddress({ ...address, country: event.target.value })} /></label>
          </div>

          <div className="form-section-title checkout-payment-title"><span>02</span><div><h2>How would you like to pay?</h2><p>Choose your preferred payment method below.</p></div></div>
          <div className="payment-methods" role="radiogroup" aria-label="Payment method">
            {PAYMENT_OPTIONS.map(({ id, label, note, Icon }) => (
              <button
                type="button"
                key={id}
                role="radio"
                aria-checked={paymentMethod === id}
                className={`payment-method-card${paymentMethod === id ? ' is-selected' : ''}`}
                onClick={() => { setPaymentMethod(id); setError(''); }}
              >
                <span className="payment-method-icon"><Icon size={18} /></span>
                <span className="payment-method-text">
                  <strong>{label}</strong>
                  <small>{note}</small>
                </span>
              </button>
            ))}
          </div>

          {paymentMethod === 'card' && (
            <div className="form-grid payment-fields">
              <label className="form-field full">
                <span>Cardholder name</span>
                <input required placeholder="Name on card" autoComplete="cc-name" value={payment.cardHolder} onChange={(event) => setPayment({ ...payment, cardHolder: event.target.value })} />
              </label>
              <label className="form-field full">
                <span>Card number</span>
                <input required inputMode="numeric" placeholder="1234 5678 9012 3456" autoComplete="cc-number" value={payment.cardNumber} onChange={(event) => setPayment({ ...payment, cardNumber: formatCardNumber(event.target.value) })} />
              </label>
              <label className="form-field">
                <span>Expiry <small>MM/YY</small></span>
                <input required inputMode="numeric" placeholder="MM/YY" autoComplete="cc-exp" value={payment.expiry} onChange={(event) => setPayment({ ...payment, expiry: formatExpiry(event.target.value) })} />
              </label>
              <label className="form-field">
                <span>CVV</span>
                <input required inputMode="numeric" type="password" placeholder="123" autoComplete="cc-csc" value={payment.cvv} onChange={(event) => setPayment({ ...payment, cvv: event.target.value.replace(/\D/g, '').slice(0, 4) })} />
              </label>
            </div>
          )}

          {paymentMethod === 'upi' && (
            <div className="form-grid payment-fields">
              <label className="form-field full">
                <span>UPI ID</span>
                <input required placeholder="yourname@upi" value={payment.upiId} onChange={(event) => setPayment({ ...payment, upiId: event.target.value })} />
              </label>
            </div>
          )}

          {paymentMethod === 'cod' && (
            <div className="payment-cod-note">
              Pay in cash or via UPI to the delivery partner when your order arrives.
            </div>
          )}

          {error && <div className="form-alert">{error}</div>}
          <button className="button button-dark checkout-submit" disabled={submitting}>
            {submitting
              ? paymentMethod === 'cod' ? 'Confirming order…' : 'Processing payment…'
              : <>{paymentMethod === 'cod' ? 'Confirm order' : `Confirm & Pay ${formatPrice(total)}`} <ArrowRight size={16} /></>}
          </button>
          <p className="checkout-disclaimer">
            <LockKeyhole size={13} />
            {paymentMethod === 'cod'
              ? 'Payment will be collected upon delivery.'
              : 'Encrypted checkout. Payment is processed immediately upon confirmation.'}
          </p>
        </form>
        <aside className="checkout-summary"><span className="eyebrow">IN YOUR BAG</span><div className="checkout-lines">{items.map(({ product, quantity }) => <div key={product._id} className="checkout-line"><div className="checkout-thumb">{product.image && <img src={product.image} alt="" />}</div><div><strong>{product.name}</strong><span>Qty {quantity}</span></div><b>{formatPrice(product.price * quantity)}</b></div>)}</div><div className="summary-row"><span>Subtotal</span><strong>{formatPrice(total)}</strong></div><div className="summary-row"><span>Shipping</span><span>{total >= 100 ? 'Complimentary' : 'Calculated'}</span></div><div className="summary-total"><span>Total</span><strong>{formatPrice(total)}</strong></div></aside>
      </div>
    </section>
  );
}
