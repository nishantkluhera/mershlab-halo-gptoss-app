<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Publication architecture
- Render `/` as a single scholarly article (`src/components/article/`): 720px serif prose column, 240px margin sidenotes, 960px figures and booktabs tables; `/details` stays the companion technical ledger (`src/components/publication/`). Why: this track uses the Distill / Transformer Circuits form, not a dashboard.
- Publication data (rows, seeds, dot-plot counts, provenance records) lives in src/components/halo/data.ts and is shared by `/` and `/details` so numbers never diverge. Derive rates from reported counts with `pct()`; never hard-code a percentage that a count can produce.
- Draw article figures as hand-built SVG with computed geometry: arrow markers terminate exactly at box edges, and intervals are Wilson scores computed from the reported counts. Why: exact alignment and honest intervals without a chart library.
- Style with the `ar-*` token set in src/styles.css (paper #FFFFFF, ink #141414, plus rule, link, fail, ok and series colors); never hard-code hex in components.
- Keep `/` free of card grids, KPI strips, rounded hero shadows and pill buttons: the visual grammar is a paper, so chrome stays at a 48px top bar and hairline rules.
- Motion is one-shot and scholarly: transform/opacity only, gated by a single IntersectionObserver (`src/hooks/use-motion.ts`), never on scroll re-entry, and reduced to its final state under `prefers-reduced-motion: reduce`. Every interactive surface reserves its box at first paint (stacked-grid note slot, fixed readout line) so a hover can never add layout shift. Why: a published paper should not move under the reader.
- Dark mode is a palette, not a filter: `data-theme` on `<html>` (written before first paint by `THEME_BOOT_SCRIPT`, persisted in `localStorage`, defaulting to `prefers-color-scheme`) and a `[data-theme="dark"]` block that answers every `--ar-*` token. Components never test the theme; they read tokens. Platform logos carry `darkInvert` in `src/components/halo/data.ts`, so only the dark-ink marks invert.
- Explorable figures (`src/components/article/sink-parity.tsx`, `pareto-explorer.tsx`) keep their numbers in `src/components/halo/data.ts`, drive state from `aria-pressed` segmented buttons, animate with `transform: translateX(..) scaleX(..)` on fixed-width SVG rects, and stack their per-option notes in one grid cell. Why: instant, keyboard-reachable comparison with no reflow.
- The gutter chapter index is generated from `src/components/article/sections.ts`; adding or renaming a section means updating that one list, and `src/test/explorables.test.tsx` fails if a link loses its anchor.
