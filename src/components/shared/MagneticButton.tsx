import { Link } from "@tanstack/react-router";
import { useRef, type ReactNode } from "react";

import { useFinePointer, useReducedMotion } from "@/hooks/use-motion-preferences";
import { cn } from "@/lib/utils";

type Variant = "primary" | "ghost" | "outline";

const base =
  "group relative inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-medium transition-colors duration-300 will-change-transform";

const variants: Record<Variant, string> = {
  primary:
    "bg-primary text-primary-foreground hover:bg-[color-mix(in_oklch,var(--color-primary)_88%,white)]",
  outline: "hairline text-foreground hover:border-border-strong hover:bg-surface-raised",
  ghost: "text-muted-foreground hover:text-foreground",
};

function useMagnet(strength = 0.28) {
  const ref = useRef<HTMLElement | null>(null);
  const fine = useFinePointer();
  const reduced = useReducedMotion();
  const enabled = fine && !reduced;

  const onMove = (event: React.MouseEvent) => {
    const node = ref.current;
    if (!node || !enabled) return;
    const rect = node.getBoundingClientRect();
    const x = (event.clientX - (rect.left + rect.width / 2)) * strength;
    const y = (event.clientY - (rect.top + rect.height / 2)) * strength;
    node.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  };

  const onLeave = () => {
    const node = ref.current;
    if (!node) return;
    node.style.transform = "translate3d(0, 0, 0)";
  };

  return { ref, onMove, onLeave, enabled };
}

export function MagneticButton({
  children,
  variant = "primary",
  className,
  onClick,
  type = "button",
  ariaLabel,
}: {
  children: ReactNode;
  variant?: Variant;
  className?: string;
  onClick?: () => void;
  type?: "button" | "submit";
  ariaLabel?: string;
}) {
  const { ref, onMove, onLeave } = useMagnet();
  return (
    <button
      ref={ref as React.RefObject<HTMLButtonElement>}
      type={type}
      onClick={onClick}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      aria-label={ariaLabel}
      data-cursor="magnetic"
      className={cn(base, variants[variant], "duration-300 ease-out", className)}
      style={{ transition: "transform 320ms cubic-bezier(0.16,1,0.3,1), background-color 300ms" }}
    >
      {children}
    </button>
  );
}

export function MagneticLink({
  children,
  to,
  href,
  variant = "primary",
  className,
}: {
  children: ReactNode;
  to?: string;
  href?: string;
  variant?: Variant;
  className?: string;
}) {
  const { ref, onMove, onLeave } = useMagnet();
  const shared = {
    onMouseMove: onMove,
    onMouseLeave: onLeave,
    "data-cursor": "magnetic",
    className: cn(base, variants[variant], className),
    style: {
      transition: "transform 320ms cubic-bezier(0.16,1,0.3,1), background-color 300ms",
    } as React.CSSProperties,
  };

  if (to) {
    return (
      <Link ref={ref as React.RefObject<HTMLAnchorElement>} to={to} {...shared}>
        {children}
      </Link>
    );
  }

  return (
    <a ref={ref as React.RefObject<HTMLAnchorElement>} href={href} {...shared}>
      {children}
    </a>
  );
}
