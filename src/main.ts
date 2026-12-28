export type Options = {
  /** Characters to try, in tie-breaking order. Defaults to backticks and tildes. */
  characters?: ReadonlyArray<string>
  /** Throw a RangeError (default) or return null if no character fits within the maximum. */
  exhaustion?: 'error' | 'null'
  /** Prefer the first character through this length, inclusive. Defaults to minLength. */
  fallbackThreshold?: number
  /** Maximum delimiter length, inclusive. Defaults to 9. */
  maximum?: number
  /** Minimum delimiter length. Defaults to 3. */
  minLength?: number
}

const defaultCharacters = ['`', '~']
const getCandidateLengths = (input: string, characters: ReadonlyArray<string>, minLength: number, maximum: number) => {
  if (!characters.length) {
    throw new RangeError('Provide at least one fence character.')
  }
  const lengths = new Map<string, number>
  for (const character of characters) {
    if (!/^\S$/u.test(character)) {
      throw new RangeError('Each fence character must be a single non-whitespace code point.')
    }
    lengths.set(character, minLength)
  }
  for (const match of input.matchAll(/^ {0,3}((\S)\2{2,})/gmu)) {
    const run = match[1]!
    const character = match[2]!
    const length = lengths.get(character)
    if (length === undefined) {
      continue
    }
    const required = run.length / character.length + 1
    if (required > maximum) {
      lengths.delete(character)
      if (!lengths.size) {
        break
      }
    } else if (required > length) {
      lengths.set(character, required)
    }
  }
  return lengths
}
function getFence(input: string, options?: Options & {exhaustion?: 'error'}): string
function getFence(input: string, options?: Options): string | null
function getFence(input: string, options: Options = {}): string | null {
  const {characters = defaultCharacters, minLength = 3, maximum = 9, fallbackThreshold = minLength, exhaustion = 'error'} = options
  if (!Number.isSafeInteger(minLength) || minLength < 3) {
    throw new RangeError('minLength must be an integer of at least 3.')
  }
  if (!Number.isSafeInteger(maximum) || maximum < minLength) {
    throw new RangeError('maximum must be an integer at least as large as minLength.')
  }
  if (!Number.isSafeInteger(fallbackThreshold) || fallbackThreshold < 0) {
    throw new RangeError('fallbackThreshold must be a nonnegative integer.')
  }
  if (!['error', 'null'].includes(exhaustion)) {
    throw new TypeError('exhaustion must be “error” or “null”.')
  }
  const lengths = getCandidateLengths(input, characters, minLength, maximum)
  let bestCharacter = ''
  let bestLength = Infinity
  for (const [character, length] of lengths) {
    if (length >= bestLength) {
      continue
    }
    bestCharacter = character
    bestLength = length
    if (length === minLength || character === characters[0] && length <= fallbackThreshold) {
      break
    }
  }
  if (bestCharacter) {
    return bestCharacter.repeat(bestLength)
  }
  if (exhaustion === 'null') {
    return null
  }
  throw new RangeError(`No safe fence is available with at most ${maximum} characters.`)
}

export default getFence
