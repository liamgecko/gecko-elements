# Module follow-ups from the Elements migration

Updated 28 October 2026.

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
| MOD-014 | Inline actions in callouts | `App/src/Modules/KnowledgeBase/Components/UnpublishedKnowledgeBaseAlert/index.tsx`, `App/src/Modules/VoipNumbers/VerifyNumber/index.tsx`, `App/src/Modules/Template/Helpers/WhatsappApprovalUi/index.jsx` | Existing translated inline publish/retry/review actions and their callbacks remain in the description. Knowledge Base and VoIP still use legacy span interaction. | Review native button/link semantics and whether each action should move to AlertAction; retain translation composition and existing data lifecycle. | Deferred; separate action/composition approval required |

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

Verification: all 43 existing Jump To tests and the Admin development build
passed. Desktop inspection confirmed the wider 280×32px trigger, smaller corner
radius and 20px shortcut badge. No module edits or new tests were introduced.


### Progress migration, 3 November 2026

Implemented locally on Admin’s `elements/EVE-1021-progress-migration` branch.
The only current ProgressRing caller, ConversationAnalysis, now imports native
Elements Progress directly. Its sentiment helper uses `type="ring"`, `size="lg"`
(90px), explicit 0–100 bounds, a visible percentage valueLabel and the existing
sentiment label. Liam approved standard Elements colour for all three rings;
percentage-tier colours would communicate a different meaning from sentiment.
The current rounding, numeric visibility conditions, requests, subscriptions,
summary and empty-state logic remain unchanged.

The old SVG implementation and ProgressRing SCSS are removed. The approved module
stylesheet loses only the obsolete negative label-positioning block; the ring
row uses Tailwind layout utilities instead of the previous geometry-dependent
negative margin. No compatibility mappings, empty forwarding wrapper or new
constants are introduced. Future consumers can import the complete native bar,
ring, size, range, label, value-colour and compound-part interfaces directly from
Elements. No library API changes are needed. MOD-025 records the module decision.
No tests/cases were added or edited.

Verification: Admin development build/type checking and all 303 existing test
files / 2,220 tests passed. No ProgressRing imports remain. Only the two approved
module files were edited, alongside deletion of the old shared ring source/CSS.
Existing generated Gecko/Bootstrap CSS is untouched. The authenticated desktop
conversation opened, but its existing unstyled Accordion panel did not expose
sentiment-ring content during the read-only check; live ring appearance is not
claimed as verified. No conversation/account data was modified. Changes remain
uncommitted and unpushed.


#### ProgressRing name/import preservation, 3 November 2026

Liam corrected the migration’s naming direction: existing Admin component names
and import paths must remain. `Components/Ui/ProgressRing/index.tsx` is restored
as the Elements adapter, with both its original named and default ProgressRing
exports. The ConversationAnalysis import and its local Progress helper name are
restored. The adapter defaults to `type="ring"`, accepts the full native Progress
props/ref (including explicit bar usage), and exposes the native compound parts.
The approved native sizing, labels, standard colour and caller prop changes remain.
The obsolete custom ring stylesheet stays removed. A possible future rename to
Progress is tracked separately in MOD-026, not implemented during this migration.
This supersedes the direct-import/no-wrapper decision recorded above.

After restoring the adapter/name, the Admin development build and all 32 existing
Conversations test files / 187 tests passed. No tests/cases were added or edited.


### Accordion migration, 3 November 2026

Implemented locally on Admin’s `elements/EVE-1022-accordion-migration`. The
existing shared `Components/Ui/Accordion/index.jsx` name/import path and item-array
convenience remain. It composes native Elements Accordion/Item/Trigger/Content,
forwards the root ref/native props, exposes the native parts and supports direct
children composition. It defaults keepMounted to true to preserve Bootstrap’s
previous mounted-panel behaviour; callers’ explicit conditional content remains
unchanged. Native value/defaultValue/multiple/onValueChange replace Bootstrap
activeKey/defaultActiveKey/alwaysOpen and click-driven toggle wiring. No legacy
prop-name mapping is retained.

Liam selected default for Conversations and sectional for Knowledge Base, SMS
geographic permissions and Reorder Fields. Only the four specifically approved
module files changed: Conversations MetaPanel, SMS CountryCheckboxes, Knowledge
Base item page and its validation helper. Counts, permission visibility, lazy
loads, checkbox values, existing initially open groups and save/request logic
remain. SMS already defaulted every continent open; its redundant activeKeys is
removed. Reorder Fields loses Bootstrap accordion chrome/disclosure overrides,
while drag-list styling stays scoped to the same grouped-list content. Sortable
and session accordion implementations are explicitly excluded and untouched.

Knowledge Base validation retains its rules, translated messages and ordering,
and adds affected section identifiers. Missing content opens both Responses and
Actions; name errors open Basic information; response/action errors open their
respective sections. Previously open sections remain open. After React commits
the expanded sections, focus moves to an available invalid control or the actual
error-summary list. Existing fields remain mounted while hidden. No matching
against translated error text or new validation rules are introduced. MOD-027
records the approved scope.

Verification: Admin development build/type checking, all 35 focused test files /
210 tests and all 303 existing test files / 2,220 tests passed without test edits
or new cases. Desktop verification of a local unsaved Knowledge Base item
confirmed the sectional treatment and validation behaviour: Basic information
was closed, failed blank-item validation reopened Basic information, Responses
and Actions, and the error summary received focus. No item was saved. The
temporary verification tab was closed. A staging Reorder Fields tab was only
observed and is not evidence of the local migration; no field order was changed.
The final scoped drag-list CSS adjustment was followed by the existing Reorder
Fields suites and development build. Changes remain uncommitted/unpushed.

### Toast migration, 3 November 2026

Implemented locally on Admin's `elements/EVE-1023-toast-migration`. The existing
Toast entry point, ToastWrapper export, context and useToast helper names remain.
Elements owns the renderer and queue; the Admin context bridges its native manager
instead of maintaining a second reducer. One Toaster is mounted by that context,
and the old AppLayout mount is removed. Native primitives, manager creation and
add/close/update/promise APIs are exposed through the shared entry point/hook.
Existing message helpers supply native title/type options; generic payloads use
the native API without a legacy text/preset mapping.

Liam approved Elements' bottom-right placement, three-toast limit and five-second
timeout. Existing messages and production module callers are unchanged. The only
module edit is the explicitly approved EmbedCode test assertion from text to title;
equivalent existing shared clipboard and hook assertions are updated. No test files
or cases were added. Admin development build and all 303 existing test files /
2,220 tests pass. Desktop accessibility inspection observed native notification
titles and a three-toast stack on the local UI Misc page; visual timing and manual
dismissal verification remain incomplete. No Elements source/API changes were
needed. Changes remain uncommitted/unpushed.

### Dropdown shared-wrapper first pass, 3 November 2026

On `elements/EVE-1024-dropdown-migration`, Liam approved the shared wrapper first,
following a source audit of 21 direct shared-wrapper importers, 36 row-menu
configuration functions and 11 module files importing Bootstrap Dropdown directly.
The wrapper retains its name/import path, item-array convenience, visibility
filtering and empty-menu omission. Elements owns the trigger, popup, item treatment
and interactions. Native root props and all compound parts are exposed, including
search, selection items, submenus and empty states. Explicit separatorBefore is
evaluated after visibility filtering; href items render native anchors.

No Bootstrap variant/prop/class mappings are introduced. Production module files
and direct Bootstrap menus are untouched. This is an intermediate integration,
not a merge-ready complete migration: existing callers still need explicit native
trigger props, destructive treatment and custom session-header/input-trigger
composition. The initial full run reported 19 failing files / 179 failures, with
2,041 passing tests. Existing assertions assume synchronous opening, button roles
and menus contained within rows; Base UI uses asynchronous mouse opening,
menuitem roles and portals. The existing shared mass-action assertion now awaits
the menu item and passes, without adding a case. Other consumer/test edits remain
pending; exact module paths require advance approval. Desktop verification was
not completed while the user's browser was in use. No Elements source change.

#### Shared table row-action trigger

Liam requested DataTable's actual row-action button for Admin row menus. Its
existing internal component is now exported as DataTableRowActionsTrigger from
the public DataTable entry, and DataTable continues to use that same component.
Admin's shared ListViewDropdownColumn composes it through Dropdown's render prop,
retaining menu definitions, accessible labels and handlers. Bootstrap trigger
appearance overrides are omitted so the native ghost/icon-sm ellipsis treatment
has no extra chevron. No action payload or permission changes. The standalone
Event Overview row menu bypasses that shared trigger; Liam subsequently approved
its exact trigger-only module edit, which now uses DataTableRowActionsTrigger
while retaining its translated label, menu items, permissions and callbacks.
Admin build, Elements package build, React ref audit and 12 existing
shared tests pass. The earlier broader Dropdown consumer/test migration remains
outstanding; no new tests are added.

