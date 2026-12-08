import { withRef } from "@geckolabs/elements/lib/with-ref";
import * as React from "react";

import { cn } from "@geckolabs/elements/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@geckolabs/elements/components/select";
import { Button } from "@geckolabs/elements/components/button";
import ChevronLeftIcon from "@hugeicons/core-free-icons/ChevronLeftIcon";
import ChevronRightIcon from "@hugeicons/core-free-icons/ChevronRightIcon";
import EllipsisIcon from "@hugeicons/core-free-icons/EllipsisIcon";
import { HugeiconsIcon } from "@geckolabs/elements/lib/icon";

const Pagination = /* @__PURE__ */ withRef(function Pagination({
  className,
  ...props
}: React.ComponentProps<"nav">) {
  return (
    <nav
      role="navigation"
      aria-label="Pagination"
      data-slot="pagination"
      className={cn("mx-auto flex w-full justify-center", className)}
      {...props}
    />
  );
});

const PaginationContent = /* @__PURE__ */ withRef(function PaginationContent({
  className,
  ...props
}: React.ComponentProps<"ul">) {
  return (
    <ul
      data-slot="pagination-content"
      className={cn("gap-1 flex items-center", className)}
      {...props}
    />
  );
});

const PaginationItem = /* @__PURE__ */ withRef(function PaginationItem({
  ...props
}: React.ComponentProps<"li">) {
  return <li data-slot="pagination-item" {...props} />;
});

type PaginationLinkProps = {
  isActive?: boolean;
} & Pick<React.ComponentProps<typeof Button>, "size" | "variant"> &
  React.ComponentProps<"a">;

const PaginationLink = /* @__PURE__ */ withRef(function PaginationLink({
  className,
  isActive,
  size = "icon",
  variant,
  ...props
}: PaginationLinkProps) {
  return (
    <Button
      variant={isActive ? "outline" : (variant ?? "ghost")}
      size={size}
      className={cn(className)}
      nativeButton={false}
      render={
        <a
          aria-current={isActive ? "page" : undefined}
          data-slot="pagination-link"
          data-active={isActive}
          {...props}
        />
      }
    />
  );
});

const PaginationPrevious = /* @__PURE__ */ withRef(function PaginationPrevious({
  className,
  text = "Previous",
  iconOnly = false,
  ...props
}: React.ComponentProps<typeof PaginationLink> & {
  text?: string;
  iconOnly?: boolean;
}) {
  return (
    <PaginationLink
      aria-label="Go to previous page"
      size="default"
      className={cn("ps-2!", className)}
      {...props}
    >
      <HugeiconsIcon
        icon={ChevronLeftIcon}
        data-icon="inline-start"
        className="transition-transform duration-150 ease-out group-active/button:-translate-x-0.5 rtl:rotate-180 rtl:group-active/button:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-active/button:translate-x-0"
        aria-hidden="true"
      />
      {!iconOnly ? <span className="hidden sm:block">{text}</span> : null}
    </PaginationLink>
  );
});

const PaginationNext = /* @__PURE__ */ withRef(function PaginationNext({
  className,
  text = "Next",
  iconOnly = false,
  ...props
}: React.ComponentProps<typeof PaginationLink> & {
  text?: string;
  iconOnly?: boolean;
}) {
  return (
    <PaginationLink
      aria-label="Go to next page"
      size="default"
      className={cn("pe-2!", className)}
      {...props}
    >
      {!iconOnly ? <span className="hidden sm:block">{text}</span> : null}
      <HugeiconsIcon
        icon={ChevronRightIcon}
        data-icon="inline-end"
        className="transition-transform duration-150 ease-out group-active/button:translate-x-0.5 rtl:rotate-180 rtl:group-active/button:-translate-x-0.5 motion-reduce:transition-none motion-reduce:group-active/button:translate-x-0"
        aria-hidden="true"
      />
    </PaginationLink>
  );
});

const PaginationEllipsis = /* @__PURE__ */ withRef(function PaginationEllipsis({
  className,
  text = "More pages",
  ...props
}: React.ComponentProps<"span"> & { text?: string }) {
  return (
    <span
      data-slot="pagination-ellipsis"
      className={cn(
        "size-9 [&_svg:not([class*='size-'])]:size-4 flex items-center justify-center",
        className,
      )}
      {...props}
    >
      <HugeiconsIcon icon={EllipsisIcon} aria-hidden="true" />
      <span className="sr-only">{text}</span>
    </span>
  );
});

