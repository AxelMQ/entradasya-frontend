import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import ordersApi from '../../api/orders.api';
import { OrderDetail } from '../../types';
import { ShoppingBag, Ticket, Clock, Compass, RefreshCw } from 'lucide-react';
import PageHeader, { EmptyState } from '../../components/ui/PageHeader';
import { Alert } from '../../components/ui/Feedback';
import { formatDate, formatMoney, formatTime } from '../../lib/format';
import { isPaidOrder, orderStatus } from '../../lib/status';

export const MyOrdersPage: React.FC = () => {
  const [orders, setOrders] = useState<OrderDetail[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchOrders = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await ordersApi.getMyOrders();
      setOrders(data);
    } catch (err: any) {
      console.error('Error fetching orders:', err);
      setError('No se pudo cargar tu historial de compras.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  return (
    <div className="page-container pb-16 md:pb-20">
      <PageHeader
        title="Mis compras"
        description="El estado de tus órdenes, los montos pagados y el acceso a tus entradas."
        actions={
          <button type="button" onClick={fetchOrders} className="btn-secondary btn-sm" disabled={isLoading}>
            <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} aria-hidden="true" />
            Actualizar
          </button>
        }
      />

      {error && (
        <Alert
          tone="danger"
          className="mt-6"
          action={
            <button type="button" onClick={fetchOrders} className="btn-secondary btn-sm">
              Reintentar
            </button>
          }
        >
          {error}
        </Alert>
      )}

      {isLoading && (
        <div className="mt-8 space-y-4" aria-busy="true" aria-label="Cargando compras">
          {[1, 2, 3].map((i) => (
            <div key={i} className="card h-32 animate-pulse" />
          ))}
        </div>
      )}

      {!isLoading && !error && orders.length === 0 && (
        <EmptyState
          icon={ShoppingBag}
          title="Todavía no tienes compras"
          body="Cuando compres entradas para un evento, tus órdenes aparecerán aquí."
          action={
            <Link to="/" className="btn-primary">
              <Compass className="h-4 w-4" aria-hidden="true" />
              Explorar la cartelera
            </Link>
          }
        />
      )}

      {!isLoading && orders.length > 0 && (
        <ul className="mt-8 space-y-4">
          {orders.map((order) => {
            const status = orderStatus(order.status);
            const paid = isPaidOrder(order.status);
            const rejected = status.label === 'Rechazada';

            return (
              <li key={order.order_id} className="card p-5 sm:p-6">
                <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-muted-foreground">
                      <span className="font-mono">Orden {order.order_id.slice(0, 8)}</span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                        {formatDate(order.created_at)} · {formatTime(order.created_at)}
                      </span>
                    </div>
                    <h2 className="mt-1.5 text-lg font-bold leading-snug text-foreground">{order.event_title}</h2>
                    <p className="tabular mt-1 text-sm text-muted-foreground">
                      {order.sector_name} · {order.quantity} {order.quantity === 1 ? 'entrada' : 'entradas'} ×{' '}
                      {formatMoney(order.unit_price)}
                    </p>
                    {rejected && order.rejection_reason && (
                      <p className="mt-2 text-sm font-medium text-danger">Motivo: {order.rejection_reason}</p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-3 border-t border-line pt-4 md:flex-nowrap md:justify-end md:border-t-0 md:pt-0">
                    <div className="md:text-right">
                      <p className="text-[13px] text-muted-foreground">Total</p>
                      <p className="tabular whitespace-nowrap font-display text-[22px] font-bold leading-tight">{formatMoney(order.total_amount)}</p>
                    </div>
                    <span className={`chip ${status.className}`}>{status.label}</span>
                    {paid && (
                      <Link to={`/orders/confirmation/${order.order_id}`} className="btn-primary btn-sm">
                        <Ticket className="h-4 w-4" aria-hidden="true" />
                        Ver entradas
                      </Link>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export default MyOrdersPage;
