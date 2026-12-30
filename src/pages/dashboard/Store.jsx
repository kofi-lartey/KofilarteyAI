import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, Package } from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import TopBar from '../../components/dashboard/TopBar';
import EmptyState from '../../components/dashboard/widgets/EmptyState';

export default function Store() {
  return (
    <DashboardLayout>
      <TopBar onNotificationClick={() => {}} onProfileClick={() => {}} />
      <main className="flex-1 overflow-y-auto p-gutter-md md:p-page-margin">
        <div className="flex items-center justify-between gap-gutter-lg mb-gutter-lg">
          <div className="flex flex-col gap-1">
            <h1 className="font-display text-display-md-mobile text-on-surface md:text-display-lg">Store</h1>
            <p className="font-body text-body-md text-on-surface-variant">Manage your digital products and coaching services.</p>
          </div>
          <Link to="/dashboard/store/products" className="inline-flex items-center justify-center gap-gutter-sm rounded-lg bg-primary px-gutter-lg py-3 font-label text-label-lg text-on-primary shadow-sm transition-colors hover:bg-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
            <span>Add product</span>
          </Link>
        </div>

        <EmptyState
          title="No products yet"
          description="Start by adding your first digital product or coaching service."
          actionLabel="Add your first product"
          actionHref="/dashboard/store/products"
          icon={Package}
        />
      </main>
    </DashboardLayout>
  );
}