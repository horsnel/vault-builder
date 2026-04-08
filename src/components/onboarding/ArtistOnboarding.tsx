'use client';

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Music,
  Shield,
  Palette,
  Link2,
  Check,
  ChevronRight,
  ChevronLeft,
  Rocket,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { useStore } from '@/lib/store';
import { toast } from 'sonner';

const GENRES = [
  { id: 'hip-hop', label: 'Hip-Hop', icon: '🎤' },
  { id: 'rnb', label: 'R&B', icon: '🎵' },
  { id: 'pop', label: 'Pop', icon: '⭐' },
  { id: 'rock', label: 'Rock', icon: '🎸' },
  { id: 'electronic', label: 'Electronic', icon: '🎛️' },
  { id: 'country', label: 'Country', icon: '🤠' },
  { id: 'jazz', label: 'Jazz', icon: '🎷' },
  { id: 'other', label: 'Other', icon: '🎶' },
];

const PRESET_COLORS = [
  { color: '#a855f7', label: 'Purple' },
  { color: '#ef4444', label: 'Red' },
  { color: '#3b82f6', label: 'Blue' },
  { color: '#10b981', label: 'Green' },
  { color: '#f59e0b', label: 'Amber' },
  { color: '#ec4899', label: 'Pink' },
  { color: '#06b6d4', label: 'Cyan' },
  { color: '#f97316', label: 'Orange' },
];

