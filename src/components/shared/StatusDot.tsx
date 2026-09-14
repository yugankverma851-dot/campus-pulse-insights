import { statusToken } from "@/data/campus";
import type { StatusLevel } from "@/data/types";
import { cn } from "@/lib/utils";

export function StatusDot({
  status,
  size = 8,
  pulse = true,
  className,
}: {
  status: StatusLevel;
  size?: number;
  pulse?: boolean;
  className?: string;
}) {
  const color = statusToken[status].color;
  return (
    <span
      className={cn("relative inline-flex shrink-0", className)}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <span
        className="absolute inset-0 rounded-full"
        style={{ background: color, boxShadow: `0 0 12px -1px ${color}` }}
      />
      {pulse ? (
        <span
          className="live-ring absolute inset-0 rounded-full"
          style={{ background: color, opacity: 0.55 }}
        />
      ) : null}
    </span>
  );
}
