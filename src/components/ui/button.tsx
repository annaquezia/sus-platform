import type { ComponentPropsWithRef } from "react";
import { cn } from "@/lib/utils/cn";

type Variant = "primary" | "secondary" | "danger";

const base = "button";
const variants: Record<Variant, string> = {
  primary: "primary",
  secondary: "outline",
  danger: "danger",
};

/** Classes of a button, for links that must look like one. */
export function buttonClassName(
  variant: Variant = "primary",
  className?: string,
): string {
  return cn(base, variants[variant], className);
}

export interface ButtonProps extends ComponentPropsWithRef<"button"> {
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
