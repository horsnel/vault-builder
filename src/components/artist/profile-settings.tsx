'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useAppStore } from '@/lib/store'
import {
  Instagram, Twitter, Youtube, Globe, Save, Check,
} from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'

const glowPresets = [
  { name: 'Purple', color: '#a855f7' },
  { name: 'Blue', color: '#3b82f6' },
  { name: 'Green', color: '#22c55e' },
  { name: 'Red', color: '#ef4444' },
  { name: 'Gold', color: '#eab308' },
  { name: 'Cyan', color: '#06b6d4' },
  { name: 'Pink', color: '#ec4899' },
  { name: 'Orange', color: '#f97316' },
]

const genres = ['Hip-Hop', 'R&B', 'Pop', 'Rock', 'Electronic', 'Jazz', 'Country', 'Latin', 'Other']

export default function ProfileSettings() {
  const currentArtist = useAppStore((s) => s.currentArtist)
  const setArtist = useAppStore((s) => s.setArtist)
  const setGlowColor = useAppStore((s) => s.setGlowColor)
  const glowColor = useAppStore((s) => s.glowColor)

  const [name, setName] = useState('')
  const [bio, setBio] = useState('')
  const [genre, setGenre] = useState('')
  const [selectedColor, setSelectedColor] = useState(glowColor)
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null)
  const [socialLinks, setSocialLinks] = useState({
    instagram: '',
    twitter: '',
    youtube: '',
    spotify: '',
  })
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    if (currentArtist) {
      setName(currentArtist.name || '')
      setBio(currentArtist.bio || '')
      setGenre(currentArtist.genre || '')
      setSelectedColor(currentArtist.glowColor || '#a855f7')
      try {
        const links = typeof currentArtist.socialLinks === 'string'
          ? JSON.parse(currentArtist.socialLinks)
          : currentArtist.socialLinks || {}
        setSocialLinks({
          instagram: links.instagram || '',
          twitter: links.twitter || '',
          youtube: links.youtube || '',
          spotify: links.spotify || '',
        })
      } catch {
        // ignore
      }
    }
  }, [currentArtist])

  const handleSave = async () => {
    setSaving(true)
    setSaved(false)
    try {
      const res = await fetch('/api/artists', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: currentArtist?.id,
          name,
          bio,
          genre,
          glowColor: selectedColor,
          avatar: avatarPreview || currentArtist?.avatar || '',
          socialLinks: { ...socialLinks },
        }),
      })
      const data = await res.json()
      if (data.artist) {
        setArtist(data.artist)
        setGlowColor(data.artist.glowColor)
        setSaved(true)
        setTimeout(() => setSaved(false), 3000)
      }
    } catch (e) {
      console.error(e)
    } finally {
      setSaving(false)
    }
  }

  const inputCls = 'bg-[#1a1a1a] border-[#2a2a2a] text-white placeholder:text-gray-600 focus:ring-0 h-11'
  const focusStyle = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    e.target.style.borderColor = selectedColor
    e.target.style.boxShadow = `0 0 0 2px ${selectedColor}33`
  }
  const blurStyle = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    e.target.style.borderColor = '#2a2a2a'
    e.target.style.boxShadow = 'none'
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] p-4 sm:p-6 lg:p-8">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-2xl mx-auto"
      >
        <h1 className="text-2xl sm:text-3xl font-bold text-white mb-8">Profile Settings</h1>

        {/* Avatar */}
        <div className="flex items-center gap-6 mb-8">
          <div
            className="w-20 h-20 rounded-full flex items-center justify-center text-white font-bold text-2xl shrink-0"
            style={{
              background: avatarPreview
                ? `url(${avatarPreview}) center/cover`
                : `linear-gradient(135deg, ${selectedColor}55, ${selectedColor}22)`,
              border: `2px solid ${selectedColor}44`,
              boxShadow: `0 0 20px ${selectedColor}22`,
            }}
          >
            {!avatarPreview && name?.[0]?.toUpperCase()}
          </div>
          <div>
            <label className="px-4 py-2 rounded-lg text-sm font-medium text-white cursor-pointer border border-[#2a2a2a] hover:border-[#444] transition-colors"
              style={{ background: '#1a1a1a' }}>
              Upload Avatar
              <input type="file" accept="image/*" className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  if (file) {
                    const reader = new FileReader()
                    reader.onload = (ev) => setAvatarPreview(ev.target?.result as string)
                    reader.readAsDataURL(file)
                  }
                }}
              />
            </label>
            <p className="text-gray-600 text-xs mt-2">JPG, PNG. Max 2MB</p>
          </div>
        </div>

        {/* Name */}
        <div className="space-y-2 mb-5">
          <Label className="text-gray-300 text-sm">Artist Name</Label>
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={inputCls}
            style={{ boxShadow: 'none' }}
            onFocus={focusStyle}
            onBlur={blurStyle}
          />
        </div>

        {/* Bio */}
        <div className="space-y-2 mb-5">
          <Label className="text-gray-300 text-sm">Bio</Label>
          <Textarea
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Tell fans about yourself..."
            className="bg-[#1a1a1a] border-[#2a2a2a] text-white placeholder:text-gray-600 focus:ring-0 min-h-[80px]"
            style={{ boxShadow: 'none' }}
            onFocus={focusStyle}
            onBlur={blurStyle}
          />
        </div>

        {/* Genre */}
        <div className="space-y-2 mb-5">
          <Label className="text-gray-300 text-sm">Genre</Label>
          <div className="flex flex-wrap gap-2">
            {genres.map((g) => (
              <button
                key={g}
                onClick={() => setGenre(g)}
                className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
                style={{
                  background: genre === g ? `${selectedColor}22` : '#1a1a1a',
                  border: `1px solid ${genre === g ? selectedColor : '#2a2a2a'}`,
                  color: genre === g ? selectedColor : '#888',
                }}
              >
                {g}
              </button>
            ))}
          </div>
        </div>

        {/* Social Links */}
        <div className="space-y-4 mb-8">
          <Label className="text-gray-300 text-sm">Social Links</Label>

          {[
            { key: 'instagram' as const, icon: Instagram, placeholder: 'https://instagram.com/...' },
            { key: 'twitter' as const, icon: Twitter, placeholder: 'https://twitter.com/...' },
            { key: 'youtube' as const, icon: Youtube, placeholder: 'https://youtube.com/...' },
            { key: 'spotify' as const, icon: Globe, placeholder: 'https://spotify.com/...' },
          ].map((social) => (
            <div key={social.key} className="flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
                style={{ background: '#1a1a1a', border: '1px solid #2a2a2a' }}
              >
                <social.icon className="w-4 h-4 text-gray-500" />
              </div>
              <Input
                value={socialLinks[social.key]}
                onChange={(e) =>
                  setSocialLinks((prev) => ({ ...prev, [social.key]: e.target.value }))
                }
                placeholder={social.placeholder}
                className={inputCls}
                style={{ boxShadow: 'none' }}
                onFocus={focusStyle}
                onBlur={blurStyle}
              />
            </div>
          ))}
        </div>

        {/* Glow Color */}
        <div className="space-y-3 mb-8">
          <Label className="text-gray-300 text-sm">Glow Color</Label>
          <div className="flex items-center gap-4">
            <div className="grid grid-cols-4 gap-2 flex-1">
              {glowPresets.map((preset) => (
                <button
                  key={preset.color}
                  onClick={() => setSelectedColor(preset.color)}
                  className="aspect-square rounded-lg flex items-center justify-center transition-all"
                  style={{
                    background: `${preset.color}15`,
                    border: `2px solid ${selectedColor === preset.color ? preset.color : '#2a2a2a'}`,
                    boxShadow: selectedColor === preset.color ? `0 0 15px ${preset.color}44` : 'none',
                  }}
                >
                  <div
                    className="w-6 h-6 rounded-full"
                    style={{ background: preset.color, boxShadow: `0 0 8px ${preset.color}66` }}
                  />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Save Button */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleSave}
          disabled={saving}
          className="w-full py-3 rounded-xl text-white font-semibold text-sm flex items-center justify-center gap-2 disabled:opacity-50"
          style={{
            background: saved
              ? '#22c55e'
              : `linear-gradient(135deg, ${selectedColor}, ${selectedColor}cc)`,
            boxShadow: saved
              ? '0 0 25px #22c55e44'
              : `0 0 25px ${selectedColor}44`,
          }}
        >
          {saved ? (
            <>
              <Check className="w-4 h-4" />
              Saved!
            </>
          ) : saving ? (
            <motion.div
              className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
            />
          ) : (
            <>
              <Save className="w-4 h-4" />
              Save Changes
            </>
          )}
        </motion.button>
      </motion.div>
    </div>
  )
}
