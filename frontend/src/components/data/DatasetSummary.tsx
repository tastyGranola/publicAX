import type { DataSummaryResponse } from '../../types/api';

interface TargetDistributionPanelProps {
  title: string;
  distribution: Record<string, number>;
  colorClass: string;
  borderClass: string;
  bgClass: string;
}

const TargetDistributionPanel = ({
  title,
  distribution,
  colorClass,
  borderClass,
  bgClass,
}: TargetDistributionPanelProps) => {
  const entries = Object.entries(distribution);
  const total = entries.reduce((sum, [, count]) => sum + count, 0);

  return (
    <div className={`rounded-lg border ${borderClass} ${bgClass} p-3 space-y-2`}>
      <p className="text-xs font-semibold text-slate-600">{title}</p>
      {entries.map(([value, count]) => {
        const pct = ((count / total) * 100).toFixed(1);
        return (
          <div key={value} className="flex items-center gap-2">
            <span className="text-xs text-slate-600 w-12">{value}:</span>
            <div className="flex-1 bg-white/60 rounded-full h-5 relative overflow-hidden">
              <div className={`${colorClass} h-full transition-all`} style={{ width: `${pct}%` }} />
              <span className="absolute inset-0 flex items-center justify-center text-[10px] font-medium text-slate-700">
                {count.toLocaleString()} ({pct}%)
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
};

const ImbalanceWarning = ({
  trainDist,
  testDist,
}: {
  trainDist: Record<string, number>;
  testDist: Record<string, number>;
}) => {
  const trainTotal = Object.values(trainDist).reduce((s, v) => s + v, 0);
  const testTotal = Object.values(testDist).reduce((s, v) => s + v, 0);

  // Compute majority class ratio for train and test
  const allKeys = [...new Set([...Object.keys(trainDist), ...Object.keys(testDist)])];
  let maxDrift = 0;
  let driftLabel = '';

  for (const key of allKeys) {
    const trainPct = ((trainDist[key] ?? 0) / trainTotal) * 100;
    const testPct = ((testDist[key] ?? 0) / testTotal) * 100;
    const drift = Math.abs(trainPct - testPct);
    if (drift > maxDrift) {
      maxDrift = drift;
      driftLabel = key;
    }
  }

  if (maxDrift < 3) return null;

  const severity = maxDrift >= 10 ? 'text-red-700 bg-red-50 border-red-200' : 'text-amber-700 bg-amber-50 border-amber-200';

  return (
    <div className={`rounded-lg border p-3 text-xs ${severity}`}>
      <span className="font-semibold">Distribution drift detected:</span> Class "{driftLabel}" differs by{' '}
      {maxDrift.toFixed(1)}pp between train and test.{' '}
      {maxDrift >= 10 ? 'Consider stratified splitting.' : 'Minor — likely acceptable.'}
    </div>
  );
};

interface DatasetSummaryProps {
  summary: DataSummaryResponse;
  isLoading?: boolean;
}

const DatasetSummary = ({ summary, isLoading }: DatasetSummaryProps) => {
  if (isLoading) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-slate-200 rounded w-1/4"></div>
          <div className="h-4 bg-slate-200 rounded w-1/2"></div>
          <div className="h-32 bg-slate-200 rounded"></div>
        </div>
      </div>
    );
  }

  // Process target distribution
  const targetEntries = Object.entries(summary.target_distribution);
  const totalTarget = targetEntries.reduce((sum, [, count]) => sum + count, 0);

  // Process year distribution
  const yearEntries = Object.entries(summary.year_distribution).sort(
    (a, b) => Number(a[0]) - Number(b[0])
  );

  // Process null summary - top 10 highest null columns
  // Backend returns proportions (0-1), convert to percentages (0-100)
  const nullEntries = Object.entries(summary.null_summary)
    .map(([col, prop]) => [col, prop * 100] as [string, number])
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10);

  // Process feature groups
  const groupEntries = Object.entries(summary.feature_groups).sort((a, b) => b[1] - a[1]);

  const getNullColor = (percentage: number) => {
    if (percentage >= 80) return 'text-red-600 bg-red-50';
    if (percentage >= 50) return 'text-orange-600 bg-orange-50';
    if (percentage >= 20) return 'text-yellow-600 bg-yellow-50';
    return 'text-green-600 bg-green-50';
  };

  return (
    <div className="bg-white rounded-lg shadow-sm p-6 space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-slate-800 mb-2">Step 3: Dataset Summary</h2>
        <p className="text-slate-600 text-sm">Review your configured dataset</p>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-blue-50 rounded-lg p-4">
          <p className="text-sm text-blue-600 font-medium mb-1">Total Rows</p>
          <p className="text-2xl font-bold text-blue-900">{summary.rows.toLocaleString()}</p>
        </div>
        <div className="bg-purple-50 rounded-lg p-4">
          <p className="text-sm text-purple-600 font-medium mb-1">Total Columns</p>
          <p className="text-2xl font-bold text-purple-900">{summary.columns}</p>
        </div>
        <div className="bg-green-50 rounded-lg p-4">
          <p className="text-sm text-green-600 font-medium mb-1">Target Column</p>
          <p className="text-lg font-bold text-green-900 truncate">{summary.target_column}</p>
        </div>
      </div>

      {/* Split Status */}
      <div
        className={`rounded-lg p-4 ${
          summary.split_configured ? 'bg-green-50 border border-green-200' : 'bg-yellow-50 border border-yellow-200'
        }`}
      >
        <div className="flex items-center gap-2">
          {summary.split_configured ? (
            <>
              <svg
                className="w-5 h-5 text-green-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <p className="text-green-800 font-medium">Train/test split configured</p>
            </>
          ) : (
            <>
              <svg
                className="w-5 h-5 text-yellow-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
              <p className="text-yellow-800 font-medium">
                Train/test split not configured - run configuration step
              </p>
            </>
          )}
        </div>
      </div>

      {/* Target Distribution */}
      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-slate-700">Target Distribution</h3>

        {summary.target_distribution_train && summary.target_distribution_test && summary.split_info ? (
          <>
            {/* Split info header */}
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span className="px-2 py-0.5 bg-slate-100 rounded">
                {summary.split_info.split_type === 'temporal' ? 'Temporal' : 'Random'} split
              </span>
              <span>Train: {summary.split_info.train_rows.toLocaleString()} rows</span>
              <span>|</span>
              <span>Test: {summary.split_info.test_rows.toLocaleString()} rows</span>
            </div>

            {/* Side-by-side train/test distributions */}
            <div className="grid grid-cols-2 gap-4">
              {/* Train distribution */}
              <TargetDistributionPanel
                title="Train"
                distribution={summary.target_distribution_train}
                colorClass="bg-blue-500"
                borderClass="border-blue-200"
                bgClass="bg-blue-50"
              />
              {/* Test distribution */}
              <TargetDistributionPanel
                title="Test"
                distribution={summary.target_distribution_test}
                colorClass="bg-emerald-500"
                borderClass="border-emerald-200"
                bgClass="bg-emerald-50"
              />
            </div>

            {/* Imbalance warning */}
            <ImbalanceWarning
              trainDist={summary.target_distribution_train}
              testDist={summary.target_distribution_test}
            />
          </>
        ) : (
          /* Fallback: overall distribution when split not configured */
          <div className="space-y-2">
            {targetEntries.map(([value, count]) => {
              const percentage = ((count / totalTarget) * 100).toFixed(1);
              return (
                <div key={value} className="flex items-center gap-3">
                  <span className="text-sm text-slate-600 w-20">{value}:</span>
                  <div className="flex-1 bg-slate-100 rounded-full h-6 relative overflow-hidden">
                    <div
                      className="bg-blue-500 h-full transition-all"
                      style={{ width: `${percentage}%` }}
                    ></div>
                    <span className="absolute inset-0 flex items-center justify-center text-xs font-medium text-slate-700">
                      {count.toLocaleString()} ({percentage}%)
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Year Distribution */}
      <div className="space-y-2">
        <h3 className="text-sm font-semibold text-slate-700">Year Distribution</h3>
        <div className="grid grid-cols-5 gap-3">
          {yearEntries.map(([year, count]) => (
            <div key={year} className="bg-slate-50 rounded-lg p-3 text-center">
              <p className="text-xs text-slate-600 mb-1">{year}</p>
              <p className="text-lg font-bold text-slate-900">{count.toLocaleString()}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Feature Groups */}
      <div className="space-y-2">
        <h3 className="text-sm font-semibold text-slate-700">
          Feature Groups ({groupEntries.length})
        </h3>
        <div className="grid grid-cols-4 gap-2 max-h-40 overflow-y-auto border border-slate-200 rounded-lg p-3">
          {groupEntries.map(([prefix, count]) => (
            <div key={prefix} className="bg-slate-50 rounded px-3 py-2 flex justify-between items-center">
              <span className="text-sm text-slate-700 font-medium">{prefix}</span>
              <span className="text-xs text-slate-500 bg-slate-200 px-2 py-1 rounded">
                {count}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* NULL Summary */}
      <div className="space-y-2">
        <h3 className="text-sm font-semibold text-slate-700">
          NULL Summary (Top 10 Highest)
        </h3>
        <div className="space-y-1">
          {nullEntries.map(([column, percentage]) => (
            <div key={column} className="flex items-center gap-3">
              <span className="text-xs text-slate-600 w-32 truncate font-mono" title={column}>
                {column}
              </span>
              <div className="flex-1 bg-slate-100 rounded-full h-5 relative overflow-hidden">
                <div
                  className={`h-full transition-all ${
                    percentage >= 80
                      ? 'bg-red-500'
                      : percentage >= 50
                        ? 'bg-orange-500'
                        : percentage >= 20
                          ? 'bg-yellow-500'
                          : 'bg-green-500'
                  }`}
                  style={{ width: `${percentage}%` }}
                ></div>
              </div>
              <span
                className={`text-xs font-semibold px-2 py-1 rounded ${getNullColor(percentage)}`}
              >
                {percentage.toFixed(1)}%
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* MLflow Reference */}
      {summary.experiment_id && (
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
          <h3 className="text-sm font-semibold text-slate-700 mb-2">MLflow Tracking</h3>
          <div className="space-y-1 text-xs font-mono">
            <div className="flex gap-2">
              <span className="text-slate-500">Experiment ID:</span>
              <span className="text-slate-700">{summary.experiment_id}</span>
            </div>
            {summary.config_run_id && (
              <div className="flex gap-2">
                <span className="text-slate-500">Config Run ID:</span>
                <span className="text-slate-700">{summary.config_run_id}</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default DatasetSummary;
