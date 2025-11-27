import '@rainbow-me/rainbowkit/styles.css';
import { useEffect, useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { WagmiProvider } from 'wagmi';
import { RainbowKitProvider } from '@rainbow-me/rainbowkit';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'sonner';
import { useAccount } from 'wagmi';
import { toast } from 'sonner';

import { config } from './lib/wagmi';
import { Header } from './components/layout/header';
import { LandingPage } from './pages/landing';
import { DashboardPage } from './pages/dashboard';
import { SubmitPage } from './pages/submit';
import { AdminPage } from './pages/admin';
import { DocsPage } from './pages/docs';
import { initializeFHE, resetFHEInstance } from './lib/fhe';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000, // 1 minute
      refetchOnWindowFocus: false,
    },
  },
});

// Inner component to use wagmi hooks
function AppContent() {
  const { isConnected, address } = useAccount();
  const [isFheInitialized, setIsFheInitialized] = useState(false);

  // Initialize FHE when wallet connects
  useEffect(() => {
    if (isConnected && !isFheInitialized) {
      initializeFHE()
        .then(() => {
          setIsFheInitialized(true);
          console.log('FHE SDK initialized successfully');
        })
        .catch((error) => {
          console.error('Failed to initialize FHE:', error);
          toast.error('Failed to initialize FHE SDK. Please refresh the page.');
        });
    }

    // Reset FHE instance when wallet disconnects
    if (!isConnected && isFheInitialized) {
      resetFHEInstance();
      setIsFheInitialized(false);
    }
  }, [isConnected, isFheInitialized]);

  // Reset FHE when address changes
  useEffect(() => {
    if (address && isFheInitialized) {
      resetFHEInstance();
      setIsFheInitialized(false);
    }
  }, [address]);

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-background">
        <Header />
        <main>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/submit" element={<SubmitPage />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="/docs" element={<DocsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        <Toaster position="top-right" richColors />
      </div>
    </BrowserRouter>
  );
}

function App() {
  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <RainbowKitProvider>
          <AppContent />
        </RainbowKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
}

export default App;
