import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  IndianRupee,
  Package,
  ShoppingBag,
  TrendingUp,
  Users,
} from 'lucide-react';
import { useStore } from '../../hooks/useStore';
import {
  buildCategoryRevenue,
  buildStatusDistribution,
  buildTimeSeries,
  buildTopProducts,
  computeDashboardKpis,
} from '../../utils/analytics';
import { formatDateTimeIN, formatINR } from '../../utils/formatters';
import { formatBaseStock, getStockStatus } from '../../utils/units';
import Badge from '../../components/common/Badge';
import Card from '../../components/common/Card';
import {
  CategoryRevenueChart,
  OrdersBarChart,
  RevenueLineChart,
  StatusDonutChart,
  TopProductsHorizontalBar,
} from '../../components/charts/AdminCharts';
import { getStatusBadgeVariant } from '../../utils/statusBadge';

const TIME_RANGES = [
  { key: 'today', label: 'Today' },
  { key: '7d', label: '7 days' },
  { key: '30d', label: '30 days' },
  { key: '12m', label: '12 months' },
];

function TrendPill({ trend }) {
  if (trend === undefined || trend === null) return null;
  const positive = trend >= 0;
  return (
    <span
      className={`inline-flex items-center gap-0.5 text-xs font-bold ${
        positive ? 'text-success' : 'text-danger'
      }`}
    >
      {positive ? (
        <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
      ) : (
        <ArrowDownRight className="w-3.5 h-3.5" aria-hidden="true" />
      )}
      {Math.abs(trend)}%
    </span>
  );
}

