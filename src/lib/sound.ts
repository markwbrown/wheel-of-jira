const STORAGE_KEY = 'woj-muted'

let muted = (() => {
  try {
    return localStorage.getItem(STORAGE_KEY) === '1'
  } catch {
    return false
  }
})()

export function isMuted(): boolean {
  return muted
}

let ctx: AudioContext | null = null

function audioCtx(): AudioContext | null {
  if (typeof AudioContext === 'undefined') return null
  ctx ??= new AudioContext()
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

/* ---------------------------------------------------------------- one-shots */

export type SfxName =
  | 'ding'
  | 'buzzer'
  | 'bankrupt'
  | 'puzzle-solved'
  | 'puzzle-reveal'

export function playSfx(name: SfxName, volume = 0.5): void {
  if (muted) return
  const audio = new Audio(`${BASE}sounds/${name}.mp3`)
  audio.volume = volume
  void audio.play().catch(() => {
    // pre-gesture autoplay rejection — one-shots just stay silent
  })
}

/* ------------------------------------------------------------ ambient theme */

// BASE_URL is '/' in dev and '/wheel-of-jira/' on GitHub Pages
const BASE = import.meta.env.BASE_URL

const THEME_URL = `${BASE}sounds/Wheel_of_Fortune_Theme_2006-present.mp3`
const THEME_VOLUME = 0.08

let themeEl: HTMLAudioElement | null = null
let ambientWanted = false

function playTheme(): void {
  if (!themeEl) {
    themeEl = new Audio(THEME_URL)
    themeEl.loop = true
    themeEl.volume = THEME_VOLUME
  }
  void themeEl.play().catch(() => {
    const onGesture = () => {
      window.removeEventListener('pointerdown', onGesture)
      window.removeEventListener('keydown', onGesture)
      if (!muted && ambientWanted) void themeEl?.play().catch(() => {})
    }
    window.addEventListener('pointerdown', onGesture)
    window.addEventListener('keydown', onGesture)
  })
}

const CHANT_URL = `${BASE}sounds/woj-chant.mp3`

/** Show open: the audience chants "Wheel! Of! Jira!", then the quiet
 * studio-theme bed fades in and loops under everything. Starts on load (or
 * on the first interaction where the browser blocks autoplay). */
export function startShowOpen(): void {
  if (ambientWanted) return
  ambientWanted = true
  if (muted) return
  const chant = new Audio(CHANT_URL)
  chant.volume = 0.65
  chant.addEventListener('ended', () => {
    if (!muted) playTheme()
  })
  void chant.play().catch(() => {
    const onGesture = () => {
      window.removeEventListener('pointerdown', onGesture)
      window.removeEventListener('keydown', onGesture)
      if (!muted) void chant.play().catch(() => {})
    }
    window.addEventListener('pointerdown', onGesture)
    window.addEventListener('keydown', onGesture)
  })
}

export function setMuted(value: boolean): void {
  muted = value
  try {
    localStorage.setItem(STORAGE_KEY, value ? '1' : '0')
  } catch {
    // storage unavailable — mute just won't persist
  }
  if (value) themeEl?.pause()
  else if (ambientWanted) playTheme()
}

/* ------------------------------------------------------------- wheel clicks */

// Real flapper clicks sampled out of the show's wheel-spin recording.
const CLICK_URLS = [
  `${BASE}sounds/wheel-click-1.wav`,
  `${BASE}sounds/wheel-click-2.wav`,
  `${BASE}sounds/wheel-click-3.wav`,
]
let clickData: ArrayBuffer[] | null = null
let clickBuffers: AudioBuffer[] | null = null

// fetch immediately (no gesture needed); decode lazily once a context exists
void Promise.all(
  CLICK_URLS.map((url) => fetch(url).then((r) => r.arrayBuffer())),
)
  .then((buffers) => {
    clickData = buffers
  })
  .catch(() => {})

async function ensureClickBuffers(ac: AudioContext): Promise<void> {
  if (clickBuffers || !clickData) return
  clickBuffers = await Promise.all(
    clickData.map((d) => ac.decodeAudioData(d.slice(0))),
  )
}

/**
 * Progress (0..1) of the wheel's CSS easing — cubic-bezier(0.12, 0, 0.05, 1)
 * — at time fraction `u`, solved by bisection on the bezier's x component.
 * Used to place flapper clicks exactly where wedge boundaries pass.
 */
export function spinProgress(u: number): number {
  if (u <= 0) return 0
  if (u >= 1) return 1
  const bezierX = (t: number) =>
    3 * (1 - t) * (1 - t) * t * 0.12 + 3 * (1 - t) * t * t * 0.05 + t * t * t
  const bezierY = (t: number) => 3 * (1 - t) * t * t + t * t * t
  let lo = 0
  let hi = 1
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2
    if (bezierX(mid) < u) lo = mid
    else hi = mid
  }
  return bezierY((lo + hi) / 2)
}

function scheduleClick(ac: AudioContext, when: number): void {
  if (clickBuffers && clickBuffers.length > 0) {
    const source = ac.createBufferSource()
    source.buffer = clickBuffers[Math.floor(Math.random() * clickBuffers.length)]
    source.playbackRate.value = 0.94 + Math.random() * 0.12
    const gain = ac.createGain()
    gain.gain.value = 0.5 + Math.random() * 0.15
    source.connect(gain)
    gain.connect(ac.destination)
    source.start(when)
    return
  }
  // fallback while the samples haven't decoded yet
  const osc = ac.createOscillator()
  const gain = ac.createGain()
  osc.type = 'square'
  osc.frequency.setValueAtTime(1700 + Math.random() * 350, when)
  gain.gain.setValueAtTime(0.0001, when)
  gain.gain.exponentialRampToValueAtTime(0.09, when + 0.002)
  gain.gain.exponentialRampToValueAtTime(0.0001, when + 0.028)
  osc.connect(gain)
  gain.connect(ac.destination)
  osc.start(when)
  osc.stop(when + 0.04)
}

/**
 * The flapper clatter: one real sampled click per wedge boundary crossing,
 * following the spin's deceleration — a fast clatter at launch that slows to
 * distinct clicks. Clicks closer than ~35ms are dropped.
 */
export function startSpinTicks(
  durationSec: number,
  rotationDeg: number,
  wedgeCount: number,
): void {
  if (muted || rotationDeg <= 0 || wedgeCount < 1) return
  const ac = audioCtx()
  if (!ac) return
  void ensureClickBuffers(ac).then(() => {
    const segment = 360 / wedgeCount
    const start = ac.currentTime + 0.03
    const STEPS = 2000
    let lastBoundary = 0
    let lastTickAt = -Infinity
    for (let i = 1; i <= STEPS; i++) {
      const u = i / STEPS
      const boundary = Math.floor((spinProgress(u) * rotationDeg) / segment)
      if (boundary > lastBoundary) {
        lastBoundary = boundary
        const at = u * durationSec
        if (at - lastTickAt >= 0.035) {
          scheduleClick(ac, start + at)
          lastTickAt = at
        }
      }
    }
  })
}
