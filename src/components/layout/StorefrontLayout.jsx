import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Clock,
  Fish,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  Search,
  ShieldCheck,
  ShoppingBag,
} from 'lucide-react';
import { useStore } from '../../hooks/useStore';
import { formatINR } from '../../utils/formatters';
import { buildWhatsAppQuickUrl } from '../../utils/whatsapp';
import Badge from '../common/Badge';
import Drawer from '../common/Drawer';
import { InstagramIcon } from '../common/BrandIcons';
import CartDrawer from './CartDrawer';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/shop', label: 'Shop' },
  { to: '/categories', label: 'Categories' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

export default function StorefrontLayout() {
  const { state, cartDetails } = useStore();
  const navigate = useNavigate();
  const [cartOpen, setCartOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [headerSearch, setHeaderSearch] = useState('');
  const { business, settings } = state;

  const whatsappUrl = buildWhatsAppQuickUrl(
    `Hi ${business.name}! I would like to enquire about today’s seafood catch (Demo).`,
    business.whatsappNumber
  );

  const handleHeaderSearch = (e) => {
    e.preventDefault();
    const q = headerSearch.trim();
    navigate(q ? `/shop?q=${encodeURIComponent(q)}` : '/shop');
  };

  return (
    <div className="min-h-screen flex flex-col bg-page text-ink">
      <a
        href="#main-content"
        className="visually-hidden focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-xl focus:bg-ocean focus:px-4 focus:py-2.5 focus:text-sm focus:font-bold focus:text-surface"
      >
        Skip to main content
      </a>

      {/* Slim Brand Announcement Strip */}
      <div className="bg-ocean text-surface text-xs py-2 px-4">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded px-1.5 py-0.5 bg-coral text-ink text-[10px] font-extrabold uppercase tracking-wider">
              Demo
            </span>
            <span className="font-medium text-surface/95">{business.announcementText}</span>
          </div>
          <div className="hidden md:flex items-center gap-4 text-surface/85 font-medium">
            <span>Free delivery {formatINR(settings.freeDeliveryThreshold)}+</span>
            {!settings.storeOpen && (
              <span className="rounded px-2 py-0.5 bg-danger text-surface font-bold">
                Ordering Paused
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Main Header */}
      <header className="sticky top-0 z-30 bg-surface/95 backdrop-blur-md border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-4">
          {/* Left: Mobile Trigger + Wordmark */}
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl border border-border text-ink hover:bg-mint-soft transition-colors"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>

            <Link to="/" className="flex items-center gap-2.5 min-w-0 group">
              <span className="w-10 h-10 rounded-xl bg-ocean text-surface flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105">
                <Fish className="w-5 h-5" aria-hidden="true" />
              </span>
              <span className="min-w-0 leading-tight">
                <span className="block text-base font-extrabold tracking-tight text-ink truncate">
                  {business.name}
                </span>
                <span className="hidden sm:block text-[11px] font-semibold uppercase tracking-[0.08em] text-muted truncate">
                  Coastal Retail · Demo
                </span>
              </span>
            </Link>
          </div>

          {/* Center: Clean Editorial Nav */}
          <nav aria-label="Primary" className="hidden lg:flex items-center gap-1">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) =>
                  [
                    'min-h-[44px] inline-flex items-center px-3.5 text-sm font-semibold border-b-2 transition-colors',
                    isActive
                      ? 'border-ocean text-ocean'
                      : 'border-transparent text-ink/75 hover:text-ink hover:border-border',
                  ].join(' ')
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          {/* Right: Inline Search (xl), WhatsApp, Cart with Subtotal, Admin Login */}
          <div className="flex items-center gap-2 shrink-0">
            <form onSubmit={handleHeaderSearch} className="hidden xl:flex items-center relative">
              <label htmlFor="header-search-input" className="visually-hidden">
                Search seafood
              </label>
              <Search
                className="w-4 h-4 text-muted pointer-events-none absolute left-3"
                aria-hidden="true"
              />
              <input
                id="header-search-input"
                type="search"
                value={headerSearch}
                onChange={(e) => setHeaderSearch(e.target.value)}
                placeholder="Search Pomfret, Prawns..."
                className="h-10 w-52 rounded-xl border border-border bg-page pl-9 pr-3 text-xs font-medium text-ink placeholder:text-muted/75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean focus-visible:bg-surface"
              />
            </form>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Order on WhatsApp"
              className="hidden sm:inline-flex items-center gap-1.5 min-h-[44px] px-3 rounded-xl text-ocean-dark hover:bg-mint-soft text-xs font-bold border border-border transition-colors"
            >
              <MessageCircle className="w-4 h-4 text-ocean" aria-hidden="true" />
              <span className="hidden md:inline">WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label={`Open shopping cart with ${cartDetails.itemCount} items`}
              className="min-h-[44px] px-3.5 inline-flex items-center gap-2 rounded-xl bg-ocean text-surface hover:bg-ocean-dark text-xs sm:text-sm font-bold transition-colors shadow-sm tabular-nums"
            >
              <ShoppingBag className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{cartDetails.itemCount}</span>
              {cartDetails.subtotal > 0 && (
                <span className="hidden sm:inline border-l border-surface/30 pl-2">
                  {formatINR(cartDetails.subtotal)}
                </span>
              )}
            </button>

            <Link
              to="/admin/login"
              className="min-h-[44px] px-3 inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface text-xs font-bold text-ink hover:bg-page transition-colors"
            >
              <ShieldCheck className="w-4 h-4 text-ocean shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">Admin Login</span>
              <span className="sm:hidden">Admin</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Page Content */}
      <main id="main-content" className="flex-1">
        <Outlet context={{ openCart: () => setCartOpen(true) }} />
      </main>

      {/* Footer */}
      <footer className="bg-surface border-t-2 border-ocean/20 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-4 space-y-3">
              <div className="flex items-center gap-2.5">
                <span className="w-10 h-10 rounded-xl bg-ocean text-surface flex items-center justify-center">
                  <Fish className="w-5 h-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-extrabold text-ink">{business.name}</p>
                  <Badge variant="coral" size="sm">
                    Client Demo Preview
                  </Badge>
                </div>
              </div>
              <p className="text-sm text-muted leading-relaxed">{business.demoNotice}</p>
              <a
                href={business.social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm font-bold text-ocean hover:underline min-h-[44px]"
              >
                <InstagramIcon className="w-4 h-4" />
                {business.social.instagramHandle}
              </a>
            </div>

            <div className="lg:col-span-2">
              <h2 className="text-xs font-bold text-ink uppercase tracking-[0.12em] mb-3">
                Storefront
              </h2>
              <ul className="space-y-1">
                {NAV_LINKS.map((item) => (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      className="inline-flex items-center min-h-[44px] sm:min-h-[34px] text-sm text-muted hover:text-ocean transition-colors"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link
                    to="/design-system"
                    className="inline-flex items-center min-h-[44px] sm:min-h-[34px] text-sm text-muted hover:text-ocean transition-colors"
                  >
                    Design System
                  </Link>
                </li>
              </ul>
            </div>

            <div className="lg:col-span-3">
              <h2 className="text-xs font-bold text-ink uppercase tracking-[0.12em] mb-3">
                Categories
              </h2>
              <ul className="grid grid-cols-1 gap-1">
                {state.categories.map((cat) => (
                  <li key={cat.id}>
                    <Link
                      to={`/shop?category=${cat.slug}`}
                      className="inline-flex items-center min-h-[44px] sm:min-h-[34px] text-sm text-muted hover:text-ocean transition-colors"
                    >
                      {cat.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-3 space-y-3">
              <h2 className="text-xs font-bold text-ink uppercase tracking-[0.12em]">
                Demo Contact
              </h2>
              <ul className="space-y-2.5 text-sm text-muted">
                <li className="flex items-start gap-2.5">
                  <Phone className="w-4 h-4 text-ocean shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{business.phoneDisplay}</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-ocean shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{business.address}</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Clock className="w-4 h-4 text-ocean shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{business.hours}</span>
                </li>
              </ul>
              <Link
                to="/admin/login"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-ocean hover:underline pt-1"
              >
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                Open Admin Dashboard Demo
              </Link>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted">
            <p>
              © {new Date().getFullYear()} {business.name} · Client Preview Demo (Sample Data Only)
            </p>
            <p>Orders submitted here open a formatted WhatsApp enquiry — no online payments.</p>
          </div>
        </div>
      </footer>

      {/* Mobile Navigation Drawer */}
      <Drawer
        open={mobileNavOpen}
        onClose={() => setMobileNavOpen(false)}
        side="left"
        title={business.name}
        subtitle="Storefront Menu"
        widthClass="w-full max-w-xs"
      >
        <nav aria-label="Mobile" className="flex flex-col gap-1">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              onClick={() => setMobileNavOpen(false)}
              className={({ isActive }) =>
                [
                  'min-h-[44px] flex items-center px-4 rounded-xl text-sm font-semibold transition-colors',
                  isActive ? 'bg-mint text-ocean-dark' : 'text-ink hover:bg-page',
                ].join(' ')
              }
            >
              {link.label}
            </NavLink>
          ))}
          <hr className="my-3 border-border" />
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[44px] flex items-center gap-2 px-4 rounded-xl bg-mint text-ocean-dark text-sm font-semibold"
          >
            <MessageCircle className="w-4 h-4" aria-hidden="true" />
            Order on WhatsApp
          </a>
          <Link
            to="/admin/login"
            onClick={() => setMobileNavOpen(false)}
            className="mt-1 min-h-[44px] flex items-center gap-2 px-4 rounded-xl border border-border text-ink text-sm font-semibold"
          >
            <ShieldCheck className="w-4 h-4 text-ocean" aria-hidden="true" />
            Admin Login
          </Link>
        </nav>
      </Drawer>

      {/* Cart Drawer */}
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </div>
  );
}
