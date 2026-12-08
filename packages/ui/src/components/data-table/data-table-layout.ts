"use client";

import * as React from "react";
import type { ColumnDef, Table } from "@tanstack/react-table";
import type { DataTableColumnMeta } from "./data-table-column-meta";

const autoHeaderWidth = Symbol("autoHeaderWidth");

export function usesAutoHeaderWidth(meta: unknown) {
  return (meta as { [autoHeaderWidth]?: boolean } | undefined)?.[
    autoHeaderWidth
  ];
}

const primaryTextKeys = new Set([
  "name",
  "full_name",
  "display_name",
  "contact_name",
  "user_full_name",
  "title",
  "nice_title",
  "subject",
]);

const timestampKeys = new Set([
  "date",
  "created_at",
  "updated_at",
  "deleted_at",
  "started_at",
  "start_date",
  "end_date",
  "start_datetime",
  "end_datetime",
]);

const compactColumnWidths = new Map([
  ["locked", 48],
  ["is_locked", 48],
  ["lock_icon", 48],
  ["type", 144],
  ["status", 160],
]);

function getDefaultColumnSizing(columnKey: string) {
  const key = columnKey.replace(/([a-z0-9])([A-Z])/g, "$1_$2").toLowerCase();
  if (primaryTextKeys.has(key)) return { grow: 3 };
  if (timestampKeys.has(key)) return { size: 184 };
  if (key === "count" || key.endsWith("_count")) return { size: 112 };
  return { size: compactColumnWidths.get(key) };
}

/** Resolve defaults before TanStack merges its own column defaults. */
export function prepareLayoutColumns<T>(
  columns: ColumnDef<T>[],
): ColumnDef<T>[] {
  return columns.map((column) => {
    const meta = column.meta as DataTableColumnMeta | undefined;
    const group = "columns" in column && column.columns;
    const hasSizingOverride =
      column.size != null ||
      column.minSize != null ||
      column.maxSize != null ||
      meta?.grow != null;
    const columnKey =
      column.id ?? ("accessorKey" in column ? String(column.accessorKey) : "");
    const defaults =
      group || hasSizingOverride
        ? undefined
        : getDefaultColumnSizing(columnKey);
    const fixedSize = column.size ?? defaults?.size;
    const grow = Math.max(
      0,
      meta?.grow ?? defaults?.grow ?? (fixedSize == null ? 1 : 0),
    );
    const size = fixedSize ?? 200;
    return {
      ...column,
      size,
      minSize: column.minSize ?? (grow ? 200 : size),
      maxSize: column.maxSize ?? (grow ? Number.MAX_SAFE_INTEGER : size),
      meta: {
        ...meta,
        grow,
        [autoHeaderWidth]:
          !group && column.size == null && column.maxSize == null,
      },
      ...(group ? { columns: prepareLayoutColumns(group) } : {}),
    };
  });
}

type WidthDefinition = {
  id: string;
  size: number;
  minSize: number;
  maxSize: number;
  grow: number;
};

/** Widths depend only on column definitions and container space, never row data. */
export function resolveColumnWidths(
  columns: WidthDefinition[],
  available: number,
) {
  const widths = new Map(
    columns.map((column) => [
      column.id,
      column.grow > 0
        ? column.minSize
        : Math.max(column.minSize, Math.min(column.size, column.maxSize)),
    ]),
  );
  let remaining = Math.max(
    0,
    available - [...widths.values()].reduce((sum, width) => sum + width, 0),
  );
  let flexible = columns.filter(
    (column) => column.grow > 0 && widths.get(column.id)! < column.maxSize,
  );
  while (remaining > 0.01 && flexible.length) {
    const weight = flexible.reduce((sum, column) => sum + column.grow, 0);
    let allocated = 0;
    for (const column of flexible) {
      const width = widths.get(column.id)!;
      const extra = Math.min(
        (remaining * column.grow) / weight,
        Math.max(0, column.maxSize - width),
      );
      widths.set(column.id, width + extra);
      allocated += extra;
    }
    remaining -= allocated;
    flexible = flexible.filter(
      (column) => widths.get(column.id)! < column.maxSize - 0.01,
    );
    if (allocated < 0.01) break;
  }
  return widths;
}

export function useDataTableLayout<T>(
  table: Table<T>,
  headerRef: React.RefObject<HTMLTableSectionElement | null>,
) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const [available, setAvailable] = React.useState(0);
  const [headerWidths, setHeaderWidths] = React.useState(
    new Map<string, number>(),
  );
  const columns = table.getVisibleLeafColumns();
  React.useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const measure = () => setAvailable(container.clientWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(container);
    return () => observer.disconnect();
  }, []);
  React.useLayoutEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    const measurements = Array.from(
      header.querySelectorAll<HTMLElement>(
        '[data-slot="data-table-header-measure"]',
      ),
    );
    const measure = () => {
      const next = new Map<string, number>();
      for (const content of measurements) {
        const cell = content.parentElement;
        const id = cell?.dataset.columnId;
        const width = content.getBoundingClientRect().width;
        if (!cell || !id || width === 0) continue;
        const styles = window.getComputedStyle(cell);
        const padding =
          (Number.parseFloat(styles.paddingInlineStart) || 0) +
          (Number.parseFloat(styles.paddingInlineEnd) || 0);
        next.set(id, Math.ceil(width + padding));
      }
      setHeaderWidths((previous) =>
        next.size === previous.size &&
        [...next].every(([id, width]) => previous.get(id) === width)
          ? previous
          : next,
      );
    };
    measure();
    const observer = new ResizeObserver(measure);
    for (const content of measurements) observer.observe(content);
    return () => observer.disconnect();
  }, [columns, headerRef]);

  const widths = resolveColumnWidths(
    columns.map((column) => {
      const headerWidth = usesAutoHeaderWidth(column.columnDef.meta)
        ? (headerWidths.get(column.id) ?? 0)
        : 0;
      return {
        id: column.id,
        size: column.columnDef.size ?? 200,
        minSize: Math.max(column.columnDef.minSize ?? 200, headerWidth),
        maxSize: Math.max(
          column.columnDef.maxSize ?? Number.MAX_SAFE_INTEGER,
          headerWidth,
        ),
        grow:
          (column.columnDef.meta as DataTableColumnMeta | undefined)?.grow ?? 1,
      };
    }),
    available,
  );
  const total = [...widths.values()].reduce((sum, width) => sum + width, 0);
  return {
    containerRef,
    columns,
    widths,
    total,
    overflow: available > 0 && total > available + 1,
  };
}
