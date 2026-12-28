import {expect, expectTypeOf, test} from 'bun:test'

import getFence from '#src/main.ts'

test('returns only the shortest safe delimiter, preferring backticks on ties', () => {
  expect(getFence('')).toBe('```')
  expect(getFence('```ts\nvalue\n```')).toBe('~~~')
  expect(getFence('```\n~~~')).toBe('````')
  expect(getFence('```````\n===\n~~~\n```')).toBe('~~~~')
})
test('ignores runs inside lines and after four spaces or a tab', () => {
  expect(getFence('    ```\r\n\t```\ntext ```')).toBe('```')
})
test.each(['\n', '\r\n', '\r', '\u{2028}', '\u{2029}'])('checks indented line starts after %j', lineBreak => {
  const input = ['before', '   ```ts'].join(lineBreak)
  expect(getFence(input)).toBe('~~~')
})
test('prefers the first character through the threshold, then compares all lengths', () => {
  const options = {fallbackThreshold: 6}
  expect(getFence('`````', options)).toBe('``````')
  expect(getFence('``````', options)).toBe('~~~')
  expect(getFence('``````\n~~~~~~', options)).toBe('```````')
  expect(getFence('```````\n~~~~~~', options)).toBe('~~~~~~~')
})
test('applies the threshold only to the primary character, not to fallbacks', () => {
  const options = {
    character: '~',
    fallbacks: ['`', '='],
    fallbackThreshold: 5,
    minimum: 4,
  }
  expect(getFence('~~~~', options)).toBe('~~~~~')
  expect(getFence('~~~~~\n````', options)).toBe('====')
  expect(getFence('~~~~~\n``````\n=======', options)).toBe('~~~~~~')
})
test('uses the configured primary character without changing the default fallback', () => {
  expect(getFence('', {character: '='})).toBe('===')
  expect(getFence('===', {character: '='})).toBe('~~~')
  expect(getFence('~~~', {character: '~'})).toBe('~~~~')
})
test('respects fallback order on ties when the primary character is exhausted', () => {
  const fallbacks = ['=', '~'] as const
  expect(getFence('`````````', {fallbacks})).toBe('===')
  expect(getFence('`````````\n===', {fallbacks})).toBe('~~~')
})
test('allows the default maximum of nine before exhausting both characters', () => {
  const input = '`````````\n~~~~~~~~'
  expect(getFence(input)).toBe('~~~~~~~~~')
  expect(() => getFence(`${input}~`)).toThrow(RangeError)
  expect(getFence(`${input}~`, {exhaustion: 'null'})).toBeNull()
})
test('enforces a custom maximum even during the first character’s priority window', () => {
  const options = {
    maximum: 4,
    fallbackThreshold: 6,
    exhaustion: 'null',
  } as const
  expect(getFence('```', options)).toBe('````')
  expect(getFence('````', options)).toBe('~~~')
  expect(getFence('````\n~~~~', options)).toBeNull()
})
test('can extend the limit for a single character', () => {
  const input = '`'.repeat(1024)
  expect(getFence(input, {
    fallbacks: [],
    maximum: 1025,
  })).toBe(`${input}\``)
})
test('only nullable mode needs a null check', () => {
  expectTypeOf(getFence('')).toEqualTypeOf<string>()
  expectTypeOf(getFence('', {maximum: 6})).toEqualTypeOf<string>()
  expectTypeOf(getFence('', {exhaustion: 'error'})).toEqualTypeOf<string>()
  expectTypeOf(getFence('', {exhaustion: 'null'})).toEqualTypeOf<string | null>()
})
test('counts Unicode characters rather than UTF-16 code units', () => {
  expect(getFence('  💡💡💡', {
    character: '💡',
    fallbacks: [],
  })).toBe('💡💡💡💡')
})
test('rejects invalid options even in nullable mode', () => {
  // @ts-expect-error TS2769 invalid exhaustion mode from a JavaScript caller
  expect(() => getFence('', {exhaustion: 'ignore'})).toThrow(TypeError)
  expect(() => getFence('', {character: ''})).toThrow(RangeError)
  expect(() => getFence('', {fallbacks: ['~~']})).toThrow(RangeError)
  expect(() => getFence('', {character: ' '})).toThrow(RangeError)
  expect(() => getFence('', {minimum: 2})).toThrow(RangeError)
  expect(() => getFence('', {
    minimum: 4,
    maximum: 3,
    exhaustion: 'null',
  })).toThrow(RangeError)
  expect(() => getFence('', {fallbackThreshold: 3.5})).toThrow(RangeError)
})
