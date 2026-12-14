import React from "react";
import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva } from "class-variance-authority";

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  cn(
    "tw-group/button tw-font-head tw-font-medium tw-inline-flex tw-cursor-pointer tw-items-center tw-justify-center tw-gap-2 tw-rounded tw-whitespace-nowrap tw-select-none tw-transition-all tw-duration-200",
    "disabled:tw-pointer-events-none disabled:tw-cursor-not-allowed disabled:tw-opacity-60",
    "focus-visible:tw-outline-2 focus-visible:tw-outline-offset-2 focus-visible:tw-outline-primary aria-invalid:tw-border-destructive",
    // Icons keep their own size; we only set a default when none is given so
    // Neobrutalism's h-4/size-4 icons aren't overridden.
    "[&_svg]:tw-pointer-events-none [&_svg]:tw-shrink-0 [&_svg:not([class*='size-'])]:tw-size-4"
  ),
  {
    variants: {
      variant: {
        default:
          "tw-border-2 tw-border-primary tw-bg-primary tw-text-primary-foreground tw-shadow-[3px_3px_0_var(--color-background)] hover:-tw-translate-x-0.5 hover:-tw-translate-y-0.5 hover:tw-bg-primary-hover hover:tw-shadow-[4px_4px_0_var(--color-background)] active:tw-translate-x-0.5 active:tw-translate-y-0.5 active:tw-shadow-none",
        secondary:
          "tw-border-2 tw-border-[var(--color-border)] tw-bg-secondary tw-text-secondary-foreground hover:tw-border-white hover:tw-bg-secondary-hover active:tw-translate-x-0.5 active:tw-translate-y-0.5",
        destructive:
          "tw-border-2 tw-border-[var(--color-border)] tw-bg-destructive tw-text-destructive-foreground tw-shadow-[4px_4px_0_var(--color-border)] tw-transition tw-duration-200 hover:-tw-translate-x-0.5 hover:-tw-translate-y-0.5 hover:tw-bg-destructive/90 hover:tw-shadow-[6px_6px_0_var(--color-border)] active:tw-translate-x-1 active:tw-translate-y-1 active:tw-shadow-none",
        outline:
          "tw-border-2 tw-border-[var(--color-border)] tw-bg-transparent tw-text-[var(--color-ink)] hover:tw-border-white hover:tw-bg-[var(--color-surface-elevated)] active:tw-translate-x-0.5 active:tw-translate-y-0.5",
        ghost: "tw-bg-transparent tw-text-[var(--color-ink)] hover:tw-bg-[var(--color-surface-elevated)]",
        link: "tw-bg-transparent hover:tw-underline",
      },
      size: {
        default: "tw-min-h-11 tw-px-4 tw-py-1.5 tw-text-sm",
        xs: "tw-px-2 tw-py-0.5 tw-text-xs",
        sm: "tw-px-3 tw-py-1 tw-text-sm",
        lg: "tw-px-6 tw-py-2 tw-text-base lg:tw-px-8 lg:tw-py-3 lg:tw-text-lg",
        icon: "tw-p-2",
        "icon-xs": "tw-p-1",
        "icon-sm": "tw-p-1.5",
        "icon-lg": "tw-p-3",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}) {
  return (
    <ButtonPrimitive
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
