import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';

const TankLevelChart = ({ tanks }) => {
  const chartData = tanks.map((tank) => ({
    name: tank.tankNumber,
    currentLevel: tank.currentLevel,
    capacity: tank.capacity,
    percentage: Math.round(
      (tank.currentLevel / tank.capacity) * 100
    ),
  }));

  const getBarColor = (percentage) => {
    if (percentage <= 20) return 'hsl(var(--destructive))';
    if (percentage <= 50) return 'hsl(var(--warning))';
    return 'hsl(var(--success))';
  };

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;

      return (
        <div className="bg-background border border-border rounded-lg p-3 shadow-lg">
          <p className="font-medium text-foreground">
            {label}
          </p>

          <p className="text-sm text-muted-foreground">
            Current:{' '}
            <span className="font-medium text-foreground">
              {Number(data.currentLevel).toLocaleString()} L
            </span>
          </p>

          <p className="text-sm text-muted-foreground">
            Capacity:{' '}
            <span className="font-medium text-foreground">
              {Number(data.capacity).toLocaleString()} L
            </span>
          </p>

          <p className="text-sm text-muted-foreground">
            Level:{' '}
            <span className="font-medium text-foreground">
              {data.percentage}%
            </span>
          </p>
        </div>
      );
    }
    return null;
  };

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
            dataKey="name"
            tick={{
              fill: 'hsl(var(--muted-foreground))',
              fontSize: 12,
            }}
            axisLine={{ stroke: 'hsl(var(--border))' }}
          />

          <YAxis
            tick={{
              fill: 'hsl(var(--muted-foreground))',
              fontSize: 12,
            }}
            axisLine={{ stroke: 'hsl(var(--border))' }}
            tickFormatter={(value) =>
              `${(value / 1000).toFixed(0)}k`
            }
            label={{
              value: 'Liters',
              angle: -90,
              position: 'insideLeft',
              fill: 'hsl(var(--muted-foreground))',
              fontSize: 12,
            }}
          />

          <Tooltip content={<CustomTooltip />} />

          <Bar
            dataKey="currentLevel"
            radius={[4, 4, 0, 0]}
            maxBarSize={60}
          >
            {chartData.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={getBarColor(entry.percentage)}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default TankLevelChart;
