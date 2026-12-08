"use client";
import { withRef } from "@geckolabs/elements/lib/with-ref";

import * as React from "react";
import { Picker as EmojiMartPicker } from "emoji-mart";
import emojiData from "@emoji-mart/data";
import { emojiPickerLocales } from "./emoji-picker-locales";
import { getEmojiPickerCategoryIcons } from "./emoji-picker-icons";
import SmilePlus from "@hugeicons/core-free-icons/SmilePlusIcon";
import { HugeiconsIcon } from "@geckolabs/elements/lib/icon";

import { Button } from "@geckolabs/elements/components/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@geckolabs/elements/components/popover";
import { cn } from "@geckolabs/elements/lib/utils";
import { useControllableState } from "@geckolabs/elements/hooks/use-controllable-state";

import "./emoji-picker.css";

/** Picker options stay behind Elements; consumers do not import the engine. */
export type EmojiPickerOptions = {
  data?: unknown;
  categoryIcons?: Record<string, { svg?: string; src?: string }>;
  locale?: string;
  i18n?: Record<string, unknown>;
  autoFocus?: boolean;
  previewPosition?: "top" | "bottom" | "none";
  navPosition?: "top" | "bottom" | "none";
  skinTonePosition?: "preview" | "search" | "none";
  searchPosition?: "sticky" | "static" | "none";
  theme?: "auto" | "light" | "dark";
  perLine?: number;
  emojiButtonSize?: number;
  emojiSize?: number;
  [option: string]: unknown;
};

export type EmojiPickerSelection = {
  native?: string;
  id?: string;
  shortcodes?: string;
  [property: string]: unknown;
};

// Emoji Mart renders in a shadow root. Keep its layout/controls, but inherit
// Elements tokens instead of its independent OS-based colour palette.
const EMOJI_MART_TOKEN_STYLES = `
  :host #root {
    --color-a: var(--popover-foreground);
    --color-b: var(--muted-foreground);
    --color-c: var(--muted-foreground);
    color: var(--popover-foreground);
    background-color: var(--popover);
  }
  #root input, #root button { color: inherit; }
  #root .sticky, #root .menu { background-color: var(--popover); }
  #root .search input { background-color: var(--muted); border-radius: var(--radius-sm); }
  #root .search input:focus { background-color: var(--background); box-shadow: inset 0 0 0 2px var(--ring); }
  #root .search .icon { color: var(--muted-foreground); }
  #root #nav .bar { background-color: var(--primary); }
  #root #nav button[aria-selected] { color: var(--primary); }
  #root .menu input:checked + .option { box-shadow: 0 0 0 2px var(--ring); }
  #root .option:hover { color: var(--accent-foreground); background-color: var(--accent); }
  #root .scroll::-webkit-scrollbar-thumb { border-color: var(--popover); }
`;

/** Default quick-reaction emojis used by the tray. */
export const DEFAULT_TRAY_EMOJIS = [
  "👍",
  "❤️",
  "😂",
  "😮",
  "😢",
  "👏",
] as const;

type EmojiPickerView = "picker" | "tray";

type EmojiPickerContextValue = {
  defaultView: EmojiPickerView;
  trayEmojis: readonly string[];
  showPickerFromTray: boolean;
  onEmojiSelect?: (emoji: string, selection: EmojiPickerSelection) => void;
  pickerProps?: EmojiPickerOptions;
  close: () => void;
};

const EmojiPickerContext = React.createContext<EmojiPickerContextValue | null>(
  null,
);

const EmojiPickerEscapeContext = React.createContext<(() => void) | null>(null);

function useEmojiPicker(component: string) {
  const context = React.useContext(EmojiPickerContext);
  if (!context) {
    throw new Error(`${component} must be used within EmojiPicker.`);
  }
  return context;
}

type EmojiPickerProps = {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /**
   * What the trigger opens by default when `EmojiPickerContent` has no
   * children. `"picker"` opens the full emoji panel; `"tray"` opens the
   * quick-reaction tray.
   * @default "picker"
   */
  defaultView?: EmojiPickerView;
  /**
   * Quick-reaction emojis when using the tray.
   * @default DEFAULT_TRAY_EMOJIS
   */
  trayEmojis?: readonly string[];
  /**
   * When using the tray, whether it includes a control that opens the full
   * emoji panel. Set to `false` for tray-only selection.
   * @default true
   */
  showPickerFromTray?: boolean;
  onEmojiSelect?: (emoji: string, selection: EmojiPickerSelection) => void;
  pickerProps?: EmojiPickerOptions;
  children: React.ReactNode;
};