#### Dropdown caller migration: triggers and destructive items

Liam approved steps 1–2 and the exact 39 production module paths on 3 November.
Labelled shared-wrapper triggers now use native outline treatment; icon-only
controls use ghost/icon-sm without a chevron. Shared ButtonDropdown no longer
inherits Bootstrap variants from ordinary Button presets, which are unchanged.
Bootstrap trigger classes and Popper/mounting configuration are removed from
the approved callers. DateRangeFilterBar's chevron-hiding CSS is removed.

The 32 legacy delete class markers now explicitly supply destructive variants
and separatorBefore. Session actions receive the same treatment and drop their
obsolete as property, with corresponding SessionAction type changes. Channels
and Templates move deletion after ordinary actions. Visibility filtering still
precedes separator rendering. A source AST comparison confirms unchanged onClick
handlers and showWhen expressions across all 39 edited module files. Existing
labels, permission conditions, confirmation flows and requests remain.

Liam separately approved updates to existing assertions in 14 module test files.
Those and shared assertions now use menuitem semantics, document-level portal
queries and asynchronous opening. Tests that retained trigger nodes across
rerenders re-query the current named control. Existing Numbers/Bots/Teams cases
open the menu before inspecting its options. No cases/files are added or removed;
267 existing test definitions/titles remain across the 19 edited test files.

Verification: development build passes. Final full run: 302 files / 2,219 tests
pass; one existing Session test still fails on the explicitly deferred custom
session-switcher heading. Its heading assertion is retained. The final shared
MenuBuilder variant correction was followed by its 13 suites / 86 passing tests.
Desktop verification in a temporary local tab confirmed opening, arrow movement,
Escape dismissal/focus return and Events row trigger/destructive styling. Delete
is last, red and separated; no action was invoked. Temporary tab closed.

The session heading, Conversations input-trigger search and seven direct
Bootstrap dropdown implementations remain separate work. Date-range presets
also still supply Bootstrap active flags and need native selection composition.
Existing deletion labels using Remove are preserved for a separate copy decision.
This remains an intermediate migration and is not ready to merge with a green
full suite. No commit or push performed.

#### Session-switcher group correction

Liam subsequently requested the remaining failing test be fixed. The switcher
now supplies a labelled group of session items, which the shared item-array
wrapper composes through native Elements Group/Label parts. Ordinary item's
label retains its native typeahead meaning; labelled groups are distinguished
by their nested items array. Visibility filtering and separator handling apply
inside groups as well. No Bootstrap as mapping is added. The old
SwitchSessionHeader import is removed; its unused file is not edited/deleted.

The existing Session test now checks the accessible labelled group, its session
item, the separate View all sessions action and the absence of a selectable
heading. The session navigation callback and cleared time/page parameters remain
unchanged. No test cases added or removed. Focused 9 tests, development build and
the full 303 files / 2,220 tests pass. The earlier failing-heading status is
resolved. Input-trigger search, date-preset selection and direct Bootstrap menus
remain separate work; this check does not claim those are migrated.

Liam explicitly deferred the Conversations search box to a separate search
interaction migration. MOD-032 in [follow-ups](follow-ups.md) identifies its exact
source, three preset search actions, existing validation and the outstanding
Search/target-selection design decision. Keep it distinct from the assigned-user
dropdown; this note does not authorise SearchBar module edits.


#### Add to conversation dropdown, 3 November 2026

Implemented locally on `elements/EVE-1024-dropdown-migration` in the five
specifically approved AssignedParticipants/ParticipantsSummary module files.
The trigger is an Elements ghost Button containing the existing assigned-user
summary. Native searchable Dropdown groups and Avatar checkbox items replace
Bootstrap menu/search controls and manual check/X/chevron markup. Checkbox items
stay open during selection. Existing assigned-first grouping, logged-in-user
ordering, bot indicator, permissions, debounced persistence, self-removal
confirmation and assignment events remain. Search focus/filtering/reset now belong
to Elements; no duplicate product search state remains.

Liam separately approved hiding empty native search groups, implemented in the
canonical Dropdown and Admin mirror with the matching contract update. Desktop
verification exposed oversized legacy Admin Avatar images. Liam then approved
native Elements Avatar/Image locally in AssignedParticipants, AssignmentOptionRow
and ParticipantsSummary: fixed native sizes, neutral fallback and Elements initials
rules replace the legacy colour/size treatment here. Photos, names and presence
conditions remain. The shared Admin Avatar and its other callers are untouched.
The native Avatar's final-word lookup uses array indexing instead of Array.at for
ES2020 compilation, with identical initials behaviour. This fix is mirrored.

Verification: Elements package build and Admin development build/type checking
pass. All 303 existing test files / 2,220 tests pass; no tests/cases were added or
edited. The final decorative-avatar accessibility adjustment was followed by the
two existing focused files / four passing tests and another successful Admin build.
Read-only desktop checks verified compact photo/fallback avatars, checked-item
rendering, search/no-results and hidden empty groups, arrow navigation and Escape
focus return. Assignment save/confirmation flows were preserved in source but were
not exercised against account data; the agent changed no assignments. Unstyled
surrounding legacy Bootstrap content is outside this task. MOD-033 records the
approved scope. SearchBar remains deferred under MOD-032; six other direct
Bootstrap menus remain separate work. No commit or push performed.


#### Retry message dropdown, 4 November 2026

Liam explicitly requested migration of the Retry message dropdown on
`elements/EVE-1024-dropdown-migration`. Only the module's
`ConversationEntry/Message/MessageContainer/RetryButton.tsx` and its obsolete
`RetryButton.scss` change. The component uses the existing shared Dropdown's
native Trigger/Content/Item/Group/Label exports and an Elements ghost/icon-sm
Button with the Hugeicons retry preset, translated accessible name and native
loading treatment. The Bootstrap import, trigger classes and custom menu sizing,
scrolling and truncation stylesheet are removed. Elements owns those treatments.

The existing useRetryMessage hook, channel order/availability, translated item
labels, channel glyph helper and click callbacks remain. Current-channel resend
and alternative-channel/email drawer behaviour are unchanged. No library API
changes or new/edited tests. Admin development build/type checking and all 32
existing Conversations test files / 187 tests pass. Live resend was not exercised
because it would send a message; no messages were sent. Five active direct
Bootstrap dropdown controls remain after this change, plus deferred SearchBar
and date-preset selection work. No commit/push performed. MOD-034 records scope.


#### Segment filter dropdown, 4 November 2026

Liam requested Segment filter next. The approved module's
`ConversationsHeader/Components/SegmentFilter/index.tsx` now composes the shared
Elements Dropdown with a ghost/sm Button, native controlled radio items and a
labelled Your assignments group. Existing item callbacks remain; radio values
identify the same segment/team parameters already used by those callbacks.
Native open/onOpenChange replaces Bootstrap show/onToggle. The Bootstrap-only
scrolling stylesheet is removed. Existing translated text/truncation, team order,
scope visibility, URL construction and asynchronous selection/state flow remain.
An AST comparison confirms unchanged callbacks, scope conditions and team
preparation. Elements shows the active choice through native radio semantics.

Admin development build/type checking and all 32 existing Conversations files /
187 tests pass. No tests/cases added or edited. Live filtering was not exercised;
coverage is source/build/existing-test verification. Four active direct Bootstrap
menus remain, plus the deferred SearchBar/date-preset work. No library changes,
commit or push. MOD-035 records scope.


#### Channel switcher dropdown, 4 November 2026

Liam requested Channel switcher next. Its `ReplyBox/ChannelSwitcher/index.tsx`
now uses the shared Elements searchable Dropdown with native labelled groups,
a Reply Box ghost-light/sm Button and native empty results. The local hook returns
eligible email/non-email channels without owning duplicate search state/filtering.
Native search owns focus, filtering, empty-group hiding and reset on any close;
previously the search field was at the bottom and only explicitly cleared on
selection. The Bootstrap search/menu stylesheet is deleted. Search channels now
has English/Spanish translations instead of a hard-coded English placeholder.

The channel eligibility reducer, selected-channel logic, form-response handling,
channel order, existing glyphs, email drawer flow and setNewChannel action remain.
Source token comparisons verify those expressions/handlers; only the redundant
clearSearch call is removed from the selection handler. ChannelGroup reads context
before its empty-group return to keep hook order stable. No API/library changes or
new/edited tests. Build/type checking and all 32 existing Conversations files /
187 tests pass. Live channel switching/sending not exercised; no messages sent.
Three active direct Bootstrap dropdown controls remain. MOD-036 records scope.
Uncommitted/unpushed.


