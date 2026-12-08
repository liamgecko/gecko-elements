"use client";

import * as React from "react";
import { Autocomplete } from "@base-ui/react/autocomplete";
import SearchIcon from "@hugeicons/core-free-icons/Search01Icon";
import XIcon from "@hugeicons/core-free-icons/XIcon";
import {
  HugeiconsIcon,
  renderGeckoIcon,
  type GeckoIcon,
} from "@geckolabs/elements/lib/icon";

import { cn } from "@geckolabs/elements/lib/utils";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@geckolabs/elements/components/input-group";

import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from "@geckolabs/elements/components/tooltip";

type SearchSize = "sm" | "md" | "lg";

const searchIconSizeMap = {
  sm: "size-3.5",
  md: "size-4",
  lg: "size-4.5",
} as const;

interface SearchInputProps extends Omit<
  React.ComponentProps<"input">,
  "size" | "value" | "defaultValue"
> {
  size?: SearchSize;
  showClear?: boolean;
  clearLabel?: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  onClear?: () => void;
}

export type SearchResult = {
  id: string;
  label: string;
  description?: React.ReactNode;
  icon?: GeckoIcon;
  disabled?: boolean;
};

export interface SearchProps extends SearchInputProps {
  /** Prepared results in application-defined order. For async results, pass [] from the first render. */
  items?: readonly SearchResult[];
  onResultSelect?: (result: SearchResult) => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  resultsLabel?: string;
  loading?: boolean;
  loadingMessage?: React.ReactNode;
  emptyMessage?: React.ReactNode;
  portalProps?: Pick<Autocomplete.Portal.Props, "container" | "keepMounted">;
  positionerProps?: Pick<
    Autocomplete.Positioner.Props,
    | "side"
    | "align"
    | "sideOffset"
    | "alignOffset"
    | "collisionBoundary"
    | "collisionPadding"
  >;
}

const SearchInput = React.forwardRef<
  HTMLInputElement,
  SearchInputProps & {
    renderInput?: (input: React.ReactElement) => React.ReactNode;
    renderGroup?: (group: React.ReactElement) => React.ReactNode;
  }
>((props, ref) => {
  const {
    className,
    renderInput,
    renderGroup,
    size = "md",
    showClear = false,
    clearLabel = "Clear search",
    value,
    defaultValue,
    onChange,
    onValueChange,
    onClear,
    disabled,
    readOnly,
    "aria-label": ariaLabel = "Search",
    ...rest
  } = props;

  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const mergedRef = React.useCallback(
    (node: HTMLInputElement | null) => {
      inputRef.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    },
    [ref],
  );

  const isControlled = value !== undefined;
  const [hasValueUncontrolled, setHasValueUncontrolled] = React.useState(() =>
    Boolean(defaultValue && String(defaultValue).length > 0),
  );

  const hasValue = isControlled
    ? Boolean(value != null && String(value).length > 0)
    : hasValueUncontrolled;

  const handleChange = React.useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      if (!isControlled) setHasValueUncontrolled(e.target.value.length > 0);
      onValueChange?.(e.currentTarget.value);
      onChange?.(e);
    },
    [isControlled, onChange, onValueChange],
  );

  const handleClear = React.useCallback(() => {
    if (disabled || readOnly) return;
    const input = inputRef.current;
    if (input) {
      const valueSetter = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      )?.set;

      if (valueSetter) valueSetter.call(input, "");
      else input.value = "";
      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.focus();
      onClear?.();
    }
  }, [disabled, readOnly, onClear]);

  const input = (
    <InputGroupInput
      ref={mergedRef}
      type="search"
      className="[&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-cancel-button]:[-webkit-appearance:none]"
      value={value}
      defaultValue={defaultValue}
      onChange={handleChange}
      disabled={disabled}
      readOnly={readOnly}
      aria-label={ariaLabel}
      {...rest}
    />
  );

  const group = (
    <InputGroup size={size} className={cn("w-full", className)}>
      {renderInput ? renderInput(input) : input}
      <InputGroupAddon align="inline-start">
        <HugeiconsIcon
          icon={SearchIcon}
          aria-hidden="true"
          className={searchIconSizeMap[size]}
        />
      </InputGroupAddon>
      {showClear && hasValue ? (
        <InputGroupAddon align="inline-end">
          <Tooltip>
            <TooltipTrigger
              render={
                <InputGroupButton
                  type="button"
                  className="min-h-6 min-w-6"
                  disabled={disabled || readOnly}
                  onClick={handleClear}
                  aria-label={clearLabel}
                />
              }
            >
              <HugeiconsIcon icon={XIcon} aria-hidden="true" />
            </TooltipTrigger>
            <TooltipContent>{clearLabel}</TooltipContent>
          </Tooltip>
        </InputGroupAddon>
      ) : null}
    </InputGroup>
  );
  return renderGroup ? renderGroup(group) : group;
});

SearchInput.displayName = "SearchInput";

