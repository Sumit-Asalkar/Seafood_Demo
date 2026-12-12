import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Eye,
  MessageCircle,
  Printer,
  Search,
  XCircle,
} from 'lucide-react';
import { useStore } from '../../hooks/useStore';
import { ALL_ORDER_STATUSES, ORDER_STATUS_FLOW } from '../../utils/analytics';
import { formatDateTimeIN, formatINR } from '../../utils/formatters';
import { getStatusBadgeVariant } from '../../utils/statusBadge';
import { buildWhatsAppOrderUrl } from '../../utils/whatsapp';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import Drawer from '../../components/common/Drawer';
import EmptyState from '../../components/common/EmptyState';
import Input from '../../components/common/Input';
import Select from '../../components/common/Select';

export default function AdminOrdersPage() {
  const { state, updateOrderStatus } = useStore();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [referenceNow] = useState(() => Date.now());

  const selectedOrder = useMemo(
    () => state.orders.find((o) => o.id === selectedOrderId) || null,
    [state.orders, selectedOrderId]
  );

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    const dayMs = 24 * 60 * 60 * 1000;

    const list = state.orders.filter((o) => {
      if (statusFilter !== 'all' && o.status !== statusFilter) return false;
      if (dateFilter !== 'all') {
        const age = referenceNow - new Date(o.createdAt).getTime();
        if (dateFilter === 'today' && age > dayMs) return false;
        if (dateFilter === '7d' && age > 7 * dayMs) return false;
        if (dateFilter === '30d' && age > 30 * dayMs) return false;
      }
      if (q) {
        const hay = `${o.id} ${o.customerName} ${o.mobile} ${o.areaName || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...list];
    if (sortBy === 'oldest') {
      sorted.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    } else if (sortBy === 'total_desc') {
      sorted.sort((a, b) => b.total - a.total);
    } else if (sortBy === 'total_asc') {
      sorted.sort((a, b) => a.total - b.total);
    } else {
      sorted.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }
    return sorted;
  }, [state.orders, search, statusFilter, dateFilter, sortBy, referenceNow]);

  const nextForwardStatus = (currentStatus) => {
    const idx = ORDER_STATUS_FLOW.indexOf(currentStatus);
    if (idx === -1 || idx >= ORDER_STATUS_FLOW.length - 1) return null;
    return ORDER_STATUS_FLOW[idx + 1];
  };

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-ink">Orders</h1>
          <p className="text-sm text-muted">
            Forward-only order progression with cancellation stock restoration and printable summaries.
          </p>
        </div>
        <Badge variant="ocean" size="md">
          Showing {filteredOrders.length} of {state.orders.length} orders
        </Badge>
      </div>

      {/* Filters */}
      <Card padding="sm" className="no-print grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end">
        <div className="lg:col-span-5">
          <Input
            label="Search orders"
            type="search"
            placeholder="Order ID (NSB-...), customer name, or mobile..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="lg:col-span-3">
          <Select
            label="Status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            options={[
              { value: 'all', label: 'All Statuses' },
              ...ALL_ORDER_STATUSES.map((s) => ({ value: s, label: s })),
            ]}
          />
        </div>
        <div className="lg:col-span-2">
          <Select
            label="Date range"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            options={[
              { value: 'all', label: 'All Time (12m)' },
              { value: 'today', label: 'Last 24 Hours' },
              { value: '7d', label: 'Last 7 Days' },
              { value: '30d', label: 'Last 30 Days' },
            ]}
          />
        </div>
        <div className="lg:col-span-2">
          <Select
            label="Sort"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            options={[
              { value: 'newest', label: 'Newest First' },
              { value: 'oldest', label: 'Oldest First' },
              { value: 'total_desc', label: 'Amount: High to Low' },
              { value: 'total_asc', label: 'Amount: Low to High' },
            ]}
          />
        </div>
      </Card>

      {filteredOrders.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No orders match these filters"
          description="Try resetting your status or search filters."
          actionLabel="Clear Filters"
          onAction={() => {
            setSearch('');
            setStatusFilter('all');
            setDateFilter('all');
          }}
        />
      ) : (
        <Card padding="none" className="no-print overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <caption className="visually-hidden">Orders list</caption>
              <thead>
                <tr className="border-b border-border bg-page text-xs font-bold uppercase tracking-wider text-muted">
                  <th scope="col" className="px-4 py-3.5">Order ID</th>
                  <th scope="col" className="px-4 py-3.5">Customer</th>
                  <th scope="col" className="px-4 py-3.5">Area &amp; Slot</th>
                  <th scope="col" className="px-4 py-3.5">Items</th>
                  <th scope="col" className="px-4 py-3.5">Total</th>
                  <th scope="col" className="px-4 py-3.5">Status</th>
                  <th scope="col" className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredOrders.slice(0, 80).map((order) => {
                  const next = nextForwardStatus(order.status);
                  return (
                    <tr key={order.id} className="hover:bg-mint-soft/40 transition-colors">
                      <td className="px-4 py-3 whitespace-nowrap">
                        <p className="font-bold text-ink">{order.id}</p>
                        <p className="text-xs text-muted">{formatDateTimeIN(order.createdAt)}</p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-ink">{order.customerName}</p>
                        <p className="text-xs text-muted">{order.mobile}</p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-xs font-semibold text-ink truncate max-w-[180px]">
                          {order.areaName}
                        </p>
                        <p className="text-xs text-muted">{order.preferredDate}</p>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-muted">
                        {order.items.length} item(s)
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap font-bold text-ink">
                        {formatINR(order.total)}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <Badge variant={getStatusBadgeVariant(order.status)}>{order.status}</Badge>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-right">
                        <div className="inline-flex items-center gap-1.5">
                          {next && (
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={() => updateOrderStatus(order.id, next)}
                            >
                              → {next}
                            </Button>
                          )}
                          <Button
                            variant="outline"
                            size="sm"
                            leftIcon={Eye}
                            onClick={() => setSelectedOrderId(order.id)}
                          >
                            Details
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {filteredOrders.length > 80 && (
            <div className="px-4 py-3 border-t border-border bg-page text-xs text-muted text-center">
              Showing latest 80 of {filteredOrders.length} matching orders. Use search or date filters to narrow down.
            </div>
          )}
        </Card>
      )}

      {/* Order Details Drawer */}
      <Drawer
        open={Boolean(selectedOrder)}
        onClose={() => setSelectedOrderId(null)}
        title={selectedOrder ? `Order ${selectedOrder.id}` : 'Order Details'}
        subtitle={selectedOrder ? formatDateTimeIN(selectedOrder.createdAt) : ''}
        widthClass="w-full max-w-lg"
        footer={
          selectedOrder ? (
            <div className="no-print flex flex-wrap items-center justify-between gap-2">
              <Button
                variant="outline"
                size="sm"
                leftIcon={Printer}
                onClick={() => window.print()}
              >
                Print Summary
              </Button>
              <a
                href={buildWhatsAppOrderUrl(selectedOrder, state.business)}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Button variant="secondary" size="sm" leftIcon={MessageCircle}>
                  WhatsApp Message
                </Button>
              </a>
            </div>
          ) : null
        }
      >
        {selectedOrder && (
          <div className="space-y-5">
            {/* Workflow Controls */}
            <div className="no-print rounded-xl border border-border bg-page p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-muted">
                  Workflow Status
                </span>
                <Badge variant={getStatusBadgeVariant(selectedOrder.status)} size="md">
                  {selectedOrder.status}
                </Badge>
              </div>

              {selectedOrder.status !== 'Delivered' && selectedOrder.status !== 'Cancelled' ? (
                <div className="flex flex-wrap gap-2">
                  {nextForwardStatus(selectedOrder.status) && (
                    <Button
                      variant="primary"
                      size="sm"
                      rightIcon={ArrowRight}
                      onClick={() =>
                        updateOrderStatus(
                          selectedOrder.id,
                          nextForwardStatus(selectedOrder.status)
                        )
                      }
                    >
                      Advance to {nextForwardStatus(selectedOrder.status)}
                    </Button>
                  )}
                  <Button
                    variant="danger"
                    size="sm"
                    leftIcon={XCircle}
                    onClick={() => setCancelTarget(selectedOrder)}
                  >
                    Cancel &amp; Restore Stock
                  </Button>
                </div>
              ) : (
                <p className="text-xs text-muted">
                  {selectedOrder.status === 'Cancelled'
                    ? 'This order was cancelled and its item stock was restored.'
                    : 'This order is Delivered and complete.'}
                </p>
              )}
            </div>

            {/* Customer & Delivery */}
            <div className="rounded-xl border border-border p-4 space-y-2 text-sm">
              <h2 className="text-xs font-bold uppercase tracking-wider text-muted">
                Customer &amp; Delivery
              </h2>
              <p className="font-bold text-ink">{selectedOrder.customerName}</p>
              <p className="text-muted">
                Mobile: {selectedOrder.mobile} · WhatsApp: {selectedOrder.whatsapp}
              </p>
              <p className="text-ink/85">
                {selectedOrder.address}
                {selectedOrder.landmark ? `, ${selectedOrder.landmark}` : ''} — {selectedOrder.pincode}
              </p>
              <p className="text-xs text-muted">
                Area: {selectedOrder.areaName} · Slot: {selectedOrder.preferredDate} ({selectedOrder.timeSlotLabel})
              </p>
              {selectedOrder.deliveryInstructions && (
                <p className="text-xs bg-mint-soft rounded-lg px-3 py-2 text-ocean-dark">
                  Note: {selectedOrder.deliveryInstructions}
                </p>
              )}
            </div>

            {/* Items */}
            <div className="space-y-2">
              <h2 className="text-xs font-bold uppercase tracking-wider text-muted">
                Order Items
              </h2>
              <ul className="divide-y divide-border rounded-xl border border-border px-4 text-sm">
                {selectedOrder.items.map((item) => (
                  <li key={item.productId} className="py-3 flex justify-between gap-3">
                    <div>
                      <p className="font-bold text-ink">{item.name}</p>
                      <p className="text-xs text-muted">
                        {item.quantity} × {item.unit} @ {formatINR(item.unitPrice)}
                      </p>
                    </div>
                    <span className="font-bold text-ink shrink-0">
                      {formatINR(item.lineTotal)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Totals */}
            <div className="rounded-xl border border-border bg-page p-4 space-y-1.5 text-sm">
              <div className="flex justify-between text-muted">
                <span>Subtotal</span>
                <span>{formatINR(selectedOrder.subtotal)}</span>
              </div>
              <div className="flex justify-between text-muted">
                <span>Delivery</span>
                <span>
                  {selectedOrder.deliveryCharge === 0
                    ? 'FREE'
                    : formatINR(selectedOrder.deliveryCharge)}
                </span>
              </div>
              <div className="flex justify-between border-t border-border pt-2 font-extrabold text-ink text-base">
                <span>Total</span>
                <span>{formatINR(selectedOrder.total)}</span>
              </div>
              <p className="text-[11px] text-muted pt-1">
                Payment Preference: {selectedOrder.paymentPreferenceLabel || 'COD'}
              </p>
            </div>
          </div>
        )}
      </Drawer>

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        onConfirm={() => {
          if (cancelTarget) {
            updateOrderStatus(cancelTarget.id, 'Cancelled');
          }
          setCancelTarget(null);
        }}
        title="Cancel Order & Restore Stock"
        message={`Cancel order ${cancelTarget?.id} for ${cancelTarget?.customerName}? All deducted item quantities will be restored to inventory immediately.`}
        confirmLabel="Confirm Cancellation"
      />
    </div>
  );
}
