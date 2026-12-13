# Scene Studio

**Open the reusable viewer: https://idoshu.github.io/scene-studio/**

A static review room for Three.js scenes and generated video takes. One URL; many portable projects.

- Live 3D with director, POV, wide, overhead and orbit cameras, lens adjustments, frame guides, PNG and camera JSON exports.
- Synchronized video comparison with shared scrubbing, speed, looping, offsets and optional single-track audio.
- Character/location references, editable exact prompts and recorded settings.
- IndexedDB project/media persistence plus self-contained JSON import/export.
- New scenes through a declarative geometry, camera and animation format.

## Future chats

Ask: “Use my existing Scene Studio at https://idoshu.github.io/scene-studio/. Follow https://github.com/idoshu/scene-studio/blob/main/docs/PACKAGES.md and deliver a portable .scene.json package for this scene. Do not create another viewer.”

[Read the package guide](docs/PACKAGES.md). [Download the starter](examples/starter.json). Use **Import scene package** in the viewer. Importing the same ID updates its local project; a different ID creates a new project. Save important work with **Export package**.

Imports are saved only in the current browser on the current origin. They do not sync across devices or get uploaded to GitHub. Browser storage can be cleared. Export packages for backups and transfers. Changes to 3D cameras do not change the viewpoint of already-generated videos.

## Develop

Buildless ES modules; Three.js is vendored with its license. Node 20+ for package tooling and tests.

```
node --test tests/*.test.mjs
node tools/pack.mjs path/to/manifest.json path/to/output.scene.json
```

Serve this directory over HTTP using a static server with byte-range support for MP4 seeking. Open `index.html` over HTTP, not file://. GitHub Pages serves the main branch root; `.nojekyll` keeps this a plain static deployment. No package installation or build is needed.

Bundled media: our original Three.js render, three generated takes, six generated reference images. The original source clip is included for comparison. No paid generation API or secrets are present. Generation request settings unavailable from the original files are explicitly marked unknown; prompts are preserved verbatim.
