import { useState } from 'react'
import { Clipboard, Download, FileText, Printer } from 'lucide-react'
import { ChartCard } from './ChartCard'
import type { ExecutiveMemoData } from '../types/site'
import { formatCompactCurrency } from '../utils/formatters'

interface ExecutiveMemoProps {
  memo: ExecutiveMemoData | null
  onGenerate: () => void
}

export const ExecutiveMemo = ({ memo, onGenerate }: ExecutiveMemoProps) => {
  const [copyState, setCopyState] = useState<'idle' | 'copied'>('idle')

  const copyMemo = async () => {
    if (!memo) {
      return
    }

    await navigator.clipboard.writeText(memo.plainText)
    setCopyState('copied')
    window.setTimeout(() => setCopyState('idle'), 1400)
  }

  const downloadMemo = () => {
    if (!memo) {
      return
    }

    const blob = new Blob([memo.plainText], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = 'supercharger-cost-reduction-memo.txt'
    anchor.click()
    URL.revokeObjectURL(url)
  }

  return (
    <section id="executive-memo" className="scroll-mt-28 pt-20">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] uppercase tracking-[0.3em] text-slate-500">Executive Memo Generator</p>
          <h2 className="mt-3 font-display text-3xl text-white sm:text-4xl">Generate a one-page portfolio recommendation memo from the current view.</h2>
        </div>
        <button
          onClick={onGenerate}
          className="inline-flex items-center justify-center gap-2 rounded-full border border-signal/30 bg-signal px-6 py-3 text-sm font-semibold text-white transition hover:-translate-y-0.5"
        >
          <FileText className="h-4 w-4" />
          Generate Cost Reduction Memo
        </button>
      </div>

      {memo ? (
        <ChartCard
          title={memo.title}
          subtitle="Generated from the current filtered portfolio, live weight settings, and active solar/storage assumptions."
          action={
            <div className="flex flex-wrap items-center gap-2">
              <button onClick={copyMemo} className="rounded-full border border-white/10 bg-white/5 p-3 text-slate-200 transition hover:bg-white/10" aria-label="Copy memo">
                <Clipboard className="h-4 w-4" />
              </button>
              <button onClick={downloadMemo} className="rounded-full border border-white/10 bg-white/5 p-3 text-slate-200 transition hover:bg-white/10" aria-label="Download memo">
                <Download className="h-4 w-4" />
              </button>
              <button onClick={() => window.print()} className="rounded-full border border-white/10 bg-white/5 p-3 text-slate-200 transition hover:bg-white/10" aria-label="Print memo">
                <Printer className="h-4 w-4" />
              </button>
            </div>
          }
        >
          <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
            <div className="space-y-5">
              <div className="rounded-3xl border border-white/10 bg-black/25 p-5">
                <p className="text-[11px] uppercase tracking-[0.22em] text-slate-500">Situation</p>
                <p className="mt-3 text-sm leading-7 text-slate-300">{memo.situation}</p>
              </div>
              <div className="rounded-3xl border border-white/10 bg-black/25 p-5">
                <p className="text-[11px] uppercase tracking-[0.22em] text-slate-500">Estimated Annual Savings</p>
                <p className="mt-3 font-display text-4xl text-white">{formatCompactCurrency(memo.estimatedAnnualSavings)}</p>
                <p className="mt-3 text-sm text-slate-400">{copyState === 'copied' ? 'Memo copied to clipboard.' : 'Use copy, download, or print for interview-ready output.'}</p>
              </div>
            </div>

            <div className="space-y-5" data-print-surface>
              <div className="rounded-3xl border border-white/10 bg-black/25 p-5">
                <p className="text-[11px] uppercase tracking-[0.22em] text-slate-500">Key Findings</p>
                <ul className="mt-3 space-y-3 text-sm leading-7 text-slate-300">
                  {memo.keyFindings.map((item) => (
                    <li key={item} className="flex gap-3">
                      <span className="mt-2 h-1.5 w-1.5 rounded-full bg-signal" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-3xl border border-white/10 bg-black/25 p-5">
                <p className="text-[11px] uppercase tracking-[0.22em] text-slate-500">Recommended Portfolio</p>
                <p className="mt-3 text-sm leading-7 text-slate-300">{memo.recommendedPortfolio}</p>
              </div>

              <div className="rounded-3xl border border-white/10 bg-black/25 p-5">
                <p className="text-[11px] uppercase tracking-[0.22em] text-slate-500">Top 5 Sites and Actions</p>
                <div className="mt-4 space-y-3">
                  {memo.topSites.map((site) => (
                    <div key={site.siteId} className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3">
                      <div>
                        <p className="font-mono text-sm text-white">{site.siteId}</p>
                        <p className="mt-1 text-sm text-slate-400">
                          {site.siteName} • {site.action}
                        </p>
                      </div>
                      <p className="text-sm text-white">{formatCompactCurrency(site.annualSavings)}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid gap-5 lg:grid-cols-2">
                <div className="rounded-3xl border border-white/10 bg-black/25 p-5">
                  <p className="text-[11px] uppercase tracking-[0.22em] text-slate-500">Solar / Storage Recommendation</p>
                  <p className="mt-3 text-sm leading-7 text-slate-300">{memo.solarStorageRecommendation}</p>
                </div>
                <div className="rounded-3xl border border-white/10 bg-black/25 p-5">
                  <p className="text-[11px] uppercase tracking-[0.22em] text-slate-500">Incentive Recommendation</p>
                  <p className="mt-3 text-sm leading-7 text-slate-300">{memo.incentiveRecommendation}</p>
                </div>
              </div>

              <div className="grid gap-5 lg:grid-cols-2">
                <div className="rounded-3xl border border-white/10 bg-black/25 p-5">
                  <p className="text-[11px] uppercase tracking-[0.22em] text-slate-500">Risks</p>
                  <ul className="mt-3 space-y-3 text-sm leading-7 text-slate-300">
                    {memo.risks.map((risk) => (
                      <li key={risk} className="flex gap-3">
                        <span className="mt-2 h-1.5 w-1.5 rounded-full bg-signal" />
                        <span>{risk}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-3xl border border-white/10 bg-black/25 p-5">
                  <p className="text-[11px] uppercase tracking-[0.22em] text-slate-500">30 / 60 / 90-Day Action Plan</p>
                  <div className="mt-3 space-y-4 text-sm text-slate-300">
                    <div>
                      <p className="font-medium text-white">30 days</p>
                      <ul className="mt-2 space-y-2">
                        {memo.actionPlan30.map((step) => (
                          <li key={step} className="flex gap-3">
                            <span className="mt-2 h-1.5 w-1.5 rounded-full bg-signal" />
                            <span>{step}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <p className="font-medium text-white">60 days</p>
                      <ul className="mt-2 space-y-2">
                        {memo.actionPlan60.map((step) => (
                          <li key={step} className="flex gap-3">
                            <span className="mt-2 h-1.5 w-1.5 rounded-full bg-signal" />
                            <span>{step}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <p className="font-medium text-white">90 days</p>
                      <ul className="mt-2 space-y-2">
                        {memo.actionPlan90.map((step) => (
                          <li key={step} className="flex gap-3">
                            <span className="mt-2 h-1.5 w-1.5 rounded-full bg-signal" />
                            <span>{step}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </ChartCard>
      ) : null}
    </section>
  )
}
