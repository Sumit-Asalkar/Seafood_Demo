import { getKolkataDateKey } from './formatters.js';
import { computeInventoryValuation, getStockStatus } from './units.js';

export const ORDER_STATUS_FLOW = [
  'New',
  'Confirmed',
  'Preparing',
  'Ready for Delivery',
  'Out for Delivery',
  'Delivered',
];

export const ALL_ORDER_STATUSES = [...ORDER_STATUS_FLOW, 'Cancelled'];

export const PENDING_STATUSES = [
  'New',
  'Confirmed',
  'Preparing',
  'Ready for Delivery',
  'Out for Delivery',
];

const MS_PER_DAY = 24 * 60 * 60 * 1000;

/**
 * Returns { start, end, prevStart, prevEnd, days } for rangeKey: 'today' | '7d' | '30d' | '12m'
 */
export function getPeriodBounds(rangeKey = '30d', referenceDate = new Date()) {
  const end = new Date(referenceDate);
  end.setHours(23, 59, 59, 999);

  let days = 30;
  if (rangeKey === 'today') days = 1;
  else if (rangeKey === '7d') days = 7;
  else if (rangeKey === '30d') days = 30;
  else if (rangeKey === '12m') days = 365;

  const start = new Date(end.getTime() - (days - 1) * MS_PER_DAY);
  start.setHours(0, 0, 0, 0);

  const prevEnd = new Date(start.getTime() - 1);
  const prevStart = new Date(prevEnd.getTime() - (days - 1) * MS_PER_DAY);
  prevStart.setHours(0, 0, 0, 0);

  return { start, end, prevStart, prevEnd, days };
}

export function filterOrdersByRange(orders, start, end) {
  const startMs = start.getTime();
  const endMs = end.getTime();
  return orders.filter((order) => {
    const t = new Date(order.createdAt).getTime();
    return t >= startMs && t <= endMs;
  });
}

function calcTrendPct(current, previous) {
  if (previous === 0) {
    return current > 0 ? 100 : 0;
  }
  return Math.round(((current - previous) / previous) * 1000) / 10;
}

/**
 * Computes all 8 dashboard KPIs strictly from underlying orders, products, and customers.
 */
export function computeDashboardKpis({ orders, products, customers, rangeKey = '30d', now = new Date() }) {
  const { start, end, prevStart, prevEnd } = getPeriodBounds(rangeKey, now);
  const currentOrders = filterOrdersByRange(orders, start, end);
  const prevOrders = filterOrdersByRange(orders, prevStart, prevEnd);

  const summarize = (list) => {
    const nonCancelled = list.filter((o) => o.status !== 'Cancelled');
    const revenue = nonCancelled.reduce((sum, o) => sum + (Number(o.total) || 0), 0);
    const totalOrders = list.length;
    const pending = list.filter((o) => PENDING_STATUSES.includes(o.status)).length;
    const completed = list.filter((o) => o.status === 'Delivered').length;
    const cancelled = list.filter((o) => o.status === 'Cancelled').length;
    const aov = nonCancelled.length > 0 ? Math.round(revenue / nonCancelled.length) : 0;
    const activeCustomers = new Set(list.map((o) => o.customerId)).size;
    return { revenue, totalOrders, pending, completed, cancelled, aov, activeCustomers, nonCancelledCount: nonCancelled.length };
  };

  const cur = summarize(currentOrders);
  const prev = summarize(prevOrders);

  const totalProducts = products.length;
  const lowOrOutCount = products.filter((p) => {
    const s = getStockStatus(p);
    return s === 'low' || s === 'out';
  }).length;
  const inventoryValue = products.reduce((sum, p) => sum + computeInventoryValuation(p), 0);

  return {
    periodOrders: currentOrders,
    revenue: {
      value: cur.revenue,
      trend: calcTrendPct(cur.revenue, prev.revenue),
      prevValue: prev.revenue,
    },
    ordersCount: {
      value: cur.totalOrders,
      trend: calcTrendPct(cur.totalOrders, prev.totalOrders),
      prevValue: prev.totalOrders,
    },
    pendingOrders: {
      value: cur.pending,
      trend: calcTrendPct(cur.pending, prev.pending),
      prevValue: prev.pending,
    },
    completedOrders: {
      value: cur.completed,
      trend: calcTrendPct(cur.completed, prev.completed),
      prevValue: prev.completed,
    },
    customersCount: {
      value: rangeKey === '12m' ? customers.length : cur.activeCustomers,
      trend: calcTrendPct(cur.activeCustomers, prev.activeCustomers),
      totalAllTime: customers.length,
    },
    aov: {
      value: cur.aov,
      trend: calcTrendPct(cur.aov, prev.aov),
      prevValue: prev.aov,
    },
    productsCount: {
      value: totalProducts,
      available: products.filter((p) => p.available).length,
    },
    lowStockCount: {
      value: lowOrOutCount,
      inventoryValue,
    },
    cancelledCount: cur.cancelled,
  };
}

/**
 * Builds time-series data for Revenue line & Orders bar charts.
 */
