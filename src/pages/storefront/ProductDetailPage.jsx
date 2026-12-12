import { useMemo, useState } from 'react';
import { Link, useNavigate, useOutletContext, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import { useStore } from '../../hooks/useStore';
import { formatINR } from '../../utils/formatters';
import { formatBaseStock, getAvailablePacks, getStockStatus } from '../../utils/units';
import { buildWhatsAppQuickUrl } from '../../utils/whatsapp';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import EmptyState from '../../components/common/EmptyState';
import SafeImage from '../../components/common/SafeImage';
import ProductCard from '../../components/storefront/ProductCard';

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const outletCtx = useOutletContext();
  const { state, cartDetails, addToCart } = useStore();
  const [qty, setQty] = useState(1);
  const [activeThumb, setActiveThumb] = useState(0);

  const product = state.products.find((p) => p.id === id);

  const category = useMemo(
    () => state.categories.find((c) => c.id === product?.categoryId),
    [state.categories, product]
  );

  const related = useMemo(() => {
    if (!product) return [];
    return state.products
      .filter((p) => p.id !== product.id && p.categoryId === product.categoryId)
      .slice(0, 4);
  }, [state.products, product]);

  if (!product) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16">
        <EmptyState
          title="Product not found"
          description="This seafood item may have been removed or renamed in the demo catalogue."
          actionLabel="Back to Shop"
          onAction={() => navigate('/shop')}
        />
      </div>
    );
  }

  const availablePacks = getAvailablePacks(product.baseStock, product.unit);
  const stockStatus = getStockStatus(product);
  const inCart = cartDetails.items.find((i) => i.product.id === product.id)?.quantity || 0;
  const remainingAddable = Math.max(0, availablePacks - inCart);
  const canBuy = product.available && remainingAddable > 0 && state.settings.storeOpen;

  const galleryImages = [product.image, category?.image || product.image];

  const handleAdd = () => {
    const safeQty = Math.min(qty, remainingAddable);
    if (safeQty <= 0) return;
    const ok = addToCart(product.id, safeQty);
    if (ok) setQty(1);
  };

  const whatsappDirectUrl = buildWhatsAppQuickUrl(
    `Hi ${state.business.name}! I'm interested in ${product.name} (${formatINR(product.price)} / ${product.unit}) — Demo Enquiry.`,
    state.business.whatsappNumber
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-12">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-muted">
        <Link to="/shop" className="inline-flex items-center gap-1.5 text-ocean font-semibold hover:underline min-h-[44px]">
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back to Shop
        </Link>
        <span aria-hidden="true">/</span>
        {category && (
          <>
            <Link to={`/shop?category=${category.slug}`} className="hover:text-ocean">
              {category.name}
            </Link>
            <span aria-hidden="true">/</span>
          </>
        )}
        <span className="text-ink font-semibold truncate">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
        {/* Left: Gallery */}
        <div className="lg:col-span-6 space-y-3">
          <div className="aspect-[4/3] rounded-2xl overflow-hidden border border-border bg-surface shadow-soft">
            <SafeImage
              src={galleryImages[activeThumb] || product.image}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="flex gap-3">
            {galleryImages.map((imgSrc, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setActiveThumb(idx)}
                aria-label={`View image ${idx + 1} for ${product.name}`}
                className={[
                  'w-20 h-16 rounded-xl overflow-hidden border-2 transition-colors',
                  activeThumb === idx ? 'border-ocean' : 'border-border hover:border-ocean/50',
                ].join(' ')}
              >
                <SafeImage
                  src={imgSrc}
                  alt={`${product.name} thumbnail ${idx + 1}`}
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
        </div>

        {/* Right: Info & Purchase */}
        <div className="lg:col-span-6 space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            {category && <Badge variant="ocean">{category.name}</Badge>}
            {product.bestSeller && <Badge variant="coral">Best Seller</Badge>}
            {!product.available || stockStatus === 'out' ? (
              <Badge variant="danger">Out of Stock</Badge>
            ) : stockStatus === 'low' ? (
              <Badge variant="warning">Low Stock · {availablePacks} packs left</Badge>
            ) : (
              <Badge variant="success">In Stock · {availablePacks} packs ready</Badge>
            )}
          </div>

          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-ink">{product.name}</h1>
            <p className="text-xs text-muted mt-1">SKU: {product.sku} · Demo Listing</p>
          </div>

          <div className="rounded-2xl bg-mint-soft border border-border p-4 flex flex-wrap items-baseline justify-between gap-4">
            <div>
              <span className="text-3xl font-extrabold text-ink">{formatINR(product.price)}</span>
              <span className="text-sm font-semibold text-muted ml-1.5">/ {product.unit}</span>
            </div>
            <div className="text-xs text-ocean-dark font-semibold">
              Stock available: {formatBaseStock(product.baseStock, product.unit)}
            </div>
          </div>

          <p className="text-sm sm:text-base text-ink/85 leading-relaxed">
            {product.description}
          </p>

          {product.cutNote && (
            <div className="rounded-xl border border-border bg-surface p-3.5 flex items-start gap-2.5 text-sm">
              <Sparkles className="w-4 h-4 text-ocean shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="font-bold text-ink">Cleaning &amp; Cut Prep</p>
                <p className="text-muted text-xs mt-0.5">{product.cutNote}</p>
              </div>
            </div>
          )}

          {/* Quantity & Add */}
          <Card padding="sm" className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-sm font-bold text-ink">Select Quantity</p>
                <p className="text-xs text-muted">
                  {inCart > 0
                    ? `${inCart} already in cart · up to ${remainingAddable} more available`
                    : `Capped at ${availablePacks} available ${product.unit}`}
                </p>
              </div>

              <div className="inline-flex items-center rounded-xl border border-border bg-page">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  disabled={!canBuy || qty <= 1}
                  aria-label="Decrease quantity"
                  className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-l-xl hover:bg-mint disabled:opacity-40"
                >
                  <Minus className="w-4 h-4" aria-hidden="true" />
                </button>
                <span className="min-w-[2.5rem] text-center text-sm font-extrabold text-ink">
                  {canBuy ? Math.min(qty, remainingAddable) : 0}
                </span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(remainingAddable, q + 1))}
                  disabled={!canBuy || qty >= remainingAddable}
                  aria-label="Increase quantity"
                  className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-r-xl hover:bg-mint disabled:opacity-40"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <Button
                variant="primary"
                size="lg"
                fullWidth
                leftIcon={ShoppingBag}
                disabled={!canBuy}
                onClick={handleAdd}
              >
                {!product.available || availablePacks <= 0
                  ? 'Currently Out of Stock'
                  : !state.settings.storeOpen
                  ? 'Store Ordering Paused'
                  : remainingAddable === 0
                  ? 'Max Stock Already in Cart'
                  : `Add to Cart · ${formatINR(product.price * Math.min(qty, remainingAddable))}`}
              </Button>
              {inCart > 0 && (
                <Button
                  variant="secondary"
                  size="lg"
                  onClick={() => outletCtx?.openCart?.()}
                  className="shrink-0"
                >
                  View Cart ({cartDetails.itemCount})
                </Button>
              )}
            </div>

            <div className="flex items-center justify-between pt-1 text-xs text-muted">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-ocean" aria-hidden="true" />
                Orders confirmed via WhatsApp
              </span>
              <a
                href={whatsappDirectUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-bold text-ocean hover:underline"
              >
                <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                Ask on WhatsApp
              </a>
            </div>
          </Card>
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="space-y-5 pt-4 border-t border-border">
          <h2 className="text-xl sm:text-2xl font-extrabold text-ink">
            More from {category?.name || 'This Category'}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {related.map((item) => (
              <ProductCard
                key={item.id}
                product={item}
                categoryName={category?.name}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
