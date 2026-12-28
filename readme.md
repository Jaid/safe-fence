<center><a href="https://npmjs.com/package/safe-fence"><img src="https://shieldcn.dev/npm/v/safe-fence.svg?variant=secondary&amp;logo=npm&amp;label=latest+version" alt="Latest version on npm"/></a></center>

# safe-fence

Choose a collision-free Markdown block delimiter without wrapping or trimming the input.

## installation

<a href="https://bun.sh"><picture><source media="(prefers-color-scheme: dark)" srcset="https://shieldcn.dev/badge/Bun-fbf0df.svg?variant=outline&amp;logo=bun&amp;logoColor=fbf0df&amp;mode=dark"><img src="https://shieldcn.dev/badge/Bun-fbf0df.svg?variant=outline&amp;logo=bun&amp;logoColor=fbf0df&amp;mode=light" alt="Bun"/></picture></a>

```sh
bun add safe-fence
```

<a href="https://npmjs.com/package/safe-fence"><img src="https://shieldcn.dev/badge/npm-safe--fence-C23039.svg?variant=secondary&amp;logo=npm" alt="safe-fence on npm"/></a>

```sh
npm install safe-fence
```

## usage

`getFence(input, options?)` returns just the delimiter – no language, line breaks or wrapped content.

```ts
import getFence from 'safe-fence'

const input = '```js\nalert(1)\n```'
const fence = getFence(input) // '~~~'
const block = `${fence}md\n${input}\n${fence}`
```

By default, the shortest safe run wins. A tie goes to the first character in `characters`. A run counts as a collision only at the start of a line after 0–3 spaces, even if more text follows. The input is never trimmed.

## options

To prefer backticks through length 6 and handle exhaustion yourself:

```ts
import getFence, {type Options} from 'safe-fence'

const options: Options = {
  characters: ['`', '~'],
  minLength: 3,
  fallbackThreshold: 6,
  maximum: 9,
  exhaustion: 'null',
}

getFence('`````', options) // '``````'
getFence('``````', options) // '~~~'
getFence('``````\n~~~~~~', options) // '```````'
getFence('`````````\n~~~~~~~~~', options) // null
```

option | type | default | info
--- | --- | --- | ---
`characters` | `ReadonlyArray<string>` | `` ["`","~"] `` | Each entry must be one non-whitespace character. Pass a single entry to force that character. Only backticks and tildes are standard Markdown block fences.
`exhaustion` | `'error' \| 'null'` | `'error'` | Throw a `RangeError` if no delimiter fits. Set to `'null'` to return `null` instead. Invalid options still throw.
`fallbackThreshold` | `number` | `minLength` | Prefer the first character through this length, inclusive. Use a nonnegative integer. If it needs a longer run, compare all characters by length again.
`maximum` | `number` | `9` | Maximum length for every character, including the first. Must be an integer ≥ `minLength`.
`minLength` | `number` | `3` | Minimum length, an integer ≥ 3.

## related

For inline code, trimming or wrapping content in one call, see [fencen](https://www.npmjs.com/package/fencen).

## license

[MIT License](https://cdn.jsdelivr.net/npm/safe-fence@latest/LICENSE)

<!--
readme generated with tldw v10.1.0 from ./docs/tldw
github.com/Jaid/tldw
-->
