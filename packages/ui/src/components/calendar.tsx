import * as React from "react";
import {
  DateLib,
  Day,
  DayButton,
  DayPicker,
  getDefaultClassNames,
  Month,
  TZDate,
  type DayButtonProps,
  type DayProps,
  type Formatters,
  type ClassNames,
  type Locale,
  type Matcher,
  type MonthProps,
} from "react-day-picker";
import CalendarSyncIcon from "@hugeicons/core-free-icons/CalendarSyncIcon";
import ChevronDownIcon from "@hugeicons/core-free-icons/ChevronDownIcon";
import ChevronLeftIcon from "@hugeicons/core-free-icons/ChevronLeftIcon";
import ChevronRightIcon from "@hugeicons/core-free-icons/ChevronRightIcon";
import LayoutAlignRightIcon from "@hugeicons/core-free-icons/LayoutAlignRightIcon";
import LayoutRightIcon from "@hugeicons/core-free-icons/LayoutRightIcon";

import { Badge } from "@geckolabs/elements/components/badge";
import { Button, buttonVariants } from "@geckolabs/elements/components/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@geckolabs/elements/components/collapsible";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@geckolabs/elements/components/tooltip";
import { ScrollArea } from "@geckolabs/elements/components/scroll-area";
import { useControllableState } from "@geckolabs/elements/hooks/use-controllable-state";
import { HugeiconsIcon } from "@geckolabs/elements/lib/icon";
import { cn } from "@geckolabs/elements/lib/utils";
import { withRef } from "@geckolabs/elements/lib/with-ref";

type CalendarProps = React.ComponentProps<typeof DayPicker> & {
  bookedDates?: Matcher | Matcher[];
  buttonVariant?: React.ComponentProps<typeof Button>["variant"];
};

function toMatcherArray(matchers: Matcher | Matcher[] | undefined): Matcher[] {
  if (matchers === undefined) return [];
  return Array.isArray(matchers) ? matchers : [matchers];
}

