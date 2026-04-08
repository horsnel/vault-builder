'use client';

import { motion } from 'framer-motion';
import { Lock, Music, Shield, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useStore } from '@/lib/store';

export default function LandingPage() {
  const navigate = useStore((s) => s.navigate);

  return (
    <div className="min-h-screen relative overflow-hidden grid-bg flex flex-col">
      {/* Animated gradient orbs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 -left-32 w-96 h-96 bg-purple-500/10 rounded-full blur-[128px]" />
        <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-purple-500/5 rounded-full blur-[128px]" />
      </div>

      {/* Hero Content */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 relative z-10">
        {/* Vault icon */}
        <motion.div
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 200, damping: 20, delay: 0.2 }}
          className="mb-8"
        >
          <div className="w-24 h-24 rounded-2xl bg-[#1a1a1e] border border-white/10 flex items-center justify-center animate-pulse-glow">
            <Lock className="w-12 h-12 text-purple-400" />
          </div>
        </motion.div>

        {/* Title */}
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="text-6xl sm:text-7xl md:text-8xl font-black tracking-tighter text-center mb-4"
        >
          <span className="glow-text text-white">THE</span>{' '}
          <span className="text-purple-400">VAULT</span>
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="text-lg sm:text-xl text-zinc-400 text-center max-w-lg mb-12"
        >
          Exclusive music drops. Protected. Personal. Private.
        </motion.p>

        {/* CTA Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.8 }}
          className="flex flex-col sm:flex-row gap-4 w-full max-w-md"
        >
          <Button
            onClick={() => navigate('artist-login')}
            className="flex-1 h-14 text-base font-semibold bg-purple-600 hover:bg-purple-500 text-white glow-button border-0"
          >
            I&apos;m an Artist
            <ChevronRight className="w-4 h-4 ml-2" />
          </Button>
          <Button
            onClick={() => navigate('fan-login')}
            variant="outline"
            className="flex-1 h-14 text-base font-semibold border-white/10 hover:border-purple-500/50 hover:bg-white/5 text-white"
          >
            I&apos;m a Fan
            <Music className="w-4 h-4 ml-2" />
          </Button>
        </motion.div>

        {/* Feature pills */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 1.2 }}
          className="flex flex-wrap justify-center gap-3 mt-16"
        >
          {[
            { icon: Shield, label: 'Anti-Piracy' },
            { icon: Music, label: 'Direct to Fans' },
            { icon: Lock, label: 'Private Drops' },
          ].map((item) => (
            <div
              key={item.label}
              className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-zinc-400 text-sm"
            >
              <item.icon className="w-4 h-4" />
              {item.label}
            </div>
          ))}
        </motion.div>
      </main>

      {/* Footer */}
      <motion.footer
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.4 }}
        className="py-6 flex flex-col sm:flex-row items-center justify-center gap-4 text-sm text-zinc-500 border-t border-white/5"
      >
        <span>&copy; {new Date().getFullYear()} The Vault</span>
        <div className="flex gap-4">
          <button onClick={() => navigate('legal-terms')} className="hover:text-zinc-300 transition-colors">
            Terms
          </button>
          <button onClick={() => navigate('legal-privacy')} className="hover:text-zinc-300 transition-colors">
            Privacy
          </button>
          <button onClick={() => navigate('legal-dmca')} className="hover:text-zinc-300 transition-colors">
            DMCA
          </button>
          <button onClick={() => navigate('legal-fan-terms')} className="hover:text-zinc-300 transition-colors">
            Fan Terms
          </button>
        </div>
      </motion.footer>
    </div>
  );
}
