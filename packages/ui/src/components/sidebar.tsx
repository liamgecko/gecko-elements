"use client";
import { withRef } from "@geckolabs/elements/lib/with-ref";

/* eslint-disable react-refresh/only-export-components -- Sidebar intentionally exports its context hook with its compound components. */

import * as React from "react";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cva, type VariantProps } from "class-variance-authority";

import { useIsMobile } from "@geckolabs/elements/hooks/use-mobile";
import { cn } from "@geckolabs/elements/lib/utils";
import { Button } from "@geckolabs/elements/components/button";
import { Input } from "@geckolabs/elements/components/input";
import { Separator } from "@geckolabs/elements/components/separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@geckolabs/elements/components/sheet";
import { Skeleton } from "@geckolabs/elements/components/skeleton";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@geckolabs/elements/components/tooltip";
import { Kbd } from "@geckolabs/elements/components/kbd";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@geckolabs/elements/components/dropdown-menu";
import ChevronRight from "@hugeicons/core-free-icons/ChevronRightIcon";
import EllipsisIcon from "@hugeicons/core-free-icons/EllipsisIcon";
import LayoutAlignLeft from "@hugeicons/core-free-icons/LayoutAlignLeftIcon";
import LayoutLeft from "@hugeicons/core-free-icons/LayoutLeftIcon";
import { HugeiconsIcon } from "@geckolabs/elements/lib/icon";

const SIDEBAR_COOKIE_NAME = "sidebar_state";
const SIDEBAR_COOKIE_MAX_AGE = 60 * 60 * 24 * 7;
const SIDEBAR_WIDTH = "16rem";
const SIDEBAR_WIDTH_MOBILE = "18rem";
const SIDEBAR_WIDTH_ICON = "3rem";
const SIDEBAR_KEYBOARD_SHORTCUT = "b";

type SidebarContextProps = {
  state: "expanded" | "collapsed";
  open: boolean;
  setOpen: (open: boolean) => void;
  openMobile: boolean;
  setOpenMobile: (open: boolean) => void;
  isMobile: boolean;
  desktopOnly: boolean;
  toggleSidebar: () => void;
};

const SidebarContext = React.createContext<SidebarContextProps | null>(null);
const SidebarSideContext = React.createContext<"left" | "right">("left");

function useSidebar() {
  const context = React.useContext(SidebarContext);
  if (!context) {
    throw new Error("useSidebar must be used within a SidebarProvider.");
  }

  return context;
}

