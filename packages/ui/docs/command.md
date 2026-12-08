# Command

Import: `@geckolabs/elements/components/command`  
Status: Available; approved for Admin Jump To migration\
Source: `src/components/command.tsx`  
Human documentation: `apps/docs/src/pages/command/index.tsx`

## Purpose

Command presents a searchable list of actions. It uses cmdk for filtering, selection and keyboard navigation, and Gecko owns its presentation and dialog composition.

Use Command when someone must search a sizeable set of actions. Use Combobox when the result becomes a form value. Use Dropdown menu for a short set of actions attached to a visible control.

Admin Jump To adoption was approved on 3 November 2026. Obtain product approval before introducing Command in other product surfaces, especially as an application-wide palette.

Use `HugeiconsIcon` from `@geckolabs/elements/lib/icon` with per-icon `Calendar03Icon` and `Settings01Icon` imports from `@hugeicons/core-free-icons` for these examples.

## Canonical configuration

After product adoption is approved, start with CommandDialog. The product owns the trigger, open state and action handlers.

```tsx
const [open, setOpen] = useState(false)

<Button variant="outline" onClick={() => setOpen(true)}>
  Open command
</Button>

<CommandDialog open={open} onOpenChange={setOpen} showCloseButton closeButtonVariant="escape">
  <Command label="Quick actions">
    <CommandInput placeholder="Type a command or search..." />
    <CommandList>
      <CommandEmpty>No results found.</CommandEmpty>
      <CommandGroup heading="Suggestions">
        <CommandItem value="calendar" onSelect={openCalendar}>
          <CommandItemIcon><HugeiconsIcon icon={Calendar03Icon} aria-hidden="true" /></CommandItemIcon>
          <span>Calendar</span>
        </CommandItem>
        <CommandItem value="settings" onSelect={openSettings}>
          <CommandItemIcon><HugeiconsIcon icon={Settings01Icon} aria-hidden="true" /></CommandItemIcon>
          <span>Settings</span>
          <CommandShortcut>⌘S</CommandShortcut>
        </CommandItem>
      </CommandGroup>
    </CommandList>
    <CommandFooter>
      <span className="inline-flex items-center gap-1">
        <CommandShortcut>↑</CommandShortcut><CommandShortcut>↓</CommandShortcut> to navigate
      </span>
      <span className="inline-flex items-center gap-1">
        <CommandShortcut>↵</CommandShortcut> to open
      </span>
      <span className="inline-flex items-center gap-1">
        <CommandShortcut>esc</CommandShortcut> to close
      </span>
    </CommandFooter>
  </Command>
</CommandDialog>
```

Use the inline Command composition only when searchable actions are deliberately part of the page surface. It is an available composition, not Gecko’s canonical default.

## Action ownership

Every CommandItem in application code has an explicit, stable `value` and a product-owned `onSelect` handler. Keep the visible label concise and use `keywords` only for genuine alternative search terms.

Command owns filtering and selection mechanics. The product owns what each action does, whether selecting it closes the dialog, and any navigation or state change it triggers.

Admin Jump To preserves its existing application ranking with `shouldFilter={false}` and a controlled selected value. Its empty query starts without a selection; typing or deliberate keyboard/pointer interaction selects a result. This approved policy does not change Command's defaults or replace cmdk's keyboard movement.

CommandShortcut renders a library-styled semantic `kbd`. It is a visual hint only. The product registers the corresponding keyboard shortcut and keeps the action available without that shortcut.

## Accessible names and content

Command defaults to `label="Command menu"`, and CommandList defaults to `label="Suggestions"`, so omitted labels remain safely named. Override the Command label with a concise contextual name such as `Quick actions` or `Page actions` whenever the purpose is more specific.

CommandDialog defaults to the accessible title “Command Palette” and description “Search for a command to run...”. Override both when the dialog has a more specific purpose.

Use CommandGroup headings for meaningful categories and CommandEmpty for a useful no-results message. Mark item icons as decorative when the visible item text already names the action.

## Keyboard behaviour

- Typing filters the items.
- Up Arrow and Down Arrow move through matching items.
- Home and End move to the first and last matching items.
- Enter runs the selected item.
- Escape closes CommandDialog through the dialog primitive.
- Tab follows the page’s normal focus order.
- `loop` defaults to `false`; enable it only when wrapping navigation is intentional.

cmdk owns this interaction model. Application code does not add competing keyboard handlers or ARIA roles.

## Interface

### Command

| Property        | Type                      | Default          | Meaning                                          |
| --------------- | ------------------------- | ---------------- | ------------------------------------------------ |
| `label`         | `string`                  | `"Command menu"` | Accessible name for the searchable command menu  |
| `value`         | `string`                  | uncontrolled     | Controlled selected command value                |
| `onValueChange` | `(value: string) => void` | none             | Reports keyboard or pointer selection changes    |
| `loop`          | `boolean`                 | `false`          | Wraps keyboard navigation at the list boundaries |
| `shouldFilter`  | `boolean`                 | `true`           | Uses cmdk’s built-in filtering                   |
| `filter`        | `CommandFilter`           | cmdk default     | Supplies an approved custom ranking function     |

