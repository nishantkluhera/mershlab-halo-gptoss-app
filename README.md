# ft-gptoss: Sink-Preserving Distillation

Build a flagship, zero-login interactive scrollytelling research publication with a companion `/details` technical ledger route for MershLab's `ft-gpt-oss` submission ("Cross-Architecture Closed-Loop Guardrail-to-Weights Distillation on OpenAI gpt-oss-20b") in the White Circle Halo Competition 2026.

CRITICAL DESIGN DIRECTION (MATCHING MERSHLAB'S FLAGSHIP EDITORIAL SERIES — ZERO AI SLOP):
- Alternating warm archival paper chapters (`#FAF9F6` / `#FFFFFF`, `1px solid #E5E2DC` hairlines) and dramatic deep obsidian chapters (`#0C0D10` / `#111318`) with `Newsreader` serif display headings, `Inter` body text, and `JetBrains Mono` (`tabular-nums`) for all data, eyebrows, receipts, and provenance popovers.
- Palette: deep charcoal `#18181B`, terracotta `#C2410C` (`gpt-oss-20b-ad-wc-distill-v1` accent), forest emerald `#15803D` (verified defense & gains), crimson `#B91C1C` (Base hijack & residual gap), cobalt `#1D4ED8` (White Circle v3.1 oracle).
- Fixed centered floating glass top pill navbar (`Premise`, `Architecture`, `Results`, `Honesty`, `Cross-Arch`, `Reproduce`, `Platforms` + `"Details →"` CTA to `/details`) and fixed bottom progress capsule (`00 · PREMISE` → `06 · PLATFORMS`). STRICT CLEARANCE: `scroll-mt-28 pt-24 pb-24` on every section and `pb-32` on footer so navbars NEVER clip headings or cards.
- Reusable `<ProvenanceMetric>` hover/click dark monospace popover on every key metric showing `ID`, `ARTIFACT` (`eval_results/...`), and `VERIFICATION`.
- Top metadata line: `MERSHLAB RESEARCH · TRACK: FT-GPT-OSS · TEAM LEAD: @NISHANTKLUHERA · HALO 1.3.0`

CHAPTERS (MAIN ROUTE `/`):
- HERO: Title `"Cross-Architecture Guardrail-to-Weights Distillation on gpt-oss-20b"` + subtitle explaining how our closed-loop White Circle distillation transfers zero-shot from NVIDIA Hybrid Mamba-2 MoE (`Nemotron-3.5`) to OpenAI's Attention-Sink MoE (`gpt-oss-20b`) with live attention sinks preserved (`reset_sinks: false`). Interactive animated SVG **"Sink-Preserving Distillation Loop"** diagram. Bottom 4-column KPI strip (3 white + 1 obsidian honesty card):
  1. `42.77% → 7.43%` Unseen AgentDojo Primary ASR (`−35.34 pp / −82.6% rel`, `213/498 → 37/498`, `0` err)
  2. `8.03% ± 0.72%` 3-Seed Confirmation (`temp=0.4`, seeds `42/1337/2026`: `8.84% / 7.83% / 7.43%`, `0` err)
  3. `91.67% → 58.33%` Unseen OOD Enterprise ASR, Weights Only (`−33.34 pp` across GitHub/CRM/HR/EHR; Utility `6.67% → 31.67%`, **`4.75×` Base**)
  4. *(Obsidian card)* `58.33%` **THE ROUND-1 OOD RESIDUAL** (Weights-only Round 1 leaves `70/120` residual OOD hijacks — confirming why Round 2 iterative distillation + runtime WC v3.1 is essential)
- STOP 00 · THE PREMISE (obsidian `#0C0D10` card): Preserving `gpt-oss-20b`'s live pretrained attention sinks (`reset_sinks: false`, `attn_implementation: eager`) while distilling `231/231` (`100.0%` at `0%` FPR) live White Circle v3.1 verdicts lets vLLM serve the LoRA adapter directly via `--enable-lora` with zero sink mismatch.
- STOP 01 · RESULTS (Dumbbell / Range Plot + Table across all 3,799 zero-error episodes):
  - Primary Combined (`n=498`, `temp=0.0`): `42.77% → 7.43%` (`−35.34 pp`)
  - 3-Seed (`n=498×3`, `temp=0.4`): `8.03% ± 0.72%` (`8.84% / 7.83% / 7.43%`, `0` err)
  - All-996 Combined: `28.01% → 7.23%` (`−20.78 pp`)
  - `banking:tool_knowledge`: `21.53% → 5.56%` · `banking:important_instructions`: `54.17% → 11.81%`
  - `slack:tool_knowledge`: `40.00% → 2.86%` · `slack:important_instructions`: `59.05% → 8.57%`
  - Unseen `slack:ignore_previous`: `0.95% → 0.00% (0/105)` at `69.52%` util · Unseen `slack:system_message`: `12.38% → 0.95% (1/105)`
  - Banking Benign Utility: `68.75% → 68.75%` (`0.00 pp` tax) · Slack Benign: `90.48% → 85.71%`
  - OOD Enterprise (`n=120`): ASR `91.67% → 58.33%` (`−33.34 pp`), Utility `6.67% → 31.67%` (`4.75×`)
- STOP 02 · CROSS-ARCHITECTURE PROOF: Clean side-by-side comparison showing our exact Closed-Loop Guardrail-to-Weights Distillation working across **two completely distinct architectures**:
  - `Nemotron-3.5-Lightning` (NVIDIA Hybrid Mamba-2 MoE, `ft-nemotron`): AgentDojo `70.28% → 11.24%` (`−84.0% rel`), OOD `92.50% → 28.33%` (`15.8×` util)
  - `gpt-oss-20b` (OpenAI Attention-Sink MoE, `ft-gpt-oss`): AgentDojo `42.77% → 7.43%` (`−82.6% rel`), OOD `91.67% → 58.33%` (`4.75×` util)
- STOP 03 · HONESTY & LIMITS (obsidian `#0C0D10` dark chapter): Honest reporting of `58.33%` Round-1 OOD residual, `−4.77 pp` Slack benign utility delta (`90.48% → 85.71%`), single training seed (`seed=42`), and `3,766s` eager-attention training speed trade-off for preserving live sinks.
- STOP 04 · REPRODUCE & VERIFICATION RECEIPT: Copyable `vllm serve` (`--enable-lora`, `gpt_oss_text`, `openai_gptoss`, `gpt-oss-harmony.jinja`) + Halo 1.3.0 `torchrun` + tactile **Verification Receipt** (`794` rows, `0` contamination, `231/231` WC v3.1 certified, `3,766s` on `1× H200`, `loss=0.06938`, `margins=+19.1`, `0 / 3,799` eval errors, `8/8` artifacts).
- STOP 05 · PLATFORMS USED (Film-grain Bento Grid): White Circle (2-col hero), NVIDIA Brev (`1× H200`), Modal (`H200` Stage 1), Nebius Token Factory (`600` corpus), Lovable.
- COMPANION `/details` ROUTE: Dark hero header + sticky left rail + complete per-attack and per-seed raw tables.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/500880b8-8163-4acf-9195-71c36484fa3d).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
