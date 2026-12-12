import { Link, useLocation } from 'react-router-dom';
import { CheckCircle2, MessageCircle, ShoppingBag, ShieldCheck } from 'lucide-react';
import { useStore } from '../../hooks/useStore';
import { formatDateTimeIN, formatINR } from '../../utils/formatters';
import { buildWhatsAppOrderMessage, buildWhatsAppOrderUrl } from '../../utils/whatsapp';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';

export default function OrderSuccessPage() {
  const location = useLocation();
  const { state } = useStore();
  const order = location.state?.order || state.orders[0];
  const whatsappUrl =
    location.state?.whatsappUrl ||
    (order ? buildWhatsAppOrderUrl(order, state.business) : '');

  if (!order) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="text-2xl font-extrabold text-ink">No recent demo order found</h1>
        <Link to="/shop">
          <Button variant="primary">Explore Seafood</Button>
        </Link>
      </div>
    );
  }

  const formattedMsg = buildWhatsAppOrderMessage(order, state.business);

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-6">
      <Card padding="lg" className="text-center space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-success-bg text-success mx-auto flex items-center justify-center">
          <CheckCircle2 className="w-9 h-9" aria-hidden="true" />
        </div>
        <div className="flex justify-center">
          <Badge variant="coral" size="md">
            Demo Enquiry Created
          </Badge>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-ink">
          Order ID: {order.id}
        </h1>
        <p className="text-sm sm:text-base font-semibold text-ocean-dark bg-mint rounded-xl px-4 py-3 border border-border">
          This is a demo enquiry. Confirmation happens on WhatsApp.
        </p>
        <p className="text-xs text-muted">
          Saved on {formatDateTimeIN(order.createdAt)} · Stock has been deducted in the local demo store and the order is visible in Admin &gt; Orders.
        </p>

        <div className="pt-2 flex flex-wrap justify-center gap-3">
          <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
            <Button variant="primary" size="lg" leftIcon={MessageCircle}>
              Send / Re-open on WhatsApp
            </Button>
          </a>
          <Link to="/shop">
            <Button variant="outline" size="lg" leftIcon={ShoppingBag}>
              Continue Shopping
            </Button>
          </Link>
        </div>
      </Card>

      <Card className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-ink">Enquiry Summary</h2>
          <Badge variant="ocean">Status: {order.status}</Badge>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm bg-page rounded-xl p-4 border border-border">
          <div>
            <p className="text-xs text-muted font-semibold uppercase">Customer</p>
            <p className="font-bold text-ink mt-0.5">{order.customerName}</p>
            <p className="text-muted">Mobile: {order.mobile}</p>
            <p className="text-muted">WhatsApp: {order.whatsapp}</p>
          </div>
          <div>
            <p className="text-xs text-muted font-semibold uppercase">Delivery Slot</p>
            <p className="font-bold text-ink mt-0.5">{order.areaName}</p>
            <p className="text-muted">{order.address} ({order.pincode})</p>
            <p className="text-muted">
              {order.preferredDate} · {order.timeSlotLabel}
            </p>
          </div>
        </div>

        <ul className="divide-y divide-border text-sm">
          {order.items.map((item) => (
            <li key={item.productId} className="py-2.5 flex justify-between gap-3">
              <span>
                <strong>{item.name}</strong> ({item.quantity} × {item.unit})
              </span>
              <span className="font-bold text-ink">{formatINR(item.lineTotal)}</span>
            </li>
          ))}
        </ul>

        <div className="border-t border-border pt-3 space-y-1 text-sm">
          <div className="flex justify-between text-muted">
            <span>Subtotal</span>
            <span>{formatINR(order.subtotal)}</span>
          </div>
          <div className="flex justify-between text-muted">
            <span>Delivery Charge</span>
            <span>{order.deliveryCharge === 0 ? 'FREE' : formatINR(order.deliveryCharge)}</span>
          </div>
          <div className="flex justify-between font-extrabold text-ink text-base pt-1">
            <span>Total Estimate</span>
            <span>{formatINR(order.total)}</span>
          </div>
        </div>
      </Card>

      <Card className="space-y-2">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-ink">Formatted WhatsApp Message Preview</h2>
          <Link to="/admin/orders" className="inline-flex items-center gap-1 text-xs font-bold text-ocean hover:underline">
            <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
            View in Admin
          </Link>
        </div>
        <pre className="text-xs bg-page border border-border rounded-xl p-4 whitespace-pre-wrap font-sans text-ink/85 overflow-x-auto">
          {formattedMsg}
        </pre>
      </Card>
    </div>
  );
}
