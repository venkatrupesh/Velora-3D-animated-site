# VELORA · Oud Absolu

A single-page US fragrance launch built with React, Vite, vanilla CSS, GSAP ScrollTrigger, Lenis, Three.js, React Three Fiber and Drei.

## Run on Windows, macOS or Linux

Install Node.js 22.12+ or Node.js 24 with npm. Extract the ZIP, open the folder containing package.json in VS Code, and run in the terminal

    npm ci
    npm run dev

Open the Local address printed by Vite. Use Ctrl+C to stop it. Opening index.html directly from disk will not run the app.

## Production

    npm run build
    npm run preview

Deploy the entire dist directory to the root of a static host. The production preview command is for local inspection. No API keys are needed. Fonts are bundled from Fontsource. The lazy-loaded 3D module includes Three.js and may trigger Vite's 500 kB advisory.

## Tour

- Select the bottle in The Fragrance. Drag horizontally or focus the viewer and press left/right arrow keys. Scrolling shifts the camera. WebGL 2 uses procedural geometry and studio lights in Scene.jsx. Fallback.jsx uses CSS perspective and layers on unsupported devices. Both are interpretations of the campaign artwork. The selected size changes the campaign image and the viewer geometry. Proportions are illustrative.
- Choose 10 ml, 50 ml or 100 ml in The Fragrance. The bag stores quantities in localStorage under velora. Minus removes an item at zero.
- Select a fragrance note to change the ingredient image. OS reduced motion disables automatic motion.
- main.jsx contains example USD pricing, product data, content and interactions. public contains generated campaign and catalog images. style.css controls color and layout.

## Before commercial launch

Replace example copy, pricing and imagery with approved assets. The bag saves selections only. Checkout and email collection are disabled. Connect live services with server-side price and stock validation before accepting orders. Test WebGL on target hardware, including mobile Safari.

## Scent journey

Scroll down for the campaign reveal. Select the bottle in The Fragrance to rotate the bottle and watch the cap lift and the mist appear. The cinematic still and interactive model are separate. The motion sequence is in motion.js and the art direction is in royal.css. Continue to the notes or choose Explore the notes. Four chapters support scroll and direct selection, with a shopping link that returns to the size selector. Journey.jsx projects the ingredient artwork onto rotating point surfaces with a software depth buffer. These are shallow reliefs of the visible faces, not 360-degree scans. The colors and motion are in journey.css. Reduced motion removes the pinned sequence and exposes manual note selection.

## House and ritual

Our House uses a photographed-style generated atomizer and a Canvas renderer for a three-dimensional spray of droplets. The Ritual closes on a lake at sunset. The bottle reforms from the same fragments used in the notes sequence. Tap the water to create ripples or open How to wear for application tips. Experience.jsx and experience.css contain the mist scene. Dusk.jsx, dusk.css and lake.js contain the closing sequence. The bottle is campaign artwork, while the water and atmosphere are rendered locally. Reduced motion starts the scene paused. The bag and purchase links return to the main fragrance selector.


## Fracture and transitions

Follow Explore the notes, then scroll forward or select Release the notes. Scroll back to return to the intact bottle. Each named note is also directly selectable. Reduced motion skips the fracture and shows individual notes immediately.

Journey.jsx plays 120 transparent frames generated from irregular glass cells in fracture.js. It loads the sheets near the notes scene and can draw missing frames locally. The original closing effect lives in closingGlass.js. The renderer uses a deterministic set of pieces, depth projection, gravity and reflective facets. It works without WebGL. The hero and lake are generated campaign art with procedural motion, not recorded footage. The transitions are controlled by motion.js and cinema.css. Keep the overlap distances synchronized with the sticky frame heights when changing the chapter layout.

The glass animation ships ready to run. To regenerate the sheets after editing fracture.js, run `npm install --no-save @napi-rs/canvas@1.2.1` and then `node scripts/bake.mjs` from the project root.

## Landing and client care

Opening.jsx uses the flacon cutout, a precisely clipped glass chamber and a time-based Canvas 2D liquid surface. Reduced motion shows a completed bottle. Footer.jsx holds the directory and information panels. Have the included draft terms and privacy copy reviewed before commercial use.