const SidebarProvider = /* @__PURE__ */ withRef(function SidebarProvider({
  defaultOpen = true,
  desktopOnly = false,
  open: openProp,
  onOpenChange: setOpenProp,
  persistState = true,
  enableKeyboardShortcut = true,
  storageKey = SIDEBAR_COOKIE_NAME,
  className,
  style,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  defaultOpen?: boolean;
  desktopOnly?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  persistState?: boolean;
  enableKeyboardShortcut?: boolean;
  storageKey?: string;
}) {
  const mobileViewport = useIsMobile();
  const isMobile = !desktopOnly && mobileViewport;
  const [openMobile, setOpenMobile] = React.useState(false);

  // This is the internal state of the sidebar.
  // We use openProp and setOpenProp for control from outside the component.
  const [_open, _setOpen] = React.useState(() => {
    if (!persistState || typeof document === "undefined") return defaultOpen;

    const cookieName = `${encodeURIComponent(storageKey)}=`;
    const storedValue = document.cookie
      .split("; ")
      .find((cookie) => cookie.startsWith(cookieName))
      ?.slice(cookieName.length);

    return storedValue === "true" || storedValue === "false"
      ? storedValue === "true"
      : defaultOpen;
  });
  const open = openProp ?? _open;

  const setOpen = React.useCallback(
    (value: boolean | ((value: boolean) => boolean)) => {
      const openState = typeof value === "function" ? value(open) : value;
      if (setOpenProp) {
        setOpenProp(openState);
      } else {
        _setOpen(openState);
      }

      if (persistState) {
        document.cookie = `${encodeURIComponent(storageKey)}=${openState}; path=/; max-age=${SIDEBAR_COOKIE_MAX_AGE}`;
      }
    },
    [setOpenProp, open, persistState, storageKey],
  );

  // Helper to toggle the sidebar.
  const toggleSidebar = React.useCallback(() => {
    return isMobile ? setOpenMobile((open) => !open) : setOpen((open) => !open);
  }, [isMobile, setOpen, setOpenMobile]);

  React.useEffect(() => {
    if (!enableKeyboardShortcut) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        event.key === SIDEBAR_KEYBOARD_SHORTCUT &&
        (event.metaKey || event.ctrlKey)
      ) {
        event.preventDefault();
        toggleSidebar();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [toggleSidebar, enableKeyboardShortcut]);

  // We add a state so that we can do data-state="expanded" or "collapsed".
  // This makes it easier to style the sidebar with Tailwind classes.
  const state = open ? "expanded" : "collapsed";

  const contextValue = React.useMemo<SidebarContextProps>(
    () => ({
      state,
      open,
      setOpen,
      isMobile,
      desktopOnly,
      openMobile,
      setOpenMobile,
      toggleSidebar,
    }),
    [
      state,
      open,
      setOpen,
      isMobile,
      desktopOnly,
      openMobile,
      setOpenMobile,
      toggleSidebar,
    ],
  );

  return (
    <SidebarContext.Provider value={contextValue}>
      <div
        data-slot="sidebar-wrapper"
        style={
          {
            "--sidebar-width": SIDEBAR_WIDTH,
            "--sidebar-width-icon": SIDEBAR_WIDTH_ICON,
            ...style,
          } as React.CSSProperties
        }
        className={cn(
          "group/sidebar-wrapper bg-sidebar flex min-h-svh w-full",
          className,
        )}
        {...props}
      >
        {children}
      </div>
    </SidebarContext.Provider>
  );
});

const Sidebar = /* @__PURE__ */ withRef(function Sidebar({
  side = "left",
  variant = "sidebar",
  collapsible = "offcanvas",
  className,
  children,
  dir,
  ...props
}: React.ComponentProps<"div"> & {
  side?: "left" | "right";
  variant?: "sidebar" | "floating" | "inset";
  collapsible?: "offcanvas" | "icon" | "none";
}) {
  const { isMobile, desktopOnly, state, openMobile, setOpenMobile } =
    useSidebar();

  if (collapsible === "none") {
    return (
      <SidebarSideContext.Provider value={side}>
        <div
          data-slot="sidebar"
          className={cn(
            "bg-sidebar text-sidebar-foreground flex h-full w-(--sidebar-width) flex-col",
            className,
          )}
          {...props}
        >
          {children}
        </div>
      </SidebarSideContext.Provider>
    );
  }

  if (isMobile) {
    return (
      <SidebarSideContext.Provider value={side}>
        <Sheet open={openMobile} onOpenChange={setOpenMobile} {...props}>
          <SheetContent
            dir={dir}
            data-sidebar="sidebar"
            data-slot="sidebar"
            data-mobile="true"
            className="bg-sidebar text-sidebar-foreground w-(--sidebar-width) p-0 [&>button]:hidden"
            style={
              {
                "--sidebar-width": SIDEBAR_WIDTH_MOBILE,
              } as React.CSSProperties
            }
            side={side}
          >
            <SheetHeader className="sr-only">
              <SheetTitle>Sidebar</SheetTitle>
              <SheetDescription>Displays the mobile sidebar.</SheetDescription>
            </SheetHeader>
            <div className="flex h-full w-full flex-col">{children}</div>
          </SheetContent>
        </Sheet>
      </SidebarSideContext.Provider>
    );
  }

  return (
    <SidebarSideContext.Provider value={side}>
      <div
        className={cn(
          "group peer text-sidebar-foreground",
          desktopOnly ? "block" : "hidden md:block",
        )}
        data-state={state}
        data-collapsible={state === "collapsed" ? collapsible : ""}
        data-variant={variant}
        data-side={side}
        data-slot="sidebar"
      >
        {/* This is what handles the sidebar gap on desktop */}
        <div
          data-slot="sidebar-gap"
          className={cn(
            "transition-[width] duration-200 ease-linear motion-reduce:transition-none relative w-(--sidebar-width) bg-transparent",
            "group-data-[collapsible=offcanvas]:w-0",
            "group-data-[side=right]:rotate-180",
            variant === "floating" || variant === "inset"
              ? "group-data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)+(--spacing(4)))]"
              : "group-data-[collapsible=icon]:w-(--sidebar-width-icon)",
          )}
        />
        <div
          data-slot="sidebar-container"
          data-side={side}
          className={cn(
            "fixed inset-y-0 z-10 hidden h-svh w-(--sidebar-width) transition-[left,right,width] duration-200 ease-linear motion-reduce:transition-none data-[side=left]:left-0 data-[side=left]:group-data-[collapsible=offcanvas]:left-[calc(var(--sidebar-width)*-1)] data-[side=right]:right-0 data-[side=right]:group-data-[collapsible=offcanvas]:right-[calc(var(--sidebar-width)*-1)] md:flex",
            variant === "floating" || variant === "inset"
              ? "p-2 group-data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)+(--spacing(4))+2px)]"
              : "group-data-[collapsible=icon]:w-(--sidebar-width-icon)",
            desktopOnly && "flex",
            className,
          )}
          {...props}
        >
          <div
            data-sidebar="sidebar"
            data-slot="sidebar-inner"
            className="bg-sidebar group-data-[variant=floating]:ring-sidebar-border group-data-[variant=floating]:rounded-lg group-data-[variant=floating]:shadow-sm group-data-[variant=floating]:ring-1 flex size-full flex-col"
          >
            {children}
          </div>
        </div>
      </div>
    </SidebarSideContext.Provider>
  );
});

const SidebarTrigger = /* @__PURE__ */ withRef(function SidebarTrigger({
  className,
  onClick,
  collapseLabel = "Collapse sidebar",
  expandLabel = "Expand sidebar",
  ...props
}: React.ComponentProps<typeof Button> & {
  collapseLabel?: string;
  expandLabel?: string;
}) {
  const { toggleSidebar, state, isMobile, openMobile } = useSidebar();
  const expanded = isMobile ? openMobile : state === "expanded";
  const Icon = expanded ? LayoutAlignLeft : LayoutLeft;
  const label = expanded ? collapseLabel : expandLabel;
  const isMac =
    typeof navigator !== "undefined" &&
    /Mac|iPhone|iPad|iPod/i.test(navigator.platform);

  const button = (
    <Button
      data-sidebar="trigger"
      data-slot="sidebar-trigger"
      variant="ghost"
      size="icon-sm"
      className={cn(className)}
      aria-label={label}
      aria-expanded={expanded}
      onClick={(event) => {
        onClick?.(event);
        toggleSidebar();
      }}
      {...props}
    >
      <HugeiconsIcon icon={Icon} aria-hidden />
      <span className="sr-only">{label}</span>
    </Button>
  );

  return (
    <Tooltip>
      <TooltipTrigger render={button} />
      <TooltipContent side="bottom" align="center">
        <span className="flex items-center gap-2">
          <span>{label}</span>
          <Kbd>{isMac ? "⌘ B" : "Ctrl B"}</Kbd>
        </span>
      </TooltipContent>
    </Tooltip>
  );
});

const SidebarRail = /* @__PURE__ */ withRef(function SidebarRail({
  className,
  ...props
}: React.ComponentProps<"button">) {
  const { toggleSidebar } = useSidebar();

  return (
    <button
      data-sidebar="rail"
      data-slot="sidebar-rail"
      aria-label="Toggle Sidebar"
      tabIndex={-1}
      onClick={toggleSidebar}
      title="Toggle Sidebar"
      className={cn(
        "hover:after:bg-sidebar-border absolute inset-y-0 z-20 hidden w-4 transition-all ease-linear motion-reduce:transition-none group-data-[side=left]:-right-4 group-data-[side=right]:left-0 after:absolute after:inset-y-0 after:start-1/2 after:w-[2px] sm:flex ltr:-translate-x-1/2 rtl:-translate-x-1/2",
        "in-data-[side=left]:cursor-w-resize rtl:in-data-[side=left]:cursor-e-resize in-data-[side=right]:cursor-e-resize rtl:in-data-[side=right]:cursor-w-resize",
        "[[data-side=left][data-state=collapsed]_&]:cursor-e-resize rtl:[[data-side=left][data-state=collapsed]_&]:cursor-w-resize [[data-side=right][data-state=collapsed]_&]:cursor-w-resize rtl:[[data-side=right][data-state=collapsed]_&]:cursor-e-resize",
        "hover:group-data-[collapsible=offcanvas]:bg-sidebar group-data-[collapsible=offcanvas]:translate-x-0 rtl:group-data-[collapsible=offcanvas]:-translate-x-0 group-data-[collapsible=offcanvas]:after:start-full",
        "[[data-side=left][data-collapsible=offcanvas]_&]:-end-2",
        "[[data-side=right][data-collapsible=offcanvas]_&]:-start-2",
        className,
      )}
      {...props}
    />
  );
});

const SidebarInset = /* @__PURE__ */ withRef(function SidebarInset({
  className,
  ...props
}: React.ComponentProps<"main">) {
  return (
    <main
      data-slot="sidebar-inset"
      className={cn(
        "relative z-20 flex-1 flex flex-col bg-background overflow-hidden rounded-l-3xl shadow-shell dark:shadow-none dark:border dark:border-border",
        className,
      )}
      {...props}
    />
  );
});

const SidebarInput = /* @__PURE__ */ withRef(function SidebarInput({
  className,
  ...props
}: React.ComponentProps<typeof Input>) {
  return (
    <Input
      data-slot="sidebar-input"
      data-sidebar="input"
      className={cn("bg-background h-8 w-full shadow-none", className)}
      {...props}
    />
  );
});

const SidebarHeader = /* @__PURE__ */ withRef(function SidebarHeader({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-header"
      data-sidebar="header"
      className={cn(
        "gap-2 p-2 flex flex-col",
        className,
      )}
      {...props}
    />
  );
});

const SidebarFooter = /* @__PURE__ */ withRef(function SidebarFooter({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-footer"
      data-sidebar="footer"
      className={cn("gap-2 p-2 flex flex-col", className)}
      {...props}
    />
  );
});

const SidebarSeparator = /* @__PURE__ */ withRef(function SidebarSeparator({
  className,
  ...props
}: React.ComponentProps<typeof Separator>) {
  return (
    <Separator
      data-slot="sidebar-separator"
      data-sidebar="separator"
      className={cn("bg-sidebar-border mx-2 w-auto", className)}
      {...props}
    />
  );
});

const SidebarContent = /* @__PURE__ */ withRef(function SidebarContent({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-content"
      data-sidebar="content"
      className={cn(
        "no-scrollbar gap-2 flex min-h-0 flex-1 flex-col overflow-auto group-data-[collapsible=icon]:overflow-hidden",
        className,
      )}
      {...props}
    />
  );
});

const SidebarGroup = /* @__PURE__ */ withRef(function SidebarGroup({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-group"
      data-sidebar="group"
      className={cn("p-2 relative flex w-full min-w-0 flex-col", className)}
      {...props}
    />
  );
});

const SidebarGroupLabel = /* @__PURE__ */ withRef(function SidebarGroupLabel({
  className,
  render,
  ...props
}: useRender.ComponentProps<"div"> & React.ComponentProps<"div">) {
  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        className: cn(
          "text-sidebar-foreground/70 ring-sidebar-ring h-8 rounded-md px-2 text-2xs font-medium transition-[margin,opacity] duration-200 ease-linear motion-reduce:transition-none group-data-[collapsible=icon]:-mt-8 group-data-[collapsible=icon]:opacity-0 focus-visible:ring-2 [&>svg]:size-4 [&>svg:first-of-type]:stroke-[1.75] flex shrink-0 items-center outline-hidden [&>svg]:shrink-0",
          className,
        ),
      },
      props,
    ),
    render,
    state: {
      slot: "sidebar-group-label",
      sidebar: "group-label",
    },
  });
});

