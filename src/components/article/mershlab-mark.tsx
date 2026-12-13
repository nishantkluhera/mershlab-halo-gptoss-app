import { useId } from "react";

export function MershLabMark({ size = 20 }: { size?: number }) {
  const maskId = useId();
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      aria-hidden="true"
      className="ml-mark"
      style={{ display: "inline-block", flexShrink: 0, verticalAlign: "middle" }}
    >
      <defs>
        <mask id={maskId}>
          <rect width="100" height="100" fill="white" />
          <circle cx="71" cy="29" r="12.2" fill="black" />
        </mask>
      </defs>
      <circle
        cx="50"
        cy="50"
        r="29.5"
        stroke="currentColor"
        strokeWidth="13"
        mask={`url(#${maskId})`}
      />
      <circle cx="50" cy="50" r="9.5" fill="currentColor" />
      <circle className="ml-mark-dot" cx="71" cy="29" r="8.8" fill="#0066FF" />
    </svg>
  );
}
