import React from 'react';

interface BrandLogoProps {
  variant?: 'dark' | 'light';
  size?: 'sm' | 'md' | 'lg';
}

export const BrandLogo: React.FC<BrandLogoProps> = ({variant = 'light', size = 'md'}) => {
  const boxSize =
    size === 'lg' ? 'h-12 w-12 rounded-2xl' : size === 'sm' ? 'h-8 w-8 rounded-xl' : 'h-9 w-9 rounded-xl';
  const textSize =
    size === 'lg' ? 'text-2xl' : size === 'sm' ? 'text-lg' : 'text-xl';

  return (
    <div className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <div
        className={`${boxSize} flex items-center justify-center bg-amber-400 text-emerald-950 font-display font-extrabold shadow-xs`}
        aria-hidden="true"
      >
        <span className={size === 'lg' ? 'text-2xl leading-none' : 'text-lg leading-none'}>B</span>
      </div>
      <span
        className={`${textSize} font-display font-extrabold tracking-tight ${
          variant === 'dark' ? 'text-white' : 'text-emerald-950'
        }`}
      >
        BAB<span className={variant === 'dark' ? 'text-amber-300' : 'text-emerald-700'}>UNJ</span>
      </span>
    </div>
  );
};
