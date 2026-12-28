import { useState, useRef, useMemo } from 'react';
import {
  Search,
  X,
  Plus,
  Download,
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  Clock,
  ShieldCheck,
  Flame,
  Cookie,
} from 'lucide-react';
import { CATEGORIES } from '../data/seedData';
import { useStore } from '../context/StoreContext';
import VegBadge from './VegBadge';
import ItemModal from './ItemModal';
import CartDrawer from './CartDrawer';
import TrackOrderModal from './TrackOrderModal';
import ReviewModal from './ReviewModal';
import InfoModal from './InfoModal';
import CookieBanner from './CookieBanner';

export default function CustomerStorefront({ onOpenAdmin }) {
  const {
    data,
    cartCount,
    appliedCouponCode,
    applyCoupon,
    addToCart,
    scannedTable,
  } = useStore();

  const [selectedCategory, setSelectedCategory] = useState('All Menu');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeItem, setActiveItem] = useState(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [trackOpen, setTrackOpen] = useState(false);
  const [trackQuery, setTrackQuery] = useState('');
  const [reviewOpen, setReviewOpen] = useState(false);
  const [infoTopic, setInfoTopic] = useState(null);
  const [cookiePrefsOpen, setCookiePrefsOpen] = useState(false);
  const [reviewDot, setReviewDot] = useState(0);

  const menuRef = useRef(null);
  const combosRef = useRef(null);
  const reviewsTrackRef = useRef(null);

  const filteredMenu = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return data.menu.filter((item) => {
      const catMatch =
        selectedCategory === 'All Menu' || item.category === selectedCategory;
      const searchMatch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q);
      return catMatch && searchMatch;
    });
  }, [data.menu, selectedCategory, searchQuery]);

  const activeCombos = useMemo(
    () => data.combos.filter((c) => c.active !== false),
    [data.combos]
  );

  const scrollToMenu = (category) => {
    if (category) setSelectedCategory(category);
    menuRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const scrollReviews = (dir) => {
    const el = reviewsTrackRef.current;
    if (!el) return;
    const step = el.clientWidth * 0.85;
    el.scrollBy({ left: dir * step, behavior: 'smooth' });
    setReviewDot((prev) =>
      Math.max(0, Math.min(data.reviews.length - 1, prev + dir))
    );
  };

  const handleQuickAddCombo = (combo) => {
    addToCart({
      id: `combo-${combo.id}`,
      name: combo.name,
      image: combo.image,
      sizeLabel: 'Combo Pack',
      addons: [],
      notes: '',
      unitPrice: combo.price,
      qty: 1,
    });
  };

  return (
    <div id="storefront-root">
      {/* Top Dark Announcement Bar */}
      <div className="announcement-bar">
        <span className="pure-veg-pill">
          <VegBadge label={data.brand.vegLabel} />
        </span>
        <p className="announcement-text">{data.brand.announcement}</p>
        <div className="announcement-actions">
          <span
            className={
              data.brand.storeOpen ? 'pill-status-open' : 'pill-status-closed'
            }
          >
            {data.brand.storeOpen ? 'Store Open' : 'Store Closed'}
          </span>
          <button
            id="install-app-btn"
            className="pill-install"
            onClick={() => setInfoTopic('install')}
          >
            <Download size={13} /> Install App
          </button>
        </div>
      </div>

      {/* Sticky Navigation Header */}
      <header className="site-header">
        <div className="header-inner">
          <button
            className="brand-lockup"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          >
            <span className="brand-logo-mark">{data.brand.logoLetter || 'P'}</span>
            <span>
              <span className="brand-name" style={{ display: 'block' }}>
                {data.brand.name}
              </span>
              <span className="brand-sub">
                {data.brand.subtitle}
                {scannedTable && (
                  <span className="table-scan-chip">{scannedTable}</span>
                )}
              </span>
            </span>
          </button>

          <div className="header-controls">
            <button
              id="header-track-btn"
              className="btn-track"
              onClick={() => {
                setTrackQuery('');
                setTrackOpen(true);
              }}
            >
              <span className="live-dot" />
              <span className="track-label">Track Order</span>
            </button>

            <button
              id="header-bag-btn"
              className="btn-bag"
              onClick={() => setCartOpen(true)}
            >
              <span>Order Bag</span>
              <span className="bag-count">{cartCount}</span>
            </button>

            <button
              id="header-admin-btn"
              className="btn-admin-switch"
              onClick={onOpenAdmin}
              title="Open Cafe Admin Dashboard"
            >
              <LayoutDashboard size={14} />
              <span className="admin-label">Admin</span>
            </button>
          </div>
        </div>
      </header>

      <main className="store-main">
        {/* Elevated Hero Card with Orbiting Dot & Rotating Wood-Fired Pizza */}
        <section className="hero-card anim-fade-up">
          <div className="hero-grid-desktop">
            <div className="hero-copy-col">
              <span className="hero-eyebrow">
                {data.brand.subtitle} • {data.brand.vegLabel}
              </span>
              <h1 className="hero-title">
                Wood-Fired Pizzas, Freshly Baked to Your Table.
              </h1>
              <p className="hero-desc">
                {data.brand.description} Tap any dish to customize size, extra
                cheese &amp; cooking notes — track your kitchen order live.
              </p>
              <div style={{ display: 'flex', gap: 12, marginTop: 4 }}>
                <button
                  className="btn-primary-pill"
                  onClick={() => scrollToMenu('All Menu')}
                >
                  Order Now
                </button>
                <button
                  className="btn-secondary-pill"
                  onClick={() =>
                    combosRef.current?.scrollIntoView({ behavior: 'smooth' })
                  }
                >
                  View Combos
                </button>
              </div>
              <div className="hero-meta-row">
                <span className="hero-meta-item">
                  <ShieldCheck size={15} color="#0f8a52" /> FSSAI Certified Veg
                </span>
                <span className="hero-meta-item">
                  <Clock size={15} color="#d96523" /> 15–20 Min Prep
                </span>
                <span className="hero-meta-item">
                  <Flame size={15} color="#d96523" /> Hand-Stretched Dough
                </span>
              </div>
            </div>

            <div className="hero-orbit-col">
              <div className="pizza-orbit-stage">
                <div className="orbit-ring-outer">
                  <span className="orbit-dot" />
                </div>
                <div className="orbit-ring-inner" />
                <div className="pizza-plate-frame">
                  <img
                    src="/images/hero-pizza.jpg"
                    alt="Handcrafted wood-fired pure veg Margherita pizza"
                  />
                </div>
              </div>

              <button
                id="hero-order-now-btn"
                className="btn-primary-pill hero-mobile-cta"
                onClick={() => scrollToMenu('All Menu')}
              >
                Order Now
              </button>
            </div>
          </div>
        </section>

        {/* Promo Offer Cards */}
        <section className="promo-grid anim-fade-up" aria-label="Special offers">
          <div className="promo-card">
            <div>
              <div className="promo-kicker">First Order Special</div>
              <div className="promo-title">
                1st Time Order? Apply code FIRST01 for 10% OFF!
              </div>
              <p className="promo-desc">
                Valid on all 100% pure vegetarian pizzas, burgers, pastas &amp;
                shakes above Rs.100.
              </p>
            </div>
            <button
              id="apply-first01-btn"
              className={`btn-promo ${
                appliedCouponCode.toUpperCase() === 'FIRST01' ? 'applied' : ''
              }`}
              onClick={() => applyCoupon('FIRST01')}
            >
              {appliedCouponCode.toUpperCase() === 'FIRST01'
                ? 'Applied ✓'
                : 'Apply FIRST01'}
            </button>
          </div>

          <div className="promo-card">
            <div>
              <div className="promo-kicker">Tuesday Super Saver</div>
              <div className="promo-title">Buy 1 Get 1 Free Every Tuesday</div>
              <p className="promo-desc">
                Order any Medium or Large handcrafted pure-veg pizza every
                Tuesday and get a second pizza free.
              </p>
            </div>
            <button
              id="explore-pizzas-btn"
              className="btn-promo"
              onClick={() => scrollToMenu('Pizzas')}
            >
              Explore Pizzas
            </button>
          </div>
        </section>

        {/* Explore Our Menu */}
        <section id="menu" ref={menuRef} className="menu-section">
          <h2 className="section-heading">Explore Our Menu</h2>
          <p className="section-subtitle">
            Tap any dish to customize size, add-ons &amp; cooking notes •{' '}
            {data.brand.vegLabel}
          </p>

          <div className="menu-toolbar">
            <div className="search-wrap">
              <Search size={17} className="search-icon" />
              <input
                id="menu-search-input"
                type="text"
                className="search-input"
                placeholder="Search for a pizza, burger, shake..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <button
                  className="search-clear"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                >
                  <X size={13} />
                </button>
              )}
            </div>

            <div className="category-pills" role="tablist" aria-label="Menu categories">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  role="tab"
                  aria-selected={selectedCategory === cat}
                  className={`cat-pill ${
                    selectedCategory === cat ? 'active' : ''
                  }`}
                  onClick={() => setSelectedCategory(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="dishes-header">
            <h3>
              {selectedCategory === 'All Menu' ? 'All Dishes' : selectedCategory}
            </h3>
            <span className="count-chip">{filteredMenu.length}</span>
          </div>

          {filteredMenu.length === 0 ? (
            <div className="drawer-empty" style={{ marginBottom: 40 }}>
              No dishes match &ldquo;{searchQuery}&rdquo;. Try clearing your
              search or selecting <strong>All Menu</strong>.
            </div>
          ) : (
            <div className="menu-grid">
              {filteredMenu.map((item, idx) => (
                <article
                  key={item.id}
                  className={`dish-card ${item.special ? 'special' : ''} ${
                    !item.inStock ? 'out-of-stock' : ''
                  }`}
                  style={{ animationDelay: `${Math.min(idx * 35, 320)}ms` }}
                  onClick={() => setActiveItem(item)}
                >
                  <div className="dish-media">
                    <img src={item.image} alt={item.name} decoding="async" />
                    <span className="badge-cat">{item.category}</span>
                    {item.special && (
                      <span className="badge-special">★ Chef&apos;s Special</span>
                    )}
                    <span className="badge-rating">
                      ★ {item.rating.toFixed(1)}
                    </span>
                    {!item.inStock && (
                      <span className="badge-oos">Out of Stock</span>
                    )}
                  </div>

                  <div className="dish-body">
                    <div className="dish-title-row">
                      <VegBadge />
                      <h4 className="dish-title">{item.name}</h4>
                    </div>
                    <p className="dish-desc">{item.description}</p>
                    <div className="dish-footer">
                      <div className="dish-price">
                        {item.sizes?.length > 0 && (
                          <span className="dish-price-prefix">From</span>
                        )}
                        ₹{item.price}
                      </div>
                      <button
                        type="button"
                        className="btn-add-circle"
                        disabled={!item.inStock}
                        aria-label={`Customize and add ${item.name}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          if (item.sizes?.length) {
                            setActiveItem(item);
                          } else {
                            addToCart({
                              id: item.id,
                              name: item.name,
                              image: item.image,
                              sizeLabel: '',
                              addons: [],
                              notes: '',
                              unitPrice: item.price,
                              qty: 1,
                            });
                          }
                        }}
                      >
                        <Plus size={18} strokeWidth={2.6} />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Special Combo Packs */}
        <section id="combos" ref={combosRef} className="combos-section">
          <div style={{ marginBottom: 18 }}>
            <div className="reviews-kicker">Best Value Sharing Packs</div>
            <h2 className="section-heading">Special Combo Packs</h2>
          </div>

          <div className="combos-grid">
            {activeCombos.map((combo) => {
              const save = Math.max(0, (combo.mrp || 0) - combo.price);
              return (
                <article key={combo.id} className="combo-card">
                  <div className="combo-media">
                    <img src={combo.image} alt={combo.name} decoding="async" />
                    {save > 0 && (
                      <span className="combo-save-pill">Save ₹{save}</span>
                    )}
                  </div>
                  <div className="combo-body">
                    <h3 className="combo-title">{combo.name}</h3>
                    <div className="combo-sub">{combo.subtitle}</div>
                    <p className="combo-items">{combo.itemsText}</p>
                    <div className="combo-footer">
                      <div className="combo-price-wrap">
                        <span className="combo-price">₹{combo.price}</span>
                        {combo.mrp > combo.price && (
                          <span className="combo-mrp">₹{combo.mrp}</span>
                        )}
                      </div>
                      <button
                        className="btn-add-combo"
                        onClick={() => handleQuickAddCombo(combo)}
                      >
                        + Add Combo
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Verified Guest Reviews Carousel */}
        <section id="reviews" className="reviews-section">
          <div className="reviews-kicker">Verified Guest Love</div>
          <h2 className="section-heading">What Our Customers Say</h2>

          <div className="reviews-toolbar">
            <button
              className="circle-nav-btn"
              onClick={() => scrollReviews(-1)}
              aria-label="Previous review"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              className="circle-nav-btn"
              onClick={() => scrollReviews(1)}
              aria-label="Next review"
            >
              <ChevronRight size={18} />
            </button>
            <button
              id="rate-your-order-btn"
              className="btn-rate-order"
              onClick={() => setReviewOpen(true)}
            >
              Rate Your Order
            </button>
          </div>

          <div className="reviews-track" ref={reviewsTrackRef}>
            {data.reviews.map((rev) => (
              <article key={rev.id} className="review-card">
                <div className="review-top">
                  <span className="review-stars" aria-label={`${rev.rating} stars`}>
                    {'★'.repeat(rev.rating)}
                    {'☆'.repeat(Math.max(0, 5 - rev.rating))}
                  </span>
                  <span className="review-dish-pill">{rev.dish}</span>
                </div>
                <p className="review-quote">&ldquo;{rev.quote}&rdquo;</p>
                <div className="review-author">
                  <div className="review-author-info">
                    <span className="review-avatar">
                      {(rev.name || 'G').charAt(0).toUpperCase()}
                    </span>
                    <div>
                      <div className="review-name">{rev.name}</div>
                      {rev.verified && (
                        <div className="review-verified">✓ Verified Guest</div>
                      )}
                    </div>
                  </div>
                  <span className="review-score">{rev.rating}.0 ★</span>
                </div>
              </article>
            ))}
          </div>

          <div className="review-dots">
            {data.reviews.map((r, i) => (
              <button
                key={r.id}
                className={`review-dot ${reviewDot === i ? 'active' : ''}`}
                aria-label={`Review ${i + 1}`}
                onClick={() => {
                  setReviewDot(i);
                  const el = reviewsTrackRef.current;
                  if (el) el.scrollTo({ left: i * 320, behavior: 'smooth' });
                }}
              />
            ))}
          </div>
        </section>
      </main>

      {/* Dark Espresso Footer */}
      <footer className="site-footer">
        <div className="footer-inner">
          <div>
            <div className="footer-brand">
              <span className="brand-logo-mark">{data.brand.logoLetter || 'P'}</span>
              <span className="footer-brand-name">{data.brand.name}</span>
            </div>
            <p className="footer-desc">{data.brand.description}</p>
            <div className="footer-fssai">{data.brand.fssaiLine}</div>
            <div className="footer-socials">
              <a
                className="social-pill"
                href="#instagram"
                onClick={(e) => {
                  e.preventDefault();
                  setInfoTopic('about');
                }}
              >
                Instagram
              </a>
              <a
                className="social-pill"
                href="#facebook"
                onClick={(e) => {
                  e.preventDefault();
                  setInfoTopic('about');
                }}
              >
                Facebook
              </a>
              <a
                className="social-pill wa"
                href={`https://wa.me/${data.brand.phone.replace(/\D/g, '')}`}
                target="_blank"
                rel="noreferrer"
              >
                WhatsApp
              </a>
            </div>
          </div>

          <div className="footer-col">
            <h4>Cafe Information</h4>
            <ul className="footer-links">
              <li>
                <button onClick={() => scrollToMenu('All Menu')}>
                  Explore Full Menu
                </button>
              </li>
              <li>
                <button
                  onClick={() =>
                    combosRef.current?.scrollIntoView({ behavior: 'smooth' })
                  }
                >
                  Special Combo Packs
                </button>
              </li>
              <li>
                <button onClick={() => setInfoTopic('about')}>About Cafe</button>
              </li>
              <li>
                <button onClick={() => setInfoTopic('fssai')}>
                  FSSAI &amp; Hygiene Info
                </button>
              </li>
              <li>
                <button onClick={() => setInfoTopic('bulk')}>
                  Birthday &amp; Bulk Orders
                </button>
              </li>
              <li>
                <button onClick={() => setTrackOpen(true)}>
                  Live Order Tracking
                </button>
              </li>
              <li>
                <button
                  className="highlight"
                  onClick={() => setInfoTopic('install')}
                >
                  Install {data.brand.name} App
                </button>
              </li>
              <li>
                <button className="highlight" onClick={onOpenAdmin}>
                  Owner Admin Dashboard →
                </button>
              </li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Policies &amp; Guidelines</h4>
            <ul className="footer-links">
              <li>
                <button onClick={() => setInfoTopic('terms')}>
                  Terms &amp; Conditions
                </button>
              </li>
              <li>
                <button onClick={() => setInfoTopic('privacy')}>
                  Privacy &amp; Data Policy
                </button>
              </li>
              <li>
                <button onClick={() => setInfoTopic('refund')}>
                  Refund &amp; Cancellation
                </button>
              </li>
              <li>
                <button onClick={() => setInfoTopic('delivery')}>
                  Delivery &amp; Packaging Info
                </button>
              </li>
              <li>
                <button
                  onClick={() => setCookiePrefsOpen(true)}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
                >
                  <Cookie size={13} /> Cookie Preferences
                </button>
              </li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Contact &amp; Hours</h4>
            <ul className="footer-links">
              <li style={{ color: '#cfc3b5', lineHeight: 1.5, fontSize: 13.5 }}>
                {data.brand.address}
              </li>
              <li>
                <a href={`tel:${data.brand.phone}`}>{data.brand.phone}</a>
              </li>
              <li>
                <a href={`mailto:${data.brand.email}`}>{data.brand.email}</a>
              </li>
              <li className="highlight" style={{ fontSize: 13.5 }}>
                {data.brand.hours}
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>
            © 2026 {data.brand.name} Cafe {data.brand.subtitle}. All rights
            reserved.
          </span>
          <span>Frontend Demo Mode • Cookies &amp; LocalStorage Sync Active</span>
        </div>
      </footer>

      {/* Modals & Drawers */}
      {activeItem && (
        <ItemModal item={activeItem} onClose={() => setActiveItem(null)} />
      )}
      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        onOrderPlaced={(order) => {
          setTrackQuery(order.id);
          setTrackOpen(true);
        }}
      />
      <TrackOrderModal
        open={trackOpen}
        onClose={() => setTrackOpen(false)}
        initialQuery={trackQuery}
      />
      <ReviewModal open={reviewOpen} onClose={() => setReviewOpen(false)} />
      <InfoModal topic={infoTopic} onClose={() => setInfoTopic(null)} />
      <CookieBanner
        forceOpenPrefs={cookiePrefsOpen}
        onClosePrefs={() => setCookiePrefsOpen(false)}
      />
    </div>
  );
}
