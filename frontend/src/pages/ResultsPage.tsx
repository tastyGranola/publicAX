const ResultsPage = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Experiment Results</h1>
        <p className="text-slate-500 mt-2">Browse and compare ML experiments</p>
      </div>

      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="text-xl font-semibold text-slate-800 mb-4">MLflow Experiment Browser</h2>
        <p className="text-slate-600">
          This page will display all tracked experiments from MLflow, with sortable/filterable
          metrics, parameter comparisons, and links to feature importance analysis.
        </p>
        <p className="text-slate-500 text-sm mt-4">
          Coming in Phase 7.
        </p>
      </div>
    </div>
  );
};

export default ResultsPage;