#### Add contact field dropdown, 4 November 2026

Liam requested Add contact field next. The conversational capture response's
`Components/AddContactFieldBtn/index.tsx` now uses the shared Elements searchable
Dropdown and an outline/sm Add preset Button. The existing selected contact-field
ID derivation and exclusion condition remain; native item clicks pass the complete
field to the unchanged addContactField callback. Elements owns search, focus,
scrolling, empty results and reset-on-close. Duplicate query state/filtering and
Bootstrap Form/menu controls are removed, along with styles.scss. Field order,
existing label/search translations and parent application logic remain. Native
item keys use field IDs instead of array indexes. English/Spanish No fields found
messages cover no available fields and unmatched searches; previously those states
rendered an empty results area. No library changes or new/edited tests.

Build/type checking and all three existing Knowledge Base files / 15 tests pass.
Live field addition was not exercised. Two active direct Bootstrap dropdown
controls remain: Custom filters and Saved replies, plus deferred SearchBar/date
preset work and the unused SwitchSessionHeader cleanup. MOD-037 records scope.
Uncommitted/unpushed.


#### Elements inline Dropdown actions, 4 November 2026

Liam requested an attempt at native inline actions before migrating Custom filters
and Saved replies, with an ellipsis submenu fallback and checkbox/radio checks
furthest right. Elements now exposes an actions slot on ordinary, checkbox and
radio items, plus DropdownMenuItemAction (required contextual label/Hugeicons icon;
native callback/disabled props; closeOnClick defaults false). A library-owned row
places the primary primitive and secondary native Menu.Item/Button controls as
siblings. No nested interactive controls, product stopPropagation, manual roving
focus or custom arrow handlers. Base UI traverses primary/actions in linear menu
order. Selection reserves the final logical column after actions, including when
unchecked. Search matches primary content and hides the whole row/actions.
Deletion still belongs in a final, destructive, separated actions-submenu group;
this extension does not waive that rule or migrate either production control.

Canonical source/contract, docs live example/API/navigation and Admin's vendored
Dropdown source/contract are updated. Existing Admin shared Dropdown already
reexports the new part. No product modules, tests or test cases changed. Native
inline support proved viable, so an ellipsis fallback was not required for the
non-destructive pin/edit experiment. Further consumer module migration remains
subject to the existing scope approvals.

Verification: package build, docs typecheck, React ref audit (301 components),
Admin build and all 303 existing files / 2,220 tests pass. Browser checks of the
React docs example verified keyboard traversal and independent Edit/Pin activation,
menu remaining open, independent pin and checkbox state, radio selection, disabled
action non-activation, full-row/group search hiding, reset on close, Escape focus
return, and checkmark placement in light/dark appearances. This did not exercise
production pin persistence/reordering or a screen reader. No tests added; no
account data changed; uncommitted/unpushed. MOD-038 records scope.


Inline-action row highlight refinement: Liam requested one complete hover state
across primary content, actions and the selection column. The library row now
owns hover/focus-within background and foreground treatment, while native sibling
controls retain independent activation and focus indicators. Canonical and Admin
mirrors/contracts updated; no product modules or tests changed. Elements package
build passes. The browser connection was unavailable during this CSS refinement,
so its final visual appearance was not reverified through automation.


Inline-action Tooltip refinement: Liam requested tooltip support. ItemAction now
composes the native menu item, Elements TooltipTrigger and Elements Button into
one DOM control. Tooltip content defaults to the required action label; an optional
tooltip prop supplies a short disabled-state explanation or false to suppress it.
The accessible label remains independent, the browser title is removed, and the
application's existing TooltipProvider owns timing. Canonical/mirrored source and
contract plus docs example/API are updated; no product modules/tests changed.
Package build, docs typecheck and React ref audit pass. Browser verification
confirmed keyboard tooltip display, custom disabled explanation, independent
activation/stay-open behaviour and the previously requested full-row highlight.


Inline-action reveal/hit-area correction: Liam requested actions only on row
hover and a working remove X throughout the checkbox row. Actions now reveal on
row hover/focus-within while retaining layout space and native keyboard access.
The primary menu item's CSS hit area extends across the complete row, including
the reserved indicator column; native secondary controls are layered above it.
No wrapper click handler or duplicated checked-state logic is introduced. The
checkbox check/X changes with the owning row's hover/focus, while radio checks
remain non-clearable. Canonical/Admin mirrored source and contract plus docs copy
updated. Browser checks verified hidden resting actions, far-right toggle both
ways, visible X removing selection, and pin activation preserving checked state.
No product modules or new/edited tests. Elements package build and docs typecheck
pass; existing Admin checks recorded in the task response.


Inline-action selection-spacing refinement: Liam requested no empty indicator
column on unselected rows. The row now derives selection spacing from the native
aria-checked state, for both controlled and uncontrolled checkbox/radio items.
Only selected rows reserve the trailing check/X column; unchecked rows move their
actions to the trailing edge. Canonical/Admin mirrored source and contract updated.
The docs checkbox was unchecked after the previous verification, explaining its
missing remove icon; a fresh selected example shows the X. Browser verification
confirmed selected X display/removal and the absence of an unchecked indicator gap.
No product modules/tests changed; Elements package build passes.


Inline-action spacing/width refinement: Liam requested identical spacing for
Edit/Pin/Check-X and stable menu width based on the longest row with all possible
icons. The indicator now uses the same glyph size and 24px slot as native inline
actions, with a 2px inter-slot gap. Intrinsic row sizing always includes its possible
indicator slot, so selection cannot resize the popup. Unchecked actions shift to
the trailing edge (logical-direction aware), preserving the no-visible-empty-gap
requirement. This supersedes the selected-only intrinsic padding recorded above.
No JavaScript text measurement or product fixed width is introduced. Browser
checks confirmed unchanged popup bounds when selection moved between Priority
filter and the longer All conversations label, even icon spacing, unchecked
actions at the trailing edge and the checkbox indicator remaining clickable.
Canonical and Admin mirrors/contracts updated; no product modules/tests changed.


Correction: Liam requested spacing only, not icon-size changes. Check/X glyphs
are restored to their original 16px size; Edit/Pin keep their original Button
sizes. Equal control-slot spacing and stable intrinsic dropdown width remain.
This supersedes the same-glyph-size statement above. Canonical/Admin mirrors and
contract corrected; no product modules/tests changed.


#### Alert PR review: preserve the Admin boundary, 4 November 2026

Scott's review of Admin PR #1331 requests that the shared wrapper adapt existing
props instead of renaming them throughout callers. Liam requested implementation.
The Alert branch now retains `type`, `ALERT_TYPE_*`, legacy icon names and
`dismissibleOnClick` inside the shared Admin adapter, while exposing native Elements
props, composition and refs. Native `variant` takes precedence; the historical
info default and danger-to-destructive adaptation stay at this boundary. Elements
owns status icons and dismissal; existing contextual icons remain supported.

All production caller and incidental stylesheet/constants changes from the PR are
restored to its verified base (`557b05402`). This also restores the original h2/h4
headings reported by Aikido. No production Modules files differ from that base.
The revised PR has nine changed paths, including the Alert JSX-to-TSX replacement,
shared UI barrel, existing four assertion-only test updates and the two existing
vendored Elements custom-icon fixes. No tests/cases are added. The shared wrapper
still defaults uncomposed content to AlertTitle; richer legacy content and heading
semantics remain unchanged rather than being inferred or rewritten centrally.

For subsequent migrations, prefer adapting the established Admin component API
inside its wrapper when native Elements props can satisfy it. Native props remain
available for new composition. Do not edit modules solely to rename equivalent
props or constants; bring unavoidable behaviour/composition changes for approval.
This supersedes the earlier Alert caller-wide migration description. Validation
results are recorded in the task response; no commit/push is authorised here.


#### Avatar PR review: preserve the Admin boundary, 4 November 2026

Following Scott's Alert feedback and Liam's approval, Avatar now preserves the
existing Admin caller API inside its Elements wrapper. Legacy colour props are
accepted and consumed without affecting appearance or leaking to the DOM.
`primaryStatus` requests notification; existing secondary success/danger/secondary
variants adapt to Elements online/unavailable/offline statuses. Explicit native
notification (including false) and status take precedence. Native sizes, image,
label/description composition, translated indicator descriptions and refs remain.

