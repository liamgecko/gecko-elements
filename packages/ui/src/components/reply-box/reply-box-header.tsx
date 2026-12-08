"use client";
import { withRef } from "@geckolabs/elements/lib/with-ref";

import * as React from "react";
import ContractIcon from "@hugeicons/core-free-icons/ArrowShrink02Icon";
import ExpandIcon from "@hugeicons/core-free-icons/ArrowExpand01Icon";
import { HugeiconsIcon } from "@geckolabs/elements/lib/icon";

import { Button } from "@geckolabs/elements/components/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@geckolabs/elements/components/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@geckolabs/elements/components/tooltip";

import { useReplyBox } from "./reply-box-context";
import type { ReplyBoxChannel, ReplyBoxChannelType } from "./reply-box-actions";

export type ReplyBoxHeaderProps = React.ComponentProps<"div"> & {
  showChannelSwitcher?: boolean;
  showExpand?: boolean;
  channelSwitcher?: React.ReactNode;
  expandDisabled?: boolean;
  channels?: { type: ReplyBoxChannelType; label: string }[];
  channel?: ReplyBoxChannel;
};

export const ReplyBoxHeader = /* @__PURE__ */ withRef(function ReplyBoxHeader({
  showChannelSwitcher = false,
  showExpand = false,
  channelSwitcher,
  expandDisabled,
  channels,
  channel: channelProp,
  className,
  ...props
}: ReplyBoxHeaderProps) {
  const ctx = useReplyBox();
  const channel = channelProp ?? ctx.channel;
  const expanded = ctx.expanded;
  const toggleExpanded = ctx.toggleExpanded;
  const noteMode = ctx.noteMode;
  const { labels } = ctx;

  const [open, setOpen] = React.useState(false);

  const options = React.useMemo(
    () =>
      channels ??
      ([
        { type: "live-chat", label: "Live chat" },
        { type: "email", label: "Email" },
        { type: "live-chat", label: "WhatsApp" },
      ] as const),
    [channels],
  );

  const selectedKey = `${channel.type}:${channel.label}`;

  return (
    <div
      data-slot="reply-box-header"
      className={[
        "flex shrink-0 items-center justify-between gap-2 px-2 py-2 border-b border-border",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...props}
    >
      {channelSwitcher ??
        (showChannelSwitcher ? (
          <DropdownMenu
            searchable
            searchPlaceholder={labels.searchChannels}
            open={noteMode ? false : open}
            onOpenChange={(next) => {
              if (noteMode) return;
              setOpen(next);
            }}
          >
            <DropdownMenuTrigger
              render={
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  dropdown
                  className="px-1.5"
                  disabled={noteMode}
                  title={noteMode ? labels.channelSwitchDisabled : undefined}
                >
                  <span className="truncate">
                    {channel.label || labels.selectChannel}
                  </span>
                </Button>
              }
            />
            <DropdownMenuContent className="w-56">
              <DropdownMenuGroup>
                <DropdownMenuRadioGroup
                  value={selectedKey}
                  onValueChange={(value) => {
                    const next = options.find(
                      (c) => `${c.type}:${c.label}` === value,
                    );
                    if (next) ctx.setChannel(next);
                    setOpen(false);
                  }}
                >
                  {options.map((c) => (
                    <DropdownMenuRadioItem
                      key={`${c.type}:${c.label}`}
                      value={`${c.type}:${c.label}`}
                    >
                      {c.label}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <div />
        ))}

      {showExpand ? (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  aria-label={expanded ? labels.collapse : labels.expand}
                  aria-expanded={expanded}
                  disabled={expandDisabled}
                  onClick={toggleExpanded}
                >
                  {expanded ? (
                    <HugeiconsIcon
                      icon={ContractIcon}
                      className="size-3.5"
                      strokeWidth={2.2}
                    />
                  ) : (
                    <HugeiconsIcon
                      icon={ExpandIcon}
                      className="size-3.5"
                      strokeWidth={2.2}
                    />
                  )}
                </Button>
              }
            />
            <TooltipContent side="top">
              <p>{expanded ? labels.collapse : labels.expand}</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      ) : null}
    </div>
  );
});
