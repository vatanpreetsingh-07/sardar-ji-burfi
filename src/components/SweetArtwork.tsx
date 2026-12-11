import React, { useState } from 'react';
import type { SweetItem } from '../data/sweets';

interface SweetArtworkProps {
  sweet: SweetItem;
  className?: string;
}

export const SweetArtwork: React.FC<SweetArtworkProps> = ({ sweet, className }) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (sweet.image && !imgFailed) {
    return (
      <img
        src={sweet.image}
        alt={sweet.name}
        className={className}
        loading="lazy"
        onError={() => setImgFailed(true)}
      />
    );
  }

  return (
    <svg
      viewBox="0 0 400 280"
      className={className}
      role="img"
      aria-label={sweet.name}
      style={{ width: '100%', height: '100%', display: 'block' }}
    >
      <defs>
        <linearGradient id={`bg-${sweet.id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFF4DE" />
          <stop offset="100%" stopColor={sweet.accentColor} stopOpacity="0.28" />
        </linearGradient>
        <linearGradient id={`plate-${sweet.id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#E6BA5E" />
          <stop offset="100%" stopColor="#9A641B" />
        </linearGradient>
      </defs>
      <rect width="400" height="280" fill={`url(#bg-${sweet.id})`} />
      <circle cx="200" cy="148" r="96" fill={`url(#plate-${sweet.id})`} opacity="0.24" />
      <ellipse cx="200" cy="164" rx="112" ry="52" fill={`url(#plate-${sweet.id})`} opacity="0.88" />
      <ellipse cx="200" cy="160" rx="100" ry="44" fill="#FFF8EC" opacity="0.92" />

      {sweet.motif === 'burfi' && (
        <g>
          <rect x="130" y="106" width="60" height="46" rx="6" fill={sweet.accentColor} opacity="0.9" />
          <rect x="196" y="100" width="62" height="48" rx="6" fill="#F4D799" stroke={sweet.accentColor} strokeWidth="2" />
          <rect x="162" y="132" width="64" height="46" rx="6" fill={sweet.accentColor} />
          <ellipse cx="194" cy="144" rx="7" ry="3.5" fill="#4B7B54" />
          <ellipse cx="228" cy="116" rx="6" ry="3" fill="#4B7B54" />
          <circle cx="176" cy="147" r="3" fill="#8C2332" />
        </g>
      )}

      {sweet.motif === 'laddu' && (
        <g>
          <circle cx="164" cy="148" r="28" fill={sweet.accentColor} />
          <circle cx="232" cy="148" r="28" fill={sweet.accentColor} opacity="0.92" />
          <circle cx="198" cy="122" r="30" fill="#E59A28" />
          <circle cx="191" cy="116" r="3" fill="#FFF4D1" />
          <circle cx="207" cy="126" r="2.8" fill="#4B7B54" />
          <circle cx="168" cy="144" r="2.6" fill="#FFF4D1" />
          <circle cx="226" cy="143" r="2.6" fill="#4B7B54" />
        </g>
      )}

      {sweet.motif === 'kalakand' && (
        <g>
          <rect x="132" y="114" width="64" height="54" rx="5" fill="#D59A53" />
          <rect x="132" y="128" width="64" height="24" fill="#8B481B" opacity="0.45" />
          <rect x="202" y="110" width="66" height="58" rx="5" fill="#E0AB62" />
          <rect x="202" y="126" width="66" height="24" fill="#7D3E16" opacity="0.45" />
          <circle cx="164" cy="118" r="3" fill="#4B7B54" />
          <circle cx="235" cy="116" r="3" fill="#4B7B54" />
        </g>
      )}

      {sweet.motif === 'katli' && (
        <g>
          <polygon points="150,120 190,104 208,142 168,158" fill="#EFE4CE" stroke="#C5B293" strokeWidth="2" />
          <polygon points="196,112 238,98 256,136 214,150" fill="#F7EFE0" stroke="#C5B293" strokeWidth="2" />
          <polygon points="172,144 214,130 232,166 190,180" fill="#E7D8BE" stroke="#C5B293" strokeWidth="2" />
        </g>
      )}

      {sweet.motif === 'jamun' && (
        <g>
          <circle cx="165" cy="144" r="24" fill="#6F2712" />
          <circle cx="230" cy="144" r="24" fill="#7E2E16" />
          <circle cx="198" cy="126" r="25" fill="#621E0C" />
          <circle cx="190" cy="118" r="5" fill="#B55A32" opacity="0.45" />
          <circle cx="198" cy="126" r="2.5" fill="#4B7B54" />
        </g>
      )}

      {sweet.motif === 'box' && (
        <g>
          <rect x="128" y="102" width="144" height="84" rx="10" fill="#6B1D2F" stroke="#E4A834" strokeWidth="3" />
          <line x1="200" y1="102" x2="200" y2="186" stroke="#E4A834" strokeWidth="2" />
          <line x1="128" y1="144" x2="272" y2="144" stroke="#E4A834" strokeWidth="2" />
          <rect x="142" y="112" width="44" height="22" rx="4" fill="#F2D18A" />
          <rect x="214" y="112" width="44" height="22" rx="4" fill="#7FA97D" />
          <circle cx="164" cy="164" r="13" fill="#D98A26" />
          <circle cx="236" cy="164" r="13" fill="#EFE4CE" />
        </g>
      )}
    </svg>
  );
};
