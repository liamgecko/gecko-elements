# Module follow-ups from the Elements migration

Updated 4 December 2026.

Record every migration decision where preserving existing module behaviour conflicts
with the Elements contract, or where changing a module needs a separate decision.
This is a follow-up list, not approval to edit modules or create new destinations.
Elements defines the target behaviour; module edits still require Liam's advance
approval. Add or change tests only when explicitly requested.

Use stable IDs. Record the affected source, the mismatch, the agreed treatment for
the current migration, and the future action. Keep resolved cases separate from
open improvements. When an entry is addressed, record the decision and PR here
rather than deleting its history.

Paths below are relative to `Gecko-Admin-Web-App/`.

## Open improvements

### Dashboard and template reporting presentation

**MOD-079 — Requested 4 December 2026 after resolving the production merge into EVE-997.**

Dashboard and Template Stats share `App/src/Components/Reporting/Components/WidgetCard`
and `WidgetChart`. They reuse StatCard's chart renderers through a separate layout.
Broadcast and Conversation Stats use the migrated shared StatCard composition.
Liam reported poor presentation on Dashboards and Template Stats. Source inspection
identified these integration issues in the merged reporting wrapper:

- `App/src/Components/Reporting/index.scss` still targets `.gecko-card`,
  `.card-header` and `.card-body`, which no longer match the Elements Card markup.
  Its intended stretching, sizing and overflow rules therefore fail to apply.
- `WidgetChart/index.tsx` supplies full-height sizing, measured axis spacing and
  custom ticks alongside the migrated StatCard `ChartAxes` rules. Some supplied
  axis settings are ignored or replaced, leaving competing layout assumptions.
- The custom widget legend uses the old hardcoded palette while the plotted
  series use Elements colours, allowing legend swatches and series to disagree.

Resolve this through the shared Reporting/StatCard composition and the owning
Elements Card and Chart contracts. Reuse the working StatCard presentation where
it supports the reporting requirements. Preserve dashboard widget sizes, data,
formatting, series visibility toggles, filtering, permissions and interactions.
Keep sizing, axes, legends and palette ownership consistent across the wrappers.

Verify Dashboard and Template Stats chart and metric cards at supported desktop
widths, including small/medium/large widgets, long labels, multiple series, pie
charts, legend toggling, and loading, empty and error states. Check Broadcast and
Conversation Stats for regressions. Validate the existing tests and build, then
inspect the rendered pages; the passing merge checks did not establish visual
parity.

Status — Open follow-up. Implementation remains pending.

### UI and Conversations follow-ups

Requested 12 November 2026. Track these as separate tasks alongside the existing
migration follow-ups; recording them does not implement the changes.

| ID | Area | Future task | Status |
| --- | --- | --- | --- |
| MOD-074 | Disabled buttons | Add a background colour to disabled buttons through the shared Elements Button treatment. | Open; follow-up task. |
| MOD-075 | Chat head | Fix the ChatHead hover state in Elements and verify its appearance in Admin's conversation list. | Open; follow-up task. |
| MOD-076 | Breadcrumbs | Implement overflow breadcrumbs through the shared breadcrumb component. | Open; follow-up task. |
| MOD-077 | Conversation tabs | Remove the loader shown on conversation tabs. | Open; follow-up task. |

### Form control styling follow-ups

Requested 9 November 2026. Notes only; no implementation changes in this task.

| ID | Area | Future task | Status |
| --- | --- | --- | --- |
| MOD-067 | Radio error styling | Fix the error-state styling of Elements Radio Group, as used by Admin's radio field wrapper. | Deferred; reproduce the affected error state before editing. |
| MOD-068 | Attachment focus styling | Fix the focus styling of Elements Attachment, as used by Admin's FileUpload wrapper. Keep keyboard focus clearly visible. | Deferred; reproduce the affected focus state before editing. |
| MOD-069 | Select empty option | The shared Admin Select adapter inserts an unlabelled empty option unless `config.allowEmpty` is false, preserving the previous native-select behaviour. This appears as a blank row in the UI form demo. | Deferred by Liam on 10 November 2026; leave behaviour unchanged. Revisit whether clearable fields should use a labelled empty choice and which fields should disallow clearing, preserving existing empty-value semantics. Source: `App/src/Components/Ui/Form/Fields/Select/index.tsx` in Gecko-Admin-Web-App. |

### Menu and Jump To follow-ups

Requested 9 November 2026. Record for a separate follow-up; no implementation
changes are authorised by these notes.

| ID | Area | Future task | Status |
| --- | --- | --- | --- |
| MOD-064 | Menu dropdowns | Fix dropdown timing. | Deferred; reproduce and establish the intended timing before editing. |
| MOD-065 | Menu | Fix horizontal scrolling. | Deferred; identify the affected menu and overflow behaviour before editing. |
| MOD-066 | Jump To | Replace the current Navigation/Search Gecko mode-tab presentation with the shared Tabs component backed by Elements. Preserve manual activation, query retention, mode switching and focus return to the search field. | Deferred until the shared Tabs migration is available on the release branch. |

### Remove the InlineTabs adapter after migration

**MOD-063 — Deferred cleanup, requested 6 November 2026.**

Keep `App/src/Components/Ui/InlineTabs/index.jsx` during migration to preserve
existing caller interfaces and minimise module edits. It delegates tab styling
and interaction to the shared `Ui/Tabs` wrapper.

After migration, replace its usages with direct composition through `Ui/Tabs` in:

- `App/src/Components/Ui/MenuBuilder/Components/Drawers/MenuItem/index.jsx`
- `App/src/Components/Ui/MenuBuilder/Components/Drawers/MenuSection/index.jsx`
- `App/src/Modules/Event/Components/Modals/AddContacts/index.tsx`
- `App/src/Modules/Event/Modules/Sessions/Components/Modals/SessionModal/index.tsx`

Then remove InlineTabs and update the existing mock in
`App/src/Components/Ui/MenuBuilder/Components/Drawers/MenuItem/index.test.jsx`.
Minimum scope: six code files, including the deletion; other existing tests may
need adjustment after verification. Preserve form-field rendering, inactive-panel
mounting and draft state, selection callbacks, validation alerts, AddContacts
search-mode handling and SessionModal's Times-tab callback. Avoid introducing
another tab controller or separate styling.

Status: post-migration task only. Module edits require advance exact-path
approval; no new tests or cases without an explicit request.

### Breadcrumb navigation

The breadcrumb entries below were identified during `elements/EVE-1009-breadcrumbs-migration`.
On 28 October, Liam chose to preserve ancestors without destinations as plain text
for the breadcrumb pass. The shared Breadcrumbs adapter supports this explicit exception;
module application code remains unchanged.

Elements expects ancestor breadcrumbs to be links to genuine destinations. For
each entry below, first establish whether the ancestor has a suitable existing
page. Propose its verified destination for approval. If no such page exists,
bring back a hierarchy/design decision; do not invent a URL or add a page simply
to make the label clickable.

