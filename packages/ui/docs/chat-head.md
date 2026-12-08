# Chat head

Import: `@geckolabs/elements/components/chat-head`  
Status: Stable  
Source: `src/components/chat-head.tsx`  
Human documentation: `apps/docs/src/pages/chat-head/index.tsx`

## Purpose

One Chat head is one selectable conversation item in the Inbox. It displays that conversation's identity, latest-message preview, relative time, presence, unread state, selection treatment and conversation controls.

Compose multiple Chat heads inside a native `ul` or `ol` to form a conversation list. The parent owns the collection, order, selected conversation ID, fetching, filtering, sorting, scrolling and pagination. Chat head does not render or control a list.

Use Message and Message scroller for the selected conversation's contents. Do not use Chat head as app navigation, a profile card, a message or a floating chat launcher.

## Canonical application usage

```tsx
<ul aria-label="Conversations" className="space-y-px">
  <ChatHead
    item={conversation}
    selected={selectedConversationId === conversation.id}
    onSelect={(item) => setSelectedConversationId(item.id)}
    onCloseConversation={closeConversation}
    onReopenConversation={reopenConversation}
    onDeleteConversation={requestConversationDeletion}
  />
</ul>
```

Chat head renders one `li`. Its selection target and conversation controls are sibling native buttons; interactive controls are never nested. Its forwarded ref points to that `li`.

## List composition

```tsx
<ul aria-label="Conversations" className="space-y-px">
  {conversations.map((conversation) => (
    <ChatHead
      key={conversation.id}
      item={conversation}
      selected={selectedConversationId === conversation.id}
      onSelect={(item) => setSelectedConversationId(item.id)}
      onCloseConversation={closeConversation}
      onReopenConversation={reopenConversation}
      onDeleteConversation={requestConversationDeletion}
    />
  ))}
</ul>
```

Use a stable application or database ID as the React key. Render the parent's items in their supplied order. Keep scrolling, infinite-loading sentinels and empty/error presentation outside the individual Chat head. Do not create a list inside every row or add another list component just to render these items.

For application adapters, an existing conversation-item component may retain its participant, typing and action hooks, then render one Chat head. Keep domain subscriptions, routing and requests out of Elements.

## Item data

```ts
type ChatHeadItem = {
  id: string;
  name: string;
  messageSnippet: string;
  timestamp: Date;
  avatarSrc?: string;
  presence?: "online" | "unavailable" | "offline";
  lastMessageSender?: "contact" | "agent";
  state?: "open" | "closed";
  unread?: boolean;
};
```

Supply a valid `Date` for `timestamp` and a plain-text preview for `messageSnippet`. Omit `avatarSrc` when no image is available; Avatar derives the fallback from `name`. Omit `presence` when the person's presence is unknown.

## Selection and keyboard behaviour

The parent supplies `selected` for this row. `onSelect` receives this row's complete item; the parent updates its selected ID or navigates to the conversation. Chat head does not update selection internally.

- `Tab` moves through the selection button and its conversation controls in native order.
- `Enter` and `Space` activate the focused native button.
- `aria-current` identifies the selected conversation.
- Hover and keyboard focus expose the same actions.
- After the final control, native Tab order continues into the next item or leaves the list.

Collection-wide arrow-key navigation, Home/End shortcuts and focus recovery after removal belong to the parent list. An individual Chat head does not inspect siblings, register other rows or intercept those keys. Native `li` keyboard handlers remain available for parent composition.

## Message preview

| `lastMessageSender` | Meaning                                | Display                  |
| ------------------- | -------------------------------------- | ------------------------ |
| `"contact"`         | The contact sent the latest message    | Preview without a prefix |
| `"agent"`           | The Inbox user sent the latest message | Adds `You:`              |

`"contact"` is the default. Supply the preview without a `You:` prefix. For named senders or formatted previews, pass `previewContent` containing non-interactive inline content. It replaces the complete preview, including its prefix. Sanitize untrusted HTML in the application and exclude links, buttons and other interactive elements because the preview is inside the selection button. The application still prepares email subjects, attachment/deleted-message fallbacks and Markdown previews.

## Presence and unread state

Approved presence values are `"online"`, `"unavailable"` and `"offline"`. An omitted value means unknown and renders no indicator; do not convert unknown to offline.

Set `unread: true` while this conversation contains unread activity. The product owns unread and presence state; Chat head does not infer either from timestamps or selection. Avatar owns the approved indicators and neutral fallback styling.

## Conversation state and controls

| `item.state` | Meaning               | Controls shown on hover or focus |
| ------------ | --------------------- | -------------------------------- |
| `"open"`     | Active conversation   | Close                            |
| `"closed"`   | Finished conversation | Re-open and Delete               |

`"open"` is the default. Elements owns the controls' appearance, placement, tooltips, accessible names and state mapping. The timestamp yields to the controls. Delete uses Button's `outline-destructive` treatment.

Connect the three action callbacks to application behaviour. Each receives this row's item. Controls remain visible according to state even without a callback; production applications must connect them. Omitting a callback does not disable or hide an action.