const SidebarGroupAction = /* @__PURE__ */ withRef(function SidebarGroupAction({
  className,
  render,
  ...props
}: useRender.ComponentProps<"button"> & React.ComponentProps<"button">) {
  return useRender({
    defaultTagName: "button",
    props: mergeProps<"button">(
      {
        className: cn(
          "text-sidebar-foreground ring-sidebar-ring hover:bg-sidebar-accent hover:text-sidebar-accent-foreground absolute top-3.5 end-3 w-5 rounded-md p-0 focus-visible:ring-2 [&>svg]:size-4 [&>svg:first-of-type]:stroke-[1.75] flex aspect-square items-center justify-center outline-hidden transition-transform [&>svg]:shrink-0 after:absolute after:-inset-2 md:after:hidden group-data-[collapsible=icon]:hidden",
          className,
        ),
      },
      props,
    ),
    render,
    state: {
      slot: "sidebar-group-action",
      sidebar: "group-action",
    },
  });
});

const SidebarGroupContent = /* @__PURE__ */ withRef(
  function SidebarGroupContent({
    className,
    ...props
  }: React.ComponentProps<"div">) {
    return (
      <div
        data-slot="sidebar-group-content"
        data-sidebar="group-content"
        className={cn("text-sm w-full", className)}
        {...props}
      />
    );
  },
);

