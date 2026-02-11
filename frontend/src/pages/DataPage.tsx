const DataPage = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Data Pipeline</h1>
        <p className="text-slate-500 mt-2">Load and configure your dataset</p>
      </div>

      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="text-xl font-semibold text-slate-800 mb-4">Dataset Configuration</h2>
        <p className="text-slate-600">
          This page will allow you to load Korea Community Health Survey data, configure
          preprocessing parameters, select feature groups, and set up train/test splits.
        </p>
        <p className="text-slate-500 text-sm mt-4">
          Full implementation coming in Plan 04.
        </p>
      </div>
    </div>
  );
};

export default DataPage;
