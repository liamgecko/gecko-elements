# Dropdown menu

Import: `@geckolabs/elements/components/dropdown-menu`  
Status: Stable compound component  
Source: `src/components/dropdown-menu.tsx`  
Human documentation: `apps/docs/src/pages/dropdown-menu/index.tsx`

## Purpose

Dropdown menu presents a short list of actions from a visible trigger. Base UI owns opening, positioning, focus movement, selection semantics and dismissal. Gecko owns the visual treatment, searchable-menu behaviour and item variants.

Use Dropdown menu for button-triggered actions such as account menus and Data table row actions. Use Select or Combobox for a form value and Popover for supporting content that is not an action list. DataTable `rowLink` cells preserve the native browser link menu on right-click; do not replace it with Context menu. The Context menu primitive is separately documented and has no current DataTable row integration.

## Canonical pattern

```tsx
<DropdownMenu>
  <DropdownMenuTrigger
    render={
      <Button variant="outline" dropdown>
        Open dropdown
      </Button>
    }
  />
  <DropdownMenuContent>
    <DropdownMenuItem onClick={onEdit}>Edit</DropdownMenuItem>
    <DropdownMenuItem onClick={onDuplicate}>Duplicate</DropdownMenuItem>
    <DropdownMenuSeparator />
    <DropdownMenuItem variant="destructive" onClick={onDelete}>
      Delete
    </DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>
```

Product code owns action handlers and application state. The component library does not perform product operations.

## Composition

```text
DropdownMenu
├── DropdownMenuTrigger
└── DropdownMenuContent
    ├── DropdownMenuGroup
    │   ├── DropdownMenuLabel
    │   └── DropdownMenuItem
    ├── DropdownMenuSeparator
    └── DropdownMenuSub
        ├── DropdownMenuSubTrigger
        └── DropdownMenuSubContent
```

`DropdownMenuContent` and `DropdownMenuSubContent` create their own portals. Do not wrap them in `DropdownMenuPortal` in normal application code.

## Items

- Use `DropdownMenuItem` for an action and pass the product handler to `onClick`.
- Use `variant="destructive"` for a high-risk action. Open an Alert dialog before an irreversible operation.
- In vertical menus, put delete actions last, in a final destructive group separated from preceding actions by `DropdownMenuSeparator`. Inline Delete actions follow the actions-slot rule below. Do not put ordinary actions after a delete action. If delete is the only visible action, omit the leading separator.
- Label deletion with “Delete” and the object: for example, “Delete template” for one record and “Delete templates” for a selection. Reserve “Remove” for detaching an item without deleting it.
- Use `disabled` when an action is unavailable.
- Add an icon only when it reinforces the visible item label.
- Use `DropdownMenuShortcut` only when the product implements the displayed shortcut. It is a visual hint, not a keyboard binding.
- An Avatar may lead an item when the item represents a person.

## Inline item actions

`DropdownMenuItem`, `DropdownMenuCheckboxItem` and `DropdownMenuRadioItem` accept
an `actions` slot. Populate it with `DropdownMenuItemAction` parts for secondary
operations such as Edit, Pin/Unpin and Delete. Each action requires a
contextual `label` and a Hugeicons `icon`; Elements owns the icon-button treatment.
Actions appear when the row is hovered or contains keyboard focus. Their space
remains reserved when hidden, and native menu keyboard navigation can still reach
them; focusing an action reveals the action group.
The owning row shares one hover/focus-within background across its primary item,
actions and selection column. Each action retains its own keyboard focus indicator.

Each action shows the Elements Tooltip using its `label` by default, on hover or
keyboard focus. Supply `tooltip` for a short explanation (including why an action
is disabled), or `tooltip={false}` to suppress it. The `label` remains the action's
accessible name. Use the application's existing TooltipProvider; do not add a
provider for each action. Tooltip uses the standard delay, positioning and visual
treatment, and replaces the browser's native title tooltip.


```tsx
<DropdownMenuItem
  onClick={() => insertReply(reply)}
  actions={
    <DropdownMenuItemAction
      label={`Pin ${reply.name}`}
      icon={PinIcon}
      onClick={() => pinReply(reply.id)}
    />
  }
>
  {reply.name}
</DropdownMenuItem>
```

The library renders the primary item and the action controls as **siblings** in
one visual row. Do not nest a Button inside the primary menu item, add product
`stopPropagation` handlers, or implement a competing focus system. Each action is
itself a native Base UI menu item rendered through Elements Button; arrow keys
visit the primary item and then its actions in reading order. Enter/Space activates
the focused target, and Escape dismisses the menu and returns to the trigger.
This is a linear menu sequence, not a grid with custom Left/Right bindings.