const Search = React.forwardRef<HTMLInputElement, SearchProps>(
  (
    {
      items: results,
      onResultSelect,
      open,
      defaultOpen,
      onOpenChange,
      resultsLabel = "Search results",
      loading = false,
      loadingMessage = "Searching…",
      emptyMessage = "No results found.",
      portalProps,
      positionerProps,
      ...props
    },
    ref,
  ) => {
    if (results === undefined) return <SearchInput {...props} ref={ref} />;

    return (
      <SearchWithResults
        {...props}
        ref={ref}
        items={results}
        onResultSelect={onResultSelect}
        open={open}
        defaultOpen={defaultOpen}
        onOpenChange={onOpenChange}
        resultsLabel={resultsLabel}
        loading={loading}
        loadingMessage={loadingMessage}
        emptyMessage={emptyMessage}
        portalProps={portalProps}
        positionerProps={positionerProps}
      />
    );
  },
);

Search.displayName = "Search";

const SearchWithResults = React.forwardRef<HTMLInputElement, SearchProps>(
  (
    {
      items: results = [],
      onResultSelect,
      open,
      defaultOpen = false,
      onOpenChange,
      resultsLabel,
      loading,
      loadingMessage,
      emptyMessage,
      portalProps,
      positionerProps,
      value,
      defaultValue = "",
      onValueChange,
      disabled,
      readOnly,
      ...props
    },
    ref,
  ) => {
    const actionsRef = React.useRef<Autocomplete.Root.Actions>(null);
    const [internalValue, setInternalValue] = React.useState(defaultValue);
    const [internalOpen, setInternalOpen] = React.useState(defaultOpen);
    const query = value !== undefined ? value : internalValue;
    const isOpen = !(disabled || readOnly) && (open ?? internalOpen);
    const availableResults = loading ? [] : results;

    // The input and Clear button share one tab stop sequence outside the panel.
    // Unmount the positioned panel explicitly to avoid the Popup focus manager.
    React.useEffect(() => {
      if (!isOpen) actionsRef.current?.unmount();
    }, [isOpen]);

    const handleOpenChange = (nextOpen: boolean) => {
      const next = nextOpen && !disabled && !readOnly;
      if (open === undefined) setInternalOpen(next);
      onOpenChange?.(next);
    };

    const selectResult = (result: SearchResult | undefined) => {
      if (!isOpen || loading || !result || result.disabled) return;
      onResultSelect?.(result);
    };

    return (
      <Autocomplete.Root
        items={availableResults}
        actionsRef={actionsRef}
        mode="none"
        value={query}
        onValueChange={(nextValue, details) => {
          if (details.reason === "item-press") {
            // Base UI closes the panel after selection. Keep the typed query.
            details.cancel();
            selectResult(availableResults.find(({ id }) => id === nextValue));
            return;
          }
          if (value === undefined) setInternalValue(nextValue);
          onValueChange?.(nextValue);
        }}
        open={isOpen}
        onOpenChange={handleOpenChange}
        openOnInputClick
        disabled={disabled}
        readOnly={readOnly}
        itemToStringValue={(result) => result.id}
      >
        <SearchInput
          {...props}
          ref={ref}
          value={query}
          disabled={disabled}
          readOnly={readOnly}
          renderInput={(input) => <Autocomplete.Input render={input} />}
          renderGroup={(group) => (
            <Autocomplete.InputGroup
              render={group}
              onBlur={(event) => {
                if (
                  isOpen &&
                  !event.currentTarget.contains(event.relatedTarget)
                )
                  handleOpenChange(false);
              }}
            />
          )}
        />
        <Autocomplete.Portal {...portalProps}>
          <Autocomplete.Positioner
            side="bottom"
            align="start"
            sideOffset={4}
            {...positionerProps}
            className="isolate z-50"
          >
            <div
              data-slot="search-results"
              className="bg-popover text-popover-foreground ring-overlay-border w-(--anchor-width) max-w-(--available-width) max-h-(--available-height) overflow-hidden rounded-md shadow-md ring-1 outline-hidden"
            >
              <Autocomplete.List
                aria-label={resultsLabel}
                aria-busy={loading || undefined}
                className="max-h-[min(18rem,var(--available-height))] overflow-y-auto overscroll-contain p-1"
              >
                {(result: SearchResult) => (
                  <Autocomplete.Item
                    key={result.id}
                    value={result}
                    disabled={result.disabled}
                    data-slot="search-result"
                    onClick={(event) => {
                      // Base UI also dispatches this click for a highlighted item on Enter.
                      event.preventBaseUIHandler();
                      if (!isOpen || result.disabled) return;
                      handleOpenChange(false);
                      selectResult(result);
                    }}
                    className="data-highlighted:bg-accent data-highlighted:text-accent-foreground data-disabled:opacity-50 flex min-w-0 cursor-pointer items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-hidden"
                  >
                    {result.icon &&
                      renderGeckoIcon(result.icon, {
                        "aria-hidden": true,
                        className: "size-4 shrink-0",
                      })}
                    <span className="min-w-0">
                      <span className="block break-words">{result.label}</span>
                      {result.description != null && (
                        <span className="text-muted-foreground block break-words text-xs">
                          {result.description}
                        </span>
                      )}
                    </span>
                  </Autocomplete.Item>
                )}
              </Autocomplete.List>
              {(loading || availableResults.length === 0) && (
                <div
                  role="status"
                  className="text-muted-foreground px-3 py-2 text-sm"
                >
                  {loading ? loadingMessage : emptyMessage}
                </div>
              )}
            </div>
          </Autocomplete.Positioner>
        </Autocomplete.Portal>
      </Autocomplete.Root>
    );
  },
);

SearchWithResults.displayName = "SearchWithResults";

export { Search };
