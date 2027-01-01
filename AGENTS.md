# Notes for agents

- Read `README.md` for the file map. `site/` is generated: never edit it.
- Use tokens, not raw values. If a value is missing, say so before adding one.
- Mint red is for the logo tile and the live dot only. No red buttons, links, borders, charts or pixels.
- Keep class names the same as mint-v3 when the component exists there. Mark new ones `isNew: true`.
- Write examples in `content/` once. The preview, copied code and Markdown are built from it.
- Every animation needs a reduced-motion version. Every control needs a visible focus ring and a label.
- Copy: sentence case, plain verbs, American spelling, no exclamation marks. The product is “Mint”, not “MINT”.
- After a change, run `node build.mjs` and check the page at 1440px and 390px wide.
