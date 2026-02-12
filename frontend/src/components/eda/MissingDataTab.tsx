import { useState, useEffect, useMemo } from 'react';
import { useMissingData } from '../../hooks/useEDA';

interface MissingDataTabProps {
  datasetId: string;
  featureGroups: Record<string, number>;
}

type ChartType = 'matrix' | 'bar' | 'heatmap';

const CHART_MAX_COLUMNS: Record<ChartType, number> = {
  matrix: 50,
  bar: 100,
  heatmap: 30,
};

const MissingDataTab: React.FC<MissingDataTabProps> = ({ datasetId, featureGroups }) => {
  const [chartType, setChartType] = useState<ChartType>('matrix');
  const [nColumns, setNColumns] = useState(50);
  const [selectedGroup, setSelectedGroup] = useState<string>('');

  // Adjust nColumns when chart type changes (respect per-type max)
  const maxColumns = CHART_MAX_COLUMNS[chartType];
  useEffect(() => {
    if (nColumns > maxColumns) {
      setNColumns(maxColumns);
    }
  }, [chartType, maxColumns, nColumns]);

  const featureGroupParam = selectedGroup || undefined;

  const { data: imageUrl, isLoading, error } = useMissingData(
    datasetId, nColumns, chartType, featureGroupParam
  );

  // Cleanup blob URL on unmount or change to prevent memory leaks
  useEffect(() => {
    return () => {
      if (imageUrl) {
        URL.revokeObjectURL(imageUrl);
      }
    };
  }, [imageUrl]);

  // Sort feature groups by column count descending
  const sortedGroups = useMemo(() => {
    return Object.entries(featureGroups)
      .sort(([, a], [, b]) => b - a);
  }, [featureGroups]);

  const chartTypeLabel: Record<ChartType, string> = {
    matrix: 'Matrix',
    bar: 'Bar Chart',
    heatmap: 'Nullity Heatmap',
  };

  return (
    <div className="bg-white rounded-lg shadow-sm p-6 space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h2 className="text-xl font-semibold text-slate-800">Missing Data Analysis</h2>
        <div className="flex items-center gap-4 flex-wrap">
          {/* Feature group filter */}
          <select
            value={selectedGroup}
            onChange={(e) => setSelectedGroup(e.target.value)}
            className="px-3 py-1.5 text-sm border border-slate-300 rounded-lg bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All columns</option>
            {sortedGroups.map(([prefix, count]) => (
              <option key={prefix} value={prefix}>
                {prefix} ({count} cols)
              </option>
            ))}
          </select>

          {/* Chart type toggle */}
          <div className="flex rounded-lg overflow-hidden border border-slate-300">
            {(['matrix', 'bar', 'heatmap'] as ChartType[]).map((type) => (
              <button
                key={type}
                onClick={() => setChartType(type)}
                className={`px-3 py-1 text-sm font-medium transition-colors ${
                  chartType === type
                    ? 'bg-blue-500 text-white'
                    : 'bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {chartTypeLabel[type]}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* N columns slider */}
      <div className="flex items-center gap-4">
        <label className="text-sm text-slate-600 font-medium whitespace-nowrap">
          Top columns by null %:
        </label>
        <input
          type="range"
          min={5}
          max={maxColumns}
          step={5}
          value={nColumns}
          onChange={(e) => setNColumns(parseInt(e.target.value))}
          className="flex-1 max-w-xs"
        />
        <span className="text-sm font-medium text-slate-700 w-8">{nColumns}</span>
        <span className="text-xs text-slate-400">(max {maxColumns})</span>
      </div>

      {/* Image display */}
      {isLoading && (
        <div className="animate-pulse bg-slate-100 h-96 rounded-lg flex items-center justify-center">
          <span className="text-slate-400">Generating chart...</span>
        </div>
      )}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-600 font-medium">Error generating chart</p>
          <p className="text-red-500 text-sm mt-1">{(error as Error).message}</p>
        </div>
      )}
      {imageUrl && !isLoading && (
        <img
          src={imageUrl}
          alt={`Missing data ${chartType}`}
          className="w-full rounded-lg border border-slate-200"
        />
      )}

      <p className="text-xs text-slate-400 mt-2">
        {chartType === 'heatmap'
          ? `Nullity correlation heatmap showing co-occurrence patterns of missing values (top ${nColumns} columns).`
          : `Showing top ${nColumns} columns with highest null percentage${selectedGroup ? ` in group "${selectedGroup}"` : ''}. Data sorted by survey year to reveal temporal patterns.`
        }
      </p>
    </div>
  );
};

export default MissingDataTab;