All production module edits from the Avatar commit (`91f9e42db`) are restored to
its base (`557b05402`), including the original presence hook, typing indicator and
assignment colour reads. The shared select-option caller and incidental helper
cleanup are restored too. The reduced PR has ten changed paths: shared Avatar,
retired component stylesheet, existing shared/module tests, two locale files,
size constants, required TypeScript Array library and Elements source/contract.
There are no production module changes. Two existing shared Avatar cases now
exercise the restored legacy indicator props against the native rendering; no
cases/files are added. Existing AddContacts assertion update remains necessary.
Elements still owns neutral appearance, initial generation, dimensions and badges;
the historical caller values do not re-enable bespoke colours or Bootstrap sizes.
Validation is recorded in the task response. No commit/push has been made.


#### Badge PR review: preserve legacy variants centrally, 4 November 2026

Liam approved applying the revised wrapper approach to the Badge branch after
reviewing its 28-file diff. The shared Admin Badge now accepts legacy `danger`
and converts it to native Elements `destructive`, with the native prop union
retained (including right-icon/dismissal constraints), generated IDs and refs.
All native variants, sizes, shape/border/solid props, icons and composition remain.
The current Elements default appearance is unchanged by this revision.

Thirteen variant-only files are restored to the verified PR base (`de7985efb`):
attendance variant constants, eight module variant definitions, the Numbers test,
and the session-count helper/type/test. The revised PR has fifteen changed paths.
Four production module changes remain intentionally: Chat Reports replaces its
direct Bootstrap import; Event Details and Template remove Badge appearance
utilities; SmsGeoPermissions uses the native icon slot and size. Shared appearance
overrides stay removed, native size/variant constants remain, and existing
markup-selector assertions plus Elements icon support/fixes remain. No tests or
cases are added. Validation results are recorded in the task response. Nothing
committed or pushed.


#### ProgressRing compatibility review, 4 November 2026

Liam approved retaining the four-file Progress migration with a small compatibility
addition. The Admin wrapper accepts deprecated `progress` as an alias for native
`value`. An explicitly supplied native value, including zero or null, wins; the
legacy prop is consumed rather than forwarded to the DOM. Native Elements props,
compound exports and refs remain available. Conversation Analysis retains its
approved labels, native large size, standard colour and layout integration.
No module edits or tests/cases are added by this revision. Validation is recorded
in the task response; nothing committed or pushed.


#### Shared Dropdown scope reduction, 4 November 2026

Following the Alert/Avatar/Badge review, Liam requested reducing the shared
Dropdown migration without undoing the subsequent direct-menu migrations.
The adapter now recognises the existing explicit `className: 'delete'` marker,
consumes that appearance class and supplies Elements' destructive variant. Native
variants win. A divider precedes the first destructive item after an ordinary
visible item, evaluated after visibility filtering; a sole destructive item has
no leading divider. The wrapper does not infer intent from translated labels or
callbacks and does not reorder actions. Explicit Channels/Templates reordering
remains so their destructive actions are last.

Legacy outline-primary/naked-primary aliases, btn-icon trigger configuration and
obsolete renderOnMount/popperConfig options are handled at the Admin boundary.
Native variants such as secondary are not globally reassigned; deliberate native
appearance changes remain explicit. Full compound Elements composition is retained.
Nineteen marker-only module files and eight equivalent trigger/configuration files
are restored to the verified base (`557b05402`), reducing the combined branch from
94 changed paths to 67. The direct assignment, retry, segment, channel and contact
field migrations and Elements inline-action support are untouched. Existing test
updates remain necessary for native menu roles, asynchronous opening and portals;
no cases/files are added or edited in this reduction. The existing Dropdown README
records the compatibility interface. Validation is in the task response; no commit,
push, branch creation or PR restructuring has been performed.


#### Saved replies direct Dropdown migration, 4 November 2026

Liam requested Saved replies before Custom filters and approved the five exact
SavedRepliesButton source/style files. The control now composes the shared native
Elements Dropdown with search, labelled groups, empty states and a ghost/icon-sm
Hugeicons bookmark trigger. The existing Pin/Unpin action uses ItemAction with
native stay-open behaviour, translated contextual labels and Tooltip; no Edit
operation is introduced. Existing English/Spanish translations are reused.
Obsolete Bootstrap search/menu/nested-button controls and two stylesheets are
removed. Source-token comparisons verify unchanged pin/unpin callbacks, selection
callback and grouping/deduplication/order derivation. Caller props, editor/template
logic and pin-storage hook are untouched. Elements owns search filtering, focus,
empty-group hiding and reset on close; previous query state was application-owned.
No Custom filters or shared-library changes. No tests/cases added. The existing
RepliesList rendering case requires native menu context; approval requested for
that one test file. Build passes and 186/187 existing Conversations tests pass
before that test setup revision. Final validation is recorded in the task response.
No live reply insertion/pin mutation, commit or push has been performed.


Saved replies validation completed: Liam approved the existing RepliesList test
setup update. Only its rendering setup now supplies an open shared Dropdown and
native content; both cases and all existing assertions are unchanged. All 32
existing Conversations files / 187 tests pass, along with the final development
build/typecheck and diff whitespace check. No new tests/cases. Live editor
insertion and pin persistence were not exercised. Six approved module files
changed (including the existing test and two deleted stylesheets); no translations,
shared-library changes, commits or pushes.


Saved replies height refinement: Liam requested a maximum dropdown height. Its
native content receives a Tailwind cap of min(20rem, available viewport height),
keeping the existing native vertical scrolling and collision handling. This
320px cap is explicitly approved for Saved replies only; no global Dropdown
styling or other caller changes. Final build result is in the task response.


#### Custom filters and inline destructive actions, 4 November 2026

Liam approved the four CustomFilterList source/style paths, then chose ordinary
rows because the applied filter is already shown in the toolbar. The earlier
radio proposal is revoked. He explicitly permits inline Delete and requested the
contract be aligned; no ellipsis/submenu extension is introduced. Elements'
existing ItemAction gains native default/destructive treatment, preserving icon
sizes, hover reveal, sibling hit areas, tooltips and keyboard sequence. Delete
appears last. Vertical menu deletion still uses a final separated group.

Liam separately approved searchable=false for permanent ordinary menu commands.
They stay available during search without counting as matching results. Custom
filters uses that for its New/Edit footer commands. Native search replaces the
Bootstrap Form control and duplicate query state. Trigger/items use Hugeicons,
with English/Spanish contextual action labels. The two-pin limit, unpin/delete
restrictions and explanations remain. Source-token comparisons verify unchanged
edit, pin, unpin and deletion callbacks. The existing deletion callback is direct;
no confirmation/request/API changes or radio/check semantics are invented. Existing
scope application, toolbar, counts, drawer state and pin-storage hook remain.
The four approved module files, two locale files and Admin Elements source/contract
are changed. No tests/cases/files added or existing tests edited. Canonical library,
contract and human docs/example are aligned; unrelated workspace changes retained.

Verification: Elements package build, docs typecheck, React ref audit (301 render
functions), Admin development build and all 303 existing files / 2,220 tests pass.
Docs-browser checks verify native keyboard traversal, independent inline Delete
activation (example status only), stay-open pinning, pinned Delete disabled,
no-results with New filter still available, and the rendered destructive colour
including the SVG. Screenshot artifacts are in /tmp. Product scope application,
real drawer/save/delete and pin persistence were not exercised; no account data
changed. Nothing committed or pushed. MOD-040 records the follow-up.


Custom filters visual refinement: Liam reported incorrect destructive ghost
styling, a mismatched Edit icon and overlong tooltips. The action row's forced
descendant colours and ItemAction's forced destructive colours are removed;
Elements Button now owns the complete ghost-destructive appearance. Shared row
highlight/reveal remains, with no icon-size changes. Custom filters and the docs
example use the approved Edit02 glyph. Visible tooltips are Edit filter, Pin filter
to toolbar (or Unpin filter from toolbar) and Delete filter; record names remain
only in accessible action labels. Disabled actions retain their explanations.
English/Spanish pin labels updated. Admin/library builds and docs typecheck pass;
docs-browser pointer verification confirms native destructive hover background,
text/SVG colour and absence of forced-colour utilities. No product mutations,
test changes, commits or pushes. This supersedes the earlier forced-colour fix.


#### Date preset selected state, 4 November 2026

Liam identified the Chat Reports date dropdown and approved native radio checks.
Only the shared DateRangeFilterBar/index.tsx changes: compound Elements trigger,
content and a controlled RadioGroup derive the selected value from the existing
fixed preset list's active state. Each native RadioItem retains its original
onClick, including reselecting a preset. The existing hook/API, labels, date
calculations, custom fields, validation, Apply callback and both module callers
are unchanged. No module edits or tests/cases added/edited. Development build
and all three existing date-range tests pass. Live report application was not
exercised. Nothing committed/pushed. The date-selection portion of MOD-030 is
resolved; the separately deferred Conversations search remains outstanding.

