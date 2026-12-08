import { createFileRoute } from "@tanstack/react-router";
import { DetailsLedger } from "@/components/publication/details-ledger";

const title = "Technical Ledger · MershLab Sink-Preserving Distillation";
const description =
  "The complete MershLab ft-gpt-oss audit surface: AgentDojo per-attack and per-seed tables, the round-2 negative ablation, Halo 1.3.0 configuration and nine verified artifacts.";

export const Route = createFileRoute("/details")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DetailsLedger,
});
