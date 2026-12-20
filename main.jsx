import { Journey, Spray } from "./Journey.jsx";
import Fallback from "./Fallback.jsx";
import React, { useEffect, useRef, useState, lazy, Suspense } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowRight,
  ArrowDown,
  ShoppingBag,
  Menu,
  X,
  Minus,
  Plus,
  ChevronDown,
} from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import "@fontsource/cormorant-garamond/latin-400.css";
import "@fontsource/cormorant-garamond/latin-400-italic.css";
import "@fontsource/manrope/latin-500.css";
import "./style.css";
import "./royal.css";
import { Ritual } from "./Dusk.jsx";
import { House } from "./Experience.jsx";
import { reveal } from "./motion.js";
import { Opening } from "./Opening.jsx";
import Footer, { information } from "./Footer.jsx";
import "./launch.css";
import "./layout.css";
import Editions from "./Editions.jsx";
import Checkout, { useReturn } from "./Checkout.jsx";
import { products, restoreCart, limit } from "./catalog.js";
gsap.registerPlugin(ScrollTrigger);
const Scene = lazy(() => import("./Scene.jsx"));
const sizes = [10, 50, 100],
  prices = products.map((p) => p.price),
  names = ["Travel Spray", "Signature", "Grand Flacon"];
const links = [
  ["fragrance", "The Fragrance"],
  ["house", "Our House"],
  ["notes", "Notes"],
  ["ritual", "The Ritual"],
  ["editions", "Editions"],
];
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
function Showcase({ selected }) {
  const ref = useRef(),
    [near, set] = useState(false),
    [fail, setFail] = useState(false),
    [ready, setReady] = useState(false);
  useEffect(() => {
    const ob = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          if (!document.createElement("canvas").getContext("webgl2"))
            setFail(true);
          set(true);
          ob.disconnect();
        }
      },
      { rootMargin: "350px" },
    );
    ob.observe(ref.current);
    return () => ob.disconnect();
  }, []);
  useEffect(() => {
    if (ready || fail)
      ref.current?.querySelector(".viewer")?.focus({ preventScroll: true });
  }, [ready, fail]);
  return (
    <div ref={ref} className="stage">
      <Spray reduced={reduced} />
      {fail && <Fallback selected={selected} reduced={reduced} />}
      {!ready && !fail && (
        <img
          alt="Oud Absolu in amber glass"
          loading="lazy"
          src={selected === 0 ? "/travel.webp" : "/flacon.webp"}
        />
      )}
      {near && !fail && (
        <Boundary fail={() => setFail(true)}>
          <Suspense fallback={null}>
            <Scene
              selected={selected}
              reduced={reduced}
              done={() => setReady(true)}
              fail={() => setFail(true)}
            />
          </Suspense>
        </Boundary>
      )}
    </div>
  );
}
class Boundary extends React.Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.fail();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
function App() {
  const [spin, setSpin] = useState(false),
    [menu, setMenu] = useState(false),
    [selected, S] = useState(1),
    [panel, P] = useState("");
  const [cart, C] = useState(() => {
    try {
      return restoreCart(JSON.parse(localStorage.velora));
    } catch {
      return restoreCart();
    }
  });
  const notice = useReturn(P, C);
  const focusBottle = useRef(false);
  useEffect(() => {
    if (!spin && focusBottle.current)
      document.querySelector(".still")?.focus({ preventScroll: true });
    focusBottle.current = spin;
  }, [spin]);
  useEffect(() => {
    if (!menu && !spin) return;
    function escape(e) {
      if (e.key !== "Escape" || document.querySelector("dialog[open]")) return;
      if (menu) setMenu(false);
      else setSpin(false);
    }
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, [menu, spin]);
  const dialog = useRef(),
    scroll = useRef();
  const count = cart.reduce((s, n) => s + n, 0),
    total = cart.reduce((s, n, i) => s + n * prices[i], 0);
  function adjust(i, d) {
    C((old) =>
      old.map((n, j) => (j === i ? Math.min(limit, Math.max(0, n + d)) : n)),
    );
  }
  function add(index) {
    adjust(index, 1);
    P("Your bag");
  }
  useEffect(() => {
    try {
      localStorage.velora = JSON.stringify(cart);
    } catch {}
  }, [cart]);
  useEffect(() => {
    if (panel) {
      dialog.current.showModal();
      dialog.current.scrollTop = 0;
      scroll.current?.stop();
    } else {
      dialog.current.close();
      scroll.current?.start();
    }
  }, [panel]);
  useEffect(() => {
    const header = document.querySelector("header");
    if (
      links.some(([id]) => location.hash === "#" + id) ||
      location.hash === "#footer"
    )
      requestAnimationFrame(() =>
        document.querySelector(location.hash)?.scrollIntoView(),
      );
    function stick() {
      header.classList.toggle("solid", scrollY > 40);
    }
    stick();
    addEventListener("scroll", stick, { passive: true });
    if (reduced) return;
    const lenis = (scroll.current = new Lenis({
      autoRaf: true,
      anchors: true,
      lerp: 0.085,
    }));
    lenis.on("scroll", ScrollTrigger.update);
    gsap.to(".intro", { autoAlpha: 0, duration: 0.45, delay: 0.55 });
    gsap.from(".lead > :not(.vessel), header, .under", {
      y: 25,
      opacity: 0,
      duration: 0.85,
      delay: 0.55,
      stagger: 0.09,
      ease: "power3.out",
    });
    reveal();
    gsap.utils.toArray(".rise").forEach((el) =>
      gsap.from(el, {
        y: 36,
        opacity: 0,
        duration: 1,
        scrollTrigger: { trigger: el, start: "top 94%" },
      }),
    );
    if (matchMedia("(pointer:fine)").matches)
      document.querySelectorAll(".cta").forEach((el) => {
        el.onpointermove = (e) => {
          let b = el.getBoundingClientRect();
          gsap.to(el, {
            x: (e.clientX - b.x - b.width / 2) * 0.07,
            y: (e.clientY - b.y - b.height / 2) * 0.15,
            duration: 0.25,
          });
        };
        el.onpointerleave = () => gsap.to(el, { x: 0, y: 0 });
      });
  }, []);
  const logo = (
    <a href="#home" className="logo" onClick={() => setMenu(false)}>
      VELORA
    </a>
  );
  const choices = (
    <div className="choices" role="group" aria-label="Bottle size">
      {sizes.map((v, i) => (
        <button aria-pressed={selected === i} key={i} onClick={() => S(i)}>
          {v} ml
        </button>
      ))}
    </div>
  );
  return (
    <>
      {!reduced && (
        <div className="intro">
          <span className="logo">VELORA</span>
        </div>
      )}
      <header className={menu ? "open" : ""}>
        {logo}
        <nav id="primary" aria-label="Main">
          {links.map(([id, title]) => (
            <a href={"#" + id} key={id} onClick={() => setMenu(false)}>
              {title}
            </a>
          ))}
        </nav>
        <button
          className="bag"
          onClick={() => {
            setMenu(false);
            P("Your bag");
          }}
        >
          <ShoppingBag size={19} />
          Bag ({count})
        </button>
        <button
          aria-controls="primary"
          aria-label={menu ? "Close menu" : "Open menu"}
          aria-expanded={menu}
          className="menu"
          onClick={() => setMenu(!menu)}
        >
          {menu ? <X /> : <Menu />}
        </button>
      </header>
      <main>
        <div id="home" className="overture">
          <div id="fragrance" />
          <div className="theatre">
            <section className="hero">
              <div className="campaign" />
              <div className="mist" />
              <div className="dust">
                {Array.from({ length: 36 }, (_, i) => (
                  <i
                    key={i}
                    style={{
                      left: ((i * 37) % 98) + "%",
                      top: ((i * 83) % 99) + "%",
                      animationDelay: -i * 0.63 + "s",
                    }}
                  />
                ))}
              </div>
              <div className="lead">
                <small>The signature fragrance</small>
                <h1>
                  Oud <em>Absolu</em>
                </h1>
                <Opening reduced={reduced} />
                <a
                  className="cta"
                  href="#fragrance"
                  onClick={() => setSpin(false)}
                >
                  Discover the scent <ArrowRight size={20} />
                </a>
              </div>
              <div className="under">
                <a href="#fragrance" aria-label="Scroll down">
                  <ChevronDown />
                </a>
              </div>
            </section>

            <section className="salon" aria-label="Oud Absolu eau de parfum">
              <div className="setting" />
              <div className="shimmer" />
              <div className="dust">
                {Array.from({ length: 48 }, (_, i) => (
                  <i
                    key={i}
                    style={{
                      left: ((i * 71) % 88) + 6 + "%",
                      top: ((i * 43) % 80) + 10 + "%",
                      animationDelay: -i * 0.49 + "s",
                    }}
                  />
                ))}
              </div>
              <div className="royalCopy">
                <small>Eau de parfum</small>
                <h2>
                  Oud <em>Absolu</em>
                </h2>
                <p>
                  Bright bergamot. Velvet rose.
                  <br />A trail of oud and golden amber.
                </p>
                <a className="line" href="#notes">
                  Explore the notes <ArrowDown size={15} />
                </a>
              </div>
              <div className={"bottleFocus volume" + selected}>
                {spin ? (
                  <Showcase selected={selected} />
                ) : (
                  <button
                    type="button"
                    className="still"
                    key={selected}
                    aria-label="Inspect Oud Absolu bottle"
                    onClick={() => setSpin(true)}
                  >
                    <img
                      alt={
                        "Velora Oud Absolu · " +
                        sizes[selected] +
                        " ml · " +
                        names[selected]
                      }
                      src={selected === 0 ? "/travel.webp" : "/flacon.webp"}
                    />
                    <span />
                  </button>
                )}
              </div>
              <button
                className="inspect"
                hidden={!spin}
                aria-label="Close bottle viewer"
                onClick={() => setSpin(false)}
              >
                <X size={19} />
              </button>
              <div className="purchase">
                <small>Select size</small>
                {choices}
                <div className="selection" aria-live="polite">
                  <span key={selected}>{names[selected]}</span>
                  <em>${prices[selected]}</em>
                </div>
                <button className="cta" onClick={() => add(selected)}>
                  <ShoppingBag size={18} />
                  Add to bag
                </button>
              </div>
            </section>
          </div>
        </div>
        <div className="houseRun">
          <House reduced={reduced} />
        </div>
        <Journey reduced={reduced} scroll={scroll} />
        <Ritual reduced={reduced} />
        <Editions add={add} scroll={scroll} reduced={reduced} />
      </main>
      <Footer open={P} count={count} />
      <dialog
        className="drawer"
        data-lenis-prevent
        ref={dialog}
        onCancel={() => P("")}
        onClick={(e) => {
          if (
            e.target === dialog.current &&
            e.clientX < dialog.current.getBoundingClientRect().left
          )
            P("");
        }}
        aria-label={panel}
      >
        <button className="close" aria-label="Close" onClick={() => P("")}>
          <X />
        </button>
        <h3>{panel}</h3>
        {panel === "Your bag" && notice && <p role="status">{notice}</p>}
        {information[panel] ? (
          information[panel].map((line) => <p key={line}>{line}</p>)
        ) : count ? (
          <>
            {cart.map(
              (n, i) =>
                n > 0 && (
                  <div className="row" key={i}>
                    <img src={products[i].image} alt="" />
                    <div>
                      {products[i].name} · {products[i].ml} ml
                      <div className="qty">
                        <button
                          aria-label={
                            n === 1
                              ? "Remove " +
                                products[i].name +
                                " " +
                                products[i].ml +
                                " ml"
                              : "Decrease " +
                                products[i].name +
                                " " +
                                products[i].ml +
                                " ml"
                          }
                          onClick={() => adjust(i, -1)}
                        >
                          <Minus />
                        </button>
                        {n}
                        <button
                          aria-label={
                            "Increase " +
                            products[i].name +
                            " " +
                            products[i].ml +
                            " ml"
                          }
                          disabled={n >= limit}
                          onClick={() => adjust(i, 1)}
                        >
                          <Plus />
                        </button>
                      </div>
                    </div>
                    ${n * prices[i]}
                  </div>
                ),
            )}
            <h4 className="subtotal" aria-live="polite">
              Subtotal <span>USD ${total}</span>
            </h4>
            {new URLSearchParams(location.search).get("checkout") !==
              "success" && <Checkout cart={cart} />}
          </>
        ) : (
          <p>Your bag is empty.</p>
        )}
        {(!information[panel] || panel === "Size guide") && (
          <a className="line" href="#fragrance" onClick={() => P("")}>
            {panel === "Your bag" && count
              ? "Continue exploring"
              : "Choose a size"}{" "}
            <ArrowRight size={16} />
          </a>
        )}
      </dialog>
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
