import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "press inline-flex items-center justify-center gap-2 whitespace-nowrap font-semibold transition-colors duration-150 disabled:opacity-45 disabled:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary: "bg-primary text-white hover:bg-primary-dark",
        soft: "bg-sunken text-text hover:bg-line",
        tint: "bg-primary-soft text-primary-dark hover:brightness-95",
        accent: "bg-accent text-white hover:brightness-95",
        outline: "border border-line bg-surface text-text hover:bg-sunken",
        ghost: "bg-transparent text-text hover:bg-sunken",
        dark: "bg-text text-white hover:bg-text/90",
      },
      size: {
        sm: "h-9 px-3.5 text-[13px] rounded-full",
        md: "h-12 px-5 text-[15px] rounded-xl",
        lg: "h-14 px-6 text-[16px] rounded-xl",
        xl: "h-[72px] px-8 text-[24px] rounded-2xl",
        icon: "size-11 rounded-full",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(({ className, variant, size, asChild, ...props }, ref) => {
  const Comp = asChild ? Slot : "button";
  return <Comp ref={ref} className={cn(buttonVariants({ variant, size }), className)} {...props} />;
});
Button.displayName = "Button";
