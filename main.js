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
