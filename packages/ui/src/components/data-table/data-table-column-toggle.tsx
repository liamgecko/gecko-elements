"use client";

import Columns3Cog from "@hugeicons/core-free-icons/ColumnsThreeCogIcon";
import { HugeiconsIcon } from "@geckolabs/elements/lib/icon";

import { Button } from "@geckolabs/elements/components/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuTrigger,
} from "@geckolabs/elements/components/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@geckolabs/elements/components/tooltip";
import { cn } from "@geckolabs/elements/lib/utils";

import { getDataTableColumnToggleLabel } from "./data-table-column-meta";
import { useDataTableContext } from "./data-table-context";

export type DataTableColumnToggleProps = {
  className?: string;
  /** Accessible name for the icon-only trigger. @default "Customise table view" */
  triggerLabel?: string;
  /** Tooltip shown when the picker is disabled. @default "No columns to select" */
  disabledTooltip?: string;
};

export function DataTableColumnToggle({
  className,
  triggerLabel = "Customise table view",
  disabledTooltip = "No columns to select",
}: DataTableColumnToggleProps) {
  const { table } = useDataTableContext<unknown>();
  const selectableColumns = table
    .getAllLeafColumns()
    .filter((column) => column.accessorFn && column.getCanHide());
  const disabled = selectableColumns.length <= 1;
  const button = (
    <Button
      variant="outline"
      size="icon-sm"
      className={cn(
        "shrink-0",
        disabled && "data-disabled:pointer-events-auto",
        className,
      )}
      type="button"
      aria-label={triggerLabel}
      disabled={disabled}
      focusableWhenDisabled={disabled}
    >
      <HugeiconsIcon icon={Columns3Cog} />
    </Button>
  );

  return (
    <div className="inline-flex shrink-0 items-center">
      <DropdownMenu>
        <Tooltip>
          <TooltipTrigger
            render={disabled ? button : <DropdownMenuTrigger render={button} />}
          />
          <TooltipContent side="bottom">
            <p>{disabled ? disabledTooltip : triggerLabel}</p>
          </TooltipContent>
        </Tooltip>
        <DropdownMenuContent align="end" className="w-48">
          <DropdownMenuGroup>
            {selectableColumns.map((column) => (
              <DropdownMenuCheckboxItem
                key={column.id}
                className="text-left"
                checked={column.getIsVisible()}
                onCheckedChange={(value) => column.toggleVisibility(!!value)}
              >
                {getDataTableColumnToggleLabel(
                  column.id,
                  column.columnDef.meta,
                )}
              </DropdownMenuCheckboxItem>
            ))}
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
