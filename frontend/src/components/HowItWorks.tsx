import { motion } from 'framer-motion'
import { UploadSimple, Cpu, Heartbeat } from '@phosphor-icons/react'

const steps = [
  {
    icon: UploadSimple,
    step: '01',
    title: 'Upload Your Image',
    description:
      'Take a close-up photo of your lower eyelid conjunctiva and upload it. Pull down your eyelid gently to expose the inner tissue.',
  },
  {
    icon: Cpu,
    step: '02',
    title: 'AI Analyzes',
    description:
      'Our MobileNetV2 model processes the image, isolating the conjunctiva region and analyzing tissue color patterns for anemia indicators.',
  },
  {
    icon: Heartbeat,
    step: '03',
    title: 'Get Your Results',
    description:
      'Receive a detailed report with your risk assessment, confidence score, and actionable health recommendations within seconds.',
  },
]

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="py-28 md:py-36 border-t border-zinc-800/60">
      <div className="max-w-[1400px] mx-auto px-5 md:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.5 }}
        >
          <span className="text-xs font-semibold tracking-widest uppercase text-blue-400 mb-4 block">
            Process
          </span>
          <h2 className="text-3xl md:text-5xl font-black tracking-tighter text-zinc-50 mb-6">
            How It Works
          </h2>
          <p className="text-base text-zinc-400 max-w-[55ch] mb-16">
            Three steps from photo to result. No registration, no blood draw,
            no waiting rooms.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr] gap-px bg-zinc-800/60">
          {steps.map((item, i) => (
            <motion.div
              key={item.step}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-80px' }}
              transition={{ duration: 0.5, delay: i * 0.12 }}
              className="bg-zinc-950 p-8 md:p-10 flex flex-col"
            >
              <div className="flex items-center justify-between mb-8">
                <div className="w-11 h-11 border border-zinc-700 flex items-center justify-center">
                  <item.icon size={20} weight="regular" className="text-blue-500" />
                </div>
                <span className="text-xs font-mono font-semibold text-zinc-600">
                  {item.step}
                </span>
              </div>
              <h3 className="text-lg font-bold tracking-tight text-zinc-100 mb-3">
                {item.title}
              </h3>
              <p className="text-sm text-zinc-400 leading-relaxed">
                {item.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
