import { ChevronLeft, ChevronRight, Image, Pencil, Plus, Trash2, X } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import api, { getApiError } from '../services/api.js';
import { addToast } from '../redux/slices/toastSlice.js';
import { formatPrice } from '../utils/format.js';

const EMPTY_PRODUCT = {
  name: '',
  description: '',
  price: '',
  image: '',
  category: '',
  stock: '',
  rating: '0',
};

function ProductThumbnail({ product }) {
  const [unavailable, setUnavailable] = useState(false);

  return (
    <div className="admin-product-thumb">
      {unavailable ? (
        <Image size={18} aria-hidden="true" />
      ) : (
        <img src={product.image} alt="" onError={() => setUnavailable(true)} />
      )}
    </div>
  );
}

export default function AdminProductsPage() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(EMPTY_PRODUCT);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState('');
  const [error, setError] = useState('');
  const [imageStatus, setImageStatus] = useState('empty');
  const dispatch = useDispatch();
  const editing = Boolean(form.id);

  const loadProducts = useCallback(async (requestedPage = page) => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/products', { params: { page: requestedPage, limit: 10 } });
      setProducts(data.products);
      setTotalPages(data.totalPages);
    } catch (requestError) {
      setError(getApiError(requestError));
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    if (name === 'image') setImageStatus(value.trim() ? 'loading' : 'empty');
  }

  function resetForm() {
    setForm(EMPTY_PRODUCT);
    setImageStatus('empty');
  }

  function editProduct(product) {
    setForm({
      id: product._id,
      name: product.name,
      description: product.description,
      price: String(product.price),
      image: product.image,
      category: product.category,
      stock: String(product.stock),
      rating: String(product.rating ?? 0),
    });
    setImageStatus('loading');
    setError('');
  }

  async function saveProduct(event) {
    event.preventDefault();
    setSaving(true);
    setError('');
    const { id, ...fields } = form;
    const payload = {
      ...fields,
      price: Number(fields.price),
      stock: Number(fields.stock),
      rating: Number(fields.rating || 0),
    };

    try {
      if (id) {
        await api.put(`/products/${id}`, payload);
        dispatch(addToast('Product updated.'));
      } else {
        await api.post('/products', payload);
        dispatch(addToast('Product added to the catalog.'));
        if (page !== 1) setPage(1);
      }
      resetForm();
      if (id || page === 1) await loadProducts(page);
    } catch (requestError) {
      setError(getApiError(requestError));
    } finally {
      setSaving(false);
    }
  }

  async function deleteProduct(product) {
    if (!window.confirm(`Delete "${product.name}" from the catalog?`)) return;
    setDeletingId(product._id);
    setError('');
    try {
      await api.delete(`/products/${product._id}`);
      dispatch(addToast('Product deleted.'));
      if (form.id === product._id) resetForm();
      if (products.length === 1 && page > 1) {
        setPage((current) => current - 1);
      } else {
        await loadProducts(page);
      }
    } catch (requestError) {
      setError(getApiError(requestError));
    } finally {
      setDeletingId('');
    }
  }

  return (
    <section className="section admin-page">
      <header className="admin-heading">
        <div>
          <span className="eyebrow">CATALOG ADMINISTRATION</span>
          <h1>Manage products</h1>
          <p>Add products, update details, and keep stock information current.</p>
        </div>
        <span className="admin-role-badge">Administrator</span>
      </header>

      {error && <div className="notice notice-error admin-error" role="alert"><p>{error}</p></div>}

      <div className="admin-layout">
        <section className="admin-panel admin-editor">
          <div className="admin-panel-heading">
            <div>
              <span className="eyebrow">{editing ? 'UPDATE CATALOG' : 'NEW CATALOG ITEM'}</span>
              <h2>{editing ? 'Edit product' : 'Add a product'}</h2>
            </div>
            {editing && <button className="admin-icon-button" type="button" aria-label="Cancel editing" onClick={resetForm}><X size={18} /></button>}
          </div>

          <form className="admin-product-form" onSubmit={saveProduct}>
            <label className="admin-field">
              <span>Product name</span>
              <input name="name" value={form.name} onChange={updateField} maxLength="140" required />
            </label>
            <label className="admin-field">
              <span>Description</span>
              <textarea name="description" value={form.description} onChange={updateField} maxLength="4000" rows="4" required />
            </label>
            <div className="admin-form-row">
              <label className="admin-field">
                <span>Price</span>
                <input name="price" type="number" min="0" step="0.01" value={form.price} onChange={updateField} required />
              </label>
              <label className="admin-field">
                <span>Stock</span>
                <input name="stock" type="number" min="0" step="1" value={form.stock} onChange={updateField} required />
              </label>
            </div>
            <div className="admin-form-row">
              <label className="admin-field">
                <span>Category</span>
                <input name="category" value={form.category} onChange={updateField} maxLength="60" required />
              </label>
              <label className="admin-field">
                <span>Rating <small>Optional</small></span>
                <input name="rating" type="number" min="0" max="5" step="0.1" value={form.rating} onChange={updateField} />
              </label>
            </div>
            <label className="admin-field">
              <span>Direct image URL</span>
              <input name="image" type="url" value={form.image} onChange={updateField} maxLength="2048" placeholder="https://example.com/product.jpg" required />
              <small className="admin-field-help">Paste a direct image address, usually ending in .jpg, .png, or .webp. Search links and webpage URLs ending in .htm or .html cannot display as images.</small>
            </label>

            <div className="admin-image-preview" aria-live="polite">
              {form.image && imageStatus !== 'error' ? (
                <img
                  src={form.image}
                  alt={form.name ? `Preview of ${form.name}` : 'Product image preview'}
                  onLoad={() => setImageStatus('loaded')}
                  onError={() => setImageStatus('error')}
                />
              ) : (
                <div><Image size={20} /><span>{imageStatus === 'error' ? 'This link did not return an image. Use a direct image address.' : 'Product image preview'}</span></div>
              )}
              {imageStatus === 'loading' && <span className="admin-image-status">Loading image preview…</span>}
              {imageStatus === 'loaded' && <span className="admin-image-status">Preview loaded. This image will appear in the catalog.</span>}
            </div>
            {imageStatus === 'error' && <p className="admin-image-warning" role="status">You can still save this product, but its image will not display until you replace this with a direct image URL.</p>}

            <button className="button button-dark admin-save" type="submit" disabled={saving}>
              <Plus size={16} /> {saving ? 'Saving…' : editing ? 'Save changes' : 'Add product'}
            </button>
          </form>
        </section>

        <section className="admin-panel admin-inventory">
          <div className="admin-panel-heading">
            <div>
              <span className="eyebrow">INVENTORY</span>
              <h2>Products</h2>
            </div>
            {!loading && <span className="admin-product-count">{products.length} shown</span>}
          </div>

          {loading ? (
            <p className="admin-list-status" role="status">Loading products…</p>
          ) : products.length ? (
            <div className="admin-product-list">
              {products.map((product) => (
                <article className="admin-product-row" key={product._id}>
                  <div className="admin-product-info">
                    <ProductThumbnail key={`${product._id}-${product.image}`} product={product} />
                    <div className="admin-product-copy">
                      <h3>{product.name}</h3>
                      <span>{product.category}</span>
                    </div>
                  </div>
                  <div className="admin-product-values">
                    <strong>{formatPrice(product.price)}</strong>
                    <span>{product.stock} in stock</span>
                  </div>
                  <div className="admin-product-actions">
                    <button className="admin-icon-button" type="button" aria-label={`Edit ${product.name}`} onClick={() => editProduct(product)}><Pencil size={16} /></button>
                    <button className="admin-icon-button admin-delete-button" type="button" aria-label={`Delete ${product.name}`} disabled={deletingId === product._id} onClick={() => deleteProduct(product)}><Trash2 size={16} /></button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="admin-list-empty">
              <Image size={24} />
              <h3>No products yet</h3>
              <p>Use the form to add the first product to your catalog.</p>
            </div>
          )}

          {totalPages > 1 && (
            <nav className="admin-pagination" aria-label="Product list pages">
              <button type="button" className="admin-icon-button" aria-label="Previous product page" disabled={page === 1 || loading} onClick={() => setPage((current) => current - 1)}><ChevronLeft size={18} /></button>
              <span>Page {page} of {totalPages}</span>
              <button type="button" className="admin-icon-button" aria-label="Next product page" disabled={page >= totalPages || loading} onClick={() => setPage((current) => current + 1)}><ChevronRight size={18} /></button>
            </nav>
          )}
        </section>
      </div>
    </section>
  );
}
