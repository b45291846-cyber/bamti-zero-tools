# bamti-zero-tools

Small command-line helpers for web designers and freelancers who build websites for small businesses (Korea). Early-stage, no external users yet.

한국어: 소상공인 홈페이지를 만드는 프리랜서를 위한 작은 점검 도구입니다. 아직 초기 단계이며 외부 사용자는 없습니다.

## Tools

### `color.js` — color palette checker (no dependencies)
Given 2+ hex colors, it calculates WCAG contrast ratios and suggests roles (background, text, accent, button text, divider) so you can see which colors are safe to use for text.

```
node color.js FBEFC8 F0876E 1F4D3A
```

### `keep.js` — before/after "did anything disappear?" check
Before redesigning an existing page, save its links, buttons, inputs and headings; after the redesign, compare and list what is missing. Requires `playwright-core` and Google Chrome.

```
npm install playwright-core
node keep.js before "https://example.com" keep.json
node keep.js after  "https://example.com" keep.json
```

## Status
Used in my own freelance web-design work. Contributions and issues are welcome.

## License
MIT
