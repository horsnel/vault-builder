'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAppStore } from '@/lib/store'
import {
  Upload, ArrowLeft, ChevronRight, Check, Disc3, Lock, Clock, Eye,
} from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'

const slideVariants = {
  enter: (dir: number) => ({ x: dir > 0 ? 300 : -300, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (dir: number) => ({ x: dir > 0 ? -300 : 300, opacity: 0 }),
}

const glowPresets = [
  '#a855f7', '#3b82f6', '#22c55e', '#ef4444',
  '#eab308', '#06b6d4', '#ec4899', '#f97316',
]

const steps = ['Upload', 'Details', 'Design', 'Review']

export default function VaultCreator() {
  const navigate = useAppStore((s) => s.navigate)
  const currentArtist = useAppStore((s) => s.currentArtist)
  const glowColor = useAppStore((s) => s.glowColor)

  const [step, setStep] = useState(0)
  const [direction, setDirection] = useState(0)
  const [saving, setSaving] = useState(false)

  // Form data
  const [audioFile, setAudioFile] = useState<File | null>(null)
  const [coverFile, setCoverFile] = useState<File | null>(null)
  const [coverPreview, setCoverPreview] = useState<string | null>(null)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [gateType, setGateType] = useState('riddle')
  const [gateQuestion, setGateQuestion] = useState('')
  const [gateAnswer, setGateAnswer] = useState('')
  const [startsAt, setStartsAt] = useState('')
  const [expiresAt, setExpiresAt] = useState('')
  const [vaultColor, setVaultColor] = useState(glowColor)

  const fileInputRef = useRef<HTMLInputElement>(null)
  const coverInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const params = useAppStore.getState().viewParams
    if (params.editId) {
      loadVault(params.editId)
    }
  }, [])

  const loadVault = async (id: string) => {
    try {
      const res = await fetch(`/api/vaults?id=${id}`)
      const data = await res.json()
      if (data.vault) {
        const v = data.vault
        setTitle(v.title)
        setDescription(v.description)
        setGateType(v.gateType)
        setGateQuestion(v.gateQuestion)
        setGateAnswer(v.gateAnswer)
        setVaultColor(v.glowColor || glowColor)
        if (v.startsAt) setStartsAt(v.startsAt.slice(0, 16))
        if (v.expiresAt) setExpiresAt(v.expiresAt.slice(0, 16))
      }
    } catch (e) {
      console.error(e)
    }
  }

  const handleCoverSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setCoverFile(file)
      const reader = new FileReader()
      reader.onload = (ev) => setCoverPreview(ev.target?.result as string)
      reader.readAsDataURL(file)
    }
  }

  const goNext = () => {
    if (step < 3) {
      setDirection(1)
      setStep(step + 1)
    } else {
      createVault()
    }
  }

  const goPrev = () => {
    if (step > 0) {
      setDirection(-1)
      setStep(step - 1)
    }
  }

  const createVault = async () => {
    setSaving(true)
    try {
      const res = await fetch('/api/vaults', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          artistId: currentArtist?.id,
          title,
          description,
          audioUrl: audioFile ? `/uploads/${audioFile.name}` : '',
          coverArt: coverPreview || '',
          gateType,
          gateQuestion,
          gateAnswer,
          glowColor: vaultColor,
          startsAt: startsAt || null,
          expiresAt: expiresAt || null,
        }),
      })
      const data = await res.json()
      if (data.vault) {
        navigate('dashboard')
      }
    } catch (e) {
      console.error(e)
    } finally {
      setSaving(false)
    }
  }

  const inputCls = 'bg-[#1a1a1a] border-[#2a2a2a] text-white placeholder:text-gray-600 focus:ring-0 h-11'
  const focusStyle = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    e.target.style.borderColor = glowColor
    e.target.style.boxShadow = `0 0 0 2px ${glowColor}33`
  }
  const blurStyle = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    e.target.style.borderColor = '#2a2a2a'
    e.target.style.boxShadow = 'none'
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex flex-col">
      {/* Top bar */}
      <div className="p-4 sm:p-6 flex items-center justify-between">
        <button
          onClick={() => navigate('dashboard')}
          className="flex items-center gap-2 text-gray-500 hover:text-gray-300 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="text-sm">Back</span>
        </button>
        <h1 className="text-white font-semibold">Create Vault</h1>
        <div className="w-16" />
      </div>

      {/* Step progress */}
      <div className="px-6 sm:px-12 mb-8">
        <div className="flex items-center gap-2">
          {steps.map((s, i) => (
            <div key={s} className="flex items-center gap-2 flex-1">
              <div
                className="flex items-center justify-center w-7 h-7 rounded-full text-xs font-bold shrink-0"
                style={{
                  background: i <= step ? `${glowColor}22` : '#1a1a1a',
                  color: i <= step ? glowColor : '#555',
                  border: `1px solid ${i <= step ? glowColor : '#2a2a2a'}`,
                }}
              >
                {i < step ? <Check className="w-3.5 h-3.5" /> : i + 1}
              </div>
              {i < steps.length - 1 && (
                <div
                  className="h-0.5 flex-1 rounded-full"
                  style={{ background: i < step ? glowColor : '#222' }}
                />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Steps content */}
      <div className="flex-1 overflow-auto px-4 sm:px-8 pb-12">
        <div className="max-w-lg mx-auto">
          <AnimatePresence mode="wait" custom={direction}>
            {/* Step 1: Upload */}
            {step === 0 && (
              <motion.div
                key="upload"
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.3 }}
              >
                <h2 className="text-2xl font-bold text-white mb-6">Upload Your Music</h2>

                {/* Audio upload zone */}
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all mb-4"
                  style={{
                    background: audioFile ? `${glowColor}08` : '#111111',
                    borderColor: audioFile ? glowColor : '#2a2a2a',
                  }}
                >
                  <Upload className="w-8 h-8 mx-auto mb-3" style={{ color: glowColor }} />
                  <p className="text-white font-medium text-sm mb-1">
                    {audioFile ? audioFile.name : 'Upload Audio File'}
                  </p>
                  <p className="text-gray-500 text-xs">
                    MP3, WAV, FLAC, AAC (Max 50MB)
                  </p>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="audio/*"
                  className="hidden"
                  onChange={(e) => setAudioFile(e.target.files?.[0] || null)}
                />

                {/* Cover art upload */}
                <div
                  onClick={() => coverInputRef.current?.click()}
                  className="border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all"
                  style={{
                    background: '#111111',
                    borderColor: coverPreview ? glowColor : '#2a2a2a',
                  }}
                >
                  {coverPreview ? (
                    <div
                      className="w-24 h-24 mx-auto rounded-xl bg-cover bg-center mb-3"
                      style={{ backgroundImage: `url(${coverPreview})` }}
                    />
                  ) : (
                    <>
                      <Disc3 className="w-8 h-8 mx-auto mb-3 text-gray-600" />
                      <p className="text-white font-medium text-sm mb-1">Add Cover Art</p>
                      <p className="text-gray-500 text-xs">JPG, PNG, WebP</p>
                    </>
                  )}
                </div>
                <input
                  ref={coverInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleCoverSelect}
                />
              </motion.div>
            )}

            {/* Step 2: Details */}
            {step === 1 && (
              <motion.div
                key="details"
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.3 }}
                className="space-y-5"
              >
                <h2 className="text-2xl font-bold text-white mb-6">Vault Details</h2>

                <div className="space-y-2">
                  <Label className="text-gray-300 text-sm">Title</Label>
                  <Input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Track or album name"
                    className={inputCls}
                    onFocus={focusStyle}
                    onBlur={blurStyle}
                    style={{ boxShadow: 'none' }}
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-gray-300 text-sm">Description</Label>
                  <Textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Tell fans what this vault contains..."
                    className="bg-[#1a1a1a] border-[#2a2a2a] text-white placeholder:text-gray-600 focus:ring-0 min-h-[100px]"
                    onFocus={focusStyle}
                    onBlur={blurStyle}
                    style={{ boxShadow: 'none' }}
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-gray-300 text-sm">Gate Type</Label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { val: 'riddle', icon: Lock, label: 'Riddle' },
                      { val: 'timed', icon: Clock, label: 'Timed' },
                      { val: 'none', icon: Eye, label: 'None' },
                    ].map((opt) => (
                      <motion.button
                        key={opt.val}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setGateType(opt.val)}
                        className="p-3 rounded-xl flex flex-col items-center gap-2 transition-all"
                        style={{
                          background: gateType === opt.val ? `${glowColor}15` : '#1a1a1a',
                          border: `1px solid ${gateType === opt.val ? glowColor : '#2a2a2a'}`,
                          color: gateType === opt.val ? glowColor : '#888',
                        }}
                      >
                        <opt.icon className="w-5 h-5" />
                        <span className="text-xs font-medium">{opt.label}</span>
                      </motion.button>
                    ))}
                  </div>
                </div>

                {gateType === 'riddle' && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="space-y-3"
                  >
                    <div className="space-y-2">
                      <Label className="text-gray-300 text-sm">Gate Question</Label>
                      <Input
                        value={gateQuestion}
                        onChange={(e) => setGateQuestion(e.target.value)}
                        placeholder="e.g. What city am I from?"
                        className={inputCls}
                        onFocus={focusStyle}
                        onBlur={blurStyle}
                        style={{ boxShadow: 'none' }}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-gray-300 text-sm">Gate Answer</Label>
                      <Input
                        value={gateAnswer}
                        onChange={(e) => setGateAnswer(e.target.value)}
                        placeholder="The correct answer (case-insensitive)"
                        className={inputCls}
                        onFocus={focusStyle}
                        onBlur={blurStyle}
                        style={{ boxShadow: 'none' }}
                      />
                    </div>
                  </motion.div>
                )}

                {gateType === 'timed' && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="space-y-3"
                  >
                    <div className="space-y-2">
                      <Label className="text-gray-300 text-sm">Start Time</Label>
                      <Input
                        type="datetime-local"
                        value={startsAt}
                        onChange={(e) => setStartsAt(e.target.value)}
                        className={inputCls}
                        onFocus={focusStyle}
                        onBlur={blurStyle}
                        style={{ boxShadow: 'none', colorScheme: 'dark' }}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-gray-300 text-sm">Expiry Time</Label>
                      <Input
                        type="datetime-local"
                        value={expiresAt}
                        onChange={(e) => setExpiresAt(e.target.value)}
                        className={inputCls}
                        onFocus={focusStyle}
                        onBlur={blurStyle}
                        style={{ boxShadow: 'none', colorScheme: 'dark' }}
                      />
                    </div>
                  </motion.div>
                )}
              </motion.div>
            )}

            {/* Step 3: Design */}
            {step === 2 && (
              <motion.div
                key="design"
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.3 }}
              >
                <h2 className="text-2xl font-bold text-white mb-6">Design Your Vault</h2>

                <p className="text-gray-400 text-sm mb-6">
                  Choose the accent color for this vault&apos;s gate experience.
                </p>

                {/* Preview */}
                <div
                  className="rounded-2xl p-6 mb-6 text-center"
                  style={{
                    background: `linear-gradient(135deg, ${vaultColor}15, ${vaultColor}05)`,
                    border: `1px solid ${vaultColor}33`,
                    boxShadow: `0 0 40px ${vaultColor}11`,
                  }}
                >
                  <div
                    className="w-12 h-12 mx-auto rounded-xl flex items-center justify-center mb-3"
                    style={{ background: `${vaultColor}22` }}
                  >
                    <Lock className="w-6 h-6" style={{ color: vaultColor }} />
                  </div>
                  <p className="text-white font-semibold text-sm mb-1">{title || 'Vault Title'}</p>
                  <p className="text-gray-500 text-xs">{currentArtist?.name}</p>
                  <div
                    className="mt-4 inline-block px-4 py-2 rounded-lg text-xs font-semibold"
                    style={{
                      background: `${vaultColor}22`,
                      color: vaultColor,
                      boxShadow: `0 0 15px ${vaultColor}33`,
                    }}
                  >
                    UNLOCK
                  </div>
                </div>

                {/* Color presets */}
                <div className="grid grid-cols-4 gap-3">
                  {glowPresets.map((color) => (
                    <motion.button
                      key={color}
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setVaultColor(color)}
                      className="relative aspect-square rounded-xl flex items-center justify-center transition-all"
                      style={{
                        background: `${color}15`,
                        border: `2px solid ${vaultColor === color ? color : '#2a2a2a'}`,
                        boxShadow: vaultColor === color ? `0 0 20px ${color}44` : 'none',
                      }}
                    >
                      <div
                        className="w-8 h-8 rounded-full"
                        style={{ background: color, boxShadow: `0 0 12px ${color}66` }}
                      />
                      {vaultColor === color && (
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          className="absolute -top-1 -right-1 w-4 h-4 rounded-full flex items-center justify-center"
                          style={{ background: color }}
                        >
                          <Check className="w-2.5 h-2.5 text-white" />
                        </motion.div>
                      )}
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Step 4: Review */}
            {step === 3 && (
              <motion.div
                key="review"
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.3 }}
                className="space-y-4"
              >
                <h2 className="text-2xl font-bold text-white mb-6">Review & Create</h2>

                {/* Mini vault preview */}
                <div
                  className="rounded-2xl overflow-hidden"
                  style={{
                    background: '#111111',
                    border: `1px solid ${vaultColor}22`,
                  }}
                >
                  <div
                    className="h-32"
                    style={{
                      background: coverPreview
                        ? `url(${coverPreview}) center/cover`
                        : `linear-gradient(135deg, ${vaultColor}22, #1a1a1a)`,
                    }}
                  />
                  <div className="p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="text-white font-semibold">{title || 'Untitled'}</h3>
                      <span
                        className="text-xs px-2 py-1 rounded-full"
                        style={{
                          background: `${vaultColor}15`,
                          color: vaultColor,
                        }}
                      >
                        {gateType.toUpperCase()}
                      </span>
                    </div>
                    <p className="text-gray-500 text-sm">{description || 'No description'}</p>

                    {gateType === 'riddle' && gateQuestion && (
                      <div className="p-3 rounded-lg bg-[#1a1a1a]">
                        <p className="text-xs text-gray-400 mb-1">Riddle:</p>
                        <p className="text-white text-sm font-medium">{gateQuestion}</p>
                      </div>
                    )}

                    <div className="flex items-center justify-between text-xs text-gray-500">
                      <span>{currentArtist?.name}</span>
                      {audioFile && <span className="text-green-400">Audio ready</span>}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Bottom buttons */}
      <div className="p-6 flex items-center justify-between">
        {step > 0 ? (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={goPrev}
            className="px-6 py-3 rounded-xl text-gray-400 font-medium text-sm border border-[#2a2a2a]"
          >
            Back
          </motion.button>
        ) : (
          <div />
        )}

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={goNext}
          disabled={saving || (step === 1 && !title)}
          className="px-8 py-3 rounded-xl text-white font-semibold text-sm flex items-center gap-2 disabled:opacity-50"
          style={{
            background: `linear-gradient(135deg, ${glowColor}, ${glowColor}cc)`,
            boxShadow: `0 0 25px ${glowColor}44`,
          }}
        >
          {saving ? (
            <motion.div
              className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
            />
          ) : step === 3 ? (
            'Create Vault'
          ) : (
            <>
              Continue
              <ChevronRight className="w-4 h-4" />
            </>
          )}
        </motion.button>
      </div>
    </div>
  )
}
