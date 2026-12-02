import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import { Slot } from "radix-ui"

// Restyled for NetKahani. Actions are ticket stubs (see .nk-stub in globals.css): a notch in each side and
// a dotted tear line. No glow: hover lifts the stub a pixel and brightens its paper, a press pushes it
// down onto its dark base. The ghost and link variants stay plain text.
// No outline-none here: utilities beat the global :focus-visible rule in
// globals.css, so it would silently remove the keyboard focus ring.
const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center gap-2 font-semibold whitespace-nowrap select-none hover:-translate-y-px disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 aria-disabled:cursor-not-allowed aria-disabled:opacity-50 aria-busy:cursor-progress [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-5",
  {
    variants: {
      variant: {
        // Gold paper: the primary action (Play trailer).
        default: "nk-stub [--stub-fill:var(--color-gold)] [--stub-ink:var(--color-midnight)] hover:[--stub-fill:var(--color-gold-soft)]",
        // Dark card stock: secondary action over artwork (More info).
        secondary: "nk-stub [--stub-fill:#1b2142] [--stub-ink:var(--color-ink)] hover:[--stub-fill:#262e57]",
        outline: "nk-stub [--stub-fill:#141a33] [--stub-ink:var(--color-ink)] hover:[--stub-fill:#1f2749]",
        ghost: "rounded-sm text-ink hover:bg-ink/10 active:translate-y-px",
        link: "text-ink underline decoration-ink/40 underline-offset-4 hover:decoration-ink",
      },
      size: {
        default: "h-12 px-7 text-base",
        sm: "h-11 px-5 text-sm",
        icon: "size-11",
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
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
