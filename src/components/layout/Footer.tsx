import React from 'react';
import { ShieldCheck, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import Logo from './Logo';
import { useAuth } from '../../context/AuthContext';
import { navItemsFor } from '../../lib/navigation';

// Enlaces para visitantes; con sesión se muestran los del rol (lib/navigation).
const GUEST_LINKS = [
  { to: '/', label: 'Cartelera de eventos' },
  { to: '/login', label: 'Iniciar sesión' },
  { to: '/register', label: 'Crear una cuenta' },
];

const DEMO_ACCOUNTS = [
  { role: 'Cliente', email: 'cliente@entradasya.com' },
  { role: 'Organizador', email: 'organizador@entradasya.com' },
  { role: 'Portero', email: 'portero@entradasya.com' },
];

export const Footer: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  const links = isAuthenticated && user ? navItemsFor(user.role) : GUEST_LINKS;

  return (
    <footer className="mt-auto border-t border-line bg-surface">
      <div className="page-container pb-8 pt-12">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="space-y-4 md:col-span-5">
            <Logo size="sm" />
            <p className="max-w-sm text-sm text-muted-foreground">
              Plataforma digital para la compra transparente, emisión instantánea y control de acceso seguro para
              los mejores conciertos, festivales y eventos en vivo.
            </p>
            <div className="flex flex-wrap gap-2">
              <span className="chip bg-canvas text-muted-foreground">
                <ShieldCheck className="h-4 w-4 text-success" aria-hidden="true" />
                DevSecOps Compliant
              </span>
              <span className="chip bg-canvas text-muted-foreground">
                <Zap className="h-4 w-4 text-brand" aria-hidden="true" />
                Alta disponibilidad
              </span>
            </div>
          </div>

          <nav aria-labelledby="footer-platform" className="md:col-span-3">
            <h2 id="footer-platform" className="mb-4 text-sm font-bold text-foreground">
              Plataforma
            </h2>
            <ul className="space-y-2.5 text-sm">
              {links.map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className="text-muted-foreground transition-colors hover:text-foreground">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="md:col-span-4">
            <h2 className="mb-4 text-sm font-bold text-foreground">Accesos demo</h2>
            <dl className="space-y-2 rounded-card bg-canvas p-4 text-sm">
              {DEMO_ACCOUNTS.map((account) => (
                <div key={account.role} className="flex flex-wrap justify-between gap-x-3">
                  <dt className="font-semibold text-foreground">{account.role}</dt>
                  <dd className="text-muted-foreground">{account.email}</dd>
                </div>
              ))}
              <div className="border-t border-line pt-2 text-xs text-muted-foreground">
                Contraseñas: <span className="font-mono">Client1234! / Org1234! / Port1234!</span>
              </div>
            </dl>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-2 border-t border-line pt-6 text-xs text-muted-foreground sm:flex-row">
          <p>© {new Date().getFullYear()} EntradasYa. Todos los derechos reservados.</p>
          <p>Construido para experiencias en vivo</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
