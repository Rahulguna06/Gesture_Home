import React from 'react';
import { SmartHomeProvider, useSmartHome } from './context/SmartHomeContext';
import { Navbar } from './components/common/Navbar';
import { NotificationToast } from './components/common/NotificationToast';
import { LandingModal } from './components/common/LandingModal';
import { MainDashboardPage } from './components/pages/MainDashboardPage';
import { GestureMappingPage } from './components/pages/GestureMappingPage';
import { AppliancesPage } from './components/pages/AppliancesPage';
import { AnalyticsPage } from './components/pages/AnalyticsPage';
import { CameraSettingsPage } from './components/pages/CameraSettingsPage';
import { MLStudioPage } from './components/pages/MLStudioPage';

const AppContent: React.FC = () => {
  const { activeTab } = useSmartHome();

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-cyan-500 selection:text-white">
      {/* Top Navbar */}
      <Navbar />

      {/* Main Page Body Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        {activeTab === 'dashboard' && <MainDashboardPage />}
        {activeTab === 'gestureControl' && <GestureMappingPage />}
        {activeTab === 'appliances' && <AppliancesPage />}
        {activeTab === 'analytics' && <AnalyticsPage />}
        {activeTab === 'mlStudio' && <MLStudioPage />}
        {activeTab === 'settings' && <CameraSettingsPage />}
      </main>

      {/* Toast Notifications */}
      <NotificationToast />

      {/* Hero Welcome Modal */}
      <LandingModal />

      {/* Footer */}
      <footer className="w-full border-t border-slate-800/80 bg-slate-950 py-4 text-center text-xs text-slate-500 font-mono">
        GestureHome AI • 100% Software-Based AI Smart Home Control • Powered by MediaPipe Hands & React
      </footer>
    </div>
  );
};

export function App() {
  return (
    <SmartHomeProvider>
      <AppContent />
    </SmartHomeProvider>
  );
}

export default App;
