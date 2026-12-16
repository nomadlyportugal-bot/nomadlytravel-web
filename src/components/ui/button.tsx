
import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium ring-offset-background transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:shadow-md disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-campanda-primary text-white hover:bg-campanda-primary-dark shadow-sm",
        destructive:
          "bg-destructive text-destructive-foreground hover:bg-destructive/90",
        outline:
          "border-2 border-campanda-primary bg-transparent text-campanda-primary hover:bg-campanda-primary-light",
        secondary:
          "bg-campanda-secondary text-white hover:bg-campanda-secondary-dark",
        ghost: "hover:bg-muted hover:text-campanda-primary",
        link: "text-campanda-primary underline-offset-4 hover:underline hover:text-campanda-primary-dark",
        cta: "bg-campanda-secondary text-white hover:bg-campanda-secondary-dark shadow-md transform hover:-translate-y-0.5 active:translate-y-0 transition-transform",
        accent: "bg-campanda-primary text-white hover:bg-campanda-primary-dark", 
        muted: "bg-muted text-muted-foreground hover:bg-muted/80",
      },
      size: {
        default: "h-11 px-6 py-2.5",
        sm: "h-9 rounded-md px-3 py-2",
        lg: "h-12 rounded-md px-8 py-3 text-base",
        xl: "h-14 rounded-md px-10 py-3.5 text-base",
        icon: "h-10 w-10",
      },
      rounded: {
        default: "rounded-lg",
        full: "rounded-full",
      },
      animation: {
        none: "",
        bounce: "active:scale-95 transition-transform",
        glow: "animate-glow",
      }
    },
    defaultVariants: {
      variant: "default",
      size: "default",
      rounded: "default",
      animation: "bounce",
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, rounded, animation, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, rounded, animation, className }))}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }
