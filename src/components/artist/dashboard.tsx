'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useAppStore } from '@/lib/store'
import {
  Plus, Eye, Trash2, Disc3, Users, Shield, Zap, Lock,
  Clock, Flame, Radio,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'

interface Vault {
  id: string
  title: string
  description: string
  status: string
  gateType: string
  unlockCount: number
  listenCount: number
  leakAttempts: number
  glowColor: string
  coverArt: string
  createdAt: string
  expiresAt: string | null
}

interface Stats {
  totalVaults: number
  activeVaults: number
  totalUnlocks: number
  totalListeners: number
  totalLeakAttempts: number
}

export default function Dashboard() {
  const navigate = useAppStore((s) => s.navigate)
  const currentArtist = useAppStore((s) => s.currentArtist)
  const glowColor = useAppStore((s) => s.glowColor)

  const [vaults, setVaults] = useState<Vault[]>([])
  const [stats, setStats] = useState<Stats | null>(null)
  const [loading, setLoading] = useState(true)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  useEffect(() => {
    loadData()
  }, [currentArtist])

  const loadData = async () => {
    if (!currentArtist?.id) return
    setLoading(true)
    try {
      const [vaultsRes, statsRes] = await Promise.all([
        fetch(`/api/vaults?artistId=${currentArtist.id}`),
        fetch(`/api/artists/stats?artistId=${currentArtist.id}`),
      ])
      const vaultsData = await vaultsRes.json()
      const statsData = await statsRes.json()
      setVaults(vaultsData.vaults || [])
      setStats(statsData)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  const deleteVault = async (id: string) => {
    setDeletingId(id)
    try {
      await fetch(`/api/vaults?id=${id}`, { method: 'DELETE' })
      setVaults(vaults.filter((v) => v.id !== id))
      loadData()
    } catch (e) {
      console.error(e)
    } finally {
      setDeletingId(null)
    }
  }

  const statCards = [
    { label: 'Active Vaults', value: stats?.activeVaults || 0, icon: Radio, color: glowColor },
    { label: 'Total Unlocks', value: stats?.totalUnlocks || 0, icon: Zap, color: '#22c55e' },
    { label: 'Total Listeners', value: stats?.totalListeners || 0, icon: Users, color: '#3b82f6' },
    { label: 'Leak Attempts Blocked', value: stats?.totalLeakAttempts || 0, icon: Shield, color: '#ef4444' },
  ]

  const statusBadge = (status: string) => {
    const colors: Record<string, string> = {
      live: '#22c55e',
      draft: '#eab308',
      expired: '#6b7280',
    }
    return (
      <Badge
        variant="outline"
        className="text-xs px-2 py-0.5 rounded-full"
        style={{
          borderColor: colors[status] || '#6b7280',
          color: colors[status] || '#6b7280',
          background: `${colors[status] || '#6b7280'}15`,
        }}
      >
        {status.toUpperCase()}
      </Badge>
    )
  }

  const gateIcon = (type: string) => {
    switch (type) {
      case 'riddle': return <Lock className="w-4 h-4" />
      case 'timed': return <Clock className="w-4 h-4" />
      default: return <Eye className="w-4 h-4" />
    }
  }

  const coverGradient = (index: number) => {
    const gradients = [
      'linear-gradient(135deg, #1a1a2e, #16213e)',
      'linear-gradient(135deg, #0f0c29, #302b63)',
      'linear-gradient(135deg, #1a1a1a, #2d1b69)',
      'linear-gradient(135deg, #1b1b1b, #3d1c02)',
    ]
    return gradients[index % gradients.length]
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] p-4 sm:p-6 lg:p-8">
        <Skeleton className="h-10 w-64 bg-[#1a1a1a] mb-8" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-24 bg-[#1a1a1a] rounded-xl" />
          ))}
        </div>
        <Skeleton className="h-12 w-48 bg-[#1a1a1a] mb-6" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} className="h-48 bg-[#1a1a1a] rounded-xl" />
          ))}
        </div>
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
          Welcome back,{' '}
          <span style={{ color: glowColor }}>{currentArtist?.name}</span>
        </motion.h1>
        <p className="text-gray-500 text-sm mt-1">Here&apos;s your vault overview</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {statCards.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="p-4 sm:p-5 rounded-xl border"
            style={{
              background: '#111111',
              borderColor: `${stat.color}22`,
            }}
          >
            <div className="flex items-center justify-between mb-3">
              <div
                className="w-9 h-9 rounded-lg flex items-center justify-center"
                style={{ background: `${stat.color}15`, color: stat.color }}
              >
                <stat.icon className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-bold text-white">{stat.value}</div>
            <div className="text-xs text-gray-500 mt-1">{stat.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Create Button */}
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={() => navigate('create-vault')}
        className="w-full sm:w-auto mb-8 px-6 py-3 rounded-xl text-white font-semibold text-sm transition-all flex items-center justify-center gap-2"
        style={{
          background: `linear-gradient(135deg, ${glowColor}, ${glowColor}cc)`,
          boxShadow: `0 0 25px ${glowColor}44`,
        }}
      >
        <Plus className="w-4 h-4" />
        Create New Vault
      </motion.button>

      {/* Vaults */}
      <h2 className="text-xl font-semibold text-white mb-4">Your Vaults</h2>

      {vaults.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-16"
        >
          <div
            className="w-16 h-16 mx-auto rounded-2xl flex items-center justify-center mb-4"
            style={{
              background: `${glowColor}0d`,
              border: `1px solid ${glowColor}22`,
            }}
          >
            <Disc3 className="w-8 h-8 text-gray-600" />
          </div>
          <p className="text-gray-400 mb-2">No vaults yet</p>
          <p className="text-gray-600 text-sm">
            Create your first vault and share music with your fans
          </p>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {vaults.map((vault, i) => (
            <motion.div
              key={vault.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              whileHover={{ y: -2 }}
              className="rounded-xl border overflow-hidden cursor-pointer group"
              style={{
                background: '#111111',
                borderColor: '#222222',
              }}
              onClick={() => navigate('vault', { vaultId: vault.id })}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = `${vault.glowColor}44`
                e.currentTarget.style.boxShadow = `0 0 20px ${vault.glowColor}11`
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = '#222222'
                e.currentTarget.style.boxShadow = 'none'
              }}
            >
              {/* Cover art placeholder */}
              <div
                className="h-32 relative"
                style={{ background: coverGradient(i) }}
              >
                <div className="absolute top-3 right-3">
                  {statusBadge(vault.status)}
                </div>
                <div className="absolute bottom-3 left-3">
                  <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center bg-black/40 backdrop-blur-sm"
                    style={{ color: vault.glowColor }}
                  >
                    {gateIcon(vault.gateType)}
                  </div>
                </div>
              </div>

              <div className="p-4">
                <h3 className="text-white font-semibold text-sm mb-1 truncate">
                  {vault.title}
                </h3>
                <p className="text-gray-500 text-xs truncate mb-3">
                  {vault.description || 'No description'}
                </p>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1">
                      <Flame className="w-3 h-3 text-gray-500" />
                      <span className="text-xs text-gray-400">{vault.unlockCount}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Eye className="w-3 h-3 text-gray-500" />
                      <span className="text-xs text-gray-400">{vault.listenCount}</span>
                    </div>
                  </div>

                  {vault.status === 'draft' && (
                    <div className="flex gap-1">
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          navigate('create-vault', { editId: vault.id })
                        }}
                        className="p-1.5 rounded-lg hover:bg-[#222] transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5 text-gray-500" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          deleteVault(vault.id)
                        }}
                        className="p-1.5 rounded-lg hover:bg-red-500/10 transition-colors"
                        disabled={deletingId === vault.id}
                      >
                        <Trash2 className="w-3.5 h-3.5 text-gray-500 hover:text-red-400" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}
