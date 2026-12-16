import { test } from 'node:test'
import assert from 'node:assert/strict'

test('can be imported on a server, where there is no DOM', async () => {
  const { TiltPhone } = await import('tilt-phone')
  assert.equal(typeof TiltPhone, 'function')
})
