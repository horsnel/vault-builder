'use client';

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Upload,
  Music,
  ImageIcon,
  FileAudio,
  X,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Rocket,
  Type,
  Lock,
  Clock,
  Globe,
  Palette,
  Settings2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { Card } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useStore } from '@/lib/store';
import { toast } from 'sonner';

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

interface VaultForm {
  title: string;
  description: string;
  gateType: string;
  gateQuestion: string;
  gateAnswer: string;
  glowColor: string;
  status: string;
  maxListeners: number;
  startsAt: string;
  expiresAt: string;
  audioUrl: string;
  coverArt: string;
}

const defaultForm: VaultForm = {
  title: '',
  description: '',
  gateType: 'riddle',
  gateQuestion: '',
  gateAnswer: '',
  glowColor: '',
  status: 'draft',
  maxListeners: -1,
  startsAt: '',
  expiresAt: '',
  audioUrl: '',
  coverArt: '',
};

export default function VaultCreator() {
  const navigate = useStore((s) => s.navigate);
  const artist = useStore((s) => s.artist);
  const glowColor = useStore((s) => s.glowColor);
  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<VaultForm>({
    ...defaultForm,
    glowColor: glowColor,
  });
  const [uploadingAudio, setUploadingAudio] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);

  const totalSteps = 4;
  const progress = (step / totalSteps) * 100;

  const updateForm = useCallback((key: keyof VaultForm, value: string | number) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  }, []);

  const uploadFile = async (file: File, type: 'audio' | 'cover') => {
    const setUploading = type === 'audio' ? setUploadingAudio : setUploadingCover;
    const setUploadingFalse = type === 'audio' ? () => setUploadingAudio(false) : () => setUploadingCover(false);
    setUploading(true);

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('type', type);

      const res = await fetch('/api/upload', { method: 'POST', body: formData });
      const data = await res.json();

      if (res.ok && data.success) {
        updateForm(type === 'audio' ? 'audioUrl' : 'coverArt', data.url);
        toast.success(`${type === 'audio' ? 'Audio' : 'Cover art'} uploaded!`);
      } else {
        toast.error(data.message || 'Upload failed');
      }
    } catch {
      toast.error('Upload failed');
    } finally {
      setUploadingFalse();
    }
  };

  const handleSubmit = async () => {
    if (!form.title) {
      toast.error('Title is required');
      return;
    }

    setSaving(true);
    try {
      const payload: Record<string, unknown> = {
        title: form.title,
        description: form.description,
        gateType: form.gateType,
        gateQuestion: form.gateQuestion,
        gateAnswer: form.gateAnswer,
        glowColor: form.glowColor || glowColor,
        status: form.status,
        maxListeners: form.maxListeners,
        startsAt: form.startsAt || null,
        expiresAt: form.expiresAt || null,
      };

      // Add audio/cover if we have them
      if (form.audioUrl) payload.audioUrl = form.audioUrl;
      if (form.coverArt) payload.coverArt = form.coverArt;

      const res = await fetch('/api/vaults', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        toast.success('Vault created! 🎵');

        // If status is live, update it
        if (form.status === 'live' && data.vault?.id) {
          await fetch(`/api/vaults/${data.vault.id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: 'live' }),
          });
        }

        navigate('artist-dashboard');
      } else {
        toast.error(data.message || 'Failed to create vault');
      }
    } catch {
      toast.error('Failed to create vault');
    } finally {
      setSaving(false);
    }
  };

  const accentColor = form.glowColor || glowColor || '#a855f7';

  return (
    <div className="min-h-screen bg-[#0a0a0b]">
      {/* Top bar */}
      <div className="sticky top-0 z-50 bg-[#0a0a0b]/80 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <button
            onClick={() => (step > 1 ? setStep(step - 1) : navigate('artist-dashboard'))}
            className="flex items-center gap-2 text-zinc-400 hover:text-white transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
            <span className="hidden sm:inline">Back</span>
          </button>
          <h1 className="text-lg font-semibold text-white">Create Vault</h1>
          <span className="text-sm text-zinc-500">Step {step}/{totalSteps}</span>
        </div>
        <Progress value={progress} className="h-0.5 bg-white/5 [&>div]:bg-purple-500" />
      </div>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
        <AnimatePresence mode="wait">
          {/* Step 1: Media */}
          {step === 1 && (
            <motion.div key="media" initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }} className="space-y-8">
              <div>
                <h2 className="text-2xl font-bold text-white mb-2 flex items-center gap-2">
                  <Music className="w-6 h-6 text-purple-400" />
                  Upload Media
                </h2>
                <p className="text-zinc-400">Add your audio and cover art.</p>
              </div>

              {/* Audio upload */}
              <div
                className="border-2 border-dashed border-white/10 rounded-xl p-8 text-center hover:border-purple-500/30 transition-colors cursor-pointer"
                onClick={() => {
                  const input = document.createElement('input');
                  input.type = 'file';
                  input.accept = 'audio/mp3,audio/wav,audio/ogg,audio/mpeg';
                  input.onchange = (e) => {
                    const file = (e.target as HTMLInputElement).files?.[0];
                    if (file) uploadFile(file, 'audio');
                  };
                  input.click();
                }}
              >
                {uploadingAudio ? (
                  <div className="flex flex-col items-center gap-3">
                    <div className="w-8 h-8 border-2 border-purple-500/30 border-t-purple-500 rounded-full animate-spin" />
                    <p className="text-sm text-zinc-400">Uploading audio...</p>
                  </div>
                ) : form.audioUrl ? (
                  <div className="flex flex-col items-center gap-3">
                    <FileAudio className="w-12 h-12 text-green-400" />
                    <p className="text-sm text-green-400">Audio uploaded!</p>
                    <button
                      onClick={(e) => { e.stopPropagation(); updateForm('audioUrl', ''); }}
                      className="text-xs text-zinc-500 hover:text-red-400 flex items-center gap-1"
                    >
                      <X className="w-3 h-3" /> Remove
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-3">
                    <Upload className="w-10 h-10 text-zinc-500" />
                    <p className="text-sm text-zinc-400">Drop audio file or click to upload</p>
                    <p className="text-xs text-zinc-600">MP3, WAV, OGG</p>
                  </div>
                )}
              </div>

              {/* Cover art upload */}
              <div
                className="border-2 border-dashed border-white/10 rounded-xl p-8 text-center hover:border-purple-500/30 transition-colors cursor-pointer"
                onClick={() => {
                  const input = document.createElement('input');
                  input.type = 'file';
                  input.accept = 'image/jpeg,image/png,image/webp';
                  input.onchange = (e) => {
                    const file = (e.target as HTMLInputElement).files?.[0];
                    if (file) uploadFile(file, 'cover');
                  };
                  input.click();
                }}
              >
                {uploadingCover ? (
                  <div className="flex flex-col items-center gap-3">
                    <div className="w-8 h-8 border-2 border-purple-500/30 border-t-purple-500 rounded-full animate-spin" />
                    <p className="text-sm text-zinc-400">Uploading cover art...</p>
                  </div>
                ) : form.coverArt ? (
                  <div className="flex flex-col items-center gap-3">
                    <img src={form.coverArt} alt="Cover" className="w-32 h-32 rounded-lg object-cover" />
                    <p className="text-sm text-green-400">Cover art uploaded!</p>
                    <button
                      onClick={(e) => { e.stopPropagation(); updateForm('coverArt', ''); }}
                      className="text-xs text-zinc-500 hover:text-red-400 flex items-center gap-1"
                    >
                      <X className="w-3 h-3" /> Remove
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-3">
                    <ImageIcon className="w-10 h-10 text-zinc-500" aria-hidden="true" />
                    <p className="text-sm text-zinc-400">Drop cover art or click to upload</p>
                    <p className="text-xs text-zinc-600">JPG, PNG, WebP</p>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* Step 2: The Gate */}
          {step === 2 && (
            <motion.div key="gate" initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }} className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-white mb-2 flex items-center gap-2">
                  <Lock className="w-6 h-6 text-purple-400" />
                  The Gate
                </h2>
                <p className="text-zinc-400">Set up how fans access your music.</p>
              </div>

              <div className="space-y-2">
                <Label className="text-zinc-300">Vault Title</Label>
                <Input
                  value={form.title}
                  onChange={(e) => updateForm('title', e.target.value)}
                  placeholder="e.g., Midnight Sessions Vol. 3"
                  className="bg-white/5 border-white/10 focus:border-purple-500/50 h-11"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-zinc-300">Description</Label>
                <Textarea
                  value={form.description}
                  onChange={(e) => updateForm('description', e.target.value)}
                  placeholder="What's this drop about?"
                  className="bg-white/5 border-white/10 focus:border-purple-500/50 min-h-[100px]"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-zinc-300">Gate Type</Label>
                <Select value={form.gateType} onValueChange={(v) => updateForm('gateType', v)}>
                  <SelectTrigger className="bg-white/5 border-white/10 focus:border-purple-500/50 h-11">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-[#1a1a1e] border-white/10">
                    <SelectItem value="riddle" className="text-zinc-200 focus:bg-white/5">
                      <span className="flex items-center gap-2"><Lock className="w-4 h-4" /> Knowledge Gate (Riddle)</span>
                    </SelectItem>
                    <SelectItem value="timed" className="text-zinc-200 focus:bg-white/5">
                      <span className="flex items-center gap-2"><Clock className="w-4 h-4" /> Timed Access</span>
                    </SelectItem>
                    <SelectItem value="none" className="text-zinc-200 focus:bg-white/5">
                      <span className="flex items-center gap-2"><Globe className="w-4 h-4" /> Open Access</span>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {form.gateType === 'riddle' && (
                <div className="space-y-4 p-4 rounded-lg bg-white/[0.02] border border-white/5">
                  <div className="space-y-2">
                    <Label className="text-zinc-300">Gate Question</Label>
                    <Input
                      value={form.gateQuestion}
                      onChange={(e) => updateForm('gateQuestion', e.target.value)}
                      placeholder="e.g., What city was I born in?"
                      className="bg-white/5 border-white/10 focus:border-purple-500/50 h-11"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-zinc-300">Gate Answer</Label>
                    <Input
                      value={form.gateAnswer}
                      onChange={(e) => updateForm('gateAnswer', e.target.value)}
                      placeholder="The correct answer (case-insensitive)"
                      className="bg-white/5 border-white/10 focus:border-purple-500/50 h-11"
                    />
                  </div>
                </div>
              )}

              {form.gateType === 'timed' && (
                <div className="space-y-4 p-4 rounded-lg bg-white/[0.02] border border-white/5">
                  <div className="space-y-2">
                    <Label className="text-zinc-300">Start Time</Label>
                    <Input
                      type="datetime-local"
                      value={form.startsAt}
                      onChange={(e) => updateForm('startsAt', e.target.value)}
                      className="bg-white/5 border-white/10 focus:border-purple-500/50 h-11"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-zinc-300">End Time (Optional)</Label>
                    <Input
                      type="datetime-local"
                      value={form.expiresAt}
                      onChange={(e) => updateForm('expiresAt', e.target.value)}
                      className="bg-white/5 border-white/10 focus:border-purple-500/50 h-11"
                    />
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {/* Step 3: Design */}
          {step === 3 && (
            <motion.div key="design" initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }} className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-white mb-2 flex items-center gap-2">
                  <Palette className="w-6 h-6 text-purple-400" />
                  The Design
                </h2>
                <p className="text-zinc-400">Customize the look of your vault gate.</p>
              </div>

              <div className="space-y-3">
                <Label className="text-zinc-300">Glow Color</Label>
                <div className="flex items-center gap-2 mb-2">
                  <button
                    onClick={() => updateForm('glowColor', '')}
                    className={`px-3 py-1.5 rounded-lg border text-xs transition-all ${
                      !form.glowColor ? 'border-white bg-white/10 text-white' : 'border-white/10 text-zinc-400 hover:bg-white/5'
                    }`}
                  >
                    Inherit from profile
                  </button>
                </div>
                <div className="grid grid-cols-4 sm:grid-cols-8 gap-3">
                  {PRESET_COLORS.map((c) => (
                    <button
                      key={c.color}
                      onClick={() => updateForm('glowColor', c.color)}
                      className={`aspect-square rounded-xl border-2 transition-all ${
                        form.glowColor === c.color ? 'border-white scale-110' : 'border-transparent hover:border-white/30'
                      }`}
                      style={{ backgroundColor: c.color }}
                      title={c.label}
                    />
                  ))}
                </div>
                <Input
                  value={form.glowColor}
                  onChange={(e) => updateForm('glowColor', e.target.value)}
                  placeholder="Custom hex color"
                  className="bg-white/5 border-white/10 focus:border-purple-500/50 h-11"
                  maxLength={7}
                />
              </div>

              {/* Preview */}
              <div className="p-6 rounded-xl bg-[#0a0a0b] border border-white/10">
                <p className="text-xs text-zinc-500 mb-4">GATE PREVIEW</p>
                <div className="rounded-lg p-6 text-center" style={{ backgroundColor: accentColor + '08', borderColor: accentColor + '30', borderWidth: 1, boxShadow: `0 0 30px ${accentColor}20` }}>
                  <div className="w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center" style={{ boxShadow: `0 0 20px ${accentColor}40, 0 0 40px ${accentColor}20` }}>
                    <Lock className="w-8 h-8" style={{ color: accentColor }} />
                  </div>
                  <p className="text-xl font-bold text-white mb-1">{form.title || 'Untitled Vault'}</p>
                  <p className="text-sm text-zinc-400 mb-4">{form.description || 'No description'}</p>
                  <div className="inline-flex items-center gap-2 px-4 py-2 rounded-lg" style={{ backgroundColor: accentColor + '20', border: `1px solid ${accentColor}40` }}>
                    <Lock className="w-4 h-4" style={{ color: accentColor }} />
                    <span className="text-sm font-medium" style={{ color: accentColor }}>Unlock the Vault</span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Step 4: Settings */}
          {step === 4 && (
            <motion.div key="settings" initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }} className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-white mb-2 flex items-center gap-2">
                  <Settings2 className="w-6 h-6 text-purple-400" />
                  Settings
                </h2>
                <p className="text-zinc-400">Finalize your vault settings.</p>
              </div>

              <div className="space-y-2">
                <Label className="text-zinc-300">Max Listeners</Label>
                <Input
                  type="number"
                  value={form.maxListeners}
                  onChange={(e) => updateForm('maxListeners', parseInt(e.target.value) || -1)}
                  placeholder="-1 for unlimited"
                  className="bg-white/5 border-white/10 focus:border-purple-500/50 h-11"
                />
                <p className="text-xs text-zinc-500">-1 = unlimited</p>
              </div>

              <div className="space-y-2">
                <Label className="text-zinc-300">Status</Label>
                <Select value={form.status} onValueChange={(v) => updateForm('status', v)}>
                  <SelectTrigger className="bg-white/5 border-white/10 focus:border-purple-500/50 h-11">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-[#1a1a1e] border-white/10">
                    <SelectItem value="draft" className="text-zinc-200 focus:bg-white/5">Draft</SelectItem>
                    <SelectItem value="live" className="text-zinc-200 focus:bg-white/5">Go Live</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {form.status === 'live' && (
                <div className="p-4 rounded-lg bg-amber-500/10 border border-amber-500/20">
                  <p className="text-sm text-amber-400">⚠️ Once live, fans will be able to find and attempt to unlock this vault.</p>
                </div>
              )}

              {/* Summary */}
              <Card className="bg-white/[0.02] border-white/5 p-4">
                <h3 className="text-sm font-semibold text-white mb-3">Summary</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-zinc-400">Title</span>
                    <span className="text-white">{form.title || 'Untitled'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-400">Gate Type</span>
                    <span className="text-white capitalize">{form.gateType}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-400">Audio</span>
                    <span className={form.audioUrl ? 'text-green-400' : 'text-zinc-500'}>{form.audioUrl ? '✓ Uploaded' : 'None'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-400">Cover Art</span>
                    <span className={form.coverArt ? 'text-green-400' : 'text-zinc-500'}>{form.coverArt ? '✓ Uploaded' : 'None'}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-zinc-400">Glow Color</span>
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded" style={{ backgroundColor: accentColor }} />
                      <span className="text-white">{accentColor}</span>
                    </div>
                  </div>
                </div>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Next button */}
      <div className="sticky bottom-0 bg-[#0a0a0b]/80 backdrop-blur-xl border-t border-white/5 p-4">
        <div className="max-w-3xl mx-auto flex justify-end">
          <Button
            onClick={step < totalSteps ? () => setStep(step + 1) : handleSubmit}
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
                <Sparkles className="w-4 h-4 mr-2" />
                Create Vault
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
