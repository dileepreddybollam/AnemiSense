import { useState, useRef, useCallback, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Camera, ArrowsClockwise, X } from '@phosphor-icons/react'

interface CameraCaptureProps {
  onCapture: (file: File) => void
  onClose: () => void
}

export default function CameraCapture({ onCapture, onClose }: CameraCaptureProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [stream, setStream] = useState<MediaStream | null>(null)
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user')
  const [error, setError] = useState<string | null>(null)

  const startCamera = useCallback(async (facing: 'user' | 'environment') => {
    // Stop existing stream
    if (stream) {
      stream.getTracks().forEach((t) => t.stop())
    }

    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: facing, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      })
      setStream(mediaStream)
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream
      }
      setError(null)
    } catch {
      setError('Camera access denied. Please allow camera permissions.')
    }
  }, [stream])

  useEffect(() => {
    startCamera(facingMode)
    return () => {
      stream?.getTracks().forEach((t) => t.stop())
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const switchCamera = () => {
    const next = facingMode === 'user' ? 'environment' : 'user'
    setFacingMode(next)
    startCamera(next)
  }

  const capture = () => {
    const video = videoRef.current
    const canvas = canvasRef.current
    if (!video || !canvas) return

    const vw = video.videoWidth
    const vh = video.videoHeight

    // Send the full frame — backend MediaPipe will extract the conjunctiva ROI
    canvas.width = vw
    canvas.height = vh
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    if (facingMode === 'user') {
      ctx.translate(vw, 0)
      ctx.scale(-1, 1)
    }
    ctx.drawImage(video, 0, 0)

    canvas.toBlob(
      (blob) => {
        if (blob) {
          const file = new File([blob], 'eye_capture.jpg', { type: 'image/jpeg' })
          stream?.getTracks().forEach((t) => t.stop())
          onCapture(file)
        }
      },
      'image/jpeg',
      0.92,
    )
  }

  if (error) {
    return (
      <div className="border border-zinc-800 bg-zinc-900/30 p-8 text-center">
        <p className="text-sm text-zinc-400 mb-4">{error}</p>
        <button
          onClick={onClose}
          className="text-sm font-medium text-blue-400 hover:text-blue-300"
        >
          Go back
        </button>
      </div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.2 }}
      className="border border-zinc-800 bg-black overflow-hidden relative"
      style={{ height: 'min(65svh, 500px)' }}
    >
      {/* Video — fills the entire container */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className="absolute inset-0 w-full h-full object-cover"
        style={{ transform: facingMode === 'user' ? 'scaleX(-1)' : undefined }}
      />

      {/* Eye alignment overlay — centered on video */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
        <div className="absolute inset-0 bg-black/30" />
        <div className="relative z-10 flex flex-col items-center gap-2 -mt-10">
          <svg
            viewBox="0 0 220 120"
            fill="none"
            className="w-[160px] h-[88px] sm:w-[220px] sm:h-[120px] drop-shadow-lg"
          >
            <path
              d="M110 15 C60 15, 15 60, 15 60 C15 60, 60 105, 110 105 C160 105, 205 60, 205 60 C205 60, 160 15, 110 15 Z"
              stroke="rgba(255,255,255,0.8)"
              strokeWidth="2"
              strokeDasharray="6 4"
              fill="rgba(255,255,255,0.03)"
            />
            <circle
              cx="110"
              cy="60"
              r="28"
              stroke="rgba(255,255,255,0.5)"
              strokeWidth="1.5"
              strokeDasharray="4 3"
              fill="none"
            />
          </svg>
          <p className="text-[10px] sm:text-xs text-white/70 font-medium tracking-wide uppercase">
            Align your eye within the guide
          </p>
        </div>
      </div>

      {/* Close button — top right */}
      <button
        onClick={() => {
          stream?.getTracks().forEach((t) => t.stop())
          onClose()
        }}
        className="absolute top-3 right-3 z-30 w-9 h-9 flex items-center justify-center bg-black/60 hover:bg-black/80 transition-colors active:bg-black/90 rounded-full"
      >
        <X size={16} className="text-white" />
      </button>

      {/* Controls — overlaid at bottom of video, always visible */}
      <div className="absolute bottom-0 left-0 right-0 z-20">
        <div className="bg-gradient-to-t from-black/80 via-black/40 to-transparent pt-10 pb-5 px-6 flex items-center justify-between">
          {/* Switch camera */}
          <button
            onClick={switchCamera}
            className="flex items-center gap-1.5 px-3 py-2 bg-white/10 backdrop-blur-sm border border-white/20 text-white/80 hover:text-white hover:bg-white/20 transition-all active:scale-95 text-xs font-medium rounded-full"
            aria-label="Switch camera"
          >
            <ArrowsClockwise size={14} />
            <span>{facingMode === 'user' ? 'Rear' : 'Selfie'}</span>
          </button>

          {/* Capture */}
          <button
            onClick={capture}
            className="w-16 h-16 rounded-full flex items-center justify-center bg-white transition-colors active:scale-[0.90] ring-4 ring-white/30"
            aria-label="Capture photo"
          >
            <Camera size={24} weight="bold" className="text-zinc-900" />
          </button>

          {/* Spacer */}
          <div className="w-[76px]" />
        </div>
      </div>

      <canvas ref={canvasRef} className="hidden" />
    </motion.div>
  )
}

