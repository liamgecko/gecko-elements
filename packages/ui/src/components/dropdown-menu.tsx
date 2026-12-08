"use client";
import { withRef } from "@geckolabs/elements/lib/with-ref";

import {
  switchTrackClasses,
  switchThumbClasses,
} from "@geckolabs/elements/lib/switch-styles";

import * as React from "react";
import { Menu as MenuPrimitive } from "@base-ui/react/menu";

import { cn } from "@geckolabs/elements/lib/utils";
import { menuSelectionItemClassName } from "@geckolabs/elements/lib/menu-item-styles";
import { Button } from "@geckolabs/elements/components/button";
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from "@geckolabs/elements/components/tooltip";
import type { IconSvgElement } from "@geckolabs/elements/lib/icon";
import CheckIcon from "@hugeicons/core-free-icons/CheckIcon";
import ChevronRightIcon from "@hugeicons/core-free-icons/ChevronRightIcon";
import SearchIcon from "@hugeicons/core-free-icons/Search01Icon";
import XIcon from "@hugeicons/core-free-icons/XIcon";
import { HugeiconsIcon } from "@geckolabs/elements/lib/icon";

type DropdownMenuSearchProps = {
  searchValue?: string;
  onSearchChange?: (query: string) => void;
  filterSearchResults?: boolean;
};

type DropdownMenuSearchContextValue = {
  query: string;
  inputValue: string;
  setQuery: (value: string) => void;
};

const DropdownMenuSearchContext =
  React.createContext<DropdownMenuSearchContextValue | null>(null);

function useDropdownMenuSearch() {
  return React.useContext(DropdownMenuSearchContext);
}

type DropdownMenuConfigContextValue = {
  searchable?: boolean;
  searchLabel?: string;
  searchPlaceholder?: string;
};

const DropdownMenuConfigContext =
  React.createContext<DropdownMenuConfigContextValue>({});

function useDropdownMenuConfig() {
  return React.useContext(DropdownMenuConfigContext);
}

function useMenuSearch({
  searchValue,
  onSearchChange,
  filterSearchResults = true,
}: DropdownMenuSearchProps) {
  const [internalQuery, setInternalQuery] = React.useState("");
  const inputValue = searchValue ?? internalQuery;
  const setQuery = React.useCallback(
    (value: string) => {
      if (searchValue === undefined) setInternalQuery(value);
      onSearchChange?.(value);
    },
    [searchValue, onSearchChange],
  );

  const context = React.useMemo(
    () => ({
      query: filterSearchResults ? inputValue : "",
      inputValue,
      setQuery,
    }),
    [filterSearchResults, inputValue, setQuery],
  );

  return { context, reset: () => setInternalQuery("") };
}

function DropdownMenu({
  searchable = false,
  searchLabel,
  searchPlaceholder = "Search...",
  onOpenChange,
  searchValue,
  onSearchChange,
  filterSearchResults,
  ...props
}: MenuPrimitive.Root.Props &
  DropdownMenuSearchProps & {
    searchable?: boolean;
    searchLabel?: string;
    searchPlaceholder?: string;
  }) {
  const { context, reset } = useMenuSearch({
    searchValue,
    onSearchChange,
    filterSearchResults,
  });

  const configValue = React.useMemo(
    () => ({ searchable, searchLabel, searchPlaceholder }),
    [searchable, searchLabel, searchPlaceholder],
  );

  return (
    <DropdownMenuConfigContext.Provider value={configValue}>
      <DropdownMenuSearchContext.Provider value={context}>
        <MenuPrimitive.Root
          data-slot="dropdown-menu"
          onOpenChange={(open, eventDetails) => {
            onOpenChange?.(open, eventDetails);
            if (!open && !eventDetails.isCanceled && searchValue === undefined)
              reset();
          }}
          {...props}
        />
      </DropdownMenuSearchContext.Provider>
    </DropdownMenuConfigContext.Provider>
  );
}

const DropdownMenuPortal = /* @__PURE__ */ withRef(function DropdownMenuPortal({
  ...props
}: MenuPrimitive.Portal.Props) {
  return <MenuPrimitive.Portal data-slot="dropdown-menu-portal" {...props} />;
});

const DropdownMenuTrigger = /* @__PURE__ */ withRef(
  function DropdownMenuTrigger({ ...props }: MenuPrimitive.Trigger.Props) {
    return (
      <MenuPrimitive.Trigger data-slot="dropdown-menu-trigger" {...props} />
    );
  },
);