| ID | Area | Affected source | Preserved behaviour | Future improvement | Status |
| --- | --- | --- | --- | --- | --- |
| MOD-001 | Data Security | `App/src/Modules/DataSecurityDeletedContacts/index.jsx`, `App/src/Modules/DataSecurityPreferences/index.jsx`, `App/src/Modules/DataSecurityActivityLog/index.jsx` | The Data Security ancestor has no destination. | Confirm the parent destination or hierarchy and align the three trails with the Elements contract. | Deferred; module edit approval required |
| MOD-002 | Usage and Costs | `App/src/Modules/UsageAndCostsWhatsAppUsage/index.jsx`, `App/src/Modules/UsageAndCostsSMSUsage/index.jsx`, `App/src/Modules/UsageAndCostsTransactions/index.jsx`, `App/src/Modules/UsageAndCostsCallUsage/index.jsx` | The Usage and Costs ancestor has no destination. | Confirm the parent destination or hierarchy and align the four trails with the Elements contract. | Deferred; module edit approval required |
| MOD-003 | Dynamics integration | `App/src/Modules/IntegrationDynamicConsents/index.tsx` | The Integrations ancestor has no destination. | Confirm the Integrations destination or hierarchy before changing this trail. | Deferred; module edit approval required |
| MOD-004 | Student portal | `App/src/Modules/Portal/index.jsx` | The Student portal ancestor has no destination. | Confirm the Portal parent destination or hierarchy before making the ancestor navigable. | Deferred; module edit approval required |

### Badge counts and custom labels

Identified during `elements/EVE-1010-badge-migration`.

| ID | Area | Affected source | Preserved behaviour | Future improvement | Status |
| --- | --- | --- | --- | --- | --- |
| MOD-007 | Numeric badges | `App/src/Components/ActivityList/ActivityListItem/index.tsx`, `App/src/Components/PageLayout/Tabs/index.jsx`, `App/src/Modules/Conversations/Components/MetaPanel/MetaCount/index.tsx` | Shared Badge count usages are retained for this pass. MetaCount separately renders a numeric Bootstrap-styled badge. | Migrate numeric-only displays to Elements Counter or the owning component's approved count interface, preserving full values and visibility rules. | Deferred by agreement; future module edits require approval |
| MOD-008 | Custom conversation labels | `App/src/Modules/Labels/Components/DisplayLabel.tsx`, `App/src/Modules/Conversations/Components/MetaPanel/ConversationLabels/Label/index.tsx` | These components render their own Bootstrap-styled label markup, coloured/AI indicators and, for conversation labels, a removal button. They bypass the shared Badge. | Propose Elements label composition separately. Verify that removal remains controlled by the existing callback/data lifecycle before using Badge's internally dismissing control. | Module edits and any interaction changes require approval |

Review these entries when the owning module is next migrated, or when a component
consistency task is explicitly approved. There is no requirement to resolve them
as part of the current shared-component migration.

### Direct Spinner consumer

| ID | Area | Affected source | Preserved behaviour | Future improvement | Status |
| --- | --- | --- | --- | --- | --- |
| MOD-009 | WhatsApp connection panel | `App/src/Modules/Channel/Components/WhatsAppConnect/index.tsx` | Uses a direct React-Bootstrap Spinner inside its existing check-code Button while a request is pending. | Propose replacing the direct Spinner with the shared Elements wrapper, or adopt the owning Button's loading interface when that component is migrated. Preserve the check-code request, disabled state, label and actions. | Deferred; module edit approval required |

### Loading region announcements

| ID | Area | Affected source | Preserved behaviour | Future improvement | Status |
| --- | --- | --- | --- | --- | --- |
| MOD-010 | Skeleton loading regions | `App/src/Modules/Conversations/Components/MetaPanel/ContactNotes/index.tsx`, plus the other migrated TextSkeleton consumers | The existing fallback conditions remain; decorative shapes are hidden at their usage or enclosing fallback. Contact Notes' loading branch supplies no translated region-level status or `aria-busy`. | Audit the owning loading regions and provide one translated announcement and busy state per region, as required by the Elements Skeleton contract. Avoid repeated live announcements from individual bars and retain existing loading/data ownership. | Deferred beyond the approved shape/name migration; further module edits require approval |

### Tooltip integration follow-ups

| ID | Area | Affected source | Preserved behaviour | Future improvement | Status |
| --- | --- | --- | --- | --- | --- |
| MOD-078 | Duplicate tab stops on tooltip buttons | `App/src/Components/Ui/Tooltip/index.tsx`, observed on the page-header favourite and other tooltip buttons | The wrapper can give its trigger span a tab stop when the child lacks an explicit accessible name, even if the child is already keyboard-focusable. | On a separate snagging branch, make enabled controls the sole focus target and show the tooltip on control focus. Preserve keyboard access to tooltips on disabled and informational triggers. Verify forward and reverse tab order. | Open |
| MOD-011 | Empty tooltip content | `App/src/Components/Ui/Tooltip/index.tsx`; existing consumers include `App/src/Modules/Teams/Components/TeamMemembersList/index.tsx` | The existing wrapper returns null when tooltip content is empty, so its children are also omitted. | Decide whether empty tooltip content should instead retain the child with the tooltip disabled. Audit affected conditions before changing this existing behaviour. | Deferred; behaviour decision required, with approval before module edits |
| MOD-012 | Informational tooltip triggers | `App/src/Modules/User/Components/Chat/Notifications/index.tsx`, `App/src/Components/Ui/StatCard/index.tsx` and other information-only tooltip triggers | Existing hints and content remain in Tooltip; the shared boundary supplies keyboard focus and a name for plain-text hints when the child is unnamed. | Review information-only triggers against the Tooltip/Popover contracts. Where opening the information is the trigger's sole purpose, propose Elements Popover; keep important guidance visible or otherwise accessible. Audit custom/rich content names and native control labels during the owning component migrations. | Deferred beyond the Tooltip-only pass; module edits require approval |

## Resolved decisions

| ID | Case | Decision and outcome | Remaining module work |
| --- | --- | --- | --- |
| MOD-005 | Portal supplies no active breadcrumb marker. | Liam approved treating the final entry as current when `active` is omitted. The shared adapter implements this, while respecting explicit values. | None required; do not treat an explicit marker in Portal as necessary cleanup. |
| MOD-006 | Host and Location tests expected `aria-current` on the list item. | Liam approved test-only changes in `App/src/Modules/Host/index.test.tsx` and `App/src/Modules/Location/index.test.tsx`. Assertions now check Elements' current-page text and retain coverage of the supplied hierarchy after the shared Home entry. | None required; module application code was unchanged. |

## Badge migration edit record

The [per-file module edit record](badge-module-edits.md) records the approved
Badge variant/presentation edits and existing-test updates. Those resolved
compatibility changes are distinct from the open Counter and custom-label work.

## References

- [Migration progress and decisions](README.md)
- [Elements Breadcrumb contract](../../packages/ui/docs/breadcrumb.md)

### Alert content composition

| ID | Area | Affected source | Preserved behaviour | Future improvement | Status |
| --- | --- | --- | --- | --- | --- |
| MOD-013 | Events sharing panels | `App/src/Modules/Events/Modules/EventsShare/index.tsx` | Existing Alert panels still contain sharing fields and several actions. The Alert migration changes their primitives and appearance without moving controls or changing callbacks. | Assess whether these large tool panels belong in Card rather than persistent callouts. Do not restructure them as part of the primitive migration. | Deferred; composition decision and module edit approval required |
| MOD-014 | Inline actions in callouts | `App/src/Modules/KnowledgeBase/Components/UnpublishedKnowledgeBaseAlert/index.tsx`, `App/src/Modules/VoipNumbers/VerifyNumber/index.tsx`, `App/src/Modules/Template/Helpers/WhatsappApprovalUi/index.jsx` | Existing translated inline publish/retry/review content and callbacks remain in their original markup; the shared wrapper defaults uncomposed content to AlertTitle after the PR #1331 review. Knowledge Base and VoIP still use legacy span interaction. | Review native button/link semantics and whether each action should move to AlertAction; retain translation composition and existing data lifecycle. | Deferred; separate action/composition approval required |