Callbacks report intent. The application owns confirmation, persistence, permissions, error feedback and changes to the controlled item or list. Set `actionProps.close`, `.reopen` or `.delete` with `disabled` and/or `loading` to represent the owning application's restrictions and pending state. Elements blocks disabled/loading actions, retains keyboard focus so their tooltip remains available, and displays Button's native loading treatment. Disabled explanations can be supplied through the corresponding label override. Do not bypass application restrictions by directly wiring an unavailable action.

Elements does not infer pending state from a returned promise. The Admin shared wrapper retains the existing protected-action hook and forwards its pending state; applications outside Admin must provide their own action lifecycle.

When removing a conversation invalidates the current selection, the parent selects another conversation or clears selection and restores focus to an appropriate remaining control.

## Relative time

Each Chat head converts `timestamp` into the approved abbreviated form: `now`, `12m`, `3h`, `2d`, `4w` or `1y`. Relative time refreshes every minute. The semantic `time` element retains the original timestamp and a full-date title. Invalid timestamps are omitted rather than crashing the row or displaying an invented date.

## Loading, empty and error states

The parent conversation surface owns collection loading, empty and error states. Retain known rows during refresh and use bounded Skeleton for unknown content. Use Empty for confirmed empty results and Alert for load failures.

Set `identityLoading` while this row's participant identity is unknown. Elements renders bounded Avatar/name Skeletons and exposes `aria-busy`; known message and timestamp content remains visible. `labels.loadingIdentity` supplies the selection button's loading identity text. It does not disable selection or replace parent-owned collection loading.

Do not add collection loading, empty, error, filtering, sorting or pagination properties to Chat head without explicit consent.

## Typing

Pass translated `typingText` only while a participant or agent is actively composing. It takes precedence over both `previewContent` and `item.messageSnippet`. Elements renders it with MarkerContent shimmer, which stops under reduced-motion preferences. Clear the value when typing ends so the latest-message preview returns. Subscription timing and which participant's typing takes precedence remain application-owned.

The inline Marker is phrasing content inside the selection button. It does not create a separate live region for every row or steal focus when typing changes.

## Translated labels

Pass a partial `labels` object to override the English defaults: `close`, `reopen`, `delete`, `you`, `now`, `unread`, `online`, `unavailable`, `offline` and `loadingIdentity`. The first three label both the control and its tooltip. `you` includes its separator/spacing (`"You: "` by default); it applies only to the built-in agent preview. Full timestamps use the browser's locale. The Admin wrapper resolves its shared defaults from the current English/Spanish resources and preserves caller overrides.

## Interface

| Property               | Type                           | Default          | Meaning                                                      |
| ---------------------- | ------------------------------ | ---------------- | ------------------------------------------------------------ |
| `item`                 | `ChatHeadItem`                 | required         | One conversation to render                                   |
| `selected`             | `boolean`                      | `false`          | Whether this conversation is current                         |
| `previewContent`       | `ReactNode`                    | none             | Non-interactive inline preview replacing the default preview |
| `typingText`           | `string`                       | none             | Active typing text, taking precedence over the preview       |
| `identityLoading`      | `boolean`                      | `false`          | Shows bounded identity Skeletons                             |
| `labels`               | `Partial<ChatHeadLabels>`      | English defaults | Translated labels and disabled-action explanations           |
| `actionProps`          | `ChatHeadActionProps`          | none             | Per-action `disabled` and `loading` states                   |
| `onSelect`             | `(item: ChatHeadItem) => void` | required         | Reports selection of this conversation                       |
| `onCloseConversation`  | `(item: ChatHeadItem) => void` | none             | Close intent for an open conversation                        |
| `onReopenConversation` | `(item: ChatHeadItem) => void` | none             | Reopen intent for a closed conversation                      |
| `onDeleteConversation` | `(item: ChatHeadItem) => void` | none             | Delete intent for a closed conversation                      |

Chat head accepts native `li` properties except `children` and the native DOM `onSelect` event. Its domain `onSelect` exclusively reports conversation selection. Internal content is library-owned.

### Change from the former list interface

`items` and `selectedId` are removed. Map the collection in the parent and pass `item` and `selected` to each Chat head. Root native attributes and refs now target one `li`, not a `ul`. List labels/refs/keyboard collection handlers belong on the parent list. Existing item fields and action callback payloads are unchanged.

## Styling and accessibility

Elements owns row spacing, typography, truncation, active/hover surfaces, Avatar size, timestamps, controls and focus treatment. Use `className` only for surrounding layout. Keep list spacing on the parent; the documented composition uses `space-y-px`.

The selection button announces the visible identity, preview, time, unread state and presence. Its Avatar is decorative to avoid repeating identity. Icon-only actions have accessible names and tooltips. Row/action transitions respect reduced motion.

Agents must obtain explicit user consent before changing item fields, states, presence values, controls, behaviours, visual variants or styling.

## Related components

- **Message / Message scroller** — content of the selected conversation.
- **Avatar** — identity outside the conversation row.
- **Marker** — conversation status and active typing shimmer.
- **Skeleton / Empty / Alert** — parent-owned loading, empty and error states.
