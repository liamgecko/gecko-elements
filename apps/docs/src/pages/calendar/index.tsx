import { useState } from "react";
import { addDays } from "date-fns";
import { Link, useSearchParams } from "react-router-dom";
import ChevronRightIcon from "@hugeicons/core-free-icons/ChevronRightIcon";
import { buttonVariants } from "@geckolabs/elements/components/button";
import { Card, CardContent } from "@geckolabs/elements/components/card";
import { HugeiconsIcon } from "@geckolabs/elements/lib/icon";
import type { DateRange } from "react-day-picker";
import {
  Calendar,
  CalendarSchedule,
  type CalendarScheduleEntry,
} from "@geckolabs/elements/components/calendar";
import { Code } from "@/components/layout/docs-code";
import { ComponentExample } from "@/components/layout/component-example";
import { DocsApiTable } from "@/components/layout/docs-api-table";
import { DocsDoDont } from "@/components/layout/docs-do-dont";
import { DocsExternalLink } from "@/components/layout/docs-external-link";
import { DocsPageLink } from "@/components/layout/docs-page-link";
import {
  ChildSection,
  HeaderSection,
  MainSection,
} from "@/components/layout/docs-section";

const scheduleCompleted = {
  label: "Complete",
  color: "var(--schedule-example-complete)",
  hoverColor: "var(--schedule-example-complete-hover)",
  backgroundColor: "var(--muted-background)",
  textColor: "var(--muted-foreground)",
};
const scheduleInProgress = {
  label: "In progress",
  color: "var(--schedule-example-in-progress)",
  hoverColor: "var(--schedule-example-in-progress-hover)",
  backgroundColor: "var(--success-muted)",
  textColor: "var(--success-muted-foreground)",
};
const scheduleUpcoming = {
  label: "Upcoming",
  color: "var(--schedule-example-upcoming)",
  hoverColor: "var(--schedule-example-upcoming-hover)",
  backgroundColor: "var(--info-muted)",
  textColor: "var(--info-muted-foreground)",
};

const scheduleRecords: CalendarScheduleEntry[] = [
  {
    id: "briefing",
    title: "Team briefing",
    start: new Date("2026-12-07T09:00:00Z"),
    status: scheduleCompleted,
  },
  {
    id: "daily-review",
    title: "Daily review",
    start: new Date("2026-12-08T09:00:00Z"),
    status: scheduleCompleted,
  },
  {
    id: "planning-workshop",
    title: "Planning workshop",
    start: new Date("2026-12-08T10:30:00Z"),
    end: new Date("2026-12-08T13:00:00Z"),
    status: scheduleInProgress,
    metadata: [{ label: "Location", value: "Main Campus · West Hall" }],
  },
  {
    id: "project-review",
    title: "Project review",
    start: new Date("2026-12-08T14:00:00Z"),
    status: scheduleUpcoming,
  },
  {
    id: "handover",
    title: "Team handover",
    start: new Date("2026-12-08T16:00:00Z"),
    status: scheduleUpcoming,
  },
  {
    id: "training",
    title: "Training days",
    start: new Date("2026-12-11T09:30:00Z"),
    end: new Date("2026-12-15T16:00:00Z"),
    dayStarts: [new Date("2026-12-12T10:00:00Z")],
    status: scheduleUpcoming,
  },
  {
    id: "intake",
    title: "January intake support",
    start: new Date("2026-12-29T10:00:00Z"),
    end: new Date("2027-01-04T16:00:00Z"),
    status: scheduleUpcoming,
  },
];
const scheduleEntries = scheduleRecords.map((entry) => ({
  ...entry,
  href: `?record=${encodeURIComponent(entry.id)}#schedule`,
}));
const scheduleNow = new Date("2026-12-08T11:30:00Z");