### Legacy widget row copy

| ID | Area | Affected source | Preserved behaviour | Future improvement | Status |
| --- | --- | --- | --- | --- | --- |
| MOD-015 | Widgets row copy | `App/src/Modules/Widgets/Components/EmbedCode/index.tsx`, `App/src/Components/Modals/Widgets/ViewEmbedCodeModal/index.tsx` | The row action still uses its existing copy helper exported from the modal file. The migrated CodeBlock modal uses Elements' owned copy action, while the exported helper is retained unchanged for this module. | Review the row-copy control during its owning component migration and move/remove the cross-component helper dependency as appropriate, preserving exact content, fallback results and translated feedback. | Deferred; module edit approval required |


### Avatar colour-helper dependency

| ID | Area | Affected source | Preserved behaviour | Future improvement | Status |
| --- | --- | --- | --- | --- | --- |
| MOD-016 | Label colours | `App/src/Modules/Conversations/Hooks/useConversationLabels/index.tsx`, `App/src/Components/Ui/Form/Fields/CreatableSelect/Components/LabelSelector/index.tsx`, `App/src/Components/Ui/Avatar/Helpers/index.tsx` | Avatars no longer use custom colours, but both label consumers still import getBackgroundColor from the existing Avatar helper path. That helper's colour generation is preserved. | Move the label colour helper to an appropriate shared owner when label work is approved; do not remove label colours as a side effect of Avatar migration. | Deferred; module edit approval required |


### Popover consumers outside the shared information wrapper

| ID | Area | Affected source | Preserved behaviour | Future improvement | Status |
| --- | --- | --- | --- | --- | --- |
| MOD-017 | Contact field editor | `App/src/Modules/Conversations/Components/MetaPanel/ContactDetails/EditFieldPopover/index.tsx`, `FieldValue/index.tsx` and related styles/types | Direct Bootstrap Overlay/Popover retains its external anchor, field-width calculation, form submission, permissions and save/cancel lifecycle. | Migrate separately to Elements Popover; agree anchor and width composition, preserve successful-submit-only closing, and verify nested form controls and focus return. | Approved and implemented locally on 2 November; native Popover trigger/content replace Bootstrap. Standard Elements width adopted. Existing form hook and save callbacks retained. Build and 303 files / 2,220 tests pass. Desktop verification remains outstanding. |
| MOD-018 | Emoji overlays | `App/src/Components/Ui/EmojiPickerPopover/index.tsx`, `App/src/Components/WysiwygInline/Footer/index.tsx`, `App/src/Modules/Conversations/Components/ReplyBox/Footer/index.tsx` | Existing picker, outside-click handling and editor insertion remain unchanged. | Migrate the complete Elements EmojiPicker separately, including its shared Admin wrapper and both callers, preserving editor selection/insertion and dismissal. | Deferred at Liam’s request on 2 November; all emoji integration and related Elements type changes reverted. Separate EmojiPicker migration and module edit approval required. |


### Alert dialog migration decisions

Agreed with Liam on 2 November 2026 before implementation. These are explicit
Admin migration exceptions to the Elements contract's destructive-deletion and
title requirements; they do not change the canonical Elements component contract.
Existing informational acknowledgement dialogs are not reclassified merely
because of the existing Admin AlertDialog name. Preserve their current purpose
and callback behaviour during migration.

| ID | Area | Affected source | Preserved behaviour | Future improvement | Status |
| --- | --- | --- | --- | --- | --- |
| MOD-019 | Destructive confirmation treatment | `App/src/Components/Ui/Dialog/index.tsx`, `App/src/Hooks/useDialog/index.jsx` and existing confirmation callers | The migrated shared wrapper/service supports Elements' native `variant="destructive"`, but existing callers will retain the default treatment for this pass. Do not infer destructive intent from message text or change caller variants automatically. | Audit consequential/deletion confirmations and explicitly apply the destructive variant at the appropriate callers, preserving their conditions, labels and actions. | Shared support implemented on 2 November; caller adoption deferred by Liam. Future module edits require specific approval |
| MOD-020 | Alert dialog titles | `App/src/Components/Ui/Dialog/index.tsx`, `App/src/Hooks/useDialog/index.jsx` and existing alert/confirmation callers | Existing supplied text remains description content. Support explicit titles for future usage; do not promote or duplicate current description text into titles or require caller copy changes in this pass. | Add meaningful, translated titles to existing dialogs in a separately approved caller audit. During migration, establish an accessible dialog name without inventing visible caller titles. | Shared title support and translated accessible-label fallback implemented on 2 November; caller titles deferred by Liam. Future module edits require specific approval |


### Modal audit follow-ups, 3 November 2026

| ID | Area | Affected source | Preserved behaviour | Future improvement | Status |
| --- | --- | --- | --- | --- | --- |
| MOD-021 | MCP connection-test dismissal | `App/src/Components/Modals/GeckoAi/TestMcpConnectionModal/index.tsx` | Caller passes setIsOpen/onClose, but current Modal only reads hideModal. Footer Cancel calls handleClose; corner/Escape/backdrop requests reach the default no-op. | Decide whether to wire hideModal to handleClose and remove ignored props as a specific caller fix. Do not add generalized aliases to the shared wrapper or silently change this baseline during migration. | Pre-existing mismatch; explicit fix decision required |
| MOD-022 | Jump To command migration | `App/src/Components/JumpTo/index.tsx` and `index.scss` | Existing matching/ranking, permissions, suggestions, links and navigation actions are retained. Empty queries start without a selected item; native cmdk handles movement and wrapping. | Adopt Elements Command separately before the remaining Modal migration. | Approved and implemented locally on 3 November. Jump To imports native Command parts directly from Elements; the redundant Admin re-export wrapper was removed following review. No module edits. Translated corner-close label addition explicitly approved. |


### Command keyboard primitive

| ID | Area | Affected source | Preserved behaviour | Future improvement | Status |
| --- | --- | --- | --- | --- | --- |
| MOD-023 | Keyboard keycaps | Elements `components/command.tsx` / CommandShortcut | Command owns styled semantic keycaps for item shortcuts, footer guidance and its optional clickable Escape close control. Existing translations and keyboard actions remain product-owned. | Introduce a dedicated Elements Kbd component and reuse it inside Command, avoiding product-level keycap styling. | Deferred at Liam’s request on 3 November; no new external dependency required |


### Jump To header trigger

| ID | Area | Affected source | Preserved behaviour | Future improvement | Status |
| --- | --- | --- | --- | --- | --- |
| MOD-024 | Jump To header trigger | `App/src/Components/JumpTo/index.tsx` and `index.scss` | Existing header button actions, keyboard shortcut and placement remain. Trigger presentation now uses Tailwind utilities matching Angular; Jump To SCSS is removed. | Move the trigger’s visual treatment into an appropriate Elements-owned component, retaining app-owned shortcut registration and header placement. | Tailwind/Angular trigger parity implemented at Liam’s request on 3 November. A reusable Elements-owned trigger remains a future consideration, not part of this change |


### Progress / sentiment presentation

