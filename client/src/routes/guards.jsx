import { Navigate, Outlet, useLocation } from 'react-router';
import { Logo } from '../components/layout/Logo';
import { useAuth } from '../context/AuthContext';

function FullScreenLoader() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-4">
      <Logo withText={false} className="animate-pulse" />
      <span className="text-sm text-muted">Loading your workspace…</span>
    </div>
  );
}

/** Only signed-in users; others are sent to /login and returned afterwards. */
export function ProtectedRoute() {
  const { status } = useAuth();
  const location = useLocation();
  if (status === 'loading') return <FullScreenLoader />;
  if (status === 'guest') return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return <Outlet />;
}

/** Only signed-out users (login/register). */
export function GuestRoute() {
  const { status } = useAuth();
  if (status === 'loading') return <FullScreenLoader />;
  if (status === 'authenticated') return <Navigate to="/dashboard" replace />;
  return <Outlet />;
}
