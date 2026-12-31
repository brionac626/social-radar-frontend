import { Slot } from "@radix-ui/react-slot";
import { cva } from "class-variance-authority";
import { twMerge } from "tailwind-merge";
import { clsx } from "clsx";
const styles = cva(
  "inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors",
  {
    variants: {
      variant: {
        default: "bg-teal-300 text-slate-950 px-4 py-2 hover:bg-teal-200",
        ghost: "p-2 hover:bg-slate-400/15",
      },
    },
  },
);
export function Button({
  asChild = false,
  variant = "default",
  className,
  ...props
}: React.ComponentProps<"button"> & {
  asChild?: boolean;
  variant?: "default" | "ghost";
}) {
  const Comp = asChild ? Slot : "button";
  return (
    <Comp
      className={twMerge(clsx(styles({ variant }), className))}
      {...props}
    />
  );
}