| ID | Area | Affected source | Preserved behaviour | Future improvement | Status |
| --- | --- | --- | --- | --- | --- |
| MOD-025 | Conversation sentiment rings | `App/src/Modules/Conversations/Components/MetaPanel/ConversationAnalysis/index.tsx` and `index.scss` | Existing insight requests/events, score rounding, numeric visibility conditions and Positive/Neutral/Negative labels remain. Scores are explicitly bounded 0–100. | Adopt native Progress ring sizing/labels and standard colouring; remove custom sentiment colours rather than misuse percentage-tier colours. | Approved and implemented locally on 3 November. The existing ProgressRing adapter/import path exposes the native bar/ring API; no legacy sizing/colour compatibility mappings are retained. Existing label text is retained. |


### Component naming alignment

| ID | Area | Affected source | Preserved behaviour | Future improvement | Status |
| --- | --- | --- | --- | --- | --- |
| MOD-026 | ProgressRing naming | `App/src/Components/Ui/ProgressRing/index.tsx` and its callers | Retain the existing ProgressRing component name, named/default exports and import path during the Elements migration. The adapter defaults to a ring while supporting native bar/ring props and compound parts. | Consider renaming the Admin entry to Progress in a separately approved change, reflecting the wider Elements API; audit/update imports together then. | Deferred explicitly by Liam on 3 November. Existing component names/import paths must not be changed in future migrations without explicit approval. |


### Accordion migration and sectional validation

| ID | Area | Affected source | Preserved behaviour | Future improvement | Status |
| --- | --- | --- | --- | --- | --- |
| MOD-027 | Accordion variants and validation | `App/src/Modules/Conversations/Components/MetaPanel/index.tsx`, `App/src/Modules/SmsGeoPermissions/Components/CountryCheckboxes/index.tsx`, `App/src/Modules/KnowledgeBase/Modules/KnowledgeBaseItem/index.tsx` and `Helpers/index.tsx`; shared ReorderFieldsModal | Conversations retains its controlled keys, counts, permissions and lazy content. SMS retains all continents initially open and checkbox state. Reorder Fields retains open groups and field ordering. Knowledge Base retains validation rules/messages and initially opens Basic information. | Use default Accordion for Conversations and sectional for SMS, Knowledge Base and Reorder Fields. Explicitly open invalid Knowledge Base sections and focus an invalid control or summary. | Exact four module files approved and migrated on 3 November. Validation adds section identifiers without changing rules. SortableAccordions and SessionsAccordion explicitly deferred and untouched. |

### Toast defaults and payloads

| ID | Area | Affected source | Preserved behaviour | Future improvement | Status |
| --- | --- | --- | --- | --- | --- |
| MOD-028 | Toast migration | Shared Toast entry, Toast context/useToast hook, AppLayout; Widgets EmbedCode existing test | Existing helper names, messages and production module callers remain. Native Elements manager owns the queue and supports actions, persistent/loading notifications and promise updates. | Adopt native title/type payloads and Elements defaults without retaining a legacy payload mapping. | Defaults explicitly approved on 3 November: bottom-right, three-toast limit, five-second timeout. Only module edit is the approved EmbedCode text-to-title assertion. Existing tests only; all 303 files / 2,220 tests and development build pass. |

### Dropdown migration decisions

| ID | Area | Affected source | Preserved behaviour | Future improvement | Status |
| --- | --- | --- | --- | --- | --- |
| MOD-029 | Shared Dropdown callers | Shared Dropdown/ListView/Buttons/MenuBuilder/SortableTasks/Pagination and the 39 approved module files | Action handlers, permission conditions, labels, confirmation flows and requests remain. Native trigger and destructive props replace legacy appearance configuration. | Complete the shared-wrapper migration before direct Bootstrap menus. | Steps 1–2 approved and implemented on 3 November; 14 module test files separately approved. Subsequent session-group fix resolves the final failure: build and all 303 files / 2,220 tests pass. No new tests. |
| MOD-030 | Remaining Dropdown composition | Event/Modules/Session custom SwitchSessionHeader; Conversations SearchBar input trigger; shared DateRangeFilterBar preset selection | Existing destinations/search actions and date-preset calculations remain; date presets still provide legacy active flags. | Provide suitable input-search composition and native selected-item semantics for date presets. | Session grouping subsequently fixed at Liam's request through native Group/Label composition, with existing navigation assertions retained. Date selected-state integration resolved on 4 November through shared native radio composition, without module edits; existing date-range hook and Apply flow retained. Conversations input search remains deferred; subsequent direct menu migrations are recorded below. |
| MOD-031 | Destructive action wording | Existing deletion menus labelled Remove, including Template/Event/Knowledge Base actions | Existing translations and confirmation text remain unchanged during prop migration. | Review Delete versus Remove against the Elements contract, changing translated labels only through an approved copy pass. | Deferred; current task explicitly preserves labels. |

### Conversations search box — return separately

| ID | Area | Affected source | Preserved behaviour | Future improvement | Status |
| --- | --- | --- | --- | --- | --- |
| MOD-032 | Conversations search box | `App/src/Modules/Conversations/Components/SearchBar/index.tsx` and `index.scss` | A typed query is offered to three preset actions: conversation contains, contact contains and agent contains. Retain their destinations, parameters and minimum-three-character validation. The current input-trigger configuration still uses the shared Dropdown wrapper; it is not a completed native Elements search integration. | Revisit as a dedicated search interaction, separately from action-menu migration. Consider Elements Search plus a target Select, or agree a library-owned composition preserving type-first/choose-target behaviour. Decide the initial target and submission flow explicitly; do not silently introduce a default. | Explicitly deferred by Liam on 3 November. This is the search box, not AssignedParticipants: the proposed ghost trigger with Avatar checkbox items belongs to that separate assignment dropdown. No SearchBar code edits authorised by this note; obtain exact module approval when returning. |


### Add to conversation dropdown

| ID | Area | Affected source | Preserved behaviour | Agreed treatment | Status |
| --- | --- | --- | --- | --- | --- |
| MOD-033 | Conversation assignment menu | `App/src/Modules/Conversations/Components/AssignedParticipants/index.tsx`, `index.scss`, `Components/AssignmentDropdownMenu/index.tsx`, `Components/AssignmentOptionRow/index.tsx`; `ParticipantsSummary/index.tsx` | Assigned-first/logged-in-user ordering, names/photos/presence conditions, bot indicator, debounced saves, restricted self-removal confirmation and events remain. | Exact five files approved: ghost Button trigger, native searchable groups and Avatar checkbox items that remain open. Empty search groups hide through the approved Elements fix. Native Avatar/Image locally in the three avatar-rendering files separately approved after desktop inspection exposed legacy oversized photos; native sizes/neutral fallback/initials adopted without changing shared Admin Avatar. | Implemented locally 3 November; both builds and all 303 existing files / 2,220 tests pass. No new or edited tests. Read-only menu/search/keyboard/visual verification completed; account assignment mutations not exercised. SearchBar MOD-032 and six other direct Bootstrap menus remain separate. Uncommitted/unpushed. |


### Retry message dropdown

