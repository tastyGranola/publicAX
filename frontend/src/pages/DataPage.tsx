import { useDataPipeline } from '../hooks/useDataPipeline';
import YearSelector from '../components/data/YearSelector';
import ConfigPanel from '../components/data/ConfigPanel';
import DatasetSummary from '../components/data/DatasetSummary';

const DataPage = () => {
  const {
    datasetId,
    isConfigured,
    loadDataset,
    isLoading,
    loadError,
    loadData,
    configureDataset,
    isConfiguring,
    configError,
    configData,
    summary,
    isSummaryLoading,
    summaryError,
    prefixes,
    refetchSummary,
  } = useDataPipeline();

  const handleLoadDataset = (years: number[]) => {
    loadDataset({ years });
  };

  const handleConfigure = (config: any) => {
    configureDataset(config);
  };

  // Refetch summary after configuration completes
  if (isConfigured && !isSummaryLoading && !summary) {
    refetchSummary();
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Data Pipeline</h1>
        <p className="text-slate-500 mt-2">
          Load and configure your Korea Community Health Survey dataset
        </p>
      </div>

      {/* Step Indicators */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <div
            className={`
            w-8 h-8 rounded-full flex items-center justify-center font-semibold text-sm
            ${datasetId ? 'bg-green-500 text-white' : 'bg-blue-600 text-white'}
          `}
          >
            {datasetId ? '✓' : '1'}
          </div>
          <span className={`text-sm font-medium ${datasetId ? 'text-slate-700' : 'text-blue-600'}`}>
            Load Data
          </span>
        </div>

        <div className="flex-1 h-0.5 bg-slate-200">
          <div
            className={`h-full transition-all ${datasetId ? 'bg-green-500' : 'bg-slate-200'}`}
          ></div>
        </div>

        <div className="flex items-center gap-2">
          <div
            className={`
            w-8 h-8 rounded-full flex items-center justify-center font-semibold text-sm
            ${
              isConfigured
                ? 'bg-green-500 text-white'
                : datasetId
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-300 text-slate-500'
            }
          `}
          >
            {isConfigured ? '✓' : '2'}
          </div>
          <span
            className={`text-sm font-medium ${
              isConfigured ? 'text-slate-700' : datasetId ? 'text-blue-600' : 'text-slate-400'
            }`}
          >
            Configure
          </span>
        </div>

        <div className="flex-1 h-0.5 bg-slate-200">
          <div
            className={`h-full transition-all ${isConfigured ? 'bg-green-500' : 'bg-slate-200'}`}
          ></div>
        </div>

        <div className="flex items-center gap-2">
          <div
            className={`
            w-8 h-8 rounded-full flex items-center justify-center font-semibold text-sm
            ${isConfigured ? 'bg-blue-600 text-white' : 'bg-slate-300 text-slate-500'}
          `}
          >
            3
          </div>
          <span
            className={`text-sm font-medium ${isConfigured ? 'text-blue-600' : 'text-slate-400'}`}
          >
            Summary
          </span>
        </div>
      </div>

      {/* Step 1: Year Selection */}
      <YearSelector
        onLoad={handleLoadDataset}
        isLoading={isLoading}
        loadData={loadData}
        error={loadError}
      />

      {/* Step 2: Configuration (only show after data is loaded) */}
      {datasetId && loadData && (
        <ConfigPanel
          columnNames={loadData.column_names}
          prefixes={prefixes}
          onConfigure={handleConfigure}
          isConfiguring={isConfiguring}
          configData={configData}
          error={configError}
        />
      )}

      {/* Step 3: Summary (only show after configuration) */}
      {isConfigured && summary && (
        <DatasetSummary summary={summary} isLoading={isSummaryLoading} />
      )}

      {/* Summary error */}
      {summaryError && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center gap-2">
            <svg
              className="w-5 h-5 text-red-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <div>
              <p className="text-red-800 font-medium">Failed to load summary</p>
              <p className="text-red-700 text-sm">{summaryError.message}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DataPage;
