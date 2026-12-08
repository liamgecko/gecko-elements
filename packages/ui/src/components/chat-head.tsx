import { withRef } from "@geckolabs/elements/lib/with-ref";
import * as React from "react";
import Check from "@hugeicons/core-free-icons/CheckIcon";
import LockOpen from "@hugeicons/core-free-icons/LockOpenIcon";
import Trash2 from "@hugeicons/core-free-icons/Delete02Icon";
import { HugeiconsIcon } from "@geckolabs/elements/lib/icon";

import { Avatar, AvatarImage } from "@geckolabs/elements/components/avatar";
import { Button } from "@geckolabs/elements/components/button";
import { Marker, MarkerContent } from "@geckolabs/elements/components/marker";
import { Skeleton } from "@geckolabs/elements/components/skeleton";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@geckolabs/elements/components/tooltip";
import { cn } from "@geckolabs/elements/lib/utils";

export type ChatHeadPresence = "online" | "unavailable" | "offline";
export type ChatHeadMessageSender = "contact" | "agent";
export type ChatHeadState = "open" | "closed";

export type ChatHeadActionState = {
  disabled?: boolean;
  loading?: boolean;
};

export type ChatHeadActionProps = {
  close?: ChatHeadActionState;
  reopen?: ChatHeadActionState;
  delete?: ChatHeadActionState;
};

export type ChatHeadLabels = {
  close: string;
  reopen: string;
  delete: string;
  you: string;
  now: string;
  unread: string;
  online: string;
  unavailable: string;
  offline: string;
  loadingIdentity: string;
};

export type ChatHeadItem = {
  id: string;
  name: string;
  messageSnippet: string;
  timestamp: Date;
  avatarSrc?: string;
  presence?: ChatHeadPresence;
  lastMessageSender?: ChatHeadMessageSender;
  state?: ChatHeadState;
  unread?: boolean;
};

export type ChatHeadProps = Omit<
  React.ComponentProps<"li">,
  "children" | "onSelect"
> & {
  item: ChatHeadItem;
  selected?: boolean;
  /** Non-interactive, sanitised preview content; typing takes precedence. */
  previewContent?: React.ReactNode;
  typingText?: string;
  identityLoading?: boolean;
  labels?: Partial<ChatHeadLabels>;
  actionProps?: ChatHeadActionProps;
  onSelect: (item: ChatHeadItem) => void;
  onCloseConversation?: (item: ChatHeadItem) => void;
  onReopenConversation?: (item: ChatHeadItem) => void;
  onDeleteConversation?: (item: ChatHeadItem) => void;
};

const DEFAULT_LABELS: ChatHeadLabels = {
  close: "Close conversation",
  reopen: "Re-open conversation",
  delete: "Delete conversation",
  you: "You: ",
  now: "now",
  unread: "Unread conversation.",
  online: "Status: online.",
  unavailable: "Status: unavailable.",
  offline: "Status: offline.",
  loadingIdentity: "Loading conversation",
};

function formatRelativeTime(timestamp: Date, now: Date, nowLabel: string): string {
  const diffMs = Math.max(0, now.getTime() - timestamp.getTime());
  const minute = 60 * 1000;
  const hour = 60 * minute;
  const day = 24 * hour;
  const week = 7 * day;
  const year = 365 * day;

  if (!Number.isFinite(diffMs) || diffMs < minute) return nowLabel;
  if (diffMs < hour) return `${Math.floor(diffMs / minute)}m`;
  if (diffMs < day) return `${Math.floor(diffMs / hour)}h`;
  if (diffMs < week) return `${Math.floor(diffMs / day)}d`;
  if (diffMs < year) return `${Math.floor(diffMs / week)}w`;
  return `${Math.floor(diffMs / year)}y`;
}

