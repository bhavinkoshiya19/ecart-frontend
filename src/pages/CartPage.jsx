import { ArrowLeft, ArrowRight, Minus, Plus, ShieldCheck, ShoppingBag, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { removeFromCart, setQuantity } from '../redux/slices/cartSlice.js';
import { formatPrice } from '../utils/format.js';

export default function CartPage() {
  const items = useSelector((state) => state.cart.items);
  const user = useSelector((state) => state.auth.user);
  const dispatch = useDispatch();
  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const freeShipping = subtotal >= 100;

  return (
    <section className="section cart-page">
      <div className="cart-heading">
        <div>
          <span className="eyebrow">SHOPPING CART</span>
          <h1>Your Cart</h1>
        </div>
        {items.length > 0 && (
          <span className="cart-item-count">
            {totalCount} {totalCount === 1 ? 'item' : 'items'}
          </span>
        )}
      </div>

      {!items.length ? (
        <div className="empty-cart">
          <div className="empty-cart-icon" aria-hidden="true">
            <ShoppingBag size={28} strokeWidth={1.7} />
          </div>
          <h2>Your cart is empty</h2>
          <p>Looks like you haven’t added any products yet. Explore our catalog to find something you’ll love.</p>
          <Link to="/shop" className="button button-dark empty-cart-btn">
            <span>Browse products</span>
            <ArrowRight size={15} />
          </Link>
        </div>
      ) : (
        <div className="cart-layout">
          <div className="cart-items-col">
            <div className="cart-items-card">
              <div className="cart-table-head">
                <span>Product</span>
                <span>Quantity</span>
                <span>Total</span>
              </div>
              {items.map(({ product, quantity }) => (
                <article className="cart-item" key={product._id}>
                  <Link to={`/products/${product._id}`} className="cart-item-image">
                    {product.image ? (
                      <img src={product.image} alt={product.name} />
                    ) : (
                      <ShoppingBag size={20} strokeWidth={1.5} />
                    )}
                  </Link>
                  <div className="cart-item-main">
                    <Link to={`/products/${product._id}`} className="cart-item-name">
                      {product.name}
                    </Link>
                    <div className="cart-item-meta">
                      {product.category && <span className="cart-item-category">{product.category}</span>}
                      <span className="cart-item-unit">{formatPrice(product.price)} each</span>
                    </div>
                    <button
                      type="button"
                      className="remove-item"
                      onClick={() => dispatch(removeFromCart(product._id))}
                    >
                      <Trash2 size={13} aria-hidden="true" />
                      <span>Remove</span>
                    </button>
                  </div>
                  <div className="quantity-control">
                    <button
                      type="button"
                      aria-label={`Decrease ${product.name} quantity`}
                      onClick={() => dispatch(setQuantity({ productId: product._id, quantity: quantity - 1 }))}
                    >
                      <Minus size={13} />
                    </button>
                    <span>{quantity}</span>
                    <button
                      type="button"
                      aria-label={`Increase ${product.name} quantity`}
                      disabled={quantity >= product.stock}
                      onClick={() => dispatch(setQuantity({ productId: product._id, quantity: quantity + 1 }))}
                    >
                      <Plus size={13} />
                    </button>
                  </div>
                  <strong className="cart-line-total">{formatPrice(product.price * quantity)}</strong>
                </article>
              ))}
            </div>
            <Link to="/shop" className="cart-continue">
              <ArrowLeft size={14} aria-hidden="true" />
              <span>Continue shopping</span>
            </Link>
          </div>

          <aside className="order-summary">
            <span className="eyebrow">ORDER SUMMARY</span>
            <h2>Summary</h2>
            <div className="summary-row">
              <span>Subtotal ({totalCount} {totalCount === 1 ? 'item' : 'items'})</span>
              <strong>{formatPrice(subtotal)}</strong>
            </div>
            <div className="summary-row">
              <span>Shipping</span>
              {freeShipping ? (
                <span className="shipping-badge">Free</span>
              ) : (
                <span>Calculated at checkout</span>
              )}
            </div>
            <p className="summary-note">Taxes and final shipping options are calculated at checkout.</p>
            <div className="summary-total">
              <span>Estimated total</span>
              <strong>{formatPrice(subtotal)}</strong>
            </div>
            <Link to="/checkout" className="button button-dark summary-checkout">
              <span>{user ? 'Proceed to checkout' : 'Sign in to checkout'}</span>
              <ArrowRight size={16} />
            </Link>
            <p className="secure-note">
              <ShieldCheck size={14} aria-hidden="true" />
              <span>{user ? 'Secure, encrypted checkout' : 'Sign in to complete payment & place order'}</span>
            </p>
          </aside>
        </div>
      )}
    </section>
  );
}
