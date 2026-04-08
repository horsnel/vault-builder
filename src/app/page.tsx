'use client';

import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '@/lib/store';
import { Toaster } from '@/components/ui/sonner';

// View components
import LandingPage from '@/components/vault/LandingPage';
import FanVault from '@/components/vault/FanVault';
import ArtistAuth from '@/components/auth/ArtistAuth';
import FanAuth from '@/components/auth/FanAuth';
import ArtistOnboarding from '@/components/onboarding/ArtistOnboarding';
import ArtistDashboard from '@/components/artist/ArtistDashboard';
import VaultCreator from '@/components/artist/VaultCreator';
import VaultEditor from '@/components/artist/VaultEditor';
import FanIntelligence from '@/components/artist/FanIntelligence';
import ArtistSettings from '@/components/artist/ArtistSettings';
import FanKeychain from '@/components/fan/FanKeychain';
import LegalPages from '@/components/legal/LegalPages';

const pageVariants = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -12 },
};

export default function Home() {
  const currentView = useStore((s) => s.currentView);
  const glowColor = useStore((s) => s.glowColor);
  const setArtist = useStore((s) => s.setArtist);
  const setFan = useStore((s) => s.setFan);
  const setGlowColor = useStore((s) => s.setGlowColor);
  const setVaultState = useStore((s) => s.setVaultState);

  // Check for existing session on mount
  useEffect(() => {
    const checkSession = async () => {
      try {
        const res = await fetch('/api/auth/session');
        const data = await res.json();

        if (data.success) {
          if (data.artist) {
            setArtist(data.artist);
            setGlowColor(data.artist.glowColor || '#a855f7');
          }
          if (data.fan) {
            setFan(data.fan);
          }
        }
      } catch {
        // No session — stay on landing
      }
    };
    checkSession();
  }, [setArtist, setFan, setGlowColor]);

  // Reset vault state when navigating away from fan-vault
  useEffect(() => {
    if (currentView !== 'fan-vault') {
      setVaultState('gate');
    }
  }, [currentView, setVaultState]);

  const renderView = () => {
    switch (currentView) {
      case 'landing':
        return <LandingPage />;
      case 'artist-login':
        return <ArtistAuth mode="login" />;
      case 'artist-signup':
        return <ArtistAuth mode="signup" />;
      case 'artist-onboarding':
        return <ArtistOnboarding />;
      case 'artist-dashboard':
        return <ArtistDashboard />;
      case 'vault-creator':
        return <VaultCreator />;
      case 'vault-editor':
        return <VaultEditor />;
      case 'fan-intelligence':
        return <FanIntelligence />;
      case 'artist-settings':
        return <ArtistSettings />;
      case 'fan-login':
        return <FanAuth mode="login" />;
      case 'fan-signup':
        return <FanAuth mode="signup" />;
      case 'fan-vault':
        return <FanVault />;
      case 'fan-keychain':
        return <FanKeychain />;
      case 'legal-terms':
        return <LegalPages page="terms" />;
      case 'legal-privacy':
        return <LegalPages page="privacy" />;
      case 'legal-dmca':
        return <LegalPages page="dmca" />;
      case 'legal-fan-terms':
        return <LegalPages page="fan-terms" />;
      case 'artist-public':
        return <LandingPage />; // Placeholder
      default:
        return <LandingPage />;
    }
  };

  return (
    <div
      className="min-h-screen bg-[#0a0a0b] text-zinc-200"
      style={{
        '--vault-accent-10': glowColor,
      } as React.CSSProperties}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={currentView}
          variants={pageVariants}
          initial="initial"
          animate="animate"
          exit="exit"
          transition={{ duration: 0.3, ease: 'easeInOut' }}
        >
          {renderView()}
        </motion.div>
      </AnimatePresence>

      {/* Toast notifications */}
      <div className="fixed bottom-4 right-4 z-[100]" id="toast-container" />
    </div>
  );
}
