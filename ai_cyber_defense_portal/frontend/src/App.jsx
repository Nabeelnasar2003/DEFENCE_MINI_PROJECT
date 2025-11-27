import { Routes, Route } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import DashboardFamily from './pages/Dashboardfamily';
import AnalystDashboard from './pages/AnalystDashboard';
import Officerdashboard from './pages/Officerdashboard';

export default function App() {
  return (
    <Routes>
      {/* Login */}
      <Route path="/" element={<Login />} />
      <Route path="/login" element={<Login />} />

      {/* Register */}
      <Route path="/register" element={<Register />} />

      {/* Dashboards */}
      <Route path="/dashboard/family" element={<DashboardFamily />} />
      <Route path="/dashboard/analyst" element={<AnalystDashboard />} />
      <Route path="/dashboard/officer" element={<Officerdashboard />} />
    </Routes>
  );
}
