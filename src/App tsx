import { HashRouter, Routes, Route } from 'react-router-dom';
import PinGate from './auth/PinGate';
import AppShell from './components/layout/AppShell';
import Dashboard from './pages/Dashboard';
import Calendar from './pages/Calendar';
import Properties from './pages/Properties';
import Customers from './pages/Customers';
import Settings from './pages/Settings';

export default function App() {
  return (
    <HashRouter>
      <PinGate>
        <AppShell>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/calendar" element={<Calendar />} />
            <Route path="/properties" element={<Properties />} />
            <Route path="/customers" element={<Customers />} />
            <Route path="/settings" element={<Settings />} />
          </Routes>
        </AppShell>
      </PinGate>
    </HashRouter>
  );
}
