import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { HelmetProvider } from 'react-helmet-async'
import { Toaster } from '@/components/shared/Toaster'
import { ErrorBoundary } from '@/components/shared/ErrorBoundary'
import { ProtectedRoute } from '@/features/auth/components/ProtectedRoute'
import { AdminRoute } from '@/features/auth/components/AdminRoute'
import { AuthProvider } from '@/contexts/AuthContext'
import { AdminLayout } from '@/layouts/AdminLayout'

// Pages
import HomePage from '@/pages/HomePage'
import PropertiesPage from '@/pages/PropertiesPage'
import ProductsPage from '@/pages/ProductsPage'
import PropertyDetailPage from '@/pages/PropertyDetailPage'
import ProductDetailPage from '@/pages/ProductDetailPage'
import CartPage from '@/pages/CartPage'
import CheckoutPage from '@/pages/checkout/CheckoutPage'
import SuccessPage from '@/pages/checkout/SuccessPage'
import FailurePage from '@/pages/checkout/FailurePage'
import DashboardPage from '@/pages/DashboardPage'
import NotFoundPage from '@/pages/NotFoundPage'
import DynamicPage from '@/pages/DynamicPage'
import BlogListPage from '@/pages/BlogListPage'
import BlogPostPage from '@/pages/BlogPostPage'

// Auth Pages
import SignInPage from '@/pages/auth/SignInPage'
import SignUpPage from '@/pages/auth/SignUpPage'
import ForgotPasswordPage from '@/pages/auth/ForgotPasswordPage'
import ResetPasswordPage from '@/pages/auth/ResetPasswordPage'
import VerifyEmailPage from '@/pages/auth/VerifyEmailPage'

import FavoritesPage from '@/pages/FavoritesPage'
import InquiriesPage from '@/pages/InquiriesPage'
import NotificationsPage from '@/pages/NotificationsPage'
import ProfilePage from '@/pages/ProfilePage'
import SettingsPage from '@/pages/SettingsPage'
import AddPropertyPage from '@/pages/AddPropertyPage'
import SolarCalculatorPage from '@/pages/SolarCalculatorPage'
import CustomerDashboardPage from '@/pages/CustomerDashboardPage'

// Admin Pages
import AdminDashboardPage from '@/pages/admin/AdminDashboardPage'
import AdminProductsPage from '@/pages/admin/AdminProductsPage'
import AdminBrandsPage from '@/pages/admin/AdminBrandsPage'
import AdminCategoriesPage from '@/pages/admin/AdminCategoriesPage'
import AdminInventoryPage from '@/pages/admin/AdminInventoryPage'
import AdminCustomersPage from '@/pages/admin/AdminCustomersPage'
import AdminRolesPage from '@/pages/admin/AdminRolesPage'
import AdminOrdersPage from '@/pages/admin/AdminOrdersPage'
import AdminQuotationsPage from '@/pages/admin/AdminQuotationsPage'
import AdminCustomerDetailsPage from '@/pages/admin/AdminCustomerDetailsPage'
import AdminPagesPage from '@/pages/admin/AdminPagesPage'
import AdminPostsPage from '@/pages/admin/AdminPostsPage'

function App() {
  return (
    <ErrorBoundary>
      <HelmetProvider>
        <AuthProvider>
          <BrowserRouter>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<HomePage />} />
            <Route path="/properties" element={<PropertiesPage />} />
            <Route path="/products" element={<ProductsPage />} />
            <Route path="/products/:id" element={<ProductDetailPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/checkout/success" element={<SuccessPage />} />
            <Route path="/checkout/failure" element={<FailurePage />} />
            <Route path="/properties/:id" element={<PropertyDetailPage />} />
            <Route path="/solar-calculator" element={<SolarCalculatorPage />} />
            
            {/* Blog Routes */}
            <Route path="/blog" element={<BlogListPage />} />
            <Route path="/blog/:slug" element={<BlogPostPage />} />

            {/* Auth Routes */}
            <Route path="/auth/sign-in" element={<SignInPage />} />
            <Route path="/auth/sign-up" element={<SignUpPage />} />
            <Route path="/auth/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/auth/reset-password" element={<ResetPasswordPage />} />
            <Route path="/auth/verify-email" element={<VerifyEmailPage />} />

            {/* Protected Routes (Dashboard) */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <DashboardPage />
                </ProtectedRoute>
              }
            />

            {/* Additional Protected Routes */}
            <Route path="/favorites" element={<ProtectedRoute><FavoritesPage /></ProtectedRoute>} />
            <Route path="/inquiries" element={<ProtectedRoute><InquiriesPage /></ProtectedRoute>} />
            <Route path="/notifications" element={<ProtectedRoute><CustomerDashboardPage /></ProtectedRoute>} />
            <Route path="/profile" element={<ProtectedRoute><CustomerDashboardPage /></ProtectedRoute>} />
            <Route path="/settings" element={<ProtectedRoute><CustomerDashboardPage /></ProtectedRoute>} />
            <Route path="/account" element={<ProtectedRoute><CustomerDashboardPage /></ProtectedRoute>} />
            <Route path="/orders" element={<ProtectedRoute><CustomerDashboardPage /></ProtectedRoute>} />
            <Route path="/properties/new" element={<ProtectedRoute requireRole="agent"><AddPropertyPage /></ProtectedRoute>} />

            {/* ── Admin Routes ── */}
            <Route
              path="/admin"
              element={
                <AdminRoute>
                  <AdminLayout />
                </AdminRoute>
              }
            >
              <Route index element={<AdminDashboardPage />} />
              <Route path="dashboard" element={<AdminDashboardPage />} />
              <Route path="analytics" element={<AdminDashboardPage />} />
              <Route path="products" element={<AdminProductsPage />} />
              <Route path="brands" element={<AdminBrandsPage />} />
              <Route path="categories" element={<AdminCategoriesPage />} />
              <Route path="inventory" element={<AdminInventoryPage />} />
              <Route path="customers" element={<AdminCustomersPage />} />
              <Route path="customers/:id" element={<AdminCustomerDetailsPage />} />
              <Route path="roles" element={<AdminRolesPage />} />
              <Route path="orders" element={<AdminOrdersPage />} />
              <Route path="quotations" element={<AdminQuotationsPage />} />
              <Route path="pages" element={<AdminPagesPage />} />
              <Route path="posts" element={<AdminPostsPage />} />
            </Route>

            {/* CMS Dynamic Routes (must be last before 404) */}
            <Route path="/:slug" element={<DynamicPage />} />

            {/* 404 Fallback */}
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </BrowserRouter>
        {/* Toast Notifications */}
        <Toaster />
      </AuthProvider>
      </HelmetProvider>
    </ErrorBoundary>
  )
}

export default App
