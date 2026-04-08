'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  Plus,
  Settings,
  LogOut,
  Lock,
  Unlock,
  Eye,
  Trash2,
  Edit3,
  Activity,
  Users,
  ShieldAlert,
  Zap,
  BarChart3,
  Menu,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { useStore } from '@/lib/store';
import { toast } from 'sonner';

interface DashboardStats {
  totalVaults: number;
  activeVaults: number;
  totalListeners: number;
  totalUnlocks: number;
  totalLeakAttempts: number;
  vaultBreakdown: { draft: number; live: number; expired: number };
  recentUnlocks: Array<{
    id: string;
    fan: { id: string; username: string; avatar: string };
    vault: { id: string; title: string; coverArt: string };
    solvedAt: string;
  }>;
  vaultStats: Array<{
    id: string;
    title: string;
    status: string;
    unlockCount: number;
    leakAttempts: number;
    createdAt: string;
    expiresAt: string | null;
  }>;
}

interface VaultItem {
  id: string;
  title: string;
  status: string;
  unlockCount: number;
  listenCount: number;
  leakAttempts: number;
  createdAt: string;
  expiresAt: string | null;
  coverArt: string;
  glowColor: string;
  gateType: string;
}

function timeAgo(dateStr: string): string {
  const seconds = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);
  if (seconds < 60) return 'just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export default function ArtistDashboard() {
  const navigate = useStore((s) => s.navigate);
  const artist = useStore((s) => s.artist);
  const glowColor = useStore((s) => s.glowColor);
  const logout = useStore((s) => s.logout);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [vaults, setVaults] = useState<VaultItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const fetchDashboard = useCallback(async () => {
    try {
      const [statsRes, vaultsRes] = await Promise.all([
        fetch('/api/stats'),
        fetch('/api/vaults'),
      ]);

      if (statsRes.ok) {
        const statsData = await statsRes.json();
        if (statsData.success) setStats(statsData.stats);
      }

      if (vaultsRes.ok) {
        const vaultsData = await vaultsRes.json();
        if (vaultsData.success) setVaults(vaultsData.vaults);
      }
    } catch {
      toast.error('Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!artist) {
      navigate('artist-login');
      return;
    }
    fetchDashboard();
  }, [artist, navigate, fetchDashboard]);

  const handleDeleteVault = async (vaultId: string) => {
    if (!confirm('Are you sure you want to delete this draft vault?')) return;
    try {
      const res = await fetch(`/api/vaults/${vaultId}`, { method: 'DELETE' });
      if (res.ok) {
        toast.success('Vault deleted');
        fetchDashboard();
      } else {
        const data = await res.json();
        toast.error(data.message || 'Failed to delete');
      }
    } catch {
      toast.error('Failed to delete vault');
    }
  };

  const statusVariant = (status: string) => {
    switch (status) {
      case 'live': return 'default';
      case 'draft': return 'secondary';
      case 'expired': return 'destructive';
      default: return 'secondary';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0b] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-purple-500/30 border-t-purple-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0b]">
      {/* Top Bar */}
      <header className="sticky top-0 z-50 bg-[#0a0a0b]/80 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* Mobile menu toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="sm:hidden text-zinc-400 hover:text-white"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: glowColor + '20', boxShadow: `0 0 10px ${glowColor}30` }}>
              <Lock className="w-4 h-4" style={{ color: glowColor }} />
            </div>
            <span className="text-lg font-bold text-white">{artist?.name}</span>
            <Badge variant="outline" className="border-white/10 text-zinc-400 text-xs">{artist?.genre || 'No Genre'}</Badge>
          </div>

          <div className="flex items-center gap-2">
            <Button
              onClick={() => navigate('vault-creator')}
              className="h-9 px-4 text-sm bg-purple-600 hover:bg-purple-500 text-white glow-button border-0"
            >
              <Plus className="w-4 h-4 mr-1" />
              <span className="hidden sm:inline">New Vault</span>
            </Button>
            <Button variant="ghost" size="icon" onClick={() => navigate('artist-settings')} className="text-zinc-400 hover:text-white">
              <Settings className="w-5 h-5" />
            </Button>
            <Button variant="ghost" size="icon" onClick={logout} className="text-zinc-400 hover:text-red-400">
              <LogOut className="w-5 h-5" />
            </Button>
          </div>
        </div>

        {/* Mobile nav */}
        {mobileMenuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            className="sm:hidden border-t border-white/5 bg-[#0a0a0b]/95 backdrop-blur-xl overflow-hidden"
          >
            <div className="p-4 space-y-2">
              {[
                { label: 'Dashboard', icon: BarChart3, view: 'artist-dashboard' as const },
                { label: 'Fan Intelligence', icon: Users, view: 'fan-intelligence' as const },
                { label: 'Settings', icon: Settings, view: 'artist-settings' as const },
              ].map((item) => (
                <button
                  key={item.view}
                  onClick={() => { navigate(item.view); setMobileMenuOpen(false); }}
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-zinc-300 hover:bg-white/5 hover:text-white transition-colors"
                >
                  <item.icon className="w-4 h-4" />
                  {item.label}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Active Drops', value: stats?.activeVaults ?? 0, color: '#10b981', icon: Zap },
            { label: 'Total Unlocks', value: stats?.totalUnlocks ?? 0, color: '#a855f7', icon: Unlock },
            { label: 'Active Listeners', value: stats?.totalListeners ?? 0, color: '#06b6d4', icon: Users },
            { label: 'Leak Attempts Blocked', value: stats?.totalLeakAttempts ?? 0, color: '#ef4444', icon: ShieldAlert },
          ].map((stat) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-xl border border-white/5 bg-[#1a1a1e] p-4 sm:p-6"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs text-zinc-500 uppercase tracking-wider">{stat.label}</span>
                <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: stat.color + '15' }}>
                  <stat.icon className="w-4 h-4" style={{ color: stat.color }} />
                </div>
              </div>
              <p className="text-2xl sm:text-3xl font-bold text-white" style={{ textShadow: `0 0 20px ${stat.color}40` }}>
                {stat.value.toLocaleString()}
              </p>
            </motion.div>
          ))}
        </div>

        {/* Content grid */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Vaults Table */}
          <div className="lg:col-span-2">
            <div className="rounded-xl border border-white/5 bg-[#1a1a1e] overflow-hidden">
              <div className="px-6 py-4 border-b border-white/5 flex items-center justify-between">
                <h2 className="text-lg font-semibold text-white">Your Vaults</h2>
                <span className="text-sm text-zinc-500">{vaults.length} total</span>
              </div>

              {vaults.length === 0 ? (
                <div className="p-12 text-center">
                  <Lock className="w-12 h-12 text-zinc-600 mx-auto mb-3" />
                  <p className="text-zinc-400 mb-4">No vaults yet. Create your first drop!</p>
                  <Button
                    onClick={() => navigate('vault-creator')}
                    className="bg-purple-600 hover:bg-purple-500 text-white border-0"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Create Vault
                  </Button>
                </div>
              ) : (
                <div className="divide-y divide-white/5 vault-scroll max-h-[500px] overflow-y-auto">
                  {vaults.map((vault, i) => (
                    <motion.div
                      key={vault.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05 }}
                      className="px-6 py-4 flex items-center gap-4 hover:bg-white/[0.02] transition-colors"
                    >
                      {/* Cover art or placeholder */}
                      <div
                        className="w-10 h-10 rounded-lg flex-shrink-0 flex items-center justify-center"
                        style={{
                          backgroundColor: vault.coverArt ? 'transparent' : vault.glowColor + '20',
                          borderLeft: `3px solid ${vault.glowColor}`,
                          backgroundImage: vault.coverArt ? `url(${vault.coverArt})` : 'none',
                          backgroundSize: 'cover',
                          backgroundPosition: 'center',
                        }}
                      >
                        {!vault.coverArt && <Activity className="w-4 h-4" style={{ color: vault.glowColor }} />}
                      </div>

                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-white truncate">{vault.title}</p>
                        <p className="text-xs text-zinc-500">
                          {new Date(vault.createdAt).toLocaleDateString()}
                          {vault.gateType === 'riddle' ? ' · Riddle' : vault.gateType === 'timed' ? ' · Timed' : ' · Open'}
                        </p>
                      </div>

                      <Badge variant={statusVariant(vault.status) as 'default' | 'secondary' | 'destructive'} className="text-xs flex-shrink-0">
                        {vault.status}
                      </Badge>

                      <div className="hidden sm:flex items-center gap-3 text-xs text-zinc-400 flex-shrink-0">
                        <span className="flex items-center gap-1">
                          <Unlock className="w-3 h-3" />
                          {vault.unlockCount}
                        </span>
                        <span className="flex items-center gap-1">
                          <ShieldAlert className="w-3 h-3 text-red-400" />
                          {vault.leakAttempts}
                        </span>
                      </div>

                      <div className="flex items-center gap-1 flex-shrink-0">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-zinc-500 hover:text-white"
                          onClick={() => navigate('vault-editor', { vaultId: vault.id })}
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </Button>
                        {vault.status === 'draft' && (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-zinc-500 hover:text-red-400"
                            onClick={() => handleDeleteVault(vault.id)}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        )}
                        {(vault.status === 'live' || vault.status === 'expired') && (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-zinc-500 hover:text-white"
                            onClick={() => navigate('fan-vault', { vaultId: vault.id })}
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </Button>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Recent Activity */}
          <div>
            <div className="rounded-xl border border-white/5 bg-[#1a1a1e] overflow-hidden">
              <div className="px-6 py-4 border-b border-white/5">
                <h2 className="text-lg font-semibold text-white">Recent Unlocks</h2>
              </div>

              {(!stats?.recentUnlocks || stats.recentUnlocks.length === 0) ? (
                <div className="p-8 text-center text-zinc-500 text-sm">
                  No unlocks yet. Go live to start seeing activity!
                </div>
              ) : (
                <div className="divide-y divide-white/5 vault-scroll max-h-[500px] overflow-y-auto">
                  {stats.recentUnlocks.slice(0, 5).map((unlock, i) => (
                    <motion.div
                      key={unlock.id}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05 }}
                      className="px-6 py-3"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-purple-500/20 flex items-center justify-center text-xs font-bold text-purple-400">
                          {unlock.fan.username.charAt(0).toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-white truncate">{unlock.fan.username}</p>
                          <p className="text-xs text-zinc-500 truncate">{unlock.vault.title}</p>
                        </div>
                        <span className="text-xs text-zinc-500 flex-shrink-0">{timeAgo(unlock.solvedAt)}</span>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>

            {/* Quick Links */}
            <div className="mt-4 space-y-2">
              <Button
                variant="outline"
                onClick={() => navigate('fan-intelligence')}
                className="w-full justify-start border-white/10 hover:border-purple-500/30 hover:bg-white/5 text-zinc-300"
              >
                <Users className="w-4 h-4 mr-2" />
                Fan Intelligence
              </Button>
              <Button
                variant="outline"
                onClick={() => navigate('artist-settings')}
                className="w-full justify-start border-white/10 hover:border-purple-500/30 hover:bg-white/5 text-zinc-300"
              >
                <Settings className="w-4 h-4 mr-2" />
                Profile Settings
              </Button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
