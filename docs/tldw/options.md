To prefer backticks through length 6 and handle exhaustion yourself:

```ts
import getFence, {type Options} from 'safe-fence'

const options: Options = {
  character: '`',
  fallbacks: ['~'],
  minimum: 3,
  fallbackThreshold: 6,
  maximum: 9,
  exhaustion: 'null',
}

getFence('`````', options) // '``````'
getFence('``````', options) // '~~~'
getFence('``````\n~~~~~~', options) // '```````'
getFence('`````````\n~~~~~~~~~', options) // null
```

Changing `character` doesn’t change the default `fallbacks`. To prefer tildes and still allow backticks, set both explicitly:

```ts
getFence('~~~', {character: '~', fallbacks: ['`']}) // '```'
getFence('~~~', {character: '~', fallbacks: []}) // '~~~~'
```
