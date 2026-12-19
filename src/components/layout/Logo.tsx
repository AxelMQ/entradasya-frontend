import React from 'react';

interface LogoProps {
  size?: 'md' | 'sm';
}

/** Marca de EntradasYa: boleto rojo girado + palabra en Bricolage (DESIGN.md › Navigation). */
export const Logo: React.FC<LogoProps> = ({ size = 'md' }) => {
  const box = size === 'md' ? 'h-[34px] w-[34px] rounded-[10px]' : 'h-7 w-7 rounded-lg';
  const icon = size === 'md' ? 'h-5 w-5' : 'h-4 w-4';
  const text = size === 'md' ? 'text-[23px]' : 'text-lg';

  return (
    <span className="flex items-center gap-2.5">
      <span className={`${box} grid -rotate-[8deg] place-items-center bg-brand`} aria-hidden="true">
        <svg viewBox="0 0 24 24" className={icon} fill="#fff">
          <path d="M2 9a3 3 0 0 1 3-3h14a3 3 0 0 1 3 3v1a2 2 0 0 0 0 4v1a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3v-1a2 2 0 0 0 0-4V9z" />
        </svg>
      </span>
      <span className={`${text} font-display font-extrabold leading-none tracking-[-0.03em] text-foreground`}>
        entradasya
      </span>
    </span>
  );
};

export default Logo;
