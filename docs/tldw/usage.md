`getFence(input, options?)` returns just the delimiter – no language, line breaks or wrapped content.

```ts
import getFence from 'safe-fence'

const input = '```js\nalert(1)\n```'
const fence = getFence(input) // '~~~'
const block = `${fence}md\n${input}\n${fence}`
```

By default, the shortest safe run wins. Ties favor `character`, then the entries in `fallbacks` in order. A run counts as a collision only at the start of a line after 0–3 spaces, even if more text follows. The input is never trimmed.
