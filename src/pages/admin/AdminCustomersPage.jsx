import { useMemo, useState } from 'react';
import { Eye, MapPin, Phone, Search, Users } from 'lucide-react';
import { useStore } from '../../hooks/useStore';
import { computeCustomerDirectory } from '../../utils/analytics';
import { formatDateIN, formatDateTimeIN, formatINR } from '../../utils/formatters';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import Drawer from '../../components/common/Drawer';
import EmptyState from '../../components/common/EmptyState';
import Input from '../../components/common/Input';
import Select from '../../components/common/Select';
import { getStatusBadgeVariant } from '../../utils/statusBadge';

export default function AdminCustomersPage() {
  const { state } = useStore();
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('spend_desc');
  const [selectedId, setSelectedId] = useState(null);

  const directory = useMemo(
    () => computeCustomerDirectory(state.customers, state.orders),
    [state.customers, state.orders]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = directory.filter((c) => {
      if (!q) return true;
      const hay = `${c.name} ${c.mobile} ${c.areaName || ''} ${c.pincode || ''} ${c.id}`.toLowerCase();
      return hay.includes(q);
    });

    const sorted = [...list];
    if (sortBy === 'orders_desc') sorted.sort((a, b) => b.orderCount - a.orderCount);
    else if (sortBy === 'name_asc') sorted.sort((a, b) => a.name.localeCompare(b.name));
    else sorted.sort((a, b) => b.totalSpend - a.totalSpend);
    return sorted;
  }, [directory, search, sortBy]);

  const selectedCustomer = useMemo(
    () => directory.find((c) => c.id === selectedId) || null,
    [directory, selectedId]
  );

  const customerOrders = useMemo(() => {
    if (!selectedCustomer) return [];
    return state.orders
      .filter((o) => o.customerId === selectedCustomer.id)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [state.orders, selectedCustomer]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-ink">Customers</h1>
          <p className="text-sm text-muted">
            {directory.length} household buyers · Totals computed directly from order records.
          </p>
        </div>
        <Badge variant="ocean" size="md">
          <Users className="w-3.5 h-3.5" aria-hidden="true" /> {directory.length} Total
        </Badge>
      </div>

      <Card padding="sm" className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
        <div className="sm:col-span-8">
          <Input
            label="Search customers"
            type="search"
            placeholder="Name, mobile, area, or pincode..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="sm:col-span-4">
          <Select
            label="Sort by"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            options={[
              { value: 'spend_desc', label: 'Highest Spend' },
              { value: 'orders_desc', label: 'Most Orders' },
              { value: 'name_asc', label: 'Name (A–Z)' },
            ]}
          />
        </div>
      </Card>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No customers match your search"
          description="Clear your search input to view all customers."
          actionLabel="Clear Search"
          onAction={() => setSearch('')}
        />
      ) : (
        <Card padding="none" className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <caption className="visually-hidden">Customer directory</caption>
              <thead>
                <tr className="border-b border-border bg-page text-xs font-bold uppercase tracking-wider text-muted">
                  <th scope="col" className="px-4 py-3.5">Customer</th>
                  <th scope="col" className="px-4 py-3.5">Contact</th>
                  <th scope="col" className="px-4 py-3.5">Area</th>
                  <th scope="col" className="px-4 py-3.5">Orders</th>
                  <th scope="col" className="px-4 py-3.5">Total Spend</th>
                  <th scope="col" className="px-4 py-3.5">Last Order</th>
                  <th scope="col" className="px-4 py-3.5 text-right">Profile</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.slice(0, 80).map((c) => (
                  <tr key={c.id} className="hover:bg-mint-soft/40">
                    <td className="px-4 py-3">
                      <p className="font-bold text-ink">{c.name}</p>
                      <p className="text-xs text-muted">{c.id}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted whitespace-nowrap">
                      {c.mobile}
                    </td>
                    <td className="px-4 py-3 text-xs text-ink max-w-[200px] truncate">
                      {c.areaName} ({c.pincode})
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap font-semibold text-ink">
                      {c.orderCount}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap font-bold text-ocean">
                      {formatINR(c.totalSpend)}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-xs text-muted">
                      {c.lastOrderAt ? formatDateIN(c.lastOrderAt) : '—'}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        leftIcon={Eye}
                        onClick={() => setSelectedId(c.id)}
                      >
                        History
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {filtered.length > 80 && (
            <div className="px-4 py-3 border-t border-border bg-page text-xs text-muted text-center">
              Showing top 80 of {filtered.length} customers. Use search to filter directly.
            </div>
          )}
        </Card>
      )}

      {/* Customer Detail Drawer */}
      <Drawer
        open={Boolean(selectedCustomer)}
        onClose={() => setSelectedId(null)}
        title={selectedCustomer?.name || 'Customer'}
        subtitle={selectedCustomer?.id}
        widthClass="w-full max-w-lg"
      >
        {selectedCustomer && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-border bg-mint-soft p-3.5">
                <p className="text-xs font-semibold text-ocean-dark">Lifetime Spend</p>
                <p className="text-xl font-extrabold text-ink mt-0.5">
                  {formatINR(selectedCustomer.totalSpend)}
                </p>
              </div>
              <div className="rounded-xl border border-border bg-page p-3.5">
                <p className="text-xs font-semibold text-muted">Orders Placed</p>
                <p className="text-xl font-extrabold text-ink mt-0.5">
                  {selectedCustomer.orderCount}{' '}
                  <span className="text-xs font-medium text-muted">
                    ({selectedCustomer.nonCancelledCount} active)
                  </span>
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-border p-4 space-y-2 text-sm">
              <p className="flex items-center gap-2 text-ink">
                <Phone className="w-4 h-4 text-ocean shrink-0" aria-hidden="true" />
                Mobile: {selectedCustomer.mobile} · WhatsApp: {selectedCustomer.whatsapp}
              </p>
              <p className="flex items-start gap-2 text-muted">
                <MapPin className="w-4 h-4 text-ocean shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  {selectedCustomer.address}, {selectedCustomer.areaName} — {selectedCustomer.pincode}
                </span>
              </p>
            </div>

            <div className="space-y-2">
              <h2 className="text-xs font-bold uppercase tracking-wider text-muted">
                Order History ({customerOrders.length})
              </h2>
              {customerOrders.length === 0 ? (
                <p className="text-xs text-muted">No orders yet.</p>
              ) : (
                <ul className="space-y-2.5">
                  {customerOrders.map((ord) => (
                    <li
                      key={ord.id}
                      className="rounded-xl border border-border p-3.5 text-xs space-y-2 bg-page/60"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-ink">{ord.id}</span>
                        <Badge variant={getStatusBadgeVariant(ord.status)}>{ord.status}</Badge>
                      </div>
                      <p className="text-muted">{formatDateTimeIN(ord.createdAt)}</p>
                      <ul className="text-ink/85 space-y-0.5">
                        {ord.items.map((it) => (
                          <li key={it.productId}>
                            {it.quantity} × {it.name} ({it.unit}) — {formatINR(it.lineTotal)}
                          </li>
                        ))}
                      </ul>
                      <div className="pt-1.5 border-t border-border flex justify-between font-bold text-ink">
                        <span>Total</span>
                        <span>{formatINR(ord.total)}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
}
