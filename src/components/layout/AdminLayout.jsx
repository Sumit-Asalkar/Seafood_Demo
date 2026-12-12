import { useMemo, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  BarChart3,
  Bell,
  Boxes,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FileSpreadsheet,
  Fish,
  FolderTree,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Settings,
  ShoppingBag,
  Truck,
  UserCheck,
  Users,
} from 'lucide-react';
import { useAuth, useStore } from '../../hooks/useStore';
import { formatDateTimeIN } from '../../utils/formatters';
import Badge from '../common/Badge';
import Drawer from '../common/Drawer';

const SIDEBAR_ITEMS = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/orders', label: 'Orders', icon: ShoppingBag },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/categories', label: 'Categories', icon: FolderTree },
  { to: '/admin/inventory', label: 'Inventory', icon: Boxes },
  { to: '/admin/customers', label: 'Customers', icon: Users },
  { to: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/admin/reports', label: 'Reports', icon: FileSpreadsheet },
  { to: '/admin/delivery', label: 'Delivery', icon: Truck },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

export default function AdminLayout() {
  const { session, logout } = useAuth();
  const { state, notifications, markNotificationsRead } = useStore();
  const location = useLocation();
  const navigate = useNavigate();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const currentNav = useMemo(
    () => SIDEBAR_ITEMS.find((item) => location.pathname.startsWith(item.to)),
    [location.pathname]
  );

  const handleLogout = () => {
    logout();
    toast.success('Signed out of Admin');
    navigate('/admin/login', { replace: true });
  };

  const renderNavLinks = (isCollapsed, onNavigate) => (
    <nav aria-label="Admin sidebar" className="flex-1 px-2.5 py-3 space-y-1 overflow-y-auto">
      {SIDEBAR_ITEMS.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={onNavigate}
            title={isCollapsed ? item.label : undefined}
            className={({ isActive }) =>
              [
                'min-h-[44px] flex items-center gap-3 px-3 rounded-xl text-sm font-semibold transition-colors',
                isActive
                  ? 'bg-ocean text-surface shadow-sm'
                  : 'text-ink/80 hover:bg-mint-soft hover:text-ocean',
                isCollapsed ? 'justify-center' : '',
              ].join(' ')
            }
          >
            <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />
            {!isCollapsed && <span className="truncate">{item.label}</span>}
          </NavLink>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-page text-ink flex">
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={[
          'no-print hidden lg:flex flex-col border-r border-border bg-surface sticky top-0 h-screen transition-all duration-200 shrink-0',
          collapsed ? 'w-[76px]' : 'w-64',
        ].join(' ')}
      >
        <div className="h-16 px-3.5 border-b border-border flex items-center justify-between gap-2">
          <Link to="/admin/dashboard" className="flex items-center gap-2.5 min-w-0">
            <span className="w-10 h-10 rounded-xl bg-ocean text-surface flex items-center justify-center shrink-0">
              <Fish className="w-5 h-5" aria-hidden="true" />
            </span>
            {!collapsed && (
              <span className="min-w-0">
                <span className="block text-sm font-extrabold text-ink truncate">
                  {state.business.shortName} Admin
                </span>
                <span className="block text-[11px] text-muted truncate">
                  Operations Portal
                </span>
              </span>
            )}
          </Link>
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded-lg border border-border text-muted hover:text-ink hover:bg-mint-soft"
          >
            {collapsed ? (
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            ) : (
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        </div>

        {renderNavLinks(collapsed, undefined)}

        <div className="p-2.5 border-t border-border space-y-1.5">
          <Link
            to="/"
            className={[
              'min-h-[44px] flex items-center gap-3 px-3 rounded-xl text-sm font-semibold text-ocean hover:bg-mint-soft transition-colors',
              collapsed ? 'justify-center' : '',
            ].join(' ')}
            title={collapsed ? 'View Storefront' : undefined}
          >
            <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
            {!collapsed && <span>View Storefront</span>}
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            title={collapsed ? 'Logout' : undefined}
            className={[
              'w-full min-h-[44px] flex items-center gap-3 px-3 rounded-xl text-sm font-semibold text-danger hover:bg-danger-bg transition-colors',
              collapsed ? 'justify-center' : '',
            ].join(' ')}
          >
            <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
            {!collapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="no-print sticky top-0 z-20 h-16 bg-surface/95 backdrop-blur border-b border-border px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open admin menu"
              className="lg:hidden min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl border border-border text-ink hover:bg-mint-soft"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>

            <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm min-w-0">
              <Link to="/admin/dashboard" className="text-muted hover:text-ocean font-medium hidden sm:inline">
                Admin
              </Link>
              <span className="text-muted hidden sm:inline" aria-hidden="true">/</span>
              <span className="font-bold text-ink truncate">
                {currentNav?.label || 'Overview'}
              </span>
            </nav>

            <Badge variant="coral" size="sm">
              Demo data
            </Badge>
          </div>

          <div className="flex items-center gap-2 relative">
            {/* Notification Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((o) => !o);
                  setProfileOpen(false);
                }}
                aria-label={`Notifications (${unreadCount} unread)`}
                aria-expanded={notifOpen}
                className="relative min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl border border-border bg-page hover:bg-mint-soft transition-colors"
              >
                <Bell className="w-5 h-5 text-ink" aria-hidden="true" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-danger text-surface text-[10px] font-extrabold flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-2xl border border-border bg-surface shadow-card z-30 overflow-hidden">
                  <div className="px-4 py-3 border-b border-border flex items-center justify-between">
                    <span className="text-sm font-bold text-ink">
                      Alerts ({notifications.length})
                    </span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={() => markNotificationsRead(notifications.map((n) => n.id))}
                        className="text-xs font-bold text-ocean hover:underline"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  <ul className="max-h-72 overflow-y-auto divide-y divide-border">
                    {notifications.length === 0 ? (
                      <li className="p-4 text-xs text-muted text-center">
                        All clear — no pending new orders or low stock alerts.
                      </li>
                    ) : (
                      notifications.map((n) => (
                        <li key={n.id}>
                          <Link
                            to={n.to}
                            onClick={() => {
                              markNotificationsRead([n.id]);
                              setNotifOpen(false);
                            }}
                            className={`block px-4 py-3 hover:bg-mint-soft/70 transition-colors ${
                              n.read ? 'opacity-70' : 'bg-mint-soft/30'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-bold text-ink">{n.title}</span>
                              {!n.read && (
                                <span className="w-2 h-2 rounded-full bg-ocean shrink-0" />
                              )}
                            </div>
                            <p className="text-xs text-muted mt-0.5">{n.detail}</p>
                            <p className="text-[11px] text-muted/80 mt-0.5">
                              {formatDateTimeIN(n.createdAt)}
                            </p>
                          </Link>
                        </li>
                      ))
                    )}
                  </ul>
                </div>
              )}
            </div>

            {/* Profile Menu */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileOpen((o) => !o);
                  setNotifOpen(false);
                }}
                aria-expanded={profileOpen}
                className="min-h-[44px] px-3 inline-flex items-center gap-2 rounded-xl border border-border bg-page hover:bg-mint-soft transition-colors"
              >
                <UserCheck className="w-4 h-4 text-ocean" aria-hidden="true" />
                <span className="text-xs sm:text-sm font-bold text-ink hidden sm:inline">
                  {session?.username || 'admin'}
                </span>
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-border bg-surface shadow-card z-30 p-2 space-y-1">
                  <div className="px-3 py-2 border-b border-border">
                    <p className="text-xs font-extrabold text-ink">
                      {session?.username || 'admin'}
                    </p>
                    <p className="text-[11px] text-muted">{session?.role}</p>
                  </div>
                  <Link
                    to="/"
                    onClick={() => setProfileOpen(false)}
                    className="min-h-[40px] flex items-center gap-2 px-3 rounded-xl text-xs font-semibold text-ink hover:bg-mint-soft"
                  >
                    <ExternalLink className="w-4 h-4 text-ocean" aria-hidden="true" />
                    Open Storefront
                  </Link>
                  <Link
                    to="/admin/settings"
                    onClick={() => setProfileOpen(false)}
                    className="min-h-[40px] flex items-center gap-2 px-3 rounded-xl text-xs font-semibold text-ink hover:bg-mint-soft"
                  >
                    <Settings className="w-4 h-4 text-ocean" aria-hidden="true" />
                    Demo Settings
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full min-h-[40px] flex items-center gap-2 px-3 rounded-xl text-xs font-semibold text-danger hover:bg-danger-bg"
                  >
                    <LogOut className="w-4 h-4" aria-hidden="true" />
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          <Outlet />
        </main>
      </div>

      {/* Mobile Sidebar Drawer */}
      <Drawer
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        side="left"
        title={`${state.business.shortName} Admin`}
        subtitle="Demo Management Portal"
        widthClass="w-full max-w-xs"
      >
        <div className="flex flex-col h-full">
          {renderNavLinks(false, () => setMobileMenuOpen(false))}
          <div className="pt-3 border-t border-border space-y-1.5">
            <Link
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              className="min-h-[44px] flex items-center gap-3 px-3 rounded-xl text-sm font-semibold text-ocean hover:bg-mint-soft"
            >
              <ExternalLink className="w-4 h-4" aria-hidden="true" />
              View Storefront
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="w-full min-h-[44px] flex items-center gap-3 px-3 rounded-xl text-sm font-semibold text-danger hover:bg-danger-bg"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              Logout
            </button>
          </div>
        </div>
      </Drawer>
    </div>
  );
}
