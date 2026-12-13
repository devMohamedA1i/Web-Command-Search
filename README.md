# web-command-search

Fast fuzzy matcher and scored command-palette index with match spans and keyboard navigation state.
Written in TypeScript for browser-first web applications and edge runtimes, it runs locally and its test suite is fully testable offline.

## Problem

Command palettes need ranked results plus highlight spans and predictable keyboard movement. This package indexes commands once and reduces navigation keys to state transitions.

## Quickstart

1. Install:

```bash
npm install
```

2. Search commands:

```ts
import { CommandIndex } from 'web-command-search';

const index = new CommandIndex(commands);
const results = index.search('dark');
```

3. Run checks:

```bash
npm run lint && npm test && npm run build
```

## Architecture

`fuzzyMatch` finds the best subsequence alignment with gap penalties and word-boundary bonuses, returning character spans. `CommandIndex` ranks titles/groups/keywords. `reducePaletteNav` handles Arrow/Home/End keys deterministically.

## Usage

```ts
let state = { activeIndex: 0, query: '' };
state = reducePaletteNav(state, 'ArrowDown', results.length);
const chosen = activeCommand(results, state);
```

Exports are `CommandIndex`, `fuzzyMatch`, `reducePaletteNav`, and `activeCommand`.

## License

Apache-2.0. See [LICENSE](LICENSE).
