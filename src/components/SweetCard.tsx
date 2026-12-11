import React, { useState } from 'react';
import { Check, Plus, Star } from 'lucide-react';
import {
  calculatePackPrice,
  type PackWeight,
  type SweetItem,
} from '../data/sweets';
import { SweetArtwork } from './SweetArtwork';

interface SweetCardProps {
  sweet: SweetItem;
  onAddToCart: (sweet: SweetItem, weight: PackWeight) => void;
  onInspect: (sweet: SweetItem) => void;
}

export const SweetCard: React.FC<SweetCardProps> = ({ sweet, onAddToCart, onInspect }) => {
  const defaultWeight = sweet.availableWeights.includes('500g') ? '500g' : sweet.availableWeights[0];
  const [selectedWeight, setSelectedWeight] = useState<PackWeight>(defaultWeight);
  const [justAdded, setJustAdded] = useState(false);

  const price = calculatePackPrice(sweet.pricePerKg, selectedWeight);

  const handleAdd = () => {
    onAddToCart(sweet, selectedWeight);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <article className="sweet-card">
      <div className="sweet-media" onClick={() => onInspect(sweet)}>
        <SweetArtwork sweet={sweet} />
        {sweet.badge && (
          <span className={`sweet-badge ${sweet.isSugarFree ? 'sugar-free' : ''}`}>
            {sweet.badge}
          </span>
        )}
        {sweet.isDesiGhee && <span className="sweet-ghee-tag">Pure Desi Ghee</span>}
      </div>

      <div className="sweet-body">
        <div className="sweet-meta-row">
          <span>{sweet.category}</span>
          <span className="rating-pill">
            <Star size={13} fill="currentColor" /> {sweet.rating.toFixed(1)} ({sweet.reviewCount})
          </span>
        </div>

        <h3 className="sweet-name" onClick={() => onInspect(sweet)}>
          {sweet.name}
        </h3>
        <div className="sweet-punjabi">{sweet.punjabiSubtitle}</div>
        <p className="sweet-desc">{sweet.description}</p>

        <div className="weight-selector" role="group" aria-label={`Pack weight for ${sweet.name}`}>
          {sweet.availableWeights.map((weight) => (
            <button
              key={weight}
              type="button"
              className={`weight-btn ${selectedWeight === weight ? 'active' : ''}`}
              onClick={() => setSelectedWeight(weight)}
            >
              {weight}
            </button>
          ))}
        </div>

        <div className="sweet-footer">
          <div className="price-block">
            <strong>₹{price}</strong>
            <span>₹{sweet.pricePerKg}/kg base</span>
          </div>

          <button
            type="button"
            className={`add-btn ${justAdded ? 'added' : ''}`}
            onClick={handleAdd}
          >
            {justAdded ? (
              <>
                <Check size={15} /> Added
              </>
            ) : (
              <>
                <Plus size={15} /> Add
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
};
