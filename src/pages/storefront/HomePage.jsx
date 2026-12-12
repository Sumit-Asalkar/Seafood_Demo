import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ChevronDown,
  Clock,
  MapPin,
  MessageCircle,
  Search,
  Truck,
} from 'lucide-react';
import { useStore } from '../../hooks/useStore';
import { SAMPLE_TESTIMONIALS, STOREFRONT_FAQS } from '../../data/testimonialsAndFaq';
import { formatINR } from '../../utils/formatters';
import { IMAGE_PATHS } from '../../utils/imageHelper';
import { buildWhatsAppQuickUrl } from '../../utils/whatsapp';
import Button from '../../components/common/Button';
import SafeImage from '../../components/common/SafeImage';
import ProductCard from '../../components/storefront/ProductCard';
import { InstagramIcon } from '../../components/common/BrandIcons';

const PREPARATION_STANDARDS = [
  {
    title: 'Morning Harbour Selection',
    detail: 'Daily sourcing focused on firm flesh, clear eyes, and natural ocean freshness.',
  },
  {
    title: 'Custom Cut & Zero-Waste Cleaning',
    detail: 'Scaled, gutted, deveined, and portioned to curry pieces, tawa-fry scores, or boneless cubes.',
  },
  {
    title: 'Temperature-Controlled Chilled Packs',
    detail: 'Moisture-locked food-grade packaging keeps seafood cold from counter to doorstep.',
  },
  {
    title: 'Direct WhatsApp Order Confirmation',
    detail: 'Confirm exact weight, cut preferences, and delivery slot straight with our store team.',
  },
];

const ORDER_STEPS = [
  {
    num: '01',
    title: 'Pick Your Catch & Cut',
    detail: 'Choose fresh fish, prawns, crabs, shellfish, or ready family boxes in kg, 500 g, or piece packs.',
  },
  {
    num: '02',
    title: 'Choose Delivery Slot',
    detail: 'Enter your neighbourhood, preferred delivery date, and morning, midday, or evening slot.',
  },
  {
    num: '03',
    title: 'Confirm on WhatsApp',
    detail: 'Submit to generate a formatted Order ID and open WhatsApp for rapid confirmation.',
  },
];

