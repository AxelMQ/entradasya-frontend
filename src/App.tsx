import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import ProtectedRoute from './components/guards/ProtectedRoute';
import RoleGuard from './components/guards/RoleGuard';
import BrowseGuard from './components/guards/BrowseGuard';
import { Spinner } from './components/ui/Feedback';

// Public Pages (eager)
import BillboardPage from './pages/billboard/BillboardPage';
import EventDetailPage from './pages/billboard/EventDetailPage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';

// Role-specific & Heavy Pages (lazy-loaded code splitting)
const CheckoutPage = lazy(() => import('./pages/checkout/CheckoutPage'));
const OrderSuccessPage = lazy(() => import('./pages/checkout/OrderSuccessPage'));
const MyTicketsPage = lazy(() => import('./pages/client/MyTicketsPage'));
const MyOrdersPage = lazy(() => import('./pages/client/MyOrdersPage'));
const OrganizerEventsPage = lazy(() => import('./pages/organizer/OrganizerEventsPage'));
const CreateEventPage = lazy(() => import('./pages/organizer/CreateEventPage'));
const EditEventPage = lazy(() => import('./pages/organizer/EditEventPage'));
const EventStatsPage = lazy(() => import('./pages/organizer/EventStatsPage'));
const CheckinScannerPage = lazy(() => import('./pages/porter/CheckinScannerPage'));

function PageFallback() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <Spinner className="h-9 w-9 text-brand" label="Cargando página" />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="flex flex-col min-h-screen bg-background text-foreground antialiased">
          <Navbar />

          <main className="flex-1">
            <Suspense fallback={<PageFallback />}>
              <Routes>
                {/* Public Routes (solo invitados y clientes ven la cartelera) */}
                <Route
                  path="/"
                  element={
                    <BrowseGuard>
                      <BillboardPage />
                    </BrowseGuard>
                  }
                />
                <Route
                  path="/events/:id"
                  element={
                    <BrowseGuard>
                      <EventDetailPage />
                    </BrowseGuard>
                  }
                />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />

                {/* Protected Routes: Cliente */}
                <Route
                  path="/checkout/:eventId"
                  element={
                    <ProtectedRoute>
                      <RoleGuard allowedRoles={['cliente']}>
                        <CheckoutPage />
                      </RoleGuard>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/orders/confirmation/:orderId"
                  element={
                    <ProtectedRoute>
                      <RoleGuard allowedRoles={['cliente']}>
                        <OrderSuccessPage />
                      </RoleGuard>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/orders/:id/success"
                  element={
                    <ProtectedRoute>
                      <RoleGuard allowedRoles={['cliente']}>
                        <OrderSuccessPage />
                      </RoleGuard>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/my-tickets"
                  element={
                    <ProtectedRoute>
                      <RoleGuard allowedRoles={['cliente']}>
                        <MyTicketsPage />
                      </RoleGuard>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/my-orders"
                  element={
                    <ProtectedRoute>
                      <RoleGuard allowedRoles={['cliente']}>
                        <MyOrdersPage />
                      </RoleGuard>
                    </ProtectedRoute>
                  }
                />

                {/* Protected Routes: Organizador */}
                <Route
                  path="/organizer/events"
                  element={
                    <ProtectedRoute>
                      <RoleGuard allowedRoles={['organizador']}>
                        <OrganizerEventsPage />
                      </RoleGuard>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/organizer/events/new"
                  element={
                    <ProtectedRoute>
                      <RoleGuard allowedRoles={['organizador']}>
                        <CreateEventPage />
                      </RoleGuard>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/organizer/events/:id/edit"
                  element={
                    <ProtectedRoute>
                      <RoleGuard allowedRoles={['organizador']}>
                        <EditEventPage />
                      </RoleGuard>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/organizer/events/:id/stats"
                  element={
                    <ProtectedRoute>
                      <RoleGuard allowedRoles={['organizador']}>
                        <EventStatsPage />
                      </RoleGuard>
                    </ProtectedRoute>
                  }
                />

                {/* Protected Routes: Portero */}
                <Route
                  path="/checkin"
                  element={
                    <ProtectedRoute>
                      <RoleGuard allowedRoles={['portero']}>
                        <CheckinScannerPage />
                      </RoleGuard>
                    </ProtectedRoute>
                  }
                />

                {/* Fallback route */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </main>

          <Footer />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
