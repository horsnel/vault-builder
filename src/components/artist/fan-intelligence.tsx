'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useAppStore } from '@/lib/store'
import { Trophy, Clock, Users, Zap, Crown, Star, Medal } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'

interface UnlockRecord {
  id: string
  fan: { username: string; avatar: string }
  vault: { title: string }
  answer: string
  solvedAt: string
  timeToSolve: number
  isSuperFan: boolean
}

interface FanStats {
  username: string
  avatar: string
  unlocks: number
  totalTime: number
  avgTime: number
}

export default function FanIntelligence() {
  const currentArtist = useAppStore((s) => s.currentArtist)
  const glowColor = useAppStore((s) => s.glowColor)
  const navigate = useAppStore((s) => s.navigate)

  const [recentUnlocks, setRecentUnlocks] = useState<UnlockRecord[]>([])
  const [superFans, setSuperFans] = useState<FanStats[]>([])
  const [loading, setLoading] = useState(true)
  const [sortBy, setSortBy] = useState<'recent' | 'fastest' | 'most'>('recent')

  useEffect(() => {
    loadStats()
  }, [currentArtist])

  const loadStats = async () => {
    if (!currentArtist?.id) return
    setLoading(true)
    try {
      const res = await fetch(`/api/artists/stats?artistId=${currentArtist.id}`)
      const data = await res.json()
      setRecentUnlocks(data.recentUnlocks || [])
      setSuperFans(data.superFans || [])
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  const sortedUnlocks = [...recentUnlocks].sort((a, b) => {
    if (sortBy === 'recent') return new Date(b.solvedAt).getTime() - new Date(a.solvedAt).getTime()
    if (sortBy === 'fastest') return a.timeToSolve - b.timeToSolve
    return 0
  })

  const avgSolveTime = recentUnlocks.length
    ? Math.round(recentUnlocks.reduce((s, u) => s + u.timeToSolve, 0) / recentUnlocks.length)
    : 0
  const fastestSolver = recentUnlocks.length
    ? [...recentUnlocks].sort((a, b) => a.timeToSolve - b.timeToSolve)[0]
    : null
  const uniqueFans = new Set(recentUnlocks.map((u) => u.fan.username)).size

  const formatTime = (seconds: number) => {
    if (seconds < 60) return `${seconds}s`
    const m = Math.floor(seconds / 60)
    const s = seconds % 60
    return `${m}m ${s}s`
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] p-4 sm:p-6 lg:p-8">
        <Skeleton className="h-10 w-48 bg-[#1a1a1a] mb-2" />
        <Skeleton className="h-5 w-72 bg-[#1a1a1a] mb-8" />
        <div className="grid grid-cols-3 gap-4 mb-8">
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} className="h-20 bg-[#1a1a1a] rounded-xl" />
          ))}
        </div>
        {[...Array(5)].map((_, i) => (
          <Skeleton key={i} className="h-16 bg-[#1a1a1a] rounded-xl mb-2" />
        ))}
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="mb-8">
        <motion.h1
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-2xl sm:text-3xl font-bold text-white"
        >
          Fan Intelligence
        </motion.h1>
        <p className="text-gray-500 text-sm mt-1">See who your superfans are</p>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0 }}
          className="p-4 rounded-xl border"
          style={{ background: '#111111', borderColor: '#222222' }}
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: `${glowColor}15`, color: glowColor }}>
              <Clock className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xl font-bold text-white">{formatTime(avgSolveTime)}</div>
              <div className="text-xs text-gray-500">Average Solve Time</div>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="p-4 rounded-xl border"
          style={{ background: '#111111', borderColor: '#222222' }}
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg flex items-center justify-center bg-yellow-500/10 text-yellow-500">
              <Trophy className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xl font-bold text-white">
                {fastestSolver ? fastestSolver.fan.username : '—'}
              </div>
              <div className="text-xs text-gray-500">
                {fastestSolver ? `Fastest: ${formatTime(fastestSolver.timeToSolve)}` : 'No solves yet'}
              </div>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="p-4 rounded-xl border"
          style={{ background: '#111111', borderColor: '#222222' }}
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg flex items-center justify-center bg-blue-500/10 text-blue-500">
              <Users className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xl font-bold text-white">{uniqueFans}</div>
              <div className="text-xs text-gray-500">Total Unique Fans</div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Sort controls */}
      <div className="flex items-center gap-2 mb-4">
        <span className="text-gray-500 text-sm mr-2">Sort by:</span>
        {[
          { val: 'recent' as const, label: 'Most Recent' },
          { val: 'fastest' as const, label: 'Fastest Solvers' },
        ].map((opt) => (
          <button
            key={opt.val}
            onClick={() => setSortBy(opt.val)}
            className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
            style={{
              background: sortBy === opt.val ? `${glowColor}15` : '#1a1a1a',
              color: sortBy === opt.val ? glowColor : '#888',
              border: `1px solid ${sortBy === opt.val ? glowColor : '#2a2a2a'}`,
            }}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {/* Unlock records */}
      {sortedUnlocks.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-16"
        >
          <div className="w-16 h-16 mx-auto rounded-2xl flex items-center justify-center mb-4"
            style={{ background: `${glowColor}0d`, border: `1px solid ${glowColor}22` }}>
            <Users className="w-8 h-8 text-gray-600" />
          </div>
          <p className="text-gray-400">No unlock data yet</p>
          <p className="text-gray-600 text-sm mt-1">When fans start unlocking your vaults, they&apos;ll appear here</p>
        </motion.div>
      ) : (
        <div className="space-y-2">
          {sortedUnlocks.map((unlock, i) => (
            <motion.div
              key={unlock.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.03 }}
              className="p-4 rounded-xl border flex items-center gap-4"
              style={{ background: '#111111', borderColor: '#1a1a1a' }}
            >
              {/* Avatar */}
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 text-white font-bold text-sm"
                style={{
                  background: `linear-gradient(135deg, ${glowColor}44, ${glowColor}22)`,
                }}
              >
                {unlock.fan.username[0].toUpperCase()}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-white font-medium text-sm truncate">
                    {unlock.fan.username}
                  </span>
                  {unlock.isSuperFan && (
                    <Badge className="bg-yellow-500/15 text-yellow-400 border-yellow-500/30 text-[10px] px-1.5 py-0">
                      <Crown className="w-3 h-3 mr-0.5" />
                      Super Fan
                    </Badge>
                  )}
                  {unlock.timeToSolve <= 10 && (
                    <Badge className="bg-orange-500/15 text-orange-400 border-orange-500/30 text-[10px] px-1.5 py-0">
                      <Zap className="w-3 h-3 mr-0.5" />
                      Lightning
                    </Badge>
                  )}
                </div>
                <div className="text-gray-500 text-xs truncate">
                  Unlocked &ldquo;{unlock.vault.title}&rdquo;
                </div>
              </div>

              {/* Time */}
              <div className="text-right shrink-0">
                <div
                  className="text-sm font-semibold"
                  style={{
                    color: unlock.timeToSolve <= 10 ? '#eab308' : unlock.timeToSolve <= 30 ? '#22c55e' : '#9ca3af',
                  }}
                >
                  {formatTime(unlock.timeToSolve)}
                </div>
                <div className="text-gray-600 text-[10px]">
                  {new Date(unlock.solvedAt).toLocaleDateString()}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Top fans section */}
      {superFans.length > 0 && (
        <div className="mt-10">
          <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Medal className="w-5 h-5 text-yellow-500" />
            Top Fans
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {superFans.slice(0, 6).map((fan, i) => (
              <motion.div
                key={fan.username}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="p-4 rounded-xl border"
                style={{ background: '#111111', borderColor: '#1a1a1a' }}
              >
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 text-white font-bold text-sm"
                    style={{
                      background: `linear-gradient(135deg, ${glowColor}44, ${glowColor}22)`,
                    }}
                  >
                    {fan.username[0].toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-white font-medium text-sm truncate">{fan.username}</div>
                    <div className="text-gray-500 text-xs">
                      {fan.unlocks} vault{fan.unlocks > 1 ? 's' : ''} &middot; Avg {formatTime(fan.avgTime)}
                    </div>
                  </div>
                  {i === 0 && <Star className="w-4 h-4 text-yellow-500 shrink-0" />}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
