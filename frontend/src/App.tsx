import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';
import Login from './pages/Login';
import Home from './pages/Home';
import { apiService } from './services/api';

function App() {
  const location = useLocation();
  const [isAuthenticated, setIsAuthenticated] = useState(
    () => !!apiService.getToken(),
  );

  // Re-evaluate authentication when location changes
  useEffect(() => {
    setIsAuthenticated(!!apiService.getToken());
  }, [location.pathname]);

  return (
    <Routes>
      <Route
        path="/login"
        element={isAuthenticated ? <Navigate to="/" replace /> : <Login />}
      />
      <Route
        path="/"
        element={isAuthenticated ? <Home /> : <Navigate to="/login" replace />}
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
