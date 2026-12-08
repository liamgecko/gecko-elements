"use client";

import * as React from "react";
import CirclePlus from "@hugeicons/core-free-icons/CirclePlusIcon";
import SendHorizontal from "@hugeicons/core-free-icons/SendHorizontalIcon";
import Square from "@hugeicons/core-free-icons/SquareIcon";
import { HugeiconsIcon } from "@geckolabs/elements/lib/icon";

import { Button } from "@geckolabs/elements/components/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@geckolabs/elements/components/tooltip";
import { cn } from "@geckolabs/elements/lib/utils";
import { renderGeckoIcon } from "@geckolabs/elements/lib/icon";

import {
  getReplyBoxAction,
  getReplyBoxActionIconProps,
  getReplyBoxTrayItemKey,
  isReplyBoxTrayBuiltin,
  replyBoxActionIconProps,
} from "./reply-box-actions";
import { useReplyBox } from "./reply-box-context";
import type { ReplyBoxTrayItem } from "./reply-box-actions";

export type ReplyBoxContentProps = {
  placeholder?: string;
  onDropFiles?: (files: File[]) => void;
  onPasteFiles?: (files: File[]) => void;
  uploading?: boolean;
  children?: React.ReactNode;
  /** Only used when variant is `basic`. */
  items?: ReplyBoxTrayItem[];
  /** Only used when variant is `basic`. */
  showSend?: boolean;
  textareaProps?: React.ComponentProps<"textarea">;
  inputProps?: React.ComponentProps<"input">;
  className?: string;
};

