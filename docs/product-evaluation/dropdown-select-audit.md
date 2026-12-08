# Dropdown and select implementation audit

Source snapshot: 27 October 2026. Gecko Admin HEAD `197114b7c`; Gecko-Web HEAD `03dff6ae5`. Local checkout contents, including local changes, were inspected. This is a source audit, not confirmation of what is deployed.

## Finding and counting method

**9 core dropdown/select implementation families: 5 form-select families and 4 dropdown-menu families.** Gecko-Web uses 6 core families; Gecko Admin uses 4; native HTML select is shared, so the combined total is 9 rather than 10. Excluding the Elements menu currently integrated in the Admin shell leaves **8 older-stack families**.

A family means a distinct implementation that owns the interaction, not each usage, option template, CSS class, prop combination or package file. Native select through React Bootstrap remains a native select. React Select async/creatable modes belong to one family. Angular UI Bootstrap and jQuery Bootstrap are separate JavaScript implementations. Dropdown action menus and form-value selection are reported separately.

**At least 10 named custom or substantially composed controls** are documented below. These overlap the 9 families and must not be added to that total. They are an evidenced shortlist of independent component/feature implementations, not an exhaustive count of all variants or appearances.

Two additional specialist selection families are confirmed: telephone-country selection and public-form mobile modal selection. Including these gives **11 selection/menu families within that broader scope**. Address/location suggestions are listed separately and not included in either headline.

## Core inventory

| # | Family | Application | Source and role |
|---|---|---|---|
| 1 | Native HTML select | Both | [Repeatable fields](</Users/liamyoung/Repos/Gecko-Web/web/components/gecko-repeatable-field/gecko-repeatable-field.html:27>); [React Bootstrap native select wrapper](</Users/liamyoung/Repos/Gecko-Admin-Web-App/App/src/Components/Ui/Form/Fields/index.jsx:184>). Browser-owned option popup; counted once across both apps. |
| 2 | Chosen | Gecko-Web | [Standard dropdown field](</Users/liamyoung/Repos/Gecko-Web/web/components/gecko-field/fields/dropdown.html:8>); [Page size](</Users/liamyoung/Repos/Gecko-Web/web/components/gecko-pagination/gecko-pagination.html:28>); [Public form branch](</Users/liamyoung/Repos/Gecko-Web/web/public/views/_fields/select.html:1>). Searchable single/multiple selects. |
| 3 | Angular UI Select | Gecko-Web | [Async single](</Users/liamyoung/Repos/Gecko-Web/web/components/gecko-field/fields/dropdown_async.html:8>); [Async multiple](</Users/liamyoung/Repos/Gecko-Web/web/components/gecko-field/fields/multi_async.html:7>); [Creatable tags](</Users/liamyoung/Repos/Gecko-Web/web/components/gecko-field/fields/tagger.html:8>). One family, several behaviours. |
| 4 | Selectize | Gecko-Web | [Multi-value field](</Users/liamyoung/Repos/Gecko-Web/web/components/gecko-field/fields/multi.html:15>); [Creatable condition values](</Users/liamyoung/Repos/Gecko-Web/web/components/gecko-search-conditions/gecko-search-conditions.html:160>). Separate Angular adapter and plugin. |
| 5 | React Select | Gecko Admin | [AdvancedSelect](</Users/liamyoung/Repos/Gecko-Admin-Web-App/App/src/Components/Ui/Form/Fields/AdvancedSelect/index.jsx:1>) and [CreatableSelect](</Users/liamyoung/Repos/Gecko-Admin-Web-App/App/src/Components/Ui/Form/Fields/CreatableSelect/index.jsx:1>). Synchronous, async, creatable and async-creatable variants; single/multi configuration. [New-message consumer](</Users/liamyoung/Repos/Gecko-Admin-Web-App/App/src/Modules/Conversations/Components/NewMessageDrawer/Helpers/index.tsx:47>). |
| 6 | Angular UI Bootstrap dropdown | Gecko-Web | [Shared wrapper](</Users/liamyoung/Repos/Gecko-Web/web/components/gecko-dropdown/gecko-dropdown.html:1>); [Table consumer](</Users/liamyoung/Repos/Gecko-Web/web/components/gecko-table/gecko-table.html:228>). Angular dropdown directives own open/close behaviour. |
| 7 | jQuery Bootstrap dropdown | Gecko-Web | [Add-condition menu](</Users/liamyoung/Repos/Gecko-Web/web/components/gecko-search-conditions/gecko-search-conditions-add-btn.html:2>). Uses data-toggle="dropdown", a separate JavaScript implementation from Angular UI Bootstrap despite shared CSS names. |
| 8 | React Bootstrap dropdown | Gecko Admin | [Shared Dropdown wrapper](</Users/liamyoung/Repos/Gecko-Admin-Web-App/App/src/Components/Ui/Dropdown/index.jsx:1>); [Button dropdown composition](</Users/liamyoung/Repos/Gecko-Admin-Web-App/App/src/Components/Ui/Buttons/index.jsx:209>); [Direct feature composition](</Users/liamyoung/Repos/Gecko-Admin-Web-App/App/src/Modules/Conversations/Components/ReplyBox/ChannelSwitcher/index.tsx:1>). |
| 9 | Elements dropdown menu / Base UI | Gecko Admin current shell | [Account-switcher consumer](</Users/liamyoung/Repos/Gecko-Admin-Web-App/App/src/Components/AccountSwitcher/index.jsx:155>); [User menu consumer](</Users/liamyoung/Repos/Gecko-Admin-Web-App/App/src/Components/UserControl/index.jsx:184>); [Header composition](</Users/liamyoung/Repos/Gecko-Admin-Web-App/Elements/src/components/app-header.tsx:177>); [Base UI implementation](</Users/liamyoung/Repos/Gecko-Admin-Web-App/Elements/src/components/dropdown-menu.tsx:10>). Count only the wired-in menu, not unused library Select/Combobox exports. |

