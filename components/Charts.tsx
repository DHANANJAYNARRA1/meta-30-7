import React from 'react';

interface ChartData {
  label: string;
  value: number;
  color: string;
}

interface BarChartProps {
  title: string;
  data: ChartData[];
  height?: string;
}

interface PieChartProps {
  title: string;
  data: ChartData[];
  showPercentages?: boolean;
}

export const BarChart: React.FC<BarChartProps> = ({ title, data, height = '300px' }) => {
  const maxValue = Math.max(...data.map(item => item.value));

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">{title}</h3>
      <div className="space-y-4" style={{ height }}>
        {data.map((item, index) => (
          <div key={index} className="flex items-center space-x-4">
            <div className="w-24 text-sm text-gray-600 truncate">{item.label}</div>
            <div className="flex-1">
              <div className="w-full bg-gray-200 rounded-full h-6 relative">
                <div
                  className="h-6 rounded-full transition-all duration-1000 ease-out"
                  style={{
                    width: `${maxValue > 0 ? (item.value / maxValue) * 100 : 0}%`,
                    backgroundColor: item.color
                  }}
                >
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-white text-xs font-medium">
                      {item.value}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const PieChart: React.FC<PieChartProps> = ({ title, data, showPercentages = true }) => {
  const total = data.reduce((sum, item) => sum + item.value, 0);

  // Calculate cumulative percentages for SVG paths
  let cumulativePercentage = 0;

  const createSlicePath = (percentage: number, startAngle: number) => {
    const endAngle = startAngle + (percentage / 100) * 360;
    const startAngleRad = (startAngle * Math.PI) / 180;
    const endAngleRad = (endAngle * Math.PI) / 180;

    const x1 = 50 + 40 * Math.cos(startAngleRad);
    const y1 = 50 + 40 * Math.sin(startAngleRad);
    const x2 = 50 + 40 * Math.cos(endAngleRad);
    const y2 = 50 + 40 * Math.sin(endAngleRad);

    const largeArcFlag = percentage > 50 ? 1 : 0;

    return `M 50 50 L ${x1} ${y1} A 40 40 0 ${largeArcFlag} 1 ${x2} ${y2} Z`;
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">{title}</h3>
      <div className="flex flex-col lg:flex-row items-center space-y-4 lg:space-y-0 lg:space-x-8">
        <div className="relative">
          <svg viewBox="0 0 100 100" className="w-48 h-48">
            {data.map((item, index) => {
              const percentage = (item.value / total) * 100;
              const startAngle = cumulativePercentage * 3.6; // Convert percentage to degrees
              cumulativePercentage += percentage;

              return (
                <path
                  key={index}
                  d={createSlicePath(percentage, startAngle)}
                  fill={item.color}
                  className="transition-all duration-1000 ease-out hover:opacity-80"
                />
              );
            })}
          </svg>
          {showPercentages && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-800">{total}</div>
                <div className="text-xs text-gray-500">Total</div>
              </div>
            </div>
          )}
        </div>

        <div className="flex-1 space-y-2">
          {data.map((item, index) => {
            const percentage = total > 0 ? Math.round((item.value / total) * 100) : 0;
            return (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div
                    className="w-4 h-4 rounded"
                    style={{ backgroundColor: item.color }}
                  ></div>
                  <span className="text-sm text-gray-700">{item.label}</span>
                </div>
                <div className="flex items-center space-x-4">
                  <span className="text-sm font-medium text-gray-900">{item.value}</span>
                  {showPercentages && (
                    <span className="text-sm text-gray-500">({percentage}%)</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export const FundingGrowthChart: React.FC = () => {
  // Sample data for funding growth over time
  const growthData: ChartData[] = [
    { label: 'Jan 2024', value: 1200000, color: '#3b82f6' },
    { label: 'Feb 2024', value: 1350000, color: '#3b82f6' },
    { label: 'Mar 2024', value: 1180000, color: '#3b82f6' },
    { label: 'Apr 2024', value: 1420000, color: '#3b82f6' },
    { label: 'May 2024', value: 1580000, color: '#3b82f6' },
    { label: 'Jun 2024', value: 1720000, color: '#3b82f6' },
    { label: 'Jul 2024', value: 1890000, color: '#3b82f6' },
    { label: 'Aug 2024', value: 2100000, color: '#3b82f6' },
    { label: 'Sep 2024', value: 2280000, color: '#3b82f6' },
    { label: 'Oct 2024', value: 2450000, color: '#3b82f6' },
    { label: 'Nov 2024', value: 2620000, color: '#3b82f6' },
    { label: 'Dec 2024', value: 2800000, color: '#3b82f6' },
  ];

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h3 className="text-xl font-semibold text-gray-800 mb-6">Funding Growth Over Time</h3>
      <div className="h-80 relative">
        <svg viewBox="0 0 800 300" className="w-full h-full">
          {/* Grid lines */}
          <defs>
            <pattern id="grid" width="40" height="30" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 30" fill="none" stroke="#f3f4f6" strokeWidth="1"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />

          {/* Y-axis labels */}
          {[0, 1, 2, 3].map((i) => (
            <text key={i} x="10" y={250 - i * 60} className="text-xs fill-gray-500">
              ${(i * 1000000).toLocaleString()}
            </text>
          ))}

          {/* Bars */}
          {growthData.map((item, index) => {
            const barHeight = (item.value / 3000000) * 240; // Scale to fit chart
            const barWidth = 25;
            const barX = 60 + index * 60;
            const barY = 260 - barHeight;

            return (
              <g key={index}>
                <rect
                  x={barX}
                  y={barY}
                  width={barWidth}
                  height={barHeight}
                  fill={item.color}
                  className="transition-all duration-1000 ease-out hover:opacity-80"
                />
                <text
                  x={barX + barWidth / 2}
                  y={barY - 10}
                  textAnchor="middle"
                  className="text-xs fill-gray-600 font-medium"
                >
                  ${(item.value / 1000000).toFixed(1)}M
                </text>
              </g>
            );
          })}

          {/* X-axis labels */}
          {growthData.map((item, index) => (
            <text
              key={index}
              x={60 + index * 60 + 12.5}
              y={280}
              textAnchor="middle"
              className="text-xs fill-gray-500"
              transform={`rotate(45 ${60 + index * 60 + 12.5} 280)`}
            >
              {item.label}
            </text>
          ))}
        </svg>
      </div>
      <div className="mt-4 text-center">
        <p className="text-sm text-gray-600">
          Total funding raised: <span className="font-semibold text-blue-600">${(growthData.reduce((sum, item) => sum + item.value, 0) / 1000000).toFixed(1)}M</span>
        </p>
      </div>
    </div>
  );
};

export const QueryApprovalChart: React.FC = () => {
  const approvalData: ChartData[] = [
    { label: 'Approved', value: 145, color: '#10b981' },
    { label: 'Rejected', value: 23, color: '#ef4444' },
  ];

  return <PieChart title="Query Approvals vs Rejections" data={approvalData} showPercentages={true} />;
};

export const SectorInvestmentChart: React.FC = () => {
  const sectorData: ChartData[] = [
    { label: 'FinTech', value: 4500000, color: '#3b82f6' },
    { label: 'HealthTech', value: 3200000, color: '#ef4444' },
    { label: 'AgriTech', value: 2800000, color: '#10b981' },
    { label: 'GreenTech', value: 2100000, color: '#f59e0b' },
    { label: 'EduTech', value: 1800000, color: '#8b5cf6' },
    { label: 'MedTech', value: 1500000, color: '#ec4899' },
  ];

  return <BarChart title="Sector-wise Investment Split" data={sectorData} height="400px" />;
};