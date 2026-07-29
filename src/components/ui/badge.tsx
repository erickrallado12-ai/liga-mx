import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-md px-2 py-0.5 text-[9px] font-semibold font-mono transition-colors",
  {
    variants: {
      variant: {
        default: "bg-white/5 text-[#999] border border-white/5",
        success: "bg-[#00ff33]/10 text-[#00ff33] border border-[#00ff33]/15",
        warning: "bg-amber-400/10 text-amber-400 border border-amber-400/15",
        danger: "bg-[#ff3366]/10 text-[#ff3366] border border-[#ff3366]/15",
        info: "bg-blue-500/10 text-blue-400 border border-blue-500/15",
        gold: "bg-[#ffd700]/10 text-[#ffd700] border border-[#ffd700]/15",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
