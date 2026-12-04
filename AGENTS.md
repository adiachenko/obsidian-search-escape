# Obsidian Search Escape

- Keep the plugin buildless and zero-dependency: plain CommonJS `main.js` and `manifest.json` only, compatible with desktop and mobile Obsidian.
- Keep the `window` `keydown` listener in `{ capture: true }`. Obsidian registers `app.keymap` on `window` in capture phase at startup, so registering ours in capture phase afterwards runs after modals, menus, and suggestion popovers set `event.defaultPrevented`, and before CodeMirror prevents default on `Escape` in the editor.
