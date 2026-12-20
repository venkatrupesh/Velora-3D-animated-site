import { perfumeFlow } from "./perfumeFlow.js";
import Store, { StoreNav } from "./Store.jsx";
import { readList, saveList } from "./orders.js";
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
import { useReturn } from "./Checkout.jsx";
import { products, restoreCart, limit } from "./catalog.js";
gsap.registerPlugin(ScrollTrigger);
const Scene = lazy(() => import("./Scene.jsx"));
const sizes = [10, 50, 100],
  prices = products.map((p) => p.price),
  names = ["Travel Spray", "Signature", "Grand Flacon"];
const links = [
  ["fragrance", "Oud Absolu"],
  ["editions", "Rose Velours"],
  ["cedrat", "Cédrat Verde"],
  ["house", "Our House"],
  ["notes", "Notes"],
  ["ritual", "The Ritual"],

];
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
function OudFlow() {
  const ref = useRef();
  useEffect(() => {
    const canvas = ref.current;
    if (!reduced) return perfumeFlow(canvas.closest(".overture"), null, canvas);
  }, []);
  return <canvas className="oudFlow" ref={ref} aria-hidden="true" />;
}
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
          src={products[selected].image}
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
    [selection, setSelection] = useState([1,3,4]),
    [panel, P] = useState("");
  const selected = selection[0];
  function select(family,index) {
    setSelection(old=>old.map((value,i)=>i===family?index:value));
  }
  const [cart, C] = useState(() => {
    try {
      return restoreCart(JSON.parse(localStorage.velora));
    } catch {
      return restoreCart();
    }
  });
  const [orders, setOrders] = useState(() => readList("velora.orders"));
  const [storageError, setError] = useState(false);
  function updateOrders(list) {
    setOrders(list);
    setError(!saveList("velora.orders", list));
  }
  const notice = useReturn(P, C, (o) =>
    updateOrders([o, ...orders.filter((item) => item.id !== o.id)]),
  );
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
  const count = cart.reduce((s, n) => s + n, 0);
  function adjust(i, d) {
    C((old) =>
      old.map((n, j) => (j === i ? Math.min(limit, Math.max(0, n + d)) : n)),
    );
  }
  function add(index) {
    adjust(index, 1);
    P("Cart");
  }
  useEffect(() => {
    try {
      localStorage.velora = JSON.stringify(cart);
    } catch {}
  }, [cart]);
  useEffect(() => {
    if (panel) {
      if (!dialog.current.open) dialog.current.showModal();
      dialog.current.querySelector(".close")?.focus({ preventScroll: true });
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
    const chapters=links.map(([id])=>document.getElementById(id));
    const tabs=header.querySelectorAll("nav a");
    let active=-2;
    function stick() {
      const center=innerHeight*.5;
      let current=chapters.findLastIndex(el=>el.getBoundingClientRect().top<=center);
      if(!reduced && current===1 && chapters[1].getBoundingClientRect().top<=-1.18*innerHeight)current=2;
      if(current!==active){
        active=current;
        tabs.forEach((tab,i)=>{
          if(i===active)tab.setAttribute("aria-current","location");
          else tab.removeAttribute("aria-current");
        });
      }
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
        <button aria-pressed={selected === i} key={i} onClick={() => select(0,i)}>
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
        <StoreNav
          count={count}
          panel={panel}
          open={(name) => {
            setMenu(false);
            P(name);
          }}
        />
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
                <button className="cta" onClick={() => P("Shop")}>
                  Shop fragrances <ArrowRight size={20} />
                </button>
              </div>
              <div className="under">
                <a href="#fragrance" aria-label="Scroll down">
                  <ChevronDown />
                </a>
              </div>
            </section>

            <section className="salon" aria-label="Oud Absolu eau de parfum">
              <div className="setting" />
              <OudFlow />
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
                <a className="line" href="#editions">
                  Next · Rose Velours <ArrowDown size={15} />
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
                    aria-label={"Inspect Oud Absolu " + sizes[selected] + " ml bottle"}
                    onClick={() => setSpin(true)}
                  >
                    <img
                      alt={
                        "Velora Oud Absolu · " +
                        sizes[selected] +
                        " ml · " +
                        names[selected]
                      }
                      src={products[selected].image}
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
                  Add to cart
                </button>
              </div>
            </section>
          </div>
        </div>
        <Editions {...{add,scroll,reduced,selection,select}} />
        <div className="houseRun">
          <House reduced={reduced} />
        </div>
        <Journey reduced={reduced} scroll={scroll} />
        <Ritual reduced={reduced} />
      </main>
      <Footer open={P} count={count} />
      <dialog
        className={
          "drawer" +
          (panel === "Shop" ? " whole" : "") +
          (!information[panel] ? " commerce" : "")
        }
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
        {information[panel] ? (
          <>
            <h3>{panel}</h3>
            {information[panel].map((line) => (
              <p key={line}>{line}</p>
            ))}
            <button className="line" onClick={() => P("Shop")}>
              Shop fragrances <ArrowRight size={16} />
            </button>
          </>
        ) : (
          <Store
            {...{
              panel,
              open: P,
              cart,
              setCart: C,
              adjust,
              add,
              notice,
              selection,
              select,
              orders,
              updateOrders,
              storageError,
            }}
          />
        )}
      </dialog>
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