const DropdownMenuContent = /* @__PURE__ */ withRef(
  function DropdownMenuContent({
    align = "start",
    alignOffset = 0,
    side = "bottom",
    sideOffset = 4,
    className,
    children,
    searchable: searchableProp,
    ...props
  }: MenuPrimitive.Popup.Props &
    Pick<
      MenuPrimitive.Positioner.Props,
      "align" | "alignOffset" | "side" | "sideOffset"
    > & {
      searchable?: boolean;
    }) {
    const config = useDropdownMenuConfig();
    const searchable = searchableProp ?? config.searchable ?? false;

    const content = searchable ? (
      <>
        <DropdownMenuSearch
          aria-label={config.searchLabel ?? config.searchPlaceholder}
          placeholder={config.searchPlaceholder}
          autoFocus
        />
        <div className="group/dropdown-menu-results p-1">{children}</div>
      </>
    ) : (
      children
    );

    return (
      <MenuPrimitive.Portal>
        <MenuPrimitive.Positioner
          className="isolate z-50 outline-none"
          align={align}
          alignOffset={alignOffset}
          side={side}
          sideOffset={sideOffset}
        >
          <MenuPrimitive.Popup
            data-slot="dropdown-menu-content"
            className={cn(
              "data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 data-closed:zoom-out-95 data-open:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 ring-overlay-border bg-popover text-popover-foreground min-w-32 w-max rounded-md shadow-md ring-1 duration-100 data-[side=inline-start]:slide-in-from-end-2 data-[side=inline-end]:slide-in-from-start-2 z-50 max-h-(--available-height) origin-(--transform-origin) overflow-x-hidden overflow-y-auto outline-none data-closed:overflow-hidden transition-none motion-reduce:animate-none",
              searchable && "min-w-(--anchor-width)",
              searchable ? "p-0" : "p-1",
              className,
            )}
            {...props}
          >
            {content}
          </MenuPrimitive.Popup>
        </MenuPrimitive.Positioner>
      </MenuPrimitive.Portal>
    );
  },
);

const DropdownMenuGroup = /* @__PURE__ */ withRef(function DropdownMenuGroup({
  className,
  ...props
}: MenuPrimitive.Group.Props) {
  const search = useDropdownMenuSearch();

  return (
    <MenuPrimitive.Group
      data-slot="dropdown-menu-group"
      className={cn(
        search?.query.trim() && "not-has-data-[search-visible]:hidden",
        className,
      )}
      {...props}
    />
  );
});

function getItemText(children: React.ReactNode): string {
  return React.Children.toArray(children)
    .map((child) => {
      if (typeof child === "string" || typeof child === "number") {
        return String(child);
      }
      if (React.isValidElement(child)) {
        const element = child as React.ReactElement<{
          children?: React.ReactNode;
        }>;
        if (element.props.children != null) {
          return getItemText(element.props.children);
        }
      }
      return "";
    })
    .join(" ");
}

const DropdownMenuLabel = /* @__PURE__ */ withRef(function DropdownMenuLabel({
  className,
  inset,
  ...props
}: MenuPrimitive.GroupLabel.Props & {
  inset?: boolean;
}) {
  return (
    <MenuPrimitive.GroupLabel
      data-slot="dropdown-menu-label"
      data-inset={inset}
      className={cn(
        "text-muted-foreground px-2 py-1.5 text-2xs font-medium data-inset:ps-8",
        className,
      )}
      {...props}
    />
  );
});

function DropdownMenuItemRow({
  actions,
  children,
  selection = false,
  hidden,
}: {
  actions?: React.ReactNode;
  children: React.ReactNode;
  selection?: boolean;
  hidden: boolean;
}) {
  if (actions == null) return children;

  return (
    <div
      data-slot="dropdown-menu-item-row"
      className={cn(
        "group/dropdown-menu-item-row relative flex items-center rounded-sm hover:bg-accent hover:text-accent-foreground focus-within:bg-accent focus-within:text-accent-foreground",
        // A 24px indicator, 2px gap and 4px inset always participate in intrinsic sizing.
        selection && "pe-7.5",
      )}
      style={hidden ? { display: "none" } : undefined}
    >
      {children}
      <div
        data-slot="dropdown-menu-item-actions"
        className={cn(
          "relative z-10 flex shrink-0 items-center gap-0.5 opacity-0 pointer-events-none group-hover/dropdown-menu-item-row:opacity-100 group-hover/dropdown-menu-item-row:pointer-events-auto group-focus-within/dropdown-menu-item-row:opacity-100 group-focus-within/dropdown-menu-item-row:pointer-events-auto",
          // Reclaim the indicator visually on unchecked rows without changing menu width.
          selection
            ? "group-has-[[aria-checked=false]]/dropdown-menu-item-row:translate-x-6.5 rtl:group-has-[[aria-checked=false]]/dropdown-menu-item-row:-translate-x-6.5"
            : "pe-1",
        )}
      >
        {actions}
      </div>
    </div>
  );
}

