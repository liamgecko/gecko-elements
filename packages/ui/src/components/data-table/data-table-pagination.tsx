"use client";

import ChevronLeftIcon from "@hugeicons/core-free-icons/ChevronLeftIcon";
import ChevronRightIcon from "@hugeicons/core-free-icons/ChevronRightIcon";
import { HugeiconsIcon } from "@geckolabs/elements/lib/icon";

import { Button } from "@geckolabs/elements/components/button";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
} from "@geckolabs/elements/components/pagination";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@geckolabs/elements/components/select";
import { cn } from "@geckolabs/elements/lib/utils";

import { useDataTableContext } from "./data-table-context";

export const DATA_TABLE_PAGE_SIZE_OPTIONS = [15, 25, 50] as const;

export type DataTablePaginationProps = {
  className?: string;
};

export function DataTablePagination({ className }: DataTablePaginationProps) {
  const { table, labels, loading } = useDataTableContext<unknown>();
  const filteredRows = table.getRowCount();
  const pageCount = Math.max(1, table.getPageCount());
  const { pageIndex, pageSize } = table.getState().pagination;
  const currentPage = pageIndex + 1;

  const pageItems = Array.from({ length: pageCount }, (_, i) => i + 1);

  return (
    <div
      data-slot="data-table-pagination"
      className={cn(
        "flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between",
        className,
      )}
    >
      <div className="text-foreground flex items-center gap-2 text-xs in-data-[slot=data-table-footer]:text-2xs">
        <p className="whitespace-nowrap">
          {labels?.results ? (
            labels.results(filteredRows)
          ) : (
            <>
              Found <span className="font-medium">{filteredRows}</span>{" "}
              {filteredRows === 1 ? "result" : "results"}.
            </>
          )}
        </p>
        <div className="flex items-center gap-2 whitespace-nowrap">
          <span>{labels?.showing ?? "Showing:"}</span>
          <Select
            value={String(pageSize)}
            onValueChange={(v) => table.setPageSize(Number(v))}
          >
            <SelectTrigger
              size="sm"
              className="w-auto min-w-14"
              aria-label={labels?.rowsPerPage ?? "Rows per page"}
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent side="top">
              <SelectGroup>
                {DATA_TABLE_PAGE_SIZE_OPTIONS.map((size) => (
                  <SelectItem key={size} value={String(size)}>
                    {size}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
          <span>{labels?.perPage ?? "per page."}</span>
        </div>
      </div>

      <div className="flex items-center justify-end gap-2 whitespace-nowrap">
        <Select
          value={String(currentPage)}
          onValueChange={(v) => table.setPageIndex(Number(v) - 1)}
        >
          <SelectTrigger
            size="sm"
            className="w-auto min-w-24"
            aria-label={labels?.selectPage ?? "Select page"}
          >
            <SelectValue>
              {(value) => {
                const page =
                  value != null && value !== "" ? Number(value) : currentPage;
                return (
                  labels?.page?.(page, pageCount) ??
                  `Page ${page} of ${pageCount}`
                );
              }}
            </SelectValue>
          </SelectTrigger>
          <SelectContent className="max-h-[min(18rem,var(--available-height))]">
            <SelectGroup>
              {pageItems.map((p) => (
                <SelectItem key={p} value={String(p)}>
                  {labels?.page?.(p, pageCount) ?? `Page ${p} of ${pageCount}`}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>

        <Pagination className="mx-0 w-auto justify-end">
          <PaginationContent>
            <PaginationItem>
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                aria-label={labels?.previousPage ?? "Go to previous page"}
                disabled={loading || !table.getCanPreviousPage()}
                onClick={() => table.previousPage()}
              >
                <HugeiconsIcon
                  icon={ChevronLeftIcon}
                  className="size-4 rtl:rotate-180"
                />
              </Button>
            </PaginationItem>
            <PaginationItem>
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                aria-label={labels?.nextPage ?? "Go to next page"}
                disabled={loading || !table.getCanNextPage()}
                onClick={() => table.nextPage()}
              >
                <HugeiconsIcon
                  icon={ChevronRightIcon}
                  className="size-4 rtl:rotate-180"
                />
              </Button>
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      </div>
    </div>
  );
}
