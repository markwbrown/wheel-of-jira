import { useEffect } from 'react'
import { playSfx } from '../lib/sound'

export function EmptyState() {
  useEffect(() => {
    playSfx('bankrupt', 0.45)
  }, [])

  return (
    <div className="flex aspect-square w-full max-w-[560px] items-center justify-center justify-self-center">
      <div className="w-full max-w-[320px] drop-shadow-[0_10px_24px_rgba(0,0,0,0.55)]">
        <div
          className="bg-tile p-[6px]"
          style={{ clipPath: 'polygon(24% 0%, 76% 0%, 100% 100%, 0% 100%)' }}
        >
          <div
            className="bg-[#111] px-6 pb-10 pt-16 text-center"
            style={{ clipPath: 'polygon(24% 0%, 76% 0%, 100% 100%, 0% 100%)' }}
          >
            <p className="font-display text-3xl tracking-wide text-tile">
              BANKRUPT
            </p>
            <p className="mx-auto mt-3 max-w-[24ch] text-sm font-semibold text-tile/70">
              No tickets match. Loosen the filters to get back in the game.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
