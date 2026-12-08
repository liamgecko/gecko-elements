import type { ReactNode } from "react";

export function DataTableFrame({
  children,
  footer,
}: {
  children: ReactNode;
  footer?: ReactNode;
}) {
  const hasFooter = footer != null && typeof footer !== "boolean";

  return (
    <div
      data-slot={hasFooter ? "data-table-frame" : undefined}
      className={
        hasFooter
          ? "bg-muted border-border flex min-w-0 flex-col rounded-xl border [&>[data-slot=data-table-content]]:-mx-px [&>[data-slot=data-table-content]]:-mt-px [&>[data-slot=data-table-content]]:rounded-[inherit] [&>[data-slot=data-table-content]]:bg-background"
          : "contents"
      }
    >
      {children}
      {hasFooter ? (
        <div data-slot="data-table-footer" className="px-4 py-3">
          {footer}
        </div>
      ) : null}
    </div>
  );
}