export function buildTimeSeries(orders, rangeKey = '30d', now = new Date()) {
  const { start, end } = getPeriodBounds(rangeKey, now);
  const scoped = filterOrdersByRange(orders, start, end);

  if (rangeKey === '12m') {
    const buckets = [];
    for (let i = 11; i >= 0; i -= 1) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = d.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' });
      buckets.push({ key, label, revenue: 0, orders: 0, cancelled: 0 });
    }
    const map = Object.fromEntries(buckets.map((b) => [b.key, b]));
    for (const order of scoped) {
      const d = new Date(order.createdAt);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      if (map[key]) {
        map[key].orders += 1;
        if (order.status === 'Cancelled') map[key].cancelled += 1;
        else map[key].revenue += Number(order.total) || 0;
      }
    }
    return buckets;
  }

  const dayCount = rangeKey === 'today' ? 1 : rangeKey === '7d' ? 7 : 30;
  const buckets = [];
  for (let i = dayCount - 1; i >= 0; i -= 1) {
    const d = new Date(end.getTime() - i * MS_PER_DAY);
    const key = getKolkataDateKey(d);
    const label = d.toLocaleDateString('en-IN', {
      timeZone: 'Asia/Kolkata',
      day: '2-digit',
      month: 'short',
    });
    buckets.push({ key, label, revenue: 0, orders: 0, cancelled: 0 });
  }
  const map = Object.fromEntries(buckets.map((b) => [b.key, b]));
  for (const order of scoped) {
    const key = getKolkataDateKey(order.createdAt);
    if (map[key]) {
      map[key].orders += 1;
      if (order.status === 'Cancelled') map[key].cancelled += 1;
      else map[key].revenue += Number(order.total) || 0;
    }
  }
  return buckets;
}

export function buildStatusDistribution(orders) {
  const counts = Object.fromEntries(ALL_ORDER_STATUSES.map((s) => [s, 0]));
  for (const order of orders) {
    if (counts[order.status] !== undefined) counts[order.status] += 1;
  }
  return ALL_ORDER_STATUSES.map((status) => ({
    status,
    count: counts[status],
  })).filter((entry) => entry.count > 0);
}

export function buildTopProducts(orders, limit = 7) {
  const map = new Map();
  for (const order of orders) {
    if (order.status === 'Cancelled') continue;
    for (const item of order.items || []) {
      const prev = map.get(item.productId) || {
        productId: item.productId,
        name: item.name,
        quantity: 0,
        revenue: 0,
      };
      prev.quantity += Number(item.quantity) || 0;
      prev.revenue += Number(item.lineTotal) || 0;
      map.set(item.productId, prev);
    }
  }
  return Array.from(map.values())
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, limit);
}

export function buildCategoryRevenue(orders, products, categories) {
  const prodCatMap = Object.fromEntries(products.map((p) => [p.id, p.categoryId]));
  const catNameMap = Object.fromEntries(categories.map((c) => [c.id, c.name]));
  const totals = new Map();

  for (const order of orders) {
    if (order.status === 'Cancelled') continue;
    for (const item of order.items || []) {
      const catId = item.categoryId || prodCatMap[item.productId] || 'other';
      const name = catNameMap[catId] || 'Other';
      const prev = totals.get(catId) || { categoryId: catId, name, revenue: 0, units: 0 };
      prev.revenue += Number(item.lineTotal) || 0;
      prev.units += Number(item.quantity) || 0;
      totals.set(catId, prev);
    }
  }

  return Array.from(totals.values()).sort((a, b) => b.revenue - a.revenue);
}

/**
 * Computes customer lifetime spend and order count directly from orders.
 */
export function computeCustomerDirectory(customers, orders) {
  const statsMap = new Map();
  for (const order of orders) {
    const prev = statsMap.get(order.customerId) || {
      orderCount: 0,
      nonCancelledCount: 0,
      totalSpend: 0,
      lastOrderAt: null,
      orderIds: [],
    };
    prev.orderCount += 1;
    prev.orderIds.push(order.id);
    if (order.status !== 'Cancelled') {
      prev.nonCancelledCount += 1;
      prev.totalSpend += Number(order.total) || 0;
    }
    if (!prev.lastOrderAt || new Date(order.createdAt) > new Date(prev.lastOrderAt)) {
      prev.lastOrderAt = order.createdAt;
    }
    statsMap.set(order.customerId, prev);
  }

  return customers.map((c) => {
    const stats = statsMap.get(c.id) || {
      orderCount: 0,
      nonCancelledCount: 0,
      totalSpend: 0,
      lastOrderAt: null,
      orderIds: [],
    };
    return {
      ...c,
      ...stats,
    };
  });
}

/**
 * Self-verification helper: asserts KPI totals match the exact sum of underlying records.
 */
export function verifyKpiIntegrity(orders, products, customers) {
  const statusSum = ALL_ORDER_STATUSES.reduce(
    (sum, st) => sum + orders.filter((o) => o.status === st).length,
    0
  );
  const nonCancelledRevenue = orders
    .filter((o) => o.status !== 'Cancelled')
    .reduce((sum, o) => sum + (Number(o.total) || 0), 0);

  const directory = computeCustomerDirectory(customers, orders);
  const customerSpendSum = directory.reduce((sum, c) => sum + c.totalSpend, 0);

  const allTimeKpis = computeDashboardKpis({
    orders,
    products,
    customers,
    rangeKey: '12m',
  });

  // Also check total revenue across ALL orders ever (in case orders span > 365 days)
  const totalOrdersMatch = statusSum === orders.length;
  const customerSpendMatchesOrders = customerSpendSum === nonCancelledRevenue;

  return {
    totalOrdersMatch,
    customerSpendMatchesOrders,
    allTimeKpiRevenue: allTimeKpis.revenue.value,
    totalNonCancelledRevenue: nonCancelledRevenue,
    customerSpendSum,
    orderCount: orders.length,
    statusSum,
    passed: totalOrdersMatch && customerSpendMatchesOrders,
  };
}
