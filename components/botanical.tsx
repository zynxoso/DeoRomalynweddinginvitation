/* eslint-disable @next/next/no-img-element */
export function Botanical({
  className = "",
  eager = false,
  fetchPriority,
}: {
  className?: string;
  eager?: boolean;
  fetchPriority?: "high" | "low" | "auto";
}) {
  return <div className={`botanical ${className}`} aria-hidden="true"><img src="/decorations/botanical-entrance.webp" alt="" width={368} height={552} loading={eager ? "eager" : "lazy"} fetchPriority={fetchPriority} decoding={eager ? "sync" : "async"} /></div>;
}
