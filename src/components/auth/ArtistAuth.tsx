'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Lock, Eye, EyeOff, Mail, User, Hash } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useStore } from '@/lib/store';
import { toast } from 'sonner';

const GENRES = [
  'Hip-Hop', 'R&B', 'Pop', 'Rock', 'Electronic', 'Country', 'Jazz', 'Other',
];

export default function ArtistAuth({ mode }: { mode: 'login' | 'signup' }) {
  const navigate = useStore((s) => s.navigate);
  const setArtist = useStore((s) => s.setArtist);
  const [isLogin, setIsLogin] = useState(mode === 'login');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    email: '',
    password: '',
    name: '',
    slug: '',
    genre: '',
  });

  const updateForm = (key: string, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isLogin) {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: form.email, password: form.password }),
        });
        const data = await res.json();

        if (!res.ok) {
          toast.error(data.message || 'Login failed');
          setLoading(false);
          return;
        }

        // Get full artist data from session
        const sessionRes = await fetch('/api/auth/session');
        const sessionData = await sessionRes.json();

        if (sessionData.success && sessionData.artist) {
          setArtist(sessionData.artist);
          toast.success('Welcome back to The Vault!');
          navigate('artist-dashboard');
        } else {
          toast.error('Session error. Please try again.');
        }
      } else {
        if (!form.name || !form.slug) {
          toast.error('Name and slug are required');
          setLoading(false);
          return;
        }

        const res = await fetch('/api/auth/signup', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: form.email,
            password: form.password,
            name: form.name,
            slug: form.slug,
            genre: form.genre,
          }),
        });
        const data = await res.json();

        if (!res.ok) {
          toast.error(data.message || 'Signup failed');
          setLoading(false);
          return;
        }

        // Get full artist data from session
        const sessionRes = await fetch('/api/auth/session');
        const sessionData = await sessionRes.json();

        if (sessionData.success && sessionData.artist) {
          setArtist(sessionData.artist);
          toast.success('Vault account created!');
          navigate('artist-onboarding');
        } else {
          toast.error('Session error. Please try again.');
        }
      }
    } catch {
      toast.error('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid-bg flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        {/* Back button */}
        <button
          onClick={() => navigate('landing')}
          className="flex items-center gap-2 text-zinc-400 hover:text-white mb-8 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>

        {/* Card */}
        <div className="bg-[#1a1a1e] rounded-2xl border border-white/10 p-8">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="w-16 h-16 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center mx-auto mb-4">
              <Lock className="w-8 h-8 text-purple-400" />
            </div>
            <h1 className="text-2xl font-bold text-white mb-1">
              {isLogin ? 'Enter the Vault' : 'Create Your Vault'}
            </h1>
            <p className="text-zinc-400 text-sm">
              {isLogin ? 'Sign in to your artist dashboard' : 'Set up your exclusive music platform'}
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <>
                <div className="space-y-2">
                  <Label className="text-zinc-300">Artist Name</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                    <Input
                      type="text"
                      placeholder="Your stage name"
                      value={form.name}
                      onChange={(e) => updateForm('name', e.target.value)}
                      className="pl-10 bg-white/5 border-white/10 focus:border-purple-500/50 h-11"
                      required
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-zinc-300">Slug (URL)</Label>
                  <div className="relative">
                    <Hash className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                    <Input
                      type="text"
                      placeholder="your-unique-slug"
                      value={form.slug}
                      onChange={(e) => updateForm('slug', e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
                      className="pl-10 bg-white/5 border-white/10 focus:border-purple-500/50 h-11"
                      required
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-zinc-300">Genre</Label>
                  <Select value={form.genre} onValueChange={(v) => updateForm('genre', v)}>
                    <SelectTrigger className="bg-white/5 border-white/10 focus:border-purple-500/50 h-11">
                      <SelectValue placeholder="Select your genre" />
                    </SelectTrigger>
                    <SelectContent className="bg-[#1a1a1e] border-white/10">
                      {GENRES.map((g) => (
                        <SelectItem key={g} value={g} className="text-zinc-200 focus:bg-white/5 focus:text-white">
                          {g}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </>
            )}

            <div className="space-y-2">
              <Label className="text-zinc-300">Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                <Input
                  type="email"
                  placeholder="artist@email.com"
                  value={form.email}
                  onChange={(e) => updateForm('email', e.target.value)}
                  className="pl-10 bg-white/5 border-white/10 focus:border-purple-500/50 h-11"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-zinc-300">Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                <Input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={form.password}
                  onChange={(e) => updateForm('password', e.target.value)}
                  className="pl-10 pr-10 bg-white/5 border-white/10 focus:border-purple-500/50 h-11"
                  required
                  minLength={6}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full h-12 text-base font-semibold bg-purple-600 hover:bg-purple-500 text-white glow-button border-0 mt-2"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : isLogin ? (
                'Enter the Vault'
              ) : (
                'Create Account'
              )}
            </Button>
          </form>

          {/* Demo credentials hint */}
          {isLogin && (
            <div className="mt-4 p-3 rounded-lg bg-purple-500/10 border border-purple-500/20 text-xs text-zinc-400">
              <p className="font-semibold text-purple-300 mb-1">Demo Access</p>
              <p>Email: <span className="text-zinc-200">demo@thevault.fm</span></p>
              <p>Password: <span className="text-zinc-200">password</span></p>
            </div>
          )}

          {/* Toggle */}
          <div className="mt-6 text-center text-sm text-zinc-400">
            {isLogin ? (
              <>
                New artist?{' '}
                <button onClick={() => setIsLogin(false)} className="text-purple-400 hover:text-purple-300 font-medium">
                  Create account
                </button>
              </>
            ) : (
              <>
                Already have an account?{' '}
                <button onClick={() => setIsLogin(true)} className="text-purple-400 hover:text-purple-300 font-medium">
                  Sign in
                </button>
              </>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