| ID | Area | Affected source | Preserved behaviour | Agreed treatment | Status |
| --- | --- | --- | --- | --- | --- |
| MOD-034 | Failed-message retry | `App/src/Modules/Conversations/Components/ConversationEntry/Message/MessageContainer/RetryButton.tsx` and `RetryButton.scss` | Existing retry hook, channels/order/availability, click callbacks, translated labels, channel glyphs and alternative-email drawer flow remain. | Explicitly requested 4 November: shared Elements Dropdown composition, native ghost/icon-sm retry preset with accessible name/loading, remove Bootstrap-only stylesheet. | Implemented locally; build and 32 existing files / 187 tests pass. No tests added/edited; actual resend not exercised and no messages sent. Five active direct Bootstrap menus remain. Uncommitted/unpushed. |


### Segment filter dropdown

| ID | Area | Affected source | Preserved behaviour | Agreed treatment | Status |
| --- | --- | --- | --- | --- | --- |
| MOD-035 | Conversation segment/team filter | `App/src/Modules/Conversations/Components/ConversationsHeader/Components/SegmentFilter/index.tsx` and `index.scss` | Scope visibility, team ordering, translated labels/truncation, URL construction and existing asynchronous selection callbacks remain. | Explicitly requested 4 November: shared Elements Dropdown with native radio selection, ghost/sm trigger and labelled assignment group; remove Bootstrap-only scrolling stylesheet. | Implemented locally; build and 32 existing files / 187 tests pass. AST comparison confirms unchanged handlers/scope/team preparation. No tests added/edited; live filter interaction not exercised. Four active direct Bootstrap menus remain. Uncommitted/unpushed. |


### Channel switcher dropdown

| ID | Area | Affected source | Preserved behaviour | Agreed treatment | Status |
| --- | --- | --- | --- | --- | --- |
| MOD-036 | Reply channel switcher | `App/src/Modules/Conversations/Components/ReplyBox/ChannelSwitcher/index.tsx`, `Hooks/useChannelSwitcher/index.tsx`, `index.scss`; English/Spanish search labels | Eligibility, channel order, selected-channel/form-response logic, glyphs, email drawer arguments and setNewChannel action remain. | Explicitly requested 4 November: native searchable shared Dropdown/groups, ghost-light/sm Reply Box trigger, native empty results; remove duplicated hook search state/filtering and Bootstrap stylesheet. Native search moves to top and resets on close; translated search label added. | Build and 32 existing files / 187 tests pass; source comparisons confirm preserved selection/eligibility. No tests added/edited; live switching/sending not exercised. Three active direct Bootstrap menus remain. Uncommitted/unpushed. |


### Add contact field dropdown

| ID | Area | Affected source | Preserved behaviour | Agreed treatment | Status |
| --- | --- | --- | --- | --- | --- |
| MOD-037 | Conversational capture Add field | `App/src/Modules/KnowledgeBase/Components/KnowledgeBaseItemActions/Components/KnowledgeBaseActionTypeConversationalCapture/Components/AddContactFieldBtn/index.tsx` and `styles.scss`; English/Spanish empty-result labels | Already-added fields remain excluded; field order and addContactField(field) callback remain. | Explicitly requested 4 November: native searchable shared Dropdown, outline/sm Add preset, native empty results and removal of Bootstrap controls/styles and duplicated query filtering. Search resets on close; previously-empty states gain translated No fields found text. | Build and three existing Knowledge Base files / 15 tests pass. No tests added/edited; live field addition not exercised. Two active direct Bootstrap menus remain. Uncommitted/unpushed. |


### Inline Dropdown item actions

| ID | Area | Affected source | Preserved behaviour | Agreed treatment | Status |
| --- | --- | --- | --- | --- | --- |
| MOD-038 | Shared inline menu actions | Elements Dropdown source/contract and docs example; Admin vendored Dropdown source/contract | Existing items without actions retain their structure/behaviour. Product callbacks and pin restrictions remain consumer-owned. | Requested 4 November: actions slot on ordinary/checkbox/radio items, native sibling ItemAction buttons, required labels/icons, default stay-open actions; reserve selection at far logical end. Search hides primary and actions together. Superseded on 4 November: Liam explicitly permits inline Delete last with destructive styling; conventional vertical menus still use a separated destructive group. | Implemented and browser-verified in docs for pointer/keyboard, disabled, selection, search and light/dark appearance. Package/docs/ref/Admin checks and 303 files / 2,220 tests pass. No new/edited tests or product modules. Production Saved replies/Custom filters migration and real pin persistence remain outstanding. Uncommitted/unpushed. |


### Saved replies Dropdown migration

| ID | Area | Affected source | Preserved behaviour | Future improvement | Status |
| --- | --- | --- | --- | --- | --- |
| MOD-039 | Saved replies | `App/src/Modules/Conversations/Components/ReplyBox/Footer/SavedRepliesButton/` | Original grouping/deduplication/order, pin persistence, template-tag rendering and insertion callbacks are retained. Elements owns searchable groups, inline Pin/Unpin actions/tooltips and menu interaction. | Verify real editor insertion and pin persistence in an approved product session. Custom filters remains the next separate migration. | Five module source/style edits and the existing RepliesList test setup approved. Native menu context added to the existing rendering case; both cases and all assertions retained. Build and 32 Conversations files / 187 tests pass. No new cases/files. No live insertion/pinning exercised; uncommitted/unpushed. |


### Custom filters Dropdown migration

| ID | Area | Affected source | Preserved behaviour | Future improvement | Status |
| --- | --- | --- | --- | --- | --- |
| MOD-040 | Custom filters | `App/src/Modules/Conversations/Components/CustomFilterList/` | Existing scope application, pin storage/two-pin limit, pinned-delete restriction, drawer actions, counts and direct deletion callback retained. Selected filter remains in the conversation toolbar; ordinary menu rows have no radio/check marker. | Verify live scope changes, pin persistence and drawer/delete flow in an approved product session. | Four exact module files approved. Inline Edit/Pin/Delete approved, with native destructive action styling. Permanent New/Edit commands approved via item searchable=false. Canonical/Admin docs and source aligned. Build/package/docs/ref checks and 303 files / 2,220 tests pass. No test changes or live account mutations. |

### Button migration: caller appearance and accessibility follow-ups, 5 November 2026

MOD-041 — The shared Button is migrated on `elements/EVE-1026-button-migration`.
Liam requested individual review of caller overrides after migration. Recognised
Bootstrap button chrome (`btn`, `btn-icon`, standard button colour/size classes)
is consumed at the shared boundary, with Elements owning the resulting variant
and icon size. The rows below are **deferred**, not approval to edit modules.
Keep existing layout/action conditions; choose the appropriate Elements treatment
before removing an override. Paths are relative to `App/`.

