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

Static hosting of dist enables browsing only. Deploy the full repository to Vercel for checkout. The production preview command is for local inspection. No API keys are needed. Fonts are bundled from Fontsource. The lazy-loaded 3D module includes Three.js and may trigger Vite's 500 kB advisory.

## Tour

- Select the bottle in The Fragrance. Drag horizontally or focus the viewer and press left/right arrow keys. Scrolling shifts the camera. WebGL 2 uses procedural geometry and studio lights in Scene.jsx. Fallback.jsx uses CSS perspective and layers on unsupported devices. Both are interpretations of the campaign artwork. The selected size changes the campaign image and the viewer geometry. Proportions are illustrative.
- Choose 10 ml, 50 ml or 100 ml in The Fragrance. The bag stores quantities in localStorage under velora. Minus removes an item at zero.
- Select a fragrance note to change the ingredient image. OS reduced motion disables automatic motion.
- catalog.js contains example USD pricing and product data. public contains generated campaign and catalog images. style.css controls color and layout.

## Editions and checkout

Scroll from Oud Absolu to Rose Velours and Cédrat Verde, then Our House, Notes and The Ritual. Scroll or select the fragrance names. Reduced motion shows both chapters in sequence. Rose Velours and Cédrat Verde are proposed products with generated artwork and example prices. The nine bag slots follow catalog.js order. Keep that order when changing the catalog or migrate saved bags.

Run local checks with `node --test tests/store.test.js` and `npm run build`. Plain Vite serves only the storefront. Vercel runs the Node handlers in api/. Use the Vite framework preset, project root containing package.json and the default dist output. Confirm which Git repository your Vercel project watches before merging.

### Stripe sandbox

1. Use the selling business's Stripe account. In test mode register the public HTTPS address ending in /api/webhook for checkout.session.completed. Use a stable, publicly reachable deployment URL.
2. Set CHECKOUT_MODE=test, STORE_URL to that exact origin without a trailing slash, STRIPE_SECRET_KEY to a test secret key and STRIPE_WEBHOOK_SECRET to the endpoint signing secret in Vercel environment variables. Redeploy. Open the same origin. Avoid committing secrets or exposing them via VITE_ variables. Leave CHECKOUT_MODE off for browsing only.
3. Test a mixed bag, cancelled payment and approved test card in hosted Checkout. Confirm quantities, USD total, US address and payment in Stripe. Verify the webhook received HTTP 200 and the payment metadata includes velora_paid_session. Test a declined card and webhook retries. Test mode does not transfer money.
4. The browser return uses a temporary session cookie and verifies paid status through Stripe. A signed webhook separately marks the matching PaymentIntent. Stripe stores the transaction, customer details and item references. Match the payment to its Checkout Session for shipping details. Review paid status and refunds in Stripe before manual dispatch. Keep a shipment record keyed by payment ID to avoid duplicate shipments.

### Before accepting payment

Obtain merchant approval and confirm products, imagery, pricing, stock, US shipping eligibility for perfume, tax handling, customer support, privacy and return policies. This version collects a US shipping address, adds no separate shipping fee or automatic tax, and has no stock reservation, automatic fulfillment or returns system. Configure the seller's required fees and tax treatment before launch. Use commercial hosting and enable payment receipts in Stripe as appropriate.

Once sandbox tests pass, configure a live webhook on the production domain, replace both secrets in production only, set the exact production STORE_URL and CHECKOUT_MODE=live and redeploy. Monitor webhook delivery and reconcile paid orders in Stripe. To disable new checkouts set CHECKOUT_MODE=off and redeploy. Existing open sessions can still accept payments until expired in Stripe. Reconcile pending events and orders manually during downtime.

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

## Storefront demo

Shop includes a searchable catalog, price sorting, a browser-local wishlist and size selection. Buy now and Buy again create a separate checkout and preserve the current cart. Orders shows browser-local receipts. Stripe receipts are added after a successful verified return. This history does not sync between devices or track live shipments.

For a demonstration build set VITE_STORE_DEMO=true before running npm run build. It uses a sample destination, simulated delivery charges and local order placement and cancellation. Keep this flag unset in Stripe deployments. Never rely on browser order history for fulfillment.