export default function HomePage() {
  const { state } = useStore();
  const [openFaqIdx, setOpenFaqIdx] = useState(0);
  const [pincodeCheck, setPincodeCheck] = useState('');

  const categoryNameMap = useMemo(
    () => Object.fromEntries(state.categories.map((c) => [c.id, c.name])),
    [state.categories]
  );

  const bestSellers = useMemo(
    () => state.products.filter((p) => p.bestSeller && p.available).slice(0, 4),
    [state.products]
  );

  const featuredProducts = useMemo(
    () => state.products.filter((p) => p.featured && p.available).slice(0, 4),
    [state.products]
  );

  const spotlightProduct = useMemo(
    () => state.products.find((p) => p.id === 'prod-silver-pomfret') || bestSellers[0],
    [state.products, bestSellers]
  );

  const matchedArea = useMemo(() => {
    const clean = pincodeCheck.trim();
    if (clean.length < 4) return null;
    return state.deliveryAreas.find((a) =>
      a.pincodes.some((pin) => pin.startsWith(clean) || pin === clean)
    );
  }, [pincodeCheck, state.deliveryAreas]);

  const whatsappUrl = buildWhatsAppQuickUrl(
    `Hi ${state.business.name}! I would like to place a fresh seafood order (Demo).`,
    state.business.whatsappNumber
  );

  return (
    <div className="space-y-16 sm:space-y-20 pb-8">
      {/* Editorial Retail Hero */}
      <section className="bg-surface border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div className="space-y-3">
                <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-ocean">
                  Coastal Seafood Retail · Demo Storefront
                </p>
                <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-extrabold tracking-tight text-ink leading-[1.1]">
                  Fresh Seafood. Delivered to Your Doorstep.
                </h1>
                <p className="text-base sm:text-lg text-muted leading-relaxed max-w-xl">
                  Explore quality seafood, choose your favourites, and place your order with just a few clicks.
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <Link to="/shop">
                  <Button variant="primary" size="lg" rightIcon={ArrowRight}>
                    Explore Seafood
                  </Button>
                </Link>
                <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                  <Button variant="outline" size="lg" leftIcon={MessageCircle}>
                    Order on WhatsApp
                  </Button>
                </a>
              </div>

              {/* Crisp Hairline Trust Metrics (No generic icon boxes) */}
              <div className="pt-4 border-t border-border grid grid-cols-3 gap-4 max-w-lg">
                <div>
                  <p className="text-lg sm:text-xl font-extrabold text-ink tabular-nums">
                    {state.products.filter((p) => p.available).length}
                  </p>
                  <p className="text-xs text-muted mt-0.5">Daily demo cuts</p>
                </div>
                <div className="border-l border-border pl-4">
                  <p className="text-lg sm:text-xl font-extrabold text-ink tabular-nums">
                    {formatINR(state.settings.freeDeliveryThreshold)}+
                  </p>
                  <p className="text-xs text-muted mt-0.5">Free delivery</p>
                </div>
                <div className="border-l border-border pl-4">
                  <p className="text-lg sm:text-xl font-extrabold text-ocean">WhatsApp</p>
                  <p className="text-xs text-muted mt-0.5">Direct confirmation</p>
                </div>
              </div>
            </div>

            {/* Right: Real Studio Photography + Floating Catch Spotlight */}
            <div className="lg:col-span-6">
              <div className="relative rounded-2xl overflow-hidden border border-border bg-page shadow-card">
                <SafeImage
                  src={IMAGE_PATHS.hero}
                  alt="Fresh Silver Pomfret, Surmai steaks, and prawns on crushed ice"
                  loading="eager"
                  className="w-full aspect-[16/11] object-cover"
                />

                {spotlightProduct && (
                  <Link
                    to={`/product/${spotlightProduct.id}`}
                    className="sm:absolute sm:bottom-4 sm:left-4 sm:right-4 bg-surface/95 backdrop-blur-md border-t sm:border border-border sm:rounded-xl p-3.5 flex items-center justify-between gap-3 hover:border-ocean/50 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <SafeImage
                        src={spotlightProduct.image}
                        alt={spotlightProduct.name}
                        className="w-12 h-12 rounded-lg object-cover border border-border shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-ocean">
                          Today’s Spotlight (Demo)
                        </p>
                        <p className="text-sm font-bold text-ink truncate">
                          {spotlightProduct.name}
                        </p>
                      </div>
                    </div>
                    <div className="text-right shrink-0 tabular-nums">
                      <p className="text-sm font-extrabold text-ink">
                        {formatINR(spotlightProduct.price)}
                      </p>
                      <p className="text-[11px] text-muted">/{spotlightProduct.unit}</p>
                    </div>
                  </Link>
                )}
              </div>
              <p className="text-[11px] text-muted mt-2 text-right">
                {state.business.demoNotice}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Shop by Category — Real Photographic Tiles */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-ocean">
              Curated Categories
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-ink mt-1">
              Shop by Seafood Type
            </h2>
          </div>
          <Link
            to="/categories"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-ocean hover:underline min-h-[44px]"
          >
            All categories <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {state.categories.map((cat) => {
            const count = state.products.filter((p) => p.categoryId === cat.id).length;
            return (
              <Link
                key={cat.id}
                to={`/shop?category=${cat.slug}`}
                className="group rounded-2xl border border-border bg-surface p-2.5 hover:border-ocean/40 hover:shadow-card transition-all duration-200"
              >
                <div className="aspect-[4/3] rounded-xl overflow-hidden bg-page">
                  <SafeImage
                    src={cat.image}
                    alt={cat.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="pt-2.5 px-1 pb-1 flex items-baseline justify-between gap-1">
                  <h3 className="text-sm font-bold text-ink group-hover:text-ocean transition-colors truncate">
                    {cat.name}
                  </h3>
                  <span className="text-xs font-semibold text-muted tabular-nums shrink-0">
                    {count}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Best Sellers */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-ocean">
              Most Ordered Cuts
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-ink mt-1">
              Best Sellers This Week
            </h2>
          </div>
          <Link
            to="/shop?sort=popular"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-ocean hover:underline min-h-[44px]"
          >
            View full catch <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {bestSellers.map((prod) => (
            <ProductCard
              key={prod.id}
              product={prod}
              categoryName={categoryNameMap[prod.categoryId]}
            />
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-ocean">
              Chef &amp; Household Picks
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-ink mt-1">
              Featured Steaks &amp; Combos
            </h2>
          </div>
          <Link
            to="/shop"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-ocean hover:underline min-h-[44px]"
          >
            Browse all 30 items <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {featuredProducts.map((prod) => (
            <ProductCard
              key={prod.id}
              product={prod}
              categoryName={categoryNameMap[prod.categoryId]}
            />
          ))}
        </div>
      </section>

      {/* Editorial Quality & 3-Step Ordering Section */}
      <section className="bg-surface border-y border-border py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left: Standards */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-ocean">
                Why Households Trust Us
              </p>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-ink mt-1">
                Cleanly Cut, Ice-Chilled &amp; Ready to Cook
              </h2>
            </div>

            <div className="divide-y divide-border border-y border-border">
              {PREPARATION_STANDARDS.map((item) => (
                <div key={item.title} className="py-4">
                  <h3 className="text-sm sm:text-base font-bold text-ink">{item.title}</h3>
                  <p className="text-sm text-muted mt-1 leading-relaxed">{item.detail}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Right: 3-Step Flow */}
          <div className="lg:col-span-6 rounded-2xl border border-border bg-mint-soft/70 p-6 sm:p-8 space-y-6">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-ocean">
                How Ordering Works
              </p>
              <h2 className="text-2xl font-extrabold text-ink mt-1">
                Three Simple Steps to Your Kitchen
              </h2>
            </div>

            <ol className="space-y-5">
              {ORDER_STEPS.map((step) => (
                <li key={step.num} className="flex gap-4 items-start">
                  <span className="w-10 h-10 rounded-xl bg-surface border border-border text-ocean font-extrabold text-sm flex items-center justify-center shrink-0 tabular-nums">
                    {step.num}
                  </span>
                  <div>
                    <h3 className="text-base font-bold text-ink">{step.title}</h3>
                    <p className="text-sm text-muted mt-1 leading-relaxed">{step.detail}</p>
                  </div>
                </li>
              ))}
            </ol>

            <div className="pt-2">
              <Link to="/shop">
                <Button variant="primary" size="lg" rightIcon={ArrowRight}>
                  Start Building Your Basket
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Delivery Coverage & Live Demo Pincode Checker */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-border bg-surface p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 space-y-4">
            <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-ocean">
              Demo Delivery Zones
            </p>
            <h2 className="text-2xl font-extrabold text-ink">
              Slots, Fees &amp; Service Areas
            </h2>
            <p className="text-sm text-muted leading-relaxed">
              Minimum order starts at {formatINR(state.settings.minimumOrderAmount)} with free standard delivery on orders above{' '}
              {formatINR(state.settings.freeDeliveryThreshold)}.
            </p>

            {/* Quick Pincode Lookup */}
            <div className="rounded-xl bg-page border border-border p-4 space-y-2.5">
              <label htmlFor="demo-pincode-check" className="block text-xs font-bold text-ink">
                Check demo pincode (try 400001, 400004, 400010)
              </label>
              <div className="relative">
                <Search
                  className="w-4 h-4 text-muted pointer-events-none absolute left-3 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  id="demo-pincode-check"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={pincodeCheck}
                  onChange={(e) => setPincodeCheck(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="Enter 6-digit demo pincode"
                  className="w-full min-h-[44px] rounded-xl border border-border bg-surface pl-9 pr-3 text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean"
                />
              </div>
              {pincodeCheck.length >= 4 && (
                <p className="text-xs font-semibold">
                  {matchedArea ? (
                    <span className="text-success">
                      Covered: {matchedArea.name} · Fee {formatINR(matchedArea.deliveryCharge)} · {matchedArea.etaText}
                    </span>
                  ) : (
                    <span className="text-warning">
                      Not in the 5 sample pincode zones (Admin can add areas anytime).
                    </span>
                  )}
                </p>
              )}
            </div>

            <div className="space-y-2 text-xs text-muted pt-1">
              <p className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-ocean shrink-0" aria-hidden="true" />
                {state.business.hours}
              </p>
              <p className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-ocean shrink-0" aria-hidden="true" />
                Morning, Midday &amp; Evening chilled slots
              </p>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {state.deliveryAreas.map((area) => (
              <div
                key={area.id}
                className="rounded-xl border border-border bg-page/70 p-4 flex flex-col justify-between gap-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2 min-w-0">
                    <MapPin className="w-4 h-4 text-ocean shrink-0 mt-0.5" aria-hidden="true" />
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-ink">{area.name}</p>
                      <p className="text-xs text-muted">
                        Pincodes: {area.pincodes.join(', ')}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`text-[11px] font-bold px-2 py-0.5 rounded-md ${
                      area.active ? 'bg-success-bg text-success' : 'bg-surface text-muted border border-border'
                    }`}
                  >
                    {area.active ? 'Active' : 'Scheduled'}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs pt-2 border-t border-border/80 text-muted tabular-nums">
                  <span>
                    Fee: <strong className="text-ink">{formatINR(area.deliveryCharge)}</strong>
                  </span>
                  <span>
                    Min: <strong className="text-ink">{formatINR(area.minOrder)}</strong>
                  </span>
                  <span>{area.etaText}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Sample Testimonials */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-ocean">
              Sample Testimonials (Demo)
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-ink mt-1">
              Loved by Home Kitchens
            </h2>
          </div>
          <span className="text-xs text-muted">
            Placeholder reviews for preview — replace with verified customer feedback.
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {SAMPLE_TESTIMONIALS.map((t) => (
            <div
              key={t.id}
              className="rounded-2xl border border-border bg-surface p-6 flex flex-col justify-between gap-4"
            >
              <p className="text-sm text-ink/90 leading-relaxed">“{t.quote}”</p>
              <div className="pt-3 border-t border-border flex items-center justify-between gap-2 text-xs">
                <span className="font-bold text-ink">{t.name}</span>
                <span className="font-semibold text-ocean">{t.itemOrdered}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ Accordion */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-ocean">
            Questions &amp; Answers
          </p>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-ink mt-1">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="divide-y divide-border rounded-2xl border border-border bg-surface overflow-hidden">
          {STOREFRONT_FAQS.map((item, idx) => {
            const isOpen = openFaqIdx === idx;
            const panelId = `faq-panel-${idx}`;
            return (
              <div key={item.q}>
                <h3>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                    className="w-full min-h-[54px] px-5 py-4 text-left flex items-center justify-between gap-4 font-bold text-ink hover:bg-mint-soft/50 transition-colors"
                  >
                    <span className="text-sm sm:text-base">{item.q}</span>
                    <ChevronDown
                      className={`w-5 h-5 text-ocean shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                </h3>
                {isOpen && (
                  <div
                    id={panelId}
                    className="px-5 pb-5 pt-1 text-sm text-muted leading-relaxed"
                  >
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Bottom Contact CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl bg-ocean text-surface p-6 sm:p-10 shadow-card flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-coral">
              Bulk Orders &amp; Custom Cuts
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold">
              Planning a Family Feast or Custom Fish Cut?
            </h2>
            <p className="text-sm sm:text-base text-surface/85">
              Message directly on WhatsApp or follow{' '}
              <a
                href={state.business.social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="underline font-bold"
              >
                {state.business.social.instagramHandle}
              </a>{' '}
              for fresh coastal catch updates.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
              <Button variant="coral" size="lg" leftIcon={MessageCircle}>
                Chat on WhatsApp
              </Button>
            </a>
            <a
              href={state.business.social.instagram}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button
                variant="outline"
                size="lg"
                leftIcon={InstagramIcon}
                className="bg-surface text-ink border-transparent"
              >
                Instagram
              </Button>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
