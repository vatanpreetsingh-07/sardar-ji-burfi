import React, { useState } from 'react';
import { Check, Gift, Plus, Sparkles, X } from 'lucide-react';
import {
  calculatePackPrice,
  CUSTOM_BOX_ELIGIBLE_IDS,
  SWEETS_CATALOG,
} from '../data/sweets';

interface GiftBoxBuilderProps {
  onAddCustomBox: (boxName: string, price: number, note: string) => void;
}

const BOX_STYLES = [
  { id: 'velvet', label: 'Maroon Velvet & Gold Box', extra: 60 },
  { id: 'brass', label: 'Urlana Heritage Tin', extra: 110 },
  { id: 'classic', label: 'Classic Ivory Shagun Box', extra: 0 },
] as const;

export const GiftBoxBuilder: React.FC<GiftBoxBuilderProps> = ({ onAddCustomBox }) => {
  const eligibleSweets = SWEETS_CATALOG.filter((s) => CUSTOM_BOX_ELIGIBLE_IDS.includes(s.id));
  const [selectedIds, setSelectedIds] = useState<string[]>([
    'urlana-plain-khoya-burfi',
    'shahi-pista-kesar-burfi',
    'royal-kaju-katli',
    'desi-ghee-besan-laddu',
  ]);
  const [boxStyle, setBoxStyle] = useState<(typeof BOX_STYLES)[number]['id']>('velvet');
  const [giftNote, setGiftNote] = useState('');
  const [justAdded, setJustAdded] = useState(false);

  const selectedItems = selectedIds
    .map((id) => eligibleSweets.find((s) => s.id === id))
    .filter((s): s is NonNullable<typeof s> => Boolean(s));

  const activeBox = BOX_STYLES.find((b) => b.id === boxStyle) ?? BOX_STYLES[0];
  const sweetsTotal = selectedItems.reduce(
    (sum, s) => sum + calculatePackPrice(s.pricePerKg, '250g'),
    0,
  );
  const totalBoxPrice = sweetsTotal + activeBox.extra;

  const toggleAddSweet = (id: string) => {
    if (selectedIds.length >= 4) return;
    setSelectedIds((prev) => [...prev, id]);
  };

  const removeSlot = (index: number) => {
    setSelectedIds((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleAddBox = () => {
    if (selectedItems.length < 4) return;
    const names = selectedItems.map((s) => s.name.replace('Urlana Special ', '')).join(', ');
    const noteText = `${activeBox.label}: ${names}${giftNote.trim() ? ` · Card: "${giftNote.trim()}"` : ''}`;
    onAddCustomBox(`Custom 4-Sweet Box (${activeBox.label})`, totalBoxPrice, noteText);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 2000);
  };

  return (
    <section id="gift-builder" className="section section-muted">
      <div className="container">
        <div className="section-header">
          <div>
            <div className="section-kicker">Custom Shagun &amp; Festive Hampers</div>
            <h2 className="section-title">Build Your Own 1 kg Mithai Box</h2>
            <p className="section-subtitle">
              Pick any 4 varieties (250 g each) freshly packed side-by-side at our Urlana counter for weddings,
              relatives, Lohri, Rakhi, or Diwali gifting.
            </p>
          </div>
        </div>

        <div className="builder-layout">
          <div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '0.85rem',
              }}
            >
              <strong style={{ fontSize: '0.92rem' }}>
                Select 4 Varieties (250 g compartments) · {selectedItems.length}/4 chosen
              </strong>
              {selectedItems.length < 4 && (
                <span style={{ fontSize: '0.8rem', color: 'var(--maroon)', fontWeight: 600 }}>
                  Pick {4 - selectedItems.length} more
                </span>
              )}
            </div>

            <div className="builder-grid">
              {eligibleSweets.map((sweet) => {
                const count = selectedIds.filter((id) => id === sweet.id).length;
                const price250 = calculatePackPrice(sweet.pricePerKg, '250g');
                return (
                  <button
                    key={sweet.id}
                    type="button"
                    className={`builder-item ${count > 0 ? 'selected' : ''}`}
                    onClick={() => toggleAddSweet(sweet.id)}
                    disabled={selectedIds.length >= 4}
                  >
                    <div>
                      <div className="builder-item-title">{sweet.name}</div>
                      <div className="builder-item-sub">250 g · ₹{price250}</div>
                    </div>
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.25rem',
                        fontSize: '0.78rem',
                        fontWeight: 700,
                        color: count > 0 ? 'var(--maroon)' : 'var(--ink-secondary)',
                      }}
                    >
                      {count > 0 ? `${count}× Added` : <Plus size={16} />}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="builder-summary">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--maroon)' }}>
              <Gift size={20} />
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', margin: 0 }}>
                Your Custom 1 kg Box
              </h3>
            </div>

            <div className="slot-pills">
              {[0, 1, 2, 3].map((slotIndex) => {
                const item = selectedItems[slotIndex];
                return (
                  <div key={slotIndex} className={`slot-pill ${item ? 'filled' : ''}`}>
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {item ? item.name : `Slot ${slotIndex + 1} (Empty)`}
                    </span>
                    {item && (
                      <button
                        type="button"
                        onClick={() => removeSlot(slotIndex)}
                        aria-label={`Remove ${item.name} from slot ${slotIndex + 1}`}
                        style={{
                          border: 'none',
                          background: 'transparent',
                          color: 'var(--maroon)',
                          cursor: 'pointer',
                          padding: 0,
                          display: 'grid',
                        }}
                      >
                        <X size={14} />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="form-field">
              <label htmlFor="box-finish">Presentation Box Finish</label>
              <select
                id="box-finish"
                value={boxStyle}
                onChange={(e) => setBoxStyle(e.target.value as (typeof BOX_STYLES)[number]['id'])}
              >
                {BOX_STYLES.map((style) => (
                  <option key={style.id} value={style.id}>
                    {style.label} {style.extra > 0 ? `(+₹${style.extra})` : '(Included)'}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="gift-note">Personalized Greeting Card (Optional)</label>
              <input
                id="gift-note"
                placeholder="e.g. Warm Diwali Wishes from Sharma Family"
                value={giftNote}
                onChange={(e) => setGiftNote(e.target.value)}
              />
            </div>

            <div className="summary-total" style={{ marginBottom: '0.85rem' }}>
              <span>Box Total (1 kg)</span>
              <span>₹{selectedItems.length === 4 ? totalBoxPrice : '—'}</span>
            </div>

            <button
              type="button"
              className="btn-primary"
              style={{ width: '100%', opacity: selectedItems.length < 4 ? 0.6 : 1 }}
              disabled={selectedItems.length < 4}
              onClick={handleAddBox}
            >
              {justAdded ? (
                <>
                  <Check size={17} /> Added Custom Box to Basket!
                </>
              ) : (
                <>
                  <Sparkles size={17} /> Add Custom Box · ₹{totalBoxPrice}
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
