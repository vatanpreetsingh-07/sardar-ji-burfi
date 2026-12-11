import React, { useState } from 'react';
import { Award, CheckCircle2, Flame, Milk, Send } from 'lucide-react';

export const BulkOrderSection: React.FC = () => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [occasion, setOccasion] = useState('Wedding Bhaji / Shagun Boxes');
  const [quantityKg, setQuantityKg] = useState('25 kg');
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittedRef(`BULK-${Math.floor(1000 + Math.random() * 9000)}`);
  };

  return (
    <section id="heritage" className="section">
      <div className="container">
        <div className="section-header">
          <div>
            <div className="section-kicker">Why Urlana Trusts Us</div>
            <h2 className="section-title">Pure Farm Milk, Iron Kadhais &amp; Zero Shortcuts</h2>
            <p className="section-subtitle">
              From daily morning prasad to grand Panipat &amp; Urlana wedding bhaji orders, every batch is cooked in
              house by Sardarji&apos;s halwais using fresh local dairy milk.
            </p>
          </div>
        </div>

        <div className="heritage-grid">
          <article className="heritage-card">
            <div className="heritage-icon-wrap">
              <Milk size={22} />
            </div>
            <h3>Direct Urlana Farm Khoya</h3>
            <p>
              Fresh buffalo and cow milk arrives before dawn from neighboring dairies in Urlana Kalan &amp; Khurd—never
              reconstituted milk powder.
            </p>
          </article>

          <article className="heritage-card">
            <div className="heritage-icon-wrap">
              <Flame size={22} />
            </div>
            <h3>Slow-Simmered Daily Batches</h3>
            <p>
              Our khoya burfi and danedar milk cake are simmered slowly in heavy iron kadhais for authentic caramelized
              aroma and silky texture.
            </p>
          </article>

          <article className="heritage-card">
            <div className="heritage-icon-wrap">
              <Award size={22} />
            </div>
            <h3>100% Pure Desi Ghee</h3>
            <p>
              Zero vanaspati, zero artificial essence, and zero synthetic preservatives. Every laddu, burfi, and jamun
              is crafted in pure desi ghee.
            </p>
          </article>
        </div>

        <div id="bulk-orders" className="bulk-banner">
          <div>
            <div
              style={{
                fontSize: '0.75rem',
                textTransform: 'uppercase',
                letterSpacing: '0.14em',
                color: '#ffd77b',
                fontWeight: 700,
                marginBottom: '0.45rem',
              }}
            >
              Weddings · Shagun Bhaji · Village Functions
            </div>
            <h3>Planning Bulk Mithai or Wedding Bhaji Boxes?</h3>
            <p>
              Custom printed family boxes, 1 kg to 500 kg fresh-prepared wedding bhaji trays, and special wholesale rates
              for Urlana, Madlauda, Israna, Assandh &amp; Panipat events.
            </p>
            <ul style={{ margin: 0, paddingLeft: '1.15rem', fontSize: '0.88rem', color: '#ffefd0' }}>
              <li>Dedicated fresh kadhai batch prepared on your event morning</li>
              <li>Complimentary tasting platter at Sardarji Burfi Wale, Urlana</li>
              <li>Sealed tamper-evident boxes ready for guest distribution</li>
            </ul>
          </div>

          <div className="bulk-form-card">
            {submittedRef ? (
              <div style={{ textAlign: 'center', padding: '1.25rem 0.5rem' }}>
                <CheckCircle2 size={44} color="#3D6B48" style={{ margin: '0 auto 0.65rem' }} />
                <h4 style={{ fontFamily: 'var(--font-display)', fontSize: '1.6rem', margin: '0 0 0.35rem' }}>
                  Bulk Inquiry Logged ({submittedRef})
                </h4>
                <p style={{ fontSize: '0.88rem', color: 'var(--ink-secondary)', margin: '0 0 1rem' }}>
                  Sardarji&apos;s counter team (+91 86890 00137) will call <strong>+91 {phone}</strong> shortly with custom wedding rates
                  for <strong>{quantityKg}</strong> ({occasion}).
                </p>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => {
                    setSubmittedRef(null);
                    setName('');
                    setPhone('');
                  }}
                >
                  Submit Another Inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                <h4 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', margin: '0 0 0.85rem' }}>
                  Request Wholesale / Bhaji Quote
                </h4>
                <div className="bulk-form-grid">
                  <div className="form-field">
                    <label htmlFor="bulk-name">Your Name</label>
                    <input
                      id="bulk-name"
                      required
                      placeholder="e.g. Gurpreet Singh"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </div>
                  <div className="form-field">
                    <label htmlFor="bulk-phone">Phone Number</label>
                    <input
                      id="bulk-phone"
                      required
                      type="tel"
                      pattern="[0-9]{10}"
                      placeholder="10-digit mobile"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                  </div>
                </div>
                <div className="bulk-form-grid">
                  <div className="form-field">
                    <label htmlFor="bulk-occasion">Occasion</label>
                    <select id="bulk-occasion" value={occasion} onChange={(e) => setOccasion(e.target.value)}>
                      <option>Wedding Bhaji / Shagun Boxes</option>
                      <option>Festival Corporate Gifting</option>
                      <option>Akhand Path / Langar / Bhandara</option>
                      <option>Birthday / Family Celebration</option>
                    </select>
                  </div>
                  <div className="form-field">
                    <label htmlFor="bulk-qty">Estimated Quantity</label>
                    <select id="bulk-qty" value={quantityKg} onChange={(e) => setQuantityKg(e.target.value)}>
                      <option>10 kg – 25 kg</option>
                      <option>25 kg – 50 kg</option>
                      <option>50 kg – 150 kg</option>
                      <option>150+ kg Grand Wedding</option>
                    </select>
                  </div>
                </div>
                <button type="submit" className="btn-primary" style={{ width: '100%' }}>
                  <Send size={16} /> Get Custom Event Quote
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