function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  captionLayout = "label",
  buttonVariant = "ghost",
  bookedDates,
  disabled,
  modifiers,
  modifiersClassNames,
  locale,
  formatters,
  components,
  ...props
}: CalendarProps) {
  const defaultClassNames = getDefaultClassNames();
  const hasBookedDates = bookedDates !== undefined;

  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn(
        "rounded-lg border p-3 [--cell-radius:var(--radius-md)] [--cell-size:--spacing(8)] bg-background group/calendar in-data-[slot=card-content]:bg-transparent in-data-[slot=popover-content]:border-0 in-data-[slot=popover-content]:bg-transparent in-data-[slot=dropdown-menu-sub-content]:border-0",
        String.raw`rtl:**:[.rdp-button\_next>svg]:rotate-180`,
        String.raw`rtl:**:[.rdp-button\_previous>svg]:rotate-180`,
        className,
      )}
      captionLayout={captionLayout}
      locale={locale}
      disabled={
        hasBookedDates
          ? [...toMatcherArray(disabled), ...toMatcherArray(bookedDates)]
          : disabled
      }
      modifiers={
        hasBookedDates ? { ...modifiers, booked: bookedDates } : modifiers
      }
      modifiersClassNames={
        hasBookedDates
          ? {
              ...modifiersClassNames,
              booked: "[&>button]:line-through opacity-100",
            }
          : modifiersClassNames
      }
      formatters={{
        formatMonthDropdown: (date) =>
          date.toLocaleString(locale?.code, { month: "short" }),
        ...formatters,
      }}
      classNames={{
        root: cn("w-fit", defaultClassNames.root),
        months: cn(
          "flex gap-4 flex-col md:flex-row relative",
          defaultClassNames.months,
        ),
        month: cn("flex flex-col w-full gap-4", defaultClassNames.month),
        nav: cn(
          "flex items-center gap-1 w-full absolute top-0 inset-x-0 justify-between",
          defaultClassNames.nav,
        ),
        button_previous: cn(
          buttonVariants({ variant: buttonVariant }),
          "size-(--cell-size) aria-disabled:pointer-events-none aria-disabled:opacity-75 p-0 select-none",
          defaultClassNames.button_previous,
        ),
        button_next: cn(
          buttonVariants({ variant: buttonVariant }),
          "size-(--cell-size) aria-disabled:pointer-events-none aria-disabled:opacity-75 p-0 select-none",
          defaultClassNames.button_next,
        ),
        month_caption: cn(
          "flex items-center justify-center h-(--cell-size) w-full px-(--cell-size)",
          defaultClassNames.month_caption,
        ),
        dropdowns: cn(
          "w-full flex items-center text-sm font-medium justify-center h-(--cell-size) gap-1.5",
          defaultClassNames.dropdowns,
        ),
        dropdown_root: cn(
          "relative rounded-(--cell-radius)",
          defaultClassNames.dropdown_root,
        ),
        dropdown: cn(
          "absolute bg-popover inset-0 opacity-0",
          defaultClassNames.dropdown,
        ),
        caption_label: cn(
          "select-none font-medium",
          captionLayout === "label"
            ? "text-sm"
            : "rounded-(--cell-radius) flex items-center gap-1 text-sm [&>svg]:text-muted-foreground [&>svg]:size-3.5",
          defaultClassNames.caption_label,
        ),
        month_grid: cn("w-full border-collapse", defaultClassNames.month_grid),
        weekdays: cn("flex", defaultClassNames.weekdays),
        weekday: cn(
          "text-muted-foreground rounded-(--cell-radius) flex-1 font-normal text-[0.8rem] select-none",
          defaultClassNames.weekday,
        ),
        week: cn("flex w-full mt-2", defaultClassNames.week),
        week_number_header: cn(
          "select-none w-(--cell-size)",
          defaultClassNames.week_number_header,
        ),
        week_number: cn(
          "text-[0.8rem] select-none text-muted-foreground",
          defaultClassNames.week_number,
        ),
        day: cn(
          "relative w-full rounded-(--cell-radius) h-full p-0 text-center group/day aspect-square select-none",
          defaultClassNames.day,
        ),
        range_start: cn(
          "rounded-s-(--cell-radius) bg-muted relative after:bg-muted after:absolute after:inset-y-0 after:w-4 after:end-0 z-0 isolate",
          defaultClassNames.range_start,
        ),
        range_middle: cn("rounded-none", defaultClassNames.range_middle),
        range_end: cn(
          "rounded-e-(--cell-radius) bg-muted relative after:bg-muted after:absolute after:inset-y-0 after:w-4 after:start-0 z-0 isolate",
          defaultClassNames.range_end,
        ),
        today: cn(
          "bg-muted text-foreground rounded-(--cell-radius) data-[selected=true]:rounded-none",
          defaultClassNames.today,
        ),
        outside: cn(
          "text-muted-foreground aria-selected:text-muted-foreground",
          defaultClassNames.outside,
        ),
        disabled: cn(
          "text-muted-foreground pointer-events-none opacity-75",
          defaultClassNames.disabled,
        ),
        hidden: cn("invisible", defaultClassNames.hidden),
        ...classNames,
      }}
      components={{
        Root: ({ className, rootRef, ...props }) => {
          return (
            <div
              data-slot="calendar"
              ref={rootRef}
              className={cn(className)}
              {...props}
            />
          );
        },
        Chevron: ({ className, orientation, ...props }) => {
          if (orientation === "left") {
            return (
              <HugeiconsIcon
                icon={ChevronLeftIcon}
                className={cn("rtl:rotate-180 size-4", className)}
                {...props}
              />
            );
          }

          if (orientation === "right") {
            return (
              <HugeiconsIcon
                icon={ChevronRightIcon}
                className={cn("rtl:rotate-180 size-4", className)}
                {...props}
              />
            );
          }

          return (
            <HugeiconsIcon
              icon={ChevronDownIcon}
              className={cn("size-4", className)}
              {...props}
            />
          );
        },
        DayButton: ({ ...props }) => (
          <CalendarDayButton locale={locale} {...props} />
        ),
        WeekNumber: ({ children, ...props }) => {
          return (
            <td {...props}>
              <div className="flex size-(--cell-size) items-center justify-center text-center">
                {children}
              </div>
            </td>
          );
        },
        ...components,
      }}
      {...props}
    />
  );
}

function CalendarDayButton({
  className,
  day,
  modifiers,
  locale,
  ...props
}: React.ComponentProps<typeof DayButton> & { locale?: Partial<Locale> }) {
  const defaultClassNames = getDefaultClassNames();

  const ref = React.useRef<HTMLButtonElement>(null);
  React.useEffect(() => {
    if (modifiers.focused) ref.current?.focus();
  }, [modifiers.focused]);

  return (
    <Button
      ref={ref}
      variant="ghost"
      size="icon"
      data-day={day.date.toLocaleDateString(locale?.code)}
      data-selected-single={
        modifiers.selected &&
        !modifiers.range_start &&
        !modifiers.range_end &&
        !modifiers.range_middle
      }
      data-range-start={modifiers.range_start}
      data-range-end={modifiers.range_end}
      data-range-middle={modifiers.range_middle}
      className={cn(
        "data-[selected-single=true]:bg-primary data-[selected-single=true]:text-primary-foreground data-[selected-single=true]:font-medium data-[selected-single=true]:hover:bg-primary data-[selected-single=true]:hover:text-primary-foreground",
        "data-[range-middle=true]:bg-muted data-[range-middle=true]:text-foreground data-[range-middle=true]:font-medium data-[range-middle=true]:hover:bg-muted data-[range-middle=true]:hover:text-foreground",
        "data-[range-start=true]:bg-primary data-[range-start=true]:text-primary-foreground data-[range-start=true]:font-medium data-[range-start=true]:hover:bg-primary data-[range-start=true]:hover:text-primary-foreground",
        "data-[range-end=true]:bg-primary data-[range-end=true]:text-primary-foreground data-[range-end=true]:font-medium data-[range-end=true]:hover:bg-primary data-[range-end=true]:hover:text-primary-foreground",
        "relative isolate z-10 flex aspect-square size-auto w-full min-w-(--cell-size) flex-col gap-1 border-0 leading-none font-normal focus-visible:relative focus-visible:z-10 data-[range-end=true]:rounded-(--cell-radius) data-[range-end=true]:rounded-e-(--cell-radius) data-[range-middle=true]:rounded-none data-[range-start=true]:rounded-(--cell-radius) data-[range-start=true]:rounded-s-(--cell-radius) [&>span]:text-2xs [&>span]:opacity-70",
        defaultClassNames.day,
        className,
      )}
      {...props}
    />
  );
}

