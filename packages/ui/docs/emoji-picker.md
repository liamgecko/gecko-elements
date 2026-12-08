# Emoji picker

Import: `@geckolabs/elements/components/emoji-picker`  
Status: Stable compound component  
Source: `src/components/emoji-picker.tsx`  
Human documentation: `apps/docs/src/pages/emoji-picker/index.tsx`  
Approved implementation dependency: `emoji-mart` and `@emoji-mart/data`

## Purpose

Emoji picker lets someone choose an emoji from a full searchable panel or a short reaction tray. Gecko owns the product interface, visual treatment, Popover composition and tray defaults. Emoji Mart owns emoji data, search, the picker grid, emoji metadata, skin tones and grid keyboard interaction.

Use the full picker to insert an emoji into message text. Use the reaction tray for Message reactions. Use Popover directly when the overlay does not select emoji.

Application code imports this Gecko module. `emoji-mart` and `@emoji-mart/data` is an internal implementation dependency and is not an application interface.

## Canonical full picker

```tsx
<EmojiPicker onEmojiSelect={insertEmoji}>
  <EmojiPickerTrigger
    render={
      <Button variant="ghost" size="icon" aria-label="Open emoji picker" />
    }
  >
    <Smile aria-hidden="true" />
  </EmojiPickerTrigger>
  <EmojiPickerContent />
</EmojiPicker>
```

`onEmojiSelect` receives the selected emoji string plus an optional-to-consume second argument containing the Emoji Mart selection object; tray selections provide `{ native: emoji }`. The library closes the overlay. Product code owns inserting it at the correct cursor position.

## Canonical reaction tray

```tsx
<EmojiPicker defaultView="tray" onEmojiSelect={addReaction}>
  <EmojiPickerTrigger
    render={<Button variant="ghost" size="icon-sm" aria-label="Add reaction" />}
  >
    <SmilePlus aria-hidden="true" />
  </EmojiPickerTrigger>
  <EmojiPickerContent />
</EmojiPicker>
```

The tray uses `DEFAULT_TRAY_EMOJIS` and includes a control for opening the full picker. Set `showPickerFromTray={false}` only when the supplied `trayEmojis` are the complete approved choice.

## Composition

```text
EmojiPicker
├── EmojiPickerTrigger
└── EmojiPickerContent
    ├── EmojiPickerPanel (picker view)
    └── EmojiPickerTray (tray view)
        └── EmojiPickerPanel (optional full picker)
```

`EmojiPickerContent` renders the correct internal view when it has no children. This is the canonical application composition. `EmojiPickerPanel` and `EmojiPickerTray` remain exported for reviewed compositions that cannot use the automatic view.

## Views

| View     | Product use                       | Default placement  |
| -------- | --------------------------------- | ------------------ |
| `picker` | Insert an emoji into message text | Bottom, centred    |
| `tray`   | Add a reaction to a Message       | Top, start-aligned |

`side` and `align` on `EmojiPickerContent` override the placement through the Gecko Popover interface. Use an override only when the surrounding layout requires it; the human documentation visually demonstrates every supported position.

## State and selection

Use `open` with `onOpenChange` for controlled state. Use `defaultOpen` only for an initially open uncontrolled picker. Omit all three for the standard internally managed overlay.

Use `onEmojiSelect` for the product operation. Selection from the panel or tray invokes the same callback and closes the outer picker.

`trayEmojis` accepts emoji strings in display order. Keep the default set unless product requirements specify another reviewed set.

## Keyboard and accessibility

- The trigger is a Button and requires an accessible name when icon-only.
- Popover owns opening, dismissal and focus restoration.
- Emoji Mart owns the searchable panel’s labels and keyboard controls; `pickerProps.locale`/`i18n` configure its text.
- Emoji Mart owns the full panel’s category navigation, labelled emoji buttons, search and skin-tone controls inside its shadow root.
- Arrow keys move through the emoji grid; Enter selects the active emoji. Within Elements overlays, Escape dismisses the owning picker before Emoji Mart consumes the key. In the nested tray picker it dismisses only that nested panel. Embedded panels retain their consumer-owned dismissal behaviour.
- The reaction tray is one toolbar Tab stop. Arrow keys move between reactions, Home moves to the first and End to the last. Enter or Space selects.
- Built-in decorative icons and visible emoji duplicates are hidden from assistive technology where an accessible label already supplies the action.

Preserve these roles and keyboard paths. Product code supplies trigger labels and does not add competing focus management.

## Interface

### EmojiPicker

| Property             | Type                                                       | Default               | Meaning                                  |
| -------------------- | ---------------------------------------------------------- | --------------------- | ---------------------------------------- |
| `defaultView`        | `"picker" \| "tray"`                                       | `"picker"`            | Chooses the automatically rendered view  |
| `trayEmojis`         | `readonly string[]`                                        | `DEFAULT_TRAY_EMOJIS` | Sets quick-reaction choices              |
| `showPickerFromTray` | `boolean`                                                  | `true`                | Adds the full-picker control to the tray |
| `onEmojiSelect`      | `(emoji: string, selection: EmojiPickerSelection) => void` | —                     | Runs the product selection operation     |
| `open`               | `boolean`                                                  | uncontrolled          | Controls the outer Popover               |
| `defaultOpen`        | `boolean`                                                  | `false`               | Sets its initial uncontrolled state      |
| `onOpenChange`       | `(open: boolean) => void`                                  | —                     | Reports outer Popover state changes      |

`pickerProps: EmojiPickerOptions` configures the full picker on the root or Panel. `EmojiPickerPanel` also forwards its native div props/ref.

### EmojiPickerContent

| Property      | Type                           | Default        | Meaning                                  |
| ------------- | ------------------------------ | -------------- | ---------------------------------------- |
| `side`        | Popover side                   | view-dependent | Overrides the placement side             |
| `align`       | `"start" \| "center" \| "end"` | view-dependent | Overrides alignment                      |
| `sideOffset`  | `number`                       | `8`            | Sets distance from the trigger           |
| `alignOffset` | `number`                       | `0`            | Offsets content along its alignment axis |

### EmojiPickerTray

| Property             | Type                      | Default      | Meaning                             |
| -------------------- | ------------------------- | ------------ | ----------------------------------- |
| `pickerOpen`         | `boolean`                 | uncontrolled | Controls the nested full picker     |
| `onPickerOpenChange` | `(open: boolean) => void` | —            | Reports nested picker state changes |

## Data loading

Emoji Mart 5.6.0 uses the bundled `@emoji-mart/data` 1.2.1 dataset and native emoji. The packaged locale dictionaries are also bundled, so changing locale does not fetch translations. No runtime data, translation or spritesheet CDN is required. Do not introduce remote data or image sets without approval.

## Picker configuration and embedded composition

`EmojiPicker.pickerProps` configures the full panel. `EmojiPickerPanel.pickerProps`
overrides those options for one panel. Elements exports `EmojiPickerOptions` and
`EmojiPickerSelection`; applications do not import engine types. Options include
locale/i18n, categories, skin tones, preview/navigation/search placement, custom
emoji/data and Emoji Mart’s other picker options. Elements owns `onEmojiSelect`
and overlay lifecycle; configure callbacks through the Elements root.

The panel uses Emoji Mart’s core custom element directly, avoiding the upstream
React wrapper’s React-18-only peer range. Elements owns mount/update/unmount for
React 18 and 19. The library bridges its colour tokens into Emoji Mart’s shadow-root styles, so the panel follows the application appearance. Search state, frequently used emoji and skin preferences follow
Emoji Mart’s existing behaviour.

The exported Panel and Tray can be embedded under `EmojiPicker` without
`EmojiPickerContent` when an existing consumer already owns its anchoring and
open/close lifecycle. That consumer retains those responsibilities; new overlays
should use Trigger/Content. Admin’s compatibility wrapper uses this exception to
preserve its two external editor triggers and full selection-object callbacks.

## Category navigation icons

Elements supplies corresponding Hugeicons for Emoji Mart’s category navigation:
Clock (frequent), Smile (people), Cat (nature), Pizza (foods), Football (activity),
Airplane (places), Bulb (objects), Heart (symbols), Flag (flags), and Star for the
standard custom category. The library converts trusted Hugeicons definitions to
Emoji Mart’s SVG interface using the shared 2px stroke and inherited colour.
Emoji Mart retains its category labels, selection and keyboard behaviour.

## Styling contract

The library owns panel and tray dimensions, responsive viewport containment, Popover chrome, spacing, emoji grid, search, category headings, active and hover states, footer, reaction buttons, focus treatment and skin-tone control.

Use `className` only to place the complete picker in its parent layout. Use `side` and `align` for supported positioning. Request a library change when a legitimate internal treatment is missing.

## Agent rules

- Import Emoji picker from `@geckolabs/elements`; keep Emoji Mart behind this interface.
- Use `picker` for inserting emoji and `tray` for reactions.
- Connect `onEmojiSelect` to the product operation.
- Start with the default tray emoji set and placement.
- Retain the library-owned panel, search, grid, footer and keyboard behaviour.
- Consult `packages/ui/docs/dependencies.md` before changing the underlying dependency or data-hosting model.
- Obtain explicit consent before adding views, props, tray sets, labels, styling or runtime data sources.

## Related components

- **Message** — owns the reaction context.
- **Reply box** — inserts emoji into message text.
- **Popover** — owns overlay positioning and dismissal.
- **Button** — provides the trigger and reaction controls.
