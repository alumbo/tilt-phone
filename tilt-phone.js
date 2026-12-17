// <tilt-phone>: a 3D phone, in CSS, that holds live HTML.
// Every length is written for a 268px wide phone and multiplied by --u, so
// --phone-width scales the whole body.

// The edge is real depth: copies of the outline stacked behind the screen, so it
// widens and narrows with the tilt by itself. Each number is the share of ink
// mixed into that layer, darker at both seams.
const EDGE = [44, 20, 23, 25, 26, 26, 26, 26, 26, 26, 26, 26, 25, 23, 20, 40]

const layers = EDGE.map(
  (ink, i) =>
    `<i class="layer" style="--ink:${ink}%;transform:translateZ(calc(${-(i + 1) * 2} * var(--u)))"></i>`,
).join('')

const TEMPLATE = `
<style>
  :host {
    --u: calc(var(--phone-width, 268px) / 268);
    --_ink: var(--phone-ink, #1c1c1e);
    --_metal: var(--phone-metal, white);
    --_screen: var(--phone-screen, white);
    display: inline-block;
    position: relative;
    width: calc(268 * var(--u));
    height: calc(568 * var(--u));
    perspective: calc(1400 * var(--u));
    user-select: none;
    -webkit-user-select: none;
  }
  :host([hidden]) { display: none; }
  *, *::before { box-sizing: border-box; }

  /* Shared by the body and the screen, which must tilt as one. */
  .tilt {
    position: absolute;
    inset: 0;
    transition: transform 300ms ease-out;
    transform:
      rotateX(calc(var(--phone-rotate-x, 10deg) + var(--_y, 0) * var(--phone-tilt, 1) * -5deg))
      rotateY(calc(var(--phone-rotate-y, -27deg) + var(--_x, 0) * var(--phone-tilt, 1) * 6deg))
      rotateZ(var(--phone-rotate-z, 4deg));
  }

  /* The body is a 3D scene and the screen a flat layer with the same tilt.
     Inside the scene, Chromium hit-tests by depth: everything on the screen
     ties, so clicks would land at random on a button or on what is behind it. */
  .body { transform-style: preserve-3d; pointer-events: none; }
  .layer, .bezel { position: absolute; inset: 0; border-radius: calc(42 * var(--u)); }
  .layer {
    background:
      linear-gradient(176deg, rgb(255 255 255 / 0.25), transparent 12%,
        rgb(0 0 0 / 0.14) 12.1%, rgb(0 0 0 / 0.14) 12.9%, transparent 13%,
        transparent 87%, rgb(0 0 0 / 0.14) 87.1%, rgb(0 0 0 / 0.14) 87.9%, transparent 88%),
      color-mix(in srgb, var(--_ink) var(--ink), var(--_metal));
  }
  .layer:nth-child(${EDGE.length}) {
    box-shadow: var(--phone-shadow,
      calc(18 * var(--u)) calc(32 * var(--u)) calc(80 * var(--u)) calc(-12 * var(--u))
      color-mix(in srgb, var(--_ink) 20%, transparent));
  }
  .side-button {
    position: absolute;
    left: 100%;
    top: calc(144 * var(--u));
    width: calc(12 * var(--u));
    height: calc(56 * var(--u));
    border-radius: 999px;
    transform-origin: left;
    transform: translateX(calc(2 * var(--u))) translateZ(calc(-10 * var(--u))) rotateY(90deg);
    background: color-mix(in srgb, var(--_ink) 14%, var(--_metal));
    box-shadow:
      0 0 0 1px color-mix(in srgb, var(--_ink) 34%, var(--_metal)),
      0 2px 2px 1px rgb(0 0 0 / 0.22);
  }
  .bezel {
    background: var(--_ink);
    box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--_ink) 55%, var(--_metal));
  }

  .front { padding: calc(6 * var(--u)); }
  .screen {
    position: relative;
    display: flex;
    flex-direction: column;
    height: 100%;
    overflow: hidden;
    border-radius: calc(36 * var(--u));
    background: var(--_screen);
  }
  /* Laid over the screen, like a real phone's: the content starts below it,
     then scrolls under it. */
  .status {
    position: absolute;
    inset: 0 0 auto;
    z-index: 1;
    display: flex;
    align-items: center;
    background: var(--phone-status-background, transparent);
    height: calc(48 * var(--u));
    padding: 0 calc(22 * var(--u)) calc(2 * var(--u));
    color: var(--phone-status-color, var(--_ink));
    font: 600 calc(11 * var(--u)) / 1 system-ui, sans-serif;
    font-variant-numeric: tabular-nums;
  }
  .status::before {
    content: "";
    position: absolute;
    left: 50%;
    width: calc(56 * var(--u));
    height: calc(16 * var(--u));
    border-radius: 999px;
    transform: translateX(-50%);
    background: #000;
  }
  :host([no-status-bar]) .status { display: none; }
  :host([no-status-bar]) .content { padding-top: 0; }
  .content {
    flex: 1;
    min-height: 0;
    padding-top: calc(48 * var(--u));
    overflow: hidden auto;
    overscroll-behavior: contain;
    scrollbar-width: none;
  }
  .content::-webkit-scrollbar { display: none; }
  .content:focus-visible { outline: 2px solid var(--_ink); outline-offset: -2px; }
  .content.scrolls { cursor: grab; }
  .content.dragging { cursor: grabbing; }

  /* One soft diagonal band with a crisp lower edge, over a faint shade. The
     shade is what lets the light band read on a white screen. */
  /* Over the status bar too, or an opaque bar would read lighter than the
     screen it matches. */
  .glare {
    position: absolute;
    inset: 0;
    z-index: 2;
    pointer-events: none;
    opacity: var(--phone-glare, 1);
    transition: background-position 300ms ease-out;
    background-image:
      linear-gradient(118deg, transparent 38%, rgb(255 255 255 / 0.05) 42%, rgb(255 255 255 / 0.32) 54%, transparent 54.4%),
      linear-gradient(118deg, rgb(0 0 0 / 0.01), rgb(0 0 0 / 0.06));
    background-size: 200% 100%, 100% 100%;
    background-position: calc(50% + var(--_x, 0) * 22%) 0, 0 0;
  }
  @media (prefers-reduced-motion: reduce) {
    .tilt, .glare { transition: none; }
  }
</style>
<div class="tilt body" aria-hidden="true">${layers}<i class="side-button"></i><i class="bezel"></i></div>
<div class="tilt front">
  <div class="screen">
    <div class="status" aria-hidden="true"><span class="time"></span></div>
    <div class="content"><slot></slot></div>
    <div class="glare" aria-hidden="true"></div>
  </div>
</div>`

