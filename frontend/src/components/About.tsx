import { motion } from 'framer-motion'
import { ShieldCheck, Lightning, Eye, Lock } from '@phosphor-icons/react'

const features = [
  {
    icon: Eye,
    title: 'Conjunctiva Analysis',
    description: 'Uses the same diagnostic region doctors examine — the inner lower eyelid tissue.',
  },
  {
    icon: Lightning,
    title: 'Instant Results',
    description: 'Get your screening result and confidence score in under 3 seconds.',
  },
  {
    icon: ShieldCheck,
    title: 'Health Guidance',
    description: 'Receive actionable recommendations on prevention, lifestyle, and when to see a doctor.',
  },
  {
    icon: Lock,
    title: 'Private by Design',
    description: 'Your images are processed and discarded immediately. Nothing is stored on our servers.',
  },
]

export default function About() {
  return (
    <section id="about" className="py-28 md:py-36 border-t border-zinc-800/60">
      <div className="max-w-[1400px] mx-auto px-5 md:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-[2fr_3fr] gap-16 lg:gap-24">
          {/* Left — Text */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 0.5 }}
          >
            <span className="text-xs font-semibold tracking-widest uppercase text-blue-400 mb-4 block">
              About
            </span>
            <h2 className="text-3xl md:text-5xl font-black tracking-tighter text-zinc-50 mb-6">
              Why AnemiSense
            </h2>
            <p className="text-base text-zinc-400 leading-relaxed max-w-[50ch]">
              Anemia affects over 1.6 billion people globally. Early detection
              can prevent complications like chronic fatigue, heart problems,
              and reduced quality of life. AnemiSense brings screening to your
              fingertips — no lab visit required.
            </p>

            <div className="mt-10 p-6 border border-zinc-800 bg-zinc-900/30">
              <p className="text-xs font-semibold tracking-widest uppercase text-zinc-500 mb-2">
                Important
              </p>
              <p className="text-sm text-zinc-400 leading-relaxed">
                AnemiSense is a screening tool, not a medical diagnosis.
                Always consult a healthcare professional for definitive
                evaluation and treatment.
              </p>
            </div>
          </motion.div>

          {/* Right — Feature grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-px bg-zinc-800/60">
            {features.map((feat, i) => (
              <motion.div
                key={feat.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.4, delay: i * 0.1 }}
                className="bg-zinc-950 p-8 flex flex-col"
              >
                <feat.icon size={22} weight="regular" className="text-blue-500 mb-5" />
                <h3 className="text-base font-bold tracking-tight text-zinc-100 mb-2">
                  {feat.title}
                </h3>
                <p className="text-sm text-zinc-400 leading-relaxed">
                  {feat.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