type CalendarScheduleStatus = {
  label: string;
  /** A CSS color or a reference to an Elements color token. */
  color: string;
  backgroundColor?: string;
  /** Color mixed into the background at 2% on hover and focus. */
  hoverColor?: string;
  textColor?: string;
};

type CalendarScheduleEntry = {
  id: string;
  title: string;
  start: Date;
  /** The exclusive end of the entry. Omit for a point in time. */
  end?: Date;
  /** Optional day-specific start times to show in the agenda. */
  dayStarts?: readonly Date[];
  allDay?: boolean;
  /** Override whether the entry appears in the In progress group today. */
  inProgress?: boolean;
  status: CalendarScheduleStatus;
  /** Label and value rows displayed below the preview dates. */
  metadata?: readonly { label: string; value: React.ReactNode }[];
  href?: string;
};

type ScheduledEntry = {
  entry: CalendarScheduleEntry;
  firstDay: string;
  lastDay: string;
};

type ScheduleSegment = {
  entry: ScheduledEntry;
  firstColumn: number;
  lastColumn: number;
  lane: number;
};

const visibleLanes = 2;

function placeEntries(
  entries: readonly CalendarScheduleEntry[],
  getDayKey: (date: Date) => string,
): ScheduledEntry[] {
  return entries
    .filter(
      ({ start, end }) =>
        Number.isFinite(+start) &&
        (!end || (Number.isFinite(+end) && end >= start)),
    )
    .map((entry) => ({
      entry,
      firstDay: getDayKey(entry.start),
      lastDay: getDayKey(
        entry.end && entry.end > entry.start
          ? new Date(+entry.end - 1)
          : entry.start,
      ),
    }))
    .sort((first, second) => +first.entry.start - +second.entry.start);
}

function layoutWeeks(
  weeks: readonly (readonly string[])[],
  entries: readonly ScheduledEntry[],
) {
  const spans = entries.filter(({ firstDay, lastDay }) => firstDay !== lastDay);
  const singleDays = entries.filter(
    ({ firstDay, lastDay }) => firstDay === lastDay,
  );
  let previousLanes = new Map<string, number>();

  return weeks.map((dates) => {
    const lanes = Array.from({ length: visibleLanes }, () =>
      dates.map(() => false),
    );
    const days = dates.map(() => ({
      segments: [] as ScheduleSegment[],
      overflow: 0,
    }));
    const currentLanes = new Map<string, number>();
    const candidates = [
      ...spans.filter(({ entry }) => previousLanes.has(entry.id)),
      ...spans.filter(({ entry }) => !previousLanes.has(entry.id)),
      ...singleDays,
    ];

    for (const entry of candidates) {
      const firstColumn = dates.findIndex((date) => date >= entry.firstDay);
      if (firstColumn < 0 || dates[firstColumn] > entry.lastDay) continue;
      const nextColumn = dates.findIndex((date) => date > entry.lastDay);
      const lastColumn = nextColumn === -1 ? dates.length - 1 : nextColumn - 1;

      const fits = (lane: boolean[]) =>
        !lane.slice(firstColumn, lastColumn + 1).some(Boolean);
      const preferredLane = previousLanes.get(entry.entry.id);
      const lane =
        preferredLane !== undefined && fits(lanes[preferredLane])
          ? preferredLane
          : lanes.findIndex(fits);

      if (lane === -1) {
        for (let column = firstColumn; column <= lastColumn; column++) {
          days[column].overflow++;
        }
        continue;
      }

      lanes[lane].fill(true, firstColumn, lastColumn + 1);
      days[firstColumn].segments.push({ entry, firstColumn, lastColumn, lane });
      currentLanes.set(entry.entry.id, lane);
    }

    previousLanes = currentLanes;
    return days;
  });
}

function getAgendaGroups(
  entries: readonly ScheduledEntry[],
  day: string,
  now: Date,
  isToday: boolean,
) {
  const items = entries.filter(
    ({ firstDay, lastDay }) => firstDay <= day && lastDay >= day,
  );
  if (!isToday) return [{ label: undefined, items }];

  const inProgress = entries.filter(
    ({ entry, firstDay, lastDay }) =>
      entry.inProgress ??
      (firstDay <= day &&
        lastDay >= day &&
        entry.start <= now &&
        Boolean(entry.end && entry.end > now)),
  );
  const inProgressIds = new Set(inProgress.map(({ entry }) => entry.id));
  const remaining = items.filter(({ entry }) => !inProgressIds.has(entry.id));

  return [
    { label: "In progress", items: inProgress },
    {
      label: "Later today",
      items: remaining.filter(({ entry }) => entry.start > now),
    },
    {
      label: "Earlier today",
      items: remaining.filter(({ entry }) => entry.start <= now),
    },
  ];
}

