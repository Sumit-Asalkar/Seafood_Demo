import { useMemo, useState } from 'react';
import { ArrowRight, Edit3, MapPin, Plus, Truck } from 'lucide-react';
import { useStore } from '../../hooks/useStore';
import { formatDateTimeIN, formatINR } from '../../utils/formatters';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import Input from '../../components/common/Input';
import Modal from '../../components/common/Modal';
import { getStatusBadgeVariant } from '../../utils/statusBadge';

export default function AdminDeliveryPage() {
  const { state, upsertDeliveryArea, updateOrderStatus } = useStore();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    id: '',
    name: '',
    pincodesText: '',
    deliveryCharge: '40',
    minOrder: '350',
    etaText: '60 – 75 mins (Demo)',
    active: true,
  });
  const [error, setError] = useState('');

  const dispatchQueue = useMemo(
    () =>
      state.orders.filter(
        (o) =>
          o.status === 'Preparing' ||
          o.status === 'Ready for Delivery' ||
          o.status === 'Out for Delivery'
      ),
    [state.orders]
  );

  const openNew = () => {
    setForm({
      id: '',
      name: '',
      pincodesText: '',
      deliveryCharge: '50',
      minOrder: '350',
      etaText: '60 – 90 mins (Demo)',
      active: true,
    });
    setError('');
    setModalOpen(true);
  };

  const openEdit = (area) => {
    setForm({
      id: area.id,
      name: area.name,
      pincodesText: (area.pincodes || []).join(', '),
      deliveryCharge: String(area.deliveryCharge),
      minOrder: String(area.minOrder),
      etaText: area.etaText || '',
      active: Boolean(area.active),
    });
    setError('');
    setModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setError('Area name is required.');
      return;
    }
    const pincodes = form.pincodesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    upsertDeliveryArea({
      id: form.id || undefined,
      name: form.name.trim(),
      pincodes: pincodes.length ? pincodes : ['400001'],
      deliveryCharge: Math.max(0, Number(form.deliveryCharge) || 0),
      minOrder: Math.max(0, Number(form.minOrder) || 0),
      etaText: form.etaText.trim() || '60 – 90 mins (Demo)',
      active: form.active,
    });
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-ink">Delivery Management</h1>
          <p className="text-sm text-muted">
            Configure demo service zones, fees, minimum orders, and track active dispatches.
          </p>
        </div>
        <Button variant="primary" leftIcon={Plus} onClick={openNew}>
          Add Demo Area
        </Button>
      </div>

      {/* Areas Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {state.deliveryAreas.map((area) => (
          <Card key={area.id} className="flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-ocean shrink-0 mt-1" aria-hidden="true" />
                  <div>
                    <h2 className="text-base font-bold text-ink">{area.name}</h2>
                    <p className="text-xs text-muted mt-0.5">
                      Pincodes: {(area.pincodes || []).join(', ')}
                    </p>
                  </div>
                </div>
                <Badge variant={area.active ? 'success' : 'neutral'}>
                  {area.active ? 'Active' : 'Inactive'}
                </Badge>
              </div>
              <div className="grid grid-cols-3 gap-2 pt-2 text-xs">
                <div className="rounded-lg bg-page p-2 border border-border">
                  <span className="block text-muted">Charge</span>
                  <strong className="text-ink">{formatINR(area.deliveryCharge)}</strong>
                </div>
                <div className="rounded-lg bg-page p-2 border border-border">
                  <span className="block text-muted">Min Order</span>
                  <strong className="text-ink">{formatINR(area.minOrder)}</strong>
                </div>
                <div className="rounded-lg bg-page p-2 border border-border">
                  <span className="block text-muted">ETA</span>
                  <strong className="text-ink line-clamp-1">{area.etaText}</strong>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-border flex items-center justify-between">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => upsertDeliveryArea({ ...area, active: !area.active })}
              >
                {area.active ? 'Pause Area' : 'Activate Area'}
              </Button>
              <Button variant="outline" size="sm" leftIcon={Edit3} onClick={() => openEdit(area)}>
                Edit
              </Button>
            </div>
          </Card>
        ))}
      </div>

      {/* Active Dispatch Status View */}
      <Card padding="none" className="overflow-hidden">
        <div className="px-5 py-4 border-b border-border flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Truck className="w-5 h-5 text-ocean" aria-hidden="true" />
            <h2 className="text-base font-bold text-ink">
              Active Delivery Queue ({dispatchQueue.length})
            </h2>
          </div>
          <Badge variant="ocean">Preparing → Delivered</Badge>
        </div>

        {dispatchQueue.length === 0 ? (
          <div className="p-8 text-center text-sm text-muted">
            No orders currently in Preparing, Ready, or Out for Delivery stages.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <caption className="visually-hidden">Active delivery queue</caption>
              <thead>
                <tr className="border-b border-border bg-page text-xs font-bold uppercase text-muted">
                  <th scope="col" className="px-4 py-3">Order</th>
                  <th scope="col" className="px-4 py-3">Customer</th>
                  <th scope="col" className="px-4 py-3">Area &amp; Slot</th>
                  <th scope="col" className="px-4 py-3">Status</th>
                  <th scope="col" className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {dispatchQueue.map((ord) => {
                  const next =
                    ord.status === 'Preparing'
                      ? 'Ready for Delivery'
                      : ord.status === 'Ready for Delivery'
                      ? 'Out for Delivery'
                      : 'Delivered';
                  return (
                    <tr key={ord.id}>
                      <td className="px-4 py-3">
                        <p className="font-bold text-ink">{ord.id}</p>
                        <p className="text-xs text-muted">{formatDateTimeIN(ord.createdAt)}</p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-ink">{ord.customerName}</p>
                        <p className="text-xs text-muted">{ord.mobile}</p>
                      </td>
                      <td className="px-4 py-3 text-xs">
                        <p className="font-semibold text-ink">{ord.areaName}</p>
                        <p className="text-muted">{ord.timeSlotLabel}</p>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={getStatusBadgeVariant(ord.status)}>{ord.status}</Badge>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Button
                          variant="secondary"
                          size="sm"
                          rightIcon={ArrowRight}
                          onClick={() => updateOrderStatus(ord.id, next)}
                        >
                          {next}
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={form.id ? 'Edit Delivery Area' : 'Add Demo Service Area'}
        footer={
          <>
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="area-form" variant="primary">
              Save Area
            </Button>
          </>
        }
      >
        <form id="area-form" onSubmit={handleSave} className="space-y-4">
          <Input
            label="Area Name"
            required
            value={form.name}
            error={error}
            onChange={(e) => {
              setForm((f) => ({ ...f, name: e.target.value }));
              if (error) setError('');
            }}
          />
          <Input
            label="Pincodes (comma separated)"
            value={form.pincodesText}
            onChange={(e) => setForm((f) => ({ ...f, pincodesText: e.target.value }))}
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Delivery Charge (INR)"
              type="number"
              min="0"
              value={form.deliveryCharge}
              onChange={(e) => setForm((f) => ({ ...f, deliveryCharge: e.target.value }))}
            />
            <Input
              label="Min Order (INR)"
              type="number"
              min="0"
              value={form.minOrder}
              onChange={(e) => setForm((f) => ({ ...f, minOrder: e.target.value }))}
            />
          </div>
          <Input
            label="Estimated Time Text"
            value={form.etaText}
            onChange={(e) => setForm((f) => ({ ...f, etaText: e.target.value }))}
          />
          <label className="inline-flex items-center gap-2 text-sm font-semibold text-ink cursor-pointer min-h-[40px]">
            <input
              type="checkbox"
              checked={form.active}
              onChange={(e) => setForm((f) => ({ ...f, active: e.target.checked }))}
              className="w-4 h-4 accent-ocean rounded"
            />
            Active on storefront checkout
          </label>
        </form>
      </Modal>
    </div>
  );
}
