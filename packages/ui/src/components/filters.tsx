"use client";
import { withRef } from "@geckolabs/elements/lib/with-ref";

import * as React from "react";
import ArrowDownWideNarrow from "@hugeicons/core-free-icons/ArrowDownWideNarrowIcon";
import Check from "@hugeicons/core-free-icons/CheckIcon";
import ChevronRightIcon from "@hugeicons/core-free-icons/ChevronRightIcon";
import Funnel from "@hugeicons/core-free-icons/FunnelIcon";
import ListFilterPlus from "@hugeicons/core-free-icons/ListFilterPlusIcon";
import X from "@hugeicons/core-free-icons/XIcon";
import { HugeiconsIcon } from "@geckolabs/elements/lib/icon";

import { Button } from "@geckolabs/elements/components/button";
import { Counter } from "@geckolabs/elements/components/counter";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuEmpty,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@geckolabs/elements/components/dropdown-menu";
import { Input } from "@geckolabs/elements/components/input";
import { Calendar } from "@geckolabs/elements/components/calendar";
import {
  Popover,
  PopoverContent,
  PopoverFooter,
  PopoverTitle,
  PopoverTrigger,
} from "@geckolabs/elements/components/popover";
import { Separator } from "@geckolabs/elements/components/separator";
import { cn } from "@geckolabs/elements/lib/utils";
import { menuSelectionItemClassName } from "@geckolabs/elements/lib/menu-item-styles";
import { renderGeckoIcon, type GeckoIcon } from "@geckolabs/elements/lib/icon";
import type { DateRange } from "react-day-picker";

const FILTER_TRIGGER_ICONS = {
  funnel: Funnel,
  Funnel,
  "arrow-down-wide-narrow": ArrowDownWideNarrow,
  ArrowDownWideNarrow,
  "list-filter-plus": ListFilterPlus,
  ListFilterPlus,
} as const satisfies Record<string, GeckoIcon>;

const filterMenuClassName =
  "max-w-[min(20rem,var(--available-width,20rem))] overscroll-contain";
const filterOptionsMenuClassName = `max-h-[min(20rem,var(--available-height))] ${filterMenuClassName}`;

function FilterMenuLabel({ children }: { children: string }) {
  return (
    <span className="min-w-0 truncate" title={children}>
      {children}
    </span>
  );
}

export type FilterOption = {
  value: string;
  label: string;
};

export type FilterCategory = {
  id: string;
  label: string;
  options: readonly FilterOption[];
  /** When false, the submenu has no search field (e.g. short static lists). @default true */
  searchable?: boolean;
  /** Disable negation for APIs that only support inclusion filters. */
  allowNegation?: boolean;
  searchPlaceholder?: string;
  searchQuery?: string;
  onSearchChange?: (query: string) => void;
  onOpenChange?: (open: boolean) => void;
  selectedOptions?: readonly FilterOption[];
  selectionMode?: "single" | "multiple";
  loading?: boolean;
  error?: string;
  emptyLabel?: string;
  operatorOptions?: readonly FilterOperator[];
  editor?: {
    render: (close: () => void) => React.ReactNode;
    summary?: string;
    onClear: () => void;
  };
};

export type SortOption = {
  value: string;
  label: string;
};

export type SortProps = React.ComponentProps<"div"> & {
  options: readonly SortOption[];
  value: string;
  onValueChange: (value: string) => void;
  /** Button label. Also used as the aria-label when `trigger=\"icon\"`. */
  triggerLabel?: string;
  /** Default renders icon + label; icon renders an icon-only trigger. */
  trigger?: "default" | "icon";
  /** Hugeicons glyph, compatible SVG icon component, or a curated string alias. */
  triggerIcon?: string | GeckoIcon;
};

export type FilterOperator = "is" | "is not" | "is any of";

export type FilterProps = Omit<React.ComponentProps<"div">, "onChange"> & {
  categories: readonly FilterCategory[];
  labels?: {
    selected?: (count: number) => string;
    operators?: Partial<Record<FilterOperator, string>>;
    changeOperator?: (category: string, operator: string) => string;
    changeValues?: (category: string, values: string) => string;
    removeFilter?: (category: string) => string;
    noResults?: string;
    loading?: string;
  };
  /** Button label. Also used as the aria-label when `trigger=\"icon\"`. */
  triggerLabel?: string;
  /** Default renders icon + label; icon renders an icon-only trigger. */
  trigger?: "default" | "icon";
  /** Hugeicons glyph, compatible SVG icon component, or a curated string alias (e.g. `"funnel"`). */
  triggerIcon?: string | GeckoIcon;
  /**
   * Called when selected values or per-category operators change.
   * Second argument is required for negated filters (`is not`).
   */
  onChange?: (
    values: Record<string, string[]>,
    operators: Record<string, FilterOperator>,
  ) => void;
  /** Controlled selections keyed by category id. */
  values?: Record<string, string[]>;
  /** Controlled operators keyed by category id. */
  operators?: Record<string, FilterOperator>;
  /** Initial selected values (uncontrolled). */
  defaultValues?: Record<string, string[]>;
  /** Initial per-category operators (uncontrolled). */
  defaultOperators?: Record<string, FilterOperator>;
  /** Default shows active filter chips; condensed shows a counter on the trigger. */
  variant?: "default" | "condensed";
};

