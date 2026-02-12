import { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useColumnStats, useDistribution, useBoxViolin } from '../../hooks/useEDA';
import type { ColumnStats } from '../../types/api';

interface DistributionsTabProps {
  datasetId: string;
  targetColumn: string;
}

const DistributionsTab: React.FC<DistributionsTabProps> = ({ datasetId, targetColumn }) => {
  const [selectedColumn, setSelectedColumn] = useState<string | null>(null);
  const [splitByTarget, setSplitByTarget] = useState(false);
  const [plotType, setPlotType] = useState<'histogram' | 'box' | 'violin'>('histogram');

  // Fetch column stats for column selector
  const { data: statsData } = useColumnStats(datasetId);

  // Fetch target distribution
  const { data: targetDist, isLoading: targetLoading } = useDistribution(datasetId, targetColumn, false);

  // Fetch selected column distribution
  const { data: colDist, isLoading: colLoading } = useDistribution(
    datasetId,
    selectedColumn,
    selectedColumn ? splitByTarget : false
  );

  // Determine selected column type
  const selectedColStats = statsData?.columns.find((c) => c.name === selectedColumn);
  const selectedColType = selectedColStats?.column_type;

  // Fetch box/violin plot if continuous + (box or violin selected)
  const showBackendPlot = selectedColType === 'continuous' && (plotType === 'box' || plotType === 'violin');
  const { data: plotUrl, isLoading: plotLoading } = useBoxViolin(
    showBackendPlot ? datasetId : null,
    showBackendPlot ? selectedColumn : null,
    plotType === 'violin' ? 'violin' : 'box',
    splitByTarget ? targetColumn : undefined
  );

  // Cleanup blob URL for box/violin plot
  useEffect(() => {
    return () => {
      if (plotUrl) {
        URL.revokeObjectURL(plotUrl);
      }
    };
  }, [plotUrl]);

  return (
    <div className="space-y-6">
      {/* Target Distribution Card */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="text-xl font-semibold text-slate-800 mb-4">Target Variable: {targetColumn}</h2>
        {targetLoading && (
          <div className="animate-pulse bg-slate-100 h-64 rounded-lg flex items-center justify-center">
            <span className="text-slate-400">Loading target distribution...</span>
          </div>
        )}
        {targetDist && !targetLoading && (
          <>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={targetDist.values}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="value" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
            <TargetImbalanceBadge values={targetDist.values} />
          </>
        )}
      </div>

      {/* Column Explorer */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex items-center gap-4 mb-4 flex-wrap">
          <div className="flex-1 min-w-[300px]">
            <label className="block text-sm font-medium text-slate-700 mb-2">Select a column to explore:</label>
            <select
              value={selectedColumn || ''}
              onChange={(e) => setSelectedColumn(e.target.value || null)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">-- Select a column --</option>
              {statsData?.columns
                .filter((c) => c.name !== targetColumn)
                .map((col) => (
                  <option key={col.name} value={col.name}>
                    {col.name} ({col.column_type})
                  </option>
                ))}
            </select>
          </div>

          {selectedColumn && selectedColType && (
            <>
              <div className="flex items-center gap-2">
                <span
                  className={`inline-block px-3 py-1 text-xs font-semibold rounded-full ${
                    selectedColType === 'categorical'
                      ? 'bg-purple-100 text-purple-700'
                      : 'bg-green-100 text-green-700'
                  }`}
                >
                  {selectedColType}
                </span>
              </div>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={splitByTarget}
                  onChange={(e) => setSplitByTarget(e.target.checked)}
                  className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                />
                <span className="text-sm font-medium text-slate-700">Split by target</span>
              </label>

              {selectedColType === 'continuous' && (
                <div className="flex gap-1 border border-slate-300 rounded-lg overflow-hidden">
                  <button
                    onClick={() => setPlotType('histogram')}
                    className={`px-3 py-1 text-xs font-medium transition-colors ${
                      plotType === 'histogram'
                        ? 'bg-indigo-500 text-white'
                        : 'bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    Histogram
                  </button>
                  <button
                    onClick={() => setPlotType('box')}
                    className={`px-3 py-1 text-xs font-medium transition-colors ${
                      plotType === 'box'
                        ? 'bg-indigo-500 text-white'
                        : 'bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    Box
                  </button>
                  <button
                    onClick={() => setPlotType('violin')}
                    className={`px-3 py-1 text-xs font-medium transition-colors ${
                      plotType === 'violin'
                        ? 'bg-indigo-500 text-white'
                        : 'bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    Violin
                  </button>
                </div>
              )}
            </>
          )}
        </div>

        {/* Chart area */}
        {selectedColumn && colLoading && (
          <div className="animate-pulse bg-slate-100 h-80 rounded-lg flex items-center justify-center">
            <span className="text-slate-400">Loading distribution...</span>
          </div>
        )}

        {selectedColumn && !colLoading && selectedColType === 'categorical' && colDist && (
          <CategoricalBarChart data={colDist} splitByTarget={splitByTarget} targetColumn={targetColumn} />
        )}

        {selectedColumn &&
          !colLoading &&
          selectedColType === 'continuous' &&
          !showBackendPlot &&
          colDist &&
          plotType === 'histogram' && <HistogramChart data={colDist} />}

        {selectedColumn && showBackendPlot && plotLoading && (
          <div className="animate-pulse bg-slate-100 h-80 rounded-lg flex items-center justify-center">
            <span className="text-slate-400">Generating plot...</span>
          </div>
        )}

        {selectedColumn && showBackendPlot && !plotLoading && plotUrl && (
          <div className="flex justify-center">
            <img src={plotUrl} alt={`${plotType} plot`} className="max-w-full rounded-lg border border-slate-200" />
          </div>
        )}

        {/* Quick stats */}
        {selectedColumn && selectedColStats && <QuickStatsCard column={selectedColStats} />}
      </div>
    </div>
  );
};

// Target imbalance badge component
const TargetImbalanceBadge: React.FC<{ values: Array<Record<string, any>> }> = ({ values }) => {
  const counts = values.map((v) => v.count);
  const max = Math.max(...counts);
  const min = Math.min(...counts);
  const ratio = (max / min).toFixed(1);

  return (
    <div className="mt-4 flex items-center gap-2">
      <span className="text-sm font-medium text-slate-600">Class imbalance ratio:</span>
      <span
        className={`px-3 py-1 text-sm font-semibold rounded-full ${
          parseFloat(ratio) > 3
            ? 'bg-red-100 text-red-700'
            : parseFloat(ratio) > 1.5
            ? 'bg-amber-100 text-amber-700'
            : 'bg-green-100 text-green-700'
        }`}
      >
        {ratio}:1
      </span>
    </div>
  );
};

// Categorical bar chart component
const CategoricalBarChart: React.FC<{
  data: any;
  splitByTarget: boolean;
  targetColumn: string;
}> = ({ data, splitByTarget, targetColumn }) => {
  if (!splitByTarget) {
    return (
      <ResponsiveContainer width="100%" height={400}>
        <BarChart data={data.values}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="value" />
          <YAxis />
          <Tooltip />
          <Bar dataKey="count" fill="#3b82f6" />
        </BarChart>
      </ResponsiveContainer>
    );
  }

  // Split by target: grouped bars
  // Transform data to grouped format
  const groupedData: Record<string, any> = {};
  data.values.forEach((item: any) => {
    const value = item.value;
    if (!groupedData[value]) {
      groupedData[value] = { value };
    }
    groupedData[value][`target_${item.target_value}`] = item.count;
  });
  const chartData = Object.values(groupedData);

  // Get unique target values for Bar components
  const targetValues = [...new Set(data.values.map((item: any) => item.target_value))].sort() as (string | number)[];

  return (
    <ResponsiveContainer width="100%" height={400}>
      <BarChart data={chartData}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="value" />
        <YAxis />
        <Tooltip />
        <Tooltip />
        <Legend />
        {targetValues.map((targetVal, idx) => (
          <Bar
            key={String(targetVal)}
            dataKey={`target_${targetVal}`}
            fill={idx === 0 ? '#3b82f6' : '#f59e0b'}
            name={`${targetColumn} = ${targetVal}`}
          />
        ))}
      </BarChart>
    </ResponsiveContainer>
  );
};

// Histogram chart component
const HistogramChart: React.FC<{ data: any }> = ({ data }) => {
  // For continuous columns, backend returns bins
  const chartData = data.bins || data.values;

  return (
    <ResponsiveContainer width="100%" height={400}>
      <BarChart data={chartData} barGap={0}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="bin_label" label={{ value: 'Value', position: 'insideBottom', offset: -5 }} />
        <YAxis label={{ value: 'Frequency', angle: -90, position: 'insideLeft' }} />
        <Tooltip />
        <Bar dataKey="count" fill="#6366f1" />
      </BarChart>
    </ResponsiveContainer>
  );
};

// Quick stats card component
const QuickStatsCard: React.FC<{ column: ColumnStats }> = ({ column }) => {
  return (
    <div className="mt-6 bg-slate-50 rounded-lg p-4">
      <h3 className="text-sm font-semibold text-slate-700 mb-3">Column Statistics</h3>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div>
          <p className="text-xs text-slate-500">Null %</p>
          <p className="text-lg font-semibold text-slate-800">{column.null_pct.toFixed(1)}%</p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Unique Values</p>
          <p className="text-lg font-semibold text-slate-800">{column.unique_count.toLocaleString()}</p>
        </div>

        {column.column_type === 'categorical' && column.top_values && (
          <div className="col-span-2">
            <p className="text-xs text-slate-500 mb-1">Top 3 Values</p>
            <div className="space-y-1">
              {Object.entries(column.top_values)
                .slice(0, 3)
                .map(([value, count]) => (
                  <p key={value} className="text-sm text-slate-700">
                    <span className="font-medium">{value}</span>: {count}
                  </p>
                ))}
            </div>
          </div>
        )}

        {column.column_type === 'continuous' && (
          <>
            <div>
              <p className="text-xs text-slate-500">Mean</p>
              <p className="text-lg font-semibold text-slate-800">{column.mean?.toFixed(2) ?? 'N/A'}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Std Dev</p>
              <p className="text-lg font-semibold text-slate-800">{column.std?.toFixed(2) ?? 'N/A'}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Min</p>
              <p className="text-lg font-semibold text-slate-800">{column.min_val?.toFixed(2) ?? 'N/A'}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Max</p>
              <p className="text-lg font-semibold text-slate-800">{column.max_val?.toFixed(2) ?? 'N/A'}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Q25</p>
              <p className="text-lg font-semibold text-slate-800">{column.q25?.toFixed(2) ?? 'N/A'}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Median</p>
              <p className="text-lg font-semibold text-slate-800">{column.q50?.toFixed(2) ?? 'N/A'}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Q75</p>
              <p className="text-lg font-semibold text-slate-800">{column.q75?.toFixed(2) ?? 'N/A'}</p>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default DistributionsTab;
