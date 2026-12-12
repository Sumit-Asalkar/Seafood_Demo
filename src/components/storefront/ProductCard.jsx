import { Link } from 'react-router-dom';
import { Minus, Plus } from 'lucide-react';
import { useStore } from '../../hooks/useStore';
import { formatINR } from '../../utils/formatters';
import { getAvailablePacks, getStockStatus } from '../../utils/units';
import SafeImage from '../common/SafeImage';

export default function ProductCard({ product, categoryName }) {
  const { state, cartDetails, addToCart, updateCartQty } = useStore();
  const availablePacks = getAvailablePacks(product.baseStock, product.unit);
  const stockStatus = getStockStatus(product);
  const isBuyable = product.available && availablePacks > 0 && state.settings.storeOpen;

  const cartItem = cartDetails.items.find((i) => i.product.id === product.id);
  const inCartQty = cartItem?.quantity || 0;
  const reachedCap = inCartQty >= availablePacks;

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-surface transition-all duration-200 hover:shadow-card hover:border-ocean/30 h-full">
      <Link
        to={`/product/${product.id}`}
        className="relative block aspect-[4/3] bg-page overflow-hidden"
      >
        <SafeImage
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
        />

        {/* Single clean top tag only when featured or best seller */}
        {(product.bestSeller || product.featured) && (
          <span
            className={[
              'absolute top-3 left-3 rounded-lg px-2.5 py-1 text-[11px] font-bold tracking-wide shadow-sm',
              product.bestSeller ? 'bg-coral text-ink' : 'bg-surface/95 text-ocean-dark',
            ].join(' ')}
          >
            {product.bestSeller ? 'Best Seller' : 'Fresh Pick'}
          </span>
        )}

        {/* Pack size chip */}
        <span className="absolute bottom-3 left-3 rounded-lg bg-surface/92 backdrop-blur-sm border border-border/80 px-2.5 py-1 text-[11px] font-bold text-ink">
          Pack: {product.unit}
        </span>
      </Link>

      <div className="p-4 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-[0.08em]">
          <span className="text-ocean truncate">{categoryName || 'Seafood'}</span>
          {!product.available || stockStatus === 'out' ? (
            <span className="text-danger shrink-0">Sold out</span>
          ) : stockStatus === 'low' ? (
            <span className="text-warning shrink-0">{availablePacks} left</span>
          ) : (
            <span className="text-success shrink-0">In stock</span>
          )}
        </div>

        <Link
          to={`/product/${product.id}`}
          className="mt-1.5 text-[15px] font-bold text-ink leading-snug hover:text-ocean transition-colors line-clamp-2"
        >
          {product.name}
        </Link>

        <p className="mt-1 text-xs text-muted line-clamp-1 flex-1">
          {product.cutNote || product.description}
        </p>

        <div className="mt-4 pt-3 border-t border-border/80 flex items-center justify-between gap-3">
          <div className="tabular-nums">
            <span className="text-lg font-extrabold text-ink">{formatINR(product.price)}</span>
            <span className="block text-[11px] font-medium text-muted">per {product.unit}</span>
          </div>

          {!isBuyable ? (
            <span className="min-h-[44px] inline-flex items-center px-3.5 rounded-xl bg-page border border-border text-xs font-bold text-muted">
              {!product.available || stockStatus === 'out' ? 'Out of Stock' : 'Paused'}
            </span>
          ) : inCartQty > 0 ? (
            <div className="inline-flex items-center rounded-xl bg-ocean text-surface shadow-sm">
              <button
                type="button"
                onClick={() => updateCartQty(product.id, inCartQty - 1)}
                aria-label={`Decrease ${product.name} quantity`}
                className="min-w-[40px] min-h-[44px] inline-flex items-center justify-center rounded-l-xl hover:bg-ocean-dark transition-colors"
              >
                <Minus className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <span className="min-w-[1.75rem] text-center text-sm font-extrabold tabular-nums">
                {inCartQty}
              </span>
              <button
                type="button"
                onClick={() => addToCart(product.id, 1)}
                disabled={reachedCap}
                aria-label={`Increase ${product.name} quantity`}
                className="min-w-[40px] min-h-[44px] inline-flex items-center justify-center rounded-r-xl hover:bg-ocean-dark transition-colors disabled:opacity-45 disabled:cursor-not-allowed"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => addToCart(product.id, 1)}
              aria-label={`Add ${product.name} to cart`}
              className="min-h-[44px] px-4 inline-flex items-center gap-1.5 rounded-xl bg-mint text-ocean-dark hover:bg-ocean hover:text-surface border border-ocean/20 text-xs font-extrabold transition-colors"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              Add
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
