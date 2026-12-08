# Gecko-Web visual compatibility with Elements

7 October 2026. Assessment only. The user has explicitly limited this work to UI styling: retain AngularJS, current controls, functionality and routing. React inside Angular is parked. No app, library, dependency or infrastructure implementation changes were made.

## Conclusion

AngularJS cannot directly consume the current Elements React components. For this scope, the useful shared asset is Elements’ **design**, applied to Gecko-Web’s existing AngularJS presentation.

**Replacing Bootstrap with Tailwind is not necessary to achieve that.** Gecko-Web already has a shared Gecko Sass layer over Bootstrap. The most direct route is to align that layer with Elements’ visual foundations, retaining the existing markup, directives, plugins and behavioural hooks. Tailwind is an optional styling tool, not the source of Elements’ design and not a component replacement.

A complete Bootstrap removal would be a much broader styling project because its selectors and structure support many existing controls. It may preserve functionality if undertaken carefully, but it is unnecessary for the immediate visual objective. React adapters, component ports, router changes and control replacements are outside this assessment’s proposed next work.

## Inspection basis

Gecko-Web was inspected at commit `0f7c502d959f6681b5838ed4a3a324cbd5d52759`, with a clean working tree. Elements’ inspected package manifest declares `0.1.0-next.13`; existing migration documentation changes were preserved.

Read the application guidance, Elements usage/dependency policy, entry and stylesheet graphs, build pipelines, routing/handoffs, shared shell, buttons, modals, dynamic fields, tables and dirty-form handling. Devices and User settings supplied representative workflow examples. This is source evidence, not a signed-in visual comparison or complete workflow audit. No builds or browser acceptance checks were performed.

All Gecko-Web paths below are relative to `/Users/liamyoung/Repos/Gecko-Web/`. The [Admin migration plan](README.md) remains authoritative for its existing React migration. This assessment does not approve a new rollout or change that migration’s architecture.

## What matters for a UI-only change

| Area | Source evidence | Styling implication |
| --- | --- | --- |
| Existing design layer | `web/sass/app.scss` imports `web/styles/global-styles/app.scss`, then component/module Sass and local global styles. The shared layer imports Bootstrap Sass and Gecko component/vendor treatments. | There is already a central place to change much of the appearance. A final override file alone may be insufficient where later local selectors override it. |
| Design variables | `global-styles/variables/_colors.scss` defines palettes; the shared app imports variables before Bootstrap. `components/_buttons.scss` consumes semantic button state variables. | Align semantic colours, surfaces, typography, borders, radii and state treatments in the shared layer rather than copying utility classes into every page. |
| Existing typography and sizing | The shared entry already loads Satoshi. Existing `.btn` styling already uses a 32px height. | Some foundations already resemble Elements. Establish actual differences before rebuilding them. Font delivery/family names and weights still require comparison. |
| Shell/layout | `web/index.html` uses Bootstrap grid classes and Angular top bar, side menu, availability banner and call panes. `global-styles/global/_main.scss` defines body/header offsets and main padding. | Align visible shell treatment while preserving existing layout/positioning behaviour. Changing overflow or offsets can affect call panes and popup positioning. |
| Buttons and feedback | `components/gecko-ui/gecko-ui.js` creates Bootstrap button classes, presets, permission checks, duplicate-click handling and jQuery tooltip hooks. | Restyle existing class/state combinations. Keep actions, permissions and plugin lifecycle intact. |
| Fields | `components/gecko-field/gecko-field.js` selects dynamic templates and integrates with Angular forms. Text fields use `.form-control`; selects use Chosen; other fields use their own plugins. | Cover rendered plugin UI as well as native controls. Preserve `ng-model`, disabled conditions, required/invalid states and form dirty tracking. |
| Tables/cards | `components/gecko-table/gecko-table.html` uses Bootstrap table/responsive classes, selection, sort indicators and embedded actions. Devices delegates its presentation to `gecko-card-table`. | Shared styles offer wide visual reach. Keep table interaction, column behaviour, sorting, selection and action targets unchanged. |
| Dialogs | `components/gecko-modal/gecko-modal.js` uses `$modal`/`$modalStack` and `.modal`/`.modal-content` selectors. Local `sass/components/_modal.scss` adds further treatment. | Match Elements’ visual language through existing modal selectors. Retain modal structure, close rules, focus behaviour and result callbacks. |
| Vendor packages | `hero-devs/package.json` records NES AngularJS, Bootstrap and jQuery packages; the Angular runtime identifies NES 1.9.12. | Avoid assuming ordinary upstream version metadata describes every installed package. No dependency changes are needed for a Sass alignment. |
| Public surfaces | `web/gulpfile.js` has distinct Admin, public-form and event-embed pipelines, with some shared source. | Keep public styling outside the selected Admin scope; trace shared style changes for unintended effects. |