export default function AdminDashboardPage() {
  const { state } = useStore();
  const [rangeKey, setRangeKey] = useState('30d');

  const kpis = useMemo(
    () =>
      computeDashboardKpis({
        orders: state.orders,
        products: state.products,
        customers: state.customers,
        rangeKey,
      }),
    [state.orders, state.products, state.customers, rangeKey]
  );

  const timeSeries = useMemo(
    () => buildTimeSeries(state.orders, rangeKey),
    [state.orders, rangeKey]
  );

  const statusDist = useMemo(
    () => buildStatusDistribution(kpis.periodOrders),
    [kpis.periodOrders]
  );

  const topProducts = useMemo(
    () => buildTopProducts(kpis.periodOrders, 6),
    [kpis.periodOrders]
  );

  const categoryRev = useMemo(
    () => buildCategoryRevenue(kpis.periodOrders, state.products, state.categories),
    [kpis.periodOrders, state.products, state.categories]
  );

  const lowStockItems = useMemo(
    () =>
      state.products.filter((p) => {
        const s = getStockStatus(p);
        return s === 'low' || s === 'out';
      }),
    [state.products]
  );

  const kpiCards = [
    {
      label: 'Revenue (Non-Cancelled)',
      value: formatINR(kpis.revenue.value),
      trend: kpis.revenue.trend,
      sub: 'vs previous period',
      icon: IndianRupee,
    },
    {
      label: 'Total Orders',
      value: String(kpis.ordersCount.value),
      trend: kpis.ordersCount.trend,
      sub: `${kpis.cancelledCount} cancelled`,
      icon: ShoppingBag,
    },
    {
      label: 'Pending Orders',
      value: String(kpis.pendingOrders.value),
      trend: kpis.pendingOrders.trend,
      sub: 'New to Out for Delivery',
      icon: Clock,
    },
    {
      label: 'Completed Orders',
      value: String(kpis.completedOrders.value),
      trend: kpis.completedOrders.trend,
      sub: 'Delivered',
      icon: CheckCircle2,
    },
    {
      label: rangeKey === '12m' ? 'Total Customers' : 'Active Customers',
      value: String(kpis.customersCount.value),
      trend: kpis.customersCount.trend,
      sub: `${kpis.customersCount.totalAllTime} in directory`,
      icon: Users,
    },
    {
      label: 'Average Order Value',
      value: formatINR(kpis.aov.value),
      trend: kpis.aov.trend,
      sub: 'Non-cancelled avg',
      icon: TrendingUp,
    },
    {
      label: 'Catalogue Products',
      value: String(kpis.productsCount.value),
      trend: null,
      sub: `${kpis.productsCount.available} active on store`,
      icon: Package,
    },
    {
      label: 'Low / Out Stock Alerts',
      value: String(kpis.lowStockCount.value),
      trend: null,
      sub: `Stock val ${formatINR(kpis.lowStockCount.inventoryValue)}`,
      icon: AlertTriangle,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-ink">Dashboard</h1>
          <p className="text-sm text-muted">
            All KPIs and charts below are computed live from store orders, products, and inventory.
          </p>
        </div>

        <div className="inline-flex flex-wrap rounded-xl border border-border bg-surface p-1 gap-1">
          {TIME_RANGES.map((r) => (
            <button
              key={r.key}
              type="button"
              onClick={() => setRangeKey(r.key)}
              className={[
                'min-h-[40px] px-3.5 rounded-lg text-xs sm:text-sm font-bold transition-colors',
                rangeKey === r.key
                  ? 'bg-ocean text-surface'
                  : 'text-muted hover:text-ink hover:bg-mint-soft',
              ].join(' ')}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {/* 8 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <Card key={card.label} className="space-y-2 border-t-2 border-t-ocean/30">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-muted uppercase tracking-[0.08em]">
                  {card.label}
                </span>
                <Icon className="w-4 h-4 text-ocean shrink-0" aria-hidden="true" />
              </div>
              <div className="flex items-baseline justify-between gap-2 tabular-nums">
                <p className="text-2xl font-extrabold text-ink">{card.value}</p>
                <TrendPill trend={card.trend} />
              </div>
              <p className="text-xs text-muted">{card.sub}</p>
            </Card>
          );
        })}
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-7 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-ink">Revenue Trend</h2>
            <Badge variant="mint">Non-cancelled orders</Badge>
          </div>
          <RevenueLineChart data={timeSeries} />
        </Card>

        <Card className="lg:col-span-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-ink">Order Status Mix</h2>
            <Badge variant="ocean">{kpis.periodOrders.length} orders</Badge>
          </div>
          <StatusDonutChart data={statusDist} />
        </Card>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-6 space-y-3">
          <h2 className="text-base font-bold text-ink">Orders vs Cancelled</h2>
          <OrdersBarChart data={timeSeries} />
        </Card>

        <Card className="lg:col-span-6 space-y-3">
          <h2 className="text-base font-bold text-ink">Top Products by Revenue</h2>
          <TopProductsHorizontalBar data={topProducts} />
        </Card>
      </div>

      {/* Category Revenue */}
      <Card className="space-y-3">
        <h2 className="text-base font-bold text-ink">Revenue by Category</h2>
        <CategoryRevenueChart data={categoryRev} />
      </Card>

      {/* Bottom Panels: Recent Orders, Low Stock, Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card padding="none" className="lg:col-span-6 overflow-hidden">
          <div className="px-5 py-4 border-b border-border flex items-center justify-between">
            <h2 className="text-base font-bold text-ink">Recent Orders</h2>
            <Link
              to="/admin/orders"
              className="inline-flex items-center gap-1 text-xs font-bold text-ocean hover:underline"
            >
              All orders <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <caption className="visually-hidden">Recent orders</caption>
              <tbody className="divide-y divide-border">
                {state.orders.slice(0, 6).map((o) => (
                  <tr key={o.id} className="hover:bg-mint-soft/40">
                    <td className="px-4 py-3 font-bold text-ink whitespace-nowrap">{o.id}</td>
                    <td className="px-4 py-3 text-ink truncate max-w-[140px]">
                      {o.customerName}
                    </td>
                    <td className="px-4 py-3 font-bold text-ink whitespace-nowrap">
                      {formatINR(o.total)}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-right">
                      <Badge variant={getStatusBadgeVariant(o.status)}>{o.status}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card padding="none" className="lg:col-span-3 overflow-hidden">
          <div className="px-5 py-4 border-b border-border flex items-center justify-between">
            <h2 className="text-base font-bold text-ink">Low Stock</h2>
            <Link
              to="/admin/inventory"
              className="text-xs font-bold text-ocean hover:underline"
            >
              Manage
            </Link>
          </div>
          <ul className="divide-y divide-border max-h-72 overflow-y-auto">
            {lowStockItems.length === 0 ? (
              <li className="p-4 text-xs text-muted">All products above minimum threshold.</li>
            ) : (
              lowStockItems.map((p) => {
                const st = getStockStatus(p);
                return (
                  <li key={p.id} className="px-4 py-3 flex items-center justify-between gap-2 text-xs">
                    <div className="min-w-0">
                      <p className="font-bold text-ink truncate">{p.name}</p>
                      <p className="text-muted">{formatBaseStock(p.baseStock, p.unit)}</p>
                    </div>
                    <Badge variant={st === 'out' ? 'danger' : 'warning'}>
                      {st === 'out' ? 'Out' : 'Low'}
                    </Badge>
                  </li>
                );
              })
            )}
          </ul>
        </Card>

        <Card padding="none" className="lg:col-span-3 overflow-hidden">
          <div className="px-5 py-4 border-b border-border">
            <h2 className="text-base font-bold text-ink">Recent Activity</h2>
          </div>
          <ul className="divide-y divide-border max-h-72 overflow-y-auto">
            {state.activities.slice(0, 8).map((act) => (
              <li key={act.id} className="px-4 py-3 text-xs">
                <p className="font-bold text-ink">{act.title}</p>
                <p className="text-muted">{act.description}</p>
                <p className="text-[11px] text-muted/80 mt-0.5">
                  {formatDateTimeIN(act.createdAt)}
                </p>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