function EmojiPicker({
  defaultView = "picker",
  trayEmojis = DEFAULT_TRAY_EMOJIS,
  showPickerFromTray = true,
  onEmojiSelect,
  pickerProps,
  open: openProp,
  onOpenChange,
  defaultOpen,
  children,
}: EmojiPickerProps) {
  const [open, setOpen] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen ?? false,
    onChange: onOpenChange,
  });

  const handleEmojiSelect = React.useCallback(
    (emoji: string, selection: EmojiPickerSelection) => {
      onEmojiSelect?.(emoji, selection);
      setOpen(false);
    },
    [onEmojiSelect, setOpen],
  );

  const contextValue = React.useMemo<EmojiPickerContextValue>(
    () => ({
      defaultView,
      trayEmojis,
      showPickerFromTray,
      pickerProps,
      onEmojiSelect: handleEmojiSelect,
      close: () => setOpen(false),
    }),
    [
      defaultView,
      trayEmojis,
      showPickerFromTray,
      pickerProps,
      handleEmojiSelect,
      setOpen,
    ],
  );

  return (
    <EmojiPickerContext.Provider value={contextValue}>
      <Popover data-slot="emoji-picker" open={open} onOpenChange={setOpen}>
        {children}
      </Popover>
    </EmojiPickerContext.Provider>
  );
}

const EmojiPickerTrigger: React.NamedExoticComponent<
  React.ComponentProps<typeof PopoverTrigger>
> = /* @__PURE__ */ withRef(function EmojiPickerTrigger({
  ...props
}: React.ComponentProps<typeof PopoverTrigger>) {
  return <PopoverTrigger data-slot="emoji-picker-trigger" {...props} />;
});

const EmojiPickerContent = /* @__PURE__ */ withRef(function EmojiPickerContent({
  className,
  side,
  align,
  alignOffset = 0,
  sideOffset = 8,
  children,
  ...props
}: React.ComponentProps<typeof PopoverContent>) {
  const { defaultView, close } = useEmojiPicker("EmojiPickerContent");
  const resolvedSide = side ?? (defaultView === "tray" ? "top" : "bottom");
  const resolvedAlign = align ?? (defaultView === "tray" ? "start" : "center");

  return (
    <PopoverContent
      data-slot="emoji-picker-content"
      side={resolvedSide}
      align={resolvedAlign}
      alignOffset={alignOffset}
      sideOffset={sideOffset}
      className={cn(
        "w-auto gap-0 overflow-hidden p-0",
        defaultView === "tray" &&
          (!children ||
            (React.isValidElement(children) &&
              children.type === EmojiPickerTray)) &&
          "rounded-full",
        className,
      )}
      {...props}
    >
      <EmojiPickerEscapeContext.Provider value={close}>
        {children ??
          (defaultView === "tray" ? <EmojiPickerTray /> : <EmojiPickerPanel />)}
      </EmojiPickerEscapeContext.Provider>
    </PopoverContent>
  );
});

type EmojiPickerTrayProps = React.ComponentProps<"div"> & {
  /** Controlled open state for the nested full picker. */
  pickerOpen?: boolean;
  onPickerOpenChange?: (open: boolean) => void;
};

