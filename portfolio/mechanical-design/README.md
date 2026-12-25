# Mechanical Design Works

## Run
Needs a modern browser, internet access (Three.js and font come from a CDN) and any static server:
`python -m http.server 8000` in this folder, then open http://localhost:8000. Opening index.html directly will not work.

## Design mapping (your PDF)
- Page 1: drag slider, 3D on the left and 2D on the right; the bottom labels jump to either.
- Page 2: stacked carousel with name, description, specs and arrows.
- Pages 3-4: one section, switched by the two bottom buttons.

## Manage content (js/config.js)
- Viewer: copy a GLB to assets/models/ and set `viewer.model`; point `drawings` at your PNG or SVG files.
- Parts: add an image to assets/images/parts/ and an entry `{name, image, description, specs}`. No limit. The `.map()` is only for placeholders; replace it with a plain array.
- Assemblies: add `{name, model, parts}` to `assemblies`. `parts` keys are the node names in the GLB (click a part to see its name).
- Builder: add `{name, model, size, snaps}` to `builderParts`.

## SolidWorks export
Real assets needed: viewer GLB, drawings, part images, assembly GLB, builder part GLBs.

Recommended route:
1. SolidWorks: File > Save As > STEP AP214 (or AP242), which keeps hierarchy, names, positions and usually colours.
2. Import into Blender with a STEP importer add-on (core Blender does not read STEP), or open in FreeCAD and export glTF.
3. Keep each component as a separate named object. Set materials. Reduce polygons.
4. Export glTF Binary (.glb), Y up. Draco compression is supported.
5. Drawings: from the SLDDRW, Save As PDF, then export each view to SVG or high-resolution PNG.

Some newer SolidWorks versions can export glTF directly (Extended Reality export); check yours.

## Motion
A GLB does not automatically contain SolidWorks motion studies. STEP carries no motion at all. In Blender, set object origins on the joint axes, parent linked parts, keyframe the movement, and export with Animation enabled. The Play button picks up the clips. Mates do not transfer, so linkages must be keyed or baked.

## Limits
- STEP/SLDASM cannot be loaded by the browser; convert first.
- GLB is triangle mesh: no exact CAD dimensions or mates, and CAD appearances may need redoing.
- Publishing a GLB lets visitors download your geometry. Do not upload confidential designs; simplify if needed.
- Explode moves top-level components outward from the centre; it is automatic, not your SolidWorks exploded view.
- Snapping only moves points together; it does not align rotation or check fit.

## Deploy
Upload the folder to Netlify (drag and drop), Vercel, or GitHub Pages (Settings > Pages). No build step. File names are case-sensitive online.
