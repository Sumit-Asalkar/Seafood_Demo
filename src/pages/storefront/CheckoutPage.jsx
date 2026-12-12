import { useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  AlertTriangle,
  ArrowLeft,
  MessageCircle,
  ShieldAlert,
  ShoppingBag,
} from 'lucide-react';
import { STORE_CONFIG } from '../../config/store';
import { useStore } from '../../hooks/useStore';
import { formatINR, getKolkataDateKey } from '../../utils/formatters';
import { buildWhatsAppOrderUrl } from '../../utils/whatsapp';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import EmptyState from '../../components/common/EmptyState';
import Input from '../../components/common/Input';
import SafeImage from '../../components/common/SafeImage';
import Select from '../../components/common/Select';

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { state, cartDetails, placeOrder } = useStore();
  const todayKey = getKolkataDateKey(new Date());

  const activeAreas = useMemo(
    () => state.deliveryAreas.filter((a) => a.active),
    [state.deliveryAreas]
  );

  const [form, setForm] = useState({
    customerName: '',
    mobile: '',
    whatsapp: '',
    sameAsMobile: true,
    address: '',
    areaId: activeAreas[0]?.id || state.deliveryAreas[0]?.id || '',
    landmark: '',
    pincode: activeAreas[0]?.pincodes?.[0] || '',
    deliveryInstructions: '',
    preferredDate: todayKey,
    timeSlot: STORE_CONFIG.deliverySlots[0].id,
    paymentPreference: STORE_CONFIG.paymentPreferences[0].id,
  });

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const formRef = useRef(null);

  const selectedArea = useMemo(
    () => state.deliveryAreas.find((a) => a.id === form.areaId) || activeAreas[0],
    [state.deliveryAreas, activeAreas, form.areaId]
  );

  const effectiveMinOrder = Math.max(
    state.settings.minimumOrderAmount || 0,
    selectedArea?.minOrder || 0
  );

  const computedDelivery = useMemo(() => {
    if (cartDetails.items.length === 0) return 0;
    if (cartDetails.subtotal >= state.settings.freeDeliveryThreshold) return 0;
    return selectedArea?.deliveryCharge ?? state.settings.defaultDeliveryCharge;
  }, [cartDetails.items.length, cartDetails.subtotal, state.settings, selectedArea]);

  const computedTotal = cartDetails.subtotal + computedDelivery;
  const belowMinOrder = cartDetails.subtotal < effectiveMinOrder;

  const validateField = (name, nextState) => {
    const val = String(nextState[name] ?? '').trim();
    switch (name) {
      case 'customerName':
        return val.length < 2 ? 'Enter your full name (at least 2 characters).' : '';
      case 'mobile':
        return /^\d{10}$/.test(val.replace(/\D/g, ''))
          ? ''
          : 'Enter a valid 10-digit mobile number.';
      case 'whatsapp':
        return /^\d{10}$/.test(val.replace(/\D/g, ''))
          ? ''
          : 'Enter a valid 10-digit WhatsApp number.';
      case 'address':
        return val.length < 8
          ? 'Please enter complete house/flat, building, and street details.'
          : '';
      case 'areaId':
        return val ? '' : 'Please select a delivery area.';
      case 'pincode':
        return /^\d{6}$/.test(val) ? '' : 'Pincode must be exactly 6 digits.';
      case 'preferredDate':
        if (!val) return 'Select a preferred delivery date.';
        if (val < todayKey) return 'Preferred date cannot be in the past.';
        return '';
      default:
        return '';
    }
  };

  const validateAll = (nextState = form) => {
    const fields = [
      'customerName',
      'mobile',
      'whatsapp',
      'areaId',
      'address',
      'pincode',
      'preferredDate',
    ];
    const nextErrors = {};
    for (const f of fields) {
      const msg = validateField(f, nextState);
      if (msg) nextErrors[f] = msg;
    }
    return nextErrors;
  };

  const handleFieldChange = (name, value) => {
    setForm((prev) => {
      const next = { ...prev, [name]: value };
      if (name === 'mobile' && prev.sameAsMobile) {
        next.whatsapp = value;
      }
      if (name === 'areaId') {
        const areaObj = state.deliveryAreas.find((a) => a.id === value);
        if (areaObj?.pincodes?.[0] && !prev.pincode) {
          next.pincode = areaObj.pincodes[0];
        }
      }
      return next;
    });
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleBlur = (name) => {
    const msg = validateField(name, form);
    if (msg) setErrors((prev) => ({ ...prev, [name]: msg }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!state.settings.storeOpen) {
      toast.error('Store ordering is currently paused in Admin Settings.');
      return;
    }
    if (belowMinOrder) {
      toast.error(`Minimum order for this area is ${formatINR(effectiveMinOrder)}.`);
      return;
    }

    const nextErrors = validateAll(form);
    setErrors(nextErrors);

    const errorKeys = Object.keys(nextErrors);
    if (errorKeys.length > 0) {
      const firstInvalid = formRef.current?.querySelector(`[name="${errorKeys[0]}"]`);
      firstInvalid?.focus();
      toast.error('Please fix the highlighted checkout fields.');
      return;
    }

    setSubmitting(true);
    const slotObj = STORE_CONFIG.deliverySlots.find((s) => s.id === form.timeSlot);
    const payObj = STORE_CONFIG.paymentPreferences.find((p) => p.id === form.paymentPreference);

    const res = placeOrder({
      customerName: form.customerName.trim(),
      mobile: form.mobile.replace(/\D/g, ''),
      whatsapp: form.whatsapp.replace(/\D/g, ''),
      address: form.address.trim(),
      areaId: form.areaId,
      landmark: form.landmark.trim(),
      pincode: form.pincode.trim(),
      deliveryInstructions: form.deliveryInstructions.trim(),
      preferredDate: form.preferredDate,
      timeSlot: form.timeSlot,
      timeSlotLabel: slotObj?.label || form.timeSlot,
      paymentPreference: form.paymentPreference,
      paymentPreferenceLabel: payObj?.label || form.paymentPreference,
    });

    setSubmitting(false);

    if (!res.ok) {
      toast.error(res.error || 'Could not place order.');
      return;
    }

    const whatsappUrl = buildWhatsAppOrderUrl(res.order, state.business);
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
    toast.success(`Demo enquiry ${res.order.id} created!`);
    navigate('/order-success', { state: { order: res.order, whatsappUrl } });
  };

  if (cartDetails.items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16">
        <EmptyState
          icon={ShoppingBag}
          title="Your cart is empty"
          description="Add fresh fish, prawns, or seafood combos before checking out."
          actionLabel="Browse Catalogue"
          onAction={() => navigate('/shop')}
        />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            to="/shop"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-ocean hover:underline min-h-[44px]"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Continue Shopping
          </Link>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-ink mt-1">
            Checkout &amp; WhatsApp Enquiry
          </h1>
          <p className="text-sm text-muted">
            Demo flow: submits order to local store records, deducts stock, and opens a formatted WhatsApp message.
          </p>
        </div>
        <Badge variant="coral" size="md">
          No Online Payment Charged
        </Badge>
      </div>

      {!state.settings.storeOpen && (
        <div
          role="alert"
          className="rounded-xl border border-danger-border bg-danger-bg px-4 py-3 text-sm text-danger flex items-center gap-2.5"
        >
          <ShieldAlert className="w-5 h-5 shrink-0" aria-hidden="true" />
          <span>
            Store ordering is currently paused in Admin Settings. Please re-enable Store Open in Admin &gt; Settings to place a demo order.
          </span>
        </div>
      )}

      {belowMinOrder && (
        <div
          role="alert"
          className="rounded-xl border border-warning-border bg-warning-bg px-4 py-3 text-sm text-warning flex items-center gap-2.5"
        >
          <AlertTriangle className="w-5 h-5 shrink-0" aria-hidden="true" />
          <span>
            Minimum order for <strong>{selectedArea?.name}</strong> is{' '}
            <strong>{formatINR(effectiveMinOrder)}</strong>. Your current subtotal is{' '}
            {formatINR(cartDetails.subtotal)}.
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Form */}
        <form
          ref={formRef}
          onSubmit={handleSubmit}
          noValidate
          className="lg:col-span-7 space-y-6"
        >
          <Card className="space-y-4">
            <h2 className="text-lg font-bold text-ink">1. Contact Details</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <Input
                  label="Full Name"
                  name="customerName"
                  autocomplete="name"
                  required
                  placeholder="e.g. Priya Nair"
                  value={form.customerName}
                  error={errors.customerName}
                  onChange={(e) => handleFieldChange('customerName', e.target.value)}
                  onBlur={() => handleBlur('customerName')}
                />
              </div>

              <Input
                label="Mobile Number"
                name="mobile"
                type="tel"
                inputMode="numeric"
                autocomplete="tel"
                required
                hint="10 digits"
                placeholder="9876543210"
                value={form.mobile}
                error={errors.mobile}
                onChange={(e) => handleFieldChange('mobile', e.target.value)}
                onBlur={() => handleBlur('mobile')}
              />

              <div>
                <Input
                  label="WhatsApp Number"
                  name="whatsapp"
                  type="tel"
                  inputMode="numeric"
                  required
                  hint="Used for confirmation message"
                  placeholder="9876543210"
                  disabled={form.sameAsMobile}
                  value={form.whatsapp}
                  error={errors.whatsapp}
                  onChange={(e) => handleFieldChange('whatsapp', e.target.value)}
                  onBlur={() => handleBlur('whatsapp')}
                />
                <label className="mt-2 inline-flex items-center gap-2 text-xs font-medium text-ink cursor-pointer min-h-[36px]">
                  <input
                    type="checkbox"
                    checked={form.sameAsMobile}
                    onChange={(e) => {
                      const checked = e.target.checked;
                      setForm((prev) => ({
                        ...prev,
                        sameAsMobile: checked,
                        whatsapp: checked ? prev.mobile : prev.whatsapp,
                      }));
                      if (checked && errors.whatsapp) {
                        setErrors((prev) => ({ ...prev, whatsapp: '' }));
                      }
                    }}
                    className="w-4 h-4 accent-ocean rounded"
                  />
                  Same as mobile number
                </label>
              </div>
            </div>
          </Card>

          <Card className="space-y-4">
            <h2 className="text-lg font-bold text-ink">2. Delivery Address</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <Select
                  label="Service Area (Demo)"
                  name="areaId"
                  required
                  value={form.areaId}
                  error={errors.areaId}
                  onChange={(e) => handleFieldChange('areaId', e.target.value)}
                  onBlur={() => handleBlur('areaId')}
                  options={activeAreas.map((a) => ({
                    value: a.id,
                    label: `${a.name} (${formatINR(a.deliveryCharge)} · Min ${formatINR(a.minOrder)})`,
                  }))}
                />
              </div>

              <div className="sm:col-span-2">
                <Input
                  label="Full Address"
                  name="address"
                  multiline
                  rows={3}
                  autocomplete="street-address"
                  required
                  placeholder="Flat / House No., Building, Street Name"
                  value={form.address}
                  error={errors.address}
                  onChange={(e) => handleFieldChange('address', e.target.value)}
                  onBlur={() => handleBlur('address')}
                />
              </div>

              <Input
                label="Landmark (Optional)"
                name="landmark"
                placeholder="Near coastal market, temple, etc."
                value={form.landmark}
                onChange={(e) => handleFieldChange('landmark', e.target.value)}
              />

              <Input
                label="Pincode"
                name="pincode"
                type="text"
                inputMode="numeric"
                maxLength={6}
                autocomplete="postal-code"
                required
                hint="6-digit Indian pincode"
                placeholder="400001"
                value={form.pincode}
                error={errors.pincode}
                onChange={(e) => handleFieldChange('pincode', e.target.value.replace(/\D/g, '').slice(0, 6))}
                onBlur={() => handleBlur('pincode')}
              />

              <div className="sm:col-span-2">
                <Input
                  label="Delivery & Cut Instructions (Optional)"
                  name="deliveryInstructions"
                  placeholder="e.g. Score Surmai for tawa fry, ring doorbell once"
                  value={form.deliveryInstructions}
                  onChange={(e) => handleFieldChange('deliveryInstructions', e.target.value)}
                />
              </div>
            </div>
          </Card>

          <Card className="space-y-4">
            <h2 className="text-lg font-bold text-ink">3. Preferred Slot &amp; Payment Preference</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Preferred Delivery Date"
                name="preferredDate"
                type="date"
                min={todayKey}
                required
                value={form.preferredDate}
                error={errors.preferredDate}
                onChange={(e) => handleFieldChange('preferredDate', e.target.value)}
                onBlur={() => handleBlur('preferredDate')}
              />

              <Select
                label="Preferred Time Slot"
                name="timeSlot"
                required
                value={form.timeSlot}
                onChange={(e) => handleFieldChange('timeSlot', e.target.value)}
                options={STORE_CONFIG.deliverySlots.map((s) => ({
                  value: s.id,
                  label: s.label,
                }))}
              />
            </div>

            <fieldset className="space-y-2 pt-1">
              <legend className="text-sm font-semibold text-ink">
                Payment Preference (No online payment processed here)
              </legend>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                {STORE_CONFIG.paymentPreferences.map((pref) => (
                  <label
                    key={pref.id}
                    className={[
                      'min-h-[48px] flex items-center gap-3 rounded-xl border px-3.5 py-2.5 text-sm cursor-pointer transition-colors',
                      form.paymentPreference === pref.id
                        ? 'border-ocean bg-mint-soft font-semibold text-ink'
                        : 'border-border bg-surface text-ink/80 hover:bg-page',
                    ].join(' ')}
                  >
                    <input
                      type="radio"
                      name="paymentPreference"
                      value={pref.id}
                      checked={form.paymentPreference === pref.id}
                      onChange={(e) => handleFieldChange('paymentPreference', e.target.value)}
                      className="w-4 h-4 accent-ocean"
                    />
                    <span>{pref.label}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          </Card>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            loading={submitting}
            leftIcon={MessageCircle}
            disabled={!state.settings.storeOpen}
          >
            Place Demo Enquiry &amp; Open WhatsApp ({formatINR(computedTotal)})
          </Button>
        </form>

        {/* Order Summary Sidebar */}
        <aside className="lg:col-span-5 space-y-4 lg:sticky lg:top-24">
          <Card className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-ink">
                Order Summary ({cartDetails.itemCount})
              </h2>
              <Badge variant="mint">Stock Reserved on Submit</Badge>
            </div>

            <ul className="divide-y divide-border max-h-80 overflow-y-auto pr-1">
              {cartDetails.items.map(({ product, quantity, lineTotal }) => (
                <li key={product.id} className="py-3 flex items-center gap-3">
                  <SafeImage
                    src={product.image}
                    alt={product.name}
                    className="w-14 h-14 rounded-xl object-cover border border-border shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-ink truncate">{product.name}</p>
                    <p className="text-xs text-muted">
                      {quantity} × {product.unit} @ {formatINR(product.price)}
                    </p>
                  </div>
                  <span className="text-sm font-bold text-ink shrink-0">
                    {formatINR(lineTotal)}
                  </span>
                </li>
              ))}
            </ul>

            <div className="border-t border-border pt-3 space-y-2 text-sm">
              <div className="flex justify-between text-muted">
                <span>Subtotal</span>
                <span className="font-semibold text-ink">{formatINR(cartDetails.subtotal)}</span>
              </div>
              <div className="flex justify-between text-muted">
                <span>
                  Delivery ({selectedArea?.name?.split('(')[0]?.trim() || 'Area'})
                </span>
                <span className="font-semibold text-ink">
                  {computedDelivery === 0 ? 'FREE' : formatINR(computedDelivery)}
                </span>
              </div>
              {cartDetails.subtotal < state.settings.freeDeliveryThreshold && (
                <p className="text-xs text-ocean-dark bg-mint rounded-lg px-3 py-2">
                  Add {formatINR(state.settings.freeDeliveryThreshold - cartDetails.subtotal)} more for FREE delivery.
                </p>
              )}
              <div className="flex justify-between border-t border-border pt-2.5 text-base font-extrabold text-ink">
                <span>Total Estimate</span>
                <span>{formatINR(computedTotal)}</span>
              </div>
            </div>

            <p className="text-xs text-muted bg-page rounded-xl p-3 border border-border">
              <strong>Note:</strong> Final weight adjustments (for whole fish) and delivery confirmation happen directly on WhatsApp.
            </p>
          </Card>
        </aside>
      </div>
    </div>
  );
}