const DropdownMenuItemAction = /* @__PURE__ */ withRef(
  function DropdownMenuItemAction({
    className,
    label,
    icon,
    tooltip = label,
    closeOnClick = false,
    variant = "default",
    ...props
  }: Omit<
    MenuPrimitive.Item.Props,
    "children" | "render" | "nativeButton" | "label"
  > & {
    label: string;
    icon: IconSvgElement;
    tooltip?: React.ReactNode;
    variant?: "default" | "destructive";
  }) {
    return (
      <Tooltip disabled={!tooltip}>
        <MenuPrimitive.Item
          {...props}
          data-slot="dropdown-menu-item-action"
          data-variant={variant}
          className={className}
          nativeButton
          label={label}
          aria-label={label}
          closeOnClick={closeOnClick}
          render={
            <TooltipTrigger
              render={
                <Button
                  variant={
                    variant === "destructive" ? "ghost-destructive" : "ghost"
                  }
                  size="icon-xs"
                />
              }
            />
          }
        >
          <HugeiconsIcon icon={icon} aria-hidden="true" />
        </MenuPrimitive.Item>
        {tooltip && <TooltipContent>{tooltip}</TooltipContent>}
      </Tooltip>
    );
  },
);

const DropdownMenuItem = /* @__PURE__ */ withRef(function DropdownMenuItem({
  className,
  inset,
  variant = "default",
  unread = false,
  unreadLabel = "New updates",
  children,
  actions,
  searchValue,
  searchable = true,
  style,
  ...props
}: MenuPrimitive.Item.Props & {
  inset?: boolean;
  unread?: boolean;
  unreadLabel?: string;
  variant?: "default" | "destructive";
  actions?: React.ReactNode;
  searchValue?: string;
  searchable?: boolean;
}) {
  const search = useDropdownMenuSearch();
  const query = search?.query.toLowerCase().trim();
  const text = React.useMemo(
    () => String(searchValue ?? getItemText(children)).toLowerCase(),
    [searchValue, children],
  );
  const isHidden = searchable && query ? !text.includes(query) : false;

  return (
    <DropdownMenuItemRow actions={actions} selection={false} hidden={isHidden}>
      <MenuPrimitive.Item
        data-slot="dropdown-menu-item"
        data-search-visible={search && searchable && !isHidden ? "" : undefined}
        data-inset={inset}
        data-variant={variant}
        className={cn(
          "focus:bg-accent focus:text-accent-foreground data-[variant=destructive]:text-destructive data-[variant=destructive]:focus:bg-destructive/10 dark:data-[variant=destructive]:focus:bg-destructive-muted data-[variant=destructive]:focus:text-destructive data-[variant=destructive]:*:[svg]:text-destructive not-data-[variant=destructive]:focus:**:text-accent-foreground gap-2 rounded-sm px-2 py-1.5 text-sm whitespace-nowrap data-inset:ps-8 [&_svg:not([class*='size-'])]:size-4 group/dropdown-menu-item relative flex items-center outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-75 [&_svg]:pointer-events-none [&_svg]:shrink-0 cursor-pointer",
          actions != null &&
            "static min-w-0 flex-1 before:absolute before:inset-0 before:rounded-sm",
          className,
        )}
        style={isHidden ? { ...style, display: "none" } : style}
        {...props}
      >
        {children}
        {unread && (
          <>
            <span
              data-slot="dropdown-menu-unread-indicator"
              aria-hidden="true"
              className="ms-auto size-2 shrink-0 rounded-full bg-notification"
            />
            <span className="sr-only">{unreadLabel}</span>
          </>
        )}
      </MenuPrimitive.Item>
    </DropdownMenuItemRow>
  );
});

function DropdownMenuSub({ ...props }: MenuPrimitive.SubmenuRoot.Props) {
  return <MenuPrimitive.SubmenuRoot data-slot="dropdown-menu-sub" {...props} />;
}

