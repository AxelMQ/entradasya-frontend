import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { canBrowseEvents, roleHome } from '../../lib/navigation';

/**
 * Protege las vistas públicas de eventos (cartelera y detalle). Los roles que no
 * compran ni publican (portero) se redirigen a su página de trabajo.
 */
export const BrowseGuard: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isAuthenticated, isLoading } = useAuth();

  // Mientras se valida la sesión no se muestra la cartelera para evitar un parpadeo.
  if (isLoading) return null;

  if (isAuthenticated && !canBrowseEvents(user?.role)) {
    return <Navigate to={roleHome(user?.role)} replace />;
  }

  return <>{children}</>;
};

export default BrowseGuard;
