import { Link } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, Trash2, ArrowRight, AlertTriangle } from 'lucide-react';
import { useStore } from '../../hooks/useStore';
import { formatINR } from '../../utils/formatters';
import Drawer from '../common/Drawer';
import Button from '../common/Button';
import SafeImage from '../common/SafeImage';
import EmptyState from '../common/EmptyState';

export default function CartDrawer({ open, onClose }) {
  const { state, cartDetails, updateCartQty, removeFromCart, clearCart } = useStore();
  const { items, itemCount, subtotal, deliveryCharge, total } = cartDetails;
  const freeThreshold = state.settings.freeDeliveryThreshold;
  const remainingForFree = Math.max(0, freeThreshold - subtotal);
  const belowMinOrder = subtotal > 0 && subtotal < state.settings.minimumOrderAmount;

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={`Your Cart (${itemCount})`}
      subtitle="Stock-verified · WhatsApp enquiry checkout"
      footer={
        items.length > 0 ? (
          <div className="space-y-3">
            {belowMinOrder && (
              <div className="flex items-start gap-2 rounded-xl border border-warning-border bg-warning-bg px-3 py-2 text-xs text-warning">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  Minimum order is {formatINR(state.settings.minimumOrderAmount)}. Add{' '}
                  {formatINR(state.settings.minimumOrderAmount - subtotal)} more to proceed.
                </span>
              </div>
            )}

            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-muted">
                <span>Subtotal</span>
                <span className="font-semibold text-ink">{formatINR(subtotal)}</span>
              </div>
              <div className="flex justify-between text-muted">
                <span>Est. Delivery Charge</span>
                <span className="font-semibold text-ink">
                  {deliveryCharge === 0 ? 'FREE' : formatINR(deliveryCharge)}
                </span>
              </div>
              <div className="flex justify-between border-t border-border pt-2 text-base font-bold text-ink">
                <span>Estimated Total</span>
                <span>{formatINR(total)}</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={clearCart} className="shrink-0">
                Clear
              </Button>
              <Link to="/checkout" onClick={onClose} className="flex-1">
                <Button
                  variant="primary"
                  fullWidth
                  rightIcon={ArrowRight}
                  disabled={!state.settings.storeOpen}
                >
                  {state.settings.storeOpen ? 'Proceed to Checkout' : 'Store Paused'}
                </Button>
              </Link>
            </div>
          </div>
        ) : null
      }
    >
      {items.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title="Your seafood basket is empty"
          description="Browse today’s demo catch — Silver Pomfret, Surmai steaks, deveined prawns, and family combos."
          actionLabel="Explore Seafood"
          onAction={onClose}
        />
      ) : (
        <div className="space-y-4">
          <div className="rounded-xl bg-mint px-3.5 py-2.5 text-xs text-ocean-dark">
            {remainingForFree === 0 ? (
              <span className="font-semibold">
                Unlocked FREE standard delivery (orders {formatINR(freeThreshold)}+).
              </span>
            ) : (
              <span>
                Add <strong>{formatINR(remainingForFree)}</strong> more for{' '}
                <strong>FREE standard delivery</strong>.
              </span>
            )}
          </div>

          <ul className="divide-y divide-border">
            {items.map(({ product, quantity, maxPacks, lineTotal }) => (
              <li key={product.id} className="py-3.5 flex gap-3">
                <SafeImage
                  src={product.image}
                  alt={product.name}
                  className="w-16 h-16 rounded-xl object-cover border border-border shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      to={`/product/${product.id}`}
                      onClick={onClose}
                      className="text-sm font-bold text-ink hover:text-ocean line-clamp-2"
                    >
                      {product.name}
                    </Link>
                    <button
                      type="button"
                      onClick={() => removeFromCart(product.id)}
                      aria-label={`Remove ${product.name} from cart`}
                      className="min-w-[44px] min-h-[44px] -mt-2 -mr-2 inline-flex items-center justify-center rounded-xl text-muted hover:text-danger hover:bg-danger-bg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>

                  <p className="text-xs text-muted">
                    {formatINR(product.price)} / {product.unit} · {maxPacks} available
                  </p>

                  <div className="mt-2 flex items-center justify-between gap-2">
                    <div className="inline-flex items-center rounded-xl border border-border bg-page">
                      <button
                        type="button"
                        onClick={() => updateCartQty(product.id, quantity - 1)}
                        aria-label={`Decrease quantity of ${product.name}`}
                        className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-ink hover:bg-mint rounded-l-xl transition-colors"
                      >
                        <Minus className="w-4 h-4" aria-hidden="true" />
                      </button>
                      <span className="px-2.5 text-sm font-bold text-ink min-w-[2rem] text-center">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateCartQty(product.id, quantity + 1)}
                        disabled={quantity >= maxPacks}
                        aria-label={`Increase quantity of ${product.name}`}
                        className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-ink hover:bg-mint rounded-r-xl transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        <Plus className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                    <span className="text-sm font-bold text-ink">{formatINR(lineTotal)}</span>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Drawer>
  );
}
