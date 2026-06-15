import { Eye } from '@phosphor-icons/react'

export default function Footer() {
  return (
    <footer className="border-t border-zinc-800/60 py-10">
      <div className="max-w-[1400px] mx-auto px-5 md:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="w-6 h-6 rounded-sm bg-blue-600 flex items-center justify-center">
            <Eye size={14} weight="bold" className="text-white" />
          </div>
          <span className="text-sm font-semibold text-zinc-400">AnemiSense</span>
        </div>
        <p className="text-xs text-zinc-600">
          Not a substitute for professional medical advice. Always consult a doctor.
        </p>
      </div>
    </footer>
  )
}