const SidebarMenu = /* @__PURE__ */ withRef(function SidebarMenu({
  className,
  ...props
}: React.ComponentProps<"ul">) {
  return (
    <ul
      data-slot="sidebar-menu"
      data-sidebar="menu"
      className={cn("gap-1 flex w-full min-w-0 flex-col", className)}
      {...props}
    />
  );
});

const SidebarMenuItem = /* @__PURE__ */ withRef(function SidebarMenuItem({
  className,
  children,
  ...props
}: React.ComponentProps<"li">) {
  const { isMobile, state } = useSidebar();

  if (!isMobile && state === "collapsed") {
    const menuButton = findFirstElementOfType(
      children,
      SidebarMenuButton,
    ) as React.ReactElement<
      React.ComponentProps<typeof SidebarMenuButton>
    > | null;
    const subMenu = findFirstElementOfType(
      children,
      SidebarMenuSub,
    ) as React.ReactElement<React.ComponentProps<typeof SidebarMenuSub>> | null;

    if (menuButton && subMenu) {
      return (
        <SidebarCollapsedSubMenuItem
          className={className}
          menuButton={menuButton}
          subMenu={subMenu}
          {...props}
        />
      );
    }
  }

  return (
    <li
      data-slot="sidebar-menu-item"
      data-sidebar="menu-item"
      className={cn("group/menu-item relative", className)}
      {...props}
    >
      {children}
    </li>
  );
});

function findFirstElementOfType(
  node: React.ReactNode,
  type: React.ElementType,
): React.ReactElement | null {
  let found: React.ReactElement | null = null;
  const visit = (value: React.ReactNode) => {
    if (found) return;
    React.Children.forEach(value, (child) => {
      if (found) return;
      if (!React.isValidElement(child)) return;
      if (child.type === type) {
        found = child;
        return;
      }
      const props = child.props as unknown as {
        children?: React.ReactNode;
        render?: React.ReactNode;
      };
      if (props?.children) visit(props.children);
      if (props?.render) visit(props.render);
    });
  };

  visit(node);
  return found;
}

