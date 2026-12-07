# Kudos brand system

This is the source of truth for how Kudos looks and sounds. Read this file first, then `tokens.json` and `tokens.css` for values, `components/` for reference markup, `foundation.md` for strategy, `voice.md` for copy, and `in-use.md` for screen-level rules and the don'ts checklist.

Kudos helps solo marathon and HYROX athletes find people to run, train and grab coffee with on race weekend. The brand is **sleek and sporty-chic**: an editorial magazine page crossed with a running track. Think bone paper, black hairlines, a refined serif, condensed race numerals, real photos doing the talking, and one lane-blue accent. It is warm and personal, like a dating profile for a training partner. It's never glossy fitness hype, and it never brags about AI.

Use this file as the rulebook for every Kudos screen, deck and post. Specific rules name a token, style or asset; build with those, not raw values.

## The idea in one line

**The lane line.** A running track is all straight hairlines, numbered lanes and one finish line. Kudos borrows that: square edges, 1px `rule` hairlines that structure the page, lane-numbered lists, and a single `lane` blue that marks where to go. Everything is square. The only circles are people's avatars.

## Visual foundations

### Color

- Build in ink on bone: `paper` ground, `ink` text and `rule` hairlines. Most screens should be about 95% those three.
- `lane` is the only accent. Spend it on one thing per screen: the main action, the active tab or a link. Don't use it for decoration, backgrounds or icons.
- Text on a lane fill is `on-lane` (bone in light, near-black in Night).
- `lane-soft` is the agent's color: the proposal sheet and anything Kudos suggests but hasn't booked yet. Once the user approves, it shows a `go` "Confirmed" tag.
- `stop` is for errors and cancellations only, always with a word.
- Photography supplies the warmth and color. The UI stays monochrome around it.
- Never use gradients, glows, tinted shadows or color-coded categories.

### Type

- **Newsreader** (`serif`) is the voice: names, titles, the agent's prompts and quotes. Use regular (400) weight; set the emotional half of a line in italic ("Race solo. *Not alone.*"). Never set Newsreader in bold or all caps.
- **Archivo** (`sans`) is the kit: body copy, labels, buttons and numbers.
- Numbers people race by use `stat`: Archivo SemiBold, `font-stretch: 75%` (condensed), `font-variant-numeric: tabular-nums`. Write pace as `6:15 /km` and times on a 24-hour clock with a leading zero, `07:30`, like a start list.
- `label` (11px, 0.14em tracking, all caps) is for kickers, units, tags and button text. Separate parts with an em dash: `PRE-RACE — SAT 07:30`.
- Fallbacks are in the stacks. Never use Inter, Roboto, Poppins or Playfair.

### Shape, lines and layout

- **Square corners on everything** (`radius-none`). The only rounded shape is `radius-avatar`, for people.
- Structure pages with 1px `rule` hairlines, not boxes. A section is a `label` kicker, a full-width hairline, then content. Lists are rows divided by hairlines, numbered like lanes (`01`, `02`, `03`) in `label`.
- Inside a block, divide with `rule-soft`.
- No drop shadows, cards floating on cards, blur or glass. Use `paper-raised` only for a bottom sheet or input.
- Layout is generous and asymmetric: left-aligned type, wide `space-12` gaps between sections, and photos bled to the screen edge.
- Mobile gutters `space-4`; desktop `space-16`.

### Imagery

- Photo-led, like a profile. Every event and host has a real photo: full-bleed, in a 4:5 portrait crop, with square corners.
- Style: candid and editorial. Morning light, real people mid-stride or laughing over coffee, kit details, start-line nerves and medals on hoodies. Slight grain is fine; heavy filters are not.
- Avoid: lone silhouettes at sunset, podium winners, six-packs, stock high-fives, AI-generated people, and glowing "AI" graphics or sparkles.
- Never overlay text on a photo. Put the title below it, on `paper`.

### Motion

- Calm and precise: 200ms ease-out fades and 8px slides. A confirmed booking draws a hairline left to right under the event (a finish line), then shows the Confirmed tag. Nothing bounces, loops or sparkles.

### Focus and states

- Keyboard focus: 2px solid `focus-ring` (ink) with a 2px `paper` offset.
- Hover on rows: the title gets an underline. Hover on buttons: ink buttons invert to an outline.
- Disabled: 40% opacity plus a reason in `body-s` ("Full — join the waitlist").

## Logo

- **Wordmark:** *Kudos* in Newsreader Italic 400, tracking -0.01em, in `ink`, followed by a short `lane` bar (a lane line) on the baseline, 0.6em long and 0.08em thick. It's set in live type for the prototype, so outline it before launch.
- **Mark** (`logos/kudos-lane-mark.svg`, and `kudos-lane-mark-night.svg` for dark grounds): an ink square with three vertical lane lines, the middle one lane blue. Use it for the app icon, favicon and avatar.
- Clear space: the height of the wordmark's x-height on every side. Minimum size: mark 20px; wordmark 64px wide.
- Don't: round the mark's corners, recolor the middle lane anything but `lane`, add any effect, set the wordmark in roman (upright) or bold, or place it over a photo.

## Content fundamentals

- Write like a friend who has run this race before. Use "you" for the athlete, "we" for Kudos the company and "Kudos" for the agent ("Kudos found…", never "I found…" or "Our AI…").
- Short sentences. Lead with what, when, where and how far. The deck's own line sets the tone: "Racing is hard, meeting new people is scary – but it doesn't have to be."
- Sentence case for titles and copy; all caps only in `label`.
- Profile-style prompts are welcome on event and host pages, in `quote`: "*The pace:* easy, everyone waits at the turn."
- The agent always asks before booking. Button text says exactly what happens: SAVE MY SPOT, not CONFIRM.
- Use numerals: `3 km`, `6:15 /km`, `SAT 07:30`.
- No emoji in the UI. No exclamation marks except the post-race "Kudos!"
- See **Voice & messaging** for vocabulary and key messages.

## Iconography

- Phosphor Icons, **Light** weight (thin strokes that match the hairlines), 20px, in `ink`. Pin a version such as `@phosphor-icons/web@2.1.1`.
- Use as few icons as possible. Prefer a `label` word. Icon-only buttons are limited to Close, Back and Share.
- No sparkle or magic-wand icons for the agent. The agent is identified by the lane mark at 16px.

## Components

Five components ship as previews: **Button**, **Tag**, **EventCard**, **AgentProposal** and **Logo**. They're plain HTML with `kd-` classes from `components.css`. Load `tokens.css` and `components.css` (which imports Newsreader and Archivo from Google Fonts). Reference markup for each component is in `components/<Name>.html`, with usage rules in `components/<Name>.md`.
