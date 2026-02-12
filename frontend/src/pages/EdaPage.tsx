import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useDataPipelineContext } from '../contexts/DataPipelineContext';
import { getColumnPrefixes } from '../api/endpoints';
import MissingDataTab from '../components/eda/MissingDataTab';
import DistributionsTab from '../components/eda/DistributionsTab';
import CorrelationsTab from '../components/eda/CorrelationsTab';
import FeatureGroupsTab from '../components/eda/FeatureGroupsTab';

const tabs = ['Missing Data', 'Distributions', 'Correlations', 'Feature Groups'];

const EdaPage = () => {
  const { datasetId, isConfigured, configData } = useDataPipelineContext();
  const [activeTab, setActiveTab] = useState(0);

  // Fetch feature groups (column prefixes)
  const { data: featureGroups } = useQuery({
    queryKey: ['prefixes', datasetId],
    queryFn: () => getColumnPrefixes(datasetId!),
    enabled: !!datasetId,
  });

  if (!datasetId || !isConfigured) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Exploratory Data Analysis</h1>
          <p className="text-slate-500 mt-2">Visualize and understand your data</p>
        </div>

        <div className="bg-amber-50 border border-amber-200 rounded-lg p-6">
          <h2 className="text-lg font-semibold text-amber-900 mb-2">No Dataset Configured</h2>
          <p className="text-amber-800">
            Please load and configure a dataset in the <strong>Data Pipeline</strong> page first.
          </p>
          <p className="text-amber-700 text-sm mt-2">
            You need to complete all three steps: Load Dataset → Configure → View Summary
          </p>
        </div>
      </div>
    );
  }

  const targetColumn = configData?.target_column || 'dia_04z1';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Exploratory Data Analysis</h1>
        <p className="text-slate-500 mt-2">
          Dataset: <span className="font-medium text-slate-700">{configData?.columns_after || 0}</span> features,
          <span className="font-medium text-slate-700 ml-1">{configData?.rows?.toLocaleString() || 0}</span> rows
        </p>
      </div>

      {/* Tab bar */}
      <div className="border-b border-slate-200">
        <nav className="flex space-x-8" aria-label="EDA tabs">
          {tabs.map((tab, i) => (
            <button
              key={tab}
              onClick={() => setActiveTab(i)}
              className={`
                py-3 px-1 border-b-2 font-medium text-sm transition-colors
                ${activeTab === i
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
                }
              `}
            >
              {tab}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab panels - only render active */}
      <div>
        {activeTab === 0 && <MissingDataTab datasetId={datasetId} featureGroups={featureGroups || {}} />}
        {activeTab === 1 && <DistributionsTab datasetId={datasetId} targetColumn={targetColumn} />}
        {activeTab === 2 && (
          <CorrelationsTab
            datasetId={datasetId}
            targetColumn={targetColumn}
            featureGroups={featureGroups || {}}
          />
        )}
        {activeTab === 3 && (
          <FeatureGroupsTab
            datasetId={datasetId}
            targetColumn={targetColumn}
            featureGroups={featureGroups || {}}
          />
        )}
      </div>
    </div>
  );
};

export default EdaPage;
