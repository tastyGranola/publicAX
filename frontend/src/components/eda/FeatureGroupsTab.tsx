import { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useFeatureGroupSummary, useDistribution, useBoxViolin } from '../../hooks/useEDA';

interface FeatureGroupsTabProps {
  datasetId: string;
  targetColumn: string;
  featureGroups: Record<string, number>;
}

const FeatureGroupsTab: React.FC<FeatureGroupsTabProps> = ({ datasetId, targetColumn, featureGroups }) => {
  const [selectedGroup, setSelectedGroup] = useState<string>(Object.keys(featureGroups)[0] || '');
  const [splitByTarget, setSplitByTarget] = useState(false);
  const [expandedColumn, setExpandedColumn] = useState<string | null>(null);

  // Update selected group when featureGroups changes
  useEffect(() => {
    if (Object.keys(featureGroups).length > 0 && !selectedGroup) {
      setSelectedGroup(Object.keys(featureGroups)[0]);
    }
  }, [featureGroups, selectedGroup]);

  // Fetch group summary from backend
  const { data: groupSummary, isLoading } = useFeatureGroupSummary(datasetId, selectedGroup || null);

  // Fetch distribution for expanded column
  const { data: colDist } = useDistribution(
    expandedColumn ? datasetId : null,
    expandedColumn,
    splitByTarget
  );

  // Fetch box plot for expanded continuous column when split by target
  const expandedColType = groupSummary?.columns.find((c) => c.name === expandedColumn)?.column_type;
  const { data: plotUrl } = useBoxViolin(
    expandedColumn && expandedColType === 'continuous' && splitByTarget ? datasetId : null,
    expandedColumn,
    'box',
    targetColumn
  );

  // Cleanup blob URL
  useEffect(() => {
    return () => {
      if (plotUrl) {
        URL.revokeObjectURL(plotUrl);
      }
    };
  }, [plotUrl]);

  if (Object.keys(featureGroups).length === 0) {
    return (
      <div className="bg-amber-50 border border-amber-200 rounded-lg p-6">
        <p className="text-amber-800">No feature groups available. Please configure the dataset first.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Group selector + controls */}
      <div className="bg-white rounded-lg shadow-sm p-4">
        <div className="flex items-center gap-6">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Feature Group</label>
            <select
              value={selectedGroup}
              onChange={(e) => {
                setSelectedGroup(e.target.value);
                setExpandedColumn(null);
              }}
              className="rounded-md border-slate-300 shadow-sm text-sm px-3 py-2 border focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              {Object.entries(featureGroups).map(([prefix, count]) => (
                <option key={prefix} value={prefix}>
                  {prefix} ({count} columns)
                </option>
              ))}
            </select>
          </div>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={splitByTarget}
              onChange={(e) => setSplitByTarget(e.target.checked)}
              className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
            />
            <span className="text-sm text-slate-700">Overlay target split</span>
          </label>
        </div>
      </div>

      {/* Loading state */}
      {isLoading && (
        <div className="animate-pulse bg-slate-100 h-64 rounded-lg flex items-center justify-center">
          <span className="text-slate-400">Loading group summary...</span>
        </div>
      )}

      {/* Group Summary Stats Card */}
      {groupSummary && (
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h3 className="text-lg font-semibold text-slate-800 mb-3">
            Group: {selectedGroup} ({groupSummary.column_count} columns)
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatCard label="Total Columns" value={groupSummary.column_count} />
            <StatCard label="Categorical" value={groupSummary.categorical_count} />
            <StatCard label="Continuous" value={groupSummary.continuous_count} />
            <StatCard label="Avg Null %" value={`${(groupSummary.avg_null_pct * 100).toFixed(1)}%`} />
          </div>
        </div>
      )}

      {/* Per-Column List (expandable) */}
      {groupSummary && (
        <div className="bg-white rounded-lg shadow-sm divide-y divide-slate-200">
          {groupSummary.columns.map((col) => (
            <div key={col.name} className="p-4">
              {/* Column header (clickable to expand) */}
              <button
                onClick={() => setExpandedColumn(expandedColumn === col.name ? null : col.name)}
                className="w-full flex items-center justify-between text-left hover:bg-slate-50 rounded-lg p-2 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <span className="font-medium text-slate-800">{col.name}</span>
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full ${
                      col.column_type === 'categorical'
                        ? 'bg-purple-100 text-purple-700'
                        : 'bg-emerald-100 text-emerald-700'
                    }`}
                  >
                    {col.column_type}
                  </span>
                  <span className="text-sm text-slate-500">
                    {(col.null_pct * 100).toFixed(1)}% null | {col.unique_count} unique
                  </span>
                </div>
                <ChevronIcon expanded={expandedColumn === col.name} />
              </button>

              {/* Expanded: distribution chart */}
              {expandedColumn === col.name && (
                <div className="mt-4 pl-4 border-l-2 border-slate-200">
                  {col.column_type === 'categorical' && colDist && (
                    <CategoricalBarChart data={colDist} splitByTarget={splitByTarget} targetColumn={targetColumn} />
                  )}
                  {col.column_type === 'continuous' && !splitByTarget && colDist && <HistogramChart data={colDist} />}
                  {col.column_type === 'continuous' && splitByTarget && plotUrl && (
                    <img src={plotUrl} alt="Box plot" className="max-w-lg rounded border border-slate-200" />
                  )}
                  {/* Quick stats */}
                  <div className="mt-2 grid grid-cols-3 gap-2 text-xs text-slate-500">
                    {col.column_type === 'continuous' && (
                      <>
                        <span>Mean: {col.mean?.toFixed(2) ?? 'N/A'}</span>
                        <span>Std: {col.std?.toFixed(2) ?? 'N/A'}</span>
                        <span>
                          Range: {col.min_val?.toFixed(1) ?? 'N/A'} - {col.max_val?.toFixed(1) ?? 'N/A'}
                        </span>
                      </>
                    )}
                    {col.column_type === 'categorical' && col.top_values && (
                      <span className="col-span-3">
                        Top values:{' '}
                        {Object.entries(col.top_values)
                          .slice(0, 3)
                          .map(([v, c]) => `${v}(${c})`)
                          .join(', ')}
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// StatCard component
const StatCard: React.FC<{ label: string; value: string | number }> = ({ label, value }) => {
  return (
    <div className="bg-slate-50 rounded-lg p-3">
      <p className="text-xs text-slate-500 mb-1">{label}</p>
      <p className="text-xl font-semibold text-slate-800">{value}</p>
    </div>
  );
};

// ChevronIcon component
const ChevronIcon: React.FC<{ expanded: boolean }> = ({ expanded }) => {
  return (
    <svg
      className={`w-5 h-5 text-slate-400 transition-transform ${expanded ? 'rotate-180' : ''}`}
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
    </svg>
  );
};

// Categorical bar chart component (reused from DistributionsTab)
const CategoricalBarChart: React.FC<{
  data: any;
  splitByTarget: boolean;
  targetColumn: string;
}> = ({ data, splitByTarget, targetColumn }) => {
  if (!splitByTarget) {
    return (
      <ResponsiveContainer width="100%" height={300}>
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
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={chartData}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="value" />
        <YAxis />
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

// Histogram chart component (reused from DistributionsTab)
const HistogramChart: React.FC<{ data: any }> = ({ data }) => {
  const chartData = data.bins || data.values;

  return (
    <ResponsiveContainer width="100%" height={300}>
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

export default FeatureGroupsTab;
