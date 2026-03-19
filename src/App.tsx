import { HashRouter, Routes, Route } from 'react-router-dom';
import { Layout } from '@/components/Layout';
import DashboardOverview from '@/pages/DashboardOverview';
import AdminPage from '@/pages/AdminPage';
import TeilnehmerregistrierungPage from '@/pages/TeilnehmerregistrierungPage';
import PitchPraesentationPage from '@/pages/PitchPraesentationPage';
import TeambildungPage from '@/pages/TeambildungPage';
import ProjektabgabePage from '@/pages/ProjektabgabePage';
import ProjektregistrierungPage from '@/pages/ProjektregistrierungPage';
import ProjektdefinitionPage from '@/pages/ProjektdefinitionPage';
import KurzregistrierungPage from '@/pages/KurzregistrierungPage';

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<DashboardOverview />} />
          <Route path="teilnehmerregistrierung" element={<TeilnehmerregistrierungPage />} />
          <Route path="pitch-praesentation" element={<PitchPraesentationPage />} />
          <Route path="teambildung" element={<TeambildungPage />} />
          <Route path="projektabgabe" element={<ProjektabgabePage />} />
          <Route path="projektregistrierung" element={<ProjektregistrierungPage />} />
          <Route path="projektdefinition" element={<ProjektdefinitionPage />} />
          <Route path="kurzregistrierung" element={<KurzregistrierungPage />} />
          <Route path="admin" element={<AdminPage />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}