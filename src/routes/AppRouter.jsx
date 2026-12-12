import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import AdminLayout from '../components/layout/AdminLayout';
import StorefrontLayout from '../components/layout/StorefrontLayout';
import AboutPage from '../pages/storefront/AboutPage';
import CategoriesPage from '../pages/storefront/CategoriesPage';
import CheckoutPage from '../pages/storefront/CheckoutPage';
import ContactPage from '../pages/storefront/ContactPage';
import DesignSystemPage from '../pages/storefront/DesignSystemPage';
import HomePage from '../pages/storefront/HomePage';
import NotFoundPage from '../pages/storefront/NotFoundPage';
import OrderSuccessPage from '../pages/storefront/OrderSuccessPage';
import ProductDetailPage from '../pages/storefront/ProductDetailPage';
import ShopPage from '../pages/storefront/ShopPage';
import ProtectedRoute from './ProtectedRoute';

const AdminLoginPage = lazy(() => import('../pages/admin/AdminLoginPage'));
const AdminDashboardPage = lazy(() => import('../pages/admin/AdminDashboardPage'));
const AdminOrdersPage = lazy(() => import('../pages/admin/AdminOrdersPage'));
const AdminProductsPage = lazy(() => import('../pages/admin/AdminProductsPage'));
const AdminCategoriesPage = lazy(() => import('../pages/admin/AdminCategoriesPage'));
const AdminInventoryPage = lazy(() => import('../pages/admin/AdminInventoryPage'));
const AdminCustomersPage = lazy(() => import('../pages/admin/AdminCustomersPage'));
const AdminAnalyticsPage = lazy(() => import('../pages/admin/AdminAnalyticsPage'));
const AdminReportsPage = lazy(() => import('../pages/admin/AdminReportsPage'));
const AdminDeliveryPage = lazy(() => import('../pages/admin/AdminDeliveryPage'));
const AdminSettingsPage = lazy(() => import('../pages/admin/AdminSettingsPage'));

function AdminRouteFallback() {
  return (
    <div className="min-h-[40vh] flex items-center justify-center p-8">
      <div className="rounded-2xl border border-border bg-surface px-6 py-4 text-sm font-semibold text-muted shadow-soft">
        Loading admin view...
      </div>
    </div>
  );
}

export default function AppRouter() {
  return (
    <Suspense fallback={<AdminRouteFallback />}>
      <Routes>
        {/* Storefront Routes */}
        <Route element={<StorefrontLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/shop" element={<ShopPage />} />
          <Route path="/categories" element={<CategoriesPage />} />
          <Route path="/product/:id" element={<ProductDetailPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/order-success" element={<OrderSuccessPage />} />
          <Route path="/design-system" element={<DesignSystemPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>

        {/* Admin Login */}
        <Route path="/admin/login" element={<AdminLoginPage />} />

        {/* Protected Admin Routes */}
        <Route element={<ProtectedRoute />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="dashboard" element={<AdminDashboardPage />} />
            <Route path="orders" element={<AdminOrdersPage />} />
            <Route path="products" element={<AdminProductsPage />} />
            <Route path="categories" element={<AdminCategoriesPage />} />
            <Route path="inventory" element={<AdminInventoryPage />} />
            <Route path="customers" element={<AdminCustomersPage />} />
            <Route path="analytics" element={<AdminAnalyticsPage />} />
            <Route path="reports" element={<AdminReportsPage />} />
            <Route path="delivery" element={<AdminDeliveryPage />} />
            <Route path="settings" element={<AdminSettingsPage />} />
          </Route>
        </Route>
      </Routes>
    </Suspense>
  );
}
