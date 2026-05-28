import { motion } from 'framer-motion'

export const LoadingIntro = () => {
  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#040404]"
    >
      <div className="w-full max-w-lg px-6">
        <div className="overflow-hidden rounded-full border border-white/10 bg-white/5 p-2">
          <motion.div
            initial={{ width: '0%' }}
            animate={{ width: '100%' }}
            transition={{ duration: 1.5, ease: 'easeInOut' }}
            className="h-2 rounded-full bg-gradient-to-r from-white/40 via-signal to-white/60"
          />
        </div>
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.45 }}
          className="mt-5 text-center font-display text-2xl text-white"
        >
          Initializing Cost Reduction Command Center...
        </motion.p>
      </div>
    </motion.div>
  )
}