const EmojiPickerTray = /* @__PURE__ */ withRef(function EmojiPickerTray({
  className,
  pickerOpen: pickerOpenProp,
  onPickerOpenChange,
  onKeyDown,
  ...props
}: EmojiPickerTrayProps) {
  const { trayEmojis, showPickerFromTray, onEmojiSelect } =
    useEmojiPicker("EmojiPickerTray");
  const [pickerOpen, setPickerOpen] = useControllableState({
    value: pickerOpenProp,
    defaultValue: false,
    onChange: onPickerOpenChange,
  });
  const [activeIndex, setActiveIndex] = React.useState(0);

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;

    const keys = [
      "ArrowLeft",
      "ArrowRight",
      "ArrowUp",
      "ArrowDown",
      "Home",
      "End",
    ];
    if (!keys.includes(event.key)) return;

    const buttons = Array.from(
      event.currentTarget.querySelectorAll<HTMLButtonElement>(
        "button:not(:disabled)",
      ),
    );
    const currentIndex = buttons.indexOf(
      event.target instanceof HTMLButtonElement
        ? event.target
        : buttons[activeIndex],
    );
    const lastIndex = buttons.length - 1;
    let nextIndex = currentIndex;

    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = lastIndex;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      nextIndex = currentIndex >= lastIndex ? 0 : currentIndex + 1;
    }
    if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      nextIndex = currentIndex <= 0 ? lastIndex : currentIndex - 1;
    }

    event.preventDefault();
    setActiveIndex(nextIndex);
    buttons[nextIndex]?.focus();
  }

  return (
    <div
      data-slot="emoji-picker-tray"
      role="toolbar"
      aria-orientation="horizontal"
      aria-label="Quick reactions"
      className={cn("flex items-center p-1", className)}
      onKeyDown={handleKeyDown}
      {...props}
    >
      {trayEmojis.map((emoji, index) => (
        <Button
          key={`${emoji}-${index}`}
          type="button"
          variant="ghost"
          size="icon-xs"
          className="hover:bg-muted size-8 rounded-full text-lg leading-none transition-transform duration-100 ease-out"
          aria-label={`React with ${emoji}`}
          tabIndex={activeIndex === index ? 0 : -1}
          onFocus={() => setActiveIndex(index)}
          onClick={() => onEmojiSelect?.(emoji, { native: emoji })}
        >
          <span aria-hidden>{emoji}</span>
        </Button>
      ))}

      {showPickerFromTray ? (
        <Popover open={pickerOpen} onOpenChange={setPickerOpen}>
          <PopoverTrigger
            render={
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className={cn(
                  "text-muted-foreground size-8 rounded-full",
                  pickerOpen && "bg-muted text-foreground",
                )}
                aria-label="Open emoji picker"
                aria-expanded={pickerOpen}
                tabIndex={activeIndex === trayEmojis.length ? 0 : -1}
                onFocus={() => setActiveIndex(trayEmojis.length)}
              >
                <HugeiconsIcon
                  icon={SmilePlus}
                  strokeWidth={2.25}
                  aria-hidden="true"
                />
              </Button>
            }
          />
          <PopoverContent
            side="top"
            align="end"
            sideOffset={10}
            className="w-auto gap-0 overflow-hidden p-0"
          >
            <EmojiPickerEscapeContext.Provider
              value={() => setPickerOpen(false)}
            >
              <EmojiPickerPanel />
            </EmojiPickerEscapeContext.Provider>
          </PopoverContent>
        </Popover>
      ) : null}
    </div>
  );
});

export type EmojiPickerPanelProps = React.ComponentProps<"div"> & {
  pickerProps?: EmojiPickerOptions;
};

const EmojiPickerPanel = /* @__PURE__ */ withRef(function EmojiPickerPanel({
  className,
  pickerProps,
  onKeyDownCapture,
  ...props
}: EmojiPickerPanelProps) {
  const { onEmojiSelect, pickerProps: rootPickerProps } =
    useEmojiPicker("EmojiPickerPanel");
  const dismissOnEscape = React.useContext(EmojiPickerEscapeContext);
  const containerRef = React.useRef<HTMLDivElement>(null);
  const instanceRef = React.useRef<EmojiMartPicker | null>(null);
  const resolvedPickerProps = { ...rootPickerProps, ...pickerProps };
  const options = {
    perLine: 9,
    emojiButtonSize: 36,
    emojiSize: 24,
    emojiButtonRadius: "var(--radius-sm)",
    ...resolvedPickerProps,
    data: resolvedPickerProps.data ?? emojiData,
    i18n:
      resolvedPickerProps.i18n ??
      emojiPickerLocales[resolvedPickerProps.locale ?? "en"] ??
      emojiPickerLocales.en,
    // Elements owns selection/closing; callers configure the picker, not its lifecycle.
    onEmojiSelect: (selection: EmojiPickerSelection) =>
      onEmojiSelect?.(
        selection.native ?? selection.shortcodes ?? "",
        selection,
      ),
  };
  const optionsRef = React.useRef(options);
  optionsRef.current = options;

  React.useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const picker = new EmojiMartPicker({
      ...optionsRef.current,
      categoryIcons: {
        ...getEmojiPickerCategoryIcons(),
        ...optionsRef.current.categoryIcons,
      },
    });
    picker.injectStyles(EMOJI_MART_TOKEN_STYLES);
    instanceRef.current = picker;
    container.appendChild(picker as unknown as Node);
    return () => {
      (picker as unknown as HTMLElement).remove();
      instanceRef.current = null;
    };
  }, []);

  React.useEffect(() => {
    instanceRef.current?.update(options);
  });

  return (
    <div
      data-slot="emoji-picker-panel"
      className={cn(
        "emoji-picker-panel bg-popover text-popover-foreground",
        className,
      )}
      {...props}
      onKeyDownCapture={(event) => {
        onKeyDownCapture?.(event);
        // Emoji Mart consumes Escape in its shadow root; let the owning overlay close first.
        if (
          event.key === "Escape" &&
          !event.defaultPrevented &&
          dismissOnEscape
        ) {
          event.preventDefault();
          event.stopPropagation();
          dismissOnEscape();
        }
      }}
    >
      <div ref={containerRef} />
    </div>
  );
});

export {
  EmojiPicker,
  EmojiPickerTrigger,
  EmojiPickerContent,
  EmojiPickerTray,
  EmojiPickerPanel,
  type EmojiPickerView,
};
