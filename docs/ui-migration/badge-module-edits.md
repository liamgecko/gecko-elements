# Badge migration: module edit record

Branch: `elements/EVE-1010-badge-migration`. Recorded 28 October 2026.

These notes describe the approved module edits individually so Liam can request
file-level PR comments. They have not been posted to a PR. Paths are relative to
`Gecko-Admin-Web-App/`. The four initial presentation edits, the additional
Badge-only variant sources and Numbers expectation, and the Sessions selector
updates and subsequent session-capacity correction were approved separately
during the migration.

There is no runtime Bootstrap-to-Elements variant mapping. Callers supply native
Elements variants. Existing status-to-appearance choices remain in their owners;
no extra helper was needed because the Badge-specific fields were already separable.

## App/src/Modules/ChatReports/Modules/Labels/Components/LabelsStatsTable.tsx

Replaced the direct React-Bootstrap Badge import with the shared Admin Badge and changed `bg` to `variant`. The sentiment value, secondary treatment, columns and calculations are unchanged.

## App/src/Modules/Template/index.jsx

Removed Bootstrap display, padding and radius overrides from the approval-status Badge, retaining its top margin. Elements now owns its size and appearance. Visibility, approval status, label and save behaviour are unchanged.

## App/src/Modules/SmsGeoPermissions/Components/CountryCheckboxes/index.tsx

Uses native `VARIANT_DESTRUCTIVE` and `SIZE_XS` instead of `danger` and `badge-xs`. Retains the badge margin and warning meaning; removes the icon margin so Elements owns the internal gap. Following PR #1308 feedback and Liam's approval, the warning uses `leftIcon={TriangleAlertIcon}` with the same Hugeicons warning glyph used by Elements Alert. Badge owns rendering, sizing and decorative accessibility; the module no longer imports the legacy Icon or Hugeicons renderer. Country selection, permissions, risk classification, tooltip and label are unchanged.

## App/src/Modules/Event/Modules/Settings/Components/Details/index.tsx

Removed the Beta Badge font-size override so it uses Elements defaults. The Beta text, cost heading, permissions and form behaviour are unchanged.

## App/src/Modules/DataSecurityActivityLog/index.jsx

Changed the existing delete/error Badge variant values from the Bootstrap danger constant to native Elements destructive. Activity types, conditions, labels and actions are unchanged.

## App/src/Modules/Imports/index.jsx

Changed failed/rolled-back Badge variants to native Elements destructive. Import status values, labels, requests, subscriptions and actions are unchanged.

## App/src/Modules/Exports/index.jsx

Changed the failed export Badge variant to native Elements destructive. Export status values, labels, requests and actions are unchanged.

## App/src/Modules/UsageAndCostsTransactions/index.jsx

Changed the existing danger Badge branches to native Elements destructive. Transaction status conditions, labels, data and actions are unchanged.

## App/src/Modules/Broadcasts/index.tsx

Changed cancelled/invalid status Badge variants to native Elements destructive. Campaign status values, permissions, labels, requests and actions are unchanged.

## App/src/Modules/AIAgent/Modules/Logs/index.tsx

Changed the failed invocation Badge variant to native Elements destructive. Invocation status classification, labels, requests and detail-modal behaviour are unchanged.

## App/src/Modules/Numbers/Helpers/Status/index.jsx

Changed the three unusable-number presentation values to native Elements destructive. This helper feeds the Numbers Badges. Callable/SMS/WhatsApp usability conditions and returned labels are unchanged.

## App/src/Modules/Template/Helpers/WhatsappApprovalUi/index.jsx

Changed only the rejected approval Badge variant to native Elements destructive. The separately configured rejection Alert retains `ALERT_TYPE_DANGER`; approval conditions, read-only/submit flags, alert content and actions are unchanged.

## App/src/Modules/Numbers/Helpers/Status/index.test.jsx

Updated the existing unusable WhatsApp Badge expectation and its description to the native destructive value. No test or test case was added; usability coverage remains intact.

## App/src/Modules/Event/Modules/Sessions/index.test.tsx

Updated five existing selectors from `.badge` to `[data-slot="badge"]`. Existing cases and assertions still check the same guest totals, capacity ratios, waitlist visibility and parent/time relationships. No test or test case was added.

## App/src/Modules/Event/Modules/Sessions/Helpers/buildCountsBySession/index.tsx

Changed the full-capacity attendance Badge value from `danger` to `destructive`.
This missed Badge-only source was separately identified and approved. Attendance
and guest counts, maximum/waitlist calculations, conditions, labels and tooltips
are unchanged.

## App/src/Modules/Event/Modules/Sessions/Types/index.ts

Changed the session count Badge variant type from `danger` to `destructive`,
matching the native Elements value returned by its existing helper. Other session
fields and types are unchanged.

## App/src/Modules/Event/Modules/Sessions/Helpers/buildCountsBySession/index.test.tsx

Changed the two existing full/over-capacity expected values to `destructive`.
Formatting expands the existing data rows; no case or assertion was added and
all existing count, guest, capacity and waitlist coverage remains.

## Related shared changes

- `App/src/Components/Ui/Badge/index.tsx` now composes Elements Badge and derives
  its exported `BadgeProps` directly from that component. Every prop is forwarded,
  including appearance, icons, dismissal, counts, native attributes and events.
  React 18-compatible ref forwarding is retained; an explicit caller ID takes
  precedence over the generated ID. Defaults remain owned by Elements: secondary,
  small and non-solid. Unconfigured
  badges therefore change from the previous primary default.
- `App/src/Constants/Ui.jsx` adds native `VARIANT_DESTRUCTIVE = 'destructive'`
  and missing `SIZE_XS = 'xs'`. The other four sizes and remaining Elements
  variants already have constants. `VARIANT_DANGER = 'danger'` remains unchanged
  for controls not migrated.
- `App/src/Constants/Api.jsx` changes only the three danger values in
  `ATTENDANCE_STATUS_VARIANTS`. Its sole current consumer is the Event Overview
  Badge; attendance codes and all other consumers/constants are unchanged.
- Shared Card, Form Fields and PageLayout Tabs SCSS retain badge positioning but
  stop overriding Elements typography, padding and shape.
- The existing Activity List test uses Elements badge selectors. No new test
  file or case was added.

## TypeScript integration

`App/tsconfig.json` resolves Elements' React imports through the app's React 18
typings, avoiding a React 18/19 style-type mismatch exposed by the typed wrapper.
It also adds `ES2022.Array` declarations for Elements' existing `Array.at` usage.
The emitted target remains ES2020, with no runtime dependency/version change or
polyfill introduced. This avoids weakening the Badge API types or modifying
unrelated Elements component implementations.

## Verification and deferred work

All 303 existing test files / 2,220 tests and the development build passed.
Live read-only inspection on Imports confirmed neutral and success badges.
Destructive and compact badges were source-reviewed but not visually verified in
this pass. Numeric Counter conversions and custom Bootstrap-styled label/count
markup are tracked in [the follow-up log](follow-ups.md), not silently migrated.

## Size constant compatibility

`SIZE_SM = 'sm'` is the current size name. `SIZE_SMALL = 'sm'` is also retained
with a deprecation comment directing consumers to SIZE_SM and requiring deletion
once all components are migrated. Liam requested restoring it after the missing
export prevented the application from loading. No existing non-Badge references
were changed. The earlier intentional removal is superseded by this decision.