function getNodeText(node: React.ReactNode): string {
  return React.Children.toArray(node)
    .map((child) => {
      if (typeof child === "string" || typeof child === "number") {
        return String(child);
      }
      if (React.isValidElement(child)) {
        const props = child.props as unknown as { children?: React.ReactNode };
        return getNodeText(props.children);
      }
      return "";
    })
    .join(" ")
    .trim();
}

function getSidebarMenuButtonIcon(children: React.ReactNode): React.ReactNode {
  const parts = React.Children.toArray(children);
  for (const part of parts) {
    if (!React.isValidElement(part)) continue;
    // Most sidebar buttons are: <Icon /> <span>Label</span>
    if (typeof part.type === "string" && part.type === "span") continue;
    return part;
  }
  return null;
}

type CollapsedSubMenuAction = {
  label: string;
  onClick?: React.MouseEventHandler<HTMLElement>;
  variant?: "default" | "destructive";
};

type CollapsedSubMenuEntry = {
  key: string;
  label: string;
  href?: string;
  target?: React.HTMLAttributeAnchorTarget;
  rel?: string;
  onClick?: React.MouseEventHandler<HTMLAnchorElement>;
  actions: CollapsedSubMenuAction[];
  actionTriggerLabel?: string;
};

function extractDropdownMenuActions(
  menu: React.ReactElement<React.ComponentProps<typeof DropdownMenu>>,
): CollapsedSubMenuAction[] {
  const actions: CollapsedSubMenuAction[] = [];
  const content = findFirstElementOfType(
    menu.props.children as React.ReactNode,
    DropdownMenuContent,
  );
  if (!content) return actions;

  const walk = (value: React.ReactNode) => {
    React.Children.forEach(value, (child) => {
      if (!React.isValidElement(child)) return;
      if (child.type === DropdownMenuItem) {
        const props = child.props as React.ComponentProps<
          typeof DropdownMenuItem
        >;
        actions.push({
          label: getNodeText(props.children),
          onClick: props.onClick,
          variant: props.variant,
        });
        return;
      }
      const props = child.props as unknown as { children?: React.ReactNode };
      if (props?.children) walk(props.children);
    });
  };

  walk((content.props as { children?: React.ReactNode }).children);
  return actions;
}

function getDropdownMenuTriggerLabel(
  menu: React.ReactElement<React.ComponentProps<typeof DropdownMenu>>,
): string | undefined {
  const trigger = findFirstElementOfType(
    menu.props.children as React.ReactNode,
    DropdownMenuTrigger,
  );
  if (!trigger) return undefined;
  const render = (trigger.props as { render?: React.ReactNode }).render;
  if (React.isValidElement(render)) {
    return (render.props as { "aria-label"?: string })["aria-label"];
  }
  return undefined;
}

function collectCollapsedSubMenuEntries(
  subMenu: React.ReactElement<React.ComponentProps<typeof SidebarMenuSub>>,
): CollapsedSubMenuEntry[] {
  const entries: CollapsedSubMenuEntry[] = [];

  const walk = (value: React.ReactNode) => {
    React.Children.forEach(value, (child) => {
      if (!React.isValidElement(child)) return;
      if (child.type === SidebarMenuSubItem) {
        const subItem = child as React.ReactElement<{
          children?: React.ReactNode;
        }>;
        const button = findFirstElementOfType(
          subItem.props.children,
          SidebarMenuSubButton,
        ) as React.ReactElement<
          React.ComponentProps<typeof SidebarMenuSubButton>
        > | null;
        if (!button) return;
        const actionsMenu = findFirstElementOfType(
          subItem.props.children,
          DropdownMenu,
        );
        const label = getNodeText(button.props.children);
        entries.push({
          key: `${label}-${entries.length}`,
          label,
          href: button.props.href,
          target: button.props.target,
          rel: button.props.rel,
          onClick: button.props.onClick,
          actions: actionsMenu
            ? extractDropdownMenuActions(
                actionsMenu as React.ReactElement<
                  React.ComponentProps<typeof DropdownMenu>
                >,
              )
            : [],
          actionTriggerLabel: actionsMenu
            ? getDropdownMenuTriggerLabel(
                actionsMenu as React.ReactElement<
                  React.ComponentProps<typeof DropdownMenu>
                >,
              )
            : undefined,
        });
        return;
      }
      const props = child.props as unknown as { children?: React.ReactNode };
      if (props?.children) walk(props.children);
    });
  };

  walk(subMenu.props.children);
  return entries;
}

