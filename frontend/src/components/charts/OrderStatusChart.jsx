import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell,
} from 'recharts';
import Card, { CardHeader } from '../ui/Card';
import { formatStatus } from '../../utils/formatters';

const STATUS_COLORS = {
  PLACED: '#D45D79', // Rose Remedy Primary
  CONFIRMED: '#388677', // Rose Remedy Mint Dark
  PREPARING: '#f59e0b', // Amber
  READY: '#5B8C3E', // Rose Remedy Sage Dark
  DELIVERED: '#497231', // Rose Remedy Green (Served at Table)
  CANCELLED: '#ef4444', // Red
};

const OrderStatusChart = ({ orders = [], className = '' }) => {
  // Aggregate actual order count by status
  const counts = orders.reduce((acc, order) => {
    const status = order.status || 'UNKNOWN';
    acc[status] = (acc[status] || 0) + 1;
    return acc;
  }, {});

  const data = Object.keys(counts).map((status) => ({
    status,
    label: formatStatus(status),
    count: counts[status],
  }));

  return (
    <Card className={className}>
      <CardHeader
        title="Order Status Distribution"
        subtitle="Real-time breakdown of all orders across execution pipeline"
      />
      <div className="h-64 w-full pt-4">
        {data.length === 0 ? (
          <div className="h-full flex items-center justify-center text-xs text-slate-400">
            No order data available to graph
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 11, fill: '#64748b' }}
                interval={0}
                angle={-20}
                textAnchor="end"
              />
              <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#ffffff',
                  borderRadius: '0.75rem',
                  border: '1px solid #FADADD',
                  boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.05)',
                  fontSize: '12px',
                }}
              />
              <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                {data.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={STATUS_COLORS[entry.status] || '#D45D79'}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </Card>
  );
};

export default OrderStatusChart;
