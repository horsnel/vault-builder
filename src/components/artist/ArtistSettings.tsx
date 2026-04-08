'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Save,
  Palette,
  Upload,
  X,
  User,
  Globe,
  Link2,
  Music,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useStore } from '@/lib/store';
import { toast } from 'sonner';

const GENRES = ['Hip-Hop', 'R&B', 'Pop', 'Rock', 'Electronic', 'Country', 'Jazz', 'Other'];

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

export default function ArtistSettings() {
  const navigate = useStore((s) => s.navigate);
  const artist = useStore((s) => s.artist);
  const setArtist = useStore((s) => s.setArtist);
  const setGlowColor = useStore((s) => s.setGlowColor);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState({
    name: artist?.name || '',
    bio: artist?.bio || '',
    genre: artist?.genre || '',
    glowColor: artist?.glowColor || '#a855f7',
    socialLinks: artist?.socialLinks || '{}',
  });

  useEffect(() => {
    if (!artist) {
      navigate('artist-login');
    }
  }, [artist, navigate]);

  const updateForm = (key: string, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const uploadAvatar = async (file: File) => {
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('type', 'cover');

      const res = await fetch('/api/upload', { method: 'POST', body: formData });
      const data = await res.json();

      if (res.ok && data.success) {
        toast.success('Avatar uploaded!');
        if (artist) {
          setArtist({ ...artist, avatar: data.url });
        }
      } else {
        toast.error(data.message || 'Upload failed');
      }
    } catch {
      toast.error('Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'register',
          email: artist?.email,
          password: 'placeholder',
          name: form.name,
          slug: artist?.slug,
          genre: form.genre,
          glowColor: form.glowColor,
          socialLinks: form.socialLinks,
        }),
      });

      if (res.ok) {
        if (artist) {
          const updated = {
            ...artist,
            name: form.name,
            bio: form.bio,
            genre: form.genre,
            glowColor: form.glowColor,
            socialLinks: form.socialLinks,
          };
          setArtist(updated);
          setGlowColor(form.glowColor);
        }
        toast.success('Settings saved!');
      } else {
        const data = await res.json();
        toast.error(data.message || 'Failed to save');
      }
    } catch {
      toast.error('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  // Parse social links
  const parseSocialLinks = () => {
    try {
      return JSON.parse(form.socialLinks || '{}');
    } catch {
      return {};
    }
  };

  const updateSocialLink = (key: string, value: string) => {
    const links = parseSocialLinks();
    links[key] = value;
    updateForm('socialLinks', JSON.stringify(links));
  };

  if (!artist) return null;

  return (
    <div className="min-h-screen bg-[#0a0a0b]">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-[#0a0a0b]/80 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate('artist-dashboard')} className="text-zinc-400 hover:text-white transition-colors">
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="text-lg font-semibold text-white">Settings</h1>
          </div>
          <Button
            onClick={handleSave}
            disabled={saving}
            className="h-9 px-4 text-sm bg-purple-600 hover:bg-purple-500 text-white glow-button border-0"
          >
            {saving ? (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <><Save className="w-4 h-4 mr-1.5" /> Save</>
            )}
          </Button>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* Avatar */}
        <section>
          <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <User className="w-5 h-5 text-purple-400" />
            Profile
          </h2>
          <div className="flex items-center gap-4 mb-6">
            <div
              className="w-20 h-20 rounded-2xl flex items-center justify-center overflow-hidden border border-white/10"
              style={{ boxShadow: `0 0 20px ${form.glowColor}30` }}
            >
              {artist.avatar ? (
                <img src={artist.avatar} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                <span className="text-2xl font-bold text-purple-400">{form.name.charAt(0)}</span>
              )}
            </div>
            <div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  const input = document.createElement('input');
                  input.type = 'file';
                  input.accept = 'image/jpeg,image/png,image/webp';
                  input.onchange = (e) => {
                    const file = (e.target as HTMLInputElement).files?.[0];
                    if (file) uploadAvatar(file);
                  };
                  input.click();
                }}
                disabled={uploading}
                className="border-white/10 text-zinc-300 hover:text-white hover:bg-white/5"
              >
                {uploading ? 'Uploading...' : 'Change Avatar'}
              </Button>
              <p className="text-xs text-zinc-500 mt-1">JPG, PNG, or WebP</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label className="text-zinc-300">Artist Name</Label>
              <Input
                value={form.name}
                onChange={(e) => updateForm('name', e.target.value)}
                className="bg-white/5 border-white/10 focus:border-purple-500/50 h-11"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-zinc-300">Bio</Label>
              <Textarea
                value={form.bio}
                onChange={(e) => updateForm('bio', e.target.value)}
                placeholder="Tell fans about yourself..."
                className="bg-white/5 border-white/10 focus:border-purple-500/50 min-h-[120px]"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-zinc-300">Genre</Label>
              <Select value={form.genre} onValueChange={(v) => updateForm('genre', v)}>
                <SelectTrigger className="bg-white/5 border-white/10 focus:border-purple-500/50 h-11">
                  <SelectValue placeholder="Select genre" />
                </SelectTrigger>
                <SelectContent className="bg-[#1a1a1e] border-white/10">
                  {GENRES.map((g) => (
                    <SelectItem key={g} value={g} className="text-zinc-200 focus:bg-white/5">{g}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </section>

        <Separator className="bg-white/5" />

        {/* Glow Color */}
        <section>
          <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Palette className="w-5 h-5 text-purple-400" />
            Glow Color
          </h2>
          <div className="grid grid-cols-4 sm:grid-cols-8 gap-3 mb-4">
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
            placeholder="#a855f7"
            className="bg-white/5 border-white/10 focus:border-purple-500/50 h-11 max-w-xs"
            maxLength={7}
          />
          <div className="mt-4 p-4 rounded-lg bg-[#0a0a0b] border border-white/10 text-center">
            <div
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border"
              style={{
                borderColor: form.glowColor + '40',
                boxShadow: `0 0 20px ${form.glowColor}40, 0 0 40px ${form.glowColor}20`,
                color: form.glowColor,
              }}
            >
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: form.glowColor }} />
              <span className="font-semibold">Preview</span>
            </div>
          </div>
        </section>

        <Separator className="bg-white/5" />

        {/* Social Links */}
        <section>
          <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Link2 className="w-5 h-5 text-purple-400" />
            Social Links
          </h2>
          <div className="space-y-3">
            {[
              { key: 'spotify', label: 'Spotify', placeholder: 'https://open.spotify.com/artist/...' },
              { key: 'instagram', label: 'Instagram', placeholder: 'https://instagram.com/...' },
              { key: 'twitter', label: 'Twitter/X', placeholder: 'https://x.com/...' },
              { key: 'youtube', label: 'YouTube', placeholder: 'https://youtube.com/@...' },
              { key: 'website', label: 'Website', placeholder: 'https://yourwebsite.com' },
            ].map((link) => (
              <div key={link.key} className="space-y-1">
                <label className="text-sm text-zinc-400">{link.label}</label>
                <Input
                  value={(parseSocialLinks() as Record<string, string>)[link.key] || ''}
                  onChange={(e) => updateSocialLink(link.key, e.target.value)}
                  placeholder={link.placeholder}
                  className="bg-white/5 border-white/10 focus:border-purple-500/50 h-10"
                />
              </div>
            ))}
          </div>
        </section>

        {/* Danger zone */}
        <section className="pt-4">
          <Separator className="bg-white/5 mb-6" />
          <div className="p-4 rounded-lg border border-red-500/20 bg-red-500/5">
            <h3 className="text-sm font-medium text-red-400 mb-1">Danger Zone</h3>
            <p className="text-xs text-zinc-500 mb-3">Account deletion is not available in this version.</p>
          </div>
        </section>
      </main>
    </div>
  );
}
