import type { CSSProperties } from "react";

export function Reveal({ children, className = "", delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const style = delay > 0 ? ({ "--reveal-delay": `${delay}s` } as CSSProperties) : undefined;
  return <div style={style} className={`reveal${className ? ` ${className}` : ""}`}>{children}</div>;
}