const DRAG_THRESHOLD = 5

// Test DOMs such as jsdom have no layout and no media queries: there the phone
// renders and holds still instead of throwing.
const NO_MATCH = { matches: false, addEventListener() {} }
const media = (view, query) => view.matchMedia?.(query) ?? NO_MATCH
// Degrees of device tilt, away from how it is held, for a full swing.
const GYRO_RANGE = 20
// Share of the gap to the current pose the rest position closes per reading,
// so a visitor who settles into a new grip sees the phone ease back to rest.
const GYRO_RECENTER = 0.01

/** Follows the device's tilt, on phones and tablets that report it without
 *  asking. iOS asks the visitor for permission first, which a decoration is not
 *  worth, so there it stays still. */
function followDeviceTilt(view, onTilt, signal) {
  const Orientation = view.DeviceOrientationEvent
  if (!Orientation || typeof Orientation.requestPermission === 'function') return

  let rest = null
  let frame = 0
  let latest = [0, 0]
  view.addEventListener(
    'deviceorientation',
    ({ beta, gamma }) => {
      // Desktops with no sensor fire one event with nulls.
      if (beta === null || gamma === null) return
      // Tilt along the screen's own axes, whichever way it is turned.
      const angle = view.screen?.orientation?.angle ?? 0
      const [x, y] =
        angle === 90 ? [beta, -gamma]
        : angle === 180 ? [-gamma, -beta]
        : angle === 270 ? [-beta, gamma]
        : [gamma, beta]
      // The first reading is how the visitor holds it: that is the rest pose.
      rest ??= [x, y]
      rest = [rest[0] + (x - rest[0]) * GYRO_RECENTER, rest[1] + (y - rest[1]) * GYRO_RECENTER]
      const clamp = (value) => Math.max(-1, Math.min(1, value / GYRO_RANGE))
      latest = [clamp(x - rest[0]), clamp(y - rest[1])]
      // At most once a frame; the CSS transition smooths the rest.
      frame ||= view.requestAnimationFrame(() => {
        frame = 0
        onTilt(...latest)
      })
    },
    { signal },
  )
  signal.addEventListener('abort', () => view.cancelAnimationFrame(frame))
}

/** The time as a phone status bar shows it: locale hour cycle, no AM/PM. */
function clock(locale) {
  return new Intl.DateTimeFormat(locale, { hour: 'numeric', minute: '2-digit' })
    .formatToParts(new Date())
    .filter((part) => part.type !== 'dayPeriod')
    .map((part) => part.value)
    .join('')
    .trim()
}

