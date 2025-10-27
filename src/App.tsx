import { Routes, Route } from 'react-router-dom';
import HomePage from './pages/HomePage';
import GamePlayPage from './pages/GamePlayPage';

function App() {
  return (
    <div className="min-h-screen bg-gray-900">
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/game/:gameId" element={<GamePlayPage />} />
      </Routes>
    </div>
  );
}

export default App;
