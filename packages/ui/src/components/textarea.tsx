import { withRef } from "@geckolabs/elements/lib/with-ref";
import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@geckolabs/elements/lib/utils";

const textareaVariants = cva(
  "border-input hover:border-input-hover group-hover/field:border-input-hover focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:border-input-destructive rounded-sm border bg-input-background text-foreground transition-[color,box-shadow,border] focus-visible:ring-3 aria-invalid:focus-visible:ring-input-destructive/20 dark:aria-invalid:focus-visible:ring-input-destructive/40 placeholder:text-muted-foreground aria-invalid:text-destructive aria-invalid:placeholder:text-destructive w-full min-w-0 outline-none disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-75 disabled:bg-muted disabled:hover:border-input disabled:group-hover/field:border-input resize-y field-sizing-content min-h-[max(--spacing(16),calc(var(--textarea-rows,0)*1lh+var(--textarea-padding)*2+2px))]",
  {
    variants: {
      size: {
        sm: "[--textarea-padding:--spacing(1.5)] px-2 py-1.5 text-xs",
        md: "[--textarea-padding:--spacing(2)] px-2.5 py-2 text-sm",
        lg: "[--textarea-padding:--spacing(2.5)] px-3 py-2.5 text-base",
      },
    },
    defaultVariants: {
      size: "md",
    },
  },
);

type TextareaProps = React.ComponentProps<"textarea"> &
  VariantProps<typeof textareaVariants>;

const Textarea = /* @__PURE__ */ withRef(function Textarea({
  className,
  size,
  rows,
  style,
  ...props
}: TextareaProps) {
  return (
    <textarea
      data-slot="textarea"
      rows={rows}
      style={{ "--textarea-rows": rows, ...style } as React.CSSProperties}
      className={cn(textareaVariants({ size, className }))}
      {...props}
    />
  );
});

export { Textarea };
