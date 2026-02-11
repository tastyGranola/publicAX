import { useState } from 'react';
import type { DataLoadResponse } from '../../types/api';

interface YearSelectorProps {
  onLoad: (years: number[]) => void;
  isLoading: boolean;
  loadData?: DataLoadResponse;
  error?: Error | null;
}

const AVAILABLE_YEARS = [2017, 2018, 2019, 2020, 2023];

const YearSelector = ({ onLoad, isLoading, loadData, error }: YearSelectorProps) => {
  const [selectedYears, setSelectedYears] = useState<number[]>([]);

  const handleYearToggle = (year: number) => {
    setSelectedYears((prev) =>
      prev.includes(year) ? prev.filter((y) => y !== year) : [...prev, year].sort()
    );
  };

  const handleSelectAll = () => {
    setSelectedYears([...AVAILABLE_YEARS]);
  };

  const handleClear = () => {
    setSelectedYears([]);
  };

  const handleLoadDataset = () => {
    if (selectedYears.length > 0) {
      onLoad(selectedYears);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm p-6 space-y-4">
      <div>
        <h2 className="text-xl font-semibold text-slate-800 mb-2">Step 1: Select Years</h2>
        <p className="text-slate-600 text-sm">
          Choose which years of Korea Community Health Survey data to load
        </p>
      </div>

      {/* Year checkboxes */}
      <div className="space-y-2">
        <div className="flex items-center gap-2 mb-3">
          <button
            onClick={handleSelectAll}
            disabled={isLoading}
            className="text-sm text-blue-600 hover:text-blue-700 disabled:text-slate-400"
          >
            Select All
          </button>
          <span className="text-slate-300">|</span>
          <button
            onClick={handleClear}
            disabled={isLoading}
            className="text-sm text-slate-600 hover:text-slate-700 disabled:text-slate-400"
          >
            Clear
          </button>
        </div>

        <div className="grid grid-cols-5 gap-3">
          {AVAILABLE_YEARS.map((year) => (
            <label
              key={year}
              className={`
                flex items-center gap-2 p-3 rounded-lg border-2 cursor-pointer transition-all
                ${
                  selectedYears.includes(year)
                    ? 'border-blue-600 bg-blue-50'
                    : 'border-slate-200 hover:border-slate-300'
                }
                ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}
              `}
            >
              <input
                type="checkbox"
                checked={selectedYears.includes(year)}
                onChange={() => handleYearToggle(year)}
                disabled={isLoading}
                className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
              />
              <span className="font-medium text-slate-700">{year}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Load button */}
      <div className="pt-2">
        <button
          onClick={handleLoadDataset}
          disabled={selectedYears.length === 0 || isLoading}
          className="
            w-full bg-blue-600 text-white px-6 py-3 rounded-lg font-medium
            hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed
            transition-colors flex items-center justify-center gap-2
          "
        >
          {isLoading ? (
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
              Loading dataset...
            </>
          ) : (
            'Load Dataset'
          )}
        </button>
      </div>

      {/* Success message */}
      {loadData && !isLoading && (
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
            <div>
              <p className="text-green-800 font-medium">Dataset loaded successfully</p>
              <p className="text-green-700 text-sm">
                {loadData.rows.toLocaleString()} rows × {loadData.columns} columns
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
              <p className="text-red-800 font-medium">Failed to load dataset</p>
              <p className="text-red-700 text-sm">{error.message}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default YearSelector;
