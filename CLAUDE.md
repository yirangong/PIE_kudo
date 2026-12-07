# Kudos — instructions for coding agents

Kudos helps solo marathon and HYROX athletes find people to train and hang out with on race weekend. This repo holds the class prototype (COMS 4460, PIE). The founder is Yiran Gong.

## Read before you build (in this order)

1. `docs/product/prototype-spec.md`: what to build, the stack, screens, matching logic and the definition of done.
2. `docs/brand/README.md`: the visual and content rules. Every UI decision comes from here.
3. `docs/brand/tokens.json` and `docs/brand/tokens.css`: the only allowed colors, type, spacing and radii.
4. `docs/brand/components/*.html` and `*.md`: reference markup and usage rules for Button, Tag, EventCard, AgentProposal and Logo. Match them exactly.
5. `docs/brand/voice.md`: how copy sounds. Write all UI text to it.
6. `docs/product/brief.md`: the why, and Sofia's story the demo has to tell.
7. `docs/product/seed-data.json`: demo data. Copy it into the app; don't invent other data unless the spec asks.

`docs/` is the source of truth. If the code and `docs/` disagree, the docs win; ask before changing them.

## Non-negotiables

- **No generic AI look.** No component libraries (Tailwind, shadcn, MUI, Chakra), no Inter or Roboto, no rounded corners (except avatars), no pill buttons, no gradients, shadows, glass or glow, no emoji, and no sparkle or magic icons. Use square corners, hairlines, Newsreader and Archivo, bone and ink, and one lane-blue action per screen.
- **Tokens only.** Use `var(--token)` for every color, font, space and radius. A raw hex or px value outside `tokens.css` is a bug (1px hairlines excepted).
- **The agent asks first.** Nothing is booked, confirmed or sent without an explicit tap on the action. The agent is called "Kudos" in copy, never "AI" or "I".
- **No fake people imagery.** Don't generate or fetch photos of people. Use the PHOTO — 4:5 placeholder until real photos land in `public/photos/`.
- **Accessibility:** a keyboard-visible `focus-ring`, status always shown as a word, and support for `prefers-reduced-motion`.

## How to work

- Build screen by screen in the order the spec lists, keeping the app runnable after each one.
- Keep the matcher (`src/agent/match.ts`) pure and unit-tested with Vitest; the seed data includes a case it must reject (`ev-tempo-hard`).
- Before calling a screen done, check it against the don'ts checklist in `docs/brand/in-use.md`.
- Commands: `npm run dev`, `npm run build`, `npm test`.
- Commit in small, descriptive steps. Never commit secrets or `.env` files.