## Custom and composed controls

| Application | Control | Custom behaviour / underlying family | Evidence |
|---|---|---|---|
| Gecko-Web | Tiered/cascading selector | UI Select; dependent levels, async refresh | [Implementation](</Users/liamyoung/Repos/Gecko-Web/web/components/tiered-select/tiered-select.html:1>); [Consumer](</Users/liamyoung/Repos/Gecko-Web/web/modules/dashboards/views/view.html:84>) |
| Gecko-Web | Checkbox filter dropdown | Angular Bootstrap; search, multi-selection, all/any and select-all | [Implementation](</Users/liamyoung/Repos/Gecko-Web/web/components/filter-dropdown/filter-dropdown.html:1>); [Consumer](</Users/liamyoung/Repos/Gecko-Web/web/components/gecko-card-table/gecko-card-table.html:17>) |
| Gecko-Web | Nested workflow filters | Angular Bootstrap; category submenus, search and checkboxes | [Implementation](</Users/liamyoung/Repos/Gecko-Web/web/components/gecko-workflow/gecko-workflow.html:12>); [Consumer](</Users/liamyoung/Repos/Gecko-Web/web/modules/chat_workflows/views/index.html:12>) |
| Gecko-Web | gecko-dropdown actions | Angular Bootstrap; custom headings, conditional items and callbacks | [Implementation](</Users/liamyoung/Repos/Gecko-Web/web/components/gecko-dropdown/gecko-dropdown.html:1>); [Consumer](</Users/liamyoung/Repos/Gecko-Web/web/components/gecko-table/gecko-table.html:228>) |
| Gecko Admin | Paginated event/session/time select | React Select; own search/pagination state and Load more menu content | [Custom menu](</Users/liamyoung/Repos/Gecko-Admin-Web-App/App/src/Components/Ui/EventSessionTimePicker/Components/PaginatedEventSelect/index.tsx:49>); [Consumer](</Users/liamyoung/Repos/Gecko-Admin-Web-App/App/src/Components/Ui/EventSessionTimePicker/index.tsx:332>) |
| Gecko Admin | Conversation assignment picker | React Bootstrap; custom search, assigned/agent/team groups and toggle selection | [Custom menu](</Users/liamyoung/Repos/Gecko-Admin-Web-App/App/src/Modules/Conversations/Components/AssignedParticipants/Components/AssignmentDropdownMenu/index.tsx:24>); [Consumer](</Users/liamyoung/Repos/Gecko-Admin-Web-App/App/src/Modules/Conversations/Components/AssignedParticipants/index.tsx:287>) |
| Gecko Admin | Channel switcher | React Bootstrap; grouped channels, filtering and channel-dependent actions | [Implementation](</Users/liamyoung/Repos/Gecko-Admin-Web-App/App/src/Modules/Conversations/Components/ReplyBox/ChannelSwitcher/index.tsx:1>); [Consumer](</Users/liamyoung/Repos/Gecko-Admin-Web-App/App/src/Components/WysiwygInline/Header/index.tsx:27>) |
| Gecko Admin | Conversation segment selector | React Bootstrap; selected caption, assignment group and URL-backed selection | [Implementation](</Users/liamyoung/Repos/Gecko-Admin-Web-App/App/src/Modules/Conversations/Components/ConversationsHeader/Components/SegmentFilter/index.tsx:1>); [Consumer](</Users/liamyoung/Repos/Gecko-Admin-Web-App/App/src/Modules/Conversations/Components/ConversationsHeader/index.tsx:33>) |
| Gecko Admin | Saved reply picker | React Bootstrap; search, grouped/pinned replies and editor insertion | [Implementation](</Users/liamyoung/Repos/Gecko-Admin-Web-App/App/src/Modules/Conversations/Components/ReplyBox/Footer/SavedRepliesButton/index.tsx:1>); [Consumer](</Users/liamyoung/Repos/Gecko-Admin-Web-App/App/src/Components/WysiwygInline/Footer/index.tsx:93>) |
| Gecko Admin | Saved conversation filter picker | React Bootstrap; search, selection and per-item pin/edit/delete controls | [Implementation](</Users/liamyoung/Repos/Gecko-Admin-Web-App/App/src/Modules/Conversations/Components/CustomFilterList/index.tsx:232>); [Consumer](</Users/liamyoung/Repos/Gecko-Admin-Web-App/App/src/Modules/Conversations/Components/NavBar/index.tsx:298>) |

