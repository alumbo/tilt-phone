import type { DetailedHTMLProps, HTMLAttributes } from 'react'
import type { TiltPhone } from './tilt-phone.js'

export { TiltPhone }

declare module 'react' {
  interface CSSProperties {
    [property: `--phone-${string}`]: string | number | undefined
  }
  namespace JSX {
    interface IntrinsicElements {
      'tilt-phone': DetailedHTMLProps<HTMLAttributes<TiltPhone>, TiltPhone> & {
        /** Fixed status bar time, such as "9:41", or "" for none. Defaults to the visitor's clock. */
        time?: string
        /** Locale of the clock. Defaults to the page language. */
        locale?: string
        /** Removes the clock and the camera cutout: the content fills the screen. */
        'no-status-bar'?: boolean
      }
    }
  }
}
