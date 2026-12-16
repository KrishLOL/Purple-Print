import { useId } from "react";

/**
 * The Purpleprint mark: a "P" drafted on blueprint grid, its stem ending in
 * a plotted node (the same node style the prerequisite graph uses).
 * Keep in sync with app/icon.svg.
 */
export function LogoMark({ className = "h-8 w-8", title }: { className?: string; title?: string }) {
  const id = useId();
  const fill = `${id}-fill`;
  const shine = `${id}-shine`;
  return (
    <svg
      viewBox="0 0 32 32"
      className={className}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <defs>
        <linearGradient id={fill} x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#a78bfa" />
          <stop offset="0.55" stopColor="#7c3aed" />
          <stop offset="1" stopColor="#4f2683" />
        </linearGradient>
        <linearGradient id={shine} x1="0" y1="0" x2="0" y2="32" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#fff" stopOpacity=".28" />
          <stop offset=".5" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="9" fill={`url(#${fill})`} />
      <rect x=".5" y=".5" width="31" height="31" rx="8.5" fill="none" stroke={`url(#${shine})`} />
      <path
        d="M0 8h32M0 16h32M0 24h32M8 0v32M16 0v32M24 0v32"
        stroke="#fff"
        strokeOpacity=".09"
        strokeWidth=".75"
      />
      <path
        d="M12 23.5V8.5h5.75a5.25 5.25 0 0 1 0 10.5H12"
        fill="none"
        stroke="#fff"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="23.5" r="2.6" fill="#fff" />
      <circle cx="12" cy="23.5" r="1.1" fill="#6d28d9" />
    </svg>
  );
}

export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <LogoMark className="h-8 w-8 shrink-0 drop-shadow-[0_4px_12px_rgb(124_58_237/0.35)]" />
      <span className="font-heading hidden text-[1.15rem] min-[420px]:inline font-semibold tracking-[-0.02em] text-text">
        Purple<span className="text-accent">print</span>
      </span>
    </span>
  );
}
