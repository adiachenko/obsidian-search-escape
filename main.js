/*
 * Search Escape — Obsidian plugin
 *
 * Requirements:
 * - When the Search tab is visible in the same sidebar tab group as File
 *   Explorer, pressing Escape switches the sidebar back to File Explorer and
 *   restores focus to the most recent main-area note.
 * - Works both while focus is inside the Search view (e.g. right after
 *   Cmd+Shift+F) and after focus has moved back into a note while the sidebar
 *   is still left on Search.
 * - Never intercepts Escape already handled by Obsidian modals, menus,
 *   suggestion popovers, in-file search, or Vim mode, and ignores form inputs
 *   outside the Search view.
 * - Stay zero-dependency and buildless: plain CommonJS `main.js` +
 *   `manifest.json` only, compatible with both desktop and mobile Obsidian.
 *
 * Maintenance notes:
 * - Obsidian attaches its keymap listener on `window` in the capture phase at
 *   startup. Registering our `window` keydown listener in the capture phase
 *   afterwards means we run after Obsidian's keymap scopes (respecting
 *   `event.defaultPrevented` for modals, menus, and suggestion popovers) but
 *   before CodeMirror's target-phase Escape handler prevents default.
 * - Relies on `leaf.parent` matching between the Search and File Explorer
 *   leaves and on Obsidian's `HTMLElement.prototype.isShown()` helper.
 */

const { Plugin } = require("obsidian");

class SearchEscapePlugin extends Plugin {
  onload() {
    this.registerDomEvent(
      window,
      "keydown",
      (event) => {
        if (!this.shouldReturnToFiles(event)) return;

        event.preventDefault();
        void this.returnToFiles();
      },
      { capture: true }
    );
  }

  shouldReturnToFiles(event) {
    if (event.key !== "Escape" || event.defaultPrevented || event.isComposing) {
      return false;
    }

    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
      return false;
    }

    const searchLeaf = this.getVisibleSidebarSearchLeaf();
    if (!searchLeaf) return false;

    return this.isEligibleTarget(searchLeaf, event.target);
  }

  getVisibleSidebarSearchLeaf() {
    const { workspace } = this.app;
    if (workspace.leftSplit?.collapsed) return null;

    const fileExplorerLeaf = workspace.getLeavesOfType("file-explorer")[0];
    if (!fileExplorerLeaf) return null;

    return (
      workspace
        .getLeavesOfType("search")
        .find(
          (leaf) =>
            leaf.parent === fileExplorerLeaf.parent &&
            leaf.containerEl.isShown()
        ) ?? null
    );
  }

  isEligibleTarget(searchLeaf, target) {
    if (!(target instanceof Element)) return true;
    if (searchLeaf.containerEl.contains(target)) return true;
    if (target === document.body) return true;

    const mainLeafEl = target.closest(".workspace-split.mod-root .workspace-leaf");
    if (!mainLeafEl) return false;
    if (target.closest("input, textarea, select")) return false;
    if (mainLeafEl.querySelector(".document-search-input")?.isShown()) return false;
    if (this.app.vault.getConfig("vimMode") && target.closest(".cm-editor")) return false;

    return true;
  }

  async returnToFiles() {
    const { workspace } = this.app;
    const fileExplorerLeaf = workspace.getLeavesOfType("file-explorer")[0];
    if (!fileExplorerLeaf) return;

    const noteLeaf = workspace.getMostRecentLeaf(workspace.rootSplit);
    await workspace.revealLeaf(fileExplorerLeaf);

    if (noteLeaf) {
      workspace.setActiveLeaf(noteLeaf, { focus: true });
    }
  }
}

module.exports = SearchEscapePlugin;
