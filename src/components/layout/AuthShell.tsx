import React from 'react';
import { Link } from 'react-router-dom';
import Logo from './Logo';

// Foto de ambiente (Unsplash). Decorativa: no representa un evento concreto.
const AUTH_PHOTO = 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=1400&q=75&auto=format&fit=crop';

interface AuthShellProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

/** Layout de acceso: formulario sobre tarjeta + panel fotográfico en escritorio. */
export const AuthShell: React.FC<AuthShellProps> = ({ title, subtitle, children, footer }) => (
  <div className="page-container py-8 md:py-12">
    <div className="grid overflow-hidden rounded-[22px] bg-surface shadow-lifted md:rounded-hero lg:min-h-[640px] lg:grid-cols-2">
      <div className="flex flex-col justify-center px-5 py-8 sm:px-10 lg:px-14 lg:py-12">
        <Link to="/" className="mb-8 inline-flex w-fit rounded-lg" aria-label="EntradasYa, ir a la cartelera">
          <Logo size="sm" />
        </Link>
        <h1 className="font-display text-[32px] font-extrabold leading-tight tracking-[-0.02em] md:text-[40px]">
          {title}
        </h1>
        <p className="mt-2 max-w-[44ch] text-muted-foreground">{subtitle}</p>
        <div className="mt-8 w-full max-w-[420px]">{children}</div>
        {footer && <div className="mt-8 w-full max-w-[420px]">{footer}</div>}
      </div>

      <div className="relative hidden lg:block" aria-hidden="true">
        <img src={AUTH_PHOTO} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/30 to-ink/0" />
        <div className="absolute inset-x-12 bottom-12 text-white">
          <p className="font-display text-[44px] font-extrabold leading-[0.98] tracking-[-0.02em]">
            Conciertos, festivales, teatro y más.
          </p>
          <p className="mt-3 max-w-[40ch] text-[17px] text-white/85">
            Compra en minutos y entra con tu código QR.
          </p>
        </div>
      </div>
    </div>
  </div>
);

export default AuthShell;
