import { useActiveSection } from "@/hooks/use-active-section";
import { articleSections, articleSectionIds } from "./sections";

/**
 * The chapter index lives in the left gutter, fixed, and only exists where there is
 * gutter to hold it (≥1360px). It tracks the heading that has crossed the reading
 * line, so it answers "where am I" without the article itself moving.
 */
export function SectionMinimap() {
  const active = useActiveSection(articleSectionIds);

  return (
    <nav className="ar-map" aria-label="Section index">
      <p className="ar-map-title">Contents</p>
      <ol>
        {articleSections.map((section) => (
          <li key={section.id}>
            <a
              href={`#${section.id}`}
              data-active={active === section.id ? "true" : "false"}
              aria-current={active === section.id ? "true" : undefined}
            >
              <span className="ar-map-n" aria-hidden="true">
                {section.n}
              </span>
              <span className="ar-map-label">{section.short}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
