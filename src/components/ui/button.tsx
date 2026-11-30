import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import { Slot } from "radix-ui"

// Restyled for NetKahani. Per CLAUDE.md motion rules only transform and
// opacity animate: the hover glow/tint is an ::after layer that fades in,
// and the button steps up on hover and presses down on click.
// No outline-none here: utilities beat the global :focus-visible rule in
// globals.css, so it would silently remove the gold keyboard focus ring.
const buttonVariants = cva(
  "group/button relative isolate inline-flex shrink-0 items-center justify-center gap-2 rounded-xl font-semibold whitespace-nowrap select-none transition-transform duration-200 ease-(--ease-out-soft) hover:-translate-y-px active:translate-y-px active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 after:pointer-events-none after:absolute after:inset-0 after:-z-10 after:rounded-[inherit] after:opacity-0 after:transition-opacity after:duration-200 after:ease-(--ease-out-soft) hover:after:opacity-100 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-5",
  {
    variants: {
      variant: {
        // Gold: the primary action (Play trailer). Glows on hover.
        default:
          "bg-gold text-midnight after:shadow-[0_0_28px_4px_rgb(230_180_80/0.45)]",
        // Glass: secondary action over artwork (More info).
        secondary:
          "border border-ink/70 bg-midnight/60 text-ink backdrop-blur-sm after:bg-ink/12",
        outline: "border border-ink/30 bg-transparent text-ink after:bg-ink/10",
        ghost: "text-ink after:bg-ink/10",
        link: "text-ink underline decoration-ink/40 underline-offset-4 hover:decoration-ink",
      },
      size: {
        default: "h-12 px-6 text-base",
        sm: "h-11 px-4 text-sm",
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
