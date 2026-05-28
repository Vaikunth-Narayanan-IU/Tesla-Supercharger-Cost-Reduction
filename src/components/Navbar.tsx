import { motion } from 'framer-motion'
import { Gauge, Menu } from 'lucide-react'
import { useState } from 'react'

interface NavbarProps {
  sections: Array<{ id: string; label: string }>
  activeSection: string
  onNavigate: (sectionId: string) => void
}

export const Navbar = ({ sections, activeSection, onNavigate }: NavbarProps) => {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <header className="sticky top-0 z-40 px-4 pt-4 sm:px-6 lg:px-8">
      <nav className="mx-auto flex max-w-7xl items-center justify-between rounded-full border border-white/10 bg-black/50 px-4 py-3 shadow-glow backdrop-blur-xl">
        <button onClick={() => onNavigate(sections[0]?.id ?? 'command-center')} className="flex items-center gap-3">
          <span className="rounded-2xl border border-signal/35 bg-signal/10 p-2 text-signal">
            <Gauge className="h-5 w-5" />
          </span>
          <div className="text-left">
            <p className="font-display text-sm uppercase tracking-[0.32em] text-white">Command Center</p>
            <p className="text-xs text-slate-400">Synthetic Cost Reduction Portfolio</p>
          </div>
        </button>

        <div className="hidden items-center gap-2 lg:flex">
          {sections.map((section) => {
            const isActive = section.id === activeSection

            return (
              <button
                key={section.id}
                onClick={() => onNavigate(section.id)}
                className={`relative rounded-full px-4 py-2 text-sm transition-colors ${
                  isActive ? 'text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                {isActive ? (
                  <motion.span
                    layoutId="active-nav-pill"
                    className="absolute inset-0 rounded-full border border-signal/30 bg-signal/12"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                ) : null}
                <span className="relative">{section.label}</span>
              </button>
            )
          })}
        </div>

        <button
          className="rounded-full border border-white/10 p-2 text-slate-300 lg:hidden"
          onClick={() => setIsOpen((current) => !current)}
          aria-label="Toggle navigation"
        >
          <Menu className="h-5 w-5" />
        </button>
      </nav>

      {isOpen ? (
        <div className="mx-auto mt-3 max-w-7xl rounded-[28px] border border-white/10 bg-black/70 p-3 backdrop-blur lg:hidden">
          {sections.map((section) => (
            <button
              key={section.id}
              onClick={() => {
                setIsOpen(false)
                onNavigate(section.id)
              }}
              className={`block w-full rounded-2xl px-4 py-3 text-left text-sm ${
                section.id === activeSection ? 'bg-signal/12 text-white' : 'text-slate-300'
              }`}
            >
              {section.label}
            </button>
          ))}
        </div>
      ) : null}
    </header>
  )
}
