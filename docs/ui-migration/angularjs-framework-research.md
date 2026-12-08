# AngularJS framework compatibility research

Date: 7 October 2026. Scope: framework and stylesheet constraints from current primary documentation and Elements source. This is investigation evidence; it does not change the migration strategy or authorise implementation.

**User scope clarification:** React inside Angular is parked. The requested work is purely visual, retaining existing AngularJS functionality and controls. React hosting material below records technical research only and is not a proposed next step. The active [visual compatibility assessment](angularjs-elements-assessment.md) owns the scoped recommendation.

## Direct use versus hosting React

Elements exports React components and requires matching React, React DOM and React Is peers in its supported React 18.3.1/19 range. It has no AngularJS component or custom-element distribution. Its compiled CSS mode does not require a Tailwind consumer build. See [Elements usage](../../packages/ui/README.md) and [package exports/peers](../../packages/ui/package.json).

AngularJS cannot render Elements components directly from Angular templates. However, React supports mounting independent roots into selected DOM nodes of an otherwise non-React page. React owns everything inside each root, clears its initial contents and updates it through repeated `root.render(...)` calls. If another framework removes that node, `root.unmount()` is required to release subscriptions and other resources. Therefore an AngularJS directive/component can host an actual Elements React subtree; framework incompatibility does not require recreating the component library. This is an integration inference from [React createRoot](https://react.dev/reference/react-dom/client/createRoot), rather than a claim that Elements already ships an Angular adapter.

An adapter would need these explicit boundaries:

- A dedicated empty host; Angular must not compile or mutate the React-owned descendants.
- Initial mounting after the host exists, then rerendering when adapter inputs change.
- React callbacks entering Angular's scope lifecycle when they update Angular models. Angular documents `$apply` for external libraries/events; `$evalAsync` schedules evaluation and a digest. A reusable adapter must handle calls both inside and outside a digest, rather than blindly invoking `$apply`.
- Unmounting on `$onDestroy` or the directive scope's `$destroy`, including route changes and conditional host removal.
- An explicit policy for mutable objects: Angular component one-way bindings detect identity changes; in-place changes need an intentional adapter notification/watch policy.

Sources: [AngularJS scope implementation/API documentation](https://raw.githubusercontent.com/angular/angular.js/master/src/ng/rootScope.js) and [component lifecycle/bindings guide](https://raw.githubusercontent.com/angular/angular.js/master/docs/content/guide/component.ngdoc). This adapter must use the APIs available in the consuming app's installed AngularJS version.

## Tailwind in Angular templates

Tailwind scans source as plain text, so AngularJS HTML and JavaScript can supply utility classes. It cannot resolve interpolated fragments such as `text-{{colour}}-600`; templates or maps must contain full class names, and the build must register relevant templates, directive template strings and any excluded sources. This makes Tailwind technically usable without React. See [Tailwind source detection](https://tailwindcss.com/docs/detecting-classes-in-source-files).

Tailwind 4's documented browser floor is Chrome 111, Safari 16.4 and Firefox 128. It is not designed to run through Sass/Less/Stylus; a legacy Sass pipeline would need a separate Tailwind CSS build stage or Elements' precompiled stylesheet. See [Tailwind compatibility](https://tailwindcss.com/docs/compatibility). Elements currently prescribes Tailwind 4.3.1 for its integration mode in the [usage guide](../../packages/ui/README.md).

Replacing Bootstrap classes with Tailwind classes addresses presentation. It does not implement an Elements Select, Dialog, Combobox, Data table or their React state, keyboard/focus behavior and accessibility. Replicating those controls in Angular would create another implementation to maintain. This follows from the [Elements capability/dependency ownership](../../packages/ui/docs/dependencies.md), rather than an upstream claim that CSS supplies interactive controls.

## CSS coexistence is a separate constraint

Tailwind's default import includes global Preflight resets affecting margins, borders, headings, lists and images. Tailwind documents omitting Preflight when integrating into existing projects, and prefixing its utilities/variables to avoid naming collisions. See [Preflight](https://tailwindcss.com/docs/preflight) and [prefix behavior](https://tailwindcss.com/docs/upgrade-guide#using-a-prefix).

Those generic options do not make the current Elements package isolated. Its [source stylesheet](../../packages/ui/src/styles/globals.css) imports Tailwind's default stylesheet and declares global tokens/base treatment. The [usage guide](../../packages/ui/README.md) explicitly says both exported CSS modes contain global base styles and unprefixed utilities, are not isolated from Bootstrap, and require a separate document for initial Admin integration. Elements component markup already contains its unprefixed classes; merely configuring an Angular Tailwind build with a prefix would not rewrite that markup.

Same-document React islands therefore solve rendering but still need a verified CSS coexistence solution. A new library-owned scoped stylesheet could be investigated, but it is not an existing supported package mode. Shadow DOM/custom-element encapsulation is likewise a separate experiment: Elements' [Popover contract](../../packages/ui/docs/popover.md) and [Dialog contract](../../packages/ui/docs/dialog.md) own portals, so stylesheet/font/theme access and all overlay destinations would need validation, not just the root wrapper.

## Viable options to evaluate

| Option | What it reuses | What remains to prove |
| --- | --- | --- |
| Existing separate Elements document/routes | Actual Elements components and current stylesheet mode | Product navigation, identity/state and Angular handoff parity |
| Angular-hosted React regions | Actual Elements components while retaining Angular controllers/services | Adapter lifecycle/digest/inputs, CSS isolation, providers/portals, form and routing ownership |
| Angular presentation alignment using shared design foundations | Angular behavior and a common visual direction | An explicitly supported framework-neutral token/style contract, Bootstrap-dependent directive styling, keyboard/validation parity and ongoing design maintenance |
| Angular component rewrites using Tailwind | Angular runtime | New control implementations, full behavioral/accessibility coverage and a second component system |

AngularJS official support ended in January 2022. This is a lifecycle constraint for investment in new Angular-specific infrastructure, not evidence that existing AngularJS applications cannot host React. Source: [AngularJS official site](https://angularjs.org/).

No browser integration experiment or application build was performed for this note. Findings distinguish upstream capability from unverified Gecko integration; installed app/source evidence belongs in the companion app audit.
