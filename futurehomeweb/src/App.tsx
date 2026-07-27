import React, { Suspense } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { HelmetProvider } from 'react-helmet-async'
import { Toaster } from '@/components/shared/Toaster'
import { ErrorBoundary } from '@/components/shared/ErrorBoundary'
import { ProtectedRoute } from '@/features/auth/components/ProtectedRoute'
import { AdminRoute } from '@/features/auth/components/AdminRoute'
import { AuthProvider } from '@/contexts/AuthContext'
import { AdminLayout } from '@/layouts/AdminLayout'
import { Loader2 } from 'lucide-react'

// Lazy loaded Pages
const HomePage = React.lazy(() => import('@/pages/HomePage'))
const PropertiesPage = React.lazy(() => import('@/pages/PropertiesPage'))
const ProductsPage = React.lazy(() => import('@/pages/ProductsPage'))
const PropertyDetailPage = React.lazy(() => import('@/pages/PropertyDetailPage'))
const ProductDetailPage = React.lazy(() => import('@/pages/ProductDetailPage'))
const CartPage = React.lazy(() => import('@/pages/CartPage'))
const CheckoutPage = React.lazy(() => import('@/pages/checkout/CheckoutPage'))
const SuccessPage = React.lazy(() => import('@/pages/checkout/SuccessPage'))
const FailurePage = React.lazy(() => import('@/pages/checkout/FailurePage'))
const DashboardPage = React.lazy(() => import('@/pages/DashboardPage'))
const NotFoundPage = React.lazy(() => import('@/pages/NotFoundPage'))
const DynamicPage = React.lazy(() => import('@/pages/DynamicPage'))
const BlogListPage = React.lazy(() => import('@/pages/BlogListPage'))
const BlogPostPage = React.lazy(() => import('@/pages/BlogPostPage'))

// Auth Pages
const SignInPage = React.lazy(() => import('@/pages/auth/SignInPage'))
const SignUpPage = React.lazy(() => import('@/pages/auth/SignUpPage'))
const ForgotPasswordPage = React.lazy(() => import('@/pages/auth/ForgotPasswordPage'))
const ResetPasswordPage = React.lazy(() => import('@/pages/auth/ResetPasswordPage'))
const VerifyEmailPage = React.lazy(() => import('@/pages/auth/VerifyEmailPage'))

const FavoritesPage = React.lazy(() => import('@/pages/FavoritesPage'))
const InquiriesPage = React.lazy(() => import('@/pages/InquiriesPage'))
const AddPropertyPage = React.lazy(() => import('@/pages/AddPropertyPage'))
const SolarCalculatorPage = React.lazy(() => import('@/pages/SolarCalculatorPage'))
const CustomerDashboardPage = React.lazy(() => import('@/pages/CustomerDashboardPage'))

// Admin Pages
const AdminDashboardPage = React.lazy(() => import('@/pages/admin/AdminDashboardPage'))
const AdminProductsPage = React.lazy(() => import('@/pages/admin/AdminProductsPage'))
const AdminBrandsPage = React.lazy(() => import('@/pages/admin/AdminBrandsPage'))
const AdminCategoriesPage = React.lazy(() => import('@/pages/admin/AdminCategoriesPage'))
const AdminInventoryPage = React.lazy(() => import('@/pages/admin/AdminInventoryPage'))
const AdminCustomersPage = React.lazy(() => import('@/pages/admin/AdminCustomersPage'))
const AdminRolesPage = React.lazy(() => import('@/pages/admin/AdminRolesPage'))
const AdminOrdersPage = React.lazy(() => import('@/pages/admin/AdminOrdersPage'))
const AdminQuotationsPage = React.lazy(() => import('@/pages/admin/AdminQuotationsPage'))
const AdminCustomerDetailsPage = React.lazy(() => import('@/pages/admin/AdminCustomerDetailsPage'))
const AdminPagesPage = React.lazy(() => import('@/pages/admin/AdminPagesPage'))
const AdminPostsPage = React.lazy(() => import('@/pages/admin/AdminPostsPage'))

const LoadingFallback = () => (
  <div className="min-h-screen flex items-center justify-center bg-gray-50">
    <Loader2 className="w-8 h-8 text-[var(--brand)] animate-spin" />
  </div>
)

function App() {
  return (
    <ErrorBoundary>
      <HelmetProvider>
        <AuthProvider>
          <BrowserRouter>
            <Suspense fallback={<LoadingFallback />}>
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
            </Suspense>
          </BrowserRouter>
          {/* Toast Notifications */}
          <Toaster />
        </AuthProvider>
      </HelmetProvider>
    </ErrorBoundary>
  )
}

export default App