function toPascalCase(input: string) {
  return input
    .trim()
    .replace(/[-_]+/g, " ")
    .split(" ")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("");
}

function resolveFilterIcon(icon: unknown): GeckoIcon {
  if (!icon) return ListFilterPlus;

  if (typeof icon === "function" || typeof icon === "object") {
    return icon as GeckoIcon;
  }

  if (typeof icon !== "string") return ListFilterPlus;

  const raw = icon.trim();
  const direct = FILTER_TRIGGER_ICONS[raw as keyof typeof FILTER_TRIGGER_ICONS];
  if (direct) return direct;

  const pascal = toPascalCase(raw);
  const resolved =
    FILTER_TRIGGER_ICONS[pascal as keyof typeof FILTER_TRIGGER_ICONS];
  if (resolved) return resolved;

  return ListFilterPlus;
}

type FilterUiState = {
  values: Record<string, string[]>;
  operators: Record<string, FilterOperator>;
};

function applyUpdateCategory(
  state: FilterUiState,
  categoryId: string,
  updater: (current: string[]) => string[],
): FilterUiState {
  const current = state.values[categoryId] ?? [];
  const next = updater(current);
  const nextValues = { ...state.values, [categoryId]: next };
  let nextOperators = { ...state.operators };
  const isEmpty = next.length === 0;

  if (!isEmpty && nextOperators[categoryId] == null) {
    nextOperators = { ...nextOperators, [categoryId]: "is" };
  }

  if (
    current.length < 2 &&
    next.length >= 2 &&
    nextOperators[categoryId] !== "is not"
  ) {
    nextOperators = { ...nextOperators, [categoryId]: "is any of" };
  }

  if (isEmpty) {
    nextOperators = { ...nextOperators };
    delete nextOperators[categoryId];
  }

  if (next.length < 2 && nextOperators[categoryId] === "is any of") {
    nextOperators = { ...nextOperators, [categoryId]: "is" };
  }

  return {
    values: nextValues,
    operators: nextOperators,
  };
}

function applySetOperator(
  state: FilterUiState,
  categoryId: string,
  operator: FilterOperator,
): FilterUiState {
  return {
    ...state,
    operators: { ...state.operators, [categoryId]: operator },
  };
}

function applyClearCategory(
  state: FilterUiState,
  categoryId: string,
): FilterUiState {
  const nextOperators = { ...state.operators };
  delete nextOperators[categoryId];
  return {
    values: { ...state.values, [categoryId]: [] },
    operators: nextOperators,
  };
}