const SidebarCollapsedSubMenuItem = /* @__PURE__ */ withRef(
  function SidebarCollapsedSubMenuItem({
    className,
    menuButton,
    subMenu,
    ...props
  }: React.ComponentProps<"li"> & {
    menuButton: React.ReactElement<
      React.ComponentProps<typeof SidebarMenuButton>
    >;
    subMenu: React.ReactElement<React.ComponentProps<typeof SidebarMenuSub>>;
  }) {
    const sidebarSide = React.useContext(SidebarSideContext);
    const popupSide = sidebarSide === "right" ? "left" : "right";
    const [open, setOpen] = React.useState(false);
    const [openActionKey, setOpenActionKey] = React.useState<string | null>(
      null,
    );

    const heading = (() => {
      const tooltip = menuButton.props.tooltip;
      if (typeof tooltip === "string") return tooltip;
      if (tooltip && typeof tooltip === "object" && "children" in tooltip) {
        return getNodeText(
          (tooltip as { children?: React.ReactNode }).children,
        );
      }
      return (
        getNodeText(menuButton.props.children) ||
        menuButton.props["aria-label"] ||
        ""
      );
    })();
    const headingIconRaw = getSidebarMenuButtonIcon(menuButton.props.children);
    const headingIcon = React.useMemo(() => {
      if (!React.isValidElement(headingIconRaw)) return headingIconRaw;
      const el = headingIconRaw as React.ReactElement<{ className?: string }>;
      return React.cloneElement(el, {
        className: cn("size-3.75 stroke-[1.75]", el.props.className),
        "aria-hidden": true,
      } as unknown as Record<string, unknown>);
    }, [headingIconRaw]);

    const entries = React.useMemo(
      () => collectCollapsedSubMenuEntries(subMenu),
      [subMenu],
    );

    const triggerButton = React.cloneElement(menuButton, {
      tooltip: undefined,
    });

    return (
      <li
        data-slot="sidebar-menu-item"
        data-sidebar="menu-item"
        className={cn("group/menu-item relative", className)}
        {...props}
      >
        <DropdownMenu open={open} onOpenChange={setOpen}>
          <DropdownMenuTrigger
            render={triggerButton}
            openOnHover
            delay={75}
            closeDelay={100}
          />
          <DropdownMenuContent
            side={popupSide}
            align="start"
            sideOffset={0.25}
            className="data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0 data-[side=left]:slide-in-from-right-4 data-[side=right]:slide-in-from-left-4 duration-250 ease-out motion-reduce:animate-none ring-border p-0 min-w-48 w-max max-w-[calc(100vw-1rem)]"
          >
            <div className="border-b border-border px-3 py-2.5">
              <span className="flex items-center gap-2 text-muted-foreground">
                {headingIcon}
                <span className="text-4xs uppercase tracking-widest font-semibold">
                  {heading}
                </span>
              </span>
            </div>
            <DropdownMenuGroup className="p-1">
              {entries.map((entry) => {
                const selectEntry = (event: React.MouseEvent<HTMLElement>) => {
                  entry.onClick?.(
                    event as unknown as React.MouseEvent<HTMLAnchorElement>,
                  );
                  setOpenActionKey(null);
                  setOpen(false);
                };

                if (entry.actions.length === 0) {
                  return (
                    <DropdownMenuItem
                      key={entry.key}
                      className="whitespace-nowrap"
                      render={
                        entry.href ? (
                          <a
                            href={entry.href}
                            target={entry.target}
                            rel={entry.rel}
                          />
                        ) : undefined
                      }
                      onClick={selectEntry}
                    >
                      {entry.label}
                    </DropdownMenuItem>
                  );
                }

                return (
                  <div
                    key={entry.key}
                    className="group/row relative flex w-full items-center rounded-sm hover:bg-accent focus-within:bg-accent"
                  >
                    <DropdownMenuItem
                      className="min-w-0 flex-1 pe-8 whitespace-nowrap"
                      render={
                        entry.href ? (
                          <a
                            href={entry.href}
                            target={entry.target}
                            rel={entry.rel}
                          />
                        ) : undefined
                      }
                      onClick={selectEntry}
                    >
                      {entry.label}
                    </DropdownMenuItem>
                    <DropdownMenu
                      open={openActionKey === entry.key}
                      onOpenChange={(nextOpen) => {
                        setOpenActionKey(nextOpen ? entry.key : null);
                        if (nextOpen) setOpen(true);
                      }}
                    >
                      <DropdownMenuTrigger
                        render={
                          <button
                            type="button"
                            aria-label={
                              entry.actionTriggerLabel ?? "Item actions"
                            }
                            className="text-muted-foreground hover:bg-accent hover:text-accent-foreground absolute end-1 flex size-6 items-center justify-center rounded-md outline-hidden focus-visible:ring-2 [&>svg]:size-4 [&>svg]:shrink-0"
                            onClick={(event) => event.stopPropagation()}
                            onPointerDown={(event) => event.stopPropagation()}
                          />
                        }
                      >
                        <HugeiconsIcon icon={EllipsisIcon} aria-hidden />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent
                        align="end"
                        side={popupSide}
                        sideOffset={4}
                      >
                        {entry.actions.map((action, actionIndex) => (
                          <DropdownMenuItem
                            key={`${action.label}-${actionIndex}`}
                            variant={action.variant}
                            onClick={(event) => {
                              action.onClick?.(event);
                              setOpenActionKey(null);
                              setOpen(false);
                            }}
                          >
                            {action.label}
                          </DropdownMenuItem>
                        ))}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                );
              })}
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </li>
    );
  },
);