| Caller | Existing override/purpose | Follow-up |
| --- | --- | --- |
| `src/Components/Favourites/Toggle/index.tsx` and `index.scss` | `.favourite-toggle-button` removes border/background/padding and sizes the star. | Replace custom chrome with the appropriate native icon Button; retain favourite state and callbacks. |
| `src/Components/Favourites/FavouriteMenuAndButton/index.tsx` and `index.scss` | Remove action has fixed dimensions, opacity and custom ghost treatment. | Reconcile with the separate shell/favourites work and retain hover/focus reveal. |
| `src/Components/Ui/EventSessionTimePicker/Components/PaginatedEventSelect/index.tsx` | `w-100 text-center rounded-0` on the load-more action. | Keep deliberate width; review alignment and radius against Elements. |
| `src/Components/Ui/SortableAccordions/Components/SortableItem.tsx` | `sortable-accordion-button-toggle p-1 btn-icon`. | Remove padding override through a native size; preserve expansion and drag interaction. Sortable accordions remain separately deferred. |
| `src/Modules/Channel/Components/WhatsAppConnect/index.tsx` | Two `px-0` link-like actions. | Choose approved Button/Link presentation before removing padding overrides. |
| `src/Modules/Conversations/Components/ConversationEntry/Message/ForwardedMessage.tsx` | `px-0` forwarded-message action. | Preserve navigation, review its link presentation. |
| `src/Modules/Conversations/Components/CustomFilterList/Components/DropdownItem/index.tsx` | Main row uses `bg-transparent text-primary px-4 py-3 text-start h-auto`; pin actions have custom classes. | Reconcile with the existing direct Custom filters Dropdown migration before editing; do not duplicate it. |
| `src/Modules/Conversations/Components/CustomFilterList/index.tsx` | Custom footer commands use legacy button classes. | Reconcile with the direct Custom filters migration; retain permanent search commands. |
| `src/Modules/Conversations/Components/MetaPanel/ContactDetails/FieldValue/index.tsx` | Editable value uses text colour, padding, auto height, weight and trailing space for the reveal action. | Treat as a composed editable value, not an ordinary icon button; preserve sensitive-value permissions and reveal behaviour. |
| `src/Modules/Conversations/Components/MetaPanel/ParticipantOverview/index.tsx` | `p-0 h-auto border-0 w-auto bg-transparent` avatar/details action. | Choose a native ghost/control composition while retaining the click target and participant actions. |
| `src/Modules/Conversations/Components/NavBar/index.tsx` | Filter buttons use custom padding/height/font size and selected/unread classes. | Separate Toggle Group/filter-toolbar assessment; preserve scope/count/unread logic. |
| `src/Modules/Conversations/Components/MetaPanel/ConversationLabels/Label/index.tsx` | `badge-close` custom removal treatment. | Review against the Badge migration/dismiss action before removing selector styling. |
| `src/Modules/Conversations/Components/MetaPanel/ContactNotes/Components/InputField/index.tsx` | `btn-cancel` custom selector. | Check selector styling; keep external margin and existing cancel action. |
| `src/Modules/Conversations/Components/ReplyBox/Footer/SavedRepliesButton/DropdownSavedReplyItem/index.tsx` | `action-button`/`tack-slash` custom pin action. | Already replaced on the Saved replies direct-menu branch; verify after merging. |
| `src/Modules/Event/Components/StreamDetails/index.tsx` and `index.scss` | `.event-stream-details-copy` overrides padding, height, border, background and colour. | Use native icon control presentation and preserve copy/feedback behaviour. |
| `src/Modules/KnowledgeBase/Components/KnowledgeBaseItemActions/Components/KnowledgeBaseActionTypeButtons/Components/ButtonItems/AddMoreButton/index.tsx` | `btn-outline` appearance marker. | Replace with an explicit approved native variant. |

Layout-only margins, visibility and parent alignment are not defects. This list
covers confirmed inline/selector overrides in the shared-button callers; a merged
preview still needs visual checking for inherited page styles. Custom child Icon
components are not rewritten by the shared `icon` compatibility adapter.

MOD-042 — Button accessibility caller follow-ups. Native `aria-label`, other ARIA
attributes, events and refs now pass through the wrapper. Elements owns focus and
busy interaction. Existing icon-only callers without an explicit name on the
button were identified at the paths below. A surrounding tooltip is not assumed
to supply an accessible name. Verify the live accessibility tree and add/reuse
translated action labels with exact module approval; do not infer labels from
icon names:

- `src/Components/WysiwygInline/Footer/index.tsx` (emoji action).
- `src/Components/WysiwygInline/Header/index.tsx` (expand/minimise).
- `src/Modules/ChatReports/Modules/AgentsTeams/TeamSummary/index.tsx` (back).
- `src/Modules/ChatReports/Modules/Bots/Stats/MessageSuccessRate/BotMessageFeedbackTable/index.tsx` (row action).
- `src/Modules/ChatReports/Modules/Conversations/Stats/ConversationsStartedOutOfHours/Components/OutOfHoursModal/index.tsx` (settings action).
- `src/Modules/Conversations/Components/CustomFilterList/Components/DropdownItem/index.tsx` (pin; reconcile with migrated menu).
- `src/Modules/Conversations/Components/MetaPanel/ContactDetails/index.tsx` (expand details).
- `src/Modules/Conversations/Components/MetaPanel/ConversationLabels/Label/index.tsx` (remove label; reconcile with Badge).
- `src/Modules/Conversations/Components/ReplyBox/Footer/SavedRepliesButton/DropdownSavedReplyItem/index.tsx` (pin; reconcile with migrated menu).
- `src/Modules/Conversations/Components/ReplyBox/Footer/index.tsx` (four icon-only composer actions).

MOD-043 — Retain `SIZE_SMALL` and its current callers during this migration.
Liam chose a separate PR for deprecation cleanup. Only PurchaseForm's literal
`size: 'small'` becomes `size: SIZE_SM`; unrelated sizes are untouched.
The direct Bootstrap Button in
`src/Modules/Event/Modules/Sessions/Components/SessionsAccordion/index.tsx`
remains outside this shared-wrapper migration.

### Drawer / Sheet, 5 November 2026

MOD-044 — Resolved native sizing integration on elements/EVE-1025-drawer-migration.
Liam approved `App/src/Modules/Conversations/Components/NewMessageDrawer/index.tsx`
to replace the 800px inline width with native `contentProps.size: 'xl'`. The two
shared MenuBuilder MenuItem/MenuSection callers also use xl when conditions are
shown. Their 720px Bootstrap width is removed; condition row wrapping remains.
The shared Drawer keeps its name/API and re-exports native Sheet parts. No
application save/reset logic is changed and no other module edits are included.

MOD-045 — Desktop verification outstanding for the Drawer focus migration.
The old global `enforceFocus: false` is replaced by native modal Sheet focus
management. Existing static backdrop and explicit restoreFocus=false exceptions
are preserved independently. Confirm the following before declaring desktop
parity; passing the existing tests does not establish these interactions:

- Menu Builder item and section drawers: advanced-select menus, condition rows,
  tabs, scrolling, and TinyMCE formatting menus in the item Customise tab. Legacy
  editor popups may need separate integration with the modal focus boundary;
  do not disable modality globally as a workaround.
- Conversations Merge Contact: searchable contact options and the existing
  restoreFocus=false path.
- Conversations New Message: the wider native size, recipient controls, close /
  reopen resets and focus-restoration exception. Do not send a message as part
  of read-only verification.
- Custom Filter, Knowledge Base message-button and Task drawers: close versus
  post-animation reset timing, static backdrop where configured, Escape,
  scrolling, footer visibility and keyboard focus containment/restoration.

No forms were submitted or account data changed during this migration. Existing
303 test files / 2,220 tests and both application/library builds pass; no new
cases/files or module assertions were added. Liam approved the optional native
Sheet close-label property; English/Spanish text is owned by the shared Drawer.

Drawer size correction, 5 November 2026: Liam requested large instead of
extra-large. NewMessageDrawer and both condition-enabled MenuBuilder drawers
now use native `size: 'lg'` (42rem maximum). This supersedes the earlier xl
selection; no other Drawer behaviour or sizing defaults change.


