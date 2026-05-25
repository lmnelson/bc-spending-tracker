'use client';

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart';
import {
  Bar,
  BarChart,
  XAxis,
  YAxis,
  ResponsiveContainer,
} from 'recharts';

interface SpendingChartProps {
  data: { name: string; amount: number }[];
  title?: string;
  color?: string;
}

function formatCompactCurrency(value: number): string {
  if (value >= 1_000_000_000) {
    return `$${(value / 1_000_000_000).toFixed(1)}B`;
  }
  if (value >= 1_000_000) {
    return `$${(value / 1_000_000).toFixed(1)}M`;
  }
  if (value >= 1_000) {
    return `$${(value / 1_000).toFixed(0)}K`;
  }
  return `$${value.toFixed(0)}`;
}

export function SpendingChart({ data, title, color = '#2563eb' }: SpendingChartProps) {
  const chartConfig = {
    amount: {
      label: 'Amount',
      color: color,
    },
  };

  // Truncate long names for display
  const chartData = data.map((item) => ({
    ...item,
    displayName:
      item.name.length > 25 ? item.name.substring(0, 25) + '...' : item.name,
  }));

  return (
    <div className="space-y-2">
      {title && <h3 className="font-semibold">{title}</h3>}
      <ChartContainer config={chartConfig} className="h-[300px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            layout="vertical"
            margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
          >
            <XAxis
              type="number"
              tickFormatter={formatCompactCurrency}
              fontSize={12}
            />
            <YAxis
              type="category"
              dataKey="displayName"
              width={150}
              fontSize={11}
              tickLine={false}
            />
            <ChartTooltip
              content={
                <ChartTooltipContent
                  formatter={(value) => formatCompactCurrency(Number(value))}
                />
              }
            />
            <Bar dataKey="amount" fill={color} radius={[0, 4, 4, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartContainer>
    </div>
  );
}
