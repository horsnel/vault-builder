'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { useAppStore } from '@/lib/store'
import { Music, ArrowLeft } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'

export default function LoginPage() {
  const navigate = useAppStore((s) => s.navigate)
  const goBack = useAppStore((s) => s.goBack)
  const setArtist = useAppStore((s) => s.setArtist)
  const setGlowColor = useAppStore((s) => s.setGlowColor)
  const glowColor = useAppStore((s) => s.glowColor)

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'login', email, password }),
      })
      const data = await res.json()

      if (!res.ok) {
        setError(data.error || 'Login failed')
        return
      }

      setArtist(data.artist)
      setGlowColor(data.artist.glowColor || '#a855f7')

      if (!data.artist.genre || !data.artist.bio) {
        navigate('onboarding')
      } else {
        navigate('dashboard')
      }
    } catch {
      setError('Network error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        {/* Back button */}
        <button
          onClick={goBack}
          className="flex items-center gap-2 text-gray-500 hover:text-gray-300 transition-colors mb-8"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="text-sm">Back</span>
        </button>

        {/* Logo */}
        <div className="text-center mb-8">
          <div
            className="w-16 h-16 mx-auto rounded-2xl flex items-center justify-center mb-4"
            style={{
              background: `linear-gradient(135deg, ${glowColor}22, ${glowColor}08)`,
              border: `1px solid ${glowColor}33`,
              boxShadow: `0 0 30px ${glowColor}1a`,
            }}
          >
            <Music className="w-8 h-8" style={{ color: glowColor }} />
          </div>
          <h1 className="text-2xl font-bold text-white">Welcome Back</h1>
          <p className="text-gray-500 text-sm mt-1">Enter The Vault</p>
        </div>

        {/* Login Card */}
        <div
          className="rounded-2xl p-6 sm:p-8"
          style={{
            background: '#111111',
            border: `1px solid ${glowColor}22`,
            boxShadow: `0 0 40px ${glowColor}0d`,
          }}
        >
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-gray-300 text-sm">
                Email
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="artist@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="bg-[#1a1a1a] border-[#2a2a2a] text-white placeholder:text-gray-600 focus:ring-0 h-11"
                style={{
                  boxShadow: 'none',
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = glowColor
                  e.target.style.boxShadow = `0 0 0 2px ${glowColor}33`
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = '#2a2a2a'
                  e.target.style.boxShadow = 'none'
                }}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-gray-300 text-sm">
                Password
              </Label>
              <Input
                id="password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="bg-[#1a1a1a] border-[#2a2a2a] text-white placeholder:text-gray-600 focus:ring-0 h-11"
                style={{
                  boxShadow: 'none',
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = glowColor
                  e.target.style.boxShadow = `0 0 0 2px ${glowColor}33`
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = '#2a2a2a'
                  e.target.style.boxShadow = 'none'
                }}
              />
            </div>

            {error && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-red-400 text-sm"
              >
                {error}
              </motion.p>
            )}

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl text-white font-semibold text-base transition-all disabled:opacity-50"
              style={{
                background: `linear-gradient(135deg, ${glowColor}, ${glowColor}cc)`,
                boxShadow: `0 0 25px ${glowColor}44, 0 4px 15px rgba(0,0,0,0.3)`,
              }}
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <motion.div
                    className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                  />
                  Entering...
                </span>
              ) : (
                'Enter'
              )}
            </motion.button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-gray-500 text-sm">
              Don&apos;t have an account?{' '}
              <button
                onClick={() => navigate('signup')}
                className="font-medium transition-colors"
                style={{ color: glowColor }}
              >
                Sign Up
              </button>
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
