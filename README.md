# Vertex

Mint's design system: tokens, components, pixel effects, brand files, and the site that documents them.

**[Open the live site](https://mint-design-system.netlify.app)**

[![The Vertex introduction page](.github/preview.png)](https://mint-design-system.netlify.app)

For agents: [design.md](https://mint-design-system.netlify.app/design.md), the whole system in one file.

## Change something

| To change | Edit |
| --- | --- |
| A color, size, radius, shadow or timing | `tokens/tokens.json` |
| How a component looks | `src/vertex.css` |
| How a component behaves | `src/vertex.js` |
| A component's examples or rules | `content/components.mjs` |
| Foundations, brand and start pages | `content/foundations.mjs` |
| Icons | `content/icons.mjs` |
| The look of the documentation site | `docs/docs.css` |
| The link preview image | `scripts/social.mjs`, then save a screenshot as `src/brand/social.png` |
| A pixel effect | `src/effects/` |

Then run `npm run dev` and open http://localhost:4173. There is nothing to install. `site/` is generated, so never edit it.

Each example is written once. The preview, the code people copy, the Markdown page and `design.md` all come from it.

## Where it comes from

Tokens, class names, pixel effects and logos come from [mint-v3](https://github.com/salsazakaria/mint-v3). Components marked New are not there yet.

Vertex differs from mint-v3 in these places:

| What | mint-v3 | Vertex | Why |
| --- | --- | --- | --- |
| Body tracking | `0.01em` | `-0.01em` | The brand kit says never positive |
| Placeholders, table heads, small notes | `dim` | `muted` | `dim` is 3:1 on the page, too faint to read |
| Hover borders | `#333`, `#363636`, `#383838`, `#3a3a3a` | `line-hover` `#3a3a3a` | One value |
| Focused field border | `#5c5c5c` | `muted` | Easier to see |
| Field error color | `#ff8a7a`, not in the tokens | `error` token | It was already in use |
| Radius names | `sm`, `md`, `lg`, `xl` | `item`, `field`, `dialog`, `composer` | The old names change Tailwind's `rounded-*` sizes |
| `lens-field.js` | Red dots, in [mint-auth](https://github.com/salsazakaria/mint-auth) | White and gray squares | Red stays on the logo |
| `m-field.js` | Scattered until hovered | Also accepts `data-m-field-formed` | Lets the mark rest whole |

Geist and Geist Mono are licensed under the SIL Open Font License (`src/fonts/OFL.txt`).
