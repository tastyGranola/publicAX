import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import DataPage from './pages/DataPage';
import EdaPage from './pages/EdaPage';
import TrainingPage from './pages/TrainingPage';
import ResultsPage from './pages/ResultsPage';

function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Navigate to="/data" replace />} />
        <Route path="data" element={<DataPage />} />
        <Route path="eda" element={<EdaPage />} />
        <Route path="training" element={<TrainingPage />} />
        <Route path="results" element={<ResultsPage />} />
      </Route>
    </Routes>
  );
}

export default App;