export function ReplyBoxContent({
  placeholder,
  onDropFiles,
  onPasteFiles,
  uploading,
  children,
  items,
  showSend = true,
  textareaProps,
  inputProps,
  className,
}: ReplyBoxContentProps) {
  const {
    variant,
    expanded,
    noteMode,
    stopEnabled,
    onSend,
    onStop,
    sendIcon,
    sendDisabled,
    sending,
    labels,
  } = useReplyBox();
  const resolvedPlaceholder =
    placeholder ??
    (noteMode ? labels.notePlaceholder : labels.messagePlaceholder);
  const accessibleLabel = noteMode ? labels.note : labels.message;
  const [dragging, setDragging] = React.useState(false);
  const dragDepth = React.useRef(0);
  const fileEvents: React.HTMLAttributes<HTMLDivElement> = {
    onDragEnter:
      onDropFiles &&
      ((event) => {
        if (!event.dataTransfer.types.includes("Files")) return;
        event.preventDefault();
        dragDepth.current += 1;
        setDragging(true);
      }),
    onDragOver:
      onDropFiles &&
      ((event) => {
        if (!event.dataTransfer.types.includes("Files")) return;
        event.preventDefault();
        event.dataTransfer.dropEffect = uploading ? "none" : "copy";
      }),
    onDragLeave:
      onDropFiles &&
      (() => {
        dragDepth.current = Math.max(0, dragDepth.current - 1);
        if (dragDepth.current === 0) setDragging(false);
      }),
    onDrop:
      onDropFiles &&
      ((event) => {
        if (!event.dataTransfer.types.includes("Files")) return;
        event.preventDefault();
        dragDepth.current = 0;
        setDragging(false);
        const files = Array.from(event.dataTransfer.files);
        if (!uploading && files.length) onDropFiles(files);
      }),
    onPaste:
      onPasteFiles &&
      ((event) => {
        if (event.defaultPrevented || !event.clipboardData.files.length) return;
        event.preventDefault();
        if (!uploading) onPasteFiles(Array.from(event.clipboardData.files));
      }),
  };
  const attachmentStatus = (uploading || dragging) && (
    <div
      role="status"
      className="pointer-events-none absolute inset-0 z-10 grid place-items-center rounded-md border border-dashed border-primary bg-background/95 px-3 text-sm"
    >
      {uploading ? labels.uploading : labels.dropFiles}
    </div>
  );

  const inputClassName =
    inputProps && "className" in inputProps
      ? (inputProps.className as string | undefined)
      : undefined;

  if (variant === "basic") {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars -- used for merge order
    const { className: _ignored, ...restInputProps } = inputProps ?? {};

    const showStop = !noteMode && Boolean(stopEnabled && onStop);
    const SendIcon = sendIcon ?? SendHorizontal;

    return (
      <div
        data-slot="reply-box-content"
        className={cn("relative flex items-center gap-2 p-2", className)}
        {...fileEvents}
      >
        {attachmentStatus}
        <input
          data-slot="reply-box-input"
          aria-label={accessibleLabel}
          placeholder={resolvedPlaceholder}
          className={cn(
            "appearance-none w-full min-w-0 bg-transparent border-0 px-2 py-0 text-sm outline-none ring-0 shadow-none focus:outline-none focus:ring-0 placeholder:text-muted-foreground",
            inputClassName,
          )}
          {...restInputProps}
        />

        {items?.length ? (
          <div className="flex items-center gap-1">
            {items.map((item) => {
              const key = getReplyBoxTrayItemKey(item);

              if (!isReplyBoxTrayBuiltin(item) && item.render) {
                return <React.Fragment key={key}>{item.render}</React.Fragment>;
              }

              if (isReplyBoxTrayBuiltin(item)) {
                const action = getReplyBoxAction(item);
                const Icon = action.icon;
                const actionLabel = labels.actions?.[item] ?? action.label;
                return (
                  <TooltipProvider key={key}>
                    <Tooltip>
                      <TooltipTrigger
                        render={
                          <Button type="button" variant="ghost" size="icon-xs">
                            {renderGeckoIcon(
                              Icon,
                              getReplyBoxActionIconProps(item),
                            )}
                            <span className="sr-only">{actionLabel}</span>
                          </Button>
                        }
                      />
                      <TooltipContent side="top">
                        <p>{actionLabel}</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                );
              }

              const Icon = item.icon;
              return (
                <TooltipProvider key={key}>
                  <Tooltip>
                    <TooltipTrigger
                      render={
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-xs"
                          disabled={item.disabled}
                          loading={item.loading}
                          aria-pressed={item.pressed}
                          onClick={item.onClick}
                        >
                          {renderGeckoIcon(Icon, replyBoxActionIconProps)}
                          <span className="sr-only">{item.label}</span>
                        </Button>
                      }
                    />
                    <TooltipContent side="top">
                      <p>{item.label}</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              );
            })}
          </div>
        ) : null}

        {showSend ? (
          <Button
            type="button"
            size="icon-xs"
            aria-label={
              noteMode ? labels.addNote : showStop ? labels.stop : labels.send
            }
            disabled={!showStop && sendDisabled}
            loading={!showStop && sending}
            onClick={() => {
              if (showStop) {
                onStop?.();
                return;
              }
              onSend?.();
            }}
          >
            {noteMode ? (
              <HugeiconsIcon icon={CirclePlus} className="size-4" aria-hidden />
            ) : showStop ? (
              <HugeiconsIcon
                icon={Square}
                className="size-4"
                fill="currentColor"
                strokeWidth={0}
                aria-hidden
              />
            ) : (
              renderGeckoIcon(SendIcon, {
                className: "size-4",
                "aria-hidden": true,
              })
            )}
          </Button>
        ) : null}
      </div>
    );
  }

  const { className: textareaClassFromProps, ...restTextareaProps } =
    textareaProps ?? {};

  return (
    <div
      data-slot="reply-box-content"
      className={cn(
        "bg-transparent",
        (onDropFiles || uploading) && "relative",
        expanded && "flex min-h-0 flex-1 flex-col",
        className,
      )}
      {...fileEvents}
    >
      {attachmentStatus}
      {children ?? (
        <textarea
          data-slot="reply-box-textarea"
          aria-label={accessibleLabel}
          placeholder={resolvedPlaceholder}
          className={cn(
            "appearance-none w-full min-w-0 resize-none bg-transparent border-0 text-sm outline-none ring-0 shadow-none focus:outline-none focus:ring-0 placeholder:text-muted-foreground p-4",
            expanded ? "block h-full min-h-0 flex-1" : "min-h-28",
            noteMode && "bg-transparent",
            textareaClassFromProps,
          )}
          {...restTextareaProps}
        />
      )}
    </div>
  );
}