type CalendarScheduleProps = Omit<
  React.ComponentPropsWithRef<"div">,
  "children"
> & {
  entries: readonly CalendarScheduleEntry[];
  legend?: readonly CalendarScheduleStatus[];
  selectedDate?: Date;
  defaultSelectedDate?: Date;
  onSelectedDateChange?: (date: Date) => void;
  agendaOpen?: boolean;
  defaultAgendaOpen?: boolean;
  onAgendaOpenChange?: (open: boolean) => void;
  timeZone?: string;
  locale?: Locale;
  now?: Date;
  renderPreviewDetails?: (entry: CalendarScheduleEntry) => React.ReactNode;
  renderRecordAction?: (entry: CalendarScheduleEntry) => React.ReactNode;
};

type ScheduleHover = {
  entryId: string;
  day: string;
};

type ScheduleContextValue = {
  entries: readonly ScheduledEntry[];
  selectedDay: string;
  hoveredEntry: ScheduleHover | null;
  focusedId: string | null;
  setHoveredEntry: (hover: ScheduleHover | null) => void;
  setFocusedId: (id: string | null) => void;
  showAgenda: (date: Date, trigger: HTMLButtonElement) => void;
  showPreview: (
    entry: CalendarScheduleEntry,
    date: Date,
    trigger: HTMLButtonElement,
  ) => void;
  time: Intl.DateTimeFormat;
  date: Intl.DateTimeFormat;
};
const ScheduleContext = React.createContext<ScheduleContextValue | null>(null);
const ScheduleMonthContext = React.createContext(
  new Map<string, ReturnType<typeof layoutWeeks>[number][number]>(),
);

function useSchedule() {
  const context = React.useContext(ScheduleContext);
  if (!context)
    throw new Error("Schedule parts must be within CalendarSchedule.");
  return context;
}

const statusSurface =
  "border border-[color:color-mix(in_oklch,var(--schedule-status)_36%,var(--schedule-status-background))] border-s-3 border-s-(color:--schedule-status) bg-(--schedule-status-background) text-(color:--schedule-status-text)";

function statusStyle(status: CalendarScheduleStatus) {
  return {
    "--schedule-status": status.color,
    "--schedule-status-background":
      status.backgroundColor ?? "var(--muted-background)",
    "--schedule-status-hover-color": status.hoverColor,
    "--schedule-status-text": status.textColor ?? "var(--foreground)",
  } as React.CSSProperties;
}

function ScheduleMonth(props: MonthProps) {
  const { entries } = useSchedule();
  const days = React.useMemo(() => {
    const weeks = props.calendarMonth.weeks.map(({ days }) =>
      days.map(({ isoDate }) => isoDate),
    );
    const layout = layoutWeeks(weeks, entries);
    return new Map(
      weeks.flatMap((week, row) =>
        week.map((day, column) => [day, layout[row][column]]),
      ),
    );
  }, [entries, props.calendarMonth]);

  return (
    <ScheduleMonthContext.Provider value={days}>
      <Month {...props} />
    </ScheduleMonthContext.Provider>
  );
}

function ScheduleDayButton({ className, modifiers, ...props }: DayButtonProps) {
  return (
    <DayButton
      {...props}
      modifiers={modifiers}
      className={cn(
        buttonVariants({ variant: "ghost", size: "icon-xs" }),
        "aspect-square h-auto max-w-full rounded-full leading-none",
        modifiers.outside && "text-muted-foreground",
        modifiers.today && "bg-muted",
        modifiers.selected &&
          "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground",
        className,
      )}
    />
  );
}

