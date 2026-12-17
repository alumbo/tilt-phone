# tilt-phone

A 3D phone for your landing page, in pure CSS. Its screen holds live HTML: real buttons, real text, real scrolling.

**[Try the demo](https://alumbo.github.io/tilt-phone/)**

<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="https://raw.githubusercontent.com/alumbo/tilt-phone/main/preview.png">
  <img src="https://raw.githubusercontent.com/alumbo/tilt-phone/main/demo.gif" width="480" alt="A 3D phone showing a list of trails turns to follow the mouse cursor">
</picture>

```html
<tilt-phone>
  <img src="my-app.png" alt="My app's home screen" style="width: 100%">
</tilt-phone>
```

- **One file, no dependency, no build.** A web component, so the same tag works in plain HTML, React, Vue and Svelte.
- **Real depth.** The metal edge is stacked layers in 3D, so it widens and narrows as the phone turns. No image, no WebGL.
- **Follows the cursor, or the phone's own tilt.** On Android it leans as the visitor tilts their device, with no permission prompt. On iPhone it stays still, because iOS would ask for permission first. Off for visitors who asked for reduced motion.
- **Scrolls like a phone.** Wheel, touch, keyboard, or click and drag.

## Install

```bash
npm install tilt-phone
```

Or copy [`tilt-phone.js`](https://github.com/alumbo/tilt-phone/blob/main/tilt-phone.js) into your project and load it:

```html
<script type="module" src="/tilt-phone.js"></script>
```

## Use

### React

React 19 and later. The `/react` entry adds the types.

```jsx
import 'tilt-phone/react'

export function Hero() {
  return (
    <tilt-phone style={{ '--phone-width': '320px' }}>
      <MyScreen />
    </tilt-phone>
  )
}
```

With the Next.js App Router, put `'use client'` at the top of the file that imports it.

### Vue

Tell the compiler that the tag is a custom element:

```js
// vite.config.js
vue({ template: { compilerOptions: { isCustomElement: (tag) => tag === 'tilt-phone' } } })
```

```vue
<script setup>
import 'tilt-phone'
</script>

<template>
  <tilt-phone><MyScreen /></tilt-phone>
</template>
```

### Svelte

```svelte
<script>
  import 'tilt-phone'
</script>

<tilt-phone><MyScreen /></tilt-phone>
```

## Customize

Set these CSS properties on the element, or on any parent.

| Property | Default | |
| --- | --- | --- |
| `--phone-width` | `268px` | Scales the whole body. A length, not a percentage. |
| `--phone-rotate-x` | `10deg` | Resting tilt, up and down |
| `--phone-rotate-y` | `-27deg` | Resting turn. Positive shows the left edge. |
| `--phone-rotate-z` | `4deg` | Resting lean |
| `--phone-tilt` | `1` | How far it follows the cursor or the device's tilt. `0` keeps it still. |
| `--phone-ink` | `#1c1c1e` | Bezel, and the tint of the edge |
| `--phone-metal` | `white` | Base color of the edge |
| `--phone-screen` | `white` | Screen background |
| `--phone-status-color` | `--phone-ink` | Clock color. Set it for a dark screen. |
| `--phone-status-background` | `transparent` | Behind the clock. The content starts below it and scrolls under it, so give it a color to hide what passes there, or use `status-bar="auto"`. |
| `--phone-glare` | `1` | Opacity of the reflection |
| `--phone-shadow` | soft shadow | Any `box-shadow` value |

| Attribute | Default | |
| --- | --- | --- |
| `time` | visitor's clock | Fixed time, such as `9:41`. `time=""` shows none. |
| `locale` | page language, else the browser's | Locale of the clock: `20:12` in French, `8:12` in US English |
| `status-bar` | off | `auto` gives the bar the color at the top of the content, and a white clock on a dark one. See below. |
| `no-status-bar` | off | Removes the clock and the camera cutout: the content fills the screen |

### Status bar color

With `status-bar="auto"`, the bar takes the color of what sits at the top of the content, so a page scrolls under it unseen, like on a real phone:

- **An image** (a screenshot of your app): the color covering more than half of its top row, read a couple of pixels below the edge.
- **HTML**: the background color of the elements that start at the top, the deepest opaque one.

It is read again when the content changes, an image loads or an animation ends, never while scrolling, so the bar does not flicker as cards pass under it. Positions come from layout, so an entrance animation on the new page does not delay it, and the bar fades to its new color in 200ms. When nothing can be read, the bar takes `--phone-screen`: a gradient, a photo, a CSS `background-image`, or an image from another site served without CORS. A `--phone-status-background` set by hand always wins, and still gets a white clock when it is dark.

## Good to know

- The content keeps its own font size: `--phone-width` scales the phone, not what you put in it. At the default width, the screen is 256px wide.
- To avoid a flash of raw content while the script loads, add `tilt-phone:not(:defined) { visibility: hidden }`.
- If the content is only an illustration, name it for screen readers: `<tilt-phone role="group" aria-label="Demo of the app">`.
- The phone paints slightly outside its box. If that makes a narrow page scroll sideways, put `overflow-x: clip` on a parent.
- It needs a browser from 2024 or later: Chrome 116, Firefox 124, Safari 17.4.

## Develop

`npm start` serves the demo page, `npm test` runs the tests.

## License

[MIT](./LICENSE)
