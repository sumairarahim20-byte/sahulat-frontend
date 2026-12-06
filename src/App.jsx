import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Toaster } from 'sonner';
import { AuthProvider } from './context/AuthContext.jsx';
import { LanguageProvider } from './context/LanguageContext.jsx';
import { DashboardLayout } from './layouts/DashboardLayout.jsx';
import { PublicLayout } from './layouts/PublicLayout.jsx';
import { BookingFormPage } from './pages/BookingFormPage.jsx';
import { HelpFaqPage } from './pages/HelpFaqPage.jsx';
import { HomePage } from './pages/HomePage.jsx';
import { LoginPage } from './pages/LoginPage.jsx';
import { ProvidersDirectoryPage } from './pages/ProvidersDirectoryPage.jsx';
import { PublicTrackingPage } from './pages/PublicTrackingPage.jsx';
import { RegisterPage } from './pages/RegisterPage.jsx';
import { ServiceDetailsPage } from './pages/ServiceDetailsPage.jsx';
import { ServicesPage } from './pages/ServicesPage.jsx';
import { AdminBookingsPage } from './pages/admin/AdminBookingsPage.jsx';
import { AdminCatalogPage } from './pages/admin/AdminCatalogPage.jsx';
import { AdminFinancePage } from './pages/admin/AdminFinancePage.jsx';
import { AdminOverviewPage } from './pages/admin/AdminOverviewPage.jsx';
import { AdminProvidersPage } from './pages/admin/AdminProvidersPage.jsx';
import { AdminReportsPage } from './pages/admin/AdminReportsPage.jsx';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage.jsx';
import { AdminUsersPage } from './pages/admin/AdminUsersPage.jsx';
import { BookingTrackingPage } from './pages/customer/BookingTrackingPage.jsx';
import { CustomerBookingsPage } from './pages/customer/CustomerBookingsPage.jsx';
import { PaymentHistoryPage } from './pages/customer/PaymentHistoryPage.jsx';
import { ReceiptPage } from './pages/customer/ReceiptPage.jsx';
import { WalletPage } from './pages/customer/WalletPage.jsx';
import { ProviderAvailabilityPage } from './pages/provider/ProviderAvailabilityPage.jsx';
import { ProviderDashboardPage } from './pages/provider/ProviderDashboardPage.jsx';
import { ProviderDocumentsPage } from './pages/provider/ProviderDocumentsPage.jsx';
import { ProviderEarningsPage } from './pages/provider/ProviderEarningsPage.jsx';
import { ProviderJobDetailPage } from './pages/provider/ProviderJobDetailPage.jsx';
import { ProviderJobsPage } from './pages/provider/ProviderJobsPage.jsx';
import { ProviderOnboardingPage } from './pages/provider/ProviderOnboardingPage.jsx';
import { NotificationsPage } from './pages/shared/NotificationsPage.jsx';
import { ProfilePage } from './pages/shared/ProfilePage.jsx';
import { ReviewsPage } from './pages/shared/ReviewsPage.jsx';
import { ProtectedRoute } from './routes/ProtectedRoute.jsx';

export default function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <BrowserRouter>
          <Toaster position="top-right" richColors />
          <Routes>
            {/* Public & Marketing Routes */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/services" element={<ServicesPage />} />
              <Route path="/search" element={<ServicesPage />} />
              <Route path="/services/:idOrSlug" element={<ServiceDetailsPage />} />
              <Route path="/providers" element={<ProvidersDirectoryPage />} />
              <Route path="/track/:token" element={<PublicTrackingPage />} />
              <Route path="/help" element={<HelpFaqPage />} />
            </Route>

            {/* Customer Authenticated Workspace */}
            <Route
              element={
                <ProtectedRoute allowedRoles={['customer']}>
                  <DashboardLayout title="Customer Portal" />
                </ProtectedRoute>
              }
            >
              <Route path="/book/:serviceId" element={<BookingFormPage />} />
              <Route path="/bookings" element={<CustomerBookingsPage />} />
              <Route path="/bookings/:id" element={<BookingTrackingPage />} />
              <Route path="/wallet" element={<WalletPage />} />
              <Route path="/payments" element={<PaymentHistoryPage />} />
              <Route path="/receipts/:id" element={<ReceiptPage />} />
              <Route path="/notifications" element={<NotificationsPage />} />
              <Route path="/reviews" element={<ReviewsPage />} />
              <Route path="/profile" element={<ProfilePage />} />
            </Route>

            {/* Provider Authenticated Workspace */}
            <Route
              path="/provider"
              element={
                <ProtectedRoute allowedRoles={['provider']}>
                  <DashboardLayout title="Provider Studio" />
                </ProtectedRoute>
              }
            >
              <Route index element={<ProviderDashboardPage />} />
              <Route path="onboarding" element={<ProviderOnboardingPage />} />
              <Route path="documents" element={<ProviderDocumentsPage />} />
              <Route path="jobs" element={<ProviderJobsPage />} />
              <Route path="jobs/:id" element={<ProviderJobDetailPage />} />
              <Route path="availability" element={<ProviderAvailabilityPage />} />
              <Route path="earnings" element={<ProviderEarningsPage />} />
              <Route path="reviews" element={<ReviewsPage />} />
              <Route path="notifications" element={<NotificationsPage />} />
              <Route path="profile" element={<ProfilePage />} />
            </Route>

            {/* Admin Authenticated Workspace */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <DashboardLayout title="Admin Console" />
                </ProtectedRoute>
              }
            >
              <Route index element={<AdminOverviewPage />} />
              <Route path="users" element={<AdminUsersPage />} />
              <Route path="providers" element={<AdminProvidersPage />} />
              <Route path="bookings" element={<AdminBookingsPage />} />
              <Route path="catalog" element={<AdminCatalogPage />} />
              <Route path="finance" element={<AdminFinancePage />} />
              <Route path="reviews" element={<ReviewsPage />} />
              <Route path="reports" element={<AdminReportsPage />} />
              <Route path="notifications" element={<NotificationsPage />} />
              <Route path="settings" element={<AdminSettingsPage />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </LanguageProvider>
  );
}