MOD-046 — Resolved SessionModal native nesting integration.
Approved exact production path:
`App/src/Modules/Event/Modules/Sessions/Components/Modals/SessionModal/index.tsx`.
Existing Create Host/Location JSX moves into shared Modal's `nestedDialogs` slot,
inside native Dialog context and outside the popup. Mount lifetimes, props,
validation, callbacks and requests remain unchanged. Four approved existing module
test files receive native slot/size/context updates; no cases or files added.

MOD-047 — Modal desktop verification outstanding.
Verify Session Create Host/Location nesting, Escape and backdrop dismissal, focus
containment/return, close/reopen reset timing, React Select menus and TinyMCE
popups inside dialogs. Check scrolling and footer visibility for long forms.
Existing build and 303 files / 2,220 tests pass, but do not establish desktop
interaction parity. Liam previously chose to perform desktop verification;
no staging sign-in or account data change was performed.

MOD-048 — Retire narrow jsdom focusout correction when environment supports it.
Liam approved `App/src/setupTests.jsx` normalising only Document relatedTarget to
null before focusout handlers. Installed jsdom 24.1 emits Document after
input.blur(), including React Select selection; Base UI's Element-based handling
otherwise throws an unhandled error. This is test-only, with no production or
dependency changes. Reassess on a future jsdom/Base UI upgrade and remove once
the existing affected tests pass without it. No new tests or cases added.


MOD-049 — Resolved Emoji Mart engine and wrapper compatibility.
Liam approved retaining Emoji Mart within Elements and exposing all picker views.
Shared `App/src/Components/Ui/EmojiPickerPopover/index.tsx` adapts the legacy
selection object and external show/ref API while re-exporting native parts and
supporting picker/tray/tray-to-picker compositions. Existing Conversations and
WysiwygInline Footer imports/callbacks remain unchanged. No module edits or test
changes. Elements owns the engine, local emoji/locale data, appearance tokens and
native overlay Escape integration. No runtime CDN or unapproved branch merge.

MOD-050 — Future migration of external emoji triggers/anchoring.
The two existing Footer consumers retain their `useClickOutside` state and
external trigger to keep this migration within the shared wrapper. The legacy
wrapper embeds Panel/Tray under Elements' context and retains its existing
absolute anchor/ref/style. New composition uses Elements Trigger/Content through
the same wrapper or its native exports. When the owning editor controls are
migrated, propose replacing legacy anchoring with native controlled overlay
composition, preserving cursor insertion and editor focus. Module changes still
need exact-path approval. No account data was changed during verification.

Emoji picker verification record (MOD-049/050): final Admin build and 303 existing
files / 2,220 tests pass; Elements package and React 18/19 compatibility checks
pass. Local docs browser checks cover search, keyboard selection and dismissal,
tray navigation/opening and nested Escape. Existing authenticated editor cursor
insertion remains unverified live. No module files, callers or tests changed.


MOD-051 — Retire legacy Card composition during redesign.
Liam approved standard Elements content padding and removal of all legacy padding
variants on 6 November. Existing module props/imports stay unchanged; the shared
adapter consumes padded without changing native styling. ListView/FormView,
Settings, Statbox and session-list layouts now receive the standard padding.
Later redesign should remove wrapped tables and reconsider page-level Cards,
custom header toolbars and heading hierarchy. Preserve existing default h1 and
explicit h2 during this compatibility pass; native CardRoot uses Elements' h3
CardTitle default. Production module edits require separate approval. Existing
SortableList drag-state background styling remains owned by that deferred
component, rather than being stripped globally in Card.

MOD-052 — Card verification and resolved test integration.
Approved selector-only edits: UsageAndCostsWhatsAppUsage/index.test.jsx,
UsageAndCostsSMSUsage/index.test.jsx, UsageAndCostsCallUsage/index.test.jsx under
App/src/Modules. Four assertions use the native card-title slot. No test cases or
files added. All 303 files / 2,220 tests pass. Desktop checks remain for custom
report headers, form/footer actions, list pagination under standard padding,
StatCard sizing and the channel-selection four-column CardGroup. Dia interaction
was interrupted while the session was in use; no sign-in or account mutation.


MOD-053 — Resolved Modal PR #1344 Aikido compatibility findings.
Long filenames wrap and leave space for the effective corner close control.
Legacy backdrop=false omits the visual overlay and prevents pointer dismissal,
while retaining modal focus/scroll behaviour and Escape. Liam approved the
optional DialogContent.hideOverlay API; default false and native override
precedence preserved. Browser-verified in a temporary local-only component
preview; Admin build and 303 files / 2,220 tests pass. No module/test edits or new
cases. PR: https://github.com/geckolabs/Gecko-Admin-Web-App/pull/1344.

MOD-054 — Resolved Toast PR #1340 review feedback.
Shared preset constants restored; danger uses native error. Admin's viewport
layer restored to its original 1090 above legacy dialogs/loading using z-1090
in the shared wrapper. Liam approved optional Toaster.viewportProps; the initial
global SCSS override was removed and canonical/mirrored API docs aligned. Keep this
application bridge until overlay stacking is reviewed across the migration;
do not change Elements' global layer just to match legacy Admin. Shared Admin wrapper/hook and mirrored Elements source/contract only; no
module/test changes or new cases. Build and all 303 files /
2,220 tests pass. Local component preview verified toast visibility/dismissal
above confirmation and Loading overlays. No account access or remote mutations.
PR: https://github.com/geckolabs/Gecko-Admin-Web-App/pull/1340.

MOD-055 — Avatar PR #1333 saved user colour correction (revised after reset).
Both existing user colour pickers retain their save behaviour. The shared Avatar
wrapper honours existing backgroundColor through native fallbackColor, restoring
saved colours in profiles, conversation messages/typing, assignments and user
selectors. Shared UserControl passes the saved colour into the header. No User
module/picker edit and no new wrapper opt-in. Liam approved colour-only edits in
ConversationsPanel/ConversationItem, MetaPanel/ParticipantOverview,
ConversationEntry/Message/MessageContainer and MessagesList (all under
App/src/Modules/Conversations/Components) to keep generated contact palettes out
of the restored wrapper. Photos, presence and all actions/requests unchanged.
No new tests/cases/dependencies. Canonical/mirrored API docs aligned.
PR: https://github.com/geckolabs/Gecko-Admin-Web-App/pull/1333.

MOD-055 validation: Admin build and 303 files / 2,218 existing tests pass; local
component preview verifies legacy backgroundColor user colouring and gray default.
No settings save/account mutation exercised; no tests/cases changed or added.

MOD-056 — Resolved Popover PR #1334 contact-editor overflow.
Native popup width was 288px inside 240/280px contact panels; boundary placement
alone did not cap it. Elements PopoverContent now uses max-w-(--available-width)
alongside w-72. Canonical/mirrored contracts aligned; no module/test/API edits.
Temporary preview verifies actual editor input/actions fit at both narrow widths,
standard width remains in a 400px panel, and Cancel/Escape dismiss correctly.
Admin/Elements builds and 303 files / 2,220 existing tests pass. No save requests,
account access, commits, pushes or GitHub comments. Remote Aikido not rerun.
PR: https://github.com/geckolabs/Gecko-Admin-Web-App/pull/1334.

MOD-057 — CodeBlock PR #1332 release compatibility.
Local release merge at 78f5dc50b resolved by retaining ES2021.String and
ES2022.Array plus release React typing paths and the union of Vitest transforms.
Build and 303 files / 2,220 tests pass. Staged, not committed/pushed. No new module
or test changes beyond the incoming approved release work.
Follow up during Toast PR #1340 integration: retain a single Elements Toaster.
Remove CodeBlock's supplemental AppLayout instance only when the native
ToastContextProvider replacement is present, to avoid duplicate notifications.
PR: https://github.com/geckolabs/Gecko-Admin-Web-App/pull/1332.

