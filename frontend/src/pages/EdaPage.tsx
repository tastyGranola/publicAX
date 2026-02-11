const EdaPage = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Exploratory Data Analysis</h1>
        <p className="text-slate-500 mt-2">Visualize and understand your data</p>
      </div>

      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="text-xl font-semibold text-slate-800 mb-4">EDA Dashboard</h2>
        <p className="text-slate-600">
          This page will provide interactive visualizations including target distribution,
          feature correlations, missing value analysis, and year-wise trends.
        </p>
        <p className="text-slate-500 text-sm mt-4">
          Coming in Phase 2.
        </p>
      </div>
    </div>
  );
};

export default EdaPage;
