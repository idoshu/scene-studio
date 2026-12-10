# Scene Studio implementation

Approved design: a stable public GitHub Pages app with a project library and Live 3D, Compare, and References tabs. Browser-local persistence plus portable packages; no backend or generation credentials. Reuse the existing blockout and only explicitly selected original/generated assets.

1. Test and implement manifest validation, animation interpolation, and clip time clamping in package.mjs.
2. Implement generic JSON geometry and cameras in engine.mjs, retaining the original scene through a trusted bundled adapter. Imported packages cannot execute JavaScript.
3. Build index.html, style.css, app.mjs and storage.mjs: project selection/import/export, camera controls, timeline, comparison media, references, exact prompts, IndexedDB.
4. Create two examples, including a new animated geometry scene; add authoring documentation and package creation script.
5. Run unit tests and browser checks covering import, persistence, cameras, synchronization, media and exports. Review files for accidental private/original media.
6. Create the approved public repository under idoshu, deploy Pages, verify the live URL in Chrome.

Validation: node --test tests/*.test.mjs; browser interaction and download assertions; HTTP checks for deployed assets. Short clips hold their final frame; longer clips remain viewable using the maximum timeline duration. Only one selected audio track may play. Camera changes affect 3D only.
