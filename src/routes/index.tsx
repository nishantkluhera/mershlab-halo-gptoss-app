import { createFileRoute } from "@tanstack/react-router";
import { Article } from "@/components/article/article";

const title = "Sink-Preserving Guardrail-to-Weights Distillation on gpt-oss-20b · MershLab";
const description =
  "A research publication on distilling live White Circle v3.1 provenance verdicts into gpt-oss-20b with pretrained attention sinks preserved, with exact held-out telemetry, a negative round-2 ablation and reproduction evidence.";

export const Route = createFileRoute("/")({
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
  component: Article,
});
