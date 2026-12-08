# Search

Import: `@geckolabs/elements/components/search`  
Status: Stable  
Source: `src/components/search.tsx`  
Human documentation: `apps/docs/src/pages/search/index.tsx`

## Purpose

Search lets people enter a product query that filters or finds content elsewhere in the interface. Use it for lists, tables, dashboards, navigation collections and other result surfaces.

Search is not a form field and does not represent a submitted value. Use Input inside Field when the value belongs to a form. Use Combobox when typing narrows a fixed option list and the person must select one of those options.

## Ownership

Search is Gecko-owned. It composes Gecko Input group, Input and Button with approved Hugeicons glyphs. Applications use the Search interface rather than recreating its icon, clear action or value handling.

## Canonical usage

Use controlled state when the query drives application results:

```tsx
const [query, setQuery] = React.useState("")

<Search
  value={query}
  onValueChange={setQuery}
  placeholder="Search conversations…"
  aria-label="Search conversations"
/>
```

Search has the default accessible name `Search`. Supply a more specific name when the searchable content is known or when several Search controls appear on one page.

## Clear action

Enable the clear action when people are likely to reset the query:

```tsx
<Search value={query} onValueChange={setQuery} showClear />
```

The action appears only while the query contains a value. Clearing reports an empty string and returns focus to Search. Disabled and read-only controls cannot be cleared.

Use optional `onClear` to respond specifically to the clear button after the query
change and focus restoration. It does not run when someone deletes text manually;
`onValueChange` continues to report every query change, including clearing.

Use `clearLabel` to translate the clear action's accessible name and its hover/focus tooltip; the default is `"Clear search"`. Use the application-level TooltipProvider for shared tooltip timing.

## Size

```tsx
<Search size="sm|md|lg" />
```

Use the medium size by default. Use small in dense toolbars and large only when search is a primary page action. Do not recreate sizes with application classes.

## Result behaviour

Search owns query entry and clearing. When `items` is supplied, it also owns the anchored result panel, arrow-key navigation, activation, dismissal and input focus. The consuming application owns:

- local filtering or remote request timing;
- debouncing, cancellation and stale-response handling;
- loading and empty-result feedback;
- result counts and announcements;
- the meaning of result actions and their navigation or other effects;
- URL or navigation state.

Place request failures and empty states with the results they describe. Do not present a network or result-loading failure as input validation on Search.

## Popover search results

Supply `items` to enable the results panel. Omit it for the original standalone
search input. An empty array enables the panel's empty state.

For asynchronous results, pass `items={[]}` from the first render and keep
`items` present while loading or empty. Do not switch from omitted `items` to
an array when a request finishes: switching between standalone and results
compositions remounts the input and can reset an uncontrolled query and focus.

```tsx
<Search
  value={query}
  onValueChange={setQuery}
  aria-label="Search Gecko"
  showClear
  items={results}
  onResultSelect={(result) => navigateToResult(result.id)}
  loading={isSearching}
/>
```

Every result has a stable string `id` and a string `label`. Optional `description`,
`icon` (a Gecko icon) and `disabled` fields provide supporting presentation. The
library owns result layout, wrapping, highlight and disabled treatments. Result
descriptions must be non-interactive content; do not nest links or buttons inside
an item. Selection calls `onResultSelect(result)` and closes the panel without
replacing the query or submitting an enclosing form. These are result actions,
not selected field values; use Combobox for choosing a form value. Native link
items and nested result actions are not part of this interface.

Items are shown in exactly the supplied order, with no additional filtering or
ranking. The application owns search thresholds, requests, cancellation and stale
response protection. While `loading`, stale items are unavailable and the panel
shows `loadingMessage`. With no items, it shows `emptyMessage`. These are result
feedback, not field validation errors.

Base UI Autocomplete supplies positioning, dismissal and active-descendant
keyboard interaction. DOM focus stays in the search input during arrow navigation. Enter activates the highlighted enabled result;
disabled result labels remain discoverable without activation. Escape, Tab away
and outside interaction dismiss the panel. The clear action remains available
while the panel is open. Disabled/read-only Search cannot open or activate results.

The panel defaults to the input group's width, is constrained by available
viewport space and scrolls for long lists. Supply `portalProps.container` when
an enclosing overlay requires its own portal boundary. `positionerProps` exposes
side, alignment, offsets and collision boundaries through the existing Base UI
positioner. The library continues to own visual styling.

Use `open`/`onOpenChange` for controlled visibility, for example when the product
requires a minimum query length; `defaultOpen` sets initial uncontrolled visibility.
Without controlled visibility, input interaction opens the panel. The application
must update controlled state in response to `onOpenChange` for dismissal to take
effect. Do not remove the search input when results are loading or empty.

`resultsLabel`, `loadingMessage` and `emptyMessage` allow translated result feedback.
Their Elements defaults are "Search results", "Searching…" and "No results found.".
The input ref, native input events and controlled/uncontrolled query interfaces
remain available in both modes.

## Interface

| Property        | Type                      | Default    | Meaning                                               |
| --------------- | ------------------------- | ---------- | ----------------------------------------------------- |
| `size`          | `"sm" \| "md" \| "lg"`    | `"md"`     | Sets the control and icon size                        |
| `clearLabel`    | `string`                  | `"Clear search"` | Accessible name of the clear action             |
| `showClear`     | `boolean`                 | `false`    | Shows a clear action while the query contains a value |
| `value`         | `string`                  | —          | Controls the current query                            |
| `defaultValue`  | `string`                  | —          | Sets the initial uncontrolled query                   |
| `onClear`       | `() => void`             | —          | Reports explicit clear-button activation after clearing |
| `onValueChange` | `(value: string) => void` | —          | Reports each query change, including clearing         |
| `aria-label`    | `string`                  | `"Search"` | Provides the accessible purpose of the control        |
| `className`     | `string`                  | —          | Extends the outer Input group                         |

Search accepts applicable native input properties except the native `size` property.

### Results interface

| Property | Type | Default |
| --- | --- | --- |
| `items` | `readonly SearchResult[]` | omitted (standalone input) |
| `onResultSelect` | `(result: SearchResult) => void` | none |
| `open`, `defaultOpen` | `boolean` | uncontrolled, initially closed |
| `onOpenChange` | `(open: boolean) => void` | none |
| `resultsLabel` | `string` | `"Search results"` |
| `loading` | `boolean` | `false` |
| `loadingMessage` | `ReactNode` | `"Searching…"` |
| `emptyMessage` | `ReactNode` | `"No results found."` |
| `portalProps` | native portal `container` / `keepMounted` | none |
| `positionerProps` | native side/alignment/offset/collision props | bottom/start/4px |

Exported `SearchResult` contains `id: string`, `label: string`,
`description?: ReactNode`, `icon?: GeckoIcon`, and `disabled?: boolean`.

## Accessibility

- Preserve the native search input semantics.
- Give multiple Search controls distinct accessible names.
- Keep the clear action keyboard accessible and return focus after clearing.
- Use `aria-controls` when Search controls an identifiable results region.
- Announce result-count changes from the result surface when that feedback is necessary.
- Do not rely on placeholder text as the only accessible name.

## Agent rules

1. Import Search from `@geckolabs/elements/components/search`.
2. Use Search only when the query changes content elsewhere in the interface.
3. Use `onValueChange` as the canonical query callback.
4. Provide a specific accessible name when the searchable content is known.
5. Let the application own filtering, requests, debouncing and result feedback.
6. Keep request failures and empty states with the results region.
7. Use Input and Field for submitted form values.
8. Use Combobox for searchable fixed-option selection.
9. Do not rebuild Search from Input group and separate icon buttons.

## Related

- **Data table** — searchable tabular data.
- **Filters** — compound filtering and sorting.
- **Input field** — submitted single-line text.
- **Combobox** — searchable fixed-option selection.
