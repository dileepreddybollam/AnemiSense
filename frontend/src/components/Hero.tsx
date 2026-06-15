import { motion } from 'framer-motion'
import { ArrowRight } from '@phosphor-icons/react'

export default function Hero() {
  return (
    <section className="min-h-[100dvh] flex items-center pt-16 relative overflow-hidden">
      {/* Background grid */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.03]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)',
          backgroundSize: '60px 60px',
        }}
      />

      <div className="max-w-[1400px] mx-auto px-5 md:px-8 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          {/* Left — Content */}
          <div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <span className="inline-block px-3 py-1 text-xs font-semibold tracking-widest uppercase text-blue-400 border border-blue-600/40 bg-blue-600/10 mb-8">
                AI-Powered Detection
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="text-4xl md:text-6xl lg:text-7xl font-black tracking-tighter leading-[0.9] text-zinc-50"
            >
              DETECT
              <br />
              ANEMIA
              <br />
              <span className="text-blue-500">EARLY</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="mt-8 text-base md:text-lg text-zinc-400 leading-relaxed max-w-[50ch]"
            >
              Upload a photo of your eye. Our AI analyzes the conjunctiva
              to screen for signs of anemia in seconds — no blood test needed.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.45 }}
              className="mt-10 flex flex-col sm:flex-row gap-4"
            >
              <a
                href="/detect"
                className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 transition-colors duration-200 active:scale-[0.97] group"
              >
                Start Detection
                <ArrowRight
                  size={16}
                  weight="bold"
                  className="transition-transform duration-200 group-hover:translate-x-0.5"
                />
              </a>
              <a
                href="#how-it-works"
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 text-sm font-semibold text-zinc-300 border border-zinc-700 hover:border-zinc-500 hover:text-zinc-100 transition-all duration-200"
              >
                How It Works
              </a>
            </motion.div>
          </div>

          {/* Right — Stats card */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="relative hidden lg:block"
          >
            <div className="border border-zinc-800 bg-zinc-900/50 p-10 relative">
              {/* Corner accents */}
              <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-blue-600" />
              <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-blue-600" />
              <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-blue-600" />
              <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-blue-600" />

              <div className="space-y-8">
                <div>
                  <p className="text-xs font-semibold tracking-widest uppercase text-zinc-500 mb-2">
                    Model Accuracy
                  </p>
                  <p className="text-5xl font-black tracking-tighter text-zinc-50 font-[JetBrains_Mono]">
                    94<span className="text-blue-500">%</span>
                  </p>
                </div>

                <div className="h-px bg-zinc-800" />

                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <p className="text-xs font-semibold tracking-widest uppercase text-zinc-500 mb-1">
                      Architecture
                    </p>
                    <p className="text-sm font-semibold text-zinc-200">MobileNetV2</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold tracking-widest uppercase text-zinc-500 mb-1">
                      Analysis Time
                    </p>
                    <p className="text-sm font-semibold text-zinc-200">&lt; 3 seconds</p>
                  </div>
                </div>

                <div className="h-px bg-zinc-800" />

                <div>
                  <p className="text-xs font-semibold tracking-widest uppercase text-zinc-500 mb-1">
                    Input
                  </p>
                  <p className="text-sm text-zinc-400">
                    Conjunctiva image — the inner tissue of your lower eyelid
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