Inline actions default `closeOnClick` to `false`, so pinning can leave the list
open. Set it explicitly to `true` when an action should dismiss the menu. Supply
`disabled` for unavailable actions; the native controller owns disabled behaviour.
Product callbacks, restrictions and persistence remain application-owned.

Set `searchable={false}` on ordinary DropdownMenuItem commands that must remain
available during search, such as New filter or Edit current filter. They do not
count as matching results, so the no-results message still describes the filtered
records. The default is true. Product code does not duplicate the search query.

The row order is label/content, inline actions, then checkbox/radio indicator at
the far logical end. Action and selection glyphs retain their existing sizes. Their 24px slots
and 2px spacing provide consistent positioning. Menu intrinsic sizing accounts for each row's full label, actions
and potential selection slot even when unselected; the longest complete row sets
the content width. This keeps width stable when selection moves between labels
of different lengths, without JavaScript measurement or a fixed product width.
Unselected rows shift their actions to the trailing edge, so no empty indicator
gap is visible. The checkbox remove X is shown only while checked; an unchecked
checkbox has no selection/remove icon. The primary item's native hit area extends across the row,
including the selection column, with secondary controls layered above it. Hovering
or focusing anywhere in a checkbox row shows its remove X; selecting that X or the
row background toggles the native checkbox. Radio checks remain checks and retain
non-clearable radio behaviour. Acting on a secondary control never toggles or selects the
primary item. Search matches the primary item's text or `searchValue`, hiding its
entire row and actions together; action labels are not separate search results.

Inline Delete is permitted in the actions slot. Put it last and set
`variant="destructive"`; Elements supplies the destructive icon and hover/focus
treatment. The primary row remains an ordinary action. A divider is not required
between compact inline action buttons. Product code owns availability, pinning
restrictions and the deletion/confirmation callback. Do not infer destructive
intent from labels or icons. The default action variant is `"default"`.

Use an actions submenu when the larger action set needs one, not solely because
Delete is present. Deletion in a conventional vertical menu still belongs in the
final destructive group separated from ordinary actions. Do not add inline actions
to Switch items.

## Unread indicators

Set `unread` on `DropdownMenuItem` to show a trailing notification dot and screen-reader text “New updates”. It defaults to `false`. Set `unread` to `false` once the updates have been read. Opening or selecting the item does not clear it automatically. This is an update indicator, not checkbox or radio selection state. Use the prop instead of composing a custom dot. Search matches the item label, not the indicator text.

Pass `unreadLabel` to translate the screen-reader announcement. It defaults to
`"New updates"`; applications supply the translated string at render time.

```tsx
<DropdownMenuItem unread={hasUnreadUpdates} onClick={openReleaseNotes}>
  Release notes
</DropdownMenuItem>
```

Native links use the existing `render` composition and can also carry `unread`:

```tsx
<DropdownMenuItem unread render={<a href="/release-notes" />}>
  Release notes
</DropdownMenuItem>
```

## Checkbox and radio items

Use `DropdownMenuCheckboxItem` for independent selections where zero, one or several items may be checked. A checked item displays a check and changes to an X on pointer hover or keyboard focus to communicate that activating it again removes the selection. This icon change is visual only; Base UI retains checkbox role, state and activation.

Use `checked` and `onCheckedChange` when product state is controlled. Use `defaultChecked` only for local uncontrolled state.

Use `DropdownMenuRadioGroup` and `DropdownMenuRadioItem` when exactly one option must remain selected. Radio items are not clearable. If the product permits no selection, add a separate, visibly labelled clear action outside the radio group.

### Inline action interface

| Part | Property | Type | Default | Meaning |
| --- | --- | --- | --- | --- |
| Item / CheckboxItem / RadioItem | `actions` | `ReactNode` | — | Sibling DropdownMenuItemAction parts in the row |
| DropdownMenuItemAction | `label` | `string` | required | Contextual accessible name and typeahead label |
| DropdownMenuItemAction | `icon` | `IconSvgElement` | required | Hugeicons definition rendered by Elements |
| DropdownMenuItemAction | `tooltip` | `ReactNode` | `label` | Supplementary tooltip content; false suppresses it |
| DropdownMenuItem | `searchable` | `boolean` | `true` | False keeps permanent commands visible during search and excludes them from result matching |
| DropdownMenuItemAction | `variant` | `"default" \| "destructive"` | `"default"` | Destructive treatment for a final inline Delete action |
| DropdownMenuItemAction | `closeOnClick` | `boolean` | `false` | Dismiss after activating the secondary action |
| DropdownMenuItemAction | native item props/ref | Base UI Item | native | Callback, disabled state and native item behaviour |

## Switch items

Use `DropdownMenuSwitchItem` for an immediate on/off setting inside a dropdown. It uses the same track, thumb and colour tokens as Switch, at the compact size appropriate to a menu row. The entire row toggles the setting and stays open by default. Switch items do not use the action-row hover background or text highlight. They retain the Switch treatment and a visible keyboard focus ring.

```tsx
<DropdownMenuSwitchItem checked={available} onCheckedChange={setAvailable}>
  Status: {available ? "Available" : "Unavailable"}
</DropdownMenuSwitchItem>
```

Supply `checked` and `onCheckedChange` for persisted settings. `defaultChecked` supports local uncontrolled examples. Set `disabled` while saving or when the setting is unavailable. Use `searchValue` if the visible content is not sufficient for filtering. `closeOnClick` defaults to `false`.

This remains one `menuitemcheckbox` with an announced checked state, arrow-key navigation and Enter/Space activation. The switch graphic is decorative, not a nested focusable control. Do not nest a standalone Switch in a menu item. Use the standalone Switch in forms and popovers; use DropdownMenuSwitchItem when the surrounding surface is a dropdown menu.

## Search

Set `searchable` on `DropdownMenu` for a long action list. The component inserts and focuses the search field, filters item text, and resets the query when the menu closes.

During an active search, a group and its label are hidden when none of its items
match. Clearing the search restores the groups. Product code does not duplicate
search filtering to hide empty group headings.

```tsx
<DropdownMenu
  searchable
  searchPlaceholder="Search agents..."
  searchLabel="Search agents"
>
  <DropdownMenuTrigger
    render={<Button variant="outline">Assign agent</Button>}
  />
  <DropdownMenuContent>
    {agents.map((agent) => (
      <DropdownMenuCheckboxItem
        key={agent.id}
        checked={selectedAgentIds.includes(agent.id)}
        onCheckedChange={(checked) => updateAgent(agent.id, checked)}
        searchValue={agent.name}
      >
        <Avatar name={agent.name} size="md">
          <AvatarImage src={agent.avatarUrl} />
        </Avatar>
        {agent.name}
      </DropdownMenuCheckboxItem>
    ))}
    <DropdownMenuEmpty>No agents found.</DropdownMenuEmpty>
  </DropdownMenuContent>
</DropdownMenu>
```

`searchPlaceholder` becomes the search field’s accessible name by default. Set `searchLabel` when the accessible name should differ. Use `searchValue` when visible item content does not provide useful searchable text, particularly for composed content.

Searchable menu content sizes to whichever is wider: the search placeholder or the menu items. The placeholder continues to reserve its width while a query is entered.

`DropdownMenuSubContent` supports its own `searchable`, `searchPlaceholder` and `searchLabel` props. Its query is scoped independently from the parent menu.

### Controlled search

Use `searchValue` and `onSearchChange` on `DropdownMenu` or
`DropdownMenuSubContent` to let the caller own the query. Set
`filterSearchResults={false}` when the caller supplies matched items, such as
search results from a server. Local matching is the default. The caller owns
request timing, result order and whether a controlled query resets on close.

## Keyboard and accessibility

- Enter, Space, Arrow Down or Arrow Up opens the menu from its trigger according to Base UI behaviour.
- Arrow keys move through enabled menu items; Tab leaves the menu.
- When search is present, focus starts in the search field. Arrow Down moves to the first visible item and Arrow Up to the last.
- Escape closes the current menu and restores focus through Base UI.
- Enter or Space activates the focused item.
- Right Arrow opens a submenu and Left Arrow returns to its parent in left-to-right interfaces.
- Checkbox and radio roles, checked state and disabled state come from Base UI.
- Built-in icons are decorative and hidden from assistive technology.

Do not add competing menu roles, tab stops or keyboard handlers in product code.

## Interface

### DropdownMenu

| Property            | Type                      | Default             | Meaning                                                |
| ------------------- | ------------------------- | ------------------- | ------------------------------------------------------ |
| `searchable`        | `boolean`                 | `false`             | Adds an automatically managed search field             |
| `searchPlaceholder` | `string`                  | `"Search..."`       | Sets placeholder text and the fallback accessible name |
| `searchLabel`       | `string`                  | `searchPlaceholder` | Overrides the search field’s accessible name           |
| `open`              | `boolean`                 | uncontrolled        | Controlled open state                                  |
| `onOpenChange`      | `(open, details) => void` | —                   | Reports open-state changes                             |
| `disabled`          | `boolean`                 | `false`             | Prevents the complete menu opening                     |

### Content

| Property      | Type                                                                       | Default    | Meaning                            |
| ------------- | -------------------------------------------------------------------------- | ---------- | ---------------------------------- |
| `side`        | `"top" \| "bottom" \| "left" \| "right" \| "inline-start" \| "inline-end"` | `"bottom"` | Preferred placement side           |
| `align`       | `"start" \| "center" \| "end"`                                             | `"start"`  | Alignment along the placement side |
| `sideOffset`  | `number`                                                                   | `4`        | Distance from the trigger          |
| `alignOffset` | `number`                                                                   | `0`        | Offset along the alignment axis    |

### Items

| Component                     | Property          | Type                         | Default           | Meaning                                |
| ----------------------------- | ----------------- | ---------------------------- | ----------------- | -------------------------------------- |
| DropdownMenuItem              | `unread`          | `boolean`                    | `false`           | Shows a dot and accessible update text |
| DropdownMenuItem              | `unreadLabel`     | `string`                     | `"New updates"`   | Translates the unread announcement     |
| DropdownMenuItem              | `variant`         | `"default" \| "destructive"` | `"default"`       | Sets action emphasis                   |
| DropdownMenuItem              | `onClick`         | `(event) => void`            | —                 | Runs the product action                |
| Item, CheckboxItem, RadioItem | `disabled`        | `boolean`                    | `false`           | Makes the item unavailable             |
| Item, CheckboxItem, RadioItem | `searchValue`     | `string`                     | visible item text | Overrides search matching text         |
| DropdownMenuCheckboxItem      | `checked`         | `boolean`                    | uncontrolled      | Controlled independent state           |
| DropdownMenuCheckboxItem      | `onCheckedChange` | `(checked, details) => void` | —                 | Reports checkbox state changes         |
| DropdownMenuRadioGroup        | `value`           | `unknown`                    | uncontrolled      | Controlled single-choice value         |
| DropdownMenuRadioGroup        | `onValueChange`   | `(value, details) => void`   | —                 | Reports the selected value             |
| DropdownMenuRadioItem         | `value`           | `unknown`                    | required          | Identifies the option                  |

`DropdownMenuSwitchItem` accepts `checked`, `defaultChecked`, `onCheckedChange`, `disabled`, `closeOnClick` and `searchValue`. Its renderer is library-owned.

All parts also accept their corresponding Base UI Menu properties.

## Styling contract

The library owns popup positioning defaults, spacing, radii, shadow, item alignment, focus, selected, destructive and disabled treatments, built-in icons, motion and RTL behaviour.

Use `className` only for integration constraints such as an approved menu width or maximum height. Do not restyle individual item states in application code; request a library change when a legitimate treatment is missing.

## Agent rules

- Start with the canonical flat action list.
- In vertical menus, delete actions must be last and separated from preceding actions by `DropdownMenuSeparator`; reevaluate the divider after permission filtering so there is no leading or empty group. With DataTable actions, put delete last and set `variant: "destructive"` and `separatorBefore: true` in the action definition. DataTable renders the divider when preceding actions exist.
- Retain Avatar items where a menu selects or acts on people.
- Add search only for a list that benefits from filtering; include `DropdownMenuEmpty`.
- Use checkbox items for zero-or-more selection and radio items for exactly-one selection.
- Use a separate clear action when a radio-backed product choice permits no value.
- Keep all product behaviour in handlers and state outside the library.
- Keep icons paired with visible text and mark caller-provided decorative icons `aria-hidden="true"`.
- Preserve Base UI keyboard, focus and selection semantics.
- Do not add props, variants, examples or styling without explicit product-library direction.

## Relationship to Shadcn and Base UI

Gecko retains Shadcn’s Base UI composition and interaction model. Gecko adds design-system styling, logical RTL positioning, searchable root and submenu content, automatic empty-state handling, Avatar guidance and the checked-checkbox removal affordance.

## Related components

- **Context menu** — custom secondary-pointer actions; not a replacement for native link menus or a built-in DataTable feature.
- **Select** — one value in a form.
- **Combobox** — a searchable form value.
- **Popover** — supporting content or controls.
- **Alert dialog** — confirms irreversible actions.
