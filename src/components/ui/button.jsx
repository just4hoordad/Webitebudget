import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva } from "class-variance-authority";

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "edition-button inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-heading text-sm font-extrabold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111827] disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-[#78a71b] text-[#111827] border-[2.5px] border-[#111827] shadow-[3px_3px_0_#111827] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[1px_1px_0_#111827] active:translate-x-[3px] active:translate-y-[3px] active:shadow-none",
        destructive:
          "bg-[#FF3E7F] text-white border-[2.5px] border-[#111827] shadow-[3px_3px_0_#111827] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[1px_1px_0_#111827] active:translate-x-[3px] active:translate-y-[3px] active:shadow-none",
        outline:
          "border-[2.5px] border-[#111827] bg-white text-[#111827] shadow-[3px_3px_0_#111827] hover:bg-[#F3F8E6] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[1px_1px_0_#111827] active:translate-x-[3px] active:translate-y-[3px] active:shadow-none",
        secondary:
          "bg-[#FFB020] text-[#111827] border-[2.5px] border-[#111827] shadow-[3px_3px_0_#111827] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[1px_1px_0_#111827] active:translate-x-[3px] active:translate-y-[3px] active:shadow-none",
        ghost: "hover:bg-[#78a71b]/30 text-[#111827]",
        link: "text-[#111827] underline-offset-4 hover:underline",
      },
      size: {
        default: "h-11 px-5 py-2",
        sm: "h-9 rounded-full px-3.5 text-xs",
        lg: "h-12 rounded-full px-8 text-base",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

const Button = React.forwardRef(({ className, variant, size, asChild = false, ...props }, ref) => {
  const Comp = asChild ? Slot : "button"
  return (
    (<Comp
      className={cn(buttonVariants({ variant, size, className }))}
      ref={ref}
      data-button-variant={variant || 'default'}
      {...props}
    />)
  );
})
Button.displayName = "Button"

export { Button, buttonVariants }