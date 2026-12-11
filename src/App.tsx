import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Gift,
  MapPin,
  Phone,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Store,
} from 'lucide-react';
import {
  CATEGORIES,
  calculatePackPrice,
  SWEETS_CATALOG,
  type PackWeight,
  type SweetCategory,
  type SweetItem,
} from './data/sweets';
import { SweetCard } from './components/SweetCard';
import { SweetModal } from './components/SweetModal';
import { CartDrawer, type CartItem } from './components/CartDrawer';
import { GiftBoxBuilder } from './components/GiftBoxBuilder';
import { BulkOrderSection } from './components/BulkOrderSection';

export function App() {
  const [selectedCategory, setSelectedCategory] = useState<SweetCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [inspectedSweet, setInspectedSweet] = useState<SweetItem | null>(null);

  const filteredSweets = useMemo(() => {
    return SWEETS_CATALOG.filter((item) => {
      const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });
  }, [selectedCategory, searchQuery]);

  const totalCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const totalAmount = cartItems.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);

  const handleAddToCart = (sweet: SweetItem, weight: PackWeight) => {
    const unitPrice = calculatePackPrice(sweet.pricePerKg, weight);
    const cartKey = `${sweet.id}::${weight}`;

    setCartItems((prev) => {
      const existing = prev.find((c) => c.cartKey === cartKey);
      if (existing) {
        return prev.map((c) => (c.cartKey === cartKey ? { ...c, quantity: c.quantity + 1 } : c));
      }
      return [
        ...prev,
        {
          cartKey,
          id: sweet.id,
          name: sweet.name,
          weight,
          unitPrice,
          quantity: 1,
        },
      ];
    });
  };

  const handleAddCustomBox = (boxName: string, price: number, note: string) => {
    const cartKey = `custom-box::${Date.now()}`;
    setCartItems((prev) => [
      ...prev,
      {
        cartKey,
        id: 'custom-shagun-box',
        name: boxName,
        weight: '1kg Custom Box',
        unitPrice: price,
        quantity: 1,
        note,
      },
    ]);
    setIsCartOpen(true);
  };

  const handleUpdateQty = (cartKey: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.cartKey === cartKey ? { ...item, quantity: Math.max(0, item.quantity + delta) } : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  const handleRemoveItem = (cartKey: string) => {
    setCartItems((prev) => prev.filter((item) => item.cartKey !== cartKey));
  };

  return (
    <>
      <div className="top-ribbon">
        <strong>Fresh Morning Kadhai Batch Ready!</strong> Pure Farm Milk Khoya Burfi &amp; Desi Ghee Mithai · Free
        local delivery across <strong>Urlana &amp; nearby villages</strong> above ₹800
      </div>

      <header className="site-header">
        <div className="container header-inner">
          <a href="#top" className="brand-lockup">
            <div className="brand-crest" aria-hidden="true">
              <Store size={22} />
            </div>
            <div>
              <div className="brand-title">Sardarji Burfi Wale</div>
              <div className="brand-subtitle">Urlana · Pure Desi Ghee Mithai</div>
            </div>
          </a>

          <nav className="nav-links" aria-label="Primary navigation">
            <a href="#menu">Sweets Menu</a>
            <a href="#gift-builder">Custom Gift Box</a>
            <a href="#heritage">Our Purity</a>
            <a href="#bulk-orders">Wedding Bhaji</a>
            <a href="#visit">Visit Urlana Shop</a>
          </nav>

          <div className="header-actions">
            <span className="location-pill">
              <MapPin size={14} color="#6B1D2F" /> Urlana, Panipat
            </span>
            <button type="button" className="cart-trigger" onClick={() => setIsCartOpen(true)}>
              <ShoppingBag size={17} />
              <span>{totalAmount > 0 ? `₹${totalAmount}` : 'Basket'}</span>
              <span className="cart-count-badge">{totalCount}</span>
            </button>
          </div>
        </div>
      </header>

      <main id="top">
        <section className="hero-section">
          <div className="container hero-grid">
            <div>
              <div className="hero-eyebrow">
                <Sparkles size={14} /> Urlana&apos;s Favourite Khoya Burfi House
              </div>
              <h1 className="hero-title">
                Handmade <span>Khoya Burfi</span> &amp; Pure Desi Ghee Mithai from Urlana
              </h1>
              <p className="hero-description">
                At <strong>Sardarji Burfi Wale</strong>, every morning begins with fresh farm buffalo milk simmered in
                heavy iron kadhais, stone-ground besan, Kashmiri saffron, and pure desi ghee—crafted fresh for your
                family celebrations.
              </p>

              <div className="hero-cta-row">
                <a href="#menu" className="btn-primary">
                  Shop Fresh Mithai
                </a>
                <a href="#gift-builder" className="btn-secondary">
                  <Gift size={17} /> Build a 1 kg Gift Box
                </a>
              </div>

              <div className="hero-trust-strip">
                <div className="trust-item">
                  <ShieldCheck size={19} className="trust-icon" />
                  <div>
                    <strong>100% Pure Khoya</strong>
                    <span>Zero milk powder or starch</span>
                  </div>
                </div>
                <div className="trust-item">
                  <CheckCircle2 size={19} className="trust-icon" />
                  <div>
                    <strong>Desi Ghee Only</strong>
                    <span>No vanaspati or dalda ever</span>
                  </div>
                </div>
                <div className="trust-item">
                  <Clock size={19} className="trust-icon" />
                  <div>
                    <strong>Same-Day Fresh</strong>
                    <span>Urlana pickup &amp; village delivery</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="hero-showcase">
              <div className="hero-card">
                <img
                  src="/images/hero-burfi.jpg"
                  alt="Sardarji Burfi Wale Urlana Special Khoya Burfi on brass platter"
                  className="hero-card-media"
                />
                <div className="hero-floating-badge">
                  <div>
                    <h3>Urlana Special Khoya Burfi</h3>
                    <p>Fresh morning batch · Pistachio &amp; cardamom</p>
                  </div>
                  <div className="hero-price-pill">₹580 / kg</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="menu" className="section">
          <div className="container">
            <div className="section-header">
              <div>
                <div className="section-kicker">Fresh From Our Urlana Counter</div>
                <h2 className="section-title">Explore Pure Desi Ghee Sweets</h2>
                <p className="section-subtitle">
                  Choose your preferred pack size (250 g, 500 g, 1 kg, or 2 kg family pack). Click any sweet to view
                  full ingredients and shelf life.
                </p>
              </div>
            </div>

            <div className="catalog-toolbar">
              <div className="category-pills" role="tablist" aria-label="Sweet categories">
                {CATEGORIES.map((category) => (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={selectedCategory === category}
                    className={`category-pill ${selectedCategory === category ? 'active' : ''}`}
                    onClick={() => setSelectedCategory(category)}
                  >
                    {category}
                  </button>
                ))}
              </div>

              <div className="search-box">
                <Search size={16} />
                <input
                  type="search"
                  placeholder="Search burfi, laddu, kaju katli..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  aria-label="Search sweets"
                />
              </div>
            </div>

            {filteredSweets.length === 0 ? (
              <div
                style={{
                  textAlign: 'center',
                  padding: '3rem 1rem',
                  background: 'var(--bg-card)',
                  borderRadius: '16px',
                  border: '1px solid var(--border-warm)',
                }}
              >
                <p style={{ margin: '0 0 0.75rem', fontWeight: 600 }}>
                  No sweets matched &ldquo;{searchQuery}&rdquo; in {selectedCategory}.
                </p>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => {
                    setSelectedCategory('All');
                    setSearchQuery('');
                  }}
                >
                  Show All Sweets
                </button>
              </div>
            ) : (
              <div className="product-grid">
                {filteredSweets.map((sweet) => (
                  <SweetCard
                    key={sweet.id}
                    sweet={sweet}
                    onAddToCart={handleAddToCart}
                    onInspect={setInspectedSweet}
                  />
                ))}
              </div>
            )}
          </div>
        </section>

        <GiftBoxBuilder onAddCustomBox={handleAddCustomBox} />

        <BulkOrderSection />
      </main>

      <footer id="visit" className="site-footer">
        <div className="container">
          <div className="footer-grid">
            <div>
              <h3 className="footer-title">Sardarji Burfi Wale</h3>
              <p style={{ margin: '0 0 0.9rem', fontSize: '0.9rem', color: 'rgba(243,230,209,0.82)', maxWidth: '40ch' }}>
                Authentic Urlana khoya burfi, danedar milk cake, desi ghee laddus, and wedding bhaji boxes prepared
                fresh every single day with uncompromising purity.
              </p>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', color: '#ffd77b', fontSize: '0.86rem' }}>
                <MapPin size={16} /> Main Bazaar Road, Urlana Kalan, Panipat, Haryana 132113
              </div>
            </div>

            <div>
              <h4 className="footer-heading">Shop Timings &amp; Contact</h4>
              <ul className="footer-list">
                <li>Open Daily: 7:00 AM – 9:30 PM</li>
                <li>Morning Khoya Batch: 7:30 AM Sharp</li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <Phone size={14} /> Counter, UPI &amp; Bulk Orders:{' '}
                  <a href="tel:+918689000137" style={{ color: '#ffd77b', textDecoration: 'none', fontWeight: 600 }}>
                    +91 86890 00137
                  </a>
                </li>
                <li>Local Delivery: Urlana Kalan, Urlana Khurd, Madlauda &amp; nearby Panipat villages</li>
              </ul>
            </div>

            <div>
              <h4 className="footer-heading">Popular Varieties</h4>
              <ul className="footer-list">
                <li>Urlana Special Khoya Burfi</li>
                <li>Shahi Pista &amp; Kesar Burfi</li>
                <li>Danedar Kalakand (Milk Cake)</li>
                <li>Desi Ghee Besan &amp; Motichoor Laddu</li>
                <li>Wedding Shagun &amp; Bhaji Boxes</li>
              </ul>
            </div>
          </div>

          <div className="footer-bottom">
            <span>© {new Date().getFullYear()} Sardarji Burfi Wale, Urlana. All rights reserved.</span>
            <span>Made with pure farm milk &amp; desi ghee</span>
          </div>
        </div>
      </footer>

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cartItems}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearCart={() => setCartItems([])}
      />

      <SweetModal
        sweet={inspectedSweet}
        onClose={() => setInspectedSweet(null)}
        onAddToCart={handleAddToCart}
      />
    </>
  );
}

export default App;
