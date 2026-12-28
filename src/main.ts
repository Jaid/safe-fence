export type Options = {
  /**
   * primary fence character (one non-whitespace code point)
   * @default '`'
   */
  character?: string
  /**
   * whether to throw a `RangeError` or return `null` when no delimiter fits within `maximum`
   * @default 'error'
   */
  exhaustion?: 'error' | 'null'
  /**
   * alternative fence characters in tie-breaking order, or `[]` to disable fallbacks
   * @default ['~']
   */
  fallbacks?: ReadonlyArray<string>
  /**
   * Prefer the primary character through this length, inclusive
   * @default minimum
   */
  fallbackThreshold?: number
  /**
   * maximum delimiter length, inclusive
   * @default 9
   */
  maximum?: number
  /**
   * minimum delimiter length
   * @default 3
   */
  minimum?: number
}

const defaultFallbacks = ['~']
const getCandidateLengths = (input: string, candidates: ReadonlyArray<string>, minimum: number, maximum: number) => {
  const lengths = new Map<string, number>
  for (const character of candidates) {
    if (typeof character !== 'string' || !/^\S$/u.test(character)) {
      throw new RangeError('Each fence character must be a single non-whitespace code point.')
    }
    lengths.set(character, minimum)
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
  const {character = '`', fallbacks = defaultFallbacks, minimum = 3, maximum = 9, fallbackThreshold = minimum, exhaustion = 'error'} = options
  if (!Number.isSafeInteger(minimum) || minimum < 3) {
    throw new RangeError('minimum must be an integer of at least 3.')
  }
  if (!Number.isSafeInteger(maximum) || maximum < minimum) {
    throw new RangeError('maximum must be an integer at least as large as minimum.')
  }
  if (!Number.isSafeInteger(fallbackThreshold) || fallbackThreshold < 0) {
    throw new RangeError('fallbackThreshold must be a nonnegative integer.')
  }
  if (!['error', 'null'].includes(exhaustion)) {
    throw new TypeError('exhaustion must be “error” or “null”.')
  }
  const lengths = getCandidateLengths(input, [character, ...fallbacks], minimum, maximum)
  let bestCharacter = ''
  let bestLength = Infinity
  for (const [candidate, length] of lengths) {
    if (length >= bestLength) {
      continue
    }
    bestCharacter = candidate
    bestLength = length
    if (length === minimum || candidate === character && length <= fallbackThreshold) {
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