Further variants within the families include synchronous/async single and multi-selects, creatable tags, label creation and custom option renderers. For example, Admin has separate label-selector compositions for the shared field system and the conversation panel: [Shared label creation](</Users/liamyoung/Repos/Gecko-Admin-Web-App/App/src/Components/Ui/Form/Fields/CreatableSelect/Components/LabelSelector/index.tsx:1>) and [Conversation label selection](</Users/liamyoung/Repos/Gecko-Admin-Web-App/App/src/Modules/Conversations/Components/MetaPanel/ConversationLabels/LabelSelector/index.tsx:1>). Neither is a new underlying select engine.

## Specialist controls and exclusions

- Telephone country picker: [Legacy phone field](</Users/liamyoung/Repos/Gecko-Web/web/components/gecko-field/fields/tel.html:12>); [Country-list integration](</Users/liamyoung/Repos/Gecko-Web/web/public/js/components/accessibility/accessibility.js:292>). Uses intl-tel-input through the international-phone-number integration. Counted as one specialist family.
- Custom public-form mobile selector: [Template branch](</Users/liamyoung/Repos/Gecko-Web/web/public/views/_fields/select.html:29>); [Mobile gate and modal controller](</Users/liamyoung/Repos/Gecko-Web/web/public/js/components/mobile-dropdown-field/mobile-dropdown-field.js:33>). Own radio/checkbox selection in a modal; one specialist family. Included to make the repository inventory complete, without extending desktop application requirements.
- Address autocomplete: [pca.Address integration](</Users/liamyoung/Repos/Gecko-Web/web/components/gecko-address/gecko-address.js:147>). Separate specialist suggestion system, conditional on configuration; excluded from core select/menu count.
- Google Places location suggestions: [SearchBox integration](</Users/liamyoung/Repos/Gecko-Web/web/components/gecko-map-field/gecko-map-field.js:145>). Excluded from core select/menu count.
- The generic legacy [Custom autocomplete template](</Users/liamyoung/Repos/Gecko-Web/web/components/gecko-field/fields/autocomplete.html:14>) exists, but no current registration/consumer was found. Do not count it as confirmed active.
- Exclude calendar/date/time pickers, colour and emoji pickers, command-palette dialogs, third-party editor internals, vendored demos, tests and unused Elements exports as separate dropdown types. Date/time raw select elements remain native controls, not new families.

## What this demonstrates

The source supports **fragmented implementation ownership**: overlapping selection and menu needs depend on several libraries, adapters, templates, styles and feature-specific interaction code. A keyboard, loading-state, positioning or option-rendering change cannot be assumed to propagate across them.

Some reuse already exists: Gecko-Web has gecko-field/gecko-dropdown, and Admin has Fields/AdvancedSelect/CreatableSelect/Dropdown. The issue is that reuse stops at these boundaries. It would be inaccurate to claim there are no shared components at all.

Some variants legitimately serve different needs. A single-select, a multi-select and an action menu should not necessarily behave identically. A central library can offer a coherent set of approved primitives and compositions for those needs. The case for it is multiple independently maintained solutions to overlapping needs, not that all controls must become one widget.

Existing appearance-alignment styles also mean that different engines do not prove every instance looks visibly different. No rendered UI comparison, accessibility audit or defect testing was performed. This audit establishes source diversity and maintenance boundaries; visual inconsistency needs screenshots/runtime evidence.

Suggested evaluation wording:

> Across the two applications, even dropdowns and selects span eight older implementation families, with the new Elements menu bringing the current checkout to nine. There are also at least ten custom or feature-specific compositions with separately maintained interaction logic. Shared components exist within parts of the product, but there is no single component contract governing the whole experience.

## Verification

Read-only source searches and implementation/consumer tracing were performed in both repositories. No application code, dependencies, API or configuration were changed, and no application tests or browsers were run. Counts refer to implementation families, not screens, rendered instances or visual styles. Production deployment status was not checked.