/** Lets a mouse drag the screen like a finger would. Touch scrolls natively. */
function dragToScroll(node, signal) {
  const view = node.ownerDocument.defaultView
  node.addEventListener('dragstart', (event) => event.preventDefault(), { signal })
  node.addEventListener(
    'pointerdown',
    (down) => {
      if (down.pointerType !== 'mouse' || down.button !== 0) return
      if (down.target.closest('input, textarea, select, [contenteditable]')) return
      const top = node.scrollTop
      const drag = new view.AbortController()
      const options = { signal: view.AbortSignal.any([drag.signal, signal]) }

      const onMove = (move) => {
        const distance = move.clientY - down.clientY
        if (!node.hasPointerCapture(down.pointerId)) {
          // Below the threshold it is still a click.
          if (Math.abs(distance) < DRAG_THRESHOLD) return
          // Captured, so the drag goes on when the cursor leaves the phone.
          node.setPointerCapture(down.pointerId)
          node.classList.add('dragging')
        }
        node.scrollTop = top - distance
      }
      const onEnd = () => {
        drag.abort()
        if (!node.classList.contains('dragging')) return
        node.classList.remove('dragging')
        // A drag that began on a link or a button must not also click it.
        const swallow = (event) => {
          event.preventDefault()
          event.stopPropagation()
        }
        node.addEventListener('click', swallow, { capture: true, once: true })
        setTimeout(() => node.removeEventListener('click', swallow, true))
      }
      view.addEventListener('pointermove', onMove, options)
      view.addEventListener('pointerup', onEnd, options)
      view.addEventListener('pointercancel', onEnd, options)
    },
    { signal },
  )
}

// On a server there is no HTMLElement; importing the module must still work.
const Base = globalThis.HTMLElement ?? class {}

export class TiltPhone extends Base {
  static observedAttributes = ['time', 'locale']
  #connection

  constructor() {
    super()
    this.attachShadow({ mode: 'open' }).innerHTML = TEMPLATE
  }

  connectedCallback() {
    // Everything comes from the element's own window, so a test DOM such as
    // jsdom never mixes its objects with Node's.
    const view = this.ownerDocument.defaultView ?? globalThis
    this.#connection = new view.AbortController()
    const { signal } = this.#connection
    const content = this.shadowRoot.querySelector('.content')

    this.#renderTime()
    const timer = view.setInterval(() => this.#renderTime(), 1000)

    // Only a screen that overflows takes a tab stop and the grab cursor.
    const measure = () => {
      const scrolls = content.scrollHeight > content.clientHeight + 1
      content.classList.toggle('scrolls', scrolls)
      if (scrolls) content.tabIndex = 0
      else content.removeAttribute('tabindex')
    }
    const resize = view.ResizeObserver ? new view.ResizeObserver(measure) : null
    const observe = () => {
      measure()
      if (!resize) return
      resize.disconnect()
      resize.observe(content)
      for (const child of this.children) resize.observe(child)
    }
    observe()
    this.shadowRoot.querySelector('slot').addEventListener('slotchange', observe, { signal })

    dragToScroll(content, signal)

    // A mouse tilts it, or a touch device's own tilt, never both. Off when the
    // visitor asked for reduced motion.
    const calm = media(view, '(prefers-reduced-motion: no-preference)')
    const canTilt = media(
      view,
      '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)',
    )
    view.addEventListener(
      'pointermove',
      (event) => {
        if (!canTilt.matches) return
        this.#tilt((event.clientX / view.innerWidth) * 2 - 1, (event.clientY / view.innerHeight) * 2 - 1)
      },
      { passive: true, signal },
    )
    canTilt.addEventListener('change', () => this.#tilt(0, 0), { signal })
    followDeviceTilt(view, (x, y) => {
      if (calm.matches && !canTilt.matches) this.#tilt(x, y)
    }, signal)
    calm.addEventListener('change', () => this.#tilt(0, 0), { signal })

    signal.addEventListener('abort', () => {
      view.clearInterval(timer)
      resize?.disconnect()
    })
  }

  disconnectedCallback() {
    this.#connection?.abort()
  }

  attributeChangedCallback() {
    this.#renderTime()
  }

  /** x and y go from -1 to 1 across the window. */
  #tilt(x, y) {
    for (const node of this.shadowRoot.querySelectorAll('.tilt')) {
      node.style.setProperty('--_x', x.toFixed(3))
      node.style.setProperty('--_y', y.toFixed(3))
    }
  }

  #renderTime() {
    const node = this.shadowRoot.querySelector('.time')
    const locale = this.getAttribute('locale') || this.closest('[lang]')?.lang || undefined
    const time = this.getAttribute('time') ?? clock(locale)
    if (node.textContent !== time) node.textContent = time
  }
}

if (globalThis.customElements && !customElements.get('tilt-phone')) {
  customElements.define('tilt-phone', TiltPhone)
}