const DropdownMenuSubTrigger = /* @__PURE__ */ withRef(
  function DropdownMenuSubTrigger({
    className,
    inset,
    children,
    ...props
  }: MenuPrimitive.SubmenuTrigger.Props & {
    inset?: boolean;
  }) {
    return (
      <MenuPrimitive.SubmenuTrigger
        data-slot="dropdown-menu-sub-trigger"
        data-inset={inset}
        className={cn(
          "focus:bg-accent focus:text-accent-foreground data-open:bg-accent data-open:text-accent-foreground not-data-[variant=destructive]:focus:**:text-accent-foreground gap-2 rounded-sm px-2 py-1.5 text-sm data-inset:ps-8 [&_svg:not([class*='size-'])]:size-4 data-popup-open:bg-accent data-popup-open:text-accent-foreground flex cursor-pointer items-center outline-hidden select-none [&_svg]:pointer-events-none [&_svg]:shrink-0",
          className,
        )}
        {...props}
      >
        {children}
        <HugeiconsIcon
          icon={ChevronRightIcon}
          className="rtl:rotate-180 ms-auto"
          aria-hidden="true"
        />
      </MenuPrimitive.SubmenuTrigger>
    );
  },
);

const DropdownMenuSubContent = /* @__PURE__ */ withRef(
  function DropdownMenuSubContent({
    align = "start",
    alignOffset = -3,
    side = "inline-end",
    sideOffset = 0,
    className,
    searchable = false,
    searchLabel,
    searchPlaceholder = "Search...",
    searchValue,
    onSearchChange,
    filterSearchResults,
    children,
    ...props
  }: React.ComponentProps<typeof DropdownMenuContent> &
    DropdownMenuSearchProps & {
      searchable?: boolean;
      searchLabel?: string;
      searchPlaceholder?: string;
    }) {
    const { context } = useMenuSearch({
      searchValue,
      onSearchChange,
      filterSearchResults,
    });

    const inner = searchable ? (
      <DropdownMenuSearchContext.Provider value={context}>
        <DropdownMenuSearch
          aria-label={searchLabel ?? searchPlaceholder}
          placeholder={searchPlaceholder}
          autoFocus
        />
        <div className="group/dropdown-menu-results p-1">{children}</div>
      </DropdownMenuSearchContext.Provider>
    ) : (
      children
    );

    return (
      <DropdownMenuContent
        data-slot="dropdown-menu-sub-content"
        searchable={false}
        className={cn(
          "data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 data-closed:zoom-out-95 data-open:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 ring-overlay-border bg-popover text-popover-foreground min-w-[96px] w-max rounded-md shadow-lg ring-1 duration-100",
          searchable && "min-w-(--anchor-width)",
          searchable ? "p-0" : "p-1",
          className,
        )}
        align={align}
        alignOffset={alignOffset}
        side={side}
        sideOffset={sideOffset}
        {...props}
      >
        {inner}
      </DropdownMenuContent>
    );
  },
);

const DropdownMenuCheckboxItem = /* @__PURE__ */ withRef(
  function DropdownMenuCheckboxItem({
    className,
    children,
    actions,
    checked,
    inset,
    searchValue,
    style,
    ...props
  }: MenuPrimitive.CheckboxItem.Props & {
    inset?: boolean;
    actions?: React.ReactNode;
    searchValue?: string;
  }) {
    const search = useDropdownMenuSearch();
    const query = search?.query.toLowerCase().trim();
    const text = React.useMemo(
      () => String(searchValue ?? getItemText(children)).toLowerCase(),
      [searchValue, children],
    );
    const isHidden = query ? !text.includes(query) : false;

    return (
      <DropdownMenuItemRow actions={actions} selection={true} hidden={isHidden}>
        <MenuPrimitive.CheckboxItem
          data-slot="dropdown-menu-checkbox-item"
          data-search-visible={search && !isHidden ? "" : undefined}
          data-inset={inset}
          className={cn(
            "group/dropdown-menu-checkbox-item",
            menuSelectionItemClassName,
            actions != null &&
              "static min-w-0 flex-1 pe-2 before:absolute before:inset-0 before:rounded-sm",
            className,
          )}
          checked={checked}
          style={isHidden ? { ...style, display: "none" } : style}
          {...props}
        >
          <span
            className={
              actions != null
                ? "absolute end-1 flex size-6 items-center justify-center pointer-events-none"
                : "absolute end-2 flex items-center justify-center pointer-events-none"
            }
            data-slot="dropdown-menu-checkbox-item-indicator"
          >
            <MenuPrimitive.CheckboxItemIndicator>
              <HugeiconsIcon
                icon={CheckIcon}
                className={
                  actions != null
                    ? "size-4 group-hover/dropdown-menu-item-row:hidden group-focus-within/dropdown-menu-item-row:hidden"
                    : "group-hover/dropdown-menu-checkbox-item:hidden group-focus-visible/dropdown-menu-checkbox-item:hidden"
                }
                aria-hidden="true"
              />
              <HugeiconsIcon
                icon={XIcon}
                className={
                  actions != null
                    ? "size-4 hidden group-hover/dropdown-menu-item-row:block group-focus-within/dropdown-menu-item-row:block"
                    : "hidden group-hover/dropdown-menu-checkbox-item:block group-focus-visible/dropdown-menu-checkbox-item:block"
                }
                aria-hidden="true"
              />
            </MenuPrimitive.CheckboxItemIndicator>
          </span>
          {children}
        </MenuPrimitive.CheckboxItem>
      </DropdownMenuItemRow>
    );
  },
);

