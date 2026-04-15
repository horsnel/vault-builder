'use client';

import { useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Upload,
  Shield,
  Search,
  AlertTriangle,
  UserX,
  Scan,
  ArrowLeft,
  CheckCircle,
  XCircle,
  FileAudio,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { useStore } from '@/lib/store';
import { toast } from 'sonner';

interface RankedResult {
  fan_id: string;
  fan_id_hash: string;
  correlation: number;
  fan: {
    id: string;
    username: string;
    email: string;
    avatar: string;
  };
}

interface DetectionResult {
  success: boolean;
  detected_fan_id: string | null;
  detected_fan: {
    id: string;
    username: string;
    email: string;
    avatar: string;
  } | null;
  confidence: number;
  method: string;
  total_fans_checked: number;
  ranked_results: RankedResult[];
}

interface DetectionHistory {
  id: string;
  fileName: string;
  timestamp: Date;
  result: DetectionResult | null;
}

function ConfidenceBar({ confidence }: { confidence: number }) {
  const color =
    confidence > 80 ? '#10b981' : confidence > 60 ? '#f59e0b' : '#ef4444';
  const label =
    confidence > 80 ? 'HIGH' : confidence > 60 ? 'MEDIUM' : 'LOW';

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-sm">
        <span className="text-zinc-400">Confidence</span>
        <span className="font-bold" style={{ color }}>
          {confidence.toFixed(1)}% — {label}
        </span>
      </div>
      <div className="h-3 rounded-full bg-white/5 overflow-hidden">
        <motion.div
          className="h-full rounded-full"
          initial={{ width: 0 }}
          animate={{ width: `${Math.min(confidence, 100)}%` }}
          transition={{ duration: 1.2, ease: 'easeOut' }}
          style={{
            backgroundColor: color,
            boxShadow: `0 0 12px ${color}60`,
          }}
        />
      </div>
    </div>
  );
}

