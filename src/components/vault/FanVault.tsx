'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Lock,
  Unlock,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Clock,
  Users,
  AlertTriangle,
  Award,
  ArrowLeft,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useStore } from '@/lib/store';
import { toast } from 'sonner';

interface VaultData {
  id: string;
  title: string;
  description: string;
  audioUrl: string;
  coverArt: string;
  gateType: string;
  gateQuestion: string;
  gateAnswer?: string;
  glowColor: string;
  gateColor: string;
  status: string;
  startsAt: string | null;
  expiresAt: string | null;
  maxListeners: number;
  unlockCount: number;
  listenCount: number;
  leakAttempts: number;
  artist: {
    name: string;
    slug: string;
    glowColor: string;
    avatar: string;
    bio: string;
    genre: string;
  };
}

function formatCountdown(ms: number): string {
  if (ms <= 0) return '00:00:00';
  const hours = Math.floor(ms / 3600000);
  const minutes = Math.floor((ms % 3600000) / 60000);
  const seconds = Math.floor((ms % 60000) / 1000);
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

function formatAudioTime(s: number): string {
  const minutes = Math.floor(s / 60);
  const seconds = Math.floor(s % 60);
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

export default function FanVault() {
  const navigate = useStore((s) => s.navigate);
  const viewParams = useStore((s) => s.viewParams);
  const fan = useStore((s) => s.fan);
  const vaultState = useStore((s) => s.vaultState);
  const setVaultState = useStore((s) => s.setVaultState);
  const [vault, setVault] = useState<VaultData | null>(null);
  const [loading, setLoading] = useState(true);
  const [answer, setAnswer] = useState('');
  const [wrongAttempt, setWrongAttempt] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [timeRemaining, setTimeRemaining] = useState<number | null>(null);

  // Audio player state
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.7);
  const [isMuted, setIsMuted] = useState(false);
  const heartbeatRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const vaultId = viewParams.vaultId;
  const accentColor = vault?.glowColor || vault?.gateColor || '#a855f7';

  // Fetch vault
  useEffect(() => {
    if (!vaultId) return;
    setLoading(true);
    fetch(`/api/vaults/${vaultId}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setVault(data.vault);
          if (data.vault.status === 'expired') {
            setVaultState('expired');
          }
        } else {
          toast.error(data.message || 'Vault not found');
          navigate('landing');
        }
      })
      .catch(() => {
        toast.error('Failed to load vault');
      })
      .finally(() => setLoading(false));
  }, [vaultId, navigate, setVaultState]);

  // Countdown timer for startsAt
  useEffect(() => {
    if (!vault?.startsAt) return;
    const target = new Date(vault.startsAt).getTime();

    const timer = setInterval(() => {
      const remaining = target - Date.now();
      if (remaining <= 0) {
        setCountdown(null);
        clearInterval(timer);
      } else {
        setCountdown(remaining);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [vault?.startsAt]);

  // Timer for expiresAt
  useEffect(() => {
    if (!vault?.expiresAt || vaultState !== 'playing') return;
    const target = new Date(vault.expiresAt).getTime();

    const timer = setInterval(() => {
      const remaining = target - Date.now();
      if (remaining <= 0) {
        setTimeRemaining(0);
        setVaultState('expired');
        clearInterval(timer);
      } else {
        setTimeRemaining(remaining);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [vault?.expiresAt, vaultState, setVaultState]);

  // Auto-transition from unlocking to playing
  useEffect(() => {
    if (vaultState === 'unlocking') {
      const timer = setTimeout(() => {
        setVaultState('playing');
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [vaultState, setVaultState]);

  // Initialize audio
  useEffect(() => {
    if (vaultState === 'playing' && vault?.audioUrl && !audioRef.current) {
      const audio = new Audio(vault.audioUrl);
      audio.volume = volume;
      audioRef.current = audio;

      audio.addEventListener('loadedmetadata', () => setDuration(audio.duration));
      audio.addEventListener('timeupdate', () => setCurrentTime(audio.currentTime));
      audio.addEventListener('ended', () => setIsPlaying(false));
    }

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = '';
        audioRef.current = null;
      }
    };
  }, [vaultState, vault?.audioUrl, volume]);

  // Heartbeat
  useEffect(() => {
    if (vaultState === 'playing' && fan) {
      heartbeatRef.current = setInterval(() => {
        fetch(`/api/vaults/${vaultId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ listenCount: 1 }),
        }).catch(() => {});
      }, 10000);
    }

    return () => {
      if (heartbeatRef.current) clearInterval(heartbeatRef.current);
    };
  }, [vaultState, fan, vaultId]);

  const handleUnlock = async () => {
    if (!answer.trim()) return;
    setWrongAttempt(false);

    try {
      const res = await fetch(`/api/vaults/${vaultId}/unlock`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          answer: answer.trim(),
          fanId: fan?.id || 'anonymous',
        }),
      });
      const data = await res.json();

      if (data.success) {
        setVaultState('unlocking');
        toast.success('Vault Unlocked! 🔓');
      } else {
        setWrongAttempt(true);
        toast.error(data.message || 'Wrong answer. Try again.');
        setTimeout(() => setWrongAttempt(false), 600);
      }
    } catch {
      toast.error('Network error. Try again.');
    }
  };

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play().catch(() => {});
    }
    setIsPlaying(!isPlaying);
  };

  const seekTo = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!audioRef.current || !duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const pct = x / rect.width;
    audioRef.current.currentTime = pct * duration;
  };

  const changeVolume = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = parseFloat(e.target.value);
    setVolume(v);
    if (audioRef.current) audioRef.current.volume = v;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0b] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-purple-500/30 border-t-purple-500 rounded-full animate-spin" />
      </div>
    );
  }

  if (!vault) return null;

  return (
    <div className="min-h-screen bg-[#0a0a0b] relative overflow-hidden">
      {/* Background cover art (blurred) */}
      {vault.coverArt && (
        <div
          className="absolute inset-0 bg-cover bg-center opacity-20 blur-2xl"
          style={{ backgroundImage: `url(${vault.coverArt})` }}
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-b from-[#0a0a0b]/60 via-[#0a0a0b]/80 to-[#0a0a0b]" />

      {/* Top bar */}
      <div className="relative z-10 p-4">
        <button
          onClick={() => navigate('landing')}
          className="flex items-center gap-2 text-zinc-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          <span className="text-sm">Exit Vault</span>
        </button>
      </div>

      {/* Main content */}
      <div className="relative z-10 flex flex-col items-center justify-center px-4" style={{ minHeight: 'calc(100vh - 80px)' }}>
        <AnimatePresence mode="wait">
          {/* STATE 1: THE GATE */}
          {vaultState === 'gate' && (
            <motion.div
              key="gate"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, filter: 'blur(20px)' }}
              transition={{ duration: 0.5 }}
              className="w-full max-w-lg text-center"
            >
              {/* Locked vault icon */}
              <motion.div
                animate={{ scale: [1, 1.05, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="w-28 h-28 rounded-3xl mx-auto mb-8 flex items-center justify-center animate-pulse-glow"
                style={{ backgroundColor: accentColor + '10', border: `2px solid ${accentColor}30` }}
              >
                <Lock className="w-14 h-14" style={{ color: accentColor }} />
              </motion.div>

              {/* Title */}
              <h1 className="text-3xl sm:text-4xl font-black text-white mb-2 glow-text" style={{ color: accentColor }}>
                {vault.title}
              </h1>
              <p className="text-zinc-400 mb-1">by {vault.artist?.name}</p>
              {vault.description && <p className="text-zinc-500 text-sm mb-8 max-w-sm mx-auto">{vault.description}</p>}

              {/* Countdown */}
              {countdown !== null && countdown > 0 && (
                <div className="mb-8">
                  <p className="text-xs text-zinc-500 uppercase tracking-wider mb-2">Vault opens in</p>
                  <div className="flex items-center justify-center gap-2">
                    {formatCountdown(countdown).split(':').map((segment, i) => (
                      <div key={i} className="animate-flip-in">
                        <div
                          className="w-16 h-20 rounded-xl flex items-center justify-center text-3xl font-mono font-bold text-white"
                          style={{ backgroundColor: accentColor + '15', border: `1px solid ${accentColor}30`, boxShadow: `0 0 15px ${accentColor}20` }}
                        >
                          {segment}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Gate question (if riddle) */}
              {vault.gateType === 'riddle' && vault.gateQuestion && (!countdown || countdown <= 0) && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className={`space-y-4 ${wrongAttempt ? 'animate-shake' : ''}`}
                >
                  <div
                    className="rounded-2xl p-6 mx-auto max-w-md"
                    style={{
                      backgroundColor: accentColor + '08',
                      border: `1px solid ${accentColor}20`,
                      boxShadow: wrongAttempt ? `0 0 20px rgba(239,68,68,0.3)` : `0 0 30px ${accentColor}10`,
                    }}
                  >
                    <p className="text-lg text-zinc-200 mb-1 font-medium">Solve to unlock:</p>
                    <p className="text-xl text-white font-semibold">{vault.gateQuestion}</p>
                  </div>

                  <div className="flex gap-2 max-w-md mx-auto">
                    <Input
                      value={answer}
                      onChange={(e) => setAnswer(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleUnlock()}
                      placeholder="Your answer..."
                      className="flex-1 bg-white/5 border-white/10 focus:border-purple-500/50 h-12 text-center text-lg"
                      style={wrongAttempt ? { borderColor: '#ef4444' } : {}}
                    />
                    <Button
                      onClick={handleUnlock}
                      className="h-12 px-6 text-base font-semibold border-0"
                      style={{ backgroundColor: accentColor, color: '#fff', boxShadow: `0 0 15px ${accentColor}40` }}
                    >
                      <Unlock className="w-4 h-4 mr-2" />
                      Unlock
                    </Button>
                  </div>

                  {wrongAttempt && (
                    <motion.p
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="text-red-400 text-sm flex items-center justify-center gap-1"
                    >
                      <AlertTriangle className="w-4 h-4" />
                      Access Denied
                    </motion.p>
                  )}
                </motion.div>
              )}

              {/* Open access or timed */}
              {(vault.gateType === 'none' || (vault.gateType === 'timed' && countdown !== null && countdown <= 0)) && (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
                  <Button
                    onClick={() => setVaultState('unlocking')}
                    className="h-14 px-8 text-lg font-semibold border-0"
                    style={{ backgroundColor: accentColor, color: '#fff', boxShadow: `0 0 20px ${accentColor}40` }}
                  >
                    <Unlock className="w-5 h-5 mr-2" />
                    Enter the Vault
                  </Button>
                </motion.div>
              )}

              {/* Waiting counter */}
              <p className="text-xs text-zinc-600 mt-8 flex items-center justify-center gap-1">
                <Users className="w-3 h-3" />
                {vault.unlockCount} fans have unlocked this vault
              </p>
            </motion.div>
          )}

          {/* STATE 2: UNLOCKING */}
          {vaultState === 'unlocking' && (
            <motion.div
              key="unlocking"
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.8, type: 'spring' }}
              className="w-full max-w-lg text-center"
            >
              {/* Ripple effect */}
              <div className="relative flex items-center justify-center">
                <div className="absolute w-64 h-64 rounded-full animate-ripple" style={{ border: `2px solid ${accentColor}30`, backgroundColor: accentColor + '05' }} />
                <div className="absolute w-48 h-48 rounded-full animate-ripple" style={{ border: `2px solid ${accentColor}40`, backgroundColor: accentColor + '05', animationDelay: '0.3s' }} />
                <motion.div
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 200, damping: 15, delay: 0.3 }}
                  className="w-24 h-24 rounded-2xl flex items-center justify-center relative z-10"
                  style={{ backgroundColor: accentColor + '20', border: `2px solid ${accentColor}50`, boxShadow: `0 0 30px ${accentColor}50` }}
                >
                  <Unlock className="w-12 h-12" style={{ color: accentColor }} />
                </motion.div>
              </div>

              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="text-3xl font-black mt-8 mb-2 glow-text"
                style={{ color: accentColor }}
              >
                ACCESS GRANTED
              </motion.h1>
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.8 }}
                className="text-zinc-400"
              >
                Welcome to the vault...
              </motion.p>
            </motion.div>
          )}

          {/* STATE 3: THE PLAYER */}
          {vaultState === 'playing' && (
            <motion.div
              key="playing"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.8 }}
              className="w-full max-w-lg text-center animate-blur-clear"
            >
              {/* Cover art */}
              {vault.coverArt ? (
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.3 }}
                  className="w-56 h-56 sm:w-72 sm:h-72 rounded-2xl mx-auto mb-8 overflow-hidden"
                  style={{
                    boxShadow: `0 0 40px ${accentColor}30, 0 0 80px ${accentColor}15`,
                    border: `2px solid ${accentColor}30`,
                  }}
                >
                  <img src={vault.coverArt} alt={vault.title} className="w-full h-full object-cover" />
                </motion.div>
              ) : (
                <motion.div
                  initial={{ scale: 0.8 }}
                  animate={{ scale: 1 }}
                  className="w-56 h-56 sm:w-72 sm:h-72 rounded-2xl mx-auto mb-8 flex items-center justify-center"
                  style={{
                    background: `linear-gradient(135deg, ${accentColor}20, ${accentColor}05)`,
                    boxShadow: `0 0 40px ${accentColor}20`,
                    border: `2px solid ${accentColor}20`,
                  }}
                >
                  <Play className="w-16 h-16" style={{ color: accentColor }} />
                </motion.div>
              )}

              {/* Song info */}
              <h1 className="text-2xl sm:text-3xl font-bold text-white mb-1">{vault.title}</h1>
              <p className="text-zinc-400 mb-6">{vault.artist?.name}</p>

              {/* Waveform visualizer */}
              {isPlaying && (
                <div className="flex items-end justify-center gap-[3px] h-12 mb-6">
                  {Array.from({ length: 30 }).map((_, i) => (
                    <motion.div
                      key={i}
                      animate={{ height: [20, 80, 20] }}
                      transition={{
                        duration: 0.8 + Math.random() * 0.5,
                        repeat: Infinity,
                        delay: i * 0.05,
                        ease: 'easeInOut',
                      }}
                      className="w-[3px] rounded-full"
                      style={{ backgroundColor: accentColor, opacity: 0.6 + Math.random() * 0.4 }}
                    />
                  ))}
                </div>
              )}

              {/* Progress bar */}
              {vault.audioUrl && (
                <div className="max-w-md mx-auto mb-4">
                  <div className="relative h-1.5 bg-white/10 rounded-full cursor-pointer group" onClick={seekTo}>
                    <div
                      className="absolute left-0 top-0 h-full rounded-full transition-all"
                      style={{
                        width: duration > 0 ? `${(currentTime / duration) * 100}%` : '0%',
                        backgroundColor: accentColor,
                        boxShadow: `0 0 8px ${accentColor}60`,
                      }}
                    />
                    <div
                      className="absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                      style={{
                        left: duration > 0 ? `calc(${(currentTime / duration) * 100}% - 6px)` : '-6px',
                        backgroundColor: accentColor,
                        boxShadow: `0 0 10px ${accentColor}`,
                      }}
                    />
                  </div>
                  <div className="flex justify-between text-xs text-zinc-500 mt-1">
                    <span>{formatAudioTime(currentTime)}</span>
                    <span>{formatAudioTime(duration || 0)}</span>
                  </div>
                </div>
              )}

              {/* Controls */}
              <div className="flex items-center justify-center gap-6 mb-8">
                {/* Volume */}
                <div className="hidden sm:flex items-center gap-2">
                  <button onClick={() => { setIsMuted(!isMuted); if (audioRef.current) audioRef.current.muted = !isMuted; }}>
                    {isMuted ? <VolumeX className="w-4 h-4 text-zinc-400" /> : <Volume2 className="w-4 h-4 text-zinc-400" />}
                  </button>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={isMuted ? 0 : volume}
                    onChange={changeVolume}
                    className="w-20 accent-purple-500"
                  />
                </div>

                {/* Play/Pause */}
                {vault.audioUrl ? (
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={togglePlay}
                    className="w-16 h-16 rounded-full flex items-center justify-center"
                    style={{
                      backgroundColor: accentColor,
                      boxShadow: `0 0 20px ${accentColor}40, 0 0 40px ${accentColor}20`,
                    }}
                  >
                    {isPlaying ? (
                      <Pause className="w-7 h-7 text-white" />
                    ) : (
                      <Play className="w-7 h-7 text-white ml-1" />
                    )}
                  </motion.button>
                ) : (
                  <div className="w-16 h-16 rounded-full flex items-center justify-center bg-white/5 border border-white/10">
                    <Play className="w-7 h-7 text-zinc-500" />
                  </div>
                )}

                {/* Spacer for layout balance */}
                <div className="hidden sm:block w-[88px]" />
              </div>

              {/* Live indicator */}
              <div className="flex items-center justify-center gap-4 text-sm text-zinc-400">
                <div className="flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                  <span className="text-green-400">LIVE</span>
                </div>
                <span>·</span>
                <span className="flex items-center gap-1">
                  <Users className="w-3.5 h-3.5" />
                  {vault.unlockCount} listening
                </span>
              </div>

              {/* Time remaining */}
              {timeRemaining !== null && timeRemaining > 0 && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="mt-4 flex items-center justify-center gap-2 text-sm"
                  style={{ color: accentColor }}
                >
                  <Clock className="w-4 h-4" />
                  <span>Vault seals in {formatCountdown(timeRemaining)}</span>
                </motion.div>
              )}

              {/* No audio message */}
              {!vault.audioUrl && (
                <p className="text-zinc-500 text-sm mt-4">No audio file uploaded for this vault.</p>
              )}
            </motion.div>
          )}

          {/* STATE 4: THE BURN (EXPIRED) */}
          {vaultState === 'expired' && (
            <motion.div
              key="expired"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="w-full max-w-lg text-center"
            >
              <motion.div
                initial={{ scale: 0.5 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 200 }}
                className="w-24 h-24 rounded-2xl mx-auto mb-8 flex items-center justify-center"
                style={{
                  backgroundColor: '#ef444410',
                  border: '2px solid #ef444430',
                  boxShadow: '0 0 30px rgba(239,68,68,0.2)',
                }}
              >
                <Lock className="w-12 h-12 text-red-400" />
              </motion.div>

              <h1
                className="text-3xl sm:text-4xl font-black mb-2"
                style={{ textShadow: '0 0 20px rgba(239,68,68,0.5)' }}
              >
                <span className="text-red-400">VAULT SEALED</span>
              </h1>
              <p className="text-zinc-400 mb-4">This exclusive listen has ended.</p>
              <p className="text-zinc-500 text-sm mb-8">
                {vault.unlockCount} fans experienced this drop.
              </p>

              <div className="flex flex-col items-center gap-3">
                <Button
                  onClick={() => navigate('fan-keychain')}
                  className="h-12 px-8 bg-amber-600 hover:bg-amber-500 text-white border-0 font-semibold"
                  style={{ boxShadow: '0 0 20px rgba(245,158,11,0.3)' }}
                >
                  <Award className="w-4 h-4 mr-2" />
                  Collect Your Badge
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => navigate('landing')}
                  className="text-zinc-400 hover:text-white"
                >
                  Back to Home
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
