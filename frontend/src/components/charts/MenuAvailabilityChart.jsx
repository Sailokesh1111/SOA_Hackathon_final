import React from 'react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
} from 'recharts';
import Card, { CardHeader } from '../ui/Card';

const COLORS = ['#5B8C3E', '#D45D79'];

const MenuAvailabilityChart = ({ menuItems = [], className = '' }) => {
  const availableCount = menuItems.filter(
    (item) => item.availabilityStatus === 'AVAILABLE'
  ).length;
  const unavailableCount = menuItems.length - availableCount;

  const data = [
    { name: 'Available', value: availableCount },
    { name: 'Unavailable', value: unavailableCount },
  ];

  return (
    <Card className={className}>
      <CardHeader
        title="Menu Availability"
        subtitle="Catalog inventory live availability ratio"
      />
      <div className="h-64 w-full pt-4">
        {menuItems.length === 0 ? (
          <div className="h-full flex items-center justify-center text-xs text-slate-400">
            No menu items loaded
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={80}
                paddingAngle={4}
                dataKey="value"
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: '#ffffff',
                  borderRadius: '0.75rem',
                  border: '1px solid #FADADD',
                  boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.05)',
                  fontSize: '12px',
                }}
              />
              <Legend
                verticalAlign="bottom"
                height={36}
                formatter={(value) => (
                  <span className="text-xs text-slate-700 font-medium">{value}</span>
                )}
              />
            </PieChart>
          </ResponsiveContainer>
        )}
      </div>
    </Card>
  );
};

export default MenuAvailabilityChart;
