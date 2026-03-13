import { cn } from "@/lib/utils";

type BrandLogoProps = {
  showWordmark?: boolean;
  className?: string;
  markClassName?: string;
  textClassName?: string;
};

function BrandMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "relative inline-flex h-10 w-10 items-center justify-center overflow-hidden rounded-[1.15rem]",
        "border border-zinc-950/10 bg-white shadow-[0_10px_30px_-18px_rgba(15,23,42,0.6)]",
        "dark:border-white/10 dark:bg-zinc-900",
        className
      )}
      aria-hidden="true"
    >
      <svg viewBox="0 0 40 40" className="h-6 w-6" fill="none">
        <path
          d="M27.6 10.4H17.2c-3 0-5.4 2.4-5.4 5.4 0 1.7.8 3.2 2.1 4.2l8.2 5.8c1.1.8 1.8 2 1.8 3.3 0 2.2-1.8 4-4 4h-7.5"
          stroke="currentColor"
          strokeWidth="2.7"
          strokeLinecap="round"
          className="text-zinc-950 dark:text-white"
        />
        <path
          d="M14 10.2 26 29.8"
          stroke="#10b981"
          strokeWidth="2.7"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}

export function BrandLogo({
  showWordmark = true,
  className,
  markClassName,
  textClassName,
}: BrandLogoProps) {
  return (
    <span className={cn("inline-flex items-center gap-3", className)}>
      <BrandMark className={markClassName} />
      {showWordmark ? (
        <span
          className={cn(
            "font-display text-lg font-semibold tracking-[-0.03em] text-zinc-950 dark:text-white",
            textClassName
          )}
        >
          sxpense
        </span>
      ) : null}
    </span>
  );
}
