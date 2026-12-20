import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { LogOut, Menu, X, QrCode, Search } from 'lucide-react';
import type { UserRole } from '../../types';
import Logo from './Logo';

interface NavItem {
  to: string;
  label: string;
}

const NAV_BY_ROLE: Record<UserRole, NavItem[]> = {
  cliente: [
    { to: '/my-tickets', label: 'Mis entradas' },
    { to: '/my-orders', label: 'Mis compras' },
  ],
  organizador: [
    { to: '/organizer/events', label: 'Mis eventos' },
    { to: '/organizer/events/new', label: 'Crear evento' },
  ],
  portero: [{ to: '/checkin', label: 'Control de puerta' }],
};

const ROLE_LABEL: Record<UserRole, string> = {
  cliente: 'Cliente',
  organizador: 'Organizador',
  portero: 'Portero',
};

const ROLE_CHIP: Record<UserRole, string> = {
  cliente: 'bg-brand-soft text-brand-deep',
  organizador: 'bg-success-soft text-success-deep',
  portero: 'bg-spotlight-soft text-warning-deep',
};

/** Búsqueda de la cartelera sincronizada con `/?q=` (DESIGN.md › Navigation). */
const NavSearch: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const onBillboard = location.pathname === '/';
  const [draft, setDraft] = useState('');
  const value = onBillboard ? params.get('q') ?? '' : draft;

  const update = (next: string) => {
    if (onBillboard) {
      const p = new URLSearchParams(params);
      if (next) p.set('q', next);
      else p.delete('q');
      setParams(p, { replace: true });
    } else {
      setDraft(next);
    }
  };

  return (
    <form
      role="search"
      className="relative hidden w-full max-w-[440px] lg:block"
      onSubmit={(e) => {
        e.preventDefault();
        if (!onBillboard) navigate(value.trim() ? `/?q=${encodeURIComponent(value.trim())}` : '/');
      }}
    >
      <label htmlFor="nav-search" className="sr-only">
        Buscar eventos
      </label>
      <Search className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
      <input
        id="nav-search"
        type="search"
        value={value}
        onChange={(e) => update(e.target.value)}
        placeholder="Busca eventos, artistas o recintos"
        className="h-[46px] w-full rounded-full border border-line bg-canvas pl-11 pr-4 text-[15px] text-foreground placeholder:text-muted-foreground transition-colors focus:border-brand focus:bg-surface focus:outline-none focus:ring-[3px] focus:ring-brand-soft"
      />
    </form>
  );
};

export const Navbar: React.FC = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  // Cierra el menú móvil al navegar
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const items: NavItem[] = [
    { to: '/', label: 'Cartelera' },
    ...(isAuthenticated && user ? NAV_BY_ROLE[user.role] ?? [] : []),
  ];

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-line bg-surface">
      <div className="page-container">
        <div className="flex h-16 items-center gap-8 md:h-[72px]">
          <Link to="/" className="shrink-0 rounded-lg" aria-label="EntradasYa, ir a la cartelera">
            <Logo />
          </Link>

          <NavSearch />

          {/* Enlaces de escritorio */}
          <ul className="hidden items-center gap-7 md:flex">
            {items.map((item) => (
              <li key={item.to}>
                <Link
                  to={item.to}
                  aria-current={isActive(item.to) ? 'page' : undefined}
                  className={`relative flex items-center gap-1.5 py-2 text-[15px] font-semibold transition-colors duration-150 after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:rounded-full after:transition-colors ${
                    isActive(item.to)
                      ? 'text-foreground after:bg-brand'
                      : 'text-muted-foreground after:bg-transparent hover:text-foreground'
                  }`}
                >
                  {item.to === '/checkin' && <QrCode className="h-4 w-4" aria-hidden="true" />}
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>

          {/* Sesión */}
          <div className="ml-auto hidden items-center gap-4 md:flex">
            {isAuthenticated && user ? (
              <>
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <p className="text-sm font-semibold leading-tight text-foreground">{user.name}</p>
                    <span
                      className={`mt-0.5 inline-block rounded-full px-2 py-px text-[13px] font-bold ${ROLE_CHIP[user.role]}`}
                    >
                      {ROLE_LABEL[user.role]}
                    </span>
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  className="grid h-10 w-10 place-items-center rounded-full text-muted-foreground transition-colors duration-150 hover:bg-danger-soft hover:text-danger"
                  aria-label="Cerrar sesión"
                  title="Cerrar sesión"
                >
                  <LogOut className="h-5 w-5" />
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-[15px] font-semibold text-foreground transition-colors hover:text-brand"
                >
                  Iniciar sesión
                </Link>
                <Link to="/register" className="btn-primary h-10">
                  Registrarse
                </Link>
              </>
            )}
          </div>

          {/* Botón de menú móvil */}
          <button
            onClick={() => setMobileMenuOpen((open) => !open)}
            className="ml-auto grid h-10 w-10 place-items-center rounded-full text-foreground transition-colors hover:bg-canvas md:hidden"
            aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-menu"
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Menú móvil */}
      {mobileMenuOpen && (
        <div id="mobile-menu" className="border-t border-line bg-surface md:hidden">
          <div className="page-container space-y-4 pb-5 pt-3">
            {isAuthenticated && user && (
              <div className="flex items-center justify-between rounded-card bg-canvas px-4 py-3">
                <div>
                  <p className="text-sm font-semibold text-foreground">{user.name}</p>
                  <span
                    className={`mt-0.5 inline-block rounded-full px-2 py-px text-[13px] font-bold ${ROLE_CHIP[user.role]}`}
                  >
                    {ROLE_LABEL[user.role]}
                  </span>
                </div>
                <button onClick={handleLogout} className="btn-secondary btn-sm">
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  Salir
                </button>
              </div>
            )}

            <ul className="space-y-1">
              {items.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    aria-current={isActive(item.to) ? 'page' : undefined}
                    className={`flex items-center gap-2 rounded-xl px-3 py-3 text-base font-semibold transition-colors ${
                      isActive(item.to) ? 'bg-brand-soft text-brand-deep' : 'text-foreground hover:bg-canvas'
                    }`}
                  >
                    {item.to === '/checkin' && <QrCode className="h-4 w-4" aria-hidden="true" />}
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>

            {!isAuthenticated && (
              <div className="grid grid-cols-2 gap-3 border-t border-line pt-4">
                <Link to="/login" className="btn-secondary">
                  Iniciar sesión
                </Link>
                <Link to="/register" className="btn-primary">
                  Registrarse
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
