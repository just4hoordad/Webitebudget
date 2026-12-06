import * as React from "react"
import * as SliderPrimitive from "@radix-ui/react-slider"

import { cn } from "@/lib/utils"

const Slider = React.forwardRef(({ className, label, ...props }, ref) => (
  <SliderPrimitive.Root
    ref={ref}
    className={cn("edition-slider relative flex w-full touch-none select-none items-center", className)}
    {...props}>
    <SliderPrimitive.Track
      className="edition-slider-track relative h-3 w-full grow overflow-hidden rounded-full bg-white dark:bg-secondary border-2 border-[#111827] dark:border-[#78a71b]">
      <SliderPrimitive.Range className="edition-slider-fill absolute h-full bg-[#78a71b]" />
    </SliderPrimitive.Track>
    <SliderPrimitive.Thumb
      aria-label={label}
      className="edition-slider-thumb block h-6 w-6 rounded-full border-[2.5px] border-[#111827] bg-[#FFB020] shadow-[2px_2px_0_#111827] transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111827] disabled:pointer-events-none disabled:opacity-50 cursor-grab active:cursor-grabbing" />
  </SliderPrimitive.Root>
))
Slider.displayName = SliderPrimitive.Root.displayName

export { Slider }