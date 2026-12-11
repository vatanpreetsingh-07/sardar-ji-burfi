import React, { useState } from 'react';
import { Clock, ShieldCheck, ShoppingBag, Star, X } from 'lucide-react';
import {
  calculatePackPrice,
  WEIGHT_MULTIPLIERS,
  type PackWeight,
  type SweetItem,
} from '../data/sweets';
import { SweetArtwork } from './SweetArtwork';

interface SweetModalProps {
  sweet: SweetItem | null;
  onClose: () => void;
  onAddToCart: (sweet: SweetItem, weight: PackWeight) => void;
}

export const SweetModal: React.FC<SweetModalProps> = ({ sweet, onClose, onAddToCart }) => {
  const [selectedWeight, setSelectedWeight] = useState<PackWeight>(sweet?.availableWeights[1] ?? '500g');

  if (!sweet) return null;

  const activeWeight = sweet.availableWeights.includes(selectedWeight)
    ? selectedWeight
    : sweet.availableWeights[0];
  const price = calculatePackPrice(sweet.pricePerKg, activeWeight);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <div style={{ position: 'relative', aspectRatio: '16 / 9', overflow: 'hidden', background: '#f2e4cc' }}>
          <SweetArtwork sweet={sweet} />
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close details"
            style={{ position: 'absolute', top: '0.9rem', right: '0.9rem' }}
          >
            <X size={18} />
          </button>
        </div>

        <div style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
            <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--saffron)', textTransform: 'uppercase' }}>
              {sweet.category}
            </span>
            <span className="rating-pill">
              <Star size={14} fill="currentColor" /> {sweet.rating.toFixed(1)} ({sweet.reviewCount} reviews)
            </span>
          </div>

          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', margin: '0.25rem 0 0' }}>
            {sweet.name}
          </h2>
          <div style={{ fontSize: '0.88rem', color: 'var(--saffron)', fontWeight: 600, marginBottom: '0.85rem' }}>
            {sweet.punjabiSubtitle}
          </div>

          <p style={{ color: 'var(--ink-secondary)', fontSize: '0.95rem', margin: '0 0 1.2rem' }}>
            {sweet.description}
          </p>

          <div
            style={{
              display: 'grid',
              gap: '0.65rem',
              background: 'var(--bg-cream)',
              padding: '0.95rem',
              borderRadius: '12px',
              border: '1px solid var(--border-warm)',
              marginBottom: '1.25rem',
              fontSize: '0.84rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <ShieldCheck size={16} color="#3D6B48" />
              <span>
                <strong>Pure Ingredients:</strong> {sweet.ingredients.join(' · ')}
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Clock size={16} color="#C9841A" />
              <span>
                <strong>Shelf Life:</strong> {sweet.shelfLife}
              </span>
            </div>
          </div>

          <div style={{ marginBottom: '1.25rem' }}>
            <div style={{ fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.45rem', color: 'var(--ink-secondary)' }}>
              Choose Pack Size
            </div>
            <div className="weight-selector">
              {sweet.availableWeights.map((weight) => (
                <button
                  key={weight}
                  type="button"
                  className={`weight-btn ${activeWeight === weight ? 'active' : ''}`}
                  onClick={() => setSelectedWeight(weight)}
                >
                  {WEIGHT_MULTIPLIERS[weight].label} — ₹{calculatePackPrice(sweet.pricePerKg, weight)}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
            <div>
              <strong style={{ fontSize: '1.5rem', color: 'var(--maroon-dark)' }}>₹{price}</strong>
              <span style={{ display: 'block', fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
                Inclusive of hygienic food-grade box
              </span>
            </div>
            <button
              type="button"
              className="btn-primary"
              onClick={() => {
                onAddToCart(sweet, activeWeight);
                onClose();
              }}
            >
              <ShoppingBag size={17} /> Add {activeWeight} to Basket
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
