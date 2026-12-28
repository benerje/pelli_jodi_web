import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { Slot } from '@radix-ui/react-slot'
import { cn } from '@/lib/utils'

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-medium transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        default:
          'bg-[#F1EAF9] text-[#7C3AED] hover:bg-[#E6DCF6] active:bg-[#DCCEF2]',
        secondary:
          'bg-secondary text-secondary-foreground hover:bg-secondary/80',
        gold: 'bg-[#F3E8FF] text-[#5B21B6] border border-[#D8B4FE] shadow-sm hover:bg-[#E9D5FF] hover:shadow-md hover:-translate-y-0.5',
        destructive:
          'bg-destructive text-destructive-foreground shadow-sm shadow-destructive/15 hover:bg-destructive/90',
        outline:
          'border border-primary/25 bg-white text-[#7C3AED] hover:bg-[#F7F3FC] hover:border-primary/40',
        ghost: 'text-[#7C3AED] hover:bg-[#F1EAF9]/70',
        link: 'text-primary underline-offset-4 hover:underline',
      },
      size: {
        default: 'h-11 px-6 py-3',
        sm: 'h-9 px-4 py-2 text-xs',
        lg: 'h-13 px-8 py-4 text-base',
        xl: 'h-14 px-10 py-5 text-lg',
        icon: 'h-11 w-11',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button'
    return (
      <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />
    )
  }
)
Button.displayName = 'Button'

export { Button, buttonVariants }
