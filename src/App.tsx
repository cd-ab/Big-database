import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react'
import { ArrowDownUp, ArrowLeft, ArrowRight, Check, ChevronDown, Heart, MapPin, Menu, Search, ShoppingBag, SlidersHorizontal, Store as StoreIcon, X } from 'lucide-react'
import { categories, locations, seedProducts, stores } from './data'
import { filterAndSortProducts, validateSellerListing, type SearchFilters } from './filtering'
import type { CategoryName, Product, Store } from './types'

 type Page = 'Discover' | 'Categories' | 'Stores' | 'Sell'
const defaultFilters: SearchFilters = { query: '', category: 'All', location: 'All locations', minPrice: 0, maxPrice: 100000, sort: 'popular' }
const currency = (amount: number) => `KSh ${amount.toLocaleString('en-KE')}`
const waLink = (number: string, message: string) => `https://wa.me/${number.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`

function Image({ src, alt, className }: { src: string; alt: string; className?: string }) {
  const [failed, setFailed] = useState(false)
  return failed || !src ? <div className={`image-fallback ${className ?? ''}`} role="img" aria-label={`${alt} image unavailable`}>🛍️</div> : <img className={className} src={src} alt={alt} loading="lazy" onError={() => setFailed(true)} />
}

function SectionTitle({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return <div className="section-heading"><div><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div>{action}</div>
}

function EmptyState({ onReset }: { onReset: () => void }) {
  return <div className="empty"><div className="empty-icon">⌕</div><h2>No matches just yet</h2><p>Try a different search or clear some filters to see what’s nearby.</p><button className="btn btn-secondary" onClick={onReset}>Clear search & filters</button></div>
}

function ProductCard({ product, onOpen, favorite, onFavorite }: { product: Product; onOpen: () => void; favorite: boolean; onFavorite: () => void }) {
  return <article className="product-card">
    <button className="card-open" onClick={onOpen} aria-label={`View ${product.name} details`}>
      <div className="product-image-wrap"><Image className="product-image" src={product.image} alt={product.name} /><span className="popularity">🔥 {product.purchases} bought</span></div>
      <div className="product-info"><span className="product-category">{product.category}</span><h3>{product.name}</h3><p className="product-description">{product.description}</p><div className="price-row"><span className="price">{currency(product.price)}</span><span className="demo-label">Demo price</span></div><div className="store-line"><MapPin size={13} aria-hidden="true" /> {product.storeName} · {product.location}</div></div>
    </button>
    <button className={`favorite ${favorite ? 'selected' : ''}`} onClick={onFavorite} aria-label={favorite ? `Remove ${product.name} from favorites` : `Add ${product.name} to favorites`} aria-pressed={favorite}><Heart size={18} fill={favorite ? 'currentColor' : 'none'} /></button>
  </article>
}

function StoreCard({ store, productCount, onOpen }: { store: Store; productCount: number; onOpen: () => void }) {
  return <button className="store-card" onClick={onOpen}>
    <Image className="store-cover" src={store.avatar} alt={`${store.name} storefront`} />
    <div className="store-card-body"><div className="store-meta"><span>{store.category} · {store.area}</span><span>★ {store.rating}</span></div><h3>{store.name}</h3><p>{store.bio}</p><span className="store-link">Explore {productCount} {productCount === 1 ? 'item' : 'items'} <ArrowRight size={14} /></span></div>
  </button>
}

function Modal({ label, onClose, children }: { label: string; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])
  return <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}><section className="modal" role="dialog" aria-modal="true" aria-label={label}><button className="modal-close" onClick={onClose} aria-label="Close details"><X /></button>{children}</section></div>
}

function App() {
  const [page, setPage] = useState<Page>('Discover')
  const [products, setProducts] = useState(seedProducts)
  const [filters, setFilters] = useState<SearchFilters>(defaultFilters)
  const [favorites, setFavorites] = useState<string[]>([])
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [selectedStore, setSelectedStore] = useState<Store | null>(null)
  const [loading, setLoading] = useState(true)
  const [mobileNav, setMobileNav] = useState(false)
  const [notice, setNotice] = useState('')

  useEffect(() => { const timer = window.setTimeout(() => setLoading(false), 350); return () => window.clearTimeout(timer) }, [])

  const filtered = useMemo(() => filterAndSortProducts(products, filters), [products, filters])
  const storeListings = (store: Store) => products.filter((product) => product.storeId === store.id || product.storeName === store.name)
  const updateFilter = <K extends keyof SearchFilters>(key: K, value: SearchFilters[K]) => setFilters((current) => ({ ...current, [key]: value }))
  const browse = (nextPage: Page) => { setPage(nextPage); setMobileNav(false); setNotice(''); if (nextPage === 'Discover') setFilters(defaultFilters) }
  const resetFilters = () => setFilters(defaultFilters)
  const toggleFavorite = (id: string) => setFavorites((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id])
  const openSearch = (query = '') => { setFilters({ ...defaultFilters, query }); setPage('Discover'); window.setTimeout(() => document.getElementById('browse-results')?.scrollIntoView({ behavior: 'smooth' }), 20) }

  const onSellerSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const values = Object.fromEntries([...data.entries()].map(([key, value]) => [key, String(value)]))
    const errors = validateSellerListing(values)
    setFormErrors(errors)
    if (Object.keys(errors).length) return
    const storeId = `local-${Date.now()}`
    const storeName = values.storeName.trim()
    const newProduct: Product = {
      id: `local-product-${Date.now()}`,
      name: values.productName.trim(), description: values.description.trim(), price: Number(values.price),
      category: values.category as CategoryName, location: values.location.trim(), storeId, storeName,
      image: values.imageUrl.trim(), popularity: 0, purchases: 0, isAvailable: true, createdAt: new Date().toISOString().slice(0, 10),
    }
    const newStore: Store = { id: storeId, name: storeName, category: newProduct.category, area: newProduct.location, location: newProduct.location, bio: 'A new local seller on OnlyPopular.', whatsapp: values.whatsapp.replace(/\D/g, ''), rating: 5, avatar: values.imageUrl.trim() }
    setProducts((current) => [newProduct, ...current])
    setSellerStores((current) => [newStore, ...current])
    setNotice(`${newProduct.name} is now in your local demo preview.`)
    form.reset()
    setFormErrors({})
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  const [formErrors, setFormErrors] = useState<Record<string, string>>({})
  const [sellerStores, setSellerStores] = useState<Store[]>([])
  const allStores = [...sellerStores, ...stores]

  const discoverSections = [
    { title: 'Popular near you', subtitle: `Loved by shoppers around ${filters.location === 'All locations' ? 'your neighbourhood' : filters.location}`, list: [...products].sort((a, b) => b.popularity - a.popularity).slice(0, 4) },
    { title: 'Most purchased this week', subtitle: 'The local favourites flying off the shelves', list: [...products].sort((a, b) => b.purchases - a.purchases).slice(0, 4) },
    { title: 'Recently added', subtitle: 'Fresh finds from local sellers', list: [...products].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 4) },
  ]
  const displayStores = page === 'Stores' ? allStores : allStores.slice(0, 3)

  return <div className="app">
    <header className="header"><div className="shell">
      <div className="header-row">
        <button className="brand" onClick={() => browse('Discover')} aria-label="OnlyPopular home"><span className="brand-mark"><ShoppingBag size={18} /></span>onlypopular<span className="brand-dot">.</span></button>
        <div className="search-wrap"><Search size={18} aria-hidden="true" /><input className="search-input" value={filters.query} onChange={(event) => { updateFilter('query', event.target.value); setPage('Discover') }} onKeyDown={(event) => { if (event.key === 'Enter') openSearch(filters.query) }} placeholder="Search products, stores, categories..." aria-label="Search products, stores, and categories" /></div>
        <div className="header-actions"><label className="location-control"><MapPin size={15} aria-hidden="true" /><select className="location-select" aria-label="Choose demo location" value={filters.location} onChange={(event) => updateFilter('location', event.target.value)}>{locations.map((location) => <option key={location}>{location}</option>)}</select><ChevronDown size={14} aria-hidden="true" /></label><button className="btn btn-primary sell-header" onClick={() => browse('Sell')}>Sell on OnlyPopular</button><button className="mobile-menu" onClick={() => setMobileNav((open) => !open)} aria-label={mobileNav ? 'Close navigation menu' : 'Open navigation menu'} aria-expanded={mobileNav}>{mobileNav ? <X /> : <Menu />}</button></div>
      </div>
      <nav className={`nav-row ${mobileNav ? 'nav-open' : ''}`} aria-label="Main navigation">{(['Discover', 'Categories', 'Stores', 'Sell'] as Page[]).map((item) => <button key={item} className={page === item ? 'active' : ''} onClick={() => browse(item)}>{item === 'Sell' ? 'Sell on OnlyPopular' : item}</button>)}</nav>
    </div></header>

    <main className="shell">
      {notice && <div className="success global-notice" role="status"><Check size={18} /> {notice} <button className="notice-dismiss" onClick={() => setNotice('')} aria-label="Dismiss confirmation"><X size={16} /></button></div>}
      {page === 'Sell' ? <section className="form-layout">
        <button className="back-link" onClick={() => browse('Discover')}><ArrowLeft size={16} /> Back to discovering</button>
        <div className="form-intro"><span className="eyebrow">A little more local</span><h1>Put your good stuff out there.</h1><p>Create a sample listing for shoppers in your community. Your information stays in this browser session.</p></div>
        <form className="form-card" onSubmit={onSellerSubmit} noValidate>
          <div className="form-top"><h2>Listing details</h2><span>All prices are sample KSh amounts</span></div>
          <div className="form-grid">
            <Field label="Product name" name="productName" error={formErrors.productName} placeholder="e.g. Handwoven market basket" />
            <Field label="Price (KSh)" name="price" type="number" error={formErrors.price} placeholder="2500" min="1" />
            <Field label="Category" name="category" as="select" error={formErrors.category}><option value="">Choose a category</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</Field>
            <Field label="Your location / area" name="location" error={formErrors.location} placeholder="e.g. Kilimani, Nairobi" />
            <Field label="Store or seller name" name="storeName" error={formErrors.storeName} placeholder="Your shop name" />
            <Field label="WhatsApp number (demo)" name="whatsapp" type="tel" error={formErrors.whatsapp} placeholder="+254 700 000 000" />
            <Field label="Product image URL (optional)" name="imageUrl" error={formErrors.imageUrl} placeholder="https://..." full />
            <Field label="Short description" name="description" as="textarea" error={formErrors.description} placeholder="What makes it special?" full />
          </div>
          <p className="privacy-note"><strong>Demo only:</strong> use sample contact details, not real personal information. Nothing is sent to a server; this listing lives only in temporary page memory and disappears when you refresh.</p>
          <button className="btn btn-primary submit-listing" type="submit">Preview my listing <ArrowRight size={16} /></button>
        </form>
      </section> : <>
        {page === 'Discover' && <>
          <section className="hero"><div className="hero-copy"><span className="eyebrow">Good things, close by</span><h1>Your neighbourhood has <span>good taste.</span></h1><p>Discover popular finds from independent sellers around the corner. Shop local, find your next favourite.</p><form className="hero-search" onSubmit={(event) => { event.preventDefault(); openSearch(filters.query) }}><label className="sr-only" htmlFor="hero-search">What are you looking for?</label><input id="hero-search" value={filters.query} onChange={(event) => updateFilter('query', event.target.value)} placeholder="What are you looking for today?" /><button className="btn btn-primary" type="submit"><Search size={17} /> Find something good</button></form><div className="hero-trust"><span><Check size={14} /> Independent sellers</span><span><MapPin size={14} /> Around the corner</span></div></div><div className="hero-image" role="img" aria-label="A local shop with curated products" /></section>
          <section className="section"><SectionTitle title="Find your kind of good" subtitle="A little something for every kind of day" /><div className="categories">{categories.map((category) => <button key={category.id} className="category-card" onClick={() => { updateFilter('category', category.id); setPage('Categories') }}><span className="category-icon">{category.icon}</span><strong>{category.name}</strong></button>)}</div></section>
          <div id="browse-results" />
          {filters.query || filters.category !== 'All' ? <section className="section"><SectionTitle title={filters.query ? `Results for “${filters.query}”` : `${filters.category} finds`} subtitle={`${filtered.length} local ${filtered.length === 1 ? 'find' : 'finds'} to explore`} /><FilterPanel filters={filters} updateFilter={updateFilter} onReset={resetFilters} /><ProductGrid loading={loading} products={filtered} favorites={favorites} onFavorite={toggleFavorite} onOpen={setSelectedProduct} onReset={resetFilters} /></section> : <>{discoverSections.map((section) => <section className="section" key={section.title}><SectionTitle title={section.title} subtitle={section.subtitle} action={<button className="text-button" onClick={() => { setFilters(defaultFilters); setPage('Categories') }}>See all <ArrowRight size={15} /></button>} /><ProductGrid loading={loading} products={section.list} favorites={favorites} onFavorite={toggleFavorite} onOpen={setSelectedProduct} onReset={resetFilters} /></section>)}</>}
          <section className="section"><SectionTitle title="Stores to discover" subtitle="Meet the people behind your new favourites" action={<button className="text-button" onClick={() => browse('Stores')}>Explore all stores <ArrowRight size={15} /></button>} /><div className="store-grid">{displayStores.map((store) => <StoreCard key={store.id} store={store} productCount={storeListings(store).length} onOpen={() => setSelectedStore(store)} />)}</div></section>
          <section className="seller-banner"><div><span className="eyebrow">Your shop belongs here</span><h2>Good things start with local.</h2><p>Show your products to people in your neighbourhood.</p></div><button className="btn btn-primary" onClick={() => browse('Sell')}>Start a sample listing <ArrowRight size={16} /></button></section>
        </>}
        {page === 'Categories' && <section className="page-content"><div className="page-heading"><span className="eyebrow">Browse your way</span><h1>Find something good.</h1><p>Explore local picks, filtered by what you love.</p></div><div className="categories">{categories.map((category) => <button key={category.id} className={`category-card ${filters.category === category.id ? 'category-active' : ''}`} onClick={() => updateFilter('category', filters.category === category.id ? 'All' : category.id)}><span className="category-icon">{category.icon}</span><strong>{category.name}</strong><small>{category.description}</small></button>)}</div><div className="section"><SectionTitle title={filters.category === 'All' ? 'Everything nearby' : `${filters.category} finds`} subtitle={`${filtered.length} demo listings`} /><FilterPanel filters={filters} updateFilter={updateFilter} onReset={resetFilters} /><ProductGrid loading={loading} products={filtered} favorites={favorites} onFavorite={toggleFavorite} onOpen={setSelectedProduct} onReset={resetFilters} /></div></section>}
        {page === 'Stores' && <section className="page-content"><div className="page-heading"><span className="eyebrow">Good people, good finds</span><h1>Meet your local shops.</h1><p>Independent sellers bringing a little more good to your neighbourhood.</p></div><div className="store-grid store-grid-page">{displayStores.map((store) => <StoreCard key={store.id} store={store} productCount={storeListings(store).length} onOpen={() => setSelectedStore(store)} />)}</div></section>}
      </>}
    </main>

    <footer className="footer"><div className="shell footer-inner"><button className="brand footer-brand" onClick={() => browse('Discover')}>onlypopular<span className="brand-dot">.</span></button><span>Made for finding good things close by. <strong>Demo experience · No payments or server.</strong></span><span>© 2026 OnlyPopular</span></div></footer>

    {selectedProduct && <Modal label={`${selectedProduct.name} details`} onClose={() => setSelectedProduct(null)}><div className="modal-grid"><Image className="modal-image" src={selectedProduct.image} alt={selectedProduct.name} /><div className="modal-info"><span className="eyebrow">{selectedProduct.category} · Local pick</span><h2>{selectedProduct.name}</h2><p className="price modal-price">{currency(selectedProduct.price)} <span className="demo-label">sample price</span></p><p>{selectedProduct.description}</p><div className="detail-facts"><span><MapPin size={16} /> {selectedProduct.location}</span><span>🔥 {selectedProduct.purchases} sample purchases</span><span>{selectedProduct.isAvailable ? '● Available in demo' : '○ Currently unavailable'}</span></div><div className="seller-detail"><StoreIcon size={20} /><div><strong>{selectedProduct.storeName}</strong><small>Independent local seller</small></div></div><a className="btn btn-primary whatsapp" href={waLink(allStores.find((store) => store.id === selectedProduct.storeId)?.whatsapp ?? '254700000000', `Hi! I'm interested in ${selectedProduct.name}. Is it available?`)} target="_blank" rel="noreferrer">Contact seller on WhatsApp <ArrowRight size={16} /></a><p className="small-note">This opens a message draft to a mock seller number. Nothing is sent automatically.</p></div></div></Modal>}
    {selectedStore && <Modal label={`${selectedStore.name} store details`} onClose={() => setSelectedStore(null)}><div className="store-detail-head"><Image className="store-detail-image" src={selectedStore.avatar} alt={`${selectedStore.name} store`} /><div><span className="eyebrow">{selectedStore.category} · {selectedStore.area}</span><h2>{selectedStore.name}</h2><p>{selectedStore.bio}</p><span>★ {selectedStore.rating} <span className="muted">· Sample rating</span></span></div></div><div className="store-products"><SectionTitle title="From this store" subtitle="Sample items available in this demo" />{storeListings(selectedStore).length ? <div className="product-grid">{storeListings(selectedStore).map((product) => <ProductCard key={product.id} product={product} onOpen={() => { setSelectedStore(null); setSelectedProduct(product) }} favorite={favorites.includes(product.id)} onFavorite={() => toggleFavorite(product.id)} />)}</div> : <p className="muted">No listings yet.</p>}<a className="btn btn-secondary whatsapp" href={waLink(selectedStore.whatsapp, `Hi! I'd love to learn more about ${selectedStore.name}.`)} target="_blank" rel="noreferrer">Contact this store on WhatsApp <ArrowRight size={16} /></a><p className="small-note">Opens a draft to a mock demo number. Nothing is sent automatically.</p></div></Modal>}
  </div>
}

function ProductGrid({ loading, products, favorites, onFavorite, onOpen, onReset }: { loading: boolean; products: Product[]; favorites: string[]; onFavorite: (id: string) => void; onOpen: (product: Product) => void; onReset: () => void }) {
  if (loading) return <div className="loading" aria-label="Loading demo products">{[1, 2, 3, 4].map((item) => <div className="skeleton" key={item} />)}</div>
  if (!products.length) return <EmptyState onReset={onReset} />
  return <div className="product-grid">{products.map((product) => <ProductCard key={product.id} product={product} onOpen={() => onOpen(product)} favorite={favorites.includes(product.id)} onFavorite={() => onFavorite(product.id)} />)}</div>
}

function FilterPanel({ filters, updateFilter, onReset }: { filters: SearchFilters; updateFilter: <K extends keyof SearchFilters>(key: K, value: SearchFilters[K]) => void; onReset: () => void }) {
  return <div className="filters" aria-label="Product filters"><label className="filter-label"><span><SlidersHorizontal size={14} /> Category</span><select aria-label="Filter by category" value={filters.category} onChange={(event) => updateFilter('category', event.target.value)}><option>All</option>{categories.map((category) => <option key={category.id}>{category.name}</option>)}</select></label><label className="filter-label"><span><MapPin size={14} /> Location</span><select aria-label="Filter by location" value={filters.location} onChange={(event) => updateFilter('location', event.target.value)}>{locations.map((location) => <option key={location}>{location}</option>)}</select></label><label className="filter-label"><span>Min KSh</span><input aria-label="Minimum price in KSh" type="number" min="0" value={filters.minPrice} onChange={(event) => updateFilter('minPrice', Number(event.target.value) || 0)} /></label><label className="filter-label"><span>Max KSh</span><input aria-label="Maximum price in KSh" type="number" min="0" value={filters.maxPrice} onChange={(event) => updateFilter('maxPrice', Number(event.target.value) || 0)} /></label><label className="filter-label"><span><ArrowDownUp size={14} /> Sort by</span><select aria-label="Sort products" value={filters.sort} onChange={(event) => updateFilter('sort', event.target.value as SearchFilters['sort'])}><option value="popular">Most popular</option><option value="newest">Newest</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option></select></label><button className="text-button reset-filters" onClick={onReset}>Reset filters</button></div>
}

function Field({ label, name, error, placeholder, type = 'text', as = 'input', full = false, ...props }: { label: string; name: string; error?: string; placeholder?: string; type?: string; as?: 'input' | 'select' | 'textarea'; full?: boolean; min?: string; children?: ReactNode }) {
  const id = `field-${name}`
  const extra = { id, name, placeholder, 'aria-invalid': Boolean(error), 'aria-describedby': error ? `${id}-error` : undefined, ...props }
  return <div className={`field ${full ? 'full' : ''}`}><label htmlFor={id}>{label}<span className="required"> *</span></label>{as === 'select' ? <select {...extra}>{props.children}</select> : as === 'textarea' ? <textarea {...extra} /> : <input {...extra} type={type} />}{error && <span className="field-error" id={`${id}-error`} role="alert">{error}</span>}</div>
}

export default App
