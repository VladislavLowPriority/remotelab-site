import { useState } from 'react';
import { BRAND_ASSETS } from '../data/siteData';

interface BrandMarkProps {
  variant?: 'rl' | 'edge';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<BrandMarkProps['size']>, string> = {
  sm: 'w-8 h-8 rounded-[7px]',
  md: 'w-10 h-10 rounded-[9px]',
  lg: 'w-14 h-14 rounded-[12px]',
  xl: 'w-16 h-16 rounded-[14px]',
};

export function BrandMark({ variant = 'rl', size = 'sm', className = '' }: BrandMarkProps) {
  const [failed, setFailed] = useState(false);
  const src = variant === 'edge' ? BRAND_ASSETS.rlEdgeLogo : BRAND_ASSETS.rlLogo;
  const alt = variant === 'edge' ? 'Логотип RL EDGE' : 'Логотип RemoteLab';

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden bg-[#0a0422] select-none ${SIZE_CLASSES[size]} ${className}`}
    >
      {failed ? (
        <span className="font-display font-extrabold text-white tracking-tight text-xs leading-none text-center">
          {variant === 'edge' ? 'RL EDGE' : 'RL'}
        </span>
      ) : (
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="w-full h-full object-cover scale-[1.14]"
        />
      )}
    </span>
  );
}
