import {expect, test} from 'bun:test'

const {default: safeFence} = await import('#src/main.ts')

test('Should run', () => {
  const result = safeFence()
  expect(result).toBe('safe-fence') // TODO Test actual functionality
})
