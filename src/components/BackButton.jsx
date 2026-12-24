import { Link } from 'react-router-dom'
import { ArrowLeft, Gift } from 'lucide-react'

/**
 * Floating navigation pill shown on every gift sub-page so the user
 * can always return cleanly to the Christmas tree front page.
 */
export default function BackButton({ name, tag, rightSlot = null }) {
  return (
    <div className="pointer-events-none fixed left-0 right-0 top-0 z-40 flex items-center justify-between gap-2 p-3 sm:p-5">
      <div className="pointer-events-auto flex min-w-0 items-center gap-2">
        <Link
          to="/"
          className="festive-glass group inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold tracking-wide text-christmas-cream transition-all duration-300 hover:scale-105 sm:gap-2 sm:px-4 sm:py-2 sm:text-sm"
        >
          <ArrowLeft className="h-3.5 w-3.5 text-christmas-gold transition-transform duration-300 group-hover:-translate-x-0.5 sm:h-4 sm:w-4" />
          <span className="hidden xs:inline sm:inline">Back to Tree</span>
          <span className="sm:hidden">Tree</span>
        </Link>

        {name && (
          <div className="hidden items-center gap-2 rounded-full border border-white/20 bg-black/35 px-3.5 py-2 text-xs backdrop-blur-md md:inline-flex">
            <Gift className="h-3.5 w-3.5 text-christmas-gold" />
            <span className="font-semibold text-white">{name}</span>
            {tag && <span className="text-white/50">· {tag}</span>}
          </div>
        )}
      </div>

      {rightSlot && (
        <div className="pointer-events-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
          {rightSlot}
        </div>
      )}
    </div>
  )
}
