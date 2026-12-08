# App header

Import: `@geckolabs/elements/components/app-header`  
Status: Stable  
Source: `src/components/app-header.tsx`  
Human documentation: `apps/docs/src/pages/structure/app-header/index.tsx`

## Purpose

AppHeader is the persistent product chrome at the top of an application screen. It contains product identity, account switching, agent availability controls and the signed-in user menu.

Use Page Header below AppHeader for page titles, breadcrumbs and page-level actions. AppHeader belongs above App Sidebar and must remain consistent across product screens.

## Composition

```text
AppHeader
├── AppHeaderLogo
└── AppHeaderActions
    ├── AppHeaderAccountSwitcher
    ├── AppHeaderControls
    └── AppHeaderUserMenu
```

AppHeader owns its height, sticky position, dark surface and inline padding. Its surface uses the shared `chrome` colour token: gray-900 in the light theme and the Sidebar surface in the dark theme. AppHeader uses the shared border token and the shared `separator-inverse` token for action boundaries on its dark surface. Its Button and Toggle controls use the shared dark-surface foreground and hover roles. AppHeaderActions inserts separators between its direct children. Application code must not recreate this layout with utilities.

## Canonical header

```tsx
<AppHeader>
  <AppHeaderLogo src={logoUrl} alt="Gecko" />
  <AppHeaderActions>
    <AppHeaderAccountSwitcher label="Gecko" accounts={accounts} />
    <AppHeaderControls
      call={{ pressed: callOnline, onPressedChange: setCallOnline }}
      conversation={{
        pressed: conversationOnline,
        onPressedChange: setConversationOnline,
      }}
    />
    <AppHeaderUserMenu
      name="Liam Young"
      avatar={{ name: "Liam Young", src: avatarUrl }}
      items={userMenuItems}
    />
  </AppHeaderActions>
</AppHeader>
```

The application owns account state and switching behaviour. Supply the current account as `label`, provide the available accounts and connect each item’s callback to application state or navigation. AppHeaderAccountSwitcher does not own the selected account.

## Logo

Use `src` and `alt` for the standard image logo:

```tsx
<AppHeaderLogo src={logoUrl} alt="Gecko" />
```

Pass children only when the product needs approved custom brand content. The component ignores image properties when children are supplied.

## Account switching

```tsx
<AppHeaderAccountSwitcher
  label="Gecko"
  accounts={[
    { id: "gecko", label: "Gecko", onSelect: selectGecko },
    { id: "sandbox", label: "Sandbox org", onSelect: selectSandbox },
  ]}
/>
```

The account dropdown measures the full, unfiltered list and sizes to its longest label, with a 14rem minimum and a viewport-width cap. Its width stays unchanged while searching; newly loaded labels and font changes are remeasured. Its height is capped at 24rem or the available viewport height, whichever is smaller. Long lists scroll with the search field pinned at the top; long account labels wrap. Empty and filtered results retain the same width.

Accounts appear as radio items in a labelled “Accounts” group. Pass `selectedAccountId` matching the current account’s stable `id` to show its checkmark. Selecting the current account does not invoke switching again. Keep selection controlled by the confirmed session so a failed switch never marks the target as current. Use `kind: "action"` only for loading/retry entries that are not accounts. Supply optional `returnAction` (an `AppHeaderAccountItem`) for returning to the original account; it appears above the account group with a separator. Keep that action out of the `accounts` array. It follows the menu’s search filtering like other actions.

Use stable account identifiers. The application must keep the visible label synchronized with the current account. Search is enabled by default and may be disabled when the product does not need it.

Translate `accountsLabel` (the account-group heading), `searchPlaceholder` and
`emptyLabel` in the consuming application. English defaults remain available for
unconfigured consumers.

## Status controls

```tsx
<AppHeaderControls
  call={{ pressed: callOnline, onPressedChange: setCallOnline }}
  conversation={{
    pressed: conversationOnline,
    onPressedChange: setConversationOnline,
  }}
/>
```

Include only controls that exist in the product. Passing `true` enables an uncontrolled control with its defaults; passing an options object configures or controls it; omitting it removes the control.

Status controls expose their state through Toggle semantics and a supplementary tooltip. AppHeaderControls applies its delay directly to those tooltip triggers and relies on the application’s shared TooltipProvider.

Pass `disabled` for read-only status or while an availability request is pending. Keep `pressed` tied to application state and preserve the confirmed state on request failure.

### Existing status menus

When a product already exposes availability inside a menu, supply `menu` on the
status control. The header icon then opens the menu without changing availability.
The menu contains an Elements Dropdown Menu switch item followed by the supplied
actions. The switch stays open after activation. Application callbacks continue
to own status updates and navigation.

```tsx
<AppHeaderControls
  conversation={{
    pressed: conversationOnline,
    onPressedChange: setConversationOnline,
    "aria-label": "Conversation status",
    menu: {
      statusLabel: `Status: ${conversationOnline ? "Available" : "Unavailable"}`,
      showStatus: canUpdateAvailability,
      items: [{ id: "settings", label: "Chat settings", href: settingsUrl }],
    },
  }}
/>
```

`menu.statusLabel` supplies the translated status-row label. `menu.showStatus`
defaults to `true`; set it to `false` when the person can access the menu's links
but cannot change availability. `menu.items` uses `AppHeaderUserMenuItem[]`,
including native-link and action semantics. `menu.align` defaults to `"start"`.
Omitting `menu` preserves the existing direct-toggle behaviour.

## User menu

```tsx
<AppHeaderUserMenu
  name="Liam Young"
  avatar={{ name: "Liam Young", src: avatarUrl }}
  items={[
    { id: "settings", label: "User settings", onSelect: openSettings },
    {
      id: "logout",
      label: "Logout",
      variant: "destructive",
      separatorBefore: true,
      onSelect: logOut,
    },
  ]}
/>
```

User menu items may supply `href` and `target` for native links; use `onSelect` for actions or supplementary tracking. External links opened in a new tab receive `noopener noreferrer`. Set an item’s `unread` flag to show its notification dot and accessible “New updates” label. Set `unread` on AppHeaderUserMenu to show the avatar notification and announce it on the trigger. Set `unread` to `false` once the updates have been read.

Every menu item requires a stable identifier. Use separators to express genuine groups and reserve the destructive treatment for destructive actions such as logout.

For translated user menus, pass `aria-label` for the ordinary trigger name and
`unreadAriaLabel` for the complete trigger name when updates are unread. Pass
`unreadLabel` for the update announcement in the avatar and unread menu items.
An item's own `unreadLabel` overrides the shared announcement. Omitting these
properties preserves the English defaults; application code owns translation
and locale changes.

## Interface

### AppHeader

| Property    | Type        | Default | Meaning                              |
| ----------- | ----------- | ------- | ------------------------------------ |
| `children`  | `ReactNode` | —       | Composes the logo and action regions |
| `className` | `string`    | —       | Adds classes to the root header      |

AppHeader accepts native `header` properties.

### AppHeaderLogo

| Property   | Type        | Default   | Meaning                                  |
| ---------- | ----------- | --------- | ---------------------------------------- |
| `src`      | `string`    | —         | Supplies the logo image URL              |
| `alt`      | `string`    | `"Gecko"` | Supplies the image’s accessible name     |
| `children` | `ReactNode` | —         | Replaces the image with approved content |

AppHeaderLogo accepts native image properties when it renders an image.

AppHeaderLogo renders the supplied image unchanged. Do not invert, recolour,
filter or otherwise alter the logo; choose the intended source asset for the
header surface.

### AppHeaderActions

| Property    | Type        | Default | Meaning                               |
| ----------- | ----------- | ------- | ------------------------------------- |
| `children`  | `ReactNode` | —       | Supplies trailing action groups       |
| `className` | `string`    | —       | Adds classes to the actions container |

AppHeaderActions accepts native `div` properties.

### AppHeaderAccountSwitcher

| Property            | Type                           | Default                | Meaning                                      |
| ------------------- | ------------------------------ | ---------------------- | -------------------------------------------- |
| `label`             | `ReactNode`                    | —                      | Displays the application’s current account   |
| `accounts`          | `AppHeaderAccountItem[]`       | —                      | Supplies accounts and application callbacks  |
| `searchable`        | `boolean`                      | `true`                 | Shows account search                         |
| `searchPlaceholder` | `string`                       | `"Search accounts..."` | Labels account search                        |
| `accountsLabel`     | `string`                       | `"Accounts"`           | Translates the account-group heading         |
| `emptyLabel`        | `ReactNode`                    | `"No accounts found."` | Labels an empty account search               |
| `align`             | `"start" \| "center" \| "end"` | `"end"`                | Aligns the menu with its trigger             |
| `className`         | `string`                       | —                      | Adds classes to the account-switcher trigger |

Each account item accepts `id`, `label`, `onSelect` and `disabled`. Application code owns account selection and synchronization.

### AppHeaderControls

| Property       | Type                                     | Default | Meaning                                  |
| -------------- | ---------------------------------------- | ------- | ---------------------------------------- |
| `call`         | `boolean \| AppHeaderStatusControlProps` | —       | Configures the call availability control |
| `conversation` | `boolean \| AppHeaderStatusControlProps` | —       | Configures conversation availability     |
| `delay`        | `number`                                 | `300`   | Sets the tooltip opening delay           |
| `className`    | `string`                                 | —       | Adds classes to the controls container   |

### AppHeaderStatusControlProps

| Property          | Type                                                                                                                              | Default     | Meaning                                                                 |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------- | ----------- | ----------------------------------------------------------------------- |
| `pressed`         | `boolean`                                                                                                                         | —           | Controls availability                                                   |
| `disabled`        | `boolean`                                                                                                                         | `false`     | Prevents changes for read-only or pending status                        |
| `defaultPressed`  | `boolean`                                                                                                                         | `true`      | Sets initial uncontrolled availability                                  |
| `onPressedChange` | `(pressed: boolean) => void`                                                                                                      | —           | Runs when availability changes                                          |
| `onlineLabel`     | `string`                                                                                                                          | `"Online"`  | Labels the available state                                              |
| `offlineLabel`    | `string`                                                                                                                          | `"Offline"` | Labels the unavailable state                                            |
| `tooltipLabel`    | `string`                                                                                                                          | —           | Names the status in its tooltip                                         |
| `aria-label`      | `string`                                                                                                                          | —           | Overrides the toggle’s accessible name                                  |
| `menu`            | `{ statusLabel: ReactNode; showStatus?: boolean; items: readonly AppHeaderUserMenuItem[]; align?: "start" \| "center" \| "end" }` | —           | Opens the existing status-and-actions menu instead of directly toggling |

### AppHeaderUserMenu

| Property          | Type                              | Default       | Meaning                                                                |
| ----------------- | --------------------------------- | ------------- | ---------------------------------------------------------------------- |
| `unread`          | `boolean`                         | `false`       | Shows the avatar notification and announces new updates on the trigger |
| `unreadLabel`     | `string`                          | —             | Translates avatar and menu-item update announcements                   |
| `unreadAriaLabel` | `string`                          | —             | Supplies the complete translated trigger name when unread              |
| `name`            | `ReactNode`                       | —             | Displays the signed-in person                                          |
| `avatar`          | `{ name?: string; src?: string; fallbackColor?: string }` | —             | Supplies avatar identity and image                                     |
| `items`           | `AppHeaderUserMenuItem[]`         | —             | Supplies menu actions with stable IDs                                  |
| `align`           | `"start" \| "center" \| "end"`    | `"end"`       | Aligns the menu with its trigger                                       |
| `open`            | `boolean`                         | —             | Controls the menu’s open state                                         |
| `onOpenChange`    | `(open: boolean) => void`         | —             | Runs when the open state changes                                       |
| `aria-label`      | `string`                          | `"User menu"` | Supplies the trigger’s accessible name                                 |
| `className`       | `string`                          | —             | Adds classes to the user-menu trigger                                  |

Each user menu item requires `id` and `label`, and accepts `href`, `target`, `onSelect`, `unread`, `unreadLabel`, `variant`, `disabled` and `separatorBefore`. Item `unread` delegates to [Dropdown menu](dropdown-menu.md); the header does not render its own item indicator.

## Accessibility

- Keep the semantic `header` element supplied by AppHeader.
- Give the logo an accurate accessible name.
- Keep the current account visible in the account-switcher trigger.
- Preserve Toggle state semantics for availability controls.
- Preserve Dropdown Menu keyboard navigation, focus management and dismissal.
- Use stable, descriptive labels for account and user-menu actions.
- Keep page titles, breadcrumbs and page-level actions in Page Header.

## Agent rules

1. Import every App header part from `@geckolabs/elements/components/app-header`.
2. Use one AppHeader as the top-level product chrome.
3. Compose AppHeaderLogo and AppHeaderActions as its direct regions.
4. Let AppHeaderActions insert separators; do not add manual separators.
5. Keep account selection and switching in application state.
6. Supply the current account as the account-switcher label.
7. Include only status controls required by the product.
8. Use controlled status state when availability belongs to application data.
9. Give every user-menu item a stable identifier.
10. Keep page titles, breadcrumbs and page actions out of AppHeader.
11. Preserve the dark chrome, height, spacing and component-owned trigger styling.
12. Do not import or assemble the underlying Button, Toggle, Tooltip or Dropdown Menu primitives for this structure.

## Related

- **App Sidebar** — application navigation below AppHeader.
- **Page Header** — page identity, breadcrumbs and actions.
- **Dropdown menu** — account and user menus.
- **Toggle** — availability state controls.
- **Tooltip** — supplementary status detail.

The user-menu avatar accepts `fallbackColor` for the saved profile colour, using
Avatar’s validation and automatic foreground contrast. Omit it for the neutral
fallback. This does not change menu state, badges or photograph rendering.
