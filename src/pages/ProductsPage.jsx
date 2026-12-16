import { ArrowUpDown, Check, ChevronDown, PackageSearch, RotateCcw, Search, SlidersHorizontal, Tag, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useLocation, useNavigate } from 'react-router-dom';
import { fetchCategories, fetchProducts, resetProducts } from '../redux/slices/productsSlice.js';
import { ProductSkeletons, Spinner } from '../components/Loading.jsx';
import ProductCard from '../components/ProductCard.jsx';

const SORT_LABELS = {
  'price-asc': 'Price: low to high',
  'price-desc': 'Price: high to low',
};

function FilterDropdown({ icon: Icon, label, value, options, onChange }) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);
  const selected = options.find((opt) => opt.value === value) || options[0];

  useEffect(() => {
    if (!open) return undefined;
    function handleOutside(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false);
      }
    }
    function handleKey(event) {
      if (event.key === 'Escape') setOpen(false);
    }
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  return (
    <div className={`filter-dropdown ${open ? 'is-open' : ''} ${value ? 'has-value' : ''}`} ref={containerRef}>
      <button
        type="button"
        className="filter-dropdown-trigger"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
      >
        {Icon && <Icon size={14} className="filter-dropdown-icon" aria-hidden="true" />}
        <span className="filter-dropdown-text">{selected?.label}</span>
        <ChevronDown size={14} className="filter-dropdown-chevron" aria-hidden="true" />
      </button>
      {open && (
        <div className="filter-dropdown-menu" role="listbox" aria-label={label}>
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <button
                type="button"
                key={opt.value || '__default'}
                role="option"
                aria-selected={isSelected}
                className={`filter-dropdown-option ${isSelected ? 'is-selected' : ''}`}
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
              >
                <span>{opt.label}</span>
                {isSelected && <Check size={14} aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function ProductsPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const initialSearch = new URLSearchParams(location.search).get('search') || '';
  const [search, setSearch] = useState(initialSearch);
  const [debouncedSearch, setDebouncedSearch] = useState(initialSearch);
  const [category, setCategory] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sort, setSort] = useState('');
  const dispatch = useDispatch();
  const { items, status, error, hasMore, pagesLoaded, queryKey, categories } = useSelector((state) => state.products);
  const sentinel = useRef(null);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearch(search.trim()), 300);
    return () => window.clearTimeout(timer);
  }, [search]);

  const params = useMemo(() => ({
    ...(debouncedSearch ? { search: debouncedSearch } : {}),
    ...(category ? { category } : {}),
    ...(minPrice ? { minPrice } : {}),
    ...(maxPrice ? { maxPrice } : {}),
    ...(sort ? { sort } : {}),
  }), [debouncedSearch, category, minPrice, maxPrice, sort]);
  const currentQueryKey = JSON.stringify(params);

  useEffect(() => {
    const nextSearch = new URLSearchParams(location.search).get('search') || '';
    setSearch(nextSearch);
    setDebouncedSearch(nextSearch.trim());
  }, [location.search]);

  useEffect(() => {
    dispatch(fetchCategories());
  }, [dispatch]);

  useEffect(() => {
    dispatch(resetProducts(currentQueryKey));
    dispatch(fetchProducts({ page: 1, params, queryKey: currentQueryKey }));
  }, [dispatch, currentQueryKey, params]);

  useEffect(() => {
    const node = sentinel.current;
    if (!node) return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && status === 'idle' && !error && hasMore && queryKey === currentQueryKey) {
          dispatch(fetchProducts({ page: pagesLoaded.length + 1, params, queryKey: currentQueryKey }));
        }
      },
      { rootMargin: '360px 0px' }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [dispatch, status, error, hasMore, pagesLoaded.length, params, queryKey, currentQueryKey]);

  function retry() {
    const page = pagesLoaded.length ? pagesLoaded.length + 1 : 1;
    dispatch(fetchProducts({ page, params, queryKey: currentQueryKey }));
  }

  function clearSearch() {
    setSearch('');
    setDebouncedSearch('');
    if (location.search) {
      navigate('/shop', { replace: true });
    }
  }

  function resetFilters() {
    setSearch('');
    setDebouncedSearch('');
    setCategory('');
    setMinPrice('');
    setMaxPrice('');
    setSort('');
    if (location.search) {
      navigate('/shop', { replace: true });
    }
  }

  const invalidRange = minPrice && maxPrice && Number(minPrice) > Number(maxPrice);
  const hasActiveFilters = Boolean(search || category || minPrice || maxPrice || sort);

  return (
    <section className="section shop-page">
      <div className="shop-heading">
        <div>
          <span className="eyebrow">BROWSE THE CATALOG</span>
          <h1>Featured Products</h1>
          <p>Discover products selected to fit your everyday.</p>
        </div>
        <div className="shop-count">
          {status === 'loading' && items.length === 0
            ? 'Loading catalog…'
            : `${items.length} ${items.length === 1 ? 'product' : 'products'} ${hasActiveFilters ? 'matched' : 'loaded'}`}
        </div>
      </div>

      <div className="shop-toolbar">
        <div className="shop-filter-row">
          <label className="search-field">
            <Search size={16} aria-hidden="true" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search products by name or keyword…"
              aria-label="Search products"
            />
            {search && (
              <button type="button" aria-label="Clear search" onClick={clearSearch}>
                <X size={15} />
              </button>
            )}
          </label>

          <div className="filter-controls">
            <FilterDropdown
              icon={Tag}
              label="Filter by category"
              value={category}
              onChange={setCategory}
              options={[
                { value: '', label: 'All categories' },
                ...categories.map((item) => ({ value: item, label: item })),
              ]}
            />

            <FilterDropdown
              icon={ArrowUpDown}
              label="Sort products"
              value={sort}
              onChange={setSort}
              options={[
                { value: '', label: 'Recently added' },
                { value: 'price-asc', label: 'Price: low to high' },
                { value: 'price-desc', label: 'Price: high to low' },
              ]}
            />

            <div className={`price-filter ${invalidRange ? 'is-invalid' : ''}`}>
              <SlidersHorizontal size={15} aria-hidden="true" />
              <div className="price-input-wrap">
                <span>$</span>
                <input
                  type="number"
                  min="0"
                  value={minPrice}
                  onChange={(event) => setMinPrice(event.target.value)}
                  placeholder="Min"
                  aria-label="Minimum price"
                />
              </div>
              <span className="price-sep">–</span>
              <div className="price-input-wrap">
                <span>$</span>
                <input
                  type="number"
                  min="0"
                  value={maxPrice}
                  onChange={(event) => setMaxPrice(event.target.value)}
                  placeholder="Max"
                  aria-label="Maximum price"
                />
              </div>
            </div>

            {hasActiveFilters && (
              <button type="button" className="clear-filters" onClick={resetFilters}>
                <RotateCcw size={13} aria-hidden="true" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>

        {categories.length > 0 && (
          <div className="category-pills" role="group" aria-label="Quick category filter">
            <button
              type="button"
              className={`category-pill ${category === '' ? 'is-active' : ''}`}
              onClick={() => setCategory('')}
            >
              All
            </button>
            {categories.map((item) => (
              <button
                type="button"
                key={item}
                className={`category-pill ${category === item ? 'is-active' : ''}`}
                onClick={() => setCategory(category === item ? '' : item)}
              >
                {item}
              </button>
            ))}
          </div>
        )}

        {hasActiveFilters && (
          <div className="active-filters" aria-label="Active filters">
            <span className="active-filters-label">Active:</span>
            {search && (
              <button type="button" className="filter-chip" onClick={clearSearch}>
                <span>Search: “{search}”</span>
                <X size={12} aria-hidden="true" />
              </button>
            )}
            {category && (
              <button type="button" className="filter-chip" onClick={() => setCategory('')}>
                <span>Category: {category}</span>
                <X size={12} aria-hidden="true" />
              </button>
            )}
            {minPrice && (
              <button type="button" className="filter-chip" onClick={() => setMinPrice('')}>
                <span>Min: ${minPrice}</span>
                <X size={12} aria-hidden="true" />
              </button>
            )}
            {maxPrice && (
              <button type="button" className="filter-chip" onClick={() => setMaxPrice('')}>
                <span>Max: ${maxPrice}</span>
                <X size={12} aria-hidden="true" />
              </button>
            )}
            {sort && (
              <button type="button" className="filter-chip" onClick={() => setSort('')}>
                <span>{SORT_LABELS[sort] || sort}</span>
                <X size={12} aria-hidden="true" />
              </button>
            )}
          </div>
        )}
      </div>

      {invalidRange && <p className="field-error">Maximum price should be greater than minimum price.</p>}

      {status === 'loading' && items.length === 0 ? (
        <ProductSkeletons />
      ) : items.length ? (
        <div className="product-grid">{items.map((product) => <ProductCard key={product._id} product={product} />)}</div>
      ) : status === 'idle' && !error ? (
        <div className="shop-empty">
          <div className="shop-empty-icon" aria-hidden="true">
            <PackageSearch size={28} strokeWidth={1.7} />
          </div>
          <h3>No products found</h3>
          <p>
            {debouncedSearch
              ? `We couldn't find any products matching "${debouncedSearch}". Try a different keyword or clear your filters.`
              : 'No products match the selected filters. Try adjusting your price range or category.'}
          </p>
          {hasActiveFilters && (
            <button type="button" className="button button-dark shop-empty-btn" onClick={resetFilters}>
              <RotateCcw size={14} aria-hidden="true" />
              <span>Clear all filters</span>
            </button>
          )}
        </div>
      ) : null}

      {error && <div className="notice notice-error load-error"><p>{error}</p><button className="button button-outline" onClick={retry}>Retry</button></div>}
      <div ref={sentinel} className="scroll-sentinel" aria-hidden="true" />
      {status === 'loading' && items.length > 0 && <Spinner label="Loading more products" />}
      {status === 'idle' && !hasMore && items.length > 0 && <p className="end-of-list">You’re all caught up. Thanks for looking.</p>}
    </section>
  );
}
