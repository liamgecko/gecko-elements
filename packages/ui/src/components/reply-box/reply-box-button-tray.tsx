"use client";

import { inertProps } from "@geckolabs/elements/lib/inert";
import * as React from "react";
import EllipsisIcon from "@hugeicons/core-free-icons/EllipsisIcon";
import MessageSquare from "@hugeicons/core-free-icons/MessageSquareIcon";
import { HugeiconsIcon } from "@geckolabs/elements/lib/icon";

import { Button } from "@geckolabs/elements/components/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@geckolabs/elements/components/dropdown-menu";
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
import type {
  ReplyBoxActionId,
  ReplyBoxTrayCustomAction,
  ReplyBoxTrayItem,
} from "./reply-box-actions";
import { useReplyBox } from "./reply-box-context";

function useResizeObserverWidth<T extends HTMLElement>() {
  const ref = React.useRef<T | null>(null);
  const [width, setWidth] = React.useState(0);

  React.useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;

    const ro = new ResizeObserver(() => {
      setWidth(el.clientWidth);
    });
    ro.observe(el);
    setWidth(el.clientWidth);
    return () => ro.disconnect();
  }, []);

  return { ref, width } as const;
}

export type ReplyBoxButtonTrayProps = {
  items: ReplyBoxTrayItem[];
  className?: string;
  /** Shared delay for all tray tooltips. Defaults to 0 for consistent timing. */
  tooltipDelay?: number;
};

