const TrainingPage = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Model Training</h1>
        <p className="text-slate-500 mt-2">Configure and run ML experiments</p>
      </div>

      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="text-xl font-semibold text-slate-800 mb-4">Training Configuration</h2>
        <p className="text-slate-600">
          This page will allow you to select ML models (XGBoost, LightGBM, Random Forest, CatBoost),
          configure hyperparameter search with Optuna, and monitor training progress in real-time.
        </p>
        <p className="text-slate-500 text-sm mt-4">
          Coming in Phase 4.
        </p>
      </div>
    </div>
  );
};

export default TrainingPage;
