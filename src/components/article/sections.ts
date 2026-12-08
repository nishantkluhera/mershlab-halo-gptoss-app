/** The chapter index in the left gutter is built from this one list. */
export type ArticleSection = {
  id: string;
  n: number;
  short: string;
};

export const articleSections: ArticleSection[] = [
  { id: "sinks", n: 1, short: "Attention sinks" },
  { id: "method", n: 2, short: "Closed-loop DPO" },
  { id: "results", n: 3, short: "Main results" },
  { id: "ablation", n: 4, short: "Round-2 ablation" },
  { id: "cross-architecture", n: 5, short: "Cross-architecture" },
  { id: "limitations", n: 6, short: "Limitations" },
  { id: "platforms", n: 7, short: "Platforms & citation" },
];

export const articleSectionIds = articleSections.map((section) => section.id);