### CommandList and CommandItem

| Component    | Property   | Type                      | Default         | Meaning                                 |
| ------------ | ---------- | ------------------------- | --------------- | --------------------------------------- |
| CommandList  | `label`    | `string`                  | `"Suggestions"` | Accessible name for the results list    |
| CommandItem  | `value`    | `string`                  | inferred        | Stable searchable item value            |
| CommandItem  | `keywords` | `string[]`                | `[]`            | Alternative search terms                |
| CommandItem  | `disabled` | `boolean`                 | `false`         | Makes the action unavailable            |
| CommandItem  | `onSelect` | `(value: string) => void` | none            | Runs the product-owned action           |
| CommandGroup | `heading`  | `React.ReactNode`         | none            | Visible and accessible category heading |

Prefer an explicit CommandItem value even though cmdk can infer one from its text content.

### CommandDialog

| Property             | Type                      | Default                            | Meaning                                      |
| -------------------- | ------------------------- | ---------------------------------- | -------------------------------------------- |
| `title`              | `string`                  | `"Command Palette"`                | Accessible dialog title                      |
| `description`        | `string`                  | `"Search for a command to run..."` | Accessible dialog description                |
| `closeButtonVariant` | `"icon" \| "escape"`      | `"icon"`                           | Uses an icon or clickable Escape keycap      |
| `showCloseButton`    | `boolean`                 | `false`                            | Shows the dialog close control               |
| `closeButtonText`    | `string`                  | `"Close"`                          | Accessible label of the corner close control |
| `open`               | `boolean`                 | uncontrolled                       | Controlled open state                        |
| `onOpenChange`       | `(open: boolean) => void` | none                               | Reports open-state changes                   |

Command and its subcomponents also accept their corresponding cmdk properties. CommandDialog accepts Gecko Dialog root properties.

### Input trailing content

Use `CommandInput.trailingContent` for an adjacent control such as Clear
search. Give interactive controls an accessible name and keep them outside
the command list.

## Footer and item icons

Place `CommandFooter` immediately after `CommandList` so keyboard hints and optional product-owned result counts remain outside the scrolling results. The list owns the rounded bottom edge and border above the recessed footer surface. Use `CommandShortcut` for each keycap, and supply translated hint text and an optional live result-count region from the product.

Use `CommandItemIcon` to wrap a decorative item icon in a fixed 34px tile. It sizes either SVG icons or legacy font icons to 16px and follows the parent item’s selected state. Direct SVG icons remain supported for the simpler inline composition. The library owns hover, selected, focus and disabled treatments; cmdk supplies the state attributes.

`CommandFooter` accepts native div props/ref; `CommandItemIcon` accepts native span props/ref; `CommandShortcut` accepts native kbd props/ref. Keycaps are currently styled inside Command. A dedicated Elements Kbd component is deferred and tracked in the migration follow-ups.

When `showCloseButton` is enabled, `closeButtonVariant="escape"` uses Base UI’s native close action with a clickable `esc` keycap. The default `"icon"` treatment remains available. Omitting `showCloseButton` continues to show neither control.

## Translated corner close label

Set `closeButtonText` on CommandDialog to translate the accessible label of the corner close control.
It defaults to `"Close"` and does not change whether that control is shown.

## Dialog height and placement

CommandDialog matches the established Jump To layout: results grow with content up to 440px, while inline CommandList retains its 288px cap. The dialog starts at the smaller of 18dvh or 160px and leaves at least 24px below it. At desktop viewport heights of 680px or less, it uses 16px top/bottom gutters. Results shrink and scroll inside the available space, keeping the search field and footer visible. Short result lists and empty states remain content-sized.

## Styling contract

The library owns the command surface, input, groups, items, selected state, empty state, dialog placement, spacing, icons, hover, focus and disabled treatments.

Use `className` only to position the complete Command within its parent layout. Request a library change when a legitimate treatment is missing.

Agents must obtain explicit user consent before adding or changing props, variants, icons, behaviours, keyboard interactions or styling.

## Agent rules

- Confirm product approval before using Command.
- Start with CommandDialog after adoption is approved.
- Give every application CommandItem an explicit value and onSelect handler.
- Use CommandShortcut only as a visual representation of a product-owned shortcut.
- Keep important actions available through the ordinary interface.
- Preserve cmdk’s filtering and keyboard interaction.
- Keep technical state and filtering guidance in this document rather than adding visual examples to the human documentation.
- Ask for direction before adding async loading, nested pages, remote search or application-wide shortcut behaviour.
- Use the trusted docs application only for examples; prototype projects are not component guidance.

## Relationship to Shadcn and cmdk

Gecko retains Shadcn’s cmdk composition, filtering, groups, selection, empty state, shortcuts and optional Dialog wrapper. Gecko adds its own design-system styling, dialog placement and safe accessible labels. The product continues to own triggers and action behaviour.

## Related components

- **Combobox** — searches predefined values for a form field.
- **Dropdown menu** — presents a short set of actions attached to a visible control.
- **Dialog** — presents modal content that is not a searchable action list.