const DropdownMenuSwitchItem = /* @__PURE__ */ withRef(
  function DropdownMenuSwitchItem({
    className,
    children,
    searchValue,
    style,
    closeOnClick = false,
    ...props
  }: Omit<MenuPrimitive.CheckboxItem.Props, "render"> & {
    searchValue?: string;
  }) {
    const search = useDropdownMenuSearch();
    const query = search?.query.toLowerCase().trim();
    const text = React.useMemo(
      () => String(searchValue ?? getItemText(children)).toLowerCase(),
      [searchValue, children],
    );
    const isHidden = query ? !text.includes(query) : false;
    return (
      <MenuPrimitive.CheckboxItem
        data-slot="dropdown-menu-switch-item"
        data-search-visible={search && !isHidden ? "" : undefined}
        className={cn(
          "focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring/50 relative flex cursor-pointer items-center gap-2 rounded-sm px-2 py-1.5 text-sm whitespace-nowrap outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-75",
          className,
        )}
        style={isHidden ? { ...style, display: "none" } : style}
        closeOnClick={closeOnClick}
        {...props}
        render={(itemProps, state) => (
          <div {...itemProps}>
            <span
              aria-hidden="true"
              data-slot="dropdown-menu-switch-indicator"
              data-size="sm"
              data-checked={state.checked ? "" : undefined}
              data-unchecked={!state.checked ? "" : undefined}
              className={cn(switchTrackClasses, "pointer-events-none")}
            >
              <span
                data-checked={state.checked ? "" : undefined}
                data-unchecked={!state.checked ? "" : undefined}
                className={switchThumbClasses}
              />
            </span>
            {children}
          </div>
        )}
      />
    );
  },
);

const DropdownMenuRadioGroup = /* @__PURE__ */ withRef(
  function DropdownMenuRadioGroup({
    ...props
  }: MenuPrimitive.RadioGroup.Props) {
    return (
      <MenuPrimitive.RadioGroup
        data-slot="dropdown-menu-radio-group"
        {...props}
      />
    );
  },
);

const DropdownMenuRadioItem = /* @__PURE__ */ withRef(
  function DropdownMenuRadioItem({
    className,
    children,
    actions,
    inset,
    searchValue,
    style,
    ...props
  }: MenuPrimitive.RadioItem.Props & {
    inset?: boolean;
    actions?: React.ReactNode;
    searchValue?: string;
  }) {
    const search = useDropdownMenuSearch();
    const query = search?.query.toLowerCase().trim();
    const text = React.useMemo(
      () => String(searchValue ?? getItemText(children)).toLowerCase(),
      [searchValue, children],
    );
    const isHidden = query ? !text.includes(query) : false;

    return (
      <DropdownMenuItemRow actions={actions} selection={true} hidden={isHidden}>
        <MenuPrimitive.RadioItem
          data-slot="dropdown-menu-radio-item"
          data-search-visible={search && !isHidden ? "" : undefined}
          data-inset={inset}
          className={cn(
            "group/radio-item",
            menuSelectionItemClassName,
            actions != null &&
              "static min-w-0 flex-1 pe-2 before:absolute before:inset-0 before:rounded-sm",
            className,
          )}
          style={isHidden ? { ...style, display: "none" } : style}
          {...props}
        >
          <span
            className={
              actions != null
                ? "pointer-events-none absolute end-1 flex size-6 items-center justify-center"
                : "pointer-events-none absolute end-2 flex items-center justify-center"
            }
            data-slot="dropdown-menu-radio-item-indicator"
          >
            <MenuPrimitive.RadioItemIndicator>
              <HugeiconsIcon
                icon={CheckIcon}
                className="size-4"
                aria-hidden="true"
              />
            </MenuPrimitive.RadioItemIndicator>
          </span>
          {children}
        </MenuPrimitive.RadioItem>
      </DropdownMenuItemRow>
    );
  },
);