MOD-058 — Avatar PR #1333 release merge compatibility.
Release ca2d0c5dc merged locally into Avatar 1f7a99a89. English/Spanish conflicts
resolved by retaining both Avatar status labels and Popover information label;
JSON valid with no duplicate keys. Preserve release React typing/destructive
variant and Avatar saved user colours/neutral contacts/native sizes. Build and
303 files / 2,218 tests pass. Resolved/staged, not committed/pushed; no new module
or test edits beyond incoming release work. PR:
https://github.com/geckolabs/Gecko-Admin-Web-App/pull/1333.

MOD-059 — CodeBlock PR #1332 conflicts after release advanced.
The first resolution is committed as 916261a92. Release then merged Popover and
Avatar (b72ead1f1), creating new English/Spanish insertion conflicts. Second merge
preserves CodeBlock, Avatar and Popover groups with valid, duplicate-free JSON.
Prior TypeScript library union and test transforms retained. Resolved/staged;
user retains commit/push. No new module/test/API edits. PR:
https://github.com/geckolabs/Gecko-Admin-Web-App/pull/1332.

Second CodeBlock release-merge validation: build and all 303 existing files /
2,218 tests pass. No unmerged or unstaged entries; nothing committed/pushed.

MOD-060 — CodeBlock PR #1332 integration after Tooltip merged.
Release 9b848064c adds approved Tooltip PR #1329. Resolve ViewEmbedCodeModal by
retaining Code's native copy button/tooltip/feedback instead of restoring the old
manual copy control that Tooltip's change touched. Remaining Tooltip migration
matches release exactly; the requested reduction was stopped without edits.
No new module/test/API/dependency changes. Local merge only; user retains commit
and push. PR: https://github.com/geckolabs/Gecko-Admin-Web-App/pull/1332.

CodeBlock/Tooltip merge validation: combined build and 303 existing files /
2,218 tests pass. Conflict resolved and staged; no unmerged/unstaged entries.
Nothing committed or pushed.

MOD-061 — Card PR #1347 release compatibility.
Release 38f883a4c merged into Card 99787550a. Keep the obsolete Card stylesheet
deleted, resolving its modify/delete conflict with the earlier Badge CSS cleanup.
Native Card and Badge retain their presentation; no new module/test/API/dependency
edits. Original seven Card PR files remain against release. Staged locally;
user retains commit/push. PR:
https://github.com/geckolabs/Gecko-Admin-Web-App/pull/1347.

Card release-merge validation: build and all 303 existing files / 2,218 tests
pass. No unmerged or unstaged entries. Nothing committed or pushed.

MOD-062 — Toast PR #1340 release merge; duplicate-Toaster follow-up resolved.
Release 602f3e89a merged into Toast e7c74610b. Keep the native Toaster owned by
ToastContextProvider with Admin's z-1090 wrapper; remove the supplemental native
AppLayout Toaster from CodeBlock and the old layout ToastWrapper. This resolves
the integration action recorded under MOD-057. One shared manager/viewport handles
Code copy feedback and application helpers. Local preview verifies single viewport
at z-index 1090 and one notification per action. Build and 303 existing files /
2,218 tests pass. No new module/test/API/dependency edits; staged, not committed
or pushed. PR: https://github.com/geckolabs/Gecko-Admin-Web-App/pull/1340.

### Dropdown triggers after Button merges

MOD-070 — Revisit Dropdown PR #1341 once Button PR #1342 has merged into
the Elements release branch. Review direct Elements Button imports used by
dropdown triggers, including `App/src/Components/Ui/DateRangeFilterBar/index.tsx`,
and use the shared Admin Button wrapper where it preserves native trigger props,
refs, keyboard handling, accessibility and Elements dropdown styling. Keep the
current direct import while Dropdown remains independent of the Button migration.
Preserve Apply presets/callbacks and date-range behaviour. Requested 10 November
2026 following Scott's review; deferred until Button is merged.

### React Select removal after all Combobox migrations merge

MOD-071 — Once EVE-1057 (AdvancedSelect), EVE-1058 (CreatableSelect) and
EVE-1059 (PaginatedEventSelect) are all merged into the Elements release branch,
audit the combined application and remove remaining React Select compatibility
code, obsolete styles and the `react-select` dependency/lockfile entries where
no runtime consumers remain. Check the shared Combobox controller's renderer
bridges, legacy pagination adapter, custom option/value/indicator/message wrappers,
remaining runtime and type imports, and React Select-specific styling before
removing anything. Preserve existing public wrapper imports, callback/value
contracts, custom content, async loading, creation and pagination behaviour;
update any retained types to their shared/Elements equivalents as needed.
Verify the combined flows and existing checks after cleanup. Requested
11 November 2026; deferred until all three child branches are merged. Recording
this task does not authorise additional module edits or new tests.


### Avatar Group participant-display support

MOD-072 — Future Avatar Group improvements identified on
`elements/EVE-1066-avatar-group-migration`, 11 November 2026.
Affected sources: `Elements/src/components/avatar-group.tsx`,
`Elements/docs/avatar-group.md`, `App/src/Components/Ui/AvatarGroup/index.tsx`,
and Conversations' `ParticipantsSummary` / `AssignedParticipants` components.
The Admin boundary currently exposes the complete existing Elements interface;
existing participant displays remain unchanged.

Before adopting Avatar Group for these displays:

- Expose optional per-item `fallbackColor`, forwarding saved user colours to
  Avatar in both visible entries and the overflow list. Omit it for contacts so
  their fallbacks remain neutral. Photographs retain priority over fallback colour.
- Expose per-item `status` and translated `statusLabel`, reusing Avatar's existing
  online/unavailable/offline states. Admin retains presence derivation and updates.
- Preserve accessible presence announcements: the group currently hides the inner
  Avatar and exposes only a name. Forwarding status props alone would hide the
  announcement from assistive technology. Verify visible and overflow identities.
- Support translated overflow-control and popover labels instead of fixed English.
- Obtain agreement before replacing the existing avatar/name/+N tooltip summary
  with overlapping avatars and a clickable overflow popover. Preserve participant
  ordering and existing assignment behaviour.

Decision: keep the assigned-bot indicator separate for now, including its tooltip,
divider and existing pulse behaviour. Do not add bot identity fields or move bots
into Avatar Group as part of these improvements. Any later bot-in-group treatment
needs a separate design decision.

Deferred; this record does not approve library API changes, module edits or new
tests. No participant-display migration is included in the wrapper tranche.

### Date-range filter presentation before ListView adoption

MOD-073 — Requested 11 November 2026 during EVE-1074 Filters foundation.
Revisit the date-range presentation against the Elements design language before
migrating date-based ListView filters. Compare Elements DateRangeFilter's
preset/calendar composition with Admin's existing DateRangeFilterBar; do not
assume the custom reporting bar is the target design. Styling changes are parked
by Liam's decision. Preserve From-only/To-only filtering, UTC day boundaries,
end-of-day clamping and Sessions' date bounds when the date integration proceeds.

The agreed ListView target is immediate filtering with Elements' existing chip
removal. Do not retain or recreate the current ListView Apply/Clear buttons.
This note is not approval to edit modules or redesign the date control.
