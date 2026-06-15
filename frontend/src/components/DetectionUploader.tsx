import { useState, useCallback, useRef, lazy, Suspense } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  UploadSimple,
  Camera,
  X,
  SpinnerGap,
  CheckCircle,
  WarningCircle,
  ArrowLeft,
  CaretDown,
  Eye,
  ChartBar,
} from '@phosphor-icons/react'

const CameraCapture = lazy(() => import('./CameraCapture'))
const InlineChat = lazy(() => import('./InlineChat'))

const API_BASE = import.meta.env.DEV ? 'http://localhost:8000' : '/api'

interface Recommendations {
  action: string
  prevention: string
  risks: string
  treatment: string
  lifestyle: string
}

interface AblationData {
  normal_prob: number
  anemia_prob: number
  mean_r: number
  mean_g: number
  mean_b: number
  std_r: number
  std_g: number
  std_b: number
}

interface PredictionResult {
  result: 'Normal' | 'Anemia'
  confidence: number
  accuracy: string
  description: string
  symptoms: string
  recommendations: Recommendations
  roi_image: string
  ablation: AblationData
}

type AppState = 'idle' | 'camera' | 'preview' | 'loading' | 'result' | 'error'

export default function DetectionUploader() {
  const [state, setState] = useState<AppState>('idle')
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [result, setResult] = useState<PredictionResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [expandedSection, setExpandedSection] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const handleFile = useCallback((f: File) => {
    if (!f.type.startsWith('image/')) {
      setError('Please upload a valid image file (JPEG, PNG, or WebP).')
      setState('error')
      return
    }
    setFile(f)
    setPreview(URL.createObjectURL(f))
    setState('preview')
    setError(null)
  }, [])

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      const f = e.dataTransfer.files[0]
      if (f) handleFile(f)
    },
    [handleFile],
  )

  const handleSubmit = async () => {
    if (!file) return
    setState('loading')
    setError(null)

    const formData = new FormData()
    formData.append('file', file)

    try {
      const res = await fetch(`${API_BASE}/predict`, {
        method: 'POST',
        body: formData,
      })
      if (!res.ok) {
        const data = await res.json().catch(() => null)
        throw new Error(data?.detail || `Server returned ${res.status}`)
      }
      const data: PredictionResult = await res.json()
      setResult(data)
      setState('result')
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Something went wrong.'
      setError(message)
      setState('error')
    }
  }

  const reset = () => {
    setState('idle')
    setFile(null)
    setPreview(null)
    setResult(null)
    setError(null)
    setExpandedSection(null)
  }

  return (
    <div className="w-full max-w-2xl mx-auto">
      <AnimatePresence mode="wait">
        {/* ── IDLE: Drop zone ─────────────────────────── */}
        {state === 'idle' && (
          <motion.div
            key="idle"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25 }}
            className="space-y-3"
          >
            {/* Primary: Camera */}
            <button
              onClick={() => setState('camera')}
              className="w-full border border-blue-600/40 bg-blue-600/10 hover:bg-blue-600/20 transition-colors duration-200 cursor-pointer p-8 sm:p-10 flex flex-col items-center justify-center gap-3"
            >
              <div className="w-12 h-12 bg-blue-600 flex items-center justify-center">
                <Camera size={22} weight="bold" className="text-white" />
              </div>
              <div className="text-center">
                <p className="text-sm font-semibold text-zinc-200 mb-0.5">
                  Open Camera
                </p>
                <p className="text-xs text-zinc-500">
                  Align your eye with the guide and capture
                </p>
              </div>
            </button>

            {/* Divider */}
            <div className="flex items-center gap-3 px-2">
              <div className="flex-1 h-px bg-zinc-800" />
              <span className="text-[10px] font-semibold tracking-widest uppercase text-zinc-600">
                or
              </span>
              <div className="flex-1 h-px bg-zinc-800" />
            </div>

            {/* Secondary: Upload */}
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleDrop}
              onClick={() => inputRef.current?.click()}
              className="border border-dashed border-zinc-700 hover:border-zinc-500 bg-zinc-900/20 hover:bg-zinc-900/40 transition-colors duration-200 cursor-pointer py-5 px-6 flex items-center justify-center gap-3"
            >
              <UploadSimple size={18} className="text-zinc-500 shrink-0" />
              <div>
                <p className="text-xs font-medium text-zinc-400">
                  Upload an image <span className="hidden sm:inline">— drop or click to browse</span>
                </p>
              </div>
            </div>
            <input
              ref={inputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
              className="hidden"
            />
          </motion.div>
        )}

        {/* ── CAMERA: Webcam capture with eye guide ────── */}
        {state === 'camera' && (
          <motion.div
            key="camera"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25 }}
          >
            <Suspense
              fallback={
                <div className="border border-zinc-800 bg-zinc-900/30 p-10 flex items-center justify-center">
                  <SpinnerGap size={24} className="text-zinc-500 animate-spin" />
                </div>
              }
            >
              <CameraCapture
                onCapture={(f) => handleFile(f)}
                onClose={() => setState('idle')}
              />
            </Suspense>
          </motion.div>
        )}

        {/* ── PREVIEW: Show image, confirm ────────────── */}
        {state === 'preview' && preview && (
          <motion.div
            key="preview"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25 }}
          >
            <div className="border border-zinc-800 bg-zinc-900/30">
              <div className="aspect-[4/3] bg-zinc-950 flex items-center justify-center overflow-hidden">
                <img
                  src={preview}
                  alt="Selected eye image"
                  className="max-w-full max-h-full object-contain"
                />
              </div>
              <div className="p-5 flex items-center justify-between border-t border-zinc-800">
                <button
                  onClick={reset}
                  className="text-sm text-zinc-400 hover:text-zinc-200 transition-colors flex items-center gap-2"
                >
                  <X size={14} />
                  Remove
                </button>
                <button
                  onClick={handleSubmit}
                  className="px-6 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 transition-colors duration-200 active:scale-[0.97]"
                >
                  Analyze Image
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {/* ── LOADING: Skeleton ──────────────────────── */}
        {state === 'loading' && (
          <motion.div
            key="loading"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25 }}
            className="border border-zinc-800 bg-zinc-900/30 p-10 flex flex-col items-center gap-6"
          >
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
            >
              <SpinnerGap size={32} className="text-blue-500" />
            </motion.div>
            <div className="text-center">
              <p className="text-sm font-semibold text-zinc-200 mb-1">
                Analyzing your image
              </p>
              <p className="text-xs text-zinc-500">
                Processing conjunctiva region and running detection model...
              </p>
            </div>
            {/* Skeleton bars */}
            <div className="w-full space-y-3 mt-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-4 bg-zinc-800 animate-pulse" style={{ width: `${85 - i * 15}%` }} />
              ))}
            </div>
          </motion.div>
        )}

        {/* ── RESULT: Show prediction ────────────────── */}
        {state === 'result' && result && (
          <motion.div
            key="result"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
          >
            <div className="border border-zinc-800 bg-zinc-900/20">
              {/* Result header + ROI side by side on desktop, stacked on mobile */}
              <div className="p-5 md:p-8 border-b border-zinc-800">
                <div className="flex flex-col sm:flex-row gap-5 sm:gap-8">
                  {/* ROI image */}
                  <div className="shrink-0 sm:w-36 md:w-44">
                    <div className="flex items-center gap-1.5 mb-2">
                      <Eye size={12} className="text-zinc-500" />
                      <span className="text-[10px] font-semibold tracking-widest uppercase text-zinc-500">
                        Analyzed Region
                      </span>
                    </div>
                    <img
                      src={`data:image/jpeg;base64,${result.roi_image}`}
                      alt="Extracted conjunctiva ROI"
                      className="w-full sm:w-36 md:w-44 aspect-[3/2] object-cover border border-zinc-700"
                    />
                  </div>

                  {/* Result info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold tracking-wider uppercase ${
                          result.result === 'Normal'
                            ? 'text-emerald-400 border border-emerald-500/30 bg-emerald-500/10'
                            : 'text-rose-400 border border-rose-500/30 bg-rose-500/10'
                        }`}
                      >
                        {result.result === 'Normal' ? (
                          <CheckCircle size={13} weight="bold" />
                        ) : (
                          <WarningCircle size={13} weight="bold" />
                        )}
                        {result.result}
                      </span>
                      <div className="text-right shrink-0">
                        <p className="text-[10px] font-semibold tracking-widest uppercase text-zinc-500">
                          Confidence
                        </p>
                        <p className="text-xl font-black tracking-tight font-mono text-zinc-100">
                          {result.accuracy}
                        </p>
                      </div>
                    </div>
                    <h3 className="text-lg md:text-xl font-bold tracking-tight text-zinc-50 mb-2">
                      {result.result === 'Normal'
                        ? 'No Signs of Anemia Detected'
                        : 'Potential Anemia Indicators Found'}
                    </h3>
                    <p className="text-sm text-zinc-400 leading-relaxed">
                      {result.description}
                    </p>
                  </div>
                </div>
              </div>

              {/* Symptoms */}
              <div className="px-5 md:px-8 py-4 border-b border-zinc-800/60">
                <p className="text-xs text-zinc-500 leading-relaxed">
                  {result.symptoms}
                </p>
              </div>

              {/* Ablation Study — collapsible */}
              <div className="border-b border-zinc-800/60">
                <button
                  onClick={() => setExpandedSection(expandedSection === 'ablation' ? null : 'ablation')}
                  className="w-full px-5 md:px-8 py-3.5 flex items-center justify-between text-left hover:bg-zinc-900/40 transition-colors"
                >
                  <span className="flex items-center gap-2 text-sm font-medium text-zinc-300">
                    <ChartBar size={14} className="text-zinc-500" />
                    Ablation Study
                  </span>
                  <motion.div
                    animate={{ rotate: expandedSection === 'ablation' ? 180 : 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <CaretDown size={14} className="text-zinc-500" />
                  </motion.div>
                </button>
                <AnimatePresence>
                  {expandedSection === 'ablation' && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <div className="px-5 md:px-8 pb-5">
                        {/* Probability bars */}
                        <div className="space-y-2.5 mb-4">
                          <div>
                            <div className="flex justify-between text-[11px] mb-1">
                              <span className="text-zinc-400">Normal</span>
                              <span className="font-mono text-zinc-300">
                                {(result.ablation.normal_prob * 100).toFixed(1)}%
                              </span>
                            </div>
                            <div className="h-1.5 bg-zinc-800 overflow-hidden">
                              <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${result.ablation.normal_prob * 100}%` }}
                                transition={{ duration: 0.6, ease: 'easeOut' }}
                                className="h-full bg-emerald-500"
                              />
                            </div>
                          </div>
                          <div>
                            <div className="flex justify-between text-[11px] mb-1">
                              <span className="text-zinc-400">Anemia</span>
                              <span className="font-mono text-zinc-300">
                                {(result.ablation.anemia_prob * 100).toFixed(1)}%
                              </span>
                            </div>
                            <div className="h-1.5 bg-zinc-800 overflow-hidden">
                              <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${result.ablation.anemia_prob * 100}%` }}
                                transition={{ duration: 0.6, ease: 'easeOut' }}
                                className="h-full bg-rose-500"
                              />
                            </div>
                          </div>
                        </div>

                        {/* Color channels */}
                        <p className="text-[10px] font-semibold tracking-widest uppercase text-zinc-500 mb-2">
                          ROI Color Channels (Mean ± Std)
                        </p>
                        <div className="grid grid-cols-3 gap-3">
                          {[
                            { label: 'Red', mean: result.ablation.mean_r, std: result.ablation.std_r, color: 'bg-red-500' },
                            { label: 'Green', mean: result.ablation.mean_g, std: result.ablation.std_g, color: 'bg-green-500' },
                            { label: 'Blue', mean: result.ablation.mean_b, std: result.ablation.std_b, color: 'bg-blue-500' },
                          ].map((ch) => (
                            <div key={ch.label} className="border border-zinc-800 p-2.5">
                              <div className="flex items-center gap-1.5 mb-1">
                                <div className={`w-2 h-2 ${ch.color} rounded-full`} />
                                <span className="text-[10px] font-semibold text-zinc-500 uppercase">
                                  {ch.label}
                                </span>
                              </div>
                              <p className="text-sm font-mono font-bold text-zinc-200">
                                {ch.mean.toFixed(1)}
                              </p>
                              <p className="text-[10px] font-mono text-zinc-500">
                                ±{ch.std.toFixed(1)}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Recommendations — Accordion */}
              <div>
                {Object.entries(result.recommendations).map(([key, value]) => {
                  const labels: Record<string, string> = {
                    action: 'Recommended Action',
                    prevention: 'Prevention Tips',
                    risks: 'Health Risks',
                    treatment: 'Treatment Options',
                    lifestyle: 'Lifestyle Guidance',
                  }
                  const isOpen = expandedSection === key
                  return (
                    <div key={key} className="border-b border-zinc-800/60 last:border-b-0">
                      <button
                        onClick={() => setExpandedSection(isOpen ? null : key)}
                        className="w-full px-5 md:px-8 py-3.5 flex items-center justify-between text-left hover:bg-zinc-900/40 transition-colors"
                      >
                        <span className="text-sm font-medium text-zinc-300">
                          {labels[key] || key}
                        </span>
                        <motion.div
                          animate={{ rotate: isOpen ? 180 : 0 }}
                          transition={{ duration: 0.2 }}
                        >
                          <CaretDown size={14} className="text-zinc-500" />
                        </motion.div>
                      </button>
                      <AnimatePresence>
                        {isOpen && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            className="overflow-hidden"
                          >
                            <p className="px-5 md:px-8 pb-4 text-sm text-zinc-400 leading-relaxed">
                              {value}
                            </p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  )
                })}
              </div>

              {/* Actions */}
              <div className="p-5 md:p-8 border-t border-zinc-800 flex gap-3">
                <button
                  onClick={reset}
                  className="flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-zinc-300 border border-zinc-700 hover:border-zinc-500 hover:text-zinc-100 transition-all duration-200 active:scale-[0.97]"
                >
                  <ArrowLeft size={14} />
                  New Scan
                </button>
              </div>
            </div>

            {/* Inline Chat */}
            <Suspense fallback={null}>
              <InlineChat
                detectionResult={result.result}
                confidence={result.confidence}
                accuracy={result.accuracy}
                description={result.description}
                symptoms={result.symptoms}
                recommendations={result.recommendations}
                ablation={result.ablation}
              />
            </Suspense>
          </motion.div>
        )}

        {/* ── ERROR ───────────────────────────────────── */}
        {state === 'error' && (
          <motion.div
            key="error"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25 }}
            className="border border-rose-500/30 bg-rose-500/5 p-8"
          >
            <div className="flex items-start gap-4">
              <WarningCircle size={22} className="text-rose-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-rose-300 mb-1">
                  Detection Failed
                </p>
                <p className="text-sm text-zinc-400 mb-5">
                  {error || 'An unexpected error occurred. Please try again.'}
                </p>
                <button
                  onClick={reset}
                  className="text-sm font-medium text-rose-400 hover:text-rose-300 transition-colors"
                >
                  Try Again
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
