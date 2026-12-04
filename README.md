# Obsidian Search Escape

A minimal, zero-dependency Obsidian plugin that returns the sidebar from Search back to File Explorer when you press `Escape`.

## Behavior

When the Search tab is active in the same sidebar tab group as File Explorer, pressing `Escape` (either inside the Search view or while back in a note):

1. Switches the sidebar tab back to File Explorer.
2. Keeps or restores keyboard focus in your most recent note.

Built-in `Escape` handlers (modals, menus, search suggestion popovers, and in-file `Cmd+F` search) still run first and are left untouched.

## Installation

No build step is required.

1. Copy `main.js` and `manifest.json` into `<your-vault>/.obsidian/plugins/search-escape/`.
2. In Obsidian, disable **Restricted mode** under **Settings → Community plugins** and enable **Search Escape**.

## Maintenance

See the header comment in [`main.js`](main.js) for implementation and event-order notes.
