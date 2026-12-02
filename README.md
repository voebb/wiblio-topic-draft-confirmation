# Topic draft confirmation

A Discourse theme component offering **Save draft**, **Discard**, and
**Continue writing** when closing an unfinished new topic. Works with Foundation
and Wiblio; neither Wiblio nor zlb-community is a dependency.

Saving waits for pending autosaving and the final save. A failed save or deletion
keeps the editor content available for retry. Dismissing the dialog keeps the
editor open. Replies, edits, private messages, minimization, and browser-tab
closing retain Discourse's existing behavior.

## Installation

Install the component archive through **Admin > Appearance > Themes & components**
and attach it to each theme that should show the dialog. For local development,
run `discourse_theme watch .` in this directory, create a new component, and attach
it to the parent theme. No server restart is required.

This component has not been published to a remote repository. It must be installed
and attached separately when upgrading Wiblio from the inline implementation.
The previous initializer, modal, and translations must be removed from the parent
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
bin/qunit --qunit-path /theme-qunit --theme-name topic-draft-confirmation
```

`test/acceptance/topic-draft-confirmation-test.js` covers saving, discarding,
failure recovery, dismissal, empty topics, and preserving reply behavior.
