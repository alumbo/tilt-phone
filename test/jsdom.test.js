import { test } from 'node:test'
import assert from 'node:assert/strict'
import { JSDOM } from 'jsdom'

// Most React and Vue projects run their tests in jsdom, which has no layout,
// no ResizeObserver and no matchMedia. The phone must still mount there.
test('mounts, updates and unmounts in jsdom', { timeout: 10_000 }, async () => {
  const { window } = new JSDOM('<!doctype html><html lang="fr"><body></body></html>')
  const errors = []
  window.addEventListener('error', (event) => errors.push(event.error))
  for (const key of ['window', 'document', 'HTMLElement', 'customElements']) {
    Object.defineProperty(globalThis, key, { value: window[key], configurable: true })
  }
  await import(`../tilt-phone.js?jsdom`)

  const phone = window.document.createElement('tilt-phone')
  phone.innerHTML = '<p>Hello</p>'
  window.document.body.append(phone)
  phone.setAttribute('time', '9:41')
  phone.setAttribute('status-bar', 'auto')
  await new Promise((resolve) => setTimeout(resolve, 50))
  phone.remove()

  window.close()
  assert.deepEqual(errors, [])
  assert.equal(phone.shadowRoot.querySelector('.time').textContent, '9:41')
})
