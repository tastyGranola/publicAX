import { useState, useEffect } from 'react';
import { useMissingData } from '../../hooks/useEDA';

interface MissingDataTabProps {
  datasetId: string;
}

const MissingDataTab: React.FC<MissingDataTabProps> = ({ datasetId }) => {
  const [nColumns, setNColumns] = useState(50);
  const [chartType, setChartType] = useState<'matrix' | 'bar'>('matrix');

  const { data: imageUrl, isLoading, error } = useMissingData(datasetId, nColumns, chartType);

  // Cleanup blob URL on unmount or change to prevent memory leaks
  useEffect(() => {
    return () => {
      if (imageUrl) {
        URL.revokeObjectURL(imageUrl);
      }
    };
  }, [imageUrl]);

  return (
    <div className="bg-white rounded-lg shadow-sm p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-slate-800">Missing Data Analysis</h2>
        <div className="flex items-center gap-4">
          {/* Chart type toggle: matrix / bar */}
          <div className="flex rounded-lg overflow-hidden border border-slate-300">
            <button
              onClick={() => setChartType('matrix')}
              className={`px-3 py-1 text-sm font-medium transition-colors ${
                chartType === 'matrix'
                  ? 'bg-blue-500 text-white'
                  : 'bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              Matrix
            </button>
            <button
              onClick={() => setChartType('bar')}
              className={`px-3 py-1 text-sm font-medium transition-colors ${
                chartType === 'bar'
                  ? 'bg-blue-500 text-white'
                  : 'bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              Bar Chart
            </button>
          </div>
        </div>
      </div>

      {/* N columns slider */}
      <div className="flex items-center gap-4">
        <label className="text-sm text-slate-600 font-medium">Top columns by null %:</label>
        <input
          type="range"
          min={5}
          max={50}
          step={5}
          value={nColumns}
          onChange={(e) => setNColumns(parseInt(e.target.value))}
          className="flex-1 max-w-xs"
        />
        <span className="text-sm font-medium text-slate-700 w-8">{nColumns}</span>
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
        Showing top {nColumns} columns with highest null percentage. Data sorted by survey year to reveal temporal patterns.
      </p>
    </div>
  );
};

export default MissingDataTab;