const sidebarMenuButtonVariants = cva(
  "ring-sidebar-ring hover:bg-sidebar-accent hover:text-sidebar-accent-foreground active:bg-sidebar-accent active:text-sidebar-accent-foreground data-active:bg-sidebar-accent data-active:text-sidebar-accent-foreground data-popup-open:bg-sidebar-accent data-popup-open:text-sidebar-accent-foreground gap-2 rounded-md p-2 text-start text-sm transition-[width,height,padding] motion-reduce:transition-none group-has-data-[sidebar=menu-action]/menu-item:pe-8 group-data-[collapsible=icon]:size-8! group-data-[collapsible=icon]:p-2! focus-visible:ring-2 peer/menu-button flex w-full items-center overflow-hidden outline-hidden group/menu-button disabled:pointer-events-none disabled:opacity-75 aria-disabled:pointer-events-none aria-disabled:opacity-75 [&>span:last-child]:truncate [&_svg]:size-4 [&_svg]:shrink-0 [&>svg:first-of-type]:stroke-[1.75]",
  {
    variants: {
      variant: {
        default:
          "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground font-medium",
        outline:
          "bg-background hover:bg-sidebar-accent hover:text-sidebar-accent-foreground shadow-[0_0_0_1px_var(--sidebar-border)] hover:shadow-[0_0_0_1px_var(--sidebar-accent)]",
      },
      size: {
        default: "h-7 text-xs",
        sm: "h-7 text-2xs",
        lg: "h-12 text-sm group-data-[collapsible=icon]:p-0!",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

const SidebarMenuButton = /* @__PURE__ */ withRef(function SidebarMenuButton({
  render,
  isActive = false,
  variant = "default",
  size = "default",
  tooltip,
  className,
  chevron,
  children,
  ...props
}: useRender.ComponentProps<"button"> &
  React.ComponentProps<"button"> & {
    isActive?: boolean;
    tooltip?: string | React.ComponentProps<typeof TooltipContent>;
    /**
     * When `true`, always show a trailing chevron.
     * When `false`, never show it.
     * When omitted, it is shown automatically when `aria-expanded` is present (e.g. Collapsible triggers).
     */
    chevron?: boolean;
  } & VariantProps<typeof sidebarMenuButtonVariants>) {
  const { isMobile, state } = useSidebar();
  const sidebarSide = React.useContext(SidebarSideContext);
  const shouldShowChevron =
    chevron ?? typeof props["aria-expanded"] !== "undefined";

  const comp = useRender({
    defaultTagName: "button",
    props: mergeProps<"button">(
      {
        className: cn(sidebarMenuButtonVariants({ variant, size }), className),
        children: shouldShowChevron ? (
          <>
            {children}
            <HugeiconsIcon
              icon={ChevronRight}
              aria-hidden
              className={cn(
                "ms-auto size-4 shrink-0 text-muted-foreground transition-transform motion-reduce:transition-none",
                "group-aria-expanded/menu-button:rotate-90",
                "group-data-[collapsible=icon]/sidebar-wrapper:hidden",
              )}
            />
          </>
        ) : (
          children
        ),
      },
      props,
    ),
    render: !tooltip ? render : <TooltipTrigger render={render} />,
    state: {
      slot: "sidebar-menu-button",
      sidebar: "menu-button",
      size,
      active: isActive,
    },
  });

  if (!tooltip) {
    return comp;
  }

  if (typeof tooltip === "string") {
    tooltip = {
      children: tooltip,
    };
  }

  return (
    <Tooltip>
      {comp}
      <TooltipContent
        side={sidebarSide === "right" ? "left" : "right"}
        align="center"
        hidden={state !== "collapsed" || isMobile}
        {...tooltip}
      />
    </Tooltip>
  );
});

const SidebarMenuAction = /* @__PURE__ */ withRef(function SidebarMenuAction({
  className,
  render,
  showOnHover = false,
  ...props
}: useRender.ComponentProps<"button"> &
  React.ComponentProps<"button"> & {
    showOnHover?: boolean;
  }) {
  return useRender({
    defaultTagName: "button",
    props: mergeProps<"button">(
      {
        className: cn(
          "text-sidebar-foreground ring-sidebar-ring hover:bg-sidebar-accent hover:text-sidebar-accent-foreground peer-hover/menu-button:text-sidebar-accent-foreground absolute end-1 aspect-square w-5 rounded-md p-0 focus-visible:ring-2 [&>svg]:size-4 [&>svg:first-of-type]:stroke-[1.75] flex items-center justify-center outline-hidden transition-transform group-data-[collapsible=icon]:hidden after:absolute after:-inset-2 md:after:hidden [&>svg]:shrink-0",
          showOnHover &&
            "peer-data-active/menu-button:text-sidebar-accent-foreground group-focus-within/menu-item:opacity-100 group-hover/menu-item:opacity-100 aria-expanded:opacity-100 md:opacity-0",
          className,
        ),
      },
      props,
    ),
    render,
    state: {
      slot: "sidebar-menu-action",
      sidebar: "menu-action",
    },
  });
});

const SidebarMenuBadge = /* @__PURE__ */ withRef(function SidebarMenuBadge({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-menu-badge"
      data-sidebar="menu-badge"
      className={cn(
        "text-sidebar-foreground peer-hover/menu-button:text-sidebar-accent-foreground peer-data-active/menu-button:text-sidebar-accent-foreground pointer-events-none absolute end-1 h-5 min-w-5 rounded-md px-1 text-2xs font-medium peer-data-[size=default]/menu-button:top-1.5 peer-data-[size=lg]/menu-button:top-2.5 peer-data-[size=sm]/menu-button:top-1 flex items-center justify-center tabular-nums select-none group-data-[collapsible=icon]:hidden",
        className,
      )}
      {...props}
    />
  );
});

const SidebarMenuSkeleton = /* @__PURE__ */ withRef(
  function SidebarMenuSkeleton({
    className,
    showIcon = false,
    ...props
  }: React.ComponentProps<"div"> & {
    showIcon?: boolean;
  }) {
    // Random width between 50 to 90%.
    const [width] = React.useState(() => {
      return `${Math.floor(Math.random() * 40) + 50}%`;
    });

    return (
      <div
        data-slot="sidebar-menu-skeleton"
        data-sidebar="menu-skeleton"
        className={cn("h-8 gap-2 rounded-md px-2 flex items-center", className)}
        {...props}
      >
        {showIcon && (
          <Skeleton
            className="size-4 rounded-md"
            data-sidebar="menu-skeleton-icon"
          />
        )}
        <Skeleton
          className="h-4 max-w-(--skeleton-width) flex-1"
          data-sidebar="menu-skeleton-text"
          style={
            {
              "--skeleton-width": width,
            } as React.CSSProperties
          }
        />
      </div>
    );
  },
);

const SidebarMenuSub = /* @__PURE__ */ withRef(function SidebarMenuSub({
  className,
  ...props
}: React.ComponentProps<"ul">) {
  return (
    <ul
      data-slot="sidebar-menu-sub"
      data-sidebar="menu-sub"
      className={cn(
        "border-sidebar-border mx-3.5 translate-x-px rtl:-translate-x-px gap-1 border-s px-2.5 py-0.5 group-data-[collapsible=icon]:hidden flex min-w-0 flex-col",
        className,
      )}
      {...props}
    />
  );
});

const SidebarMenuSubItem = /* @__PURE__ */ withRef(function SidebarMenuSubItem({
  className,
  ...props
}: React.ComponentProps<"li">) {
  return (
    <li
      data-slot="sidebar-menu-sub-item"
      data-sidebar="menu-sub-item"
      className={cn("group/menu-sub-item relative", className)}
      {...props}
    />
  );
});

const SidebarMenuSubButton = /* @__PURE__ */ withRef(
  function SidebarMenuSubButton({
    render,
    size = "md",
    isActive = false,
    className,
    ...props
  }: useRender.ComponentProps<"a"> &
    React.ComponentProps<"a"> & {
      size?: "sm" | "md";
      isActive?: boolean;
    }) {
    return useRender({
      defaultTagName: "a",
      props: mergeProps<"a">(
        {
          className: cn(
            "text-sidebar-foreground ring-sidebar-ring hover:bg-sidebar-accent hover:text-sidebar-accent-foreground active:bg-sidebar-accent active:text-sidebar-accent-foreground [&>svg]:text-sidebar-accent-foreground data-active:bg-sidebar-accent data-active:text-sidebar-accent-foreground h-7 gap-2 rounded-md px-2 focus-visible:ring-2 data-[size=md]:text-xs data-[size=sm]:text-2xs [&>svg]:size-4 [&>svg:first-of-type]:stroke-[1.75] flex min-w-0 -translate-x-px rtl:translate-x-px items-center overflow-hidden outline-hidden group-data-[collapsible=icon]:hidden disabled:pointer-events-none disabled:opacity-75 aria-disabled:pointer-events-none aria-disabled:opacity-75 [&>span:last-child]:truncate [&>svg]:shrink-0 cursor-pointer",
            className,
          ),
        },
        props,
      ),
      render,
      state: {
        slot: "sidebar-menu-sub-button",
        sidebar: "menu-sub-button",
        size,
        active: isActive,
      },
    });
  },
);

export {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInput,
  SidebarInset,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSkeleton,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarRail,
  SidebarSeparator,
  SidebarTrigger,
  useSidebar,
};