A dated text scan of non-test `.js`, `.html` and `.scss` files under `web/components`, `web/modules` and `web/views` found 326 files containing at least one selected Bootstrap layout/control class. There were 97 references by file to `gecko-field`/`gecko-fields` and 106 to `gecko-table`/`gecko-card-table`. These include template strings and selectors; they are not counts of active screens or estimates of effort. Public/vendor/generated directories and filenames containing `test` or `spec` were excluded.

## What can and cannot be shared today

| Asset | Current suitability for AngularJS |
| --- | --- |
| Elements React components | Cannot render directly in Angular templates. React integration is parked by user direction. |
| Design decisions and component contracts | Useful references for appearance, dimensions and state treatments. Existing Angular controls retain their own behaviour. |
| Entire Elements `globals.css` or `tailwind.css` | Unsuitable as a drop-in Bootstrap theme. Both include global base rules and unprefixed utilities. |
| Dedicated framework-neutral design tokens | A useful proposed shared foundation; no documented standalone token distribution was found in the inspected package exports. Requires an explicit library contract before claiming supported reuse. |
| Tailwind utilities in Angular templates | Technically compatible, but optional for visual alignment. Require a separate build stage and complete static class names. |

The [Elements usage guide](../../packages/ui/README.md) explicitly says its stylesheet modes are not isolated from Bootstrap. [Its stylesheet](../../packages/ui/src/styles/globals.css) imports Tailwind and defines root tokens plus global `html`, `body` and universal border/focus treatment. Loading it into the Angular document could change unrelated legacy presentation. A wrapper class, load order, or adding a prefix to a new Tailwind build does not isolate the current package’s existing markup/styles.

Current Elements contracts prohibit consumers from copying/restyling its components. An Angular visual compatibility layer would therefore need to be established deliberately as a supported legacy design integration, with the library/design layer owning the shared visual specification. It should not be described as Angular already consuming Elements components.

## Bootstrap versus Tailwind

| Option | Fits the requested UI-only scope? | Assessment |
| --- | --- | --- |
| Align the existing Gecko Sass/Bootstrap theme | Yes, using existing controls and hooks | Recommended first approach. Concentrate work in shared variables and treatments, then address local overrides and vendor skins. |
| Add Tailwind for selected layout styling | Potentially, if markup/behaviour are preserved | Useful only if it solves an identified maintenance/layout need. Adds a styling pipeline and coexistence considerations without automatically improving fidelity. |
| Replace all Bootstrap CSS with Tailwind | Much broader than visual alignment | Every remaining Bootstrap style contract needs replacement. Tailwind does not automatically style Bootstrap modal/dropdown/grid markup or plugin-generated DOM. |
| Replace Angular controls with new lookalikes | Outside the agreed approach | Risks behaviour changes and duplicates component implementations; not proposed. |

