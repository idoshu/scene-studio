# Add a scene to the same viewer

Stable viewer: https://idoshu.github.io/scene-studio/

Future agents: create a version 1 JSON scene package, then give it to the user to import. Do not create another viewer or publish a new site. Start from `examples/starter.json`. Change its unique `id`, title, geometry, cameras, animation tracks, media, and references. New geometry is rendered by the existing viewer without any JavaScript supplied by the package.

## Portable delivery

1. Create `manifest.json` alongside its media files.
2. Run `node tools/pack.mjs manifest.json new-scene.scene.json` from a checkout of this repository (Node 20+).
3. Deliver `new-scene.scene.json`. The user opens the stable viewer and chooses **Import scene package**.
4. To continue existing work, export its package from the app, edit that file, and import again. The same `id` replaces that browser's saved project. A new `id` creates another project.

Local media paths in manifests resolve relative to the manifest when packing. The browser import accepts embedded data URLs and HTTPS URLs only. Export package fetches linked assets and embeds them, producing one portable JSON file. HTTPS assets must permit CORS for export and support byte ranges for efficient video seeking. Remote asset availability depends on its host; embedded packages are self-contained. Never include secrets, signed private URLs, or media you are not permitted to share.

For media-only changes, use **Add video** or **Add reference** inside the app, then save exact prompts under References & prompts. Export again to carry those changes elsewhere. These operations store files locally in IndexedDB, not on GitHub. Browser storage is origin-specific, can be cleared/evicted, and does not sync devices. Large packages expand binary media by about one third due to base64; keep packages reasonably small (under 200 MB recommended). Keep an exported backup.

## Manifest version 1

```json
{
  "version": 1,
  "id": "new-shot",
  "title": "A new shot",
  "description": "What is being reviewed",
  "duration": 6,
  "scene": {
    "background": "#dce5df",
    "objects": [
      {"id":"hero","type":"box","size":[1,1,1],"position":[0,0.5,0],"color":"#cc9966"}
    ],
    "cameras": [
      {"id":"director","label":"Director","position":[4,3,6],"target":[0,0.5,0],"fov":45}
    ],
    "tracks": [
      {"object":"hero","property":"position","keys":[
        {"time":0,"value":[-1,0.5,0]},
        {"time":6,"value":[1,0.5,0]}
      ]}
    ]
  },
  "media": [
    {"id":"take-1","label":"Take 1","src":"take.mp4","role":"generated","offset":0,
      "prompt":"Exact generation prompt", "settings":{"model":"record actual model here"}}
  ],
  "references": [{"label":"Character reference","src":"character.png"}]
}
```

`duration` is the 3D scene duration in seconds, positive and at most 3600. The review timeline automatically extends to the longest loaded video including its offset. 3D animation holds at its own final time. Videos play at real duration (not stretched); short clips hold their last frame. Offset delays a clip's start. One selected audio track is audible only while the comparison tab is playing. Scrubbing pauses playback. Camera switching preserves time and playback.

### Geometry and transforms

Coordinates use metres, Y up. `rotation` is XYZ Euler radians; `position`, `rotation`, and `scale` are three-number arrays. Defaults are `[0,0,0]`, `[0,0,0]`, and `[1,1,1]`. `color` accepts a CSS hexadecimal color. Objects have unique IDs and optional `parent` referencing another object; parent cycles are rejected. Maximum 2000 objects.

| type | size |
|---|---|
| box | width, height, depth |
| sphere | radius |
| capsule | radius, straight length; extends along Y |
| cylinder | top radius, bottom radius, height |
| plane | width, height; lies in XY before rotation |
| group | no geometry; parent for other objects |

All scenes have neutral hemisphere and directional lighting. Tracks linearly interpolate `position`, `rotation`, or `scale`; key times must be strictly increasing. Values clamp before the first and after the last key. For stepped motion use close adjacent times. Importing arbitrary JS, GLTF, custom shaders, skeletal rigs, and texture maps is not supported by version 1. Use grouped primitives for portable blockouts; extend the versioned renderer in this repository if more geometry types are needed.

### Cameras

Each custom scene needs at least one camera, with unique `id` (reserve `orbit`), label, position, target, optional up vector, and vertical `fov` (10–120 degrees; defaults to 45). Free orbit is automatically available. Drag to orbit, right-drag to pan, scroll to zoom. Save orbit as preset adds the current framing to the package. Camera JSON exports exact position, quaternion, target, FOV, aspect, project and timeline time. Frame PNG exports the current live canvas resolution. Guides are an overlay and do not appear in PNGs.

The bundled `{"builtin":"awakening"}` scene retains the original deterministic two-shot animation and dynamic character POVs; it is a trusted adapter shipped with the app, not a way to execute package code. Its saved camera presets are unsupported; export camera JSON for those views. New scenes should use the JSON geometry format above.

Changing a camera changes only live geometry. A generated MP4 is a flat recorded viewpoint; alternate angles need regeneration or a new 3D render.

## Hosting and privacy

This is a static GitHub Pages app. App code and bundled examples are public. Imported packages stay on the device unless the user shares an export or explicitly publishes them. No generation is invoked, no API credentials are needed, and no backend stores user imports. HTTPS URLs in a package contact their own host when loaded.

The included story uses original Three.js blockout footage, generated takes and original character/location references. Short original source clips are included for scene comparison; the full episode is excluded.

### Animated camera presets

Custom cameras support optional `positionKeys` and `targetKeys`, each using the same increasing `{time,value:[x,y,z]}` keys as object tracks. Near-adjacent keys create cuts. Optional `hide` lists object IDs hidden only in that camera (useful for POV heads); switching cameras restores visibility. Scene 2 uses these features without executable package code.
