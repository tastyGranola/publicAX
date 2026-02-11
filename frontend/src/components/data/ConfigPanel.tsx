import { useState, useEffect } from 'react';
import type { DataConfigRequest, DataConfigResponse } from '../../types/api';

interface ConfigPanelProps {
  columnNames: string[];
  prefixes?: Record<string, number>;
  onConfigure: (config: DataConfigRequest) => void;
  isConfiguring: boolean;
  configData?: DataConfigResponse;
  error?: Error | null;
}

const ConfigPanel = ({
  columnNames,
  prefixes,
  onConfigure,
  isConfiguring,
  configData,
  error,
}: ConfigPanelProps) => {
  const [targetColumn, setTargetColumn] = useState('dia_04z1');
  const [nullThreshold, setNullThreshold] = useState(50);
  const [selectedGroups, setSelectedGroups] = useState<string[]>([]);
  const [splitType, setSplitType] = useState<'random' | 'temporal'>('random');
  const [splitRatio, setSplitRatio] = useState(0.8);
  const [randomSeed, setRandomSeed] = useState(42);

  // Initialize target column if dia_04z1 exists
  useEffect(() => {
    if (columnNames.includes('dia_04z1')) {
      setTargetColumn('dia_04z1');
    } else if (columnNames.length > 0) {
      setTargetColumn(columnNames[0]);
    }
  }, [columnNames]);

  const handleGroupToggle = (prefix: string) => {
    setSelectedGroups((prev) =>
      prev.includes(prefix) ? prev.filter((p) => p !== prefix) : [...prev, prefix]
    );
  };

  const handleSelectAllGroups = () => {
    setSelectedGroups(prefixes ? Object.keys(prefixes) : []);
  };

  const handleClearGroups = () => {
    setSelectedGroups([]);
  };

  const handleApplyConfig = () => {
    const config: DataConfigRequest = {
      target_column: targetColumn,
      null_threshold: nullThreshold / 100, // Convert percentage to decimal
      feature_groups: selectedGroups.length > 0 ? selectedGroups : undefined,
      split_type: splitType,
      split_ratio: splitRatio,
      random_seed: randomSeed,
    };
    onConfigure(config);
  };

  return (
    <div className="bg-white rounded-lg shadow-sm p-6 space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-slate-800 mb-2">Step 2: Configure Dataset</h2>
        <p className="text-slate-600 text-sm">
          Set preprocessing parameters and feature selection
        </p>
      </div>

      {/* Target Variable */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-slate-700">Target Variable</label>
        <select
          value={targetColumn}
          onChange={(e) => setTargetColumn(e.target.value)}
          disabled={isConfiguring}
          className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        >
          {columnNames.map((col) => (
            <option key={col} value={col}>
              {col}
            </option>
          ))}
        </select>
      </div>

      {/* NULL Threshold */}
      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <label className="block text-sm font-medium text-slate-700">NULL Threshold</label>
          <span className="text-sm font-semibold text-blue-600">{nullThreshold}%</span>
        </div>
        <input
          type="range"
          min="0"
          max="100"
          step="5"
          value={nullThreshold}
          onChange={(e) => setNullThreshold(Number(e.target.value))}
          disabled={isConfiguring}
          className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
        />
        <p className="text-xs text-slate-500">
          Columns with more than {nullThreshold}% null values will be dropped
        </p>
      </div>

      {/* Feature Groups */}
      {prefixes && Object.keys(prefixes).length > 0 && (
        <div className="space-y-2">
          <label className="block text-sm font-medium text-slate-700">
            Feature Groups (Optional)
          </label>
          <p className="text-xs text-slate-500 mb-2">
            Select specific feature groups to include, or leave empty to use all
          </p>

          <div className="flex items-center gap-2 mb-3">
            <button
              onClick={handleSelectAllGroups}
              disabled={isConfiguring}
              className="text-sm text-blue-600 hover:text-blue-700 disabled:text-slate-400"
            >
              Select All
            </button>
            <span className="text-slate-300">|</span>
            <button
              onClick={handleClearGroups}
              disabled={isConfiguring}
              className="text-sm text-slate-600 hover:text-slate-700 disabled:text-slate-400"
            >
              Clear
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2 max-h-48 overflow-y-auto border border-slate-200 rounded-lg p-3">
            {Object.entries(prefixes)
              .sort((a, b) => b[1] - a[1])
              .map(([prefix, count]) => (
                <label
                  key={prefix}
                  className={`
                    flex items-center gap-2 p-2 rounded cursor-pointer transition-colors
                    ${selectedGroups.includes(prefix) ? 'bg-blue-50' : 'hover:bg-slate-50'}
                    ${isConfiguring ? 'opacity-50 cursor-not-allowed' : ''}
                  `}
                >
                  <input
                    type="checkbox"
                    checked={selectedGroups.includes(prefix)}
                    onChange={() => handleGroupToggle(prefix)}
                    disabled={isConfiguring}
                    className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                  />
                  <span className="text-sm text-slate-700 flex-1">{prefix}</span>
                  <span className="text-xs text-slate-500 font-medium">{count}</span>
                </label>
              ))}
          </div>
        </div>
      )}

      {/* Train/Test Split */}
      <div className="space-y-3">
        <label className="block text-sm font-medium text-slate-700">Train/Test Split</label>

        <div className="flex gap-4">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              value="random"
              checked={splitType === 'random'}
              onChange={(e) => setSplitType(e.target.value as 'random')}
              disabled={isConfiguring}
              className="w-4 h-4 text-blue-600 focus:ring-blue-500"
            />
            <span className="text-sm text-slate-700">Random Split</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              value="temporal"
              checked={splitType === 'temporal'}
              onChange={(e) => setSplitType(e.target.value as 'temporal')}
              disabled={isConfiguring}
              className="w-4 h-4 text-blue-600 focus:ring-blue-500"
            />
            <span className="text-sm text-slate-700">Temporal Split</span>
          </label>
        </div>

        {splitType === 'random' && (
          <div className="space-y-2 pl-6">
            <div className="flex items-center gap-4">
              <label className="text-sm text-slate-600">Train Ratio:</label>
              <input
                type="number"
                min="0.5"
                max="0.9"
                step="0.05"
                value={splitRatio}
                onChange={(e) => setSplitRatio(Number(e.target.value))}
                disabled={isConfiguring}
                className="w-20 px-2 py-1 border border-slate-300 rounded text-sm"
              />
            </div>
            <div className="flex items-center gap-4">
              <label className="text-sm text-slate-600">Random Seed:</label>
              <input
                type="number"
                value={randomSeed}
                onChange={(e) => setRandomSeed(Number(e.target.value))}
                disabled={isConfiguring}
                className="w-24 px-2 py-1 border border-slate-300 rounded text-sm"
              />
            </div>
          </div>
        )}
      </div>

      {/* Apply Button */}
      <div className="pt-2">
        <button
          onClick={handleApplyConfig}
          disabled={isConfiguring}
          className="
            w-full bg-blue-600 text-white px-6 py-3 rounded-lg font-medium
            hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed
            transition-colors flex items-center justify-center gap-2
          "
        >
          {isConfiguring ? (
            <>
              <svg
                className="animate-spin h-5 w-5 text-white"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                ></circle>
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                ></path>
              </svg>
              Applying configuration...
            </>
          ) : (
            'Apply Configuration'
          )}
        </button>
      </div>

      {/* Success message */}
      {configData && !isConfiguring && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center gap-2">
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
            <div className="flex-1">
              <p className="text-green-800 font-medium">Configuration applied</p>
              <p className="text-green-700 text-sm">
                {configData.feature_count} features selected ({configData.columns_before} →{' '}
                {configData.columns_after} columns)
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Error message */}
      {error && (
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
              <p className="text-red-800 font-medium">Configuration failed</p>
              <p className="text-red-700 text-sm">{error.message}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ConfigPanel;
