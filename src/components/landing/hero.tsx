'use client'

import { motion } from 'framer-motion'
import { useAppStore } from '@/lib/store'
import { Shield, Music, Clock, Trophy, ChevronRight } from 'lucide-react'

const features = [
  {
    icon: Shield,
    title: 'Knowledge Gates',
    description: 'Protect your music with riddles, trivia, or timed releases that only true fans can solve.',
  },
  {
    icon: Music,
    title: 'Secure Streaming',
    description: 'Military-grade audio protection with self-destructing streams and anti-download measures.',
  },
  {
    icon: Clock,
    title: 'Self-Destruct Drops',
    description: 'Set expiration timers on exclusive listens. Once time runs out, the vault seals forever.',
  },
  {
    icon: Trophy,
    title: 'Fan Badges',
    description: 'Reward your earliest listeners with Super Fan status and build a loyal community.',
  },
]

const stats = [
  { value: '500+', label: 'Artists' },
  { value: '2M+', label: 'Unlocks' },
  { value: '150K+', label: 'Fans' },
  { value: '10M+', label: 'Streams' },
]

export default function Hero() {
  const navigate = useAppStore((s) => s.navigate)
  const glowColor = useAppStore((s) => s.glowColor)

  return (
    <div className="min-h-screen bg-[#0a0a0a] relative overflow-hidden">
      {/* Animated gradient background */}
      <div
        className="absolute inset-0 opacity-20"
        style={{
          background: `radial-gradient(ellipse at 50% 0%, ${glowColor}33 0%, transparent 60%),
                       radial-gradient(ellipse at 80% 50%, ${glowColor}1a 0%, transparent 50%),
                       radial-gradient(ellipse at 20% 80%, ${glowColor}0d 0%, transparent 50%)`,
        }}
      />

      {/* Floating music particles */}
      <div className="absolute inset-0 pointer-events-none">
        {[...Array(6)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute rounded-full"
            style={{
              width: 4 + i * 2,
              height: 4 + i * 2,
              background: glowColor,
              left: `${15 + i * 15}%`,
              top: `${20 + i * 10}%`,
              opacity: 0.15 + i * 0.05,
            }}
            animate={{
              y: [0, -30, 0],
              opacity: [0.15 + i * 0.05, 0.3, 0.15 + i * 0.05],
            }}
            transition={{
              duration: 3 + i,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: i * 0.5,
            }}
          />
        ))}
      </div>

      {/* Hero content */}
      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-4 text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <div className="mb-6">
            <motion.div
              className="w-20 h-20 mx-auto rounded-2xl flex items-center justify-center"
              style={{
                background: `linear-gradient(135deg, ${glowColor}22, ${glowColor}08)`,
                border: `1px solid ${glowColor}44`,
                boxShadow: `0 0 40px ${glowColor}22`,
              }}
              animate={{
                boxShadow: [
                  `0 0 40px ${glowColor}22`,
                  `0 0 60px ${glowColor}33`,
                  `0 0 40px ${glowColor}22`,
                ],
              }}
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            >
              <Music className="w-10 h-10" style={{ color: glowColor }} />
            </motion.div>
          </div>

          <h1
            className="text-5xl sm:text-7xl md:text-8xl font-black tracking-tighter text-white mb-6"
            style={{
              textShadow: `0 0 80px ${glowColor}44, 0 0 160px ${glowColor}22`,
            }}
          >
            THE VAULT
          </h1>

          <p className="text-gray-400 text-lg sm:text-xl max-w-2xl mx-auto mb-10 leading-relaxed">
            Where artists share music with their true fans.
            <span className="text-white font-medium"> First. Private. Secure.</span>
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => navigate('signup')}
              className="px-8 py-4 rounded-xl text-white font-semibold text-lg transition-all"
              style={{
                background: `linear-gradient(135deg, ${glowColor}, ${glowColor}cc)`,
                boxShadow: `0 0 30px ${glowColor}55, 0 4px 20px rgba(0,0,0,0.3)`,
              }}
            >
              Enter as Artist
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => navigate('vault', { vaultId: 'demo' })}
              className="px-8 py-4 rounded-xl text-white font-semibold text-lg transition-all border"
              style={{
                borderColor: `${glowColor}55`,
                background: `${glowColor}0d`,
                boxShadow: `0 0 20px ${glowColor}22`,
              }}
            >
              Enter as Fan
            </motion.button>
          </div>
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          className="absolute bottom-8 left-1/2 -translate-x-1/2"
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <ChevronRight className="w-6 h-6 text-gray-600 rotate-90" />
        </motion.div>
      </div>

      {/* Stats bar */}
      <div className="relative z-10 border-t border-white/5 py-8">
        <div className="max-w-4xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + i * 0.1 }}
              className="text-center"
            >
              <div
                className="text-3xl font-bold text-white mb-1"
                style={{ color: glowColor }}
              >
                {stat.value}
              </div>
              <div className="text-gray-500 text-sm uppercase tracking-wider">
                {stat.label}
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Features section */}
      <div className="relative z-10 py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <motion.h2
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-3xl sm:text-4xl font-bold text-white text-center mb-4"
          >
            Everything You Need to{' '}
            <span style={{ color: glowColor }}>Protect Your Sound</span>
          </motion.h2>
          <p className="text-gray-500 text-center mb-12 max-w-xl mx-auto">
            A complete toolkit for artists who want to share exclusive music without risking leaks.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, i) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                whileHover={{ y: -4 }}
                className="p-6 rounded-2xl border transition-colors"
                style={{
                  background: '#111111',
                  borderColor: `${glowColor}15`,
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = `${glowColor}44`
                  e.currentTarget.style.boxShadow = `0 0 30px ${glowColor}15`
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = `${glowColor}15`
                  e.currentTarget.style.boxShadow = 'none'
                }}
              >
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center mb-4"
                  style={{
                    background: `${glowColor}15`,
                    color: glowColor,
                  }}
                >
                  <feature.icon className="w-6 h-6" />
                </div>
                <h3 className="text-white font-semibold text-lg mb-2">
                  {feature.title}
                </h3>
                <p className="text-gray-500 text-sm leading-relaxed">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/5 py-8 px-4">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-gray-600 text-sm">
            &copy; {new Date().getFullYear()} The Vault. All rights reserved.
          </div>
          <div className="flex gap-6">
            <button
              onClick={() => navigate('terms')}
              className="text-gray-500 text-sm hover:text-gray-300 transition-colors"
            >
              Terms
            </button>
            <button
              onClick={() => navigate('privacy')}
              className="text-gray-500 text-sm hover:text-gray-300 transition-colors"
            >
              Privacy
            </button>
            <button
              onClick={() => navigate('dmca')}
              className="text-gray-500 text-sm hover:text-gray-300 transition-colors"
            >
              DMCA
            </button>
          </div>
        </div>
      </footer>
    </div>
  )
}
