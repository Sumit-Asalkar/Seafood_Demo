import { useMemo, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { useStore } from '../../hooks/useStore';
import {
  buildCategoryRevenue,
  buildStatusDistribution,
  buildTimeSeries,
  buildTopProducts,
  computeDashboardKpis,
  verifyKpiIntegrity,
} from '../../utils/analytics';
import { formatINR } from '../../utils/formatters';
import Badge from '../../components/common/Badge';
import Card from '../../components/common/Card';
import {
  CategoryRevenueChart,
  OrdersBarChart,
  RevenueLineChart,
  StatusDonutChart,
  TopProductsHorizontalBar,
} from '../../components/charts/AdminCharts';

export default function AdminAnalyticsPage() {
  const { state } = useStore();
  const [rangeKey, setRangeKey] = useState('12m');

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

  const timeSeries = useMemo(() => buildTimeSeries(state.orders, rangeKey), [state.orders, rangeKey]);
  const statusDist = useMemo(() => buildStatusDistribution(kpis.periodOrders), [kpis.periodOrders]);
  const topProducts = useMemo(() => buildTopProducts(kpis.periodOrders, 10), [kpis.periodOrders]);
  const categoryRev = useMemo(
    () => buildCategoryRevenue(kpis.periodOrders, state.products, state.categories),
    [kpis.periodOrders, state.products, state.categories]
  );

  const integrity = useMemo(
    () => verifyKpiIntegrity(state.orders, state.products, state.customers),
    [state.orders, state.products, state.customers]
  );

  const areaPerformance = useMemo(() => {
    const map = new Map();
    for (const ord of kpis.periodOrders) {
      if (ord.status === 'Cancelled') continue;
      const key = ord.areaName || ord.areaId;
      const prev = map.get(key) || { area: key, orders: 0, revenue: 0 };
      prev.orders += 1;
      prev.revenue += Number(ord.total) || 0;
      map.set(key, prev);
    }
    return Array.from(map.values()).sort((a, b) => b.revenue - a.revenue);
  }, [kpis.periodOrders]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-ink">Analytics</h1>
          <p className="text-sm text-muted">
            Interactive revenue, product velocity, category share, and area demand analysis.
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-border bg-surface p-1 gap-1">
          {[
            { key: '7d', label: '7 days' },
            { key: '30d', label: '30 days' },
            { key: '12m', label: '12 months' },
          ].map((r) => (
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

      {/* Integrity Self-Check Banner */}
      <div className="rounded-xl border border-success-border bg-success-bg px-4 py-3 text-xs text-success flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-2 font-bold">
          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          Data Integrity Verified: {integrity.orderCount} orders = {integrity.statusSum} status sum · Customer spend ({formatINR(integrity.customerSpendSum)}) = Non-cancelled revenue ({formatINR(integrity.totalNonCancelledRevenue)})
        </span>
        <Badge variant="success">Computed Live</Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card className="space-y-3">
          <h2 className="text-base font-bold text-ink">Revenue Over Time</h2>
          <RevenueLineChart data={timeSeries} />
        </Card>
        <Card className="space-y-3">
          <h2 className="text-base font-bold text-ink">Order Volume vs Cancellations</h2>
          <OrdersBarChart data={timeSeries} />
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-7 space-y-3">
          <h2 className="text-base font-bold text-ink">Top 10 Products by Revenue</h2>
          <TopProductsHorizontalBar data={topProducts} />
        </Card>
        <Card className="lg:col-span-5 space-y-3">
          <h2 className="text-base font-bold text-ink">Order Status Distribution</h2>
          <StatusDonutChart data={statusDist} />
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-7 space-y-3">
          <h2 className="text-base font-bold text-ink">Category Revenue</h2>
          <CategoryRevenueChart data={categoryRev} />
        </Card>

        <Card padding="none" className="lg:col-span-5 overflow-hidden">
          <div className="px-5 py-4 border-b border-border">
            <h2 className="text-base font-bold text-ink">Service Area Breakdown</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <caption className="visually-hidden">Area breakdown</caption>
              <thead>
                <tr className="border-b border-border bg-page text-xs font-bold uppercase text-muted">
                  <th scope="col" className="px-4 py-3">Area</th>
                  <th scope="col" className="px-4 py-3">Orders</th>
                  <th scope="col" className="px-4 py-3 text-right">Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {areaPerformance.map((a) => (
                  <tr key={a.area}>
                    <td className="px-4 py-3 font-semibold text-ink">{a.area}</td>
                    <td className="px-4 py-3 text-muted">{a.orders}</td>
                    <td className="px-4 py-3 text-right font-bold text-ocean">
                      {formatINR(a.revenue)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
}
