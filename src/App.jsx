import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { AuthProvider, useAuth } from './auth/AuthContext'
import Dashboard from './pages/Dashboard'
import ForgotPassword from './pages/ForgotPassword'
import Landing from './pages/Landing'
import Login from './pages/Login'
import ResetPassword from './pages/ResetPassword'
import SignUp from './pages/SignUp'
import VerifyEmail from './pages/VerifyEmail'
import AboutYou from './pages/onboarding/AboutYou'
import AiBuilder from './pages/onboarding/AiBuilder'
import AiDraftReview from './pages/onboarding/AiDraftReview'
import AdminDashboard from './pages/admin/AdminDashboard'
import AdminAnalytics from './pages/admin/AdminAnalytics'
import Audience from './pages/dashboard/Audience'
import AiSuggestions from './pages/dashboard/AiSuggestions'
import Bookings from './pages/dashboard/Bookings'
import BookingAvailability from './pages/dashboard/BookingAvailability'
import ConnectPayments from './pages/onboarding/ConnectPayments'
import Customers from './pages/dashboard/Customers'
import OnboardingStatus from './pages/onboarding/OnboardingStatus'
import Orders from './pages/dashboard/Orders'
import Payments from './pages/dashboard/Payments'
import Products from './pages/dashboard/Products'
import Sales from './pages/dashboard/Sales'
import Settings from './pages/dashboard/Settings'
import Store from './pages/dashboard/Store'
import StoreEditor from './pages/dashboard/StoreEditor'
import ProductForm from './pages/dashboard/ProductForm'
import PublicStore from './pages/PublicStore'
import StorefrontDemoTemplate from './pages/StorefrontDemoTemplate'
import PublicBooking from './pages/PublicBooking'
import PublicBookingDetails from './pages/PublicBookingDetails'
import PublicBookingConfirmed from './pages/PublicBookingConfirmed'
import PublicProductLanding from './pages/PublicProductLanding'
import PublicProductCheckout from './pages/PublicProductCheckout'
import PublicProductSuccess from './pages/PublicProductSuccess'


function ProtectedRoute({ children }) {
  const { isAuthenticated, authLoading, user } = useAuth()
  const location = useLocation()

  if (authLoading) {
    return <div className="min-h-screen bg-surface" aria-busy="true" />
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  const onboardingComplete = Boolean(user?.onboardingCompleted)
  const isOnboardingPath = location.pathname.startsWith('/onboarding')
  if (!onboardingComplete && !isOnboardingPath) {
    return <Navigate to="/onboarding/about-you" replace />
  }
  if (onboardingComplete && isOnboardingPath) {
    return <Navigate to="/dashboard" replace />
  }

  return children
}
export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/sign-up" element={<SignUp />} />
        <Route path="/login" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/verify-email" element={<VerifyEmail />} />
        <Route path="/store/:handle" element={<PublicStore />} />
        <Route path="/kofilartey.com/:handle" element={<PublicStore />} />
        <Route path="/store/:handle/book" element={<PublicBooking />} />
        <Route path="/store/:handle/book/details" element={<PublicBookingDetails />} />
        <Route path="/store/:handle/book/confirmed" element={<PublicBookingConfirmed />} />
        <Route path="/store/:handle/products/:slug" element={<PublicProductLanding />} />
        <Route path="/store/:handle/products/:slug/checkout" element={<PublicProductCheckout />} />
        <Route path="/store/:handle/products/:slug/success" element={<PublicProductSuccess />} />
        <Route path="/store/:handle/checkout" element={<PublicProductCheckout />} />
        <Route path="/store/:handle/checkout/success" element={<PublicProductSuccess />} />
        <Route path="/demo/storefront" element={<StorefrontDemoTemplate />} />
        <Route path="/public-store" element={<Navigate to="/demo/storefront" replace />} />
        <Route path="/u/:handle" element={<PublicStore />} />

        <Route path="/onboarding" element={<Navigate to="/onboarding/about-you" replace />} />
        <Route path="/onboarding/about-you" element={<ProtectedRoute><AboutYou /></ProtectedRoute>} />
        <Route path="/onboarding/ai-builder" element={<ProtectedRoute><AiBuilder /></ProtectedRoute>} />
        <Route path="/onboarding/review" element={<ProtectedRoute><AiDraftReview /></ProtectedRoute>} />
        <Route path="/onboarding/payments" element={<ProtectedRoute><ConnectPayments /></ProtectedRoute>} />
        <Route path="/onboarding/status" element={<ProtectedRoute><OnboardingStatus /></ProtectedRoute>} />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route path="/dashboard/home" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/dashboard/store/products" element={<ProtectedRoute><Store /></ProtectedRoute>} />
        <Route path="/dashboard/store/orders" element={<ProtectedRoute><Store /></ProtectedRoute>} />
        <Route path="/dashboard/store/payments" element={<ProtectedRoute><Store /></ProtectedRoute>} />
        <Route path="/dashboard/store-editor" element={<ProtectedRoute><StoreEditor /></ProtectedRoute>} />
        <Route path="/dashboard/store-editor/product/new" element={<ProtectedRoute><ProductForm /></ProtectedRoute>} />
        <Route path="/dashboard/store-editor/product/:productId" element={<ProtectedRoute><ProductForm /></ProtectedRoute>} />
        <Route path="/dashboard/sales/orders" element={<ProtectedRoute><Sales /></ProtectedRoute>} />
        <Route path="/dashboard/sales/payouts" element={<ProtectedRoute><Sales /></ProtectedRoute>} />
        <Route path="/dashboard/audience/customers" element={<ProtectedRoute><Audience /></ProtectedRoute>} />
        <Route path="/dashboard/audience/subscribers" element={<ProtectedRoute><Audience /></ProtectedRoute>} />
        <Route path="/dashboard/ai/drafts" element={<ProtectedRoute><AiSuggestions /></ProtectedRoute>} />
        <Route path="/dashboard/ai/recommendations" element={<ProtectedRoute><AiSuggestions /></ProtectedRoute>} />
        <Route path="/dashboard/settings/profile" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
        <Route path="/dashboard/settings/billing" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
        <Route path="/dashboard/settings/notifications" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
        <Route path="/dashboard/products" element={<ProtectedRoute><Products /></ProtectedRoute>} />
        <Route path="/dashboard/products/new" element={<ProtectedRoute><ProductForm /></ProtectedRoute>} />
        <Route path="/dashboard/products/:productId/edit" element={<ProtectedRoute><ProductForm /></ProtectedRoute>} />
        <Route path="/dashboard/bookings" element={<ProtectedRoute><Bookings /></ProtectedRoute>} />
        <Route path="/dashboard/bookings/availability" element={<ProtectedRoute><BookingAvailability /></ProtectedRoute>} />
        <Route path="/dashboard/orders" element={<ProtectedRoute><Orders /></ProtectedRoute>} />
        <Route path="/dashboard/customers" element={<ProtectedRoute><Customers /></ProtectedRoute>} />
        <Route path="/dashboard/payments" element={<ProtectedRoute><Payments /></ProtectedRoute>} />
        <Route path="/dashboard/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route path="/:handle" element={<PublicStore />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  )
}