Tailwind is a CSS build system and can scan Angular HTML/JavaScript. It does not supply dropdown, dialog, datepicker or table behaviour. Its [source detection documentation](https://tailwindcss.com/docs/detecting-classes-in-source-files) requires complete discoverable class names. Dynamic fragments need explicit mappings rather than interpolation.

Gecko-Web’s current styles run through Sass, old Autoprefixer and CSS minification in `web/gulp-tasks/styles.js`. Tailwind 4 is not designed to run through Sass and has a modern browser floor, documented in [Tailwind compatibility](https://tailwindcss.com/docs/compatibility). If chosen later, compile it separately, avoid a global reset in legacy surfaces, and check naming/cascade conflicts. This tooling change is optional, not a prerequisite for using Elements’ visual language.

## Proposed visual work, without functionality changes

First establish a comparison of a small representative Angular screen against Elements: shell, page header, card, table, existing modal, text input, select and buttons. Identify differences in colour, typography, spacing, density, borders, radius, shadows and hover/focus/disabled/error appearance. Read the corresponding Elements contracts as design references; do not substitute their React behaviour.

Then define a shared semantic design foundation and map existing Gecko Sass variables/selectors to it. Cover the existing Bootstrap/Gecko state classes, Chosen/ui-select, tooltips/popovers, date/phone/colour controls and feedback surfaces. Preserve icons initially if changing their rendering would require component logic. Existing product copy, validation, loading timing, dark-mode availability, interactions and navigation remain as they are unless separately selected.

Pilot that treatment on a bounded Angular screen before widening it. Verify the same controls/actions still work, including keyboard focus, disabled/invalid states, dialog opening/closing, dropdown clipping, table selection and dirty-form handling. These are regression checks, not authorisation to redesign their functionality. Check desktop resizing and zoom, and confirm shared styles do not alter public forms/embeds.

The concrete next deliverable is a **visual gap inventory and proposed Sass/design-token mapping**, not a React proof or Bootstrap-removal implementation. No application styling changes have been made yet.

## Contacts button visual proof

Liam subsequently selected the Contacts primary button for a quick styling proof. The existing `gecko-btn` in `web/modules/contacts/views/index.html` now opts into `contacts-elements-primary`; `web/modules/contacts/_elements-button.scss` maps the current Elements default Button treatment to that one legacy button. It retains the translated label, existing Font Awesome icon, Angular directive and `contactadd` action. No shared button defaults, dependencies or controller logic changed.

The Sass watcher emitted the scoped styles. The running Dia page was refreshed and visually checked for normal appearance and keyboard focus; Enter opened the existing `/contacts/add` editor, then browser Back restored Contacts without submitting data. `git diff --check` passed. Hover/disabled rules were inspected in source but were not exercised in the browser. This is a local visual proof, not an approved framework-neutral library distribution or whole-app rollout.

## Refresh styling investigation

Liam reported default-looking controls animating into their actual styling on refresh. Temporary per-frame instrumentation on the real Contacts page reproduced this with one external app stylesheet (`/js/dist/geckoengage.min.css`, plus inline styles). At approximately 1906ms the New Contact button had its final class list but a grey `rgb(239,239,239)` background. Later samples interpolated its background and text towards the final colours. The favourite, Filter and cog buttons exhibited corresponding colour transitions. Thus the recorded colour sweep is a CSS transition during initial style establishment; the evidence does not show a second application theme loading.

A controlled local comparison temporarily set `.btn { transition: none !important; }` without changing Angular rendering or theme colours. At approximately 1836ms all sampled Contacts buttons appeared in their final colours on the first sampled frame; New Contact was `rgb(16,24,40)` with white text. Shared button styling in `web/styles/global-styles/components/_buttons.scss` enables 300ms colour/border/shadow transitions; the selected proof button enables 150ms transitions. `geckoBtn` supplies its class list through `ng-class` and `buildBtn`/watchers. Source and the comparison support suppressing transitions during initial rendering rather than loading another theme or changing button actions. The follow-up trace below establishes the initial class and layout timing.

The real refresh also recorded sidebar width/padding and item-label opacity/transform/visibility transitions. Those correspond to dynamic `menu-wide` classes and transition rules in `web/styles/global-styles/global/_sidebar.scss`; `web/index.html` explicitly applies `animated fadeIn` to the shell. Font loading events were observed but disabling button transitions alone removed the measured button colour sweep.

An isolated real-directive probe reproduced the same sweep when compiled outside a digest, but normal `$apply` and an isolated UI Router render did not reproduce it. These probes were not treated as proof of the actual app path; the real-page capture and controlled comparison supplied that evidence. All temporary entry instrumentation/overrides were removed, the entry restored byte-for-byte and the temporary diagnostic server stopped. No permanent refresh fix is applied. Recommended next work: establish a startup-only transition suppression policy, preserving intentional interactions after rendering, and verify page-entry rendering as well as full refresh.


### Follow-up: initial button appearance established

Temporary native API tracing on the running Contacts page recorded class writes, existing computed-style/layout reads and button transition events. The first trace did not request the button's own style before the app's measurements. At approximately 1919ms the filter wrapper's jQuery UI `animateClass` read computed styles while New Contact was already connected with `class=""`. Chosen's select hiding also read computed styles; jQuery UI sortable's `refreshPositions` called `getBoundingClientRect`, `outerWidth` and `outerHeight` on the table body. Affix marker and dropdown geometry reads occurred before the button class writes as well. At 2002ms Angular added the final button class list; transition events began at 2007ms from grey `rgb(239,239,239)`. This reproduces the symptom without per-frame diagnostic style reads causing the initial calculation.

A repeat capture read the button's style only after the app's own table-body geometry measurement. At 1644ms it had an empty class attribute, grey `rgb(239,239,239)` background and inherited `rgb(23,37,84)` text. At 1701ms Angular wrote `gecko-btn gecko-ui-material btn btn-primary contacts-elements-primary gecko-btn-new-contact`; colour and border transitions began at 1705ms. Timings vary with startup, but the order repeated.

The source explains that order. `web/components/gecko-ui/gecko-ui.js` places button presentation classes solely in `ng-class="ctrl.btnClasses"`; its literal class attribute only interpolates the optional tooltip class. The bundled Angular base animation queue (`web/_packages/angular/angular.min.js`, `$$AnimateQueueProvider` implementation) batches class additions into `$$postDigest`. Other directive/plugin work measures the connected document before that batch flushes. `web/components/gecko-table-filter/gecko-table-filter.js` calls `removeClass('expanded', newVal)` from its initial expanded watcher; jQuery UI's two-argument `removeClass` uses `animateClass`, including computed-style reads even when the second argument is undefined. Sortable and Chosen independently add early measurements, so this is not attributed to one sole plugin.

The initial grey button lacks `.btn` and `.btn-primary`; it is the native button appearance under the page's global inherited styling, rather than the Bootstrap primary theme being replaced by another downloaded theme. Applying presentation classes after that initial calculation activates the existing CSS transitions and interpolates from the established initial appearance. A presentation-only fix should prevent transitions during initial style establishment or establish the complete button presentation before any measurement, while retaining intended hover/focus transitions afterwards. No permanent refresh fix was applied. Temporary tracing was removed and `web/index.html` restored byte-for-byte; the Contacts styling proof remains intact.


### Experiment removed

Liam accepted the visual proof and requested its removal. The Contacts button's original `btn-class="btn-primary"` is restored and `web/modules/contacts/_elements-button.scss` is removed. Gecko-Web's working tree is clean. The visual compatibility and refresh diagnosis above are retained as findings; no styling rollout or refresh fix is applied.


## App-wide Angular shell implementation

Liam approved beginning the app-wide restyle with the shared Angular shell, using the React Elements shell and supplied Account settings screenshot as the reference. `web/index.html` scopes the authenticated wrapper with `gecko-app-shell`; `web/sass/global/_elements-shell.scss`, imported last by the admin Sass entry, supplies the dark 56px header/frame, 8px margins, pale 256px/48px sidebar, rounded white main surface, shell navigation/favourites states and existing header menu surfaces. Static Hugeicons SVGs use CSS masks over existing icon classes, including Elements' expanded/collapsed footer glyphs; package provenance and the MIT notice are retained. No React, Tailwind or runtime dependency is added.

Existing directives, controllers, navigation destinations, favourite actions, account/logo selection and availability handlers remain in place. The header's account-colour inline background and Jump to contrast styling are replaced by the fixed shell presentation. Shell `fadeIn` is removed. Following Liam's review of the initial pass, the sidebar and body now share a fixed rounded viewport frame with content scrolling internally and overscroll disabled. The sidebar's transparent surface leaves the main shadow visible. Existing scroll-dependent UI consumers use the shared content scroll surface, with capture listeners preserving affix, lazy-visibility and designer menu updates. Navigation uses Elements' 13px medium text, centred 16px glyphs matching the renderer’s actual 2-unit path stroke, 200ms linear width motion and 200ms ease-out group height/opacity motion; the sidebar retains its separate scroll wrapper. This is deliberate visual alignment with the React shell, rather than importing its implementation or changing page behaviour. Public/embedded styles and print are excluded. Page buttons, cards, forms and tables retain their existing presentation.

The local admin Sass and template/JS build passed. Signed-in Dia checks covered Contacts, Organisations and Dashboards, Organisations refresh, expanded/collapsed navigation, collapsed Favourites and Conversations flyouts, account/user/chat menus, Jump to opening/closing and sidebar scrolling at 175% browser zoom; the original zoom and expanded preference were restored. No account switches, availability changes, favourite removals or data mutations were made. Role-dependent VoIP/call states and the full Angular route catalogue have not been exercised. Durable integration boundaries are recorded in Gecko-Web's `docs/patterns/app-shell-styling.md`. Changes remain local and uncommitted.

The corrected shell was checked at both ends of Dashboards scrolling, with the frame, shadow and sidebar remaining stationary. Expanded/collapsed navigation, both flyouts and all seven Conversations child destinations were checked; navigating from a scrolled Dashboards page to Organisations reset the content position. The user settings page was opened without editing or saving. The Sass/template/JS build, syntax checks for the twelve changed JavaScript files and an isolated affix crossing/return/listener-cleanup regression check passed. Form-designer drag/drop, error-field reveal, integration reveal, workflow auto-scroll, live calls and the full route catalogue still need broader UI regression coverage; the existing operations were adapted to the new scroll surface, not exercised end to end in this session.