function ChatHeadActions({
  item,
  onCloseConversation,
  onReopenConversation,
  onDeleteConversation,
  labels,
  actionProps,
}: Pick<
  ChatHeadProps,
  "onCloseConversation" | "onReopenConversation" | "onDeleteConversation"
> & {
  item: ChatHeadItem;
  labels: ChatHeadLabels;
  actionProps?: ChatHeadActionProps;
}) {
  const actions =
    item.state === "closed"
      ? [
          {
            label: labels.reopen,
            ...actionProps?.reopen,
            icon: LockOpen,
            onAction: onReopenConversation,
            variant: "outline" as const,
          },
          {
            label: labels.delete,
            ...actionProps?.delete,
            icon: Trash2,
            onAction: onDeleteConversation,
            variant: "outline-destructive" as const,
          },
        ]
      : [
          {
            label: labels.close,
            ...actionProps?.close,
            icon: Check,
            onAction: onCloseConversation,
            variant: "outline" as const,
          },
        ];

  return (
    <div className="pointer-events-none absolute inset-y-0 end-3 z-10 flex items-center gap-1.5 opacity-0 transition-opacity duration-200 group-hover/chat-head-item:pointer-events-auto group-hover/chat-head-item:opacity-100 group-focus-within/chat-head-item:pointer-events-auto group-focus-within/chat-head-item:opacity-100 motion-reduce:transition-none">
      {actions.map((action) => (
        <Tooltip key={action.label}>
          <TooltipTrigger
            render={
              <Button
                type="button"
                variant={action.variant}
                size="icon-xs"
                className="group-hover/chat-head-item:data-disabled:pointer-events-auto group-focus-within/chat-head-item:data-disabled:pointer-events-auto"
                disabled={action.disabled}
                loading={action.loading}
                focusableWhenDisabled={Boolean(
                  action.disabled || action.loading,
                )}
                aria-label={action.label}
                onClick={() => action.onAction?.(item)}
              >
                <HugeiconsIcon icon={action.icon} aria-hidden="true" />
                <span className="sr-only">{action.label}</span>
              </Button>
            }
          />
          <TooltipContent side="bottom">
            <p>{action.label}</p>
          </TooltipContent>
        </Tooltip>
      ))}
    </div>
  );
}

/** One conversation row. Compose multiple ChatHeads inside a native ul or ol. */
const ChatHead = /* @__PURE__ */ withRef(function ChatHead({
  className,
  item,
  selected = false,
  previewContent,
  typingText,
  identityLoading = false,
  labels: labelOverrides,
  actionProps,
  onSelect,
  onCloseConversation,
  onReopenConversation,
  onDeleteConversation,
  ...props
}: ChatHeadProps) {
  const [now, setNow] = React.useState(() => new Date());
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };

  React.useEffect(() => {
    const interval = window.setInterval(() => setNow(new Date()), 60_000);
    return () => window.clearInterval(interval);
  }, []);

  const preview =
    item.lastMessageSender === "agent"
      ? `${labels.you}${item.messageSnippet}`
      : item.messageSnippet;
  const hasTimestamp = Number.isFinite(item.timestamp.getTime());

  return (
    <TooltipProvider>
      <li
        data-slot="chat-head"
        data-active={selected ? "true" : undefined}
        aria-busy={identityLoading || undefined}
        className={cn(
          "group/chat-head-item relative rounded-sm transition-colors hover:bg-muted motion-reduce:transition-none",
          selected && "bg-muted/60 hover:bg-muted",
          className,
        )}
        {...props}
      >
        <button
          type="button"
          aria-current={selected ? "true" : undefined}
          onClick={() => onSelect(item)}
          className="flex w-full items-center gap-3 rounded-sm border border-transparent py-3 pe-3 ps-2 text-start outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <span aria-hidden="true" className="shrink-0">
            {identityLoading ? (
              <Skeleton className="size-7 rounded-full" />
            ) : (
              <Avatar
                name={item.name}
                size="lg"
                status={item.presence}
                notification={item.unread}
                statusLabel=""
                notificationLabel=""
              >
                {item.avatarSrc ? <AvatarImage src={item.avatarSrc} /> : null}
              </Avatar>
            )}
          </span>

          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-medium text-foreground">
              {identityLoading ? (
                <>
                  <Skeleton
                    className="h-5 w-32 max-w-full"
                    aria-hidden="true"
                  />
                  <span className="sr-only">{labels.loadingIdentity}</span>
                </>
              ) : (
                item.name
              )}
            </span>
            <span className="block truncate text-2xs text-muted-foreground">
              {typingText ? (
                <Marker render={<span />} className="text-2xs">
                  <MarkerContent shimmer className="truncate">
                    {typingText}
                  </MarkerContent>
                </Marker>
              ) : previewContent !== undefined ? (
                previewContent
              ) : (
                preview
              )}
            </span>
            {(item.unread || item.presence) && (
              <span className="sr-only">
                {item.unread ? `${labels.unread} ` : null}
                {item.presence ? labels[item.presence] : null}
              </span>
            )}
          </span>

          {hasTimestamp && (
            <time
              dateTime={item.timestamp.toISOString()}
              title={item.timestamp.toLocaleString()}
              className="shrink-0 whitespace-nowrap text-2xs font-medium text-muted-foreground transition-opacity duration-200 group-hover/chat-head-item:opacity-0 group-focus-within/chat-head-item:opacity-0 motion-reduce:transition-none"
            >
              {formatRelativeTime(item.timestamp, now, labels.now)}
            </time>
          )}
        </button>

        <ChatHeadActions
          item={item}
          onCloseConversation={onCloseConversation}
          onReopenConversation={onReopenConversation}
          onDeleteConversation={onDeleteConversation}
          labels={labels}
          actionProps={actionProps}
        />
      </li>
    </TooltipProvider>
  );
});

export { ChatHead };
