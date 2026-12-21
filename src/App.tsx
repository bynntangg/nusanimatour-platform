import React, { useCallback, useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { AppShell } from './components/AppShell';
import { SplashScreen } from './components/SplashScreen';
import { OnboardingFlow } from './components/OnboardingFlow';
import { HomePage } from './pages/HomePage';
import { ExplorePage } from './pages/ExplorePage';
import { DestinationsPage } from './pages/DestinationsPage';
import { DestinationDetailPage } from './pages/DestinationDetailPage';
import { QrHubPage } from './pages/QrHubPage';
import { QuestPage } from './pages/QuestPage';
import { EventsPage } from './pages/EventsPage';
import { EventDetailPage } from './pages/EventDetailPage';
import { ProfilePage } from './pages/ProfilePage';
import { SettingsPage } from './pages/SettingsPage';
import { HelpPage } from './pages/HelpPage';
import { NotFoundPage } from './pages/NotFoundPage';

export const AppRoutes: React.FC = () => (
  <AppShell>
    <Routes>
      {/* 6 Primary Routes per PRD v2.0 Section 6 & 19.2 */}
      <Route path="/" element={<HomePage />} />
      <Route path="/explore" element={<ExplorePage />} />
      <Route path="/destinasi" element={<DestinationsPage />} />
      <Route path="/destinasi/:slug" element={<DestinationDetailPage />} />
      <Route path="/qr" element={<QrHubPage />} />
      <Route path="/quest" element={<QuestPage />} />
      <Route path="/events" element={<EventsPage />} />
      <Route path="/events/:id" element={<EventDetailPage />} />
      <Route path="/profile" element={<ProfilePage />} />
      <Route path="/pengaturan" element={<SettingsPage />} />
      <Route path="/bantuan" element={<HelpPage />} />

      {/* Backwards-compatible v1 path aliases */}
      <Route path="/misi" element={<Navigate to="/quest" replace />} />
      <Route path="/event" element={<Navigate to="/events" replace />} />
      <Route path="/profil" element={<Navigate to="/profile" replace />} />
      <Route path="/scan" element={<Navigate to="/qr" replace />} />

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  </AppShell>
);

function detectInitialQrDestinationEntry(): boolean {
  if (typeof window === 'undefined') return false;
  const pathname = window.location.pathname;
  if (!pathname.startsWith('/destinasi/')) return false;
  const slugPart = pathname.slice('/destinasi/'.length).replace(/\/+$/, '');
  if (!slugPart) return false;
  const src = new URLSearchParams(window.location.search).get('source');
  return src !== 'map' && src !== 'search' && src !== 'recommendation';
}

const RouteScanObserver: React.FC<{ onLeaveDestination: () => void }> = ({
  onLeaveDestination,
}) => {
  const { pathname } = useLocation();
  useEffect(() => {
    if (!pathname.startsWith('/destinasi/')) {
      onLeaveDestination();
    }
  }, [pathname, onLeaveDestination]);
  return null;
};

export const App: React.FC = () => {
  const [introStage, setIntroStage] = useState<'splash' | 'onboarding' | 'ready'>('splash');
  const [scanSequence, setScanSequence] = useState(1);
  const [qrScanEntry, setQrScanEntry] = useState<boolean>(() => detectInitialQrDestinationEntry());

  const handleLeaveDestination = useCallback(() => {
    setQrScanEntry(false);
  }, []);

  const handleRequestScanIntro = useCallback(() => {
    setQrScanEntry(true);
    setIntroStage('splash');
  }, []);

  return (
    <BrowserRouter>
      <AppProvider
        isIntroReady={introStage === 'ready'}
        scanSequence={scanSequence}
        isQrScanEntry={qrScanEntry}
        onConsumeQrScanEntry={handleLeaveDestination}
        onRequestScanIntro={handleRequestScanIntro}
      >
        <RouteScanObserver onLeaveDestination={handleLeaveDestination} />
        <AppRoutes />
        {introStage === 'splash' && (
          <SplashScreen onComplete={() => setIntroStage('onboarding')} />
        )}
        {introStage === 'onboarding' && (
          <OnboardingFlow
            onFinish={() => {
              setIntroStage('ready');
              setScanSequence((n) => n + 1);
            }}
          />
        )}
      </AppProvider>
    </BrowserRouter>
  );
};

export default App;
