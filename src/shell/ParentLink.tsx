/**
 * A link that leaves KidZone (Wikipedia, Wikimedia Commons…). Children cannot open it on their own: a tap shows the
 * grown-up check first (the same sum as the grown-ups area), then opens the page in a new tab.
 */
import { ExternalLink, X } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Gate, isUnlocked } from './Gate'

export function ParentLink({ href, children, className = '', ...rest }: { href: string; children: ReactNode; className?: string; 'data-small-ok'?: boolean }) {
  const [ask, setAsk] = useState(false)
  const open = () => window.open(href, '_blank', 'noopener,noreferrer')
  return (
    <>
      <a
        href={href}
        className={className}
        rel="noreferrer"
        {...rest}
        onClick={(e) => {
          e.preventDefault()
          if (isUnlocked()) open()
          else setAsk(true)
        }}
      >
        {children}
        <ExternalLink size={12} className="ml-0.5 inline" aria-label="(opens outside KidZone, grown-ups only)" />
      </a>
      {ask && (
        <div role="dialog" aria-modal="true" aria-label="Grown-ups only" className="fixed inset-0 z-[130] grid place-items-center bg-black/40 p-4" onClick={(e) => e.target === e.currentTarget && setAsk(false)}>
          <div className="relative w-full max-w-md">
            <button type="button" onClick={() => setAsk(false)} className="absolute top-2 right-2 z-10 grid size-16 place-items-center rounded-full bg-white" aria-label="Close">
              <X aria-hidden />
            </button>
            <Gate
              title="Leaving KidZone"
              lead="This opens a website outside the app. Ask a grown-up to answer the sum."
              onPass={() => {
                setAsk(false)
                open()
              }}
            />
          </div>
        </div>
      )}
    </>
  )
}