function ScheduleBar({
  segment,
  day,
}: {
  segment: ScheduleSegment;
  day: DayProps["day"];
}) {
  const schedule = useSchedule();
  const { entry, firstDay } = segment.entry;
  const highlighted =
    schedule.hoveredEntry?.entryId === entry.id ||
    schedule.focusedId === entry.id;
  const extraDays = segment.lastColumn - segment.firstColumn;
  const style = {
    ...statusStyle(entry.status),
    gridRow: segment.lane + 1,
    "--schedule-extra-days": extraDays,
  } as React.CSSProperties;

  function findCell(
    trigger: HTMLButtonElement,
    matches: (cell: HTMLTableCellElement) => boolean,
  ) {
    const cells = trigger.closest("tr")?.cells;
    return (
      cells &&
      Array.from(cells)
        .slice(segment.firstColumn, segment.lastColumn + 1)
        .find(matches)
    );
  }

  function cellAtPointer(event: React.MouseEvent<HTMLButtonElement>) {
    return findCell(event.currentTarget, (cell) => {
      const { left, right } = cell.getBoundingClientRect();
      return event.clientX >= left && event.clientX < right;
    });
  }

  function updateHover(event: React.PointerEvent<HTMLButtonElement>) {
    if (event.pointerType === "touch") return;
    const hoveredDay = extraDays
      ? (cellAtPointer(event)?.dataset.day ?? day.isoDate)
      : day.isoDate;
    if (
      schedule.hoveredEntry?.entryId !== entry.id ||
      schedule.hoveredEntry.day !== hoveredDay
    ) {
      schedule.setHoveredEntry({ entryId: entry.id, day: hoveredDay });
    }
  }

  return (
    <Button
      variant="outline"
      size="sm"
      data-slot="calendar-schedule-entry"
      data-spans-days={extraDays > 0 || undefined}
      data-highlighted={highlighted}
      className={cn(
        "relative col-start-1 h-6 min-w-0 justify-start gap-1 overflow-hidden px-1 text-start font-medium focus-visible:z-20",
        // A spanned day also covers the padding and divider between adjacent cells.
        "w-[calc(100%_+_var(--schedule-extra-days)_*_(100%_+_--spacing(2)_+_1px))]",
        statusSurface,
        "[--schedule-status-hover:color-mix(in_oklab,var(--schedule-status-background)_98%,var(--schedule-status-hover-color,var(--color-black)))] hover:bg-(--schedule-status-hover) hover:text-(color:--schedule-status-text) data-[highlighted=true]:bg-(--schedule-status-hover)",
      )}
      style={style}
      title={entry.title}
      aria-label={`${entry.title}, ${entry.status.label}`}
      onPointerEnter={updateHover}
      onPointerMove={extraDays ? updateHover : undefined}
      onPointerLeave={() => schedule.setHoveredEntry(null)}
      onFocus={() => schedule.setFocusedId(entry.id)}
      onBlur={() => schedule.setFocusedId(null)}
      onClick={(event) => {
        const trigger = event.currentTarget;
        const cell =
          event.detail === 0
            ? findCell(
                trigger,
                (cell) => cell.dataset.day === schedule.selectedDay,
              )
            : cellAtPointer(event);
        const dateTime = cell?.dataset.dateTime;
        schedule.showPreview(
          entry,
          dateTime ? new Date(Number(dateTime)) : day.date,
          trigger,
        );
      }}
    >
      {!entry.allDay && firstDay === day.isoDate && (
        <time
          dateTime={entry.start.toISOString()}
          className="hidden shrink-0 font-normal @4xl:inline"
        >
          {schedule.time.format(entry.start)}
        </time>
      )}
      <span className="truncate">{entry.title}</span>
    </Button>
  );
}

function ScheduleDay({
  day,
  modifiers,
  children,
  className,
  ...props
}: DayProps) {
  const { showAgenda, date, hoveredEntry } = useSchedule();
  const layout = React.useContext(ScheduleMonthContext).get(day.isoDate);
  const overflow = layout?.overflow ?? 0;
  const weekend = day.date.getDay() === 0 || day.date.getDay() === 6;

  return (
    <Day
      {...props}
      day={day}
      modifiers={modifiers}
      data-date-time={+day.date}
      data-entry-hovered={hoveredEntry?.day === day.isoDate || undefined}
      onClick={(event) => {
        if (
          event.target instanceof Element &&
          !event.target.closest("button")
        ) {
          event.currentTarget.querySelector("button")?.click();
        }
      }}
      className={cn(
        "h-24 cursor-pointer border-e border-b border-border p-1 align-top last:border-e-transparent [&_button]:cursor-pointer",
        // The spanning button belongs to its first cell even when the pointer is over a later date.
        "hover:[&:not(:has([data-spans-days]:hover))]:bg-muted-background data-[entry-hovered=true]:bg-muted-background",
        modifiers.outside && "bg-muted-background/50",
        modifiers.selected &&
          !modifiers.outside &&
          !weekend &&
          "bg-muted-background",
        className,
      )}
    >
      {children}
      <div className="mt-1 grid min-w-0 grid-cols-1 grid-rows-2 gap-0.5">
        {layout?.segments.map((segment) => (
          <ScheduleBar
            key={segment.entry.entry.id}
            segment={segment}
            day={day}
          />
        ))}
        {/* Empty tracks keep entries aligned with neighbouring cells. */}
        <div
          aria-hidden="true"
          className="pointer-events-none col-start-1 row-start-1 h-6"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none col-start-1 row-start-2 h-6"
        />
      </div>
      {overflow > 0 && (
        <Button
          variant="ghost"
          size="sm"
          className="h-6 max-w-full px-1 font-medium"
          aria-label={`${overflow} more on ${date.format(day.date)}`}
          onClick={(event) => showAgenda(day.date, event.currentTarget)}
        >
          <span className="truncate">+{overflow} more</span>
        </Button>
      )}
    </Day>
  );
}

const scheduleComponents = {
  Day: ScheduleDay,
  DayButton: ScheduleDayButton,
  Month: ScheduleMonth,
};

const scheduleClassNames = {
  month_caption: "sr-only",
  month_grid: "w-full table-fixed border-separate border-spacing-0",
  weekday:
    "border-b border-border bg-muted-background px-1 py-2 text-start text-xs font-medium text-muted-foreground @sm:px-2",
} satisfies Partial<ClassNames>;

