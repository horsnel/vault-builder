import { create } from 'zustand';

// App views/routes (SPA state-based routing)
export type AppView =
  | 'landing'
  | 'artist-login'
  | 'artist-signup'
  | 'artist-onboarding'
  | 'artist-dashboard'
  | 'vault-creator'
  | 'vault-editor'
  | 'fan-intelligence'
  | 'artist-settings'
  | 'fan-login'
  | 'fan-signup'
  | 'fan-vault'
  | 'fan-keychain'
  | 'legal-terms'
  | 'legal-privacy'
  | 'legal-dmca'
  | 'legal-fan-terms'
  | 'artist-public';

export type VaultState = 'gate' | 'unlocking' | 'playing' | 'expired';

interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

interface Artist {
  id: string;
  name: string;
  slug: string;
  email: string;
  bio: string;
  avatar: string;
  genre: string;
  glowColor: string;
  socialLinks: string;
  expectedFans: string;
  securityLevel: string;
  createdAt: string;
  updatedAt: string;
}

interface Fan {
  id: string;
  username: string;
  email: string;
  avatar: string;
  createdAt: string;
  updatedAt: string;
}

interface AppState {
  // Navigation
  currentView: AppView;
  viewParams: Record<string, string>;
  navigationHistory: AppView[];

  // Auth state
  artist: Artist | null;
  fan: Fan | null;

  // Vault state (for fan experience)
  vaultState: VaultState;
  currentVault: Record<string, unknown> | null;
  riddleStartTime: number | null;

  // UI state
  isLoading: boolean;
  toasts: Toast[];

  // Glow theming (60-30-10 system)
  glowColor: string;

  // Actions
  navigate: (view: AppView, params?: Record<string, string>) => void;
  goBack: () => void;
  setArtist: (artist: Artist | null) => void;
  setFan: (fan: Fan | null) => void;
  logout: () => void;
  setLoading: (loading: boolean) => void;
  setVaultState: (state: VaultState) => void;
  setCurrentVault: (vault: Record<string, unknown> | null) => void;
  setGlowColor: (color: string) => void;
  addToast: (message: string, type: 'success' | 'error' | 'info') => void;
  removeToast: (id: string) => void;
  clearToasts: () => void;
}

export const useStore = create<AppState>((set, get) => ({
  // Navigation defaults
  currentView: 'landing',
  viewParams: {},
  navigationHistory: [],

  // Auth defaults
  artist: null,
  fan: null,

  // Vault state defaults
  vaultState: 'gate',
  currentVault: null,
  riddleStartTime: null,

  // UI defaults
  isLoading: false,
  toasts: [],

  // Glow theming
  glowColor: '#a855f7',

  // Navigation actions
  navigate: (view, params = {}) => {
    const { currentView, navigationHistory } = get();
    set({
      currentView: view,
      viewParams: params,
      navigationHistory: [...navigationHistory, currentView],
    });
    // Scroll to top on navigation
    if (typeof window !== 'undefined') {
      window.scrollTo(0, 0);
    }
  },

  goBack: () => {
    const { navigationHistory } = get();
    if (navigationHistory.length === 0) {
      set({ currentView: 'landing', viewParams: {} });
      return;
    }
    const previousView = navigationHistory[navigationHistory.length - 1];
    set({
      currentView: previousView,
      viewParams: {},
      navigationHistory: navigationHistory.slice(0, -1),
    });
  },

  // Auth actions
  setArtist: (artist) => {
    set({
      artist,
      glowColor: artist?.glowColor || '#a855f7',
    });
  },

  setFan: (fan) => {
    set({ fan });
  },

  logout: () => {
    set({
      artist: null,
      fan: null,
      currentView: 'landing',
      viewParams: {},
      navigationHistory: [],
      vaultState: 'gate',
      currentVault: null,
      riddleStartTime: null,
    });
    // Clear cookies via API call
    fetch('/api/auth/session', { method: 'DELETE' }).catch(() => {});
  },

  // UI actions
  setLoading: (loading) => {
    set({ isLoading: loading });
  },

  // Vault state actions
  setVaultState: (state) => {
    set({ vaultState: state });
  },

  setCurrentVault: (vault) => {
    set({
      currentVault: vault,
      riddleStartTime: vault ? Date.now() : null,
    });
  },

  setGlowColor: (color) => {
    set({ glowColor: color });
  },

  // Toast actions
  addToast: (message, type) => {
    const id = Math.random().toString(36).substring(2, 9);
    const toast: Toast = { id, message, type };
    set({ toasts: [...get().toasts, toast] });

    // Auto-remove after 4 seconds
    setTimeout(() => {
      get().removeToast(id);
    }, 4000);
  },

  removeToast: (id) => {
    set({ toasts: get().toasts.filter((t) => t.id !== id) });
  },

  clearToasts: () => {
    set({ toasts: [] });
  },
}));
