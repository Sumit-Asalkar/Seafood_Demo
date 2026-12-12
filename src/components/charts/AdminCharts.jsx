import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatINR } from '../../utils/formatters';
import { CHART_COLORS } from './chartColors';

export function RevenueLineChart({ data }) {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.border} />
          <XAxis dataKey="label" tick={{ fontSize: 11, fill: CHART_COLORS.muted }} />
          <YAxis
            tick={{ fontSize: 11, fill: CHART_COLORS.muted }}
            tickFormatter={(v) => `Rs ${Math.round(v / 1000)}k`}
          />
          <Tooltip
            formatter={(value) => [formatINR(value), 'Revenue']}
            contentStyle={{
              borderRadius: '12px',
              borderColor: CHART_COLORS.border,
              fontSize: '12px',
            }}
          />
          <Line
            type="monotone"
            dataKey="revenue"
            stroke={CHART_COLORS.ocean}
            strokeWidth={3}
            dot={{ r: 3, fill: CHART_COLORS.ocean }}
            activeDot={{ r: 5 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function OrdersBarChart({ data }) {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.border} />
          <XAxis dataKey="label" tick={{ fontSize: 11, fill: CHART_COLORS.muted }} />
          <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: CHART_COLORS.muted }} />
          <Tooltip
            contentStyle={{
              borderRadius: '12px',
              borderColor: CHART_COLORS.border,
              fontSize: '12px',
            }}
          />
          <Legend wrapperStyle={{ fontSize: '12px' }} />
          <Bar dataKey="orders" name="Total Orders" fill={CHART_COLORS.oceanLight} radius={[6, 6, 0, 0]} />
          <Bar dataKey="cancelled" name="Cancelled" fill={CHART_COLORS.coral} radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function StatusDonutChart({ data }) {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="count"
            nameKey="status"
            cx="50%"
            cy="50%"
            innerRadius={52}
            outerRadius={82}
            paddingAngle={2}
          >
            {data.map((entry, idx) => (
              <Cell
                key={entry.status}
                fill={
                  entry.status === 'Cancelled'
                    ? CHART_COLORS.danger
                    : entry.status === 'Delivered'
                    ? CHART_COLORS.success
                    : CHART_COLORS.series[idx % CHART_COLORS.series.length]
                }
              />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              borderRadius: '12px',
              borderColor: CHART_COLORS.border,
              fontSize: '12px',
            }}
          />
          <Legend wrapperStyle={{ fontSize: '11px' }} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

export function TopProductsHorizontalBar({ data }) {
  const shortData = data.map((d) => ({
    ...d,
    shortName: d.name.length > 22 ? `${d.name.slice(0, 21)}…` : d.name,
  }));

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={shortData}
          layout="vertical"
          margin={{ top: 4, right: 16, left: 10, bottom: 4 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.border} />
          <XAxis
            type="number"
            tick={{ fontSize: 11, fill: CHART_COLORS.muted }}
            tickFormatter={(v) => `Rs ${Math.round(v / 1000)}k`}
          />
          <YAxis
            type="category"
            dataKey="shortName"
            width={130}
            tick={{ fontSize: 11, fill: CHART_COLORS.ink }}
          />
          <Tooltip
            formatter={(value) => [formatINR(value), 'Revenue']}
            contentStyle={{
              borderRadius: '12px',
              borderColor: CHART_COLORS.border,
              fontSize: '12px',
            }}
          />
          <Bar dataKey="revenue" fill={CHART_COLORS.ocean} radius={[0, 6, 6, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function CategoryRevenueChart({ data }) {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 8 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.border} />
          <XAxis dataKey="name" tick={{ fontSize: 11, fill: CHART_COLORS.muted }} />
          <YAxis
            tick={{ fontSize: 11, fill: CHART_COLORS.muted }}
            tickFormatter={(v) => `Rs ${Math.round(v / 1000)}k`}
          />
          <Tooltip
            formatter={(value) => [formatINR(value), 'Revenue']}
            contentStyle={{
              borderRadius: '12px',
              borderColor: CHART_COLORS.border,
              fontSize: '12px',
            }}
          />
          <Bar dataKey="revenue" radius={[8, 8, 0, 0]}>
            {data.map((entry, idx) => (
              <Cell
                key={entry.categoryId}
                fill={CHART_COLORS.series[idx % CHART_COLORS.series.length]}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
