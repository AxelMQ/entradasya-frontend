import React from 'react';
import { Link, Navigate } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { UserRole } from '../../types';
import { Spinner } from '../ui/Feedback';
import { EmptyState } from '../ui/PageHeader';
import { ROLE_LABEL, roleHome } from '../../lib/navigation';

interface RoleGuardProps {
  allowedRoles: UserRole[];
  children?: React.ReactNode;
}

export const RoleGuard: React.FC<RoleGuardProps> = ({ allowedRoles, children }) => {
  const { user, isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="page-container flex min-h-[60vh] flex-col items-center justify-center gap-4 text-muted-foreground">
        <Spinner className="h-9 w-9 text-brand" label="Verificando credenciales" />
        <p>Verificando credenciales…</p>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    const home = roleHome(user.role);
    return (
      <div className="page-container py-12">
        <EmptyState
          icon={ShieldAlert}
          tone="danger"
          title="Acceso restringido"
          body={
            <>
              Tu cuenta de <span className="font-semibold text-foreground">{ROLE_LABEL[user.role]}</span> no tiene
              permisos para ver esta sección.
            </>
          }
          action={
            <Link to={home} className="btn-primary">
              {home === '/checkin' ? 'Ir al control de puerta' : 'Volver a la cartelera'}
            </Link>
          }
        />
      </div>
    );
  }

  return children ? <>{children}</> : null;
};

export default RoleGuard;
