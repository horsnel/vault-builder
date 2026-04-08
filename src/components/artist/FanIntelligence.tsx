'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Search, Users, Trophy, Clock, Star, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useStore } from '@/lib/store';
import { toast } from 'sonner';

interface FanData {
  id: string;
  username: string;
  email: string;
  avatar: string;
  unlocks: Array<{
    id: string;
    vaultId: string;
    vault: { id: string; title: string; coverArt: string; glowColor: string };
    solvedAt: string;
    timeToSolve: number;
    isSuperFan: boolean;
  }>;
  _unlocksCount: number;
  _avgTime: number;
  _lastActive: string;
}

type SortBy = 'unlocks' | 'fastest' | 'recent';

export default function FanIntelligence() {
  const navigate = useStore((s) => s.navigate);
  const artist = useStore((s) => s.artist);
  const glowColor = useStore((s) => s.glowColor);
  const [fans, setFans] = useState<FanData[]>([]);
  const [filteredFans, setFilteredFans] = useState<FanData[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<SortBy>('unlocks');

  const fetchFans = useCallback(async () => {
    try {
      // Fetch all unlocks for this artist's vaults and group by fan
      const statsRes = await fetch('/api/stats');
      if (!statsRes.ok) return;
      const statsData = await statsRes.json();
      if (!statsData.success) return;

      // Get vault IDs
      const vaultsRes = await fetch('/api/vaults');
      if (!vaultsRes.ok) return;
      const vaultsData = await vaultsRes.json();
      if (!vaultsData.success) return;

      const vaultIds = vaultsData.vaults.map((v: { id: string }) => v.id);

      // Fetch individual vault data to get unlock info
      const fanMap = new Map<string, FanData>();

      for (const vaultId of vaultIds) {
        const res = await fetch(`/api/vaults/${vaultId}`);
        if (!res.ok) continue;
        const data = await res.json();
        if (!data.success || !data.unlocks) continue;

        for (const unlock of data.unlocks) {
          const fanId = unlock.fan.id;
          const existing = fanMap.get(fanId);

          if (existing) {
            existing.unlocks.push({
              id: unlock.id,
              vaultId: unlock.vaultId || vaultId,
              vault: unlock.vault || { id: vaultId, title: 'Unknown', coverArt: '', glowColor: glowColor },
              solvedAt: unlock.solvedAt,
              timeToSolve: unlock.timeToSolve,
              isSuperFan: unlock.isSuperFan,
            });
          } else {
            fanMap.set(fanId, {
              id: fanId,
              username: unlock.fan.username,
              email: '',
              avatar: unlock.fan.avatar || '',
              unlocks: [{
                id: unlock.id,
                vaultId: unlock.vaultId || vaultId,
                vault: unlock.vault || { id: vaultId, title: 'Unknown', coverArt: '', glowColor: glowColor },
                solvedAt: unlock.solvedAt,
                timeToSolve: unlock.timeToSolve,
                isSuperFan: unlock.isSuperFan,
              }],
              _unlocksCount: 0,
              _avgTime: 0,
              _lastActive: unlock.solvedAt,
            });
          }
        }
      }

      // Compute derived stats
      const fansList = Array.from(fanMap.values()).map((fan) => ({
        ...fan,
        _unlocksCount: fan.unlocks.length,
        _avgTime: fan.unlocks.length > 0
          ? Math.round(fan.unlocks.reduce((sum, u) => sum + u.timeToSolve, 0) / fan.unlocks.length)
          : 0,
        _lastActive: fan.unlocks.reduce((latest, u) => {
          return new Date(u.solvedAt) > new Date(latest) ? u.solvedAt : latest;
        }, fan.unlocks[0]?.solvedAt || ''),
      }));

      setFans(fansList);
      setFilteredFans(fansList);
    } catch {
      toast.error('Failed to load fan data');
    } finally {
      setLoading(false);
    }
  }, [glowColor]);

  useEffect(() => {
    if (!artist) {
      navigate('artist-login');
      return;
    }
    fetchFans();
  }, [artist, navigate, fetchFans]);

  useEffect(() => {
    let result = [...fans];

    // Search filter
    if (search) {
      const q = search.toLowerCase();
      result = result.filter((f) => f.username.toLowerCase().includes(q));
    }

    // Sort
    switch (sortBy) {
      case 'unlocks':
        result.sort((a, b) => b._unlocksCount - a._unlocksCount);
        break;
      case 'fastest':
        result.sort((a, b) => a._avgTime - b._avgTime);
        break;
      case 'recent':
        result.sort((a, b) => new Date(b._lastActive).getTime() - new Date(a._lastActive).getTime());
        break;
    }

    setFilteredFans(result);
  }, [fans, search, sortBy]);

  const formatTime = (seconds: number) => {
    if (seconds === 0) return '--';
    if (seconds < 60) return `${seconds}s`;
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes}m ${secs}s`;
  };

  const timeAgo = (dateStr: string) => {
    const seconds = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);
    if (seconds < 60) return 'just now';
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  return (
    <div className="min-h-screen bg-[#0a0a0b]">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-[#0a0a0b]/80 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate('artist-dashboard')} className="text-zinc-400 hover:text-white transition-colors">
              <ArrowLeft className="w-5 h-5" />
            </button>
            <Users className="w-5 h-5 text-purple-400" />
            <h1 className="text-lg font-semibold text-white">Fan Intelligence</h1>
          </div>
          <Badge variant="outline" className="border-white/10 text-zinc-400">
            {filteredFans.length} fans
          </Badge>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6">
        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search fans..."
              className="pl-10 bg-white/5 border-white/10 focus:border-purple-500/50 h-10"
            />
          </div>
          <div className="flex gap-2">
            {([
              { key: 'unlocks' as SortBy, label: 'Most Unlocks', icon: Trophy },
              { key: 'fastest' as SortBy, label: 'Fastest', icon: Zap },
              { key: 'recent' as SortBy, label: 'Recent', icon: Clock },
            ]).map((item) => (
              <Button
                key={item.key}
                variant={sortBy === item.key ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSortBy(item.key)}
                className={
                  sortBy === item.key
                    ? 'bg-purple-600 hover:bg-purple-500 text-white border-0'
                    : 'border-white/10 text-zinc-400 hover:text-white hover:bg-white/5'
                }
              >
                <item.icon className="w-3.5 h-3.5 mr-1.5" />
                <span className="hidden sm:inline">{item.label}</span>
              </Button>
            ))}
          </div>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          <div className="rounded-lg bg-[#1a1a1e] border border-white/5 p-3 text-center">
            <p className="text-2xl font-bold text-white">{fans.length}</p>
            <p className="text-xs text-zinc-500">Total Fans</p>
          </div>
          <div className="rounded-lg bg-[#1a1a1e] border border-white/5 p-3 text-center">
            <p className="text-2xl font-bold text-amber-400">{fans.filter((f) => f.unlocks.some((u) => u.isSuperFan)).length}</p>
            <p className="text-xs text-zinc-500">Super Fans</p>
          </div>
          <div className="rounded-lg bg-[#1a1a1e] border border-white/5 p-3 text-center">
            <p className="text-2xl font-bold text-cyan-400">
              {fans.length > 0
                ? formatTime(Math.round(fans.reduce((sum, f) => sum + f._avgTime, 0) / fans.length))
                : '--'}
            </p>
            <p className="text-xs text-zinc-500">Avg Solve Time</p>
          </div>
          <div className="rounded-lg bg-[#1a1a1e] border border-white/5 p-3 text-center">
            <p className="text-2xl font-bold text-purple-400">
              {fans.reduce((sum, f) => sum + f._unlocksCount, 0)}
            </p>
            <p className="text-xs text-zinc-500">Total Unlocks</p>
          </div>
        </div>

        {/* Fan list */}
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="w-8 h-8 border-2 border-purple-500/30 border-t-purple-500 rounded-full animate-spin" />
          </div>
        ) : filteredFans.length === 0 ? (
          <div className="text-center py-16">
            <Users className="w-12 h-12 text-zinc-600 mx-auto mb-3" />
            <p className="text-zinc-400">{search ? 'No fans match your search' : 'No fans have unlocked your vaults yet'}</p>
          </div>
        ) : (
          <div className="space-y-2 vault-scroll max-h-[600px] overflow-y-auto">
            {filteredFans.map((fan, i) => (
              <motion.div
                key={fan.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
                className="flex items-center gap-4 p-4 rounded-xl bg-[#1a1a1e] border border-white/5 hover:border-white/10 transition-colors"
              >
                {/* Avatar */}
                <div className="w-10 h-10 rounded-full bg-purple-500/20 flex items-center justify-center text-sm font-bold text-purple-400 flex-shrink-0">
                  {fan.avatar ? (
                    <img src={fan.avatar} alt={fan.username} className="w-10 h-10 rounded-full object-cover" />
                  ) : (
                    fan.username.charAt(0).toUpperCase()
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium text-white truncate">{fan.username}</p>
                    {fan.unlocks.some((u) => u.isSuperFan) && (
                      <span
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium"
                        style={{ backgroundColor: '#f59e0b15', color: '#f59e0b', boxShadow: '0 0 8px #f59e0b30' }}
                      >
                        <Star className="w-3 h-3" />
                        Super Fan
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 mt-0.5 text-xs text-zinc-500">
                    <span>{fan._unlocksCount} unlocks</span>
                    <span>·</span>
                    <span>avg {formatTime(fan._avgTime)}</span>
                    <span>·</span>
                    <span>{timeAgo(fan._lastActive)}</span>
                  </div>
                </div>

                {/* Badge */}
                <div className="flex-shrink-0">
                  {fan._avgTime > 0 && fan._avgTime < 30 && (
                    <Badge className="bg-cyan-500/10 text-cyan-400 border-cyan-500/20 text-xs">
                      Speed Solver
                    </Badge>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