export default function LeakDetector() {
  const glowColor = useStore((s) => s.glowColor);
  const navigate = useStore((s) => s.navigate);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [result, setResult] = useState<DetectionResult | null>(null);
  const [history, setHistory] = useState<DetectionHistory[]>([]);
  const [activeHistoryTab, setActiveHistoryTab] = useState<'upload' | 'history'>('upload');

  const handleFileSelect = useCallback((selectedFile: File) => {
    const validTypes = ['audio/mpeg', 'audio/wav', 'audio/ogg', 'audio/x-wav', 'audio/wave'];
    if (!validTypes.includes(selectedFile.type) && !selectedFile.name.match(/\.(mp3|wav|ogg)$/i)) {
      toast.error('Invalid file type. Please upload MP3, WAV, or OGG.');
      return;
    }
    setFile(selectedFile);
    setResult(null);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const droppedFile = e.dataTransfer.files[0];
      if (droppedFile) handleFileSelect(droppedFile);
    },
    [handleFileSelect],
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleAnalyze = async () => {
    if (!file) return;

    setIsAnalyzing(true);
    setResult(null);
    setScanProgress(0);

    // Simulate scanning progress
    const progressInterval = setInterval(() => {
      setScanProgress((prev) => {
        if (prev >= 90) {
          clearInterval(progressInterval);
          return 90;
        }
        return prev + Math.random() * 15;
      });
    }, 500);

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('fan_ids', 'all');

      const res = await fetch('/api/watermark/detect', {
        method: 'POST',
        body: formData,
      });

      clearInterval(progressInterval);
      setScanProgress(100);

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.message || 'Detection failed');
        setIsAnalyzing(false);
        return;
      }

      if (!data.success) {
        toast.error(data.message || 'Detection failed');
        setIsAnalyzing(false);
        return;
      }

      setResult(data as DetectionResult);

      // Add to history
      const historyEntry: DetectionHistory = {
        id: Math.random().toString(36).substring(2, 9),
        fileName: file.name,
        timestamp: new Date(),
        result: data as DetectionResult,
      };
      setHistory((prev) => [historyEntry, ...prev]);

      if (data.detected_fan_id) {
        toast.success(`Leaker identified: ${data.detected_fan?.username || data.detected_fan_id}`, {
          description: `Confidence: ${data.confidence.toFixed(1)}%`,
        });
      } else {
        toast.info('No watermark detected in this file.');
      }
    } catch {
      clearInterval(progressInterval);
      toast.error('Failed to analyze file. Please try again.');
    } finally {
      setTimeout(() => setIsAnalyzing(false), 600);
    }
  };

  const handleBanFan = (fanId: string, username: string) => {
    toast.success(`Fan "${username}" has been reported.`, {
      description: 'This fan will be reviewed and may be banned.',
    });
  };

  const handleReport = (fanId: string) => {
    toast.success('Report submitted', {
      description: 'Our team will investigate this leak.',
    });
  };

  const resetAnalysis = () => {
    setFile(null);
    setResult(null);
    setScanProgress(0);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const formatTime = (date: Date) => {
    const now = new Date();
    const diff = Math.floor((now.getTime() - date.getTime()) / 1000);
    if (diff < 60) return 'just now';
    const minutes = Math.floor(diff / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  return (
    <div className="min-h-screen bg-[#0a0a0b]">
      {/* Header */}
      <header
        className="sticky top-0 z-50 bg-[#0a0a0b]/80 backdrop-blur-xl border-b border-white/5"
        style={{ boxShadow: `0 1px 30px rgba(239, 68, 68, 0.05)` }}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('artist-dashboard')}
              className="text-zinc-400 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{
                backgroundColor: 'rgba(239, 68, 68, 0.15)',
                boxShadow: '0 0 12px rgba(239, 68, 68, 0.25)',
              }}
            >
              <Shield className="w-4 h-4 text-red-400" />
            </div>
            <h1 className="text-lg font-semibold text-white">Leak Detector</h1>
            <Badge
              variant="outline"
              className="border-red-500/20 text-red-400 text-xs bg-red-500/5"
            >
              DSSS Engine
            </Badge>
          </div>

          {/* Tabs */}
          <div className="flex items-center gap-1 bg-white/5 rounded-lg p-1">
            <button
              onClick={() => setActiveHistoryTab('upload')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                activeHistoryTab === 'upload'
                  ? 'bg-white/10 text-white'
                  : 'text-zinc-400 hover:text-zinc-300'
              }`}
            >
              Upload & Scan
            </button>
            <button
              onClick={() => setActiveHistoryTab('history')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                activeHistoryTab === 'history'
                  ? 'bg-white/10 text-white'
                  : 'text-zinc-400 hover:text-zinc-300'
              }`}
            >
              History {history.length > 0 && `(${history.length})`}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        <AnimatePresence mode="wait">
          {activeHistoryTab === 'upload' ? (
            <motion.div
              key="upload"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              {/* Hero Section */}
              <div className="text-center mb-8">
                <motion.div
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.1 }}
                  className="w-16 h-16 rounded-2xl mx-auto mb-4 flex items-center justify-center"
                  style={{
                    background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.2), rgba(239, 68, 68, 0.05))',
                    boxShadow: '0 0 30px rgba(239, 68, 68, 0.15), inset 0 0 20px rgba(239, 68, 68, 0.05)',
                    border: '1px solid rgba(239, 68, 68, 0.15)',
                  }}
                >
                  <Scan className="w-8 h-8 text-red-400" />
                </motion.div>
                <h2 className="text-2xl sm:text-3xl font-bold text-white mb-2">
                  Identify the Source
                </h2>
                <p className="text-zinc-400 max-w-lg mx-auto text-sm sm:text-base">
                  Upload a suspected leaked audio file. Our DSSS watermarking engine will
                  cross-correlate against all known fan identifiers to pinpoint the source.
                </p>
              </div>

              <div className="max-w-2xl mx-auto space-y-6">
                {/* Upload Zone */}
                <Card
                  className="relative overflow-hidden border-white/5 bg-[#1a1a1e]"
                  style={{
                    boxShadow: isDragging
                      ? '0 0 30px rgba(239, 68, 68, 0.15), inset 0 0 30px rgba(239, 68, 68, 0.03)'
                      : 'none',
                    borderColor: isDragging ? 'rgba(239, 68, 68, 0.3)' : undefined,
                  }}
                >
                  <div
                    className={`p-8 sm:p-12 transition-colors ${isDragging ? 'bg-red-500/5' : ''}`}
                    onDrop={handleDrop}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".mp3,.wav,.ogg,audio/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleFileSelect(f);
                      }}
                    />

                    {!file ? (
                      <div
                        className="flex flex-col items-center gap-4 cursor-pointer"
                        onClick={() => fileInputRef.current?.click()}
                      >
                        <motion.div
                          animate={isDragging ? { scale: 1.1 } : { scale: 1 }}
                          className="w-16 h-16 rounded-2xl bg-white/5 border border-dashed border-white/10 flex items-center justify-center"
                        >
                          <Upload className="w-7 h-7 text-zinc-400" />
                        </motion.div>
                        <div className="text-center">
                          <p className="text-white font-medium mb-1">
                            Drop your audio file here
                          </p>
                          <p className="text-sm text-zinc-500">
                            or click to browse — MP3, WAV, OGG supported
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center gap-4">
                        <motion.div
                          initial={{ scale: 0.8, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          className="w-12 h-12 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center flex-shrink-0"
                        >
                          <FileAudio className="w-6 h-6 text-red-400" />
                        </motion.div>
                        <div className="flex-1 min-w-0">
                          <p className="text-white font-medium truncate">{file.name}</p>
                          <p className="text-sm text-zinc-500">
                            {(file.size / (1024 * 1024)).toFixed(2)} MB
                          </p>
                        </div>
                        {!isAnalyzing && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={resetAnalysis}
                            className="text-zinc-500 hover:text-white flex-shrink-0"
                          >
                            <XCircle className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                    )}
                  </div>
                </Card>

                {/* Analyze Button */}
                {file && !result && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    <Button
                      onClick={handleAnalyze}
                      disabled={isAnalyzing}
                      className="w-full h-12 text-base font-semibold bg-red-600 hover:bg-red-500 text-white border-0 transition-all"
                      style={{
                        boxShadow: isAnalyzing
                          ? '0 0 30px rgba(239, 68, 68, 0.3)'
                          : '0 0 20px rgba(239, 68, 68, 0.15)',
                      }}
                    >
                      {isAnalyzing ? (
                        <span className="flex items-center gap-2">
                          <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                          >
                            <Scan className="w-5 h-5" />
                          </motion.div>
                          Analyzing audio...
                        </span>
                      ) : (
                        <span className="flex items-center gap-2">
                          <Search className="w-5 h-5" />
                          Analyze for Watermark
                        </span>
                      )}
                    </Button>

                    {/* Scan Progress */}
                    {isAnalyzing && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="mt-4 space-y-3"
                      >
                        <Progress
                          value={scanProgress}
                          className="h-1.5 bg-white/5"
                        />
                        <div className="flex items-center justify-between text-xs text-zinc-500">
                          <motion.span
                            animate={{ opacity: [0.5, 1, 0.5] }}
                            transition={{ duration: 1.5, repeat: Infinity }}
                          >
                            Cross-correlating PN sequences...
                          </motion.span>
                          <span>{Math.round(scanProgress)}%</span>
                        </div>
                      </motion.div>
                    )}
                  </motion.div>
                )}

                {/* Results */}
                <AnimatePresence>
                  {result && (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      className="space-y-4"
                    >
                      {result.detected_fan_id && result.detected_fan ? (
                        <>
                          {/* LEAKER IDENTIFIED */}
                          <Card
                            className="overflow-hidden border-red-500/20 bg-[#1a1a1e]"
                            style={{
                              boxShadow: '0 0 40px rgba(239, 68, 68, 0.1), inset 0 1px 0 rgba(239, 68, 68, 0.1)',
                            }}
                          >
                            <div
                              className="px-6 py-3 border-b border-red-500/10 flex items-center gap-2"
                              style={{
                                background: 'linear-gradient(90deg, rgba(239, 68, 68, 0.1), transparent)',
                              }}
                            >
                              <motion.div
                                animate={{ scale: [1, 1.2, 1] }}
                                transition={{ duration: 2, repeat: Infinity }}
                              >
                                <AlertTriangle className="w-4 h-4 text-red-400" />
                              </motion.div>
                              <span className="text-sm font-bold text-red-400 tracking-wider">
                                LEAKER IDENTIFIED
                              </span>
                            </div>

                            <div className="p-6">
                              {/* Fan Profile */}
                              <div className="flex items-center gap-4 mb-6">
                                <div className="w-14 h-14 rounded-full bg-red-500/20 border-2 border-red-500/30 flex items-center justify-center text-lg font-bold text-red-400 flex-shrink-0">
                                  {result.detected_fan.avatar ? (
                                    <img
                                      src={result.detected_fan.avatar}
                                      alt={result.detected_fan.username}
                                      className="w-14 h-14 rounded-full object-cover"
                                    />
                                  ) : (
                                    result.detected_fan.username.charAt(0).toUpperCase()
                                  )}
                                </div>
                                <div className="flex-1">
                                  <p className="text-lg font-bold text-white">
                                    {result.detected_fan.username}
                                  </p>
                                  <p className="text-sm text-zinc-400">
                                    {result.detected_fan.email}
                                  </p>
                                  <p className="text-xs text-zinc-600 mt-1 font-mono">
                                    ID: {result.detected_fan_id}
                                  </p>
                                </div>
                                <Badge
                                  className="bg-red-500/15 text-red-400 border-red-500/25 text-xs font-bold"
                                  style={{ boxShadow: '0 0 10px rgba(239, 68, 68, 0.2)' }}
                                >
                                  <AlertTriangle className="w-3 h-3 mr-1" />
                                  FLAGGED
                                </Badge>
                              </div>

                              {/* Confidence */}
                              <ConfidenceBar confidence={result.confidence} />

                              {/* Metadata */}
                              <div className="mt-4 flex flex-wrap gap-3 text-xs text-zinc-500">
                                <span className="flex items-center gap-1 px-2 py-1 rounded bg-white/5">
                                  <Shield className="w-3 h-3" />
                                  {result.method}
                                </span>
                                <span className="flex items-center gap-1 px-2 py-1 rounded bg-white/5">
                                  <Users className="w-3 h-3" />
                                  {result.total_fans_checked} fans checked
                                </span>
                              </div>
                            </div>

                            {/* Actions */}
                            <div className="px-6 py-4 border-t border-white/5 flex flex-col sm:flex-row gap-2">
                              <Button
                                onClick={() =>
                                  handleBanFan(
                                    result.detected_fan!.id,
                                    result.detected_fan!.username,
                                  )
                                }
                                className="flex-1 h-10 bg-red-600 hover:bg-red-500 text-white border-0 text-sm"
                              >
                                <UserX className="w-4 h-4 mr-2" />
                                Ban Fan
                              </Button>
                              <Button
                                onClick={() => handleReport(result.detected_fan_id!)}
                                variant="outline"
                                className="flex-1 h-10 border-white/10 hover:border-white/20 text-zinc-300 text-sm"
                              >
                                <AlertTriangle className="w-4 h-4 mr-2" />
                                Report Leak
                              </Button>
                              <Button
                                onClick={resetAnalysis}
                                variant="ghost"
                                className="h-10 text-zinc-500 hover:text-white text-sm"
                              >
                                New Scan
                              </Button>
                            </div>
                          </Card>

                          {/* Ranked Candidates */}
                          {result.ranked_results && result.ranked_results.length > 1 && (
                            <Card className="border-white/5 bg-[#1a1a1e] overflow-hidden">
                              <div className="px-6 py-4 border-b border-white/5">
                                <h3 className="text-sm font-semibold text-zinc-300">
                                  Top Candidates
                                </h3>
                              </div>
                              <div className="divide-y divide-white/5">
                                {result.ranked_results.slice(0, 5).map((r, i) => (
                                  <motion.div
                                    key={r.fan_id}
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: i * 0.08 }}
                                    className="px-6 py-3 flex items-center gap-3"
                                  >
                                    <span
                                      className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                                        i === 0
                                          ? 'bg-red-500/20 text-red-400'
                                          : 'bg-white/5 text-zinc-500'
                                      }`}
                                    >
                                      {i + 1}
                                    </span>
                                    <div className="w-7 h-7 rounded-full bg-white/5 flex items-center justify-center text-xs font-medium text-zinc-400 flex-shrink-0">
                                      {r.fan?.avatar ? (
                                        <img
                                          src={r.fan.avatar}
                                          alt={r.fan.username}
                                          className="w-7 h-7 rounded-full object-cover"
                                        />
                                      ) : (
                                        r.fan?.username?.charAt(0).toUpperCase() || '?'
                                      )}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                      <p className="text-sm text-white truncate">
                                        {r.fan?.username || 'Unknown'}
                                      </p>
                                    </div>
                                    <div className="text-right flex-shrink-0">
                                      <p className="text-xs font-mono text-zinc-400">
                                        {r.correlation > 0 ? '+' : ''}
                                        {r.correlation.toFixed(6)}
                                      </p>
                                      <p className="text-xs text-zinc-600">correlation</p>
                                    </div>
                                    {/* Mini correlation bar */}
                                    <div className="w-16 h-1.5 rounded-full bg-white/5 overflow-hidden flex-shrink-0">
                                      <motion.div
                                        className="h-full rounded-full"
                                        initial={{ width: 0 }}
                                        animate={{
                                          width: `${Math.min(Math.abs(r.correlation) * 5000, 100)}%`,
                                        }}
                                        transition={{ duration: 0.8, delay: i * 0.08 }}
                                        style={{
                                          backgroundColor:
                                            i === 0 ? '#ef4444' : '#71717a',
                                        }}
                                      />
                                    </div>
                                  </motion.div>
                                ))}
                              </div>
                            </Card>
                          )}
                        </>
                      ) : (
                        /* No watermark found */
                        <Card
                          className="border-white/5 bg-[#1a1a1e] overflow-hidden"
                          style={{
                            boxShadow: '0 0 20px rgba(16, 185, 129, 0.05)',
                          }}
                        >
                          <div className="p-8 text-center">
                            <motion.div
                              initial={{ scale: 0.8 }}
                              animate={{ scale: 1 }}
                              className="w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mx-auto mb-4"
                            >
                              <CheckCircle className="w-7 h-7 text-emerald-400" />
                            </motion.div>
                            <h3 className="text-lg font-semibold text-white mb-2">
                              No Watermark Detected
                            </h3>
                            <p className="text-sm text-zinc-400 max-w-md mx-auto mb-4">
                              This audio file does not contain a recognizable watermark from
                              our system. It may be a clean original, sourced from elsewhere,
                              or the watermark was too degraded.
                            </p>
                            <div className="flex flex-wrap justify-center gap-2 text-xs text-zinc-500">
                              <span className="px-2 py-1 rounded bg-white/5">
                                {result.total_fans_checked} fans checked
                              </span>
                              <span className="px-2 py-1 rounded bg-white/5">
                                {result.method}
                              </span>
                            </div>
                          </div>
                          <div className="px-6 py-4 border-t border-white/5">
                            <Button
                              onClick={resetAnalysis}
                              variant="outline"
                              className="w-full border-white/10 hover:border-white/20 text-zinc-300 text-sm"
                            >
                              Scan Another File
                            </Button>
                          </div>
                        </Card>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          ) : (
            /* History Tab */
            <motion.div
              key="history"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <div className="max-w-2xl mx-auto">
                {history.length === 0 ? (
                  <div className="text-center py-16">
                    <Shield className="w-12 h-12 text-zinc-600 mx-auto mb-3" />
                    <p className="text-zinc-400">No scan history yet.</p>
                    <p className="text-sm text-zinc-600 mt-1">
                      Upload a file and run an analysis to see results here.
                    </p>
                    <Button
                      onClick={() => setActiveHistoryTab('upload')}
                      className="mt-4 bg-red-600 hover:bg-red-500 text-white border-0 text-sm"
                    >
                      <Upload className="w-4 h-4 mr-2" />
                      Upload & Scan
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {history.map((entry, i) => (
                      <motion.div
                        key={entry.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.05 }}
                        className="flex items-center gap-4 p-4 rounded-xl bg-[#1a1a1e] border border-white/5"
                      >
                        <div
                          className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                            entry.result?.detected_fan_id
                              ? 'bg-red-500/15 border border-red-500/20'
                              : 'bg-emerald-500/10 border border-emerald-500/20'
                          }`}
                        >
                          {entry.result?.detected_fan_id ? (
                            <AlertTriangle className="w-5 h-5 text-red-400" />
                          ) : (
                            <CheckCircle className="w-5 h-5 text-emerald-400" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-white truncate">
                            {entry.fileName}
                          </p>
                          <div className="flex items-center gap-2 mt-0.5 text-xs text-zinc-500">
                            <span>{formatTime(entry.timestamp)}</span>
                            {entry.result?.detected_fan && (
                              <>
                                <span>·</span>
                                <span className="text-red-400">
                                  {entry.result.detected_fan.username}
                                </span>
                                <span>·</span>
                                <span>{entry.result.confidence.toFixed(1)}%</span>
                              </>
                            )}
                            {!entry.result?.detected_fan_id && (
                              <>
                                <span>·</span>
                                <span className="text-emerald-400">Clean</span>
                              </>
                            )}
                          </div>
                        </div>
                        <Badge
                          variant="outline"
                          className={`text-xs flex-shrink-0 ${
                            entry.result?.detected_fan_id
                              ? 'border-red-500/20 text-red-400 bg-red-500/5'
                              : 'border-emerald-500/20 text-emerald-400 bg-emerald-500/5'
                          }`}
                        >
                          {entry.result?.detected_fan_id ? 'Detected' : 'Clean'}
                        </Badge>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

// Need the Users icon for metadata display
function Users({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}