#### Shared Button migration, 5 November 2026

Liam approved migration behind the existing Admin Button/Buttons/ButtonsSorted
API with full native Elements props, shared legacy variant/icon compatibility,
native accessibility forwarding and caller appearance overrides recorded for
individual follow-up. He subsequently chose to retain SIZE_SMALL and all its
callers for a separate deprecation PR; only PurchaseForm's literal 'small'
changes to SIZE_SM. That is the only production module edit.

The wrapper renders Elements Button, preserves text/children/preset overrides,
array visibility/grouping, legacy aliases and UI-Router/native link destinations.
Recognised string icons resolve centrally to Hugeicons. Standard secondary preset
defaults use Elements Outline; explicit caller variants remain explicit. Supported
native attributes/events and refs reach the actual button/anchor. A local
synchronous pending guard prevents duplicate activation, returned promises drive
Elements loading, and existing callback/error ownership remains unchanged. The
old timer that mutates the DOM's disabled property is removed. Shared Link adds
ref forwarding only. The UI barrel exports the migrated shared Button. Dropdown
menus remain owned by the separate migration; Buttons' existing dropdown path
uses the shared Elements button trigger and native chevron.

Admin's vendored Elements Button/action-icons/contract are aligned with canonical
existing check/login/upload/view presets; no new library props or dependencies.
Liam approved existing assertions in ReplyBox, Event Stream and AddContacts:
respect the caller's formerly dropped 'Send message' accessible name, and assert
focusable aria-disabled loading rather than native disabled. No tests/cases added.
All 303 existing files / 2,220 tests pass before the final icon/link compatibility
refinement; final validation is recorded in the task response. MOD-041–043 record
appearance overrides, unnamed icon callers and deferred deprecation/direct import.

Desktop verification was blocked by automatic browser approval review when the
local page redirected to account-stage.geckoengage.com. No staging sign-in,
account mutation, commit or push was performed. Unrelated caller appearance
classes/custom child icons remain for the requested individual follow-up.

Final Button validation: development build/typecheck and all 303 existing test
files / 2,220 tests pass after the final icon/link refinements, including preserving
the filled favourite-star state. Diff whitespace check and shared-wrapper lexical
binding audit pass. No test files/cases added. Liam chose to carry out desktop
verification himself after the staging-origin browser rejection. Nothing committed
or pushed.

#### Drawer / Elements Sheet migration, 5 November 2026

On elements/EVE-1025-drawer-migration, Liam approved replacing the shared
Offcanvas wrapper with Elements Sheet while retaining Drawer imports, exported
DrawerHeader/DrawerBody, isOpen/onHide/onExited, fields, children and footer action
composition. Native parts are re-exported; sheetProps, contentProps and bodyProps
expose the corresponding native interfaces, with optional description and existing
headerProps retained. Elements owns the panel, scrolling, focus containment,
dismissal, close action and geometry. Native props win over legacy defaults.

Used legacy settings are adapted centrally: placement to side, static backdrop
to disablePointerDismissal, hidden backdrop to hideOverlay (without inferring
non-modal behaviour), restoreFocus to finalFocus, and keyboard=false to cancelled
Escape dismissal. The previous global enforceFocus=false workaround is consumed;
Sheet's modal focus management is retained. onHide remains a close request and
onExited runs only after a previously opened Sheet completes closing, preserving
form/reset timing. Forms, requests, validation, permissions and action handlers
are unchanged. Footer grouping is retained using layout utilities around the
existing ButtonsSorted; the separate Button migration owns button presentation.

Liam approved the exact NewMessageDrawer path: replace its 800px inline width
with contentProps.size=xl. Static backdrop and restoreFocus=false stay unchanged.
The two shared MenuBuilder condition-enabled callers use the same native xl size.
Their 720px CSS width is removed while the condition-row wrapping layout remains.
These are the only sizing caller edits; no module tests or other modules edited.

Liam separately approved SheetContent.closeButtonText. Canonical library,
contract, human API docs and Admin's mirrored source/contract are aligned. Admin
supplies a component-owned English/Spanish Close label and preserves explicit
headerProps.closeLabel. Default Elements Close text remains unchanged for other
consumers. No dependency changes or new documentation files.

Validation: final Admin development build/typecheck and all 303 existing files /
2,220 tests pass. Elements package build, docs typecheck and 301-component ref
audit pass. No tests/cases added or edited. Live desktop interaction, especially
React Select and the MenuBuilder TinyMCE formatting controls inside the new focus
boundary, has not been exercised. See MOD-044/045. No commit, push or account data
change performed; unrelated workspace edits preserved.

Drawer size correction, 5 November 2026: Liam requested large instead of
extra-large. NewMessageDrawer and both condition-enabled MenuBuilder drawers
now use native `size: 'lg'` (42rem maximum). This supersedes the earlier xl
selection; no other Drawer behaviour or sizing defaults change.


#### Modal / Elements Dialog migration, 5 November 2026

On `elements/EVE-1031-modal-migration`, the shared Modal retains its existing
name/imports, generated fields, children, footer actions, close requests and
post-close callbacks while delegating presentation and modal focus management to
Elements Dialog. Native root/content/layout props and parts are exposed. Used
legacy options are adapted centrally; native content props take precedence.
The opener is captured before child React autoFocus runs, preserving focus return.
Corner-close text is translated; Admin's Elements mirror is aligned with the
existing canonical Dialog close-label interface. No dependency changes.

The only production module edit is the approved SessionModal nesting correction:
its existing Create Host/Location dialogs are passed through `nestedDialogs`,
inside Dialog context but outside its popup, preserving their mount lifetimes,
props, callbacks and requests. Approved existing module tests use native slots,
size attributes and real nested-dialog context. Shared RepeatingEvent assertions
and scoped styles use native slots; obsolete global Bootstrap header styling is
removed. No test files or cases added.

Liam explicitly approved the narrow test-environment correction in setupTests:
normalise only jsdom 24.1 focusout events with Document relatedTarget to null.
React Select's input.blur() exposes that jsdom path; Base UI expects an Element
or null. Production focus handling and dependency versions are unchanged.

Validation: Admin build/typecheck, diff whitespace check, and all 303 existing
files / 2,220 tests pass, with no unhandled focus errors. Existing jsdom navigation
warnings remain in test output. Desktop nested-dialog/editor verification remains
outstanding (MOD-046–048). No commit, push or account mutation performed.


#### EmojiPickerPopover / Elements Emoji picker migration, 6 November 2026

On `elements/EVE-1030-emoji-picker-migration`, Liam explicitly requested retaining
Emoji Mart and supporting Elements' picker variations. Elements now uses the
existing Admin versions: `emoji-mart` 5.6.0 and `@emoji-mart/data` 1.2.1, replacing
Frimousse. The core custom element is mounted/updated/removed inside the Elements
Panel, avoiding the upstream React wrapper's React-18-only peer declaration.
Native emoji data and all packaged locale dictionaries are bundled locally; no
new data/translation CDN is introduced. Library tokens bridge the shadow-root
colour treatment, and the library owns the picker dimensions. Full picker,
reaction tray, custom tray choices and tray-to-picker composition remain exposed.

The shared Admin `EmojiPickerPopover` retains its default import and existing
`show`, `pickerRef`, positioning style and object-shaped selection callback.
Both existing consumers are unchanged: Conversations ReplyBox Footer inserts
`emoji.native` into active TinyMCE and closes; shared WysiwygInline Footer inserts
it through its editor ref and closes. Their click-outside hooks, disabled
conditions and insertion handlers remain intact. No module edits, caller edits,
new tests/cases or component README files. The wrapper also exposes native parts,
root options, contentProps, panelProps and trayProps for future composition.
Native named exports retain the string callback plus selection metadata; the
compatibility default wrapper returns the metadata object (tray: `{ native }`).

Elements intercepts Escape before Emoji Mart consumes it: full overlay dismissal
returns focus to its trigger; Escape from the tray's nested panel closes only
that panel. Embedded legacy panels retain consumer-owned dismissal. The existing
absolute-positioning boundary is deliberately retained, not duplicated in modules;
see MOD-049/050 for the follow-up and verification record.


Final Emoji picker validation: Admin development build/typecheck and all 303
existing files / 2,220 tests pass after the final locale, token-style and Escape
fixes. No test files/cases edited or added. Elements package build, docs typecheck,
78-contract capability generation, application import guard and 301-render-function
ref audit pass. Existing package fixtures pass React 18.3.1 and 19.2.5 development
and production; the dev fixture logs its ResizeObserver-loop diagnostic while
reporting passing checks. Browser verification on the isolated local docs preview
confirms rendering, search, keyboard selection/closing, tray arrow movement,
tray-to-picker opening, full Escape/focus return and nested Escape leaving the
tray open. Live TinyMCE insertion in authenticated Admin remains for Liam to
verify; no sign-in attempted, account mutation, commit or push performed.


