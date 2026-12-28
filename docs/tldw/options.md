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