function renderScheduleDetails(entry: CalendarScheduleEntry) {
  if (entry.id !== "planning-workshop") return null;

  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,--spacing(24)),1fr))] gap-2">
      {[
        { label: "Registered", value: 128 },
        { label: "On waitlist", value: 12 },
      ].map(({ label, value }) => (
        <Card key={label} size="sm">
          <CardContent>
            <dl>
              <dt className="text-2xs text-muted-foreground">{label}</dt>
              <dd className="text-lg font-semibold">{value}</dd>
            </dl>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function renderScheduleRecordAction(entry: CalendarScheduleEntry) {
  if (!entry.href) return null;

  return (
    <Link to={entry.href} className={buttonVariants({ size: "sm" })}>
      Open record
      <HugeiconsIcon
        icon={ChevronRightIcon}
        data-icon="inline-end"
        aria-hidden
        className="rtl:rotate-180"
      />
    </Link>
  );
}

function ScheduleRecord({ entry }: { entry: CalendarScheduleEntry }) {
  const format = new Intl.DateTimeFormat(undefined, {
    timeZone: "Europe/London",
    dateStyle: "long",
    timeStyle: "short",
  });
  const details = [
    { label: "Starts", value: format.format(entry.start) },
    ...(entry.end ? [{ label: "Ends", value: format.format(entry.end) }] : []),
    ...(entry.metadata ?? []),
  ];

  return (
    <div className="max-w-lg space-y-4">
      <Link
        className={buttonVariants({ variant: "outline", size: "sm" })}
        to={{ search: "", hash: "#schedule" }}
      >
        Back to calendar
      </Link>
      <div className="space-y-1">
        <h3 className="text-lg font-semibold">{entry.title}</h3>
        <p className="text-sm text-muted-foreground">{entry.status.label}</p>
      </div>
      <dl className="divide-y divide-border border-b border-border">
        {details.map(({ label, value }) => (
          <div key={label} className="space-y-1 py-3">
            <dt className="text-2xs text-muted-foreground">{label}</dt>
            <dd className="text-sm">{value}</dd>
          </div>
        ))}
      </dl>
      {renderScheduleDetails(entry)}
    </div>
  );
}

export function CalendarPage() {
  const [searchParams] = useSearchParams();
  const record = scheduleEntries.find(
    (entry) => entry.id === searchParams.get("record"),
  );
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [dateRange, setDateRange] = useState<DateRange | undefined>({
    from: new Date(new Date().getFullYear(), 0, 12),
    to: addDays(new Date(new Date().getFullYear(), 0, 12), 30),
  });
  const [dropdownDate, setDropdownDate] = useState<Date | undefined>(
    new Date(),
  );
  const year = new Date().getFullYear();
  const [bookedDate, setBookedDate] = useState<Date | undefined>(
    new Date(year, 0, 6),
  );
  const bookedDates = Array.from(
    { length: 15 },
    (_, i) => new Date(year, 0, 12 + i),
  );

  const importSnippet = `import { Calendar, CalendarSchedule } from "@geckolabs/elements/components/calendar"`;

  const basicExampleSnippet = `<Calendar
  mode="single"
  selected={date}
  onSelect={setDate}
/>`;

  const dateRangeSnippet = `<Calendar
  mode="range"
  defaultMonth={dateRange?.from}
  selected={dateRange}
  onSelect={setDateRange}
  numberOfMonths={2}
/>`;

  const monthYearSnippet = `const currentYear = new Date().getFullYear()

<Calendar
  mode="single"
  selected={date}
  onSelect={setDate}
  captionLayout="dropdown"
  startMonth={new Date(currentYear - 10, 0)}
  endMonth={new Date(currentYear + 10, 11)}
/>`;

  const bookedDatesSnippet = `<Calendar
  mode="single"
  defaultMonth={date}
  selected={date}
  onSelect={setDate}
  bookedDates={bookedDates}
/>`;

  const scheduleSnippet = `<CalendarSchedule
  entries={scheduleEntries}
  legend={[scheduleInProgress, scheduleCompleted, scheduleUpcoming]}
  timeZone="Europe/London"
  renderPreviewDetails={renderScheduleDetails}
  renderRecordAction={renderScheduleRecordAction}
/>`;

  return (
    <div>
      <HeaderSection
        id="overview"
        title="Calendar"
        description="Use Calendar to pick dates and CalendarSchedule to browse scheduled entries."
      />

      <MainSection
        id="usage"
        title="Usage"
        description={
          <>
            Use Calendar inside a{" "}
            <DocsPageLink to="/components/date-picker">
              Date picker
            </DocsPageLink>{" "}
            for choosing future or general dates. Standalone Calendar on a page
            is uncommon in Gecko today.
            <br />
            <br />
            Avoid using it for date of birth — use a{" "}
            <DocsPageLink to="/components/date-field">Date field</DocsPageLink>.
            Use <Code>CalendarSchedule</Code> to show dated entries with an
            agenda.
          </>
        }
      >
        <ChildSection
          id="usage-import"
          title="Import"
          description="Import Calendar for date selection and CalendarSchedule for the schedule view."
        >
          <ComponentExample>
            <Code
              variant="block"
              language="tsx"
              code={importSnippet}
              showCopyButton
              copyLabel="Copy import"
            />
          </ComponentExample>
        </ChildSection>
      </MainSection>

      <MainSection
        id="basic"
        title="Basic example"
        description={
          <>
            A single date using <Code>mode=&quot;single&quot;</Code> with{" "}
            <Code>selected</Code> and <Code>onSelect</Code>. Use this when the
            person is choosing one day.
          </>
        }
      >
        <ComponentExample>
          <div className="space-y-6">
            <Calendar mode="single" selected={date} onSelect={setDate} />
            <Code
              variant="block"
              language="tsx"
              code={basicExampleSnippet}
              showCopyButton
              copyLabel="Copy example"
            />
          </div>
        </ComponentExample>
      </MainSection>

      <MainSection
        id="date-range"
        title="Date range"
        description={
          <>
            A start and end date using <Code>mode=&quot;range&quot;</Code>. This
            example also sets <Code>numberOfMonths=&#123;2&#125;</Code>. Use
            this when the person is choosing a start and end date.
          </>
        }
      >
        <ComponentExample>
          <div className="space-y-6">
            <Calendar
              mode="range"
              defaultMonth={dateRange?.from}
              selected={dateRange}
              onSelect={setDateRange}
              numberOfMonths={2}
            />
            <Code
              variant="block"
              language="tsx"
              code={dateRangeSnippet}
              showCopyButton
              copyLabel="Copy example"
            />
          </div>
        </ComponentExample>
      </MainSection>

      <MainSection
        id="month-year"
        title="Month and year selector"
        description={
          <>
            Month and year dropdowns using{" "}
            <Code>captionLayout=&quot;dropdown&quot;</Code>. Always set{" "}
            <Code>startMonth</Code> and <Code>endMonth</Code> to boundaries that
            match the task.
          </>
        }
      >
        <ComponentExample>
          <div className="space-y-6">
            <Calendar
              mode="single"
              selected={dropdownDate}
              onSelect={setDropdownDate}
              captionLayout="dropdown"
              startMonth={new Date(year - 10, 0)}
              endMonth={new Date(year + 10, 11)}
            />
            <Code
              variant="block"
              language="tsx"
              code={monthYearSnippet}
              showCopyButton
              copyLabel="Copy example"
            />
          </div>
        </ComponentExample>
      </MainSection>

      <MainSection
        id="booked-dates"
        title="Booked dates"
        description={
          <>
            Pass booked days to <Code>bookedDates</Code>. Calendar disables them
            and applies the approved booked treatment automatically.
          </>
        }
      >
        <ComponentExample>
          <div className="space-y-6">
            <Calendar
              mode="single"
              defaultMonth={bookedDate}
              selected={bookedDate}
              onSelect={setBookedDate}
              bookedDates={bookedDates}
            />
            <Code
              variant="block"
              language="tsx"
              code={bookedDatesSnippet}
              showCopyButton
              copyLabel="Copy example"
            />
          </div>
        </ComponentExample>
      </MainSection>

      <MainSection
        id="schedule"
        title="Schedule"
        description="Browse a month or collapse the agenda. Preview Planning workshop to see its location and registration counts, then open the record."
      >
        <ComponentExample>
          {record && <ScheduleRecord entry={record} />}
          <div
            hidden={record !== undefined}
            className="space-y-6 [--schedule-example-complete:var(--color-gray-400)] [--schedule-example-in-progress:var(--color-emerald-400)] [--schedule-example-upcoming:var(--color-blue-400)] dark:[--schedule-example-in-progress:var(--color-teal-400)] dark:[--schedule-example-upcoming:var(--color-cyan-400)] [--schedule-example-complete-hover:var(--color-gray-950)] [--schedule-example-in-progress-hover:var(--color-emerald-950)] [--schedule-example-upcoming-hover:var(--color-blue-950)] dark:[--schedule-example-in-progress-hover:var(--color-teal-950)] dark:[--schedule-example-upcoming-hover:var(--color-cyan-950)]"
          >
            <CalendarSchedule
              entries={scheduleEntries}
              legend={[scheduleInProgress, scheduleCompleted, scheduleUpcoming]}
              timeZone="Europe/London"
              now={scheduleNow}
              renderPreviewDetails={renderScheduleDetails}
              renderRecordAction={renderScheduleRecordAction}
            />
            <Code
              variant="block"
              language="tsx"
              code={scheduleSnippet}
              showCopyButton
              copyLabel="Copy example"
            />
          </div>
        </ComponentExample>
      </MainSection>

      <MainSection
        id="do-dont"
        title="Do and don’t"
        description="Use mode for one day or a range. Do not restyle the calendar cells."
      >
        <DocsDoDont
          doItems={[
            <>
              Use <Code>mode=&quot;single&quot;</Code> with{" "}
              <Code>selected</Code> and <Code>onSelect</Code> when choosing one
              day.
            </>,
            <>
              Use <Code>mode=&quot;range&quot;</Code> and{" "}
              <Code>numberOfMonths</Code> when choosing a start and end date.
            </>,
            <>
              Set <Code>captionLayout=&quot;dropdown&quot;</Code>,{" "}
              <Code>startMonth</Code> and <Code>endMonth</Code> when people need
              to jump far from the current month.
            </>,
            <>
              Use <Code>bookedDates</Code> for booked days. Use{" "}
              <Code>disabled</Code> for other dates that cannot be selected.
            </>,
          ]}
          dontItems={[
            <>
              Don’t use it when the person only needs to type a date. Use a{" "}
              <DocsPageLink to="/components/date-field">
                Date field
              </DocsPageLink>
              .
            </>,
            <>
              Don’t leave a range on one month if two months would make the
              stretch easier to see.
            </>,
            <>
              Don’t override <Code>buttonVariant</Code>, <Code>components</Code>
              , <Code>classNames</Code>, <Code>modifiers</Code>,{" "}
              <Code>modifiersClassNames</Code>, formatters or day styling
              without agreement.
            </>,
          ]}
        />
      </MainSection>

      <MainSection
        id="api"
        title="API"
        description="Props for Calendar date selection and the schedule view."
      >
        <DocsApiTable
          rows={[
            {
              name: "mode",
              type: '"single" | "range" | "multiple"',
              description:
                "What the person is choosing. Single and range are approved. Multiple requires agreement before use.",
            },
            {
              name: "selected",
              type: "Date | DateRange | Date[]",
              description: "The current selection. Pair with onSelect.",
            },
            {
              name: "onSelect",
              type: "function",
              description: "Called when a day is chosen.",
            },
            {
              name: "numberOfMonths",
              type: "number",
              defaultValue: "1",
              description: "How many months to show. Use 2 for a range.",
            },
            {
              name: "captionLayout",
              type: '"label" | "dropdown" | "dropdown-months" | "dropdown-years"',
              defaultValue: '"label"',
              description:
                "Month navigation. Use dropdown when people need to jump far.",
            },
            {
              name: "startMonth",
              type: "Date",
              description:
                "Earliest navigable month. Required with a dropdown caption.",
            },
            {
              name: "endMonth",
              type: "Date",
              description:
                "Latest navigable month. Required with a dropdown caption.",
            },
            {
              name: "showOutsideDays",
              type: "boolean",
              defaultValue: "true",
              description:
                "Shows adjacent-month dates to preserve the month grid.",
            },
            {
              name: "disabled",
              type: "Matcher | Matcher[]",
              description:
                "Non-booked dates that cannot be selected, such as dates outside an allowed period.",
            },
            {
              name: "bookedDates",
              type: "Matcher | Matcher[]",
              description:
                "Booked dates. Calendar disables and styles them automatically.",
            },
          ]}
        />
        <ChildSection
          id="api-schedule"
          title="Schedule props"
          description="Pass entries and status colours to CalendarSchedule. Control the selected date or agenda when the surrounding page needs to preserve them."
        >
          <DocsApiTable
            rows={[
              {
                name: "entries",
                type: "CalendarScheduleEntry[]",
                description:
                  "Dated entries with a unique ID, start date and status. Supply metadata for preview fields and href for the full record.",
              },
              {
                name: "legend",
                type: "CalendarScheduleStatus[]",
                defaultValue: "Statuses from entries",
                description: "Status labels and colours to show in the footer.",
              },
              {
                name: "selectedDate",
                type: "Date",
                description:
                  "Controlled date. External changes bring that date into view.",
              },
              {
                name: "defaultSelectedDate",
                type: "Date",
                defaultValue: "Today",
                description: "Initial date for an uncontrolled schedule.",
              },
              {
                name: "onSelectedDateChange",
                type: "(date: Date) => void",
                description:
                  "Reports date selection. Pair with selectedDate when controlling the date.",
              },
              {
                name: "agendaOpen / defaultAgendaOpen",
                type: "boolean",
                defaultValue: "true",
                description: "Control the agenda or set its initial state.",
              },
              {
                name: "onAgendaOpenChange",
                type: "(open: boolean) => void",
                description: "Reports when the agenda opens or collapses.",
              },
              {
                name: "timeZone",
                type: "string",
                defaultValue: "Browser time zone",
                description: "Time zone for day placement and displayed times.",
              },
              {
                name: "locale",
                type: "Locale",
                description:
                  "Optional React DayPicker locale for date names and formatting.",
              },
              {
                name: "now",
                type: "Date",
                defaultValue: "Current time",
                description:
                  "Clock override for a fixed example or a caller-managed clock.",
              },
              {
                name: "renderPreviewDetails",
                type: "(entry: CalendarScheduleEntry) => ReactNode",
                description:
                  "Renders custom content after the preview fields, such as registration counts.",
              },
              {
                name: "renderRecordAction",
                type: "(entry: CalendarScheduleEntry) => ReactNode",
                description:
                  "Replaces the default record link with a custom action.",
              },
            ]}
          />
        </ChildSection>
        <ChildSection
          id="api-reference"
          title="API reference"
          description={
            <>
              See the{" "}
              <DocsExternalLink href="https://daypicker.dev/api">
                React DayPicker API
              </DocsExternalLink>{" "}
              and{" "}
              <DocsExternalLink href="https://ui.shadcn.com/docs/components/base/calendar">
                Shadcn Calendar documentation
              </DocsExternalLink>{" "}
              for the underlying API and source composition.
            </>
          }
        />
      </MainSection>

      <MainSection
        id="related"
        title="Related"
        description="Use a different control when the Calendar is the wrong shape for the job."
      >
        <ul className="space-y-2 text-sm text-muted-foreground">
          <li>
            <DocsPageLink to="/components/date-picker">
              Date picker
            </DocsPageLink>{" "}
            — when the calendar should open from a field.
          </li>
          <li>
            <DocsPageLink to="/components/date-field">Date field</DocsPageLink>{" "}
            — when the person only needs to type a date.
          </li>
        </ul>
      </MainSection>
    </div>
  );
}
