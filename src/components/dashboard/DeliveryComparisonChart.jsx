import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';

/* ---------------- DATA ---------------- */
// Component accepts `data` prop in the shape [{ day: 'Mon', lastWeek: Number, today: Number },...]
// If no data is provided, fall back to demo/static values.
const demoDeliveryData = [
  { day: 'Mon', lastWeek: 8, today: 0 },
  { day: 'Tue', lastWeek: 12, today: 0 },
  { day: 'Wed', lastWeek: 6, today: 0 },
  { day: 'Thu', lastWeek: 15, today: 12 },
  { day: 'Fri', lastWeek: 10, today: 0 },
  { day: 'Sat', lastWeek: 4, today: 0 },
  { day: 'Sun', lastWeek: 2, today: 0 },
];

/* ---------------- TOOLTIP ---------------- */

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-background border border-border rounded-lg p-3 shadow-lg">
        <p className="font-medium text-foreground">{label}</p>
        {payload.map((entry, index) => (
          <p key={index} className="text-sm text-muted-foreground">
            {entry.name}:{' '}
            <span className="font-medium text-foreground">
              {entry.value} deliveries
            </span>
          </p>
        ))}
      </div>
    );
  }
  return null;
};

/* ---------------- COMPONENT ---------------- */

const DeliveryComparisonChart = ({ data }) => {
  const chartData = Array.isArray(data) && data.length ? data : demoDeliveryData;

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={chartData}
          margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            className="stroke-border/50"
          />

          <XAxis
            dataKey="day"
            tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
            axisLine={{ stroke: 'hsl(var(--border))' }}
          />

          <YAxis
            tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
            axisLine={{ stroke: 'hsl(var(--border))' }}
            allowDecimals={false}
          />

          <Tooltip content={<CustomTooltip />} />

          <Legend wrapperStyle={{ fontSize: 12 }} />

          <Bar
            dataKey="lastWeek"
            name="Last Week"
            fill="hsl(var(--muted-foreground))"
            radius={[4, 4, 0, 0]}
            maxBarSize={40}
            opacity={0.6}
          />

          <Bar
            dataKey="today"
            name="Today"
            fill="hsl(var(--primary))"
            radius={[4, 4, 0, 0]}
            maxBarSize={40}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default DeliveryComparisonChart;
