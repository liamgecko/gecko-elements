"use client";
import { withRef } from "@geckolabs/elements/lib/with-ref";

import * as React from "react";
import { Command as CommandPrimitive } from "cmdk";

import { cn } from "@geckolabs/elements/lib/utils";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@geckolabs/elements/components/dialog";
import SearchIcon from "@hugeicons/core-free-icons/Search01Icon";
import CheckIcon from "@hugeicons/core-free-icons/CheckIcon";
import { HugeiconsIcon } from "@geckolabs/elements/lib/icon";

const Command = /* @__PURE__ */ withRef(function Command({
  className,
  label = "Command menu",
  ...props
}: React.ComponentProps<typeof CommandPrimitive>) {
  return (
    <CommandPrimitive
      data-slot="command"
      className={cn(
        "bg-popover text-popover-foreground rounded-xl! flex size-full min-h-0 flex-col overflow-hidden",
        className,
      )}
      label={label}
      {...props}
    />
  );
});

function CommandDialog({
  title = "Command Palette",
  description = "Search for a command to run...",
  children,
  className,
  showCloseButton = false,
  closeButtonVariant = "icon",
  closeButtonText = "Close",
  ...props
}: Omit<React.ComponentProps<typeof Dialog>, "children"> & {
  title?: string;
  description?: string;
  className?: string;
  showCloseButton?: boolean;
  closeButtonVariant?: "icon" | "escape";
  closeButtonText?: string;
  children: React.ReactNode;
}) {
  return (
    <Dialog {...props}>
      <DialogContent
        className={cn(
          "rounded-xl! top-[min(18dvh,160px)] max-h-[calc(100dvh-min(18dvh,160px)-24px)] translate-y-0 overflow-hidden p-0 [@media(max-height:680px)]:top-4 [@media(max-height:680px)]:max-h-[calc(100dvh-2rem)] [&>[data-slot=command]]:bg-transparent [&>[data-slot=command]]:text-inherit",
          showCloseButton && "[&_[data-slot=command-input-wrapper]]:pe-16",
          className,
        )}
        showCloseButton={showCloseButton && closeButtonVariant === "icon"}
        closeButtonText={closeButtonText}
      >
        <DialogHeader className="sr-only">
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        {children}
        {showCloseButton && closeButtonVariant === "escape" && (
          <DialogClose
            aria-label={closeButtonText}
            className="text-muted-foreground hover:text-foreground focus-visible:ring-ring absolute end-3 top-2 flex min-h-8 min-w-8 cursor-pointer items-center justify-center rounded-sm focus-visible:outline-none focus-visible:ring-2"
          >
            <CommandShortcut aria-hidden="true">esc</CommandShortcut>
          </DialogClose>
        )}
      </DialogContent>
    </Dialog>
  );
}