Emoji picker category icons, 6 November 2026: Liam requested corresponding
Hugeicons in the navigation. Elements now supplies Clock, Smile, Cat, Pizza,
Football, Airplane, Bulb, Shapes, Flag and custom-category Star through Emoji
Mart's supported categoryIcons SVG interface. Trusted imported glyph definitions
are converted with the shared 2px stroke; no server-rendering runtime or extra
UI dependency. Navigation labels and keyboard/category selection remain owned
by Emoji Mart. Browser-verified rendering and Animals & Nature selection via
aria-selected. Canonical/mirrored source and contract aligned; no Admin caller,
module or test edits. This icon task does not resolve the separately reported
Emoji Mart auto-theme synchronisation issue.

Emoji picker icon correction, 6 November 2026: Liam requested Heart for the Symbols category, replacing Shapes. Canonical and Admin mirror use Hugeicons Heart; category behaviour is unchanged.


#### Card migration, 6 November 2026

On `elements/EVE-1033-card-picker-migration`, Liam approved migrating the shared
Card while keeping Elements' existing styling unchanged. No Elements component,
size, padding variant or dependency is added/changed. Existing Card, CardGroup
and CardGroupItem imports are retained. Native sizes sm/md/lg, native root/ref
and header/title/description/action/content/footer props are available; the app
adapter uses the documented application size sm by default. Native parts are
re-exported, with CardRoot exposing the unmodified native root for compound
composition without the legacy generated sections.

The adapter preserves title/subtitle, existing h1 default and explicit titleAs
heading levels, string icons/iconWeight, titleBadge, arbitrary headerChildren and
footerChildren. Header controls remain in their native action position when a
title exists; a custom titleless header remains main content. Existing shared
Icon/Badge/Button content is not migrated or duplicated as part of Card; supplied
Hugeicons glyphs and rendered icons are additionally supported. Legacy mixed
header toolbars are an approved compatibility exception to the single-action
recommendation for new Cards. No requests, callbacks, conditions or form state
change. CardGroup uses a desktop four-column layout; channel image/name/description
and button callbacks remain in the same order. Only layout utilities are added;
Elements owns all Card chrome, heading treatment, section padding and dividers.

Liam explicitly chose to retire body-padding variants. `padded` is consumed as a
no-op for unchanged callers, including flush tables/Settings/FormLayout/Statbox.
Standard Elements padding now applies to them. Existing component-owned Card
SCSS is removed, including header/badge chrome overrides. External spacing and
content growth remain layout concerns. Future redesign removes table-in-Card
composition separately; production modules are not edited for it (MOD-051).

Shared FormViewFooter renders secondary actions before primary actions in DOM
and visual order, using the same Buttons configurations/callbacks. Its existing
README is corrected; no component documentation files are created. Liam approved
selector-only updates to four existing assertions in the WhatsApp, SMS and Call
Usage module test files. Those are the only module edits; no tests/cases added.
All 303 existing test files / 2,220 tests pass; focused FormView and approved module
tests pass (4 files / 7 tests). Final build and diff checks are recorded below.
Desktop verification was interrupted while Dia was in use, so layout interaction
checks remain outstanding. No staging sign-in, account change, commit or push.

Final Card validation: development build/typecheck and diff whitespace checks pass after the native root export and content-growth layout refinement. Existing full suite: 303 files / 2,220 tests passed. No Elements source changes, dependencies, new tests or production module edits.


#### Modal PR #1344 review corrections, 6 November 2026

Addressed both Aikido findings on `elements/EVE-1031-modal-migration`. The Admin
Modal header now constrains/wraps unbroken titles and reserves logical end-space
when its effective corner close control is visible. Full filenames stay readable
rather than being globally ellipsised; native showCloseButton overrides also
control the reservation. No filename caller or module changes.

Liam explicitly approved `DialogContent.hideOverlay?: boolean`, default false,
matching Sheet. Canonical/mirrored source, contract and human API documentation
are aligned. The Modal maps legacy backdrop=false to hideOverlay plus native
outside-pointer-dismissal prevention. Static backdrop remains visible and does
not dismiss on outside clicks. Native root/content props retain precedence;
focus containment, scroll locking, Escape, requests and callbacks remain intact.

Validation: isolated local component preview (dummy local service URLs, no account
access) confirms long-title wrapping and usable Close, hidden-overlay absence,
outside click ignored for backdrop=false, Escape dismissal and opener focus
return, and standard-overlay presence/outside dismissal. Admin build and all 303
existing files / 2,220 tests pass. Elements package build, docs typecheck,
78-contract generation and 301-render-function ref audit pass. No tests/cases,
module files, dependencies, commits, pushes or GitHub comments added/changed.

#### Toast PR #1340 review corrections, 6 November 2026

Restored the four existing toast preset constants in Admin's shared Toast export
and used them in useToast instead of inline type strings. TOAST_PRESET_DANGER
uses Elements' native error value. Callback identities and native API remain
unchanged. Liam approved optional Toaster.viewportProps so Admin's shared wrapper
applies z-1090 directly to the native viewport using Tailwind, above legacy
dialogs (1070), their backdrops (1060) and Loading (550). The initial SCSS
override was removed.
This is an application stacking bridge; Elements presentation/defaults remain
unchanged. Four Admin files changed (including mirrored Elements source/contract);
no modules, tests or dependencies changed. The canonical source and both contract
and human API documentation describe the approved optional viewportProps. Build and 303 existing files / 2,220 tests pass. An isolated local
preview verified visibility and clickable dismissal above confirmation/loading
overlays without closing them. No account access, commit, push or GitHub reply.

Toast viewport follow-up validation: optional viewportProps is approved and
documented; Admin uses the Tailwind utility with no stylesheet/global selector.
Elements package build, docs typecheck and 78-contract generation pass; Admin
build and all 303 existing files / 2,220 tests pass. Local preview confirms the
utility computes to z-index 1090 and allows dismissal above existing overlays.

#### Avatar PR #1333 saved user colour correction, 6 November 2026

Liam reset the initial profile-only correction and clarified scope: both existing
user/settings colour pickers save the same user colour, which must apply through
all existing avatar callers. Contact avatars must remain gray. The Admin Avatar
wrapper now forwards its existing backgroundColor prop to native fallbackColor;
no new opt-in prop and no edits to either picker or the User module. Existing
profile, assignment summary/options and team-member select callers regain saved
colours without changing their imports/props. Shared UserControl passes the saved
current-user colour into the header avatar.

Liam explicitly approved colour-only edits to four Conversations module files:
ConversationsPanel/ConversationItem and MetaPanel/ParticipantOverview stop
supplying generated contact palettes; ConversationEntry/Message/MessageContainer
uses only the saved agent avatar colour; MessagesList passes the saved agent
colour for typing and no generated contact/text colour. Message conditions,
presence, images, assignments, requests and save/reload behaviour stay unchanged.

Approved native Avatar.fallbackColor and header avatar forwarding use six-digit
hex colours for the fallback initials, with black/white text chosen for stronger
contrast. Missing/invalid colours stay neutral; photos, sizes and presence/unread
badges retain their existing behaviour. Canonical/mirrored source/contracts and
human Avatar API docs describe the capability. No tests/cases/dependencies added.

Final validation after the wrapper-based correction: Admin build and all 303
existing files / 2,218 tests pass; no tests or cases changed. A temporary local
component preview confirms the existing backgroundColor prop restores saved
light/dark user colours, automatic readable initials, neutral contact fallback
and the coloured header avatar. The real settings save flows were not exercised;
their source is unchanged. No account mutation, commit, push or GitHub reply.

#### Popover PR #1334 review correction, 6 November 2026

Aikido reported contact-field editor clipping in 240/280px details panels; Scott's
review is approved with no additional requested change. Reproduced in a temporary
local preview using native portal/collision boundaries: the 288px popup exceeded
Base UI's available widths of 228/268px. PopoverContent now keeps w-72 and caps
it with max-w-(--available-width), owned by Elements. The normal width stays 288px
when space permits. No new props, manual measurements, module edits or tests.
Canonical/mirrored source and contracts describe the boundary-aware width.

Validation: real EditFieldPopover composition fits its input and both actions at
240/280px, with normal 288px width retained in a 400px panel. Cancel and Escape
close it; Escape returns focus to the trigger. No save request or account access.
Admin/Elements builds, docs typecheck, 78-contract generation and all 303 existing
files / 2,220 tests pass. Admin diff is two mirrored Elements files only. No
commit, push or GitHub reply; remote Aikido has not been rerun.

