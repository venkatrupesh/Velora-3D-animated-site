import React from "react";
import { ArrowRight, ArrowUp, Globe2 } from "lucide-react";
export const information = {
  "Size guide": [
    "10 ml · Travel Spray · $49",
    "50 ml · Signature · $169",
    "100 ml · Grand Flacon · $249",
    "All three sizes contain the same Oud Absolu eau de parfum. Choose the travel spray for a small bag or the larger flacons for your dressing table.",
    "Rose Velours and Cédrat Verde · 50 ml · $169 each",
  ],
  "Fragrance care": [
    "Store your bottle upright, away from direct sun and heat. Keep the cap on between wears.",
    "Apply to the wrists or the base of the neck and let the fragrance settle without rubbing.",
  ],
  "Shopping help": [
    "Choose a size to see its bottle and price. Select the bottle for an interactive look.",
    "Open your cart to change quantities. Reduce an item to zero to remove it. Your selection stays in this browser between visits when local storage is available.",
    "When available, checkout opens on Stripe for US delivery. Your cart holds up to ten of each item.",
  ],
  "Terms & Conditions": [
    "This site presents the VELORA fragrance collection for browsing and personal use. Please use the site without interfering with its operation or other visitors.",
    "Prices are shown in US dollars. Bottle illustrations and animations show the design, and the listed milliliter size indicates the volume.",
    "A saved cart does not reserve inventory. Check your items and total before confirming payment on Stripe.",
    "Please obtain permission before reusing VELORA artwork or branding for commercial purposes.",
  ],
  Privacy: [
    "This site saves your wishlist, order history and product quantities in your browser so your cart is available on your next visit.",
    "To remove your selections, reduce each quantity to zero. Clearing site data in your browser also removes your saved cart.",
    "Stripe processes payments and collects contact and shipping information for the merchant. A temporary cookie connects your browser to the checkout session.",
  ],
  Accessibility: [
    "Use Tab to move between controls and Enter to select them. Escape closes open panels.",
    "Select the bottle in The Fragrance and use the left and right arrow keys to turn it. Select the close icon to return.",
    "Enable reduced motion on your device and reload the page.",
  ],
};
export default function Footer({ open, count }) {
  const info = (name) => (
    <button key={name} onClick={() => open(name)}>
      {name}
    </button>
  );
  return (
    <footer className="maison" id="footer">
      <div className="mast">
        <a className="logo" href="#home">
          VELORA
        </a>
        <a href="#home">
          Back to top <ArrowUp size={16} />
        </a>
      </div>
      <div className="directory">
        <div className="letters">
          <h3>
            Oud <em>Absolu</em>
          </h3>
          <p>Eau de parfum · 10, 50 and 100 ml</p>
          <a className="line" href="#fragrance">
            Choose your size <ArrowRight size={16} />
          </a>
        </div>
        <div role="navigation" aria-label="Discover">
          <h4>Discover</h4>
          <button onClick={() => open("Shop")}>Shop fragrances</button>
          <button onClick={() => open("Orders")}>My orders</button>
          <a href="#fragrance">The Fragrance</a>
          <a href="#house">Our House</a>
          <a href="#notes">Fragrance notes</a>
          <a href="#ritual">The Ritual</a>
          <a href="#editions">Editions</a>
        </div>
        <div>
          <h4>Client care</h4>
          {["Size guide", "Fragrance care", "Shopping help"].map(info)}
          <button onClick={() => open("Cart")}>Shopping cart ({count})</button>
        </div>
      </div>
      <div className="legal">
        <span>
          <Globe2 size={16} /> United States · USD
        </span>
        <div>
          {["Privacy", "Terms & Conditions", "Accessibility"].map(info)}
        </div>
        <span>© {new Date().getFullYear()} Velora</span>
      </div>
    </footer>
  );
}
