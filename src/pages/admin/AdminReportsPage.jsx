import { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { Download, Printer } from 'lucide-react';
import { useStore } from '../../hooks/useStore';
import { computeCustomerDirectory } from '../../utils/analytics';
import { exportToCsv } from '../../utils/csv';
import { formatDateIN, formatINR, getKolkataDateKey } from '../../utils/formatters';
import {
  computeInventoryValuation,
  formatBaseStock,
  getStockStatus,
} from '../../utils/units';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import Input from '../../components/common/Input';

const TABS = [
  { id: 'sales', label: 'Sales & Orders' },
  { id: 'inventory', label: 'Inventory Valuation' },
  { id: 'customers', label: 'Customer Spend' },
  { id: 'cancelled', label: 'Cancelled Orders' },
];

export default function AdminReportsPage() {
  const { state } = useStore();
  const [activeTab, setActiveTab] = useState('sales');

  const todayKey = getKolkataDateKey(new Date());
  const defaultFrom = useMemo(() => {
    const d = new Date();
    d.setFullYear(d.getFullYear() - 1);
    return getKolkataDateKey(d);
  }, []);

  const [fromDate, setFromDate] = useState(defaultFrom);
  const [toDate, setToDate] = useState(todayKey);

  const scopedOrders = useMemo(() => {
    return state.orders.filter((o) => {
      const key = getKolkataDateKey(o.createdAt);
      if (fromDate && key < fromDate) return false;
      if (toDate && key > toDate) return false;
      return true;
    });
  }, [state.orders, fromDate, toDate]);

  const activeSalesOrders = useMemo(
    () => scopedOrders.filter((o) => o.status !== 'Cancelled'),
    [scopedOrders]
  );

  const cancelledOrders = useMemo(
    () => scopedOrders.filter((o) => o.status === 'Cancelled'),
    [scopedOrders]
  );

  const customerReport = useMemo(
    () =>
      computeCustomerDirectory(state.customers, scopedOrders).sort(
        (a, b) => b.totalSpend - a.totalSpend
      ),
    [state.customers, scopedOrders]
  );

  const categoryMap = useMemo(
    () => Object.fromEntries(state.categories.map((c) => [c.id, c.name])),
    [state.categories]
  );

  const totalSalesRevenue = activeSalesOrders.reduce((s, o) => s + o.total, 0);
  const totalInventoryVal = state.products.reduce(
    (s, p) => s + computeInventoryValuation(p),
    0
  );

  const handleExportCsv = () => {
    if (activeTab === 'sales') {
      exportToCsv(
        `nsb-sales-report-${fromDate}-to-${toDate}.csv`,
        ['Order ID', 'Date', 'Customer', 'Mobile', 'Area', 'Items', 'Subtotal', 'Delivery', 'Total', 'Status'],
        scopedOrders.map((o) => [
          o.id,
          formatDateIN(o.createdAt),
          o.customerName,
          o.mobile,
          o.areaName,
          o.items.map((i) => `${i.quantity}x ${i.name}`).join('; '),
          o.subtotal,
          o.deliveryCharge,
          o.total,
          o.status,
        ])
      );
    } else if (activeTab === 'inventory') {
      exportToCsv(
        `nsb-inventory-valuation-${todayKey}.csv`,
        ['SKU', 'Product', 'Category', 'Unit', 'Unit Price', 'Current Stock', 'Status', 'Valuation (INR)'],
        state.products.map((p) => [
          p.sku,
          p.name,
          categoryMap[p.categoryId] || p.categoryId,
          p.unit,
          p.price,
          formatBaseStock(p.baseStock, p.unit),
          getStockStatus(p).toUpperCase(),
          computeInventoryValuation(p),
        ])
      );
    } else if (activeTab === 'customers') {
      exportToCsv(
        `nsb-customer-spend-${fromDate}-to-${toDate}.csv`,
        ['Customer ID', 'Name', 'Mobile', 'Area', 'Pincode', 'Orders', 'Total Spend (INR)', 'Last Order'],
        customerReport.map((c) => [
          c.id,
          c.name,
          c.mobile,
          c.areaName,
          c.pincode,
          c.orderCount,
          c.totalSpend,
          c.lastOrderAt ? formatDateIN(c.lastOrderAt) : '',
        ])
      );
    } else {
      exportToCsv(
        `nsb-cancelled-orders-${fromDate}-to-${toDate}.csv`,
        ['Order ID', 'Date', 'Customer', 'Area', 'Total (INR)', 'Items'],
        cancelledOrders.map((o) => [
          o.id,
          formatDateIN(o.createdAt),
          o.customerName,
          o.areaName,
          o.total,
          o.items.map((i) => `${i.quantity}x ${i.name}`).join('; '),
        ])
      );
    }
    toast.success('Excel-friendly CSV (UTF-8 BOM) downloaded');
  };

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-ink">Reports &amp; Exports</h1>
          <p className="text-sm text-muted">
            Export Excel-ready UTF-8 BOM CSV files or print formatted operational reports.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button variant="outline" leftIcon={Printer} onClick={() => window.print()}>
            Print Report
          </Button>
          <Button variant="primary" leftIcon={Download} onClick={handleExportCsv}>
            Export CSV
          </Button>
        </div>
      </div>

      {/* Filters & Tabs */}
      <Card padding="sm" className="no-print space-y-4">
        <div className="flex flex-wrap gap-2">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={[
                'min-h-[44px] px-4 rounded-xl text-sm font-bold transition-colors border',
                activeTab === tab.id
                  ? 'bg-ocean text-surface border-ocean'
                  : 'bg-page text-ink border-border hover:bg-mint-soft',
              ].join(' ')}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab !== 'inventory' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-border">
            <Input
              label="From Date"
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
            />
            <Input
              label="To Date"
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
            />
          </div>
        )}
      </Card>

      {/* Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <p className="text-xs font-bold text-muted uppercase">Scoped Orders</p>
          <p className="text-xl font-extrabold text-ink mt-1">{scopedOrders.length}</p>
        </Card>
        <Card>
          <p className="text-xs font-bold text-muted uppercase">Non-Cancelled Revenue</p>
          <p className="text-xl font-extrabold text-ocean mt-1">{formatINR(totalSalesRevenue)}</p>
        </Card>
        <Card>
          <p className="text-xs font-bold text-muted uppercase">Cancelled Orders</p>
          <p className="text-xl font-extrabold text-danger mt-1">{cancelledOrders.length}</p>
        </Card>
        <Card>
          <p className="text-xs font-bold text-muted uppercase">Inventory Valuation</p>
          <p className="text-xl font-extrabold text-ink mt-1">{formatINR(totalInventoryVal)}</p>
        </Card>
      </div>

      {/* Report Table */}
      <Card padding="none" className="overflow-hidden">
        <div className="px-5 py-4 border-b border-border flex items-center justify-between">
          <h2 className="text-base font-bold text-ink">
            {TABS.find((t) => t.id === activeTab)?.label} Report
          </h2>
          <Badge variant="mint">
            {activeTab === 'inventory'
              ? `${state.products.length} SKUs`
              : `${fromDate} to ${toDate}`}
          </Badge>
        </div>

        <div className="overflow-x-auto">
          {activeTab === 'sales' && (
            <table className="w-full text-left border-collapse text-sm">
              <caption className="visually-hidden">Sales and orders report</caption>
              <thead>
                <tr className="border-b border-border bg-page text-xs font-bold uppercase text-muted">
                  <th scope="col" className="px-4 py-3">Order ID</th>
                  <th scope="col" className="px-4 py-3">Date</th>
                  <th scope="col" className="px-4 py-3">Customer</th>
                  <th scope="col" className="px-4 py-3">Status</th>
                  <th scope="col" className="px-4 py-3 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {scopedOrders.slice(0, 100).map((o) => (
                  <tr key={o.id}>
                    <td className="px-4 py-2.5 font-bold text-ink">{o.id}</td>
                    <td className="px-4 py-2.5 text-xs text-muted">{formatDateIN(o.createdAt)}</td>
                    <td className="px-4 py-2.5 text-ink">{o.customerName}</td>
                    <td className="px-4 py-2.5">{o.status}</td>
                    <td className="px-4 py-2.5 text-right font-bold text-ink">{formatINR(o.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {activeTab === 'inventory' && (
            <table className="w-full text-left border-collapse text-sm">
              <caption className="visually-hidden">Inventory valuation report</caption>
              <thead>
                <tr className="border-b border-border bg-page text-xs font-bold uppercase text-muted">
                  <th scope="col" className="px-4 py-3">SKU</th>
                  <th scope="col" className="px-4 py-3">Product</th>
                  <th scope="col" className="px-4 py-3">Category</th>
                  <th scope="col" className="px-4 py-3">Stock</th>
                  <th scope="col" className="px-4 py-3 text-right">Valuation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {state.products.map((p) => (
                  <tr key={p.id}>
                    <td className="px-4 py-2.5 text-xs text-muted">{p.sku}</td>
                    <td className="px-4 py-2.5 font-bold text-ink">{p.name}</td>
                    <td className="px-4 py-2.5 text-muted">{categoryMap[p.categoryId]}</td>
                    <td className="px-4 py-2.5 text-xs">{formatBaseStock(p.baseStock, p.unit)}</td>
                    <td className="px-4 py-2.5 text-right font-bold text-ocean">
                      {formatINR(computeInventoryValuation(p))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {activeTab === 'customers' && (
            <table className="w-full text-left border-collapse text-sm">
              <caption className="visually-hidden">Customer spend report</caption>
              <thead>
                <tr className="border-b border-border bg-page text-xs font-bold uppercase text-muted">
                  <th scope="col" className="px-4 py-3">Customer</th>
                  <th scope="col" className="px-4 py-3">Area</th>
                  <th scope="col" className="px-4 py-3">Orders</th>
                  <th scope="col" className="px-4 py-3 text-right">Spend</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {customerReport.slice(0, 100).map((c) => (
                  <tr key={c.id}>
                    <td className="px-4 py-2.5 font-bold text-ink">{c.name}</td>
                    <td className="px-4 py-2.5 text-xs text-muted">{c.areaName}</td>
                    <td className="px-4 py-2.5">{c.orderCount}</td>
                    <td className="px-4 py-2.5 text-right font-bold text-ocean">
                      {formatINR(c.totalSpend)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {activeTab === 'cancelled' && (
            <table className="w-full text-left border-collapse text-sm">
              <caption className="visually-hidden">Cancelled orders report</caption>
              <thead>
                <tr className="border-b border-border bg-page text-xs font-bold uppercase text-muted">
                  <th scope="col" className="px-4 py-3">Order ID</th>
                  <th scope="col" className="px-4 py-3">Date</th>
                  <th scope="col" className="px-4 py-3">Customer</th>
                  <th scope="col" className="px-4 py-3">Items</th>
                  <th scope="col" className="px-4 py-3 text-right">Cancelled Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {cancelledOrders.map((o) => (
                  <tr key={o.id}>
                    <td className="px-4 py-2.5 font-bold text-ink">{o.id}</td>
                    <td className="px-4 py-2.5 text-xs text-muted">{formatDateIN(o.createdAt)}</td>
                    <td className="px-4 py-2.5">{o.customerName}</td>
                    <td className="px-4 py-2.5 text-xs text-muted">
                      {o.items.map((i) => `${i.quantity}× ${i.name}`).join(', ')}
                    </td>
                    <td className="px-4 py-2.5 text-right font-bold text-danger">
                      {formatINR(o.total)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </Card>
    </div>
  );
}