#### CodeBlock PR #1332 release merge, 6 November 2026

Merged origin/elements/EVE-997-elements-integration at 78f5dc50b into the clean
CodeBlock PR branch elements/EVE-1016-codeblock-migration at 7ae8ff3fb, stopping
before commit. Sole textual conflict: App/tsconfig.json lib now retains both
ES2021.String (Code escapeHtml.replaceAll) and ES2022.Array (release .at usages).
Release React host typing paths preserved; automatic Vitest merge retains motion,
cmdk and Radix dependency transforms. No new module/test/API/dependency changes
introduced to resolve the conflict. Combined build and all 303 existing files /
2,220 tests pass. Resolution staged; user retains commit/push as in earlier merges.
GitHub will remain conflicted until that local merge is committed and pushed.

Upcoming Toast integration: CodeBlock currently mounts a native Elements Toaster
in AppLayout while release retains the legacy toast. Toast PR #1340 instead mounts
the native Toaster through ToastContextProvider. When combining that PR, remove
the supplemental AppLayout Toaster and retain exactly one shared native provider;
do not remove it from the current release before its replacement is present.

#### Avatar PR #1333 release merge, 6 November 2026

Merged origin/elements/EVE-997-elements-integration at ca2d0c5dc into the clean
Avatar branch at 1f7a99a89, stopping before commit. Only English/Spanish locale
insertions conflicted: preserve Avatar unread/status labels and release's
info_popover label in both languages. Parsed both full JSON files with duplicate
key detection and verified the two groups against their respective merge sides.
Release host React typing paths and destructive variant remain; Avatar size
constants, saved-user colour wrapper/header wiring and gray contacts remain.
No additional module/test/API/dependency edits for the conflict resolution.
Combined build and 303 existing files / 2,218 tests pass. All resolutions staged;
no unmerged entries or unstaged changes. User will commit/push to update GitHub.

#### CodeBlock PR #1332 second release merge, 6 November 2026

The earlier TypeScript resolution was committed/pushed as 916261a92. Release
subsequently advanced through Popover and Avatar to b72ead1f1, introducing new
locale insertion conflicts. Merged that newer release into CodeBlock locally;
resolved English/Spanish by retaining all CodeBlock copy messages plus Avatar
status labels and the Popover information label. Full JSON parsed with duplicate
key rejection and each group's values checked against the appropriate merge side.
The prior ES2021.String + ES2022.Array union, release React typing paths and the
motion/cmdk/Radix test transforms remain intact. No new module/test/API changes.
Resolution staged for the user's commit/push; no remote mutation performed.

Second CodeBlock release-merge validation: build and all 303 existing files /
2,218 tests pass. No unmerged or unstaged entries; nothing committed/pushed.

#### CodeBlock PR #1332 Tooltip release merge, 6 November 2026

CodeBlock's prior locale resolution was committed as da7660b14. Release then
merged the approved Tooltip PR #1329 (9b848064c). The only conflict is shared
ViewEmbedCodeModal: Tooltip removed flip from the old custom copy tooltip while
CodeBlock already replaced the entire custom control with native Code copy,
tooltip and translated feedback. Retain CodeBlock's composition in that hunk;
all other approved Tooltip source/caller/test/CSS changes match release unchanged.
The user explicitly stopped the proposed Tooltip reduction: it was not performed.
Previous TypeScript libraries, React typing and test transforms retained. No new
module/test/API/dependency changes for the resolution; no save/account mutation.
Merged locally with no commit/push; the user will complete the staged merge.

CodeBlock/Tooltip merge validation: combined build and 303 existing files /
2,218 tests pass. Conflict resolved and staged; no unmerged/unstaged entries.
Nothing committed or pushed.

#### Card PR #1347 release merge, 6 November 2026

Merged release 38f883a4c (including CodeBlock, Tooltip, Avatar and Popover) into
Card branch elements/EVE-1033-card-migration at 99787550a, stopping before commit.
Sole modify/delete conflict: Card migration deletes its legacy index.scss while
release's Badge migration removed obsolete badge overrides from that stylesheet.
Keep the stylesheet deleted: native Card/Badge own presentation and the Card
wrapper no longer imports it. No reinstated Bootstrap Card rules, new module or
test edits, API changes or dependencies. Release TypeScript libraries/React typing
paths and motion/cmdk/Radix transforms retained. Final Card diff against release
remains the original seven approved files. Local merge staged for user commit/push.

Card release-merge validation: build and all 303 existing files / 2,218 tests
pass. No unmerged or unstaged entries. Nothing committed or pushed.

#### Toast PR #1340 release merge, 6 November 2026

Merged release 602f3e89a (including Card, CodeBlock, Tooltip, Avatar and Popover)
into Toast e7c74610b. Resolve AppLayout by retaining ToastContextProvider's single
native Toaster through the Admin wrapper and removing CodeBlock's supplemental
AppLayout instance/import as well as the legacy layout ToastWrapper. Shared
manager supports both native Code copy notifications and application toast hooks;
Admin z-1090 viewport, preset constants, translated feedback and native lifecycle
remain. The previously recorded duplicate-Toaster integration action is resolved.
Approved release implementations retained; no new module/test/API/dependency edits
for conflict resolution. Auto-merged widget-modal tests retain Code's native
clipboard assertions. Build and 303 existing files / 2,218 tests pass.

Local component preview confirms one viewport at computed z-index 1090; actual
CodeBlock copy produces one Code copied notification, and showSuccessToast emits
one application notification through that same viewport. No account access or
save request. All conflicts resolved/staged; user retains commit/push.

#### Shared Tabs migration, 6 November 2026

On `elements/EVE-1034-tabs-migration`, Admin now has one `Components/Ui/Tabs`
boundary exposing native Elements root/list/trigger/content props and types.
Liam requested removal of the added generic list/panel labels and their English/Spanish
translations; native panel associations and existing caller-supplied labels remain. PageLayout header tabs, InlineTabs and FormLayout
all use that boundary. Existing import paths and tab-definition interfaces remain;
obsolete bespoke/Bootstrap tab stylesheets are removed. PageLayout retains native
UI-Router links, reload/options/params, explicit active flags, locked states,
counts and action callbacks. The routed body shares the root with its header;
route content is not keyed/remounted by tab selection. InlineTabs keeps inactive
panels mounted, form fields and selection callbacks. FormLayout retains its query
parameter/history, active-content-only mounting and Back/Next logic.

Liam approved the only production module edit: SessionModal replaces its direct
Bootstrap Tab.Container with shared Tabs, retaining tab definitions, validation
alerts, Times callback and nested modals. Liam separately approved existing
assertion updates in Events, Event and Event/Modules/Session tests for native tab
roles/selection markup. No module requests, conditions, saves or permissions change.
No tests/cases/files are added. Existing shared tests use native aria-disabled,
await queued keyboard focus and wait for the drawer's initial focus before
interacting; the latter fixes a synthetic test interaction race.

Liam approved native disabled-tab arrow focus without selection; FormLayout footer
navigation still skips disabled sections. Correct the Tabs contract's previous
claim that disabled tabs are skipped. Canonical/mirrored Tabs now forwards its
existing orientation prop to Base UI, fixing vertical keyboard behaviour without
an API addition. Native panel IDs own the trigger/panel associations.

Validation: Admin development build/typecheck and all 303 existing test files /
2,218 tests pass. Elements package build and docs typecheck pass. Isolated local
browser verification confirms default/line presentation, inline panel switching
and retained draft, vertical disabled-label focus without selection, and real
UI-Router header navigation/active state. A temporary action callback fired, but
its browser alert interrupted further automation. No staging access or account
mutation. No dependencies added, commits created or changes pushed.

#### Metric Card primary action, 6 November 2026

Liam clarified that Admin's `Gecko-Admin-Web-App/Elements` folder is the source
for this work; implement Admin library changes there rather than in the original
monorepo. The initial Metric Card implementation and contract changes were moved
to `Elements/src/components/metric-card.tsx` and `Elements/docs/metric-card.md` on
`elements/EVE-1039-stat-card-migration`. Only this task's source, contract and docs
example edits were removed from the monorepo; unrelated local edits are retained.

Approved capability: onAction, actionLabel, controlled selected and disabled,
with component-owned hover/focus/pressed/selected styles, no check icon, and
independent help/menu/sparkline controls. Admin Statbox/callers are not migrated
in this step. No module edits, new tests/cases, dependencies, commits or pushes.

#### Admin Metric Card wrapper and Statbox migration, 6 November 2026