const DropdownMenuSeparator = /* @__PURE__ */ withRef(
  function DropdownMenuSeparator({
    className,
    style,
    ...props
  }: MenuPrimitive.Separator.Props) {
    const search = useDropdownMenuSearch();

    return (
      <MenuPrimitive.Separator
        data-slot="dropdown-menu-separator"
        className={cn("bg-border -mx-1 my-1 h-px", className)}
        style={search?.query.trim() ? { ...style, display: "none" } : style}
        {...props}
      />
    );
  },
);

const DropdownMenuShortcut = /* @__PURE__ */ withRef(
  function DropdownMenuShortcut({
    className,
    ...props
  }: React.ComponentProps<"span">) {
    return (
      <span
        data-slot="dropdown-menu-shortcut"
        className={cn(
          "text-muted-foreground group-focus/dropdown-menu-item:text-accent-foreground ms-auto text-2xs tracking-widest",
          className,
        )}
        {...props}
      />
    );
  },
);

function DropdownMenuSearch({
  className,
  placeholder = "Search...",
  autoFocus = true,
  "aria-label": ariaLabel,
  onChange,
  onKeyDown,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement>) {
  const search = useDropdownMenuSearch();

  if (!search) {
    return null;
  }

  return (
    <div
      data-slot="dropdown-menu-search"
      className={cn(
        "border-border text-muted-foreground grid grid-cols-[auto_1fr] items-center gap-2 border-b px-2 py-2",
        className,
      )}
    >
      <HugeiconsIcon
        icon={SearchIcon}
        className="size-4 shrink-0"
        aria-hidden="true"
      />
      <div className="grid">
        <span
          aria-hidden="true"
          className="invisible col-start-1 row-start-1 whitespace-pre text-sm"
        >
          {placeholder}
        </span>
        <input
          className="placeholder:text-muted-foreground/80 focus-visible:outline-none col-start-1 row-start-1 min-w-0 bg-transparent text-sm"
          value={search.inputValue}
          onChange={(event) => {
            search.setQuery(event.target.value);
            onChange?.(event);
          }}
          onKeyDown={(event) => {
            onKeyDown?.(event);
            if (event.defaultPrevented) return;

            if (event.key === "ArrowDown" || event.key === "ArrowUp") {
              const popup = event.currentTarget.closest(
                '[data-slot="dropdown-menu-content"], [data-slot="dropdown-menu-sub-content"]',
              );
              const items = Array.from(
                popup?.querySelectorAll<HTMLElement>(
                  '[role^="menuitem"]:not([data-disabled])',
                ) ?? [],
              ).filter((item) => item.offsetParent !== null);
              const item = event.key === "ArrowDown" ? items[0] : items.at(-1);

              if (item) {
                event.preventDefault();
                item.focus();
              }
            }

            if (event.key !== "Escape" && event.key !== "Tab") {
              event.stopPropagation();
            }
          }}
          placeholder={placeholder}
          aria-label={ariaLabel ?? placeholder}
          autoFocus={autoFocus}
          {...props}
        />
      </div>
    </div>
  );
}

const DropdownMenuEmpty = /* @__PURE__ */ withRef(function DropdownMenuEmpty({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const search = useDropdownMenuSearch();
  const show = search && search.query.trim().length > 0;

  if (!show) {
    return null;
  }

  return (
    <div
      data-slot="dropdown-menu-empty"
      className={cn(
        "text-muted-foreground w-full px-2 py-1.5 text-center text-sm group-has-data-[search-visible]/dropdown-menu-results:hidden",
        className,
      )}
      {...props}
    />
  );
});

export {
  DropdownMenu,
  DropdownMenuPortal,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuItem,
  DropdownMenuItemAction,
  DropdownMenuCheckboxItem,
  DropdownMenuSwitchItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSearch,
  DropdownMenuEmpty,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
};
