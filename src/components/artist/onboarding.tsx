'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAppStore } from '@/lib/store'
import { ArrowLeft, Check, ChevronRight } from 'lucide-react'
import { Progress } from '@/components/ui/progress'

const genres = ['Hip-Hop', 'R&B', 'Pop', 'Rock', 'Electronic', 'Jazz', 'Country', 'Latin', 'Other']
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
const fanBaseOptions = [
  { value: 'small', label: 'Small', desc: '<500 fans' },
  { value: 'medium', label: 'Medium', desc: '500-5k fans' },
  { value: 'large', label: 'Large', desc: '5k+ fans' },
]
const dropStyles = [
  { value: 'timed', label: 'Timed Release', desc: 'Set a window for fans to listen' },
  { value: 'riddle', label: 'Riddle Gate', desc: 'Fans solve a puzzle to unlock' },
  { value: 'both', label: 'Both', desc: 'Mix of timed and riddle gates' },
]

const slideVariants = {
  enter: (direction: number) => ({ x: direction > 0 ? 300 : -300, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (direction: number) => ({ x: direction > 0 ? -300 : 300, opacity: 0 }),
}

export default function Onboarding() {
  const navigate = useAppStore((s) => s.navigate)
  const currentArtist = useAppStore((s) => s.currentArtist)
  const setArtist = useAppStore((s) => s.setArtist)
  const setGlowColor = useAppStore((s) => s.setGlowColor)
  const glowColor = useAppStore((s) => s.glowColor)

  const [step, setStep] = useState(0)
  const [direction, setDirection] = useState(0)
  const [artistName, setArtistName] = useState(currentArtist?.name || '')
  const [genre, setGenre] = useState(currentArtist?.genre || '')
  const [selectedColor, setSelectedColor] = useState(glowColor)
  const [fanBase, setFanBase] = useState(currentArtist?.expectedFans || 'medium')
  const [dropStyle, setDropStyle] = useState('both')
  const [saving, setSaving] = useState(false)

  const updateArtist = async () => {
    setSaving(true)
    try {
      const res = await fetch('/api/artists', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: currentArtist?.id,
          name: artistName,
          genre,
          glowColor: selectedColor,
        }),
      })
      const data = await res.json()
      if (data.artist) {
        setArtist(data.artist)
        setGlowColor(data.artist.glowColor)
      }
      navigate('dashboard')
    } catch {
      navigate('dashboard')
    } finally {
      setSaving(false)
    }
  }

  const goNext = () => {
    if (step < 2) {
      setDirection(1)
      setStep(step + 1)
    } else {
      updateArtist()
    }
  }

  const goPrev = () => {
    if (step > 0) {
      setDirection(-1)
      setStep(step - 1)
    }
  }

  const handleColorSelect = (color: string) => {
    setSelectedColor(color)
    setGlowColor(color)
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex flex-col">
      {/* Top bar */}
      <div className="p-4 sm:p-6">
        <button
          onClick={() => navigate('dashboard')}
          className="flex items-center gap-2 text-gray-500 hover:text-gray-300 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="text-sm">Skip</span>
        </button>
      </div>

      {/* Progress */}
      <div className="px-6 sm:px-12 mb-8">
        <div className="flex items-center gap-3 mb-3">
          {[0, 1, 2].map((s) => (
            <div
              key={s}
              className="flex-1 h-1.5 rounded-full overflow-hidden"
              style={{ background: '#222222' }}
            >
              <motion.div
                className="h-full rounded-full"
                style={{ background: s <= step ? selectedColor : '#222222' }}
                initial={{ width: s < step ? '100%' : '0%' }}
                animate={{ width: s <= step ? '100%' : '0%' }}
                transition={{ duration: 0.3 }}
              />
            </div>
          ))}
        </div>
        <p className="text-gray-500 text-sm">
          Step {step + 1} of 3
        </p>
      </div>

      {/* Steps */}
      <div className="flex-1 flex items-center justify-center px-4 pb-12 overflow-hidden">
        <AnimatePresence mode="wait" custom={direction}>
          {/* Step 1: Name + Genre */}
          {step === 0 && (
            <motion.div
              key="step0"
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.3 }}
              className="w-full max-w-md"
            >
              <h2 className="text-3xl font-bold text-white mb-2">
                What&apos;s your Artist Name?
              </h2>
              <p className="text-gray-500 mb-8">
                This is how fans will know you on The Vault.
              </p>

              <input
                type="text"
                value={artistName}
                onChange={(e) => setArtistName(e.target.value)}
                placeholder="Your artist name"
                className="w-full bg-[#1a1a1a] border border-[#2a2a2a] text-white rounded-xl px-4 py-3 text-lg placeholder:text-gray-600 focus:outline-none mb-8 transition-all"
                style={{
                  boxShadow: artistName ? `0 0 0 2px ${selectedColor}33` : 'none',
                  borderColor: artistName ? selectedColor : '#2a2a2a',
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = selectedColor
                  e.target.style.boxShadow = `0 0 0 2px ${selectedColor}33`
                }}
                onBlur={(e) => {
                  if (!artistName) {
                    e.target.style.borderColor = '#2a2a2a'
                    e.target.style.boxShadow = 'none'
                  }
                }}
              />

              <h3 className="text-xl font-semibold text-white mb-4">
                Primary Genre
              </h3>
              <div className="grid grid-cols-3 gap-2">
                {genres.map((g) => (
                  <motion.button
                    key={g}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setGenre(g)}
                    className="px-3 py-2.5 rounded-xl text-sm font-medium transition-all"
                    style={{
                      background: genre === g ? `${selectedColor}22` : '#1a1a1a',
                      border: `1px solid ${genre === g ? selectedColor : '#2a2a2a'}`,
                      color: genre === g ? selectedColor : '#999',
                      boxShadow: genre === g ? `0 0 15px ${selectedColor}22` : 'none',
                    }}
                  >
                    {g}
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}

          {/* Step 2: Glow Color */}
          {step === 1 && (
            <motion.div
              key="step1"
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.3 }}
              className="w-full max-w-md"
            >
              <h2 className="text-3xl font-bold text-white mb-2">
                Pick Your Glow
              </h2>
              <p className="text-gray-500 mb-8">
                This accent color defines your brand on The Vault.
              </p>

              {/* Color preview */}
              <div
                className="w-full h-32 rounded-2xl mb-8 flex items-center justify-center"
                style={{
                  background: `linear-gradient(135deg, ${selectedColor}22, ${selectedColor}08)`,
                  border: `1px solid ${selectedColor}33`,
                  boxShadow: `0 0 60px ${selectedColor}22`,
                }}
              >
                <span
                  className="text-4xl font-black"
                  style={{
                    color: selectedColor,
                    textShadow: `0 0 40px ${selectedColor}66`,
                  }}
                >
                  {artistName || 'Your Name'}
                </span>
              </div>

              <div className="grid grid-cols-4 gap-3">
                {glowPresets.map((preset) => (
                  <motion.button
                    key={preset.color}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleColorSelect(preset.color)}
                    className="relative aspect-square rounded-xl flex flex-col items-center justify-center gap-1 transition-all"
                    style={{
                      background: `${preset.color}15`,
                      border: `2px solid ${selectedColor === preset.color ? preset.color : '#2a2a2a'}`,
                      boxShadow: selectedColor === preset.color ? `0 0 20px ${preset.color}44` : 'none',
                    }}
                  >
                    <div
                      className="w-8 h-8 rounded-full"
                      style={{
                        background: preset.color,
                        boxShadow: `0 0 15px ${preset.color}66`,
                      }}
                    />
                    <span className="text-xs" style={{ color: selectedColor === preset.color ? preset.color : '#666' }}>
                      {preset.name}
                    </span>
                    {selectedColor === preset.color && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full flex items-center justify-center"
                        style={{ background: preset.color }}
                      >
                        <Check className="w-3 h-3 text-white" />
                      </motion.div>
                    )}
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}

          {/* Step 3: Fan base + Drop style */}
          {step === 2 && (
            <motion.div
              key="step2"
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.3 }}
              className="w-full max-w-md"
            >
              <h2 className="text-3xl font-bold text-white mb-2">
                Last Things
              </h2>
              <p className="text-gray-500 mb-8">
                Help us personalize your experience.
              </p>

              <h3 className="text-lg font-semibold text-white mb-3">
                Expected Fan Base?
              </h3>
              <div className="grid grid-cols-3 gap-3 mb-8">
                {fanBaseOptions.map((opt) => (
                  <motion.button
                    key={opt.value}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setFanBase(opt.value)}
                    className="p-4 rounded-xl text-center transition-all"
                    style={{
                      background: fanBase === opt.value ? `${selectedColor}15` : '#1a1a1a',
                      border: `1px solid ${fanBase === opt.value ? selectedColor : '#2a2a2a'}`,
                      boxShadow: fanBase === opt.value ? `0 0 15px ${selectedColor}22` : 'none',
                    }}
                  >
                    <div
                      className="font-semibold text-sm mb-1"
                      style={{ color: fanBase === opt.value ? selectedColor : '#ccc' }}
                    >
                      {opt.label}
                    </div>
                    <div className="text-xs text-gray-500">{opt.desc}</div>
                  </motion.button>
                ))}
              </div>

              <h3 className="text-lg font-semibold text-white mb-3">
                Preferred Drop Style?
              </h3>
              <div className="space-y-2">
                {dropStyles.map((opt) => (
                  <motion.button
                    key={opt.value}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setDropStyle(opt.value)}
                    className="w-full p-4 rounded-xl text-left flex items-center gap-3 transition-all"
                    style={{
                      background: dropStyle === opt.value ? `${selectedColor}0d` : '#1a1a1a',
                      border: `1px solid ${dropStyle === opt.value ? selectedColor : '#2a2a2a'}`,
                    }}
                  >
                    <div
                      className="w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0"
                      style={{
                        borderColor: dropStyle === opt.value ? selectedColor : '#444',
                      }}
                    >
                      {dropStyle === opt.value && (
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          className="w-2.5 h-2.5 rounded-full"
                          style={{ background: selectedColor }}
                        />
                      )}
                    </div>
                    <div>
                      <div
                        className="font-medium text-sm"
                        style={{ color: dropStyle === opt.value ? selectedColor : '#ccc' }}
                      >
                        {opt.label}
                      </div>
                      <div className="text-xs text-gray-500">{opt.desc}</div>
                    </div>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom buttons */}
      <div className="p-6 flex items-center justify-between">
        {step > 0 ? (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={goPrev}
            className="px-6 py-3 rounded-xl text-gray-400 font-medium text-sm border border-[#2a2a2a] hover:border-[#444] transition-colors"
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
          disabled={saving || (step === 0 && !artistName)}
          className="px-8 py-3 rounded-xl text-white font-semibold text-sm transition-all flex items-center gap-2 disabled:opacity-50"
          style={{
            background: `linear-gradient(135deg, ${selectedColor}, ${selectedColor}cc)`,
            boxShadow: `0 0 25px ${selectedColor}44`,
          }}
        >
          {saving ? (
            <motion.div
              className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
            />
          ) : step === 2 ? (
            'Complete'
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
