import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import Card, { CardHeader } from '../ui/Card';
import { formatCurrency } from '../../utils/formatters';

const RevenueChart = ({ orders = [], className = '' }) => {
  const revenueByDate = orders.reduce((acc, order) => {
    if (!order.createdAt || order.status === 'CANCELLED') return acc;
    const date = new Date(order.createdAt).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
    acc[date] = (acc[date] || 0) + Number(order.totalAmount || 0);
    return acc;
  }, {});

  const data = Object.keys(revenueByDate).map((date) => ({
    date,
    revenue: parseFloat(revenueByDate[date].toFixed(2)),
  }));

  return (
    <Card className={className}>
      <CardHeader
        title="Gross Order Value"
        subtitle="Aggregated strictly from recorded order totals (No simulated financial records)"
      />
      <div className="h-64 w-full pt-4">
        {data.length === 0 ? (
          <div className="h-full flex items-center justify-center text-xs text-slate-400">
            No processed order revenue available to calculate
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748b' }} />
              <YAxis
                tick={{ fontSize: 11, fill: '#64748b' }}
                tickFormatter={(val) => `$${val}`}
              />
              <Tooltip
                formatter={(value) => [formatCurrency(value), 'Order Value']}
                contentStyle={{
                  backgroundColor: '#ffffff',
                  borderRadius: '0.75rem',
                  border: '1px solid #FADADD',
                  boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.05)',
                  fontSize: '12px',
                }}
              />
              <Bar dataKey="revenue" fill="#D45D79" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </Card>
  );
};

export default RevenueChart;