function FilterOptions({
  category,
  selected,
  update,
  noResults,
  loadingLabel,
}: {
  category: FilterCategory;
  selected: string[];
  update: (updater: (current: string[]) => string[]) => void;
  noResults: string;
  loadingLabel: string;
}) {
  if (category.loading) {
    return (
      <p role="status" className="px-2 py-1.5 text-sm text-muted-foreground">
        {loadingLabel}
      </p>
    );
  }
  if (category.error) {
    return (
      <p role="alert" className="px-2 py-1.5 text-sm text-destructive">
        {category.error}
      </p>
    );
  }
  if (category.options.length === 0) {
    return (
      <p role="status" className="px-2 py-1.5 text-sm text-muted-foreground">
        {noResults}
      </p>
    );
  }

  return (
    <>
      {category.selectionMode === "single" ? (
        <DropdownMenuRadioGroup
          value={selected[0] ?? ""}
          onValueChange={(value) => update(() => [value])}
        >
          {category.options.map((option) => (
            <DropdownMenuRadioItem
              key={option.value}
              value={option.value}
              searchValue={option.label}
            >
              <FilterMenuLabel>{option.label}</FilterMenuLabel>
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      ) : (
        category.options.map((option) => (
          <DropdownMenuCheckboxItem
            key={option.value}
            checked={selected.includes(option.value)}
            onCheckedChange={(checked) =>
              update((current) =>
                checked
                  ? current.includes(option.value)
                    ? current
                    : [...current, option.value]
                  : current.filter((value) => value !== option.value),
              )
            }
            searchValue={option.label}
          >
            <FilterMenuLabel>{option.label}</FilterMenuLabel>
          </DropdownMenuCheckboxItem>
        ))
      )}
      <DropdownMenuEmpty>{noResults}</DropdownMenuEmpty>
    </>
  );
}

export const Filter = /* @__PURE__ */ withRef(function Filter({
  className,
  categories,
  labels,
  triggerLabel = "Filter",
  trigger = "default",
  triggerIcon,
  onChange,
  values: controlledValues,
  operators: controlledOperators,
  defaultValues,
  defaultOperators,
  variant = "default",
  ...props
}: FilterProps) {
  const [uncontrolledState, setUncontrolledState] =
    React.useState<FilterUiState>(() => ({
      values: defaultValues ?? {},
      operators: defaultOperators ?? {},
    }));

  const addFilterRef = React.useRef<HTMLButtonElement>(null);
  const [editorId, setEditorId] = React.useState<string>();
  const activeEditor = categories.find((category) => category.id === editorId);
  const closeEditor = () => setEditorId(undefined);

  const values = controlledValues ?? uncontrolledState.values;
  const operators = controlledOperators ?? uncontrolledState.operators;

  const commitState = React.useCallback(
    (updater: (prev: FilterUiState) => FilterUiState) => {
      const next = updater({ values, operators });
      for (const category of categories) {
        const allowed = category.operatorOptions;
        if (!allowed?.length || !next.values[category.id]?.length) continue;
        const current = next.operators[category.id];
        if (!allowed.includes(current)) {
          next.operators = { ...next.operators, [category.id]: allowed[0] };
        }
      }

      if (controlledValues === undefined || controlledOperators === undefined) {
        setUncontrolledState((current) => ({
          values: controlledValues === undefined ? next.values : current.values,
          operators:
            controlledOperators === undefined
              ? next.operators
              : current.operators,
        }));
      }

      onChange?.(next.values, next.operators);
    },
    [
      categories,
      controlledOperators,
      controlledValues,
      onChange,
      operators,
      values,
    ],
  );

  const categoriesById = React.useMemo(() => {
    const map = new Map<string, FilterCategory>();
    for (const category of categories) map.set(category.id, category);
    return map;
  }, [categories]);

  const updateCategory = React.useCallback(
    (categoryId: string, updater: (current: string[]) => string[]) => {
      commitState((prev) => applyUpdateCategory(prev, categoryId, updater));
    },
    [commitState],
  );

  const setOperator = React.useCallback(
    (categoryId: string, next: FilterOperator) => {
      commitState((prev) => applySetOperator(prev, categoryId, next));
    },
    [commitState],
  );

  const clearCategory = React.useCallback(
    (categoryId: string) => {
      commitState((prev) => applyClearCategory(prev, categoryId));
    },
    [commitState],
  );

  const activeCategoryIds = React.useMemo(() => {
    const active = new Set<string>();
    for (const [id, selected] of Object.entries(values)) {
      if ((selected ?? []).length > 0) active.add(id);
    }
    return categories
      .filter(
        (category) =>
          active.has(category.id) || category.editor?.summary !== undefined,
      )
      .map((category) => category.id);
  }, [categories, values]);

  const selectedItemCount = React.useMemo(() => {
    return (
      Object.values(values).reduce((sum, selected) => {
        return sum + (selected?.length ?? 0);
      }, 0) +
      categories.filter((category) => category.editor?.summary !== undefined)
        .length
    );
  }, [categories, values]);

  const getTermDisplayText = React.useCallback(
    (category: FilterCategory, selectedValues: string[]) => {
      if (selectedValues.length === 1) {
        const match = [
          ...category.options,
          ...(category.selectedOptions ?? []),
        ].find((o) => o.value === selectedValues[0]);
        return match?.label ?? selectedValues[0];
      }
      return (
        labels?.selected?.(selectedValues.length) ??
        `${selectedValues.length} selected`
      );
    },
    [labels],
  );

  const triggerIconNode = React.useMemo(() => {
    return renderGeckoIcon(resolveFilterIcon(triggerIcon), {
      "aria-hidden": true,
    });
  }, [triggerIcon]);

  return (
    <div
      className={cn("flex items-center gap-2 flex-wrap", className)}
      {...props}
    >
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              ref={addFilterRef}
              variant="outline"
              size={trigger === "icon" ? "icon-sm" : "sm"}
              className="relative"
              aria-label={
                trigger === "icon"
                  ? `${triggerLabel}${selectedItemCount > 0 ? `, ${selectedItemCount} selected` : ""}`
                  : undefined
              }
              disabled={categories.length === 0}
            >
              {triggerIconNode}
              {trigger === "default" && triggerLabel}
              {variant === "condensed" && selectedItemCount > 0 && (
                <Counter
                  value={selectedItemCount}
                  size="sm"
                  variant="success"
                  className="absolute -top-1.5 -right-1.5"
                  aria-label={
                    labels?.selected?.(selectedItemCount) ??
                    `${selectedItemCount} selected`
                  }
                />
              )}
            </Button>
          }
        />
        <DropdownMenuContent align="start" className={filterMenuClassName}>
          {categories.map((category) => {
            const searchable = category.searchable !== false;
            const selected = values[category.id] ?? [];

            if (category.editor) {
              return (
                <DropdownMenuItem
                  key={category.id}
                  onClick={() => setEditorId(category.id)}
                >
                  <FilterMenuLabel>{category.label}</FilterMenuLabel>
                  <HugeiconsIcon
                    icon={ChevronRightIcon}
                    className="ms-auto rtl:rotate-180"
                    aria-hidden="true"
                  />
                </DropdownMenuItem>
              );
            }

            return (
              <DropdownMenuSub
                key={category.id}
                onOpenChange={category.onOpenChange}
              >
                <DropdownMenuSubTrigger
                  disabled={
                    category.options.length === 0 &&
                    !category.onSearchChange &&
                    !category.onOpenChange &&
                    !category.loading &&
                    !category.error
                  }
                >
                  <FilterMenuLabel>{category.label}</FilterMenuLabel>
                </DropdownMenuSubTrigger>
                <DropdownMenuSubContent
                  className={filterOptionsMenuClassName}
                  searchable={searchable}
                  searchValue={category.searchQuery}
                  onSearchChange={category.onSearchChange}
                  filterSearchResults={!category.onSearchChange}
                  aria-busy={category.loading || undefined}
                  searchPlaceholder={
                    category.searchPlaceholder ??
                    `Search ${category.label.toLowerCase()}`
                  }
                >
                  <FilterOptions
                    category={category}
                    selected={selected}
                    update={(updater) => updateCategory(category.id, updater)}
                    noResults={
                      category.emptyLabel ??
                      labels?.noResults ??
                      "No results found."
                    }
                    loadingLabel={labels?.loading ?? "Loading…"}
                  />
                </DropdownMenuSubContent>
              </DropdownMenuSub>
            );
          })}
        </DropdownMenuContent>
      </DropdownMenu>

      <Popover
        open={Boolean(activeEditor?.editor)}
        onOpenChange={(open) => {
          if (!open) closeEditor();
        }}
      >
        <PopoverContent
          anchor={addFilterRef}
          finalFocus={addFilterRef}
          align="start"
          className="w-auto"
        >
          {activeEditor?.editor && (
            <>
              <PopoverTitle>{activeEditor.label}</PopoverTitle>
              {activeEditor.editor.render(closeEditor)}
            </>
          )}
        </PopoverContent>
      </Popover>

      {variant === "default" && activeCategoryIds.length > 0 && (
        <>
          <Separator orientation="vertical" className="h-7!" />
          <div className="flex items-center flex-wrap gap-1">
            {activeCategoryIds.map((categoryId) => {
              const category = categoriesById.get(categoryId);
              if (!category) return null;

              const selected = values[categoryId] ?? [];
              if (selected.length === 0 && !category.editor) return null;

              const operatorOptions = category.operatorOptions?.length
                ? category.operatorOptions
                : ([
                    "is",
                    ...(category.allowNegation !== false
                      ? (["is not"] as const)
                      : []),
                    ...(selected.length >= 2 ? (["is any of"] as const) : []),
                  ] satisfies FilterOperator[]);
              const currentOperator =
                operators[categoryId] ??
                (selected.length >= 2 ? "is any of" : "is");
              const op =
                category.operatorOptions?.length &&
                !operatorOptions.includes(currentOperator)
                  ? operatorOptions[0]
                  : currentOperator;
              const termText =
                category.editor?.summary ??
                getTermDisplayText(category, selected);
              const searchable = category.searchable !== false;

              return (
                <div
                  key={categoryId}
                  className="bg-background border border-border rounded h-7 flex items-center"
                >
                  <span className="text-2xs text-muted-foreground border-r border-border px-2 h-full flex items-center rounded-s-[inherit]">
                    {category.label}
                  </span>

                  {!category.editor &&
                    (category.operatorOptions?.length === 1 ? (
                      <span className="flex h-full items-center border-r border-border px-2 text-2xs text-muted-foreground">
                        {labels?.operators?.[op] ?? op}
                      </span>
                    ) : (
                      <DropdownMenu>
                        <DropdownMenuTrigger
                          render={
                            <Button
                              variant="ghost"
                              size="xs"
                              className="h-full rounded-none border-0 border-r border-border px-2 focus-visible:z-10"
                              aria-label={
                                labels?.changeOperator?.(
                                  category.label,
                                  labels.operators?.[op] ?? op,
                                ) ??
                                `Change ${category.label} operator, current value ${op}`
                              }
                            >
                              {labels?.operators?.[op] ?? op}
                            </Button>
                          }
                        />
                        <DropdownMenuContent
                          align="start"
                          side="bottom"
                          sideOffset={4}
                          className={cn(
                            "min-w-[140px]",
                            filterOptionsMenuClassName,
                          )}
                        >
                          <DropdownMenuRadioGroup
                            value={op}
                            onValueChange={(next) =>
                              setOperator(categoryId, next as FilterOperator)
                            }
                          >
                            {operatorOptions.map((operator) => (
                              <DropdownMenuRadioItem
                                key={operator}
                                value={operator}
                              >
                                {labels?.operators?.[operator] ?? operator}
                              </DropdownMenuRadioItem>
                            ))}
                          </DropdownMenuRadioGroup>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    ))}

                  {category.editor ? (
                    <Button
                      variant="ghost"
                      size="xs"
                      className="h-full rounded-none border-0 border-r border-border px-2"
                      onClick={() => setEditorId(categoryId)}
                    >
                      <FilterMenuLabel>{termText}</FilterMenuLabel>
                    </Button>
                  ) : (
                    <DropdownMenu
                      searchable={searchable}
                      searchValue={category.searchQuery}
                      onSearchChange={category.onSearchChange}
                      filterSearchResults={!category.onSearchChange}
                      onOpenChange={category.onOpenChange}
                      searchPlaceholder={
                        category.searchPlaceholder ??
                        `Search ${category.label.toLowerCase()}`
                      }
                    >
                      <DropdownMenuTrigger
                        render={
                          <Button
                            variant="ghost"
                            size="xs"
                            className="h-full min-w-0 max-w-80 rounded-none border-0 border-r border-border px-2 focus-visible:z-10"
                            aria-label={
                              labels?.changeValues?.(
                                category.label,
                                termText,
                              ) ??
                              `Change ${category.label} values, current value ${termText}`
                            }
                          >
                            <FilterMenuLabel>{termText}</FilterMenuLabel>
                          </Button>
                        }
                      />
                      <DropdownMenuContent
                        align="start"
                        side="bottom"
                        sideOffset={4}
                        className={filterOptionsMenuClassName}
                      >
                        <FilterOptions
                          category={category}
                          selected={selected}
                          update={(updater) =>
                            updateCategory(categoryId, updater)
                          }
                          noResults={
                            category.emptyLabel ??
                            labels?.noResults ??
                            "No results found."
                          }
                          loadingLabel={labels?.loading ?? "Loading…"}
                        />
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )}

                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    onClick={() =>
                      category.editor
                        ? category.editor.onClear()
                        : clearCategory(categoryId)
                    }
                    className="h-full rounded-none rounded-e-[inherit] hover:bg-muted focus-visible:z-10"
                    aria-label={
                      labels?.removeFilter?.(category.label) ??
                      `Remove ${category.label} filter`
                    }
                  >
                    <HugeiconsIcon
                      icon={X}
                      className="size-3"
                      aria-hidden="true"
                    />
                  </Button>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
});

export { Filter as Filters };

export const Sort = /* @__PURE__ */ withRef(function Sort({
  className,
  options,
  value,
  onValueChange,
  triggerLabel = "Sort",
  trigger = "default",
  triggerIcon = ArrowDownWideNarrow,
  ...props
}: SortProps) {
  const [open, setOpen] = React.useState(false);
  const triggerIconNode = React.useMemo(() => {
    return renderGeckoIcon(resolveFilterIcon(triggerIcon), {
      "aria-hidden": true,
    });
  }, [triggerIcon]);

  return (
    <div className={cn("flex items-center gap-2", className)} {...props}>
      <DropdownMenu open={open} onOpenChange={setOpen}>
        <DropdownMenuTrigger
          render={
            trigger === "icon" ? (
              <Button
                variant="outline"
                size="icon-sm"
                aria-label={triggerLabel}
                disabled={options.length === 0}
              >
                {triggerIconNode}
              </Button>
            ) : (
              <Button
                variant="outline"
                size="sm"
                disabled={options.length === 0}
              >
                {triggerIconNode}
                {triggerLabel}
              </Button>
            )
          }
        />
        <DropdownMenuContent
          align="start"
          className={cn("min-w-[220px]", filterOptionsMenuClassName)}
        >
          <DropdownMenuRadioGroup
            value={value}
            onValueChange={(next) => {
              onValueChange(next);
              setOpen(false);
            }}
          >
            {options.map((option) => (
              <DropdownMenuRadioItem key={option.value} value={option.value}>
                <FilterMenuLabel>{option.label}</FilterMenuLabel>
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
});

export type DateRangeFilterPreset = {
  id: string;
  label: string;
  /**
   * Create a date range relative to `now`.
   * Use `from`/`to` in the local timezone (DatePicker uses local dates).
   */
  getRange: (now: Date) => DateRange;
};

function ordinalSuffix(n: number) {
  const mod100 = n % 100;
  if (mod100 >= 11 && mod100 <= 13) return "th";
  const mod10 = n % 10;
  if (mod10 === 1) return "st";
  if (mod10 === 2) return "nd";
  if (mod10 === 3) return "rd";
  return "th";
}

function formatDateForLabel(d: Date) {
  const day = d.getDate();
  const suffix = ordinalSuffix(day);
  const month = d.toLocaleString(undefined, { month: "long" });
  const year = d.getFullYear();
  return `${day}${suffix} ${month} ${year}`;
}

function formatRangeForLabel(range: DateRange) {
  const { from, to } = range;
  if (!from) return "";
  if (!to) return formatDateForLabel(from);
  return `${formatDateForLabel(from)} – ${formatDateForLabel(to)}`;
}

export type DateRangeFilterProps = Omit<
  React.ComponentProps<"div">,
  "onChange"
> & {
  /**
   * When nothing is selected, the trigger shows this label.
   * @default "Filter by date"
   */
  triggerLabel?: string;
  /**
   * Label for the Custom submenu trigger.
   * @default "Custom"
   */
  customLabel?: string;
  /** Label for committing the draft custom range. */
  applyLabel?: string;
  /**
   * Preset list shown above the separator.
   * @default: Past 24 hours / Past 7 days / Past 4 weeks / Past 3 months
   */
  presets?: readonly DateRangeFilterPreset[];
  /**
   * Controlled selected range.
   * When undefined, the trigger shows `triggerLabel`.
   */
  value?: DateRange | undefined;
  /**
   * Called when a preset, Apply date range, or clear action is selected.
   */
  onChange?: (range: DateRange | undefined) => void;
  /**
   * Closes the popover after a preset is selected. Apply always closes it.
   */
  closeOnSelect?: boolean;
  allowOpenEnded?: boolean;
  dateBasis?: "local" | "utc";
  min?: Date;
  max?: Date;
  locale?: React.ComponentProps<typeof Calendar>["locale"];
  formatRange?: (range: DateRange) => string;
  labels?: {
    from?: string;
    to?: string;
    clear?: string;
    presets?: Readonly<Record<string, string>>;
  };
};

export type DateRangeEditorProps = Pick<
  DateRangeFilterProps,
  | "value"
  | "applyLabel"
  | "allowOpenEnded"
  | "dateBasis"
  | "min"
  | "max"
  | "locale"
  | "labels"
> & { onApply: (range: DateRange) => void };

function dateInputValue(date: Date | undefined, basis: "local" | "utc") {
  if (!date) return "";
  const year = basis === "utc" ? date.getUTCFullYear() : date.getFullYear();
  const month = basis === "utc" ? date.getUTCMonth() : date.getMonth();
  const day = basis === "utc" ? date.getUTCDate() : date.getDate();

  return [
    String(year).padStart(4, "0"),
    String(month + 1).padStart(2, "0"),
    String(day).padStart(2, "0"),
  ].join("-");
}

function dateWithinBounds(
  date: Date | undefined,
  min: Date | undefined,
  max: Date | undefined,
  basis: "local" | "utc",
) {
  if (!date) return true;
  const day = dateInputValue(date, basis);
  return (
    (!min || day >= dateInputValue(min, basis)) &&
    (!max || day <= dateInputValue(max, basis))
  );
}

function calendarDate(date: Date | undefined, basis: "local" | "utc") {
  if (!date || basis === "local") return date;
  return new Date(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
}

function rangeDate(date: Date | undefined, basis: "local" | "utc") {
  if (!date || basis === "local") return date;
  return new Date(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()),
  );
}

export function DateRangeEditor({
  value,
  onApply,
  applyLabel = "Apply date range",
  allowOpenEnded = false,
  dateBasis = "local",
  min,
  max,
  locale,
  labels,
}: DateRangeEditorProps) {
  const [draft, setDraft] = React.useState(value);
  const [month, setMonth] = React.useState(() => {
    const today = new Date();
    return (
      calendarDate(
        value?.from ??
          value?.to ??
          (dateWithinBounds(today, min, max, dateBasis) ? today : (min ?? max)),
        dateBasis,
      ) ?? today
    );
  });
  const inputId = React.useId();
  const from = draft?.from;
  const to = draft?.to;
  const canApply =
    (allowOpenEnded ? Boolean(from || to) : Boolean(from && to)) &&
    dateWithinBounds(from, min, max, dateBasis) &&
    dateWithinBounds(to, min, max, dateBasis) &&
    (!from ||
      !to ||
      dateInputValue(from, dateBasis) <= dateInputValue(to, dateBasis));

  return (
    <>
      {allowOpenEnded && (
        <div className="grid grid-cols-2 gap-3 border-b border-border p-3">
          {(["from", "to"] as const).map((edge) => (
            <div key={edge} className="grid gap-1.5">
              <label htmlFor={`${inputId}-${edge}`} className="text-sm">
                {edge === "from"
                  ? (labels?.from ?? "From")
                  : (labels?.to ?? "To")}
              </label>
              <Input
                id={`${inputId}-${edge}`}
                type="date"
                size="sm"
                min={dateInputValue(min, dateBasis) || undefined}
                max={dateInputValue(max, dateBasis) || undefined}
                value={dateInputValue(draft?.[edge], dateBasis)}
                onInput={(event) => {
                  if (event.currentTarget.validity.badInput) return;
                  const value = event.currentTarget.value;
                  const date = value
                    ? new Date(
                        `${value}T00:00:00${dateBasis === "utc" ? "Z" : ""}`,
                      )
                    : undefined;
                  setDraft((current) => ({
                    from: current?.from,
                    to: current?.to,
                    [edge]: date,
                  }));
                  if (date && dateWithinBounds(date, min, max, dateBasis)) {
                    setMonth(calendarDate(date, dateBasis) ?? date);
                  }
                }}
              />
            </div>
          ))}
        </div>
      )}
      <Calendar
        mode="range"
        numberOfMonths={2}
        locale={locale}
        month={month}
        onMonthChange={setMonth}
        disabled={[
          ...(min ? [{ before: calendarDate(min, dateBasis) ?? min }] : []),
          ...(max ? [{ after: calendarDate(max, dateBasis) ?? max }] : []),
        ]}
        selected={
          draft && {
            from: calendarDate(from, dateBasis),
            to: calendarDate(to, dateBasis),
          }
        }
        onSelect={(range) =>
          setDraft(
            range && {
              from: rangeDate(range.from, dateBasis),
              to: rangeDate(range.to, dateBasis),
            },
          )
        }
      />
      <PopoverFooter className="border-t border-border p-3">
        <Button
          type="button"
          size="sm"
          disabled={!canApply}
          onClick={() => {
            if (canApply && draft) onApply(draft);
          }}
        >
          {applyLabel}
        </Button>
      </PopoverFooter>
    </>
  );
}

export const DateRangeFilter = /* @__PURE__ */ withRef(
  function DateRangeFilter({
    className,
    triggerLabel = "Filter by date",
    customLabel = "Custom",
    applyLabel = "Apply date range",
    presets,
    value,
    onChange,
    closeOnSelect = true,
    allowOpenEnded = false,
    dateBasis = "local",
    min,
    max,
    locale,
    formatRange,
    labels,
    ...props
  }: DateRangeFilterProps) {
    const resolvedPresets = React.useMemo<readonly DateRangeFilterPreset[]>(
      () =>
        presets ?? [
          {
            id: "last-24-hours",
            label: "Past 24 hours",
            getRange: (now) => ({
              from: new Date(now.getTime() - 24 * 60 * 60 * 1000),
              to: now,
            }),
          },
          {
            id: "last-7-days",
            label: "Past 7 days",
            getRange: (now) => ({
              from: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000),
              to: now,
            }),
          },
          {
            id: "last-4-weeks",
            label: "Past 4 weeks",
            getRange: (now) => ({
              from: new Date(now.getTime() - 28 * 24 * 60 * 60 * 1000),
              to: now,
            }),
          },
          {
            id: "last-3-months",
            label: "Past 3 months",
            getRange: (now) => ({
              from:
                dateBasis === "utc"
                  ? new Date(
                      Date.UTC(
                        now.getUTCFullYear(),
                        now.getUTCMonth() - 3,
                        now.getUTCDate(),
                        now.getUTCHours(),
                        now.getUTCMinutes(),
                      ),
                    )
                  : new Date(
                      now.getFullYear(),
                      now.getMonth() - 3,
                      now.getDate(),
                      now.getHours(),
                      now.getMinutes(),
                    ),
              to: now,
            }),
          },
        ],
      [dateBasis, presets],
    );

    const [selectedPreset, setSelectedPreset] = React.useState<{
      id: string;
      range: DateRange;
    } | null>(null);

    const selectedPresetMatchesValue =
      Boolean(selectedPreset?.range.from && selectedPreset.range.to) &&
      selectedPreset?.range.from?.getTime() === value?.from?.getTime() &&
      selectedPreset?.range.to?.getTime() === value?.to?.getTime();

    const resolvedTriggerLabel = React.useMemo(() => {
      if (
        !value ||
        (allowOpenEnded ? !value.from && !value.to : !value.from || !value.to)
      )
        return triggerLabel;

      const preset = selectedPresetMatchesValue
        ? resolvedPresets.find((item) => item.id === selectedPreset?.id)
        : undefined;
      if (preset) return labels?.presets?.[preset.id] ?? preset.label;
      if (formatRange) return formatRange(value);

      const from = calendarDate(value.from, dateBasis);
      const to = calendarDate(value.to, dateBasis);
      if (!from && to) return `Until ${formatDateForLabel(to)}`;
      return formatRangeForLabel({ from, to });
    }, [
      allowOpenEnded,
      dateBasis,
      formatRange,
      labels,
      resolvedPresets,
      selectedPreset?.id,
      selectedPresetMatchesValue,
      triggerLabel,
      value,
    ]);

    const handlePresetSelect = React.useCallback(
      (presetId: string) => {
        const preset = resolvedPresets.find((p) => p.id === presetId);
        if (!preset) return;
        const range = preset.getRange(new Date());
        setSelectedPreset({ id: presetId, range });
        onChange?.(range);
      },
      [onChange, resolvedPresets],
    );

    const [open, setOpen] = React.useState(false);
    const [showCustom, setShowCustom] = React.useState(false);
    const applyCustomRange = (range: DateRange) => {
      setSelectedPreset(null);
      onChange?.(range);
      setOpen(false);
      setShowCustom(false);
    };

    const clearRange = () => {
      setSelectedPreset(null);
      onChange?.(undefined);
      setOpen(false);
    };

    return (
      <div
        className={cn("flex flex-wrap items-center gap-2", className)}
        {...props}
      >
        <Popover
          open={open}
          onOpenChange={(nextOpen) => {
            setShowCustom(false);
            setOpen(nextOpen);
          }}
        >
          <PopoverTrigger
            render={
              <Button variant="outline" size="sm" className="gap-2">
                <HugeiconsIcon
                  icon={ListFilterPlus}
                  aria-hidden="true"
                  className="size-4"
                />
                {resolvedTriggerLabel}
              </Button>
            }
          />
          <PopoverContent
            align="start"
            className="w-auto gap-0 overflow-hidden p-0"
          >
            <div
              data-slot="date-range-filter-options"
              className="flex min-w-52 flex-col p-1"
            >
              {resolvedPresets.map((preset) => {
                const range =
                  min || max ? preset.getRange(new Date()) : undefined;
                const unavailable =
                  range &&
                  (!dateWithinBounds(range.from, min, max, dateBasis) ||
                    !dateWithinBounds(range.to, min, max, dateBasis));
                const isSelected =
                  selectedPresetMatchesValue &&
                  selectedPreset?.id === preset.id;

                return (
                  <button
                    key={preset.id}
                    type="button"
                    data-slot="date-range-filter-option"
                    className={cn(
                      menuSelectionItemClassName,
                      "w-full text-start hover:bg-accent hover:text-accent-foreground",
                    )}
                    aria-pressed={isSelected}
                    disabled={unavailable}
                    onClick={() => {
                      handlePresetSelect(preset.id);
                      if (closeOnSelect) setOpen(false);
                    }}
                  >
                    {labels?.presets?.[preset.id] ?? preset.label}
                    {isSelected && (
                      <span className="pointer-events-none absolute end-2 flex items-center justify-center">
                        <HugeiconsIcon
                          icon={Check}
                          className="size-4"
                          aria-hidden="true"
                        />
                      </span>
                    )}
                  </button>
                );
              })}
              {resolvedPresets.length > 0 && <DropdownMenuSeparator />}
              <Popover open={showCustom} onOpenChange={setShowCustom}>
                <PopoverTrigger
                  render={
                    <button
                      type="button"
                      data-slot="date-range-filter-option"
                      className={cn(
                        menuSelectionItemClassName,
                        "w-full text-start hover:bg-accent hover:text-accent-foreground",
                      )}
                    >
                      {customLabel}
                      <HugeiconsIcon
                        icon={ChevronRightIcon}
                        className="absolute end-2 size-4 rtl:rotate-180"
                        aria-hidden="true"
                      />
                    </button>
                  }
                />
                <PopoverContent
                  side="inline-end"
                  align="start"
                  className="w-auto gap-0 p-0"
                >
                  <PopoverTitle className="sr-only">{customLabel}</PopoverTitle>
                  {showCustom && (
                    <DateRangeEditor
                      value={value}
                      onApply={applyCustomRange}
                      applyLabel={applyLabel}
                      allowOpenEnded={allowOpenEnded}
                      dateBasis={dateBasis}
                      min={min}
                      max={max}
                      locale={locale}
                      labels={labels}
                    />
                  )}
                </PopoverContent>
              </Popover>
              {(value?.from || (allowOpenEnded && value?.to)) && (
                <>
                  <DropdownMenuSeparator />
                  <button
                    type="button"
                    data-slot="date-range-filter-clear"
                    className={cn(
                      menuSelectionItemClassName,
                      "w-full text-start text-destructive hover:bg-destructive/10 hover:text-destructive focus:bg-destructive/10 focus:text-destructive focus:**:text-destructive dark:hover:bg-destructive-muted dark:focus:bg-destructive-muted",
                    )}
                    onClick={clearRange}
                  >
                    <HugeiconsIcon
                      icon={X}
                      className="size-4"
                      aria-hidden="true"
                    />
                    {labels?.clear ?? "Clear date filter"}
                  </button>
                </>
              )}
            </div>
          </PopoverContent>
        </Popover>
      </div>
    );
  },
);