export default function ArtistOnboarding() {
  const navigate = useStore((s) => s.navigate);
  const artist = useStore((s) => s.artist);
  const setArtist = useStore((s) => s.setArtist);
  const setGlowColor = useStore((s) => s.setGlowColor);
  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);
  const [data, setData] = useState({
    genre: artist?.genre || '',
    securityLevel: artist?.securityLevel || 'easy',
    glowColor: artist?.glowColor || '#a855f7',
    socialLink: '',
  });

  const totalSteps = 4;
  const progress = (step / totalSteps) * 100;

  const updateData = (key: string, value: string) => {
    setData((prev) => ({ ...prev, [key]: value }));
  };

  const handleComplete = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'register',
          email: artist?.email,
          password: 'placeholder',
          name: artist?.name,
          slug: artist?.slug,
          genre: data.genre,
          glowColor: data.glowColor,
          securityLevel: data.securityLevel,
        }),
      });

      if (res.ok) {
        if (artist) {
          setArtist({ ...artist, genre: data.genre, glowColor: data.glowColor, securityLevel: data.securityLevel });
          setGlowColor(data.glowColor);
        }
        toast.success('Your Vault is ready! 🚀');
        navigate('artist-dashboard');
      }
    } catch {
      // Even if update fails, proceed to dashboard
      toast.success('Setup complete!');
      navigate('artist-dashboard');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen grid-bg flex flex-col">
      {/* Progress bar */}
      <div className="p-4 sm:p-6">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center justify-between mb-2">
            <button
              onClick={() => step > 1 ? setStep(step - 1) : navigate('artist-dashboard')}
              className="text-zinc-400 hover:text-white transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <span className="text-sm text-zinc-400">Step {step} of {totalSteps}</span>
          </div>
          <Progress value={progress} className="h-1 bg-white/5 [&>div]:bg-purple-500" />
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 flex items-center justify-center p-4">
        <motion.div
          key={step}
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -50 }}
          transition={{ duration: 0.3 }}
          className="w-full max-w-2xl"
        >
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div key="genre" className="space-y-6">
                <div className="text-center mb-8">
                  <Music className="w-10 h-10 text-purple-400 mx-auto mb-3" />
                  <h2 className="text-3xl font-bold text-white mb-2">What&apos;s your primary genre?</h2>
                  <p className="text-zinc-400">This helps us tailor your vault experience.</p>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {GENRES.map((g) => (
                    <button
                      key={g.id}
                      onClick={() => updateData('genre', g.label)}
                      className={`p-4 rounded-xl border text-center transition-all hover:border-purple-500/50 hover:bg-white/5 ${
                        data.genre === g.label
                          ? 'border-purple-500 bg-purple-500/10'
                          : 'border-white/10 bg-white/5'
                      }`}
                    >
                      <span className="text-2xl mb-2 block">{g.icon}</span>
                      <span className="text-sm text-zinc-300">{g.label}</span>
                      {data.genre === g.label && (
                        <Check className="w-4 h-4 text-purple-400 mx-auto mt-1" />
                      )}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div key="security" className="space-y-6">
                <div className="text-center mb-8">
                  <Shield className="w-10 h-10 text-purple-400 mx-auto mb-3" />
                  <h2 className="text-3xl font-bold text-white mb-2">Choose your Vault Security</h2>
                  <p className="text-zinc-400">How hard should it be for fans to access your music?</p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <button
                    onClick={() => updateData('securityLevel', 'easy')}
                    className={`p-6 rounded-xl border text-left transition-all hover:border-purple-500/50 ${
                      data.securityLevel === 'easy'
                        ? 'border-purple-500 bg-purple-500/10 glow-border-sm'
                        : 'border-white/10 bg-white/5'
                    }`}
                  >
                    <div className="text-2xl mb-2">🧩</div>
                    <h3 className="text-lg font-semibold text-white mb-1">Easy</h3>
                    <p className="text-sm text-zinc-400">One riddle to solve. Quick access for dedicated fans.</p>
                  </button>
                  <button
                    onClick={() => updateData('securityLevel', 'hard')}
                    className={`p-6 rounded-xl border text-left transition-all hover:border-purple-500/50 ${
                      data.securityLevel === 'hard'
                        ? 'border-purple-500 bg-purple-500/10 glow-border-sm'
                        : 'border-white/10 bg-white/5'
                    }`}
                  >
                    <div className="text-2xl mb-2">🔐</div>
                    <h3 className="text-lg font-semibold text-white mb-1">Hard</h3>
                    <p className="text-sm text-zinc-400">Multi-step quest. Only the most dedicated fans get in.</p>
                  </button>
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div key="color" className="space-y-6">
                <div className="text-center mb-8">
                  <Palette className="w-10 h-10 text-purple-400 mx-auto mb-3" />
                  <h2 className="text-3xl font-bold text-white mb-2">Pick your Glow Color</h2>
                  <p className="text-zinc-400">This defines the vibe of your vault.</p>
                </div>
                <div className="grid grid-cols-4 sm:grid-cols-8 gap-3 mb-6">
                  {PRESET_COLORS.map((c) => (
                    <button
                      key={c.color}
                      onClick={() => updateData('glowColor', c.color)}
                      className={`aspect-square rounded-xl border-2 transition-all ${
                        data.glowColor === c.color ? 'border-white scale-110' : 'border-transparent'
                      }`}
                      style={{ backgroundColor: c.color }}
                      title={c.label}
                    />
                  ))}
                </div>
                <div className="space-y-2">
                  <label className="text-sm text-zinc-400">Custom hex color</label>
                  <Input
                    value={data.glowColor}
                    onChange={(e) => updateData('glowColor', e.target.value)}
                    placeholder="#a855f7"
                    className="bg-white/5 border-white/10 focus:border-purple-500/50 h-11"
                    maxLength={7}
                  />
                </div>
                {/* Live preview */}
                <div className="p-6 rounded-xl bg-[#0a0a0b] border border-white/10 text-center">
                  <p className="text-xs text-zinc-500 mb-3">PREVIEW</p>
                  <div
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border transition-all"
                    style={{
                      borderColor: data.glowColor + '40',
                      boxShadow: `0 0 20px ${data.glowColor}40, 0 0 40px ${data.glowColor}20`,
                      color: data.glowColor,
                    }}
                  >
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: data.glowColor }} />
                    <span className="font-semibold">Your Vault</span>
                  </div>
                </div>
              </motion.div>
            )}

            {step === 4 && (
              <motion.div key="social" className="space-y-6">
                <div className="text-center mb-8">
                  <Link2 className="w-10 h-10 text-purple-400 mx-auto mb-3" />
                  <h2 className="text-3xl font-bold text-white mb-2">Link your socials</h2>
                  <p className="text-zinc-400">Help fans find you everywhere. (Optional)</p>
                </div>
                <div className="space-y-4 max-w-md mx-auto">
                  <div className="space-y-2">
                    <label className="text-sm text-zinc-400">Primary Social Link</label>
                    <Input
                      value={data.socialLink}
                      onChange={(e) => updateData('socialLink', e.target.value)}
                      placeholder="https://instagram.com/yourname"
                      className="bg-white/5 border-white/10 focus:border-purple-500/50 h-11"
                    />
                  </div>
                  <p className="text-xs text-zinc-500 text-center">
                    You can add more links later in Settings.
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Next button */}
      <div className="p-4 sm:p-6">
        <div className="max-w-2xl mx-auto flex justify-end">
          <Button
            onClick={step < totalSteps ? () => setStep(step + 1) : handleComplete}
            disabled={saving}
            className="h-12 px-8 bg-purple-600 hover:bg-purple-500 text-white glow-button border-0 font-semibold"
          >
            {saving ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : step < totalSteps ? (
              <>
                Next
                <ChevronRight className="w-4 h-4 ml-1" />
              </>
            ) : (
              <>
                <Rocket className="w-4 h-4 mr-2" />
                Launch My Vault
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
