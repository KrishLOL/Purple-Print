import type { ReactNode } from "react";

/**
 * Base surface card. The name is historical (it used to draw blueprint corner
 * brackets); it now renders the shared rounded `.card` style.
 */
export function CornerCard({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={`card p-5 ${className}`}>{children}</div>;
}
