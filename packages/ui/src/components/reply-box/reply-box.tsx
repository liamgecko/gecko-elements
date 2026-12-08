"use client";
import { withRef } from "@geckolabs/elements/lib/with-ref";

import * as React from "react";
import type { GeckoIcon } from "@geckolabs/elements/lib/icon";

import { cn } from "@geckolabs/elements/lib/utils";
import { useControllableState } from "@geckolabs/elements/hooks/use-controllable-state";
import type {
  ReplyBoxActionId,
  ReplyBoxChannel,
  ReplyBoxChannelType,
  ReplyBoxTrayCustomAction,
  ReplyBoxTrayItem,
} from "./reply-box-actions";
import { ReplyBoxContext } from "./reply-box-context";
import { defaultReplyBoxLabels, type ReplyBoxLabels } from "./reply-box-labels";
import { ReplyBoxFooter } from "./reply-box-footer";

export type ReplyBoxVariant = "chat" | "textarea" | "basic";

export type ReplyBoxProps = React.ComponentProps<"div"> & {
  variant?: ReplyBoxVariant;
  channel?: ReplyBoxChannel;
  items?: ReplyBoxTrayItem[];
  expandedHeight?: React.CSSProperties["height"];
  defaultExpanded?: boolean;
  expanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  defaultNoteMode?: boolean;
  noteMode?: boolean;
  onNoteModeChange?: (noteMode: boolean) => void;
  onSend?: () => void;
  sendDisabled?: boolean;
  sending?: boolean;
  labels?: Partial<ReplyBoxLabels>;
  sendIcon?: GeckoIcon;
  stopEnabled?: boolean;
  onStop?: () => void;
};

export const ReplyBox = /* @__PURE__ */ withRef(function ReplyBox({
  className,
  variant = "chat",
  channel,
  items,
  expandedHeight,
  defaultExpanded = false,
  expanded: expandedProp,
  onExpandedChange,
  defaultNoteMode = false,
  noteMode: noteModeProp,
  onNoteModeChange,
  onSend,
  sendDisabled = false,
  sending = false,
  labels: labelOverrides,
  sendIcon,
  stopEnabled,
  onStop,
  children,
  style,
  ...props
}: ReplyBoxProps) {
  const labels = React.useMemo(
    () => ({ ...defaultReplyBoxLabels, ...labelOverrides }),
    [labelOverrides],
  );
  const [expanded, setExpanded] = useControllableState<boolean>({
    value: expandedProp,
    defaultValue: defaultExpanded,
    onChange: onExpandedChange,
  });
  const [noteMode, setNoteMode] = useControllableState<boolean>({
    value: noteModeProp,
    defaultValue: defaultNoteMode,
    onChange: onNoteModeChange,
  });

  const toggleExpanded = React.useCallback(
    () => setExpanded((v) => !v),
    [setExpanded],
  );
  const toggleNoteMode = React.useCallback(
    () => setNoteMode((v) => !v),
    [setNoteMode],
  );

  const [internalChannel, setInternalChannel] = React.useState<ReplyBoxChannel>(
    () => {
      return channel ?? { type: "live-chat", label: labels.selectChannel };
    },
  );

  React.useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- channel data is synchronized by the integrating application
    if (channel) setInternalChannel(channel);
  }, [channel]);

  const setChannel = React.useCallback((next: ReplyBoxChannel) => {
    setInternalChannel(next);
  }, []);

  const resolvedChannel = internalChannel;

  const useWrappedLayout = variant === "chat";

  const containerClassName = cn(
    "border border-border flex flex-col",
    useWrappedLayout
      ? "bg-muted rounded-xl shadow-lg"
      : "bg-background rounded-md",
    variant === "textarea" && "bg-background",
    variant === "basic" &&
      "shadow-md transition-[border-color] has-[[data-slot=reply-box-input]:focus]:border-ring",
    expanded && "h-full min-h-0",
    className,
  );

  const childArray = React.Children.toArray(children);
  const footerIndex = useWrappedLayout
    ? childArray.findIndex(
        (child) => React.isValidElement(child) && child.type === ReplyBoxFooter,
      )
    : -1;
  const wrappedMain =
    footerIndex >= 0
      ? childArray.filter((_, index) => index !== footerIndex)
      : childArray;
  const wrappedFooter = footerIndex >= 0 ? childArray[footerIndex] : null;

  return (
    <ReplyBoxContext.Provider
      value={{
        variant,
        channel: resolvedChannel,
        setChannel,
        expanded,
        toggleExpanded,
        itemsOverride: items,
        noteMode,
        toggleNoteMode,
        onSend,
        sendDisabled,
        sending,
        labels,
        sendIcon,
        stopEnabled,
        onStop,
      }}
    >
      <div
        data-slot="reply-box"
        data-variant={variant}
        data-expanded={expanded ? "true" : undefined}
        data-note={noteMode ? "true" : undefined}
        className={containerClassName}
        style={
          expanded && expandedHeight !== undefined
            ? { ...style, height: expandedHeight }
            : style
        }
        {...props}
      >
        {useWrappedLayout ? (
          <>
            <div
              data-slot="reply-box-panel"
              className={cn(
                "border border-border -mt-px -mx-px rounded-xl",
                expanded && "flex min-h-0 flex-1 flex-col",
                noteMode ? "bg-warning-muted" : "bg-background",
              )}
            >
              {wrappedMain}
            </div>
            {wrappedFooter}
          </>
        ) : (
          children
        )}
      </div>
    </ReplyBoxContext.Provider>
  );
});

export type {
  ReplyBoxActionId,
  ReplyBoxChannel,
  ReplyBoxChannelType,
  ReplyBoxTrayCustomAction,
  ReplyBoxTrayItem,
};
