'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, KeyRound, Mail, User, ImageIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useStore } from '@/lib/store';
import { toast } from 'sonner';

export default function FanAuth({ mode }: { mode: 'login' | 'signup' }) {
  const navigate = useStore((s) => s.navigate);
  const setFan = useStore((s) => s.setFan);
  const [isLogin, setIsLogin] = useState(mode === 'login');
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    username: '',
    email: '',
    avatar: '',
  });

  const updateForm = (key: string, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch('/api/auth/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: form.email,
          username: form.username || form.email.split('@')[0],
          avatar: form.avatar,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        toast.error(data.message || 'Login failed');
        setLoading(false);
        return;
      }

      if (data.success && data.fan) {
        setFan(data.fan);
        toast.success(isLogin ? 'Welcome back!' : 'Key acquired! 🔑');
        navigate('fan-keychain');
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
              <KeyRound className="w-8 h-8 text-purple-400" />
            </div>
            <h1 className="text-2xl font-bold text-white mb-1">
              {isLogin ? "Fan Access" : 'Get Your Key'}
            </h1>
            <p className="text-zinc-400 text-sm">
              {isLogin
                ? 'Enter your email to access the vault'
                : 'Create your fan profile to start unlocking music'}
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <div className="space-y-2">
                <Label className="text-zinc-300">Username</Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                  <Input
                    type="text"
                    placeholder="your_fan_name"
                    value={form.username}
                    onChange={(e) => updateForm('username', e.target.value)}
                    className="pl-10 bg-white/5 border-white/10 focus:border-purple-500/50 h-11"
                  />
                </div>
              </div>
            )}

            <div className="space-y-2">
              <Label className="text-zinc-300">Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                <Input
                  type="email"
                  placeholder="fan@email.com"
                  value={form.email}
                  onChange={(e) => updateForm('email', e.target.value)}
                  className="pl-10 bg-white/5 border-white/10 focus:border-purple-500/50 h-11"
                  required
                />
              </div>
            </div>

            {!isLogin && (
              <div className="space-y-2">
                <Label className="text-zinc-300">Avatar URL <span className="text-zinc-500">(optional)</span></Label>
                <div className="relative">
                  <ImageIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                  <Input
                    type="url"
                    placeholder="https://example.com/avatar.jpg"
                    value={form.avatar}
                    onChange={(e) => updateForm('avatar', e.target.value)}
                    className="pl-10 bg-white/5 border-white/10 focus:border-purple-500/50 h-11"
                  />
                </div>
              </div>
            )}

            <Button
              type="submit"
              disabled={loading}
              className="w-full h-12 text-base font-semibold bg-purple-600 hover:bg-purple-500 text-white glow-button border-0 mt-2"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : isLogin ? (
                'Access Vault'
              ) : (
                'Get Your Key'
              )}
            </Button>
          </form>

          {/* Toggle */}
          <div className="mt-6 text-center text-sm text-zinc-400">
            {isLogin ? (
              <>
                New fan?{' '}
                <button onClick={() => setIsLogin(false)} className="text-purple-400 hover:text-purple-300 font-medium">
                  Create profile
                </button>
              </>
            ) : (
              <>
                Already have a key?{' '}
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
