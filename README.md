# Wiblio Topic Draft Confirmation

A Discourse theme component offering **Save draft**, **Discard**, and
**Continue writing** when closing an unfinished new topic. Works with Foundation
and the Wiblio theme, with or without the Wiblio Community plugin.

Saving waits for pending autosaving and the final save. A failed save or deletion
keeps the editor content available for retry. Dismissing the dialog keeps the
editor open. Replies, edits, private messages, minimization, and browser-tab
closing retain Discourse's existing behavior.

## Installation

Install from the [Git repository](https://github.com/voebb/wiblio-topic-draft-confirmation)
or upload the component archive through **Admin > Appearance > Themes & components**.
Attach it to each theme that should show the dialog. For local development,
run `discourse_theme watch .` in this directory and select the component to sync.
No server restart is required.

When upgrading Wiblio from the inline implementation, check that the component
is included. Remove the old initializer, modal, and translations from the parent
theme to avoid registering the behavior twice.

## Development

The pre-initializer extends the composer service before its first lookup. It uses
Discourse's draft persistence and standard modal/button components, with no custom
colors, CSS, or Wiblio design tokens. English and German translations ship in
`locales/`. The change remains limited to unfinished new topics.

`_saveDraft`, `_saveDraftPromise`, and `_saveDraftDebounce` are internal composer
APIs. Check compatibility after core updates, particularly save failures, pending
autosaves, discard failures, and dismissing the dialog. The component does not
introduce a new storage or permission mechanism.

Install development dependencies with `pnpm install`, then run `pnpm lint`.
After importing the component into a local Discourse instance, run its browser
tests from the Discourse root:

```sh
bin/qunit --qunit-path /theme-qunit --theme-name wiblio-topic-draft-confirmation
```

`test/acceptance/topic-draft-confirmation-test.js` covers saving, discarding,
failure recovery, dismissal, empty topics, and preserving reply behavior.