export function ReplyBoxButtonTray({
  items,
  className,
  tooltipDelay = 0,
}: ReplyBoxButtonTrayProps) {
  const { noteMode, toggleNoteMode, labels } = useReplyBox();

  const itemsKey = React.useMemo(
    () => items.map((item) => getReplyBoxTrayItemKey(item)).join("|"),
    [items],
  );
  const pinned = React.useMemo(() => items.slice(0, 2), [items]);
  const candidates = React.useMemo(() => items.slice(2), [items]);

  const { ref: containerRef, width: containerWidth } =
    useResizeObserverWidth<HTMLDivElement>();

  const overflowBtnRef = React.useRef<HTMLButtonElement | null>(null);
  const overflowMeasureRef = React.useRef<HTMLButtonElement | null>(null);

  const pinnedMeasureRefs = React.useMemo(
    () => pinned.map(() => React.createRef<HTMLDivElement>()),
    [pinned],
  );
  const candidateMeasureRefs = React.useMemo(() => {
    const refs: Record<
      string,
      ReturnType<typeof React.createRef<HTMLButtonElement>>
    > = {};
    for (const item of candidates) {
      refs[getReplyBoxTrayItemKey(item)] = React.createRef<HTMLButtonElement>();
    }
    return refs;
  }, [candidates]);

  const [visibleCandidateCount, setVisibleCandidateCount] = React.useState(
    candidates.length,
  );
  const [showOverflow, setShowOverflow] = React.useState(false);

  const compute = React.useCallback(() => {
    const container = containerRef.current;
    if (!container) return;

    const overflowWidth =
      overflowBtnRef.current?.offsetWidth ??
      overflowMeasureRef.current?.offsetWidth ??
      0;

    const style = getComputedStyle(container);
    const gap = Number.parseFloat(style.columnGap || "0") || 0;
    const safety = 2;

    const pinnedWidths = pinnedMeasureRefs.map(
      (r) => r.current?.offsetWidth ?? 0,
    );
    const pinnedTotal =
      pinnedWidths.reduce((a, b) => a + b, 0) +
      Math.max(0, pinnedWidths.length - 1) * gap;

    const candidateWidths: number[] = [];
    for (const item of candidates) {
      const key = getReplyBoxTrayItemKey(item);
      const w = candidateMeasureRefs[key]?.current?.offsetWidth ?? 0;
      if (w === 0) return;
      candidateWidths.push(w);
    }

    const fit = (withOverflow: boolean) => {
      const overflowTotal = withOverflow ? overflowWidth : 0;
      const base = pinnedTotal + (withOverflow ? gap + overflowTotal : 0);

      let used = base;
      let count = 0;
      for (const w of candidateWidths) {
        const next = used + gap + w;
        if (next + safety <= containerWidth) {
          used = next;
          count += 1;
        } else {
          break;
        }
      }

      if (withOverflow && count > 0) {
        if (used + gap + safety > containerWidth) {
          count -= 1;
        }
      }

      return Math.max(0, count);
    };

    const fitNoOverflow = fit(false);
    if (fitNoOverflow >= candidates.length) {
      setShowOverflow(false);
      setVisibleCandidateCount(candidates.length);
      return;
    }

    setShowOverflow(true);
    setVisibleCandidateCount(fit(true));
  }, [
    candidateMeasureRefs,
    candidates,
    containerRef,
    containerWidth,
    pinnedMeasureRefs,
  ]);

  React.useLayoutEffect(() => {
    const raf = requestAnimationFrame(() => compute());
    return () => cancelAnimationFrame(raf);
  }, [compute, containerWidth, noteMode, itemsKey]);

  const inline = candidates.slice(0, visibleCandidateCount);
  const overflow = candidates.slice(visibleCandidateCount);

  const renderBuiltinAction = React.useCallback(
    (id: ReplyBoxActionId, opts: { ref?: React.Ref<HTMLButtonElement> }) => {
      const action = getReplyBoxAction(id);
      const isNote = id === "note-mode";
      const noteIcon = noteMode ? MessageSquare : action.icon;
      const noteLabel =
        isNote && noteMode
          ? labels.returnToReply
          : (labels.actions?.[id] ?? action.label);
      const Icon = isNote ? noteIcon : action.icon;
      const onClick = isNote ? toggleNoteMode : undefined;

      return (
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                ref={opts.ref}
                type="button"
                variant="ghost-light"
                size="icon-sm"
                onClick={onClick}
              >
                {renderGeckoIcon(Icon, getReplyBoxActionIconProps(id))}
                <span className="sr-only">{noteLabel}</span>
              </Button>
            }
          />
          <TooltipContent side="top">
            <p>{noteLabel}</p>
          </TooltipContent>
        </Tooltip>
      );
    },
    [labels, noteMode, toggleNoteMode],
  );

  const renderCustomIconButton = React.useCallback(
    (
      action: ReplyBoxTrayCustomAction,
      opts: { ref?: React.Ref<HTMLButtonElement> },
    ) => {
      const Icon = action.icon;
      return (
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                ref={opts.ref}
                type="button"
                variant="ghost-light"
                size="icon-sm"
                disabled={action.disabled}
                loading={action.loading}
                aria-pressed={action.pressed}
                onClick={action.onClick}
              >
                {renderGeckoIcon(Icon, replyBoxActionIconProps)}
                <span className="sr-only">{action.label}</span>
              </Button>
            }
          />
          <TooltipContent side="top">
            <p>{action.label}</p>
          </TooltipContent>
        </Tooltip>
      );
    },
    [],
  );

  const renderTrayItem = React.useCallback(
    (item: ReplyBoxTrayItem, opts: { ref?: React.Ref<HTMLButtonElement> }) => {
      if (isReplyBoxTrayBuiltin(item)) {
        return renderBuiltinAction(item, opts);
      }
      if (item.render) {
        return item.render;
      }
      return renderCustomIconButton(item, opts);
    },
    [renderBuiltinAction, renderCustomIconButton],
  );

  const renderOverflowMenuItem = React.useCallback(
    (item: ReplyBoxTrayItem) => {
      const key = getReplyBoxTrayItemKey(item);

      if (isReplyBoxTrayBuiltin(item)) {
        const action = getReplyBoxAction(item);
        const isNote = item === "note-mode";
        const Icon = isNote
          ? noteMode
            ? MessageSquare
            : action.icon
          : action.icon;
        const label =
          isNote && noteMode
            ? labels.returnToReply
            : (labels.actions?.[item] ?? action.label);
        const onClick = isNote ? toggleNoteMode : undefined;

        return (
          <DropdownMenuItem key={key} onClick={onClick}>
            {renderGeckoIcon(Icon, getReplyBoxActionIconProps(item, "size-4"))}
            <span>{label}</span>
          </DropdownMenuItem>
        );
      }

      if (item.overflowRender) {
        return <React.Fragment key={key}>{item.overflowRender}</React.Fragment>;
      }

      const Icon = item.icon;
      return (
        <DropdownMenuItem
          key={key}
          disabled={item.disabled || item.loading}
          aria-busy={item.loading}
          onClick={item.onClick}
        >
          {renderGeckoIcon(Icon, { className: "size-4", "aria-hidden": true })}
          <span>{item.label}</span>
        </DropdownMenuItem>
      );
    },
    [labels, noteMode, toggleNoteMode],
  );

  const renderMeasureButton = React.useCallback((item: ReplyBoxTrayItem) => {
    if (isReplyBoxTrayBuiltin(item)) {
      const action = getReplyBoxAction(item);
      const Icon = action.icon;
      return (
        <>
          {renderGeckoIcon(Icon, getReplyBoxActionIconProps(item))}
          <span className="sr-only">{action.label}</span>
        </>
      );
    }

    const Icon = item.icon;
    return (
      <>
        {renderGeckoIcon(Icon, replyBoxActionIconProps)}
        <span className="sr-only">{item.label}</span>
      </>
    );
  }, []);

  return (
    <TooltipProvider delay={tooltipDelay}>
      <div
        ref={containerRef}
        data-slot="reply-box-tray"
        className={cn(
          "relative flex flex-nowrap items-center gap-0.5 overflow-hidden",
          className,
        )}
      >
        {pinned.map((item, index) => {
          const key = getReplyBoxTrayItemKey(item);
          return (
            <div
              key={key}
              ref={pinnedMeasureRefs[index]}
              className="inline-flex shrink-0 items-center"
            >
              {renderTrayItem(item, {})}
            </div>
          );
        })}

        {inline.map((item) => {
          const key = getReplyBoxTrayItemKey(item);
          return (
            <React.Fragment key={key}>
              {renderTrayItem(item, {})}
            </React.Fragment>
          );
        })}

        {showOverflow ? (
          <DropdownMenu>
            <Tooltip>
              <DropdownMenuTrigger
                render={(triggerProps) => (
                  <TooltipTrigger
                    {...triggerProps}
                    render={
                      <Button
                        ref={overflowBtnRef}
                        type="button"
                        variant="ghost-light"
                        size="icon-sm"
                        aria-label={labels.moreActions}
                      >
                        <HugeiconsIcon
                          icon={EllipsisIcon}
                          className="size-4"
                          aria-hidden
                        />
                      </Button>
                    }
                  />
                )}
              />
              <TooltipContent side="top">
                <p>{labels.moreActions}</p>
              </TooltipContent>
            </Tooltip>
            <DropdownMenuContent side="top" align="end" className="w-56">
              <DropdownMenuGroup>
                {overflow.map((item) => renderOverflowMenuItem(item))}
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : null}

        <div
          className="absolute -z-10 h-0 w-0 overflow-hidden opacity-0 pointer-events-none"
          aria-hidden
          {...inertProps(true)}
        >
          <Button
            ref={overflowMeasureRef}
            type="button"
            variant="ghost-light"
            size="icon-sm"
            tabIndex={-1}
          >
            <HugeiconsIcon icon={EllipsisIcon} className="size-4" aria-hidden />
          </Button>
          {candidates.map((item) => {
            const key = getReplyBoxTrayItemKey(item);
            return (
              <Button
                key={key}
                ref={candidateMeasureRefs[key]}
                type="button"
                variant="ghost-light"
                size="icon-sm"
                tabIndex={-1}
              >
                {renderMeasureButton(item)}
              </Button>
            );
          })}
        </div>
      </div>
    </TooltipProvider>
  );
}
