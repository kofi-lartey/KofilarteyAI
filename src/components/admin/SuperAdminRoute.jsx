import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../auth/AuthContext';

function AdminForbidden() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-surface-container-low p-6">
      <div className="w-full max-w-md rounded-xl border border-outline-variant bg-surface p-6 text-center shadow-sm">
        <p className="font-label text-label-sm uppercase tracking-wider text-error">Access denied</p>
        <h1 className="font-display text-display-md-mobile text-on-surface mt-2">Admin access required</h1>
        <p className="font-body text-body-sm text-on-surface-variant mt-2">This account is not a super admin. Contact the platform owner if you believe this is a mistake.</p>
        <a href="/login" className="mt-4 inline-flex items-center justify-center rounded-full bg-primary px-4 py-2 font-label text-label-sm text-on-primary">Back to sign in</a>
      </div>
    </div>
  );
}

export default function SuperAdminRoute({ children }) {
  const { user, isAuthenticated, authLoading } = useAuth();
  const location = useLocation();

  if (authLoading) return <div className="min-h-screen bg-surface" aria-busy="true" />;
  if (!isAuthenticated) return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  if (!user || (user.role !== 'admin' && !user.isSuperAdmin)) return <AdminForbidden />;
  return children;
}