import { useState, useEffect } from 'react';
import { useCorrelationHeatmap, useTargetCorrelation } from '../../hooks/useEDA';

interface CorrelationsTabProps {
  datasetId: string;
  targetColumn: string;
  featureGroups: Record<string, number>;
}

const CorrelationsTab: React.FC<CorrelationsTabProps> = ({ datasetId, targetColumn, featureGroups }) => {
  const [selectedGroup, setSelectedGroup] = useState<string>(Object.keys(featureGroups)[0] || '');
  const [method, setMethod] = useState<'pearson' | 'spearman' | 'kendall'>('pearson');
  const [threshold, setThreshold] = useState(0.0);

  // Debounce threshold to avoid rapid API calls (500ms)
  const [debouncedThreshold, setDebouncedThreshold] = useState(threshold);
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedThreshold(threshold), 500);
    return () => clearTimeout(timer);
  }, [threshold]);

  // Update selected group when featureGroups changes
  useEffect(() => {
    if (Object.keys(featureGroups).length > 0 && !selectedGroup) {
      setSelectedGroup(Object.keys(featureGroups)[0]);
    }
  }, [featureGroups, selectedGroup]);

  // Heatmap image
  const { data: heatmapUrl, isLoading: heatmapLoading, error: heatmapError } = useCorrelationHeatmap(
    datasetId,
    selectedGroup,
    method,
    debouncedThreshold,
    targetColumn
  );

  // Target correlation bar chart
  const { data: targetCorrUrl, isLoading: targetCorrLoading } = useTargetCorrelation(
    datasetId,
    selectedGroup,
    method,
    targetColumn
  );

  // Cleanup blob URLs
  useEffect(() => {
    return () => {
      if (heatmapUrl) URL.revokeObjectURL(heatmapUrl);
    };
  }, [heatmapUrl]);

  useEffect(() => {
    return () => {
      if (targetCorrUrl) URL.revokeObjectURL(targetCorrUrl);
    };
  }, [targetCorrUrl]);

  if (Object.keys(featureGroups).length === 0) {
    return (
      <div className="bg-amber-50 border border-amber-200 rounded-lg p-6">
        <p className="text-amber-800">No feature groups available. Please configure the dataset first.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Controls row */}
      <div className="bg-white rounded-lg shadow-sm p-4">
        <div className="flex flex-wrap items-center gap-6">
          {/* Feature group selector */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Feature Group</label>
            <select
              value={selectedGroup}
              onChange={(e) => setSelectedGroup(e.target.value)}
              className="rounded-md border-slate-300 shadow-sm text-sm px-3 py-2 border focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              {Object.entries(featureGroups).map(([prefix, count]) => (
                <option key={prefix} value={prefix}>
                  {prefix} ({count} columns)
                </option>
              ))}
            </select>
          </div>

          {/* Method selector */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Method</label>
            <select
              value={method}
              onChange={(e) => setMethod(e.target.value as any)}
              className="rounded-md border-slate-300 shadow-sm text-sm px-3 py-2 border focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="pearson">Pearson</option>
              <option value="spearman">Spearman</option>
              <option value="kendall">Kendall (slow, sampled)</option>
            </select>
          </div>

          {/* Threshold slider */}
          <div className="flex-1 min-w-48">
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Threshold: |r| &gt;= {threshold.toFixed(2)}
            </label>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={threshold}
              onChange={(e) => setThreshold(parseFloat(e.target.value))}
              className="w-full"
            />
          </div>
        </div>
      </div>

      {/* Two-column layout: heatmap + target correlation */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Heatmap */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">
            Correlation Heatmap ({method})
          </h3>
          {heatmapLoading && (
            <div className="animate-pulse bg-slate-100 h-96 rounded flex items-center justify-center">
              <span className="text-slate-400">Loading heatmap...</span>
            </div>
          )}
          {heatmapError && (
            <div className="text-red-600 p-4 bg-red-50 rounded border border-red-200">
              Error: {(heatmapError as Error).message}
            </div>
          )}
          {heatmapUrl && !heatmapLoading && (
            <img
              src={heatmapUrl}
              alt="Correlation heatmap"
              className="w-full rounded border border-slate-200"
            />
          )}
        </div>

        {/* Target correlation bar chart */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">
            Feature-Target Correlation
          </h3>
          {targetCorrLoading && (
            <div className="animate-pulse bg-slate-100 h-96 rounded flex items-center justify-center">
              <span className="text-slate-400">Loading correlations...</span>
            </div>
          )}
          {targetCorrUrl && !targetCorrLoading && (
            <img
              src={targetCorrUrl}
              alt="Target correlation ranking"
              className="w-full rounded border border-slate-200"
            />
          )}
          <p className="text-xs text-slate-400 mt-2">
            Features ranked by absolute {method} correlation with {targetColumn}
          </p>
        </div>
      </div>
    </div>
  );
};

export default CorrelationsTab;
