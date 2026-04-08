'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  KeyRound,
  Award,
  Zap,
  Music,
  ArrowLeft,
  Lock,
  Clock,
  Star,
  Trophy,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useStore } from '@/lib/store';
import { toast } from 'sonner';

interface UnlockItem {
  id: string;
  solvedAt: string;
  timeToSolve: number;
  isSuperFan: boolean;
  vault: {
    id: string;
    title: string;
    description: string;
    coverArt: string;
    glowColor: string;
    status: string;
  };
}

interface FanStats {
  totalUnlocks: number;
  superFanUnlocks: number;
  avgTimeToSolve: number;
}

export default function FanKeychain() {
  const navigate = useStore((s) => s.navigate);
  const fan = useStore((s) => s.fan);
  const [unlocks, setUnlocks] = useState<UnlockItem[]>([]);
  const [stats, setStats] = useState<FanStats | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = useCallback(async () => {
    try {
      const res = await fetch('/api/fans/profile');
      const data = await res.json();

      if (res.ok && data.success) {
        setUnlocks(data.unlocks || []);
        setStats(data.stats || null);
        if (data.fan) {
          useStore.getState().setFan(data.fan);
        }
      } else {
        toast.error('Please log in first');
        navigate('fan-login');
      }
    } catch {
      toast.error('Failed to load profile');
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const getBadge = (unlock: UnlockItem) => {
    if (unlock.isSuperFan) {
      return { type: 'First 100', color: '#f59e0b', label: 'First 100', icon: Star };
    }
    if (unlock.timeToSolve > 0 && unlock.timeToSolve < 30) {
      return { type: 'speed', color: '#06b6d4', label: 'Speed Solver', icon: Zap };
    }
    return { type: 'regular', color: '#a1a1aa', label: 'Unlocked', icon: Award };
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const formatTime = (seconds: number) => {
    if (seconds === 0) return '--';
    if (seconds < 60) return `${seconds}s`;
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}m ${s}s`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0b] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-purple-500/30 border-t-purple-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0b] grid-bg">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-[#0a0a0b]/80 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <button onClick={() => navigate('landing')} className="flex items-center gap-2 text-zinc-400 hover:text-white transition-colors">
            <ArrowLeft className="w-5 h-5" />
            <span className="hidden sm:inline">Home</span>
          </button>
          <h1 className="text-lg font-semibold text-white">My Keychain</h1>
          <div className="w-16" />
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        {/* Profile section */}
        <div className="text-center mb-8">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 200 }}
            className="w-24 h-24 rounded-full mx-auto mb-4 flex items-center justify-center overflow-hidden border-2 border-purple-500/30"
            style={{ boxShadow: '0 0 20px rgba(168,85,247,0.2)' }}
          >
            {fan?.avatar ? (
              <img src={fan.avatar} alt="Avatar" className="w-full h-full object-cover" />
            ) : (
              <span className="text-3xl font-bold text-purple-400">{fan?.username?.charAt(0).toUpperCase() || '?'}</span>
            )}
          </motion.div>
          <h2 className="text-2xl font-bold text-white mb-1">{fan?.username || 'Fan'}</h2>
          <p className="text-zinc-400 text-sm">{fan?.email}</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          {[
            { label: 'Vaults Cracked', value: stats?.totalUnlocks ?? 0, color: '#a855f7', icon: Lock },
            { label: 'Super Fan', value: stats?.superFanUnlocks ?? 0, color: '#f59e0b', icon: Trophy },
            { label: 'Avg Solve', value: formatTime(stats?.avgTimeToSolve ?? 0), color: '#06b6d4', icon: Clock },
          ].map((stat) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-xl bg-[#1a1a1e] border border-white/5 p-4 text-center"
            >
              <div className="w-8 h-8 rounded-lg mx-auto mb-2 flex items-center justify-center" style={{ backgroundColor: stat.color + '15' }}>
                <stat.icon className="w-4 h-4" style={{ color: stat.color }} />
              </div>
              <p className="text-2xl font-bold text-white">{stat.value}</p>
              <p className="text-xs text-zinc-500 mt-1">{stat.label}</p>
            </motion.div>
          ))}
        </div>

        {/* Digital Keychain */}
        <div className="mb-8">
          <h3 className="text-xl font-bold text-white mb-1 flex items-center gap-2">
            <KeyRound className="w-5 h-5 text-purple-400" />
            Digital Keychain
          </h3>
          <p className="text-zinc-500 text-sm mb-4">Your collection of unlocked vaults.</p>
        </div>

        {unlocks.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-20 h-20 rounded-2xl mx-auto mb-4 flex items-center justify-center bg-white/[0.02] border border-white/5">
              <KeyRound className="w-10 h-10 text-zinc-600" />
            </div>
            <p className="text-zinc-400 mb-2">No vaults unlocked yet</p>
            <p className="text-zinc-500 text-sm mb-6">Start solving riddles to build your keychain!</p>
            <Button
              onClick={() => navigate('landing')}
              className="bg-purple-600 hover:bg-purple-500 text-white border-0 glow-button"
            >
              <Music className="w-4 h-4 mr-2" />
              Browse Vaults
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {unlocks.map((unlock, i) => {
              const badge = getBadge(unlock);
              return (
                <motion.div
                  key={unlock.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="rounded-xl bg-[#1a1a1e] border border-white/5 overflow-hidden hover:border-white/10 transition-colors group"
                >
                  {/* Cover art or placeholder */}
                  <div
                    className="h-32 relative"
                    style={{
                      background: unlock.vault.coverArt
                        ? `url(${unlock.vault.coverArt}) center/cover`
                        : `linear-gradient(135deg, ${unlock.vault.glowColor}20, ${unlock.vault.glowColor}05)`,
                    }}
                  >
                    <div className="absolute inset-0 bg-gradient-to-t from-[#1a1a1e] to-transparent" />
                    {/* Badge overlay */}
                    <div className="absolute top-3 right-3">
                      <span
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium"
                        style={{
                          backgroundColor: badge.color + '20',
                          color: badge.color,
                          boxShadow: `0 0 8px ${badge.color}30`,
                        }}
                      >
                        <badge.icon className="w-3 h-3" />
                        {badge.label}
                      </span>
                    </div>
                  </div>

                  {/* Info */}
                  <div className="p-4 -mt-4 relative">
                    <h4 className="text-sm font-semibold text-white truncate mb-0.5">{unlock.vault.title}</h4>
                    <p className="text-xs text-zinc-500 mb-3">{formatDate(unlock.solvedAt)}</p>

                    <div className="flex items-center gap-3 text-xs text-zinc-400">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {formatTime(unlock.timeToSolve)}
                      </span>
                      {unlock.isSuperFan && (
                        <span className="flex items-center gap-1 text-amber-400">
                          <Star className="w-3 h-3" />
                          Super Fan
                        </span>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}

        {/* Browse more */}
        {unlocks.length > 0 && (
          <div className="text-center mt-8">
            <Button
              onClick={() => navigate('landing')}
              variant="outline"
              className="border-white/10 text-zinc-300 hover:bg-white/5 hover:text-white"
            >
              <Music className="w-4 h-4 mr-2" />
              Browse More Vaults
            </Button>
          </div>
        )}
      </main>
    </div>
  );
}