export type PaginationControlsLabels = {
  navigation?: string;
  previousPage?: string;
  nextPage?: string;
  selectPage?: string;
  rowsPerPage?: string;
  page?: (page: number, totalPages: number) => React.ReactNode;
  perPage?: React.ReactNode;
};

export type PaginationControlsProps = React.ComponentProps<"div"> & {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  pageSize?: number;
  pageSizeOptions?: readonly number[];
  onPageSizeChange?: (size: number) => void;
  summary?: React.ReactNode;
  labels?: PaginationControlsLabels;
  disabled?: boolean;
};

const defaultPageSizes = [15, 25, 50];

const PaginationControls = /* @__PURE__ */ withRef(function PaginationControls({
  className,
  page,
  totalPages,
  onPageChange,
  pageSize,
  pageSizeOptions = defaultPageSizes,
  onPageSizeChange,
  summary,
  labels,
  disabled,
  ...props
}: PaginationControlsProps) {
  const pageCount = Math.max(1, totalPages);
  const currentPage = Math.min(pageCount, Math.max(1, page));
  const pageLabel = (value: number) =>
    labels?.page?.(value, pageCount) ?? `Page ${value} of ${pageCount}`;
  const sizes =
    pageSize !== undefined && !pageSizeOptions.includes(pageSize)
      ? [...pageSizeOptions, pageSize].sort((a, b) => a - b)
      : pageSizeOptions;

  return (
    <div
      data-slot="pagination-controls"
      className={cn(
        "flex flex-wrap items-center justify-between gap-2",
        className,
      )}
      {...props}
    >
      <div className="flex flex-wrap items-center gap-2 text-sm">
        {summary}
        {pageSize !== undefined && onPageSizeChange && (
          <>
            <Select
              value={String(pageSize)}
              disabled={disabled}
              onValueChange={(value) => {
                if (value !== null) onPageSizeChange(Number(value));
              }}
            >
              <SelectTrigger
                size="sm"
                aria-label={labels?.rowsPerPage ?? "Rows per page"}
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent side="top">
                {sizes.map((size) => (
                  <SelectItem key={size} value={String(size)}>
                    {size}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <span>{labels?.perPage ?? "per page"}</span>
          </>
        )}
      </div>
      <Pagination
        aria-label={labels?.navigation ?? "Pagination"}
        className="mx-0 w-auto"
      >
        <PaginationContent>
          <PaginationItem>
            <Select
              value={String(currentPage)}
              disabled={disabled || pageCount === 1}
              onValueChange={(value) => {
                if (value !== null) onPageChange(Number(value));
              }}
            >
              <SelectTrigger
                size="sm"
                aria-label={labels?.selectPage ?? "Select page"}
              >
                <SelectValue>{() => pageLabel(currentPage)}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                {Array.from({ length: pageCount }, (_, index) => index + 1).map(
                  (value) => (
                    <SelectItem key={value} value={String(value)}>
                      {pageLabel(value)}
                    </SelectItem>
                  ),
                )}
              </SelectContent>
            </Select>
          </PaginationItem>
          <PaginationItem>
            <Button
              type="button"
              variant="outline"
              size="icon-sm"
              aria-label={labels?.previousPage ?? "Go to previous page"}
              disabled={disabled || currentPage <= 1}
              onClick={() => onPageChange(currentPage - 1)}
            >
              <HugeiconsIcon
                icon={ChevronLeftIcon}
                className="rtl:rotate-180"
                aria-hidden="true"
              />
            </Button>
          </PaginationItem>
          <PaginationItem>
            <Button
              type="button"
              variant="outline"
              size="icon-sm"
              aria-label={labels?.nextPage ?? "Go to next page"}
              disabled={disabled || currentPage >= pageCount}
              onClick={() => onPageChange(currentPage + 1)}
            >
              <HugeiconsIcon
                icon={ChevronRightIcon}
                className="rtl:rotate-180"
                aria-hidden="true"
              />
            </Button>
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    </div>
  );
});

export {
  Pagination,
  PaginationControls,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
};
