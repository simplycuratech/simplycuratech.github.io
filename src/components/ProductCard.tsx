import type { CSSProperties } from 'react';
import SpotlightCard from '@/components/SpotlightCard';
import { formatINR, type SeatProduct } from '@/data/siteData';

interface ProductCardProps {
  product: SeatProduct;
  compact?: boolean;
  onSelect: (id: string) => void;
}

export function ProductCard({ product, compact = false, onSelect }: ProductCardProps) {
  return (
    <a
      href={`#${product.id}`}
      onClick={(e) => {
        e.preventDefault();
        onSelect(product.id);
      }}
      className="group block text-[#1a1550] no-underline"
    >
      <SpotlightCard
        theme="light"
        spotlightColor="#2e2874"
        intensity={0.18}
        borderGlow={0.65}
        spotlightSize={260}
        className={`h-full rounded-[3px] border border-[#0e0b2b]/10 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:border-[#0e0b2b]/30 ${
          compact ? 'p-4 sm:p-5' : 'p-5 sm:p-6'
        }`}
        style={
          {
            '--spotlight-card-surface': '#f4f4f9',
            '--spotlight-card-border': 'rgba(14, 11, 43, 0.1)',
            '--spotlight-card-shadow': '0 2px 6px rgba(14, 11, 43, 0.04)',
          } as CSSProperties
        }
      >
        <img
          src={`/img/${product.images[0]}.webp`}
          alt={`${product.name} posture seat`}
          loading="lazy"
          className={`mb-4 w-full object-contain ${
            compact ? 'h-[160px] sm:h-[220px]' : 'h-[190px] sm:h-[230px]'
          }`}
        />
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="text-[19px] font-medium text-[#1a1550] sm:text-[21px]">{product.name}</h3>
          {product.price && (
            <span className="sc-num shrink-0 text-[16px] font-semibold text-[#2e2874]">
              {formatINR(product.price)}
            </span>
          )}
        </div>
        <p className="mt-1 text-[15px] text-[#5b5788] sm:text-[16px]">{product.line}</p>
      </SpotlightCard>
    </a>
  );
}