const CommandInput = /* @__PURE__ */ withRef(function CommandInput({
  className,
  trailingContent,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Input> & {
  trailingContent?: React.ReactNode;
}) {
  return (
    <div
      data-slot="command-input-wrapper"
      className="border-border text-muted-foreground flex shrink-0 items-center gap-2 border-b px-3 py-3"
    >
      <HugeiconsIcon
        icon={SearchIcon}
        className="size-4 shrink-0"
        aria-hidden="true"
      />
      <CommandPrimitive.Input
        data-slot="command-input"
        className={cn(
          "placeholder:text-muted-foreground/80 focus-visible:outline-none min-w-0 flex-1 bg-transparent text-sm disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-75",
          className,
        )}
        {...props}
      />
      {trailingContent}
    </div>
  );
});

const CommandList = /* @__PURE__ */ withRef(function CommandList({
  className,
  label = "Suggestions",
  ...props
}: React.ComponentProps<typeof CommandPrimitive.List>) {
  return (
    <CommandPrimitive.List
      data-slot="command-list"
      className={cn(
        "no-scrollbar bg-popover border-border relative z-10 min-h-0 max-h-72 scroll-py-1 outline-none overflow-x-hidden overflow-y-auto overscroll-contain p-1 in-data-[slot=dialog-content]:max-h-110 has-[+[data-slot=command-footer]]:rounded-b-xl has-[+[data-slot=command-footer]]:border-b",
        className,
      )}
      label={label}
      {...props}
    />
  );
});

const CommandEmpty = /* @__PURE__ */ withRef(function CommandEmpty({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Empty>) {
  return (
    <CommandPrimitive.Empty
      data-slot="command-empty"
      className={cn("py-6 text-center text-sm", className)}
      {...props}
    />
  );
});

const CommandGroup = /* @__PURE__ */ withRef(function CommandGroup({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Group>) {
  return (
    <CommandPrimitive.Group
      data-slot="command-group"
      className={cn(
        "text-foreground **:[[cmdk-group-heading]]:text-muted-foreground overflow-hidden p-1 **:[[cmdk-group-heading]]:px-2 **:[[cmdk-group-heading]]:py-1.5 **:[[cmdk-group-heading]]:text-2xs **:[[cmdk-group-heading]]:font-medium",
        className,
      )}
      {...props}
    />
  );
});

const CommandSeparator = /* @__PURE__ */ withRef(function CommandSeparator({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Separator>) {
  return (
    <CommandPrimitive.Separator
      data-slot="command-separator"
      className={cn("bg-border -mx-1 h-px w-auto", className)}
      {...props}
    />
  );
});

const CommandItem = /* @__PURE__ */ withRef(function CommandItem({
  className,
  children,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Item>) {
  return (
    <CommandPrimitive.Item
      data-slot="command-item"
      className={cn(
        "data-[selected=true]:bg-muted data-[selected=true]:text-foreground data-[selected=true]:**:[svg]:text-foreground hover:not-data-[disabled=true]:bg-muted focus-visible:ring-ring relative flex items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-hidden focus-visible:ring-2 select-none in-data-[slot=dialog-content]:rounded-lg! [&_svg:not([class*='size-'])]:size-4 group/command-item data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-75 [&_svg]:pointer-events-none [&_svg]:shrink-0 cursor-pointer",
        className,
      )}
      {...props}
    >
      {children}
      <HugeiconsIcon
        icon={CheckIcon}
        className="ms-auto opacity-0 group-has-data-[slot=command-shortcut]/command-item:hidden group-data-[checked=true]/command-item:opacity-100"
        aria-hidden="true"
      />
    </CommandPrimitive.Item>
  );
});

const CommandShortcut = /* @__PURE__ */ withRef(function CommandShortcut({
  className,
  ...props
}: React.ComponentProps<"kbd">) {
  return (
    <kbd
      data-slot="command-shortcut"
      className={cn(
        "bg-muted text-muted-foreground border-border group-data-[selected=true]/command-item:text-foreground ms-auto inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-sm border px-1 font-sans text-2xs leading-none shadow-xs",
        className,
      )}
      {...props}
    />
  );
});

const CommandItemIcon = /* @__PURE__ */ withRef(function CommandItemIcon({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="command-item-icon"
      aria-hidden="true"
      className={cn(
        "bg-muted text-foreground group-data-[selected=true]/command-item:bg-border flex size-8.5 shrink-0 items-center justify-center rounded-lg [&_svg]:size-4 [&_i]:inline-flex [&_i]:size-4 [&_i]:items-center [&_i]:justify-center [&_i]:text-base",
        className,
      )}
      {...props}
    />
  );
});

const CommandFooter = /* @__PURE__ */ withRef(function CommandFooter({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="command-footer"
      className={cn(
        "bg-muted/50 text-muted-foreground -mt-3 flex shrink-0 flex-wrap items-center gap-x-4 gap-y-2 px-4 pb-3 pt-6 text-xs",
        className,
      )}
      {...props}
    />
  );
});

export {
  Command,
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandItemIcon,
  CommandFooter,
  CommandShortcut,
  CommandSeparator,
};