On `elements/EVE-1039-stat-card-migration`, added `Components/Ui/MetricCard` as the
native Elements export/type boundary and exposed the component in the existing
Ui barrel. Existing Statbox becomes the compatibility composition: retain its
imports, grouped shared Card title/subtitle/icon/header controls and caller data;
render items through Metric Card in a layout-only three-column grid. Legacy label,
onClick and ariaLabel feed title, onAction and actionLabel; native item props pass
through, with explicit native action props taking precedence. Remove old Statbox
SCSS and its hand-written role/keyboard handling. No production module edits or
new requests/state management. Detailed StatCard charts are unchanged.

Existing shared Statbox tests query the native primary button and card content.
Liam approved assertion-only changes in
`App/src/Modules/Event/Modules/Overview/Components/Stats/index.test.tsx`: check
visible text on the enclosing metric card, retaining all button/callback, guest,
total and percentage checks. All existing cases remain; no tests, cases or test files added.
Focused Statbox/usage/overview checks pass (94 tests), as do all four existing
Event Stats cases; development build passes. Isolated browser preview imports the
actual unchanged OverviewStats module and shared wrappers, confirming three-column
metrics, zero values, pointer/Enter filtering and Include/Exclude guests callback
behaviour. Native wrapper preview also exercises trend/detail/description/help,
menu and sparkline props. Full final suite result is recorded below.

Final wrapper validation: development build and all 303 existing test files /
2,218 tests pass. Browser checks also confirm Space activation and the direct
MetricCard wrapper's native menu callback. No production module edits, new tests,
commits or pushes. The one approved module test file only changes existing
content assertions to target the native card surrounding its primary button.

Statbox consolidation follow-up: Liam requested that Statbox import Elements
Metric Card directly. Removed the empty Ui/MetricCard pass-through; Statbox is now
the single application entry point, preserving its default grouped interface and
re-exporting native MetricCard and its types for individual metrics. The Ui barrel
also obtains MetricCard from Statbox. Existing callers and behaviour are unchanged.

#### Event metric selection-state correction, 6 November 2026

Liam approved two selection-only production module edits: Event Overview passes
`prepareAttendanceFilters(params).status` to OverviewStats; OverviewStats marks
each item selected when that normalised list contains its status. Applied route
filters remain authoritative; no local click-selection state, new filter logic,
requests or callback changes. This supplies the existing Elements selected prop
through Statbox, including direct URL loads and multiple applied statuses.

Before the fix, a local preview of actual OverviewStats given status 10 had no
aria-pressed value for Registered. Afterwards it is true; selecting Attended
clears Registered and selects Attended. Clicking outside confirms the selected
surface persists without focus/hover. Existing Stats/Overview/filter-helper/
Statbox checks pass (4 files, 94 tests); development build passes. No tests/cases
added or changed for this fix. Live event access was rejected by automatic browser
approval because of its staging sign-in redirect; the previously agreed user-owned
staging verification remains outstanding. No account access, commit or push.

#### Agents/Teams custom metric adapter, 6 November 2026

Liam approved the single production module file
`App/src/Modules/ChatReports/Modules/AgentsTeams/Components/MetricCard/MetricCard.tsx`.
It retains translationKey/value/tooltip and its existing translation namespace,
but delegates rendering to named MetricCard from shared Ui/Statbox. Native title,
value and helpText replace the custom Bootstrap card, font/colour/padding classes
and Font Awesome tooltip control. Only a grow layout utility remains. TeamSummary
callers/configuration, value formatters, requests, selected-team behaviour and the
existing four-card layout are unchanged. Cards remain static; no action inferred.

Validation: Admin development build and all three existing shared Statbox cases
pass. An isolated browser preview imports the actual module adapter, verifies all
four existing labels/formatted values, zero primary action buttons and the native
keyboard-accessible help showing the existing translated closure explanation.
No new tests/cases, caller edits, dependencies, account access, commits or pushes.


### ListView review blockers, 12 November 2026

Status: **Incomplete — not ready for review.** The initial Elements Data Table
integration and passing automated checks do not establish completion. Liam has
identified the following review blockers. Every item must be actioned and verified
before this migration is put up for review; none is a deferred post-migration task.
Do not mark the migration complete while any item remains open.

Scope: `elements/EVE-1035-listview-migration` in `Gecko-Admin-Web-App`.
These notes record required work, not completed fixes or permission for additional
module edits beyond the existing approvals.

- [ ] **LV-001 — Toolbar button sizes:** review and correct sizing across ListView toolbar controls.
- [ ] **LV-002 — Date filters:** compose date filters within the filter component itself.
- [ ] **LV-003 — Icon column sizing:** give icon-only cells a consistent compact width and alignment.
- [ ] **LV-004 — Embed code in cells:** verify embed-code content and the copy action in table cells. Check Widgets alongside LV-007.
- [ ] **LV-005 — Column selector:** make the column selector available on every ListView table and verify that required columns stay visible.
- [ ] **LV-006 — Destructive actions:** make **Remove from event** destructive. Audit delete, remove and archive actions across ListView for consistent destructive styling and wording, including their confirmations.
- [ ] **LV-007 — Multiple action buttons:** support rows with multiple controls. On Widgets, put Preview, Copy embed code and Actions in one button row.
- [ ] **LV-008 — Filter operators:** retain `is` and add `is not`, `is any` and `is all`. Verify which filters support each operator and how the existing queries represent them.
- [ ] **LV-009 — Outer Card:** remove the outer Card container from ListView presentation.
- [ ] **LV-010 — Knowledge Base loading:** investigate and resolve slow data loading on the Knowledge Base table.
- [ ] **LV-011 — List/calendar toggle:** review and correct the list/calendar view toggle.
- [ ] **LV-012 — Avatars:** fix inline avatar layout and styling in Applications, Event Attendees, Responses, Event → Add Contacts, Agents reporting and Users.
- [ ] **LV-013 — Toolbar button variants:** use a consistent Elements variant for ListView toolbar buttons.

#### Light table review, 30 November 2026

Additional fixes to verify before review. The entries above include feedback on
icon widths, column selectors, destructive actions, Widgets actions, the outer
Card, avatars and toolbar button variants.

- [ ] **LV-015 — Pagination tooltips:** remove tooltips from pagination buttons and retain their accessible names.
- [ ] **LV-016 — Pagination spinners:** remove spinners from pagination buttons and retain the existing pending-state protection.
- [ ] **LV-017 — Integration sync status:** show status badges in place of the icons and give the column a visible heading.
- [x] **LV-018 — Row action visibility:** the shared DataTable pins trailing action cells and their headers during horizontal scrolling. Chromium verified native and legacy action columns, including a table with both. All 63 existing Admin ListView, Widgets and Forms tests passed.
- [ ] **LV-019 — Search width:** reduce the shared toolbar search field width.
- [ ] **LV-020 — Sortable columns:** audit every table and enable sorting for appropriate columns using the existing sorting mechanism. Record columns that need new data or server support.
- [ ] **LV-021 — Badges:** fix badge presentation in Applications, Event Attendees and Responses.
- [ ] **LV-022 — Applications filters:** fix the filter control height on Applications.
- [ ] **LV-023 — Column order:** put the name column first where present, after mass-action selection and lock status when those columns are present.
- [ ] **LV-024 — Search placeholders:** use consistently worded, table-specific placeholders such as `Search forms`.
- [x] **LV-025 — Conversation search overflow:** the Conversation column gets priority over Contact, and highlighted previews clamp to two lines. Chromium verified the clamp with a long URL. All 15 existing Conversation Search and ListView tests passed.
- [ ] **LV-026 — Conversation reporting progress:** correct the progress bar presentation in Conversation reporting.
- [x] **LV-027 — Multiline cells:** Field Groups uses Elements `DataTableMultiLineCell` for the date and creator. The legacy subtitle styling was removed from the ListView adapter. Admin type checking and the 12 existing ListView and field tests passed.

When closing an item, record the change and verification evidence beside its ID.
Preserve existing functionality and requests unless a behaviour change is explicitly
agreed. Keep module edits minimal and continue the no-new-tests constraint.

### ListView future improvements

- [ ] **LV-014 — Group selected filter items first:** in each Filter value dropdown, show selected options together at the top, followed by the remaining options. Apply this in the shared Elements filter so ListView callers keep their existing selection and request behaviour.
- [ ] **LV-028 — Dashboards layout:** assess which layout best fits Dashboards and its existing actions.
- [ ] **LV-029 — Toolbar toggle:** define what the toggle controls and its placement before adding it to the shared toolbar. LV-011 tracks the existing list/calendar toggle.
- [ ] **LV-030 — Search coverage:** audit ListView tables without search and add it across tables. Confirm the searchable fields and how each table queries its data.
