import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils/cn";

type Variant = "primary" | "secondary" | "danger";

const base =
  "inline-flex min-h-11 items-center justify-center rounded-md border px-4 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 disabled:cursor-not-allowed disabled:opacity-60";

const variants: Record<Variant, string> = {
  primary: "border-neutral-900 bg-neutral-900 text-white hover:bg-neutral-700",
  secondary:
    "border-neutral-400 bg-white text-neutral-900 hover:bg-neutral-100",
  danger: "border-red-700 bg-white text-red-700 hover:bg-red-50",
};

/** Classes of a button, for links that must look like one. */
export function buttonClassName(
  variant: Variant = "primary",
  className?: string,
): string {
  return cn(base, variants[variant], className);
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
}

export function Button({
  variant = "primary",
  className,
  type = "button",
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonClassName(variant, className)}
      {...rest}
    />
  );
}
