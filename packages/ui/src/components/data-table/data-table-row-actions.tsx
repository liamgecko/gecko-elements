"use client";

import * as React from "react";
import type { Row, Table } from "@tanstack/react-table";
import EllipsisIcon from "@hugeicons/core-free-icons/EllipsisIcon";
import { HugeiconsIcon } from "@geckolabs/elements/lib/icon";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@geckolabs/elements/components/dropdown-menu";
import { Button } from "@geckolabs/elements/components/button";

import type {
  DataTableRowAction,
  DataTableRowActionContext,
} from "./data-table";

import { useDataTableContext } from "./data-table-context";

export const DataTableRowActionsTrigger = React.forwardRef<
  HTMLButtonElement,
  Omit<React.ComponentProps<typeof Button>, "children">
>(({ ...props }, ref) => {
  return (
    <Button
      ref={ref}
      type="button"
      variant="ghost"
      size="icon-sm"
      aria-label="Open menu"
      {...props}
    >
      <HugeiconsIcon icon={EllipsisIcon} />
    </Button>
  );
});
DataTableRowActionsTrigger.displayName = "DataTableRowActionsTrigger";

type DataTableMeta<TData> = {
  getRowActions?: (original: TData) => DataTableRowAction[];
  onRowAction?: (
    actionId: string,
    context: DataTableRowActionContext<TData>,
  ) => void;
};

function getMeta<TData>(table: Table<TData>): DataTableMeta<TData> {
  return (table.options.meta ?? {}) as DataTableMeta<TData>;
}

type DataTableRowActionsMenuProps<TData> = {
  row: Row<TData>;
  table: Table<TData>;
  triggerLabel?: string;
};

export function DataTableRowActionsMenu<TData>({
  row,
  table,
  triggerLabel,
}: DataTableRowActionsMenuProps<TData>) {
  const { getRowActions, onRowAction } = getMeta(table);
  const { updating } = useDataTableContext<TData>();
  const actions = getRowActions?.(row.original) ?? [];

  if (actions.length === 0) {
    return null;
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <DataTableRowActionsTrigger
            disabled={updating}
            aria-label={triggerLabel ?? `Open actions for row ${row.index + 1}`}
          />
        }
      />
      <DropdownMenuContent align="end" className="w-max min-w-max">
        <DropdownMenuGroup>
          {actions.map((action, index) => (
            <React.Fragment key={action.id}>
              {action.separatorBefore && index > 0 ? (
                <DropdownMenuSeparator />
              ) : null}
              <DropdownMenuItem
                variant={action.variant ?? "default"}
                disabled={updating}
                onClick={() =>
                  onRowAction?.(action.id, { row, original: row.original })
                }
              >
                {action.icon}
                {action.label}
              </DropdownMenuItem>
            </React.Fragment>
          ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