function StatusBadge({ status }: { status: CalendarScheduleStatus }) {
  return (
    <Badge
      variant="light"
      size="xs"
      bordered
      rounded
      leftIcon={
        <span className="inline-grid shrink-0 place-items-center">
          <span
            className="size-2 rounded-full bg-(--schedule-status)"
            style={statusStyle(status)}
          />
        </span>
      }
    >
      {status.label}
    </Badge>
  );
}

function SchedulePreviewMetadata({
  entry,
  dateFormat,
  timestampFormat,
}: {
  entry: CalendarScheduleEntry;
  dateFormat: Intl.DateTimeFormat;
  timestampFormat: Intl.DateTimeFormat;
}) {
  const end = entry.end && entry.end > entry.start ? entry.end : undefined;
  const endDate = end && entry.allDay ? new Date(+end - 1) : end;
  const format = entry.allDay ? dateFormat : timestampFormat;

  return (
    <dl className="divide-y divide-border border-b border-border">
      <div className="space-y-1 pb-3">
        <dt className="text-2xs text-muted-foreground">Starts</dt>
        <dd className="text-sm">
          <time dateTime={entry.start.toISOString()}>
            {format.format(entry.start)}
          </time>
        </dd>
      </div>
      {endDate && (
        <div className="space-y-1 py-3">
          <dt className="text-2xs text-muted-foreground">Ends</dt>
          <dd className="text-sm">
            <time dateTime={endDate.toISOString()}>
              {format.format(endDate)}
            </time>
          </dd>
        </div>
      )}
      {entry.metadata?.map(({ label, value }) => (
        <div key={label} className="space-y-1 py-3">
          <dt className="text-2xs text-muted-foreground">{label}</dt>
          <dd className="text-sm wrap-break-word">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

const scheduleAgendaWidth = "w-36 @lg:w-48 @2xl:w-56 @5xl:w-64";

const CalendarSchedule = /* @__PURE__ */ withRef(function CalendarSchedule({
  entries,
  legend,
  selectedDate,
  defaultSelectedDate,
  onSelectedDateChange,
  agendaOpen,
  defaultAgendaOpen = true,
  onAgendaOpenChange,
  timeZone,
  locale,
  now: suppliedNow,
  renderPreviewDetails,
  renderRecordAction,
  className,
  dir,
  ...props
}: CalendarScheduleProps) {
  const now = suppliedNow ?? new Date();
  const [selected, setSelected] = useControllableState({
    value: selectedDate,
    defaultValue: defaultSelectedDate ?? now,
    onChange: onSelectedDateChange,
  });
  const [open, setOpen] = useControllableState({
    value: agendaOpen,
    defaultValue: defaultAgendaOpen,
    onChange: onAgendaOpenChange,
  });
  const [previewId, setPreviewId] = React.useState<string | null>(null);
  const [hoveredEntry, setHoveredEntry] = React.useState<ScheduleHover | null>(
    null,
  );
  const [focusedId, setFocusedId] = React.useState<string | null>(null);
  const [focusRequest, setFocusRequest] = React.useState<
    "heading" | "restore" | null
  >(null);
  const panelHeading = React.useRef<HTMLHeadingElement>(null);
  const gridTrigger = React.useRef<HTMLButtonElement>(null);
  const agendaTrigger = React.useRef<string | null>(null);
  const agendaItems = React.useRef(new Map<string, HTMLButtonElement>());

  const dateLib = React.useMemo(
    () => new DateLib({ timeZone, locale }),
    [timeZone, locale],
  );
  const getDayKey = React.useCallback(
    (date: Date) =>
      dateLib.format(
        timeZone ? new TZDate(+date, timeZone) : date,
        "yyyy-MM-dd",
      ),
    [dateLib, timeZone],
  );
  const selectedDay = getDayKey(selected);
  // Keyboard navigation and entries on adjacent days can keep a different month in view.
  const [view, setView] = React.useState({ month: selected, selectedDay });
  const month = view.selectedDay === selectedDay ? view.month : selected;
  if (view.selectedDay !== selectedDay) {
    setView({ month: selected, selectedDay });
  }
  const agendaToggleLabel = open ? "Collapse agenda" : "Expand agenda";
  const today = getDayKey(now) === selectedDay;
  const formats = React.useMemo(() => {
    const format = (options: Intl.DateTimeFormatOptions) =>
      new Intl.DateTimeFormat(locale?.code, { timeZone, ...options });
    return {
      month: format({ month: "long", year: "numeric" }),
      date: format({ dateStyle: "long" }),
      weekday: format({ weekday: "long" }),
      weekdays: format({ weekday: "short" }),
      time: format({ hour: "2-digit", minute: "2-digit" }),
      timestamp: format({ dateStyle: "long", timeStyle: "short" }),
    };
  }, [locale, timeZone]);
  const formatters = React.useMemo<Partial<Formatters>>(
    () => ({ formatWeekdayName: (day) => formats.weekdays.format(day) }),
    [formats.weekdays],
  );
  const placed = React.useMemo(
    () => placeEntries(entries, getDayKey),
    [entries, getDayKey],
  );
  const groups = getAgendaGroups(placed, selectedDay, now, today).filter(
    ({ items }) => items.length,
  );
  const total = groups.reduce((sum, { items }) => sum + items.length, 0);
  const preview = groups
    .flatMap(({ items }) => items)
    .find(({ entry }) => entry.id === previewId)?.entry;
  const recordAction =
    preview &&
    (renderRecordAction
      ? renderRecordAction(preview)
      : preview.href && (
          <a className={buttonVariants({ size: "sm" })} href={preview.href}>
            Open record
            <HugeiconsIcon
              icon={ChevronRightIcon}
              data-icon="inline-end"
              aria-hidden
              className="rtl:rotate-180"
            />
          </a>
        ));
  const statuses =
    legend ??
    Array.from(
      new Map(entries.map(({ status }) => [status.label, status])).values(),
    );

  React.useEffect(() => {
    if (!open || !focusRequest) return;
    const trigger = agendaTrigger.current
      ? agendaItems.current.get(agendaTrigger.current)
      : gridTrigger.current;
    const target =
      focusRequest === "restore" && trigger?.isConnected
        ? trigger
        : panelHeading.current;
    target?.focus();
    setFocusRequest(null);
  }, [open, focusRequest]);

  function selectDate(date: Date) {
    setSelected(date);
    setView({ month: date, selectedDay: getDayKey(date) });
    setPreviewId(null);
    setHoveredEntry(null);
  }

  function navigate(amount: number) {
    const zonedMonth = timeZone ? new TZDate(+month, timeZone) : month;
    selectDate(dateLib.addMonths(dateLib.startOfMonth(zonedMonth), amount));
  }

  function showAgenda(date: Date, trigger: HTMLButtonElement) {
    gridTrigger.current = trigger;
    agendaTrigger.current = null;
    setSelected(date);
    setView({ month, selectedDay: getDayKey(date) });
    setPreviewId(null);
    setOpen(true);
    setFocusRequest("heading");
  }

  function showPreview(
    entry: CalendarScheduleEntry,
    date: Date,
    trigger: HTMLButtonElement,
  ) {
    showAgenda(date, trigger);
    setPreviewId(entry.id);
  }

  function closePreview() {
    setPreviewId(null);
    setFocusRequest("restore");
  }

  function changeOpen(next: boolean) {
    setOpen(next);
    if (!next) setFocusRequest(null);
  }

  function agendaTime(entry: CalendarScheduleEntry) {
    if (entry.allDay) return "All day";
    const dayStart = entry.dayStarts?.find(
      (start) => Number.isFinite(+start) && getDayKey(start) === selectedDay,
    );
    return formats.time.format(dayStart ?? entry.start);
  }

  return (
    <div
      data-slot="calendar-schedule"
      dir={dir}
      {...props}
      className={cn("@container min-w-0 space-y-3", className)}
    >
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-1">
          <Button
            variant="outline"
            size="icon-sm"
            aria-label="Previous month"
            onClick={() => navigate(-1)}
          >
            <HugeiconsIcon icon={ChevronLeftIcon} className="rtl:rotate-180" />
          </Button>
          <Button
            variant="outline"
            size="icon-sm"
            aria-label="Next month"
            onClick={() => navigate(1)}
          >
            <HugeiconsIcon icon={ChevronRightIcon} className="rtl:rotate-180" />
          </Button>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => selectDate(suppliedNow ?? new Date())}
        >
          <HugeiconsIcon
            icon={CalendarSyncIcon}
            data-icon="inline-start"
            aria-hidden
          />
          Today
        </Button>
        <h2 className="ms-1 text-sm font-semibold" aria-live="polite">
          {formats.month.format(month)}
        </h2>
      </div>
      <Collapsible
        open={open}
        onOpenChange={changeOpen}
        className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] overflow-hidden rounded-lg border border-border bg-background"
      >
        <div className="min-w-0">
          <ScheduleContext.Provider
            value={{
              entries: placed,
              selectedDay,
              hoveredEntry,
              focusedId,
              setHoveredEntry,
              setFocusedId,
              showAgenda,
              showPreview,
              date: formats.date,
              time: formats.time,
            }}
          >
            <DayPicker
              mode="single"
              required
              showOutsideDays
              hideNavigation
              weekStartsOn={1}
              dir={dir}
              today={now}
              month={month}
              selected={selected}
              onMonthChange={(month) => setView({ month, selectedDay })}
              onSelect={selectDate}
              locale={locale}
              timeZone={timeZone}
              components={scheduleComponents}
              formatters={formatters}
              classNames={scheduleClassNames}
            />
          </ScheduleContext.Provider>
          {statuses.length > 0 && (
            <ul
              aria-label="Schedule statuses"
              className="flex flex-wrap gap-x-3 gap-y-1 px-3 py-2 text-2xs font-medium text-muted-foreground"
            >
              {statuses.map((status) => (
                <li key={status.label} className="flex items-center gap-1.5">
                  <span
                    aria-hidden="true"
                    className={cn("h-2.5 w-3.5 rounded-sm", statusSurface)}
                    style={statusStyle(status)}
                  />
                  {status.label}
                </li>
              ))}
            </ul>
          )}
        </div>
        <aside
          aria-label="Day agenda"
          className={cn(
            "relative min-w-0 overflow-hidden border-s border-border bg-muted-background transition-[width] duration-200 ease-linear motion-reduce:transition-none",
            open ? scheduleAgendaWidth : "w-12",
          )}
        >
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger
                render={
                  <CollapsibleTrigger
                    render={
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        className="absolute end-3 top-3 z-10"
                        aria-label={agendaToggleLabel}
                      />
                    }
                  />
                }
              >
                <HugeiconsIcon
                  icon={open ? LayoutAlignRightIcon : LayoutRightIcon}
                  aria-hidden
                />
              </TooltipTrigger>
              <TooltipContent side="bottom">{agendaToggleLabel}</TooltipContent>
            </Tooltip>
          </TooltipProvider>
          <CollapsibleContent
            className={cn(
              scheduleAgendaWidth,
              "absolute inset-y-0 start-0 flex min-h-0 flex-col transition-opacity duration-200 ease-linear data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none",
            )}
            onKeyDown={(event) => {
              if (event.key !== "Escape" || event.defaultPrevented || !preview)
                return;
              event.preventDefault();
              closePreview();
            }}
          >
            {preview ? (
              <div className="min-w-0 shrink-0 space-y-2 border-b border-border p-3">
                <div className="pe-8">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="-ms-1.5 h-auto min-h-7 max-w-full justify-start text-start whitespace-normal has-data-[icon=inline-start]:ps-0.5"
                    onClick={closePreview}
                  >
                    <HugeiconsIcon
                      icon={ChevronLeftIcon}
                      data-icon="inline-start"
                      aria-hidden
                      className="rtl:rotate-180"
                    />
                    Back to agenda
                  </Button>
                </div>
                <div className="flex min-w-0 flex-col items-start gap-1">
                  <h3
                    ref={panelHeading}
                    tabIndex={-1}
                    className="line-clamp-2 text-base font-semibold wrap-break-word"
                  >
                    {preview.title}
                  </h3>
                  <StatusBadge status={preview.status} />
                </div>
              </div>
            ) : (
              <div className="min-w-0 shrink-0 border-b border-border p-3 pe-12">
                <p className="text-xs text-muted-foreground">
                  {today ? "Today · " : ""}
                  {formats.weekday.format(selected)}
                </p>
                <h3
                  ref={panelHeading}
                  tabIndex={-1}
                  className="text-base font-semibold"
                >
                  {formats.date.format(selected)}
                </h3>
                <p className="text-xs text-muted-foreground">
                  {total} {total === 1 ? "entry" : "entries"}
                </p>
              </div>
            )}
            <ScrollArea
              key={preview ? `preview:${preview.id}` : selectedDay}
              className="min-h-0 min-w-0 flex-1"
            >
              <div className="space-y-3 p-3">
                {preview ? (
                  <div className="space-y-3">
                    <SchedulePreviewMetadata
                      entry={preview}
                      dateFormat={formats.date}
                      timestampFormat={formats.timestamp}
                    />
                    {renderPreviewDetails?.(preview)}
                  </div>
                ) : total === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    Nothing scheduled for this day.
                  </p>
                ) : (
                  groups.map(({ label, items }) => (
                    <div key={label ?? "agenda"} className="space-y-2">
                      {label && (
                        <h4 className="text-2xs font-medium text-muted-foreground">
                          {label}
                        </h4>
                      )}
                      {items.map((item) => (
                        <Button
                          key={item.entry.id}
                          variant="outline"
                          size="sm"
                          className="h-auto w-full justify-between gap-3 rounded-md p-3 text-start text-sm whitespace-normal hover:border-input-hover has-data-[icon=inline-end]:pe-3"
                          onClick={() => {
                            agendaTrigger.current = item.entry.id;
                            setPreviewId(item.entry.id);
                            setFocusRequest("heading");
                          }}
                          ref={(element) => {
                            if (element)
                              agendaItems.current.set(item.entry.id, element);
                            else agendaItems.current.delete(item.entry.id);
                          }}
                        >
                          <span className="min-w-0 space-y-1">
                            <span className="flex flex-wrap items-center gap-1.5">
                              <span className="text-2xs font-normal text-muted-foreground">
                                {agendaTime(item.entry)}
                              </span>
                              <StatusBadge status={item.entry.status} />
                            </span>
                            <span className="block wrap-break-word">
                              {item.entry.title}
                            </span>
                          </span>
                          <HugeiconsIcon
                            icon={ChevronRightIcon}
                            data-icon="inline-end"
                            aria-hidden
                            className="self-center text-muted-foreground rtl:rotate-180"
                          />
                        </Button>
                      ))}
                    </div>
                  ))
                )}
              </div>
            </ScrollArea>
            {recordAction && (
              <footer className="flex shrink-0 justify-end border-t border-border p-3">
                {recordAction}
              </footer>
            )}
          </CollapsibleContent>
        </aside>
      </Collapsible>
    </div>
  );
});

export {
  Calendar,
  CalendarDayButton,
  CalendarSchedule,
  type CalendarScheduleEntry,
  type CalendarScheduleProps,
  type CalendarScheduleStatus,
};
