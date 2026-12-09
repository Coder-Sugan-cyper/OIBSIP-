import React, { useEffect, useState, useRef } from "react";
import { createRoot } from "react-dom/client";
import { createPortal } from "react-dom";
import {
  BrowserRouter,
  Link,
  NavLink,
  Route,
  Routes,
  useNavigate,
} from "react-router-dom";
import "./style.css";
import * as THREE from "three";
type Item = {
  id: number;
  name: string;
  price: number;
  qty: number;
  img: number;
  customization?: {
    size: string;
    base: string;
    sauce: string;
    cheese: string;
    vegetables: string[];
  };
};
const ids = [
  "1574071318508-1cdbab80d002",
  "1513104890138-7c749659a591",
  "1565299624946-b28f40a0ae38",
  "1579751626657-72bc17010498",
  "1571407970349-bc81e7e96d47",
  "1628840042765-356cda07504e",
  "1548369937-47519962c11a",
  "1593560708920-61dd98c46a4e",
];
const img = (i: number, w = 900) =>
  `https://images.unsplash.com/photo-${ids[i % ids.length]}?auto=format&fit=crop&w=${w}&q=85`;
const pizzas = [
  ["Classic Margherita", 1290, "Classic"],
  ["Chicken Supreme", 1890, "Chicken"],
  ["BBQ Chicken", 1990, "Chicken"],
  ["Spicy Chicken", 1790, "Spicy"],
  ["Veggie Delight", 1490, "Veggie"],
  ["Pepperoni Feast", 2190, "Classic"],
  ["Cheese Lovers", 1690, "Classic"],
  ["Seafood Special", 2490, "Special"],
  ["Hawaiian Pizza", 1890, "Special"],
  ["PizzaVilla Special", 2690, "Special"],
] as const;
const t = [
  "Home",
  "Menu",
  "Build Your Pizza",
  "Offers",
  "About",
  "Contact",
  "Cart",
  "My Orders",
  "Order Now",
  "Happiness Comes",
  "In Every Slice.",
  "Fresh ingredients. Authentic flavours. Delivered to your doorstep.",
  "Explore Menu",
  "Track Order",
];
function Pic({
  i,
  alt,
  cls = "",
  priority = false,
}: {
  i: number;
  alt: string;
  cls?: string;
  priority?: boolean;
}) {
  const [f, F] = useState(false);
  return (
    <div className={"pic " + cls}>
      {f ? (
        <div className="image-fallback">
          PizzaVilla
          <br />
          <small>Photo unavailable</small>
        </div>
      ) : (
        <img
          src={img(i, 1200)}
          alt={alt}
          loading={priority ? "eager" : "lazy"}
          onError={() => F(true)}
        />
      )}
    </div>
  );
}
function App() {
  const [dark, D] = useState(
      () => localStorage.getItem("pv-theme") !== "light",
    ),
    [intro, I] = useState(!sessionStorage.getItem("pv-intro")),
    [cart, C] = useState<Item[]>(() => {
      try {
        return JSON.parse(localStorage.getItem("pv-cart") || "[]");
      } catch {
        return [];
      }
    }),
    [bell, B] = useState(false),
    [cartOpen, setCartOpen] = useState(false),
    [cookieChoice, CC] = useState<string | null>(() =>
      localStorage.getItem("pv-cookies"),
    ),
    [notices, setNotices] = useState<
      { id: number; message: string; read: boolean }[]
    >([]);
  const count = cart.reduce((s, x) => s + x.qty, 0);
  const add = (id: number, qty = 1, custom?: Item) => {
    setCartOpen(true);
    setNotices((old) =>
      [
        { id: Date.now(), message: "Pizza added to your cart", read: false },
        ...old,
      ].slice(0, 8),
    );
    C((old) => {
      const hit = !custom && old.find((x) => x.id === id);
      return hit
        ? old.map((x) => (x.id === id ? { ...x, qty: x.qty + qty } : x))
        : [
            ...old,
            custom || {
              id,
              name: pizzas[id]?.[0] || "Custom Pizza",
              price: pizzas[id]?.[1] || 1290,
              qty,
              img: id % 8,
            },
          ];
    });
  };
  const remove = (id: number) => C((old) => old.filter((x) => x.id !== id));
  const change = (id: number, delta: number) =>
    C((old) =>
      old
        .map((x) =>
          x.id === id ? { ...x, qty: Math.max(0, x.qty + delta) } : x,
        )
        .filter((x) => x.qty > 0),
    );
  useEffect(() => {
    localStorage.setItem("pv-cart", JSON.stringify(cart));
  }, [cart]);
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    localStorage.setItem("pv-theme", dark ? "dark" : "light");
  }, [dark]);
  useEffect(() => {
    const id = setTimeout(() => {
      I(false);
      sessionStorage.setItem("pv-intro", "1");
    }, 2500);
    return () => clearTimeout(id);
  }, []);
  return (
    <>
      <header className="nav glass">
        <Link className="brand" to="/">
          <img src="/brand.svg" alt="PizzaVilla" />
        </Link>
        <nav>
          {["/", "/menu", "/build", "/offers", "/about", "/contact"].map(
            (p, i) => (
              <NavLink end={p === "/"} key={p} to={p}>
                {t[i]}
              </NavLink>
            ),
          )}
        </nav>
        <div className="tools">
          <div className="notification-anchor">
            <button
              className={
                "bell-icon " +
                (notices.some((n) => !n.read) ? "bell-active" : "")
              }
              aria-label="Notifications"
              aria-expanded={bell}
              onClick={() => {
                B(!bell);
                if (!bell)
                  setNotices((ns) => ns.map((n) => ({ ...n, read: true })));
              }}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
                <path d="M10 21h4M4 4l2-2m12 0 2 2" />
              </svg>
              {notices.some((n) => !n.read) && (
                <span className="pv-count">
                  {notices.filter((n) => !n.read).length}
                </span>
              )}
            </button>
            {bell && (
              <div
                className="notification-panel"
                role="region"
                aria-label="Recent notifications"
              >
                <strong>Notifications</strong>
                {notices.length ? (
                  notices.map((n) => <p key={n.id}>{n.message}</p>)
                ) : (
                  <p>
                    No new notifications yet. Order updates will appear here
                    when connected to the backend.
                  </p>
                )}
              </div>
            )}
          </div>
          <button
            className="theme"
            onClick={() => D(!dark)}
            aria-label="Toggle light and dark mode"
          >
            {dark ? "☀" : "☾"}
          </button>
          <button
            className="cart-icon"
            aria-label={"Open cart, " + count + " items"}
            onClick={() => setCartOpen(true)}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="9" cy="21" r="1" />
              <circle cx="20" cy="21" r="1" />
              <path d="M1 1h4l2.5 13.5a2 2 0 0 0 2 1.5h10a2 2 0 0 0 2-1.5L23 6H6" />
            </svg>
            {count > 0 && <span className="pv-count">{count}</span>}
          </button>
        </div>
      </header>
      <FloatingIngredients />
      <main>
        <Routes>
          <Route path="/" element={<Home t={t} add={add} />} />
          <Route path="/menu" element={<Menu add={add} />} />
          <Route path="/menu/:id" element={<PizzaDetail add={add} />} />
          <Route path="/build" element={<Builder add={add} />} />
          <Route path="/offers" element={<Offers />} />
          <Route
            path="/cart"
            element={<Cart cart={cart} change={change} remove={remove} />}
          />
          <Route path="/checkout" element={<Checkout cart={cart} />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/track" element={<Track />} />
          <Route path="/login" element={<Login />} />
          <Route path="/privacy" element={<Policy type="privacy" />} />
          <Route path="/terms" element={<Policy type="terms" />} />
          <Route path="/refund" element={<Policy type="refund" />} />
          <Route path="/cookies" element={<Policy type="cookies" />} />
          <Route
            path="/about"
            element={
              <section className="page pv-about">
                <div className="pv-about-intro">
                  <div>
                    <img
                      className="pv-about-brand"
                      src="/brand.svg"
                      alt="PizzaVilla company logo"
                    />
                    <span className="eyebrow">GET TO KNOW PIZZAVILLA</span>
                    <h1>
                      More than pizza. <em>A whole experience.</em>
                    </h1>
                    <p className="pv-lead">
                      Welcome to PizzaVilla — a creative pizza ordering
                      experience where delicious ideas meet thoughtful digital
                      design.
                    </p>
                    <p>
                      PizzaVilla brings the menu, interactive pizza
                      customization, convenient cart management and a clear
                      ordering journey together in one place. Whether you choose
                      a classic or create your own combination, every step is
                      designed to feel easy, enjoyable and personal.
                    </p>
                    <div className="buttons">
                      <Link className="primary" to="/menu">
                        Explore the menu ↗
                      </Link>
                      <Link className="secondary" to="/build">
                        Create your pizza ↗
                      </Link>
                    </div>
                  </div>
                  <div className="pv-about-photo">
                    <img
                      src="/cheesy-pizza.png"
                      alt="Golden baked pizza with bubbling mozzarella, cherry tomatoes and fresh basil, with a slice lifting and stretching melted cheese"
                      loading="lazy"
                    />
                    <span className="pv-photo-caption">
                      WELCOME TO PIZZAVILLA
                    </span>
                  </div>
                </div>
                <div className="pv-about-values">
                  <article>
                    <span>01 /</span>
                    <h2>Explore with ease</h2>
                    <p>
                      Discover menu favourites, compare choices and find
                      something that suits your craving.
                    </p>
                  </article>
                  <article>
                    <span>02 /</span>
                    <h2>Your pizza, your rules</h2>
                    <p>
                      Personalize your pizza with our interactive builder and
                      review your choices as you go.
                    </p>
                  </article>
                  <article>
                    <span>03 /</span>
                    <h2>Designed around you</h2>
                    <p>
                      From browsing the menu to checking your cart, PizzaVilla
                      puts a smooth experience first.
                    </p>
                  </article>
                </div>
              </section>
            }
          />
          <Route path="/contact" element={<Contact />} />
          <Route
            path="*"
            element={
              <section className="page">
                <h1>Page not found</h1>
                <Link className="primary" to="/">
                  Back home
                </Link>
              </section>
            }
          />
        </Routes>
      </main>
      <footer>
        <img src="/brand.svg" alt="PizzaVilla" />
        <p>Fresh from our villa. Delivered to yours.</p>
        <div>
          <Link to="/menu">Menu</Link>
          <Link to="/offers">Offers</Link>
          <Link to="/contact">Contact</Link>
          <Link to="/orders">Orders</Link>
          <Link to="/privacy">Privacy</Link>
          <Link to="/terms">Terms</Link>
          <Link to="/refund">Refunds</Link>
          <Link to="/cookies">Cookies</Link>
        </div>
        <small>
          © {new Date().getFullYear()} PizzaVilla · Internship demonstration ·{" "}
          <a
            href="https://www.linkedin.com/in/sugan-chandrasekar2005"
            target="_blank"
            rel="noreferrer"
          >
            Developed by Sugan Chandrasekar
          </a>
        </small>
      </footer>
      <div className="mobile-nav">
        <Link to="/">
          ⌂<small>Home</small>
        </Link>
        <Link to="/menu">
          ◫<small>Menu</small>
        </Link>
        <Link to="/build">
          ◉<small>Build</small>
        </Link>
        <Link to="/cart">
          ▣<small>Cart {count}</small>
        </Link>
        <Link to="/orders">
          ☷<small>Orders</small>
        </Link>
      </div>
      {!cookieChoice && (
        <div
          className="cookie-banner"
          role="dialog"
          aria-label="Cookie choices"
        >
          <div>
            <strong>Your privacy matters</strong>
            <p>
              PizzaVilla uses essential local storage for the cart and theme.
              Optional analytics are off in this demo. Read our{" "}
              <Link to="/cookies">Cookie Policy</Link>.
            </p>
          </div>
          <div className="cookie-actions">
            <button
              onClick={() => {
                CC("essential");
                localStorage.setItem("pv-cookies", "essential");
              }}
            >
              Essential only
            </button>
            <button
              className="primary"
              onClick={() => {
                CC("all");
                localStorage.setItem("pv-cookies", "all");
              }}
            >
              Accept optional
            </button>
          </div>
        </div>
      )}
      {cartOpen && (
        <div className="pv-drawer-backdrop" onClick={() => setCartOpen(false)}>
          <aside
            className="pv-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Your cart"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="pv-drawer-head">
              <h2>
                Your cart <span>({count})</span>
              </h2>
              <button
                aria-label="Close cart"
                onClick={() => setCartOpen(false)}
              >
                ×
              </button>
            </div>
            {cart.length ? (
              cart.map((item) => (
                <CartRow
                  key={item.id}
                  item={item}
                  change={change}
                  remove={remove}
                />
              ))
            ) : (
              <p>Your cart is empty. Choose a pizza to get started.</p>
            )}
            <div className="pv-drawer-foot">
              <p>
                Subtotal{" "}
                <strong>
                  LKR{" "}
                  {cart
                    .reduce((sum, item) => sum + item.price * item.qty, 0)
                    .toLocaleString()}
                </strong>
              </p>
              <small>Delivery fee calculated at checkout.</small>
              <Link
                className="primary full"
                to={cart.length ? "/checkout" : "/menu"}
                onClick={() => setCartOpen(false)}
              >
                {cart.length ? "Continue to checkout" : "Browse menu"} →
              </Link>
            </div>
          </aside>
        </div>
      )}
      {intro && (
        <div className="intro pv-intro" role="status" aria-live="polite">
          <div className="pv-intro-glow" />
          <div className="pv-intro-scene">
            <div className="pv-pizza-disk">
              <img src={img(5, 700)} alt="Freshly baked pizza rotating" />
              <span className="pv-topping t1">✦</span>
              <span className="pv-topping t2">✦</span>
              <span className="pv-topping t3">✦</span>
            </div>
          </div>
          <img className="intro-logo" src="/brand.svg" alt="PizzaVilla" />
          <h2>Welcome to PizzaVilla.</h2>
          <p>
            Preparing something delicious...
            <br />
            Adding the finishing touches to your experience.
          </p>
          <div className="progress">
            <i />
          </div>
          <button
            onClick={() => {
              I(false);
              sessionStorage.setItem("pv-intro", "1");
            }}
          >
            Skip intro
          </button>
        </div>
      )}
    </>
  );
}
function FloatingIngredients() {
  const [scroll, setScroll] = useState(0);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setScroll(window.scrollY));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => {
      window.removeEventListener("scroll", update);
      cancelAnimationFrame(frame);
    };
  }, []);
  // Positioned across the viewport rather than almost entirely outside it.
  // A fixed layer makes the ingredients visible across every route and section.
  const items = [
    { name: "tomato", x: 9, y: 21, rate: 0.15, spin: 0.025, phase: 0 },
    { name: "basil", x: 79, y: 14, rate: -0.12, spin: -0.038, phase: 1 },
    { name: "pepper", x: 82, y: 52, rate: 0.11, spin: 0.035, phase: 2 },
    { name: "mozzarella", x: 12, y: 74, rate: -0.14, spin: -0.024, phase: 3 },
    { name: "mushroom", x: 76, y: 80, rate: 0.12, spin: 0.03, phase: 4 },
    { name: "pepperoni", x: 5, y: 46, rate: -0.1, spin: -0.034, phase: 5 },
    { name: "onion", x: 86, y: 34, rate: 0.14, spin: 0.04, phase: 6 },
    { name: "olive", x: 23, y: 88, rate: -0.13, spin: 0.026, phase: 7 },
    { name: "cheese", x: 91, y: 66, rate: -0.11, spin: -0.04, phase: 8 },
  ];
  return createPortal(
    <div className="pv-global-ingredients" aria-hidden="true">
      {items.map((item, i) => {
        const vertical =
          Math.sin(scroll / 520 + item.phase) * 24 +
          Math.sin(scroll / 1200 + item.phase) * 14;
        const horizontal = Math.sin(scroll / 470 + item.phase) * 12;
        return (
          <div
            key={item.name}
            className={"pv-float-wrap pv-float-" + item.name}
            style={{
              left: item.x + "%",
              top: item.y + "%",
              transform: `translate3d(${horizontal}px,${vertical}px,0) rotate(${scroll * item.spin}deg)`,
              animationDelay: `-${i * 0.55}s`,
            }}
          >
            <img
              className="pv-float-food"
              src={"/float-" + item.name + ".webp"}
              alt=""
              loading="eager"
              draggable={false}
            />
          </div>
        );
      })}
    </div>,
    document.body,
  );
}
function Home({ t, add }: { t: string[]; add: (id: number) => void }) {
  const [hero, H] = useState(0);
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow">FRESH • AUTHENTIC • DELICIOUS</span>
          <h1>
            {t[9]}
            <br />
            <em>{t[10]}</em>
          </h1>
          <p>{t[11]}</p>
          <div className="buttons">
            <Link to="/menu" className="primary">
              {t[8]} ↗
            </Link>
            <Link to="/build" className="secondary cheese-button">
              {t[2]} ↗
            </Link>
          </div>
          <div className="hero-perks">
            <span>✦ Fresh ingredients</span>
            <span>◈ Custom pizzas</span>
            <span>✓ Secure checkout</span>
          </div>
        </div>
        <div className="hero-visual hover-reveal">
          <div className="hero-reveal">
            Fresh dough · rich sauce · melted cheese
          </div>
          <Pic i={hero} alt="Featured artisan pizza" priority />
          <div className="hero-thumbs">
            {[0, 1, 2, 3].map((i) => (
              <button
                className={hero === i ? "chosen" : ""}
                key={i}
                onClick={() => H(i)}
                aria-label={"Show pizza " + (i + 1)}
              >
                <img src={img(i, 160)} alt="" />
              </button>
            ))}
          </div>
        </div>
      </section>
      <section className="page">
        <div className="section-heading">
          <div>
            <span className="eyebrow">HANDCRAFTED FAVORITES</span>
            <h2>Our most loved pizzas</h2>
          </div>
          <Link className="secondary" to="/menu">
            View full menu →
          </Link>
        </div>
        <div className="products">
          {pizzas.slice(0, 4).map(([name, price], i) => (
            <article className="product" key={name}>
              <Pic i={i} alt={name} />
              <h3>{name}</h3>
              <p>Freshly baked with carefully selected ingredients.</p>
              <div className="product-bottom">
                <strong>LKR {price.toLocaleString()}</strong>
                <button
                  className="round"
                  onClick={() => add(i)}
                  aria-label={"Add " + name}
                >
                  +
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
      <section className="banner">
        <Pic i={5} alt="Pizza special offer" />
        <div>
          <span className="eyebrow">MAKE IT YOURS</span>
          <h2>
            Every topping.
            <br />
            Your choice.
          </h2>
          <p>Build your perfect pizza, one delicious ingredient at a time.</p>
          <Link className="primary" to="/build">
            Start building →
          </Link>
        </div>
      </section>
    </>
  );
}
function Menu({ add }: { add: (id: number) => void }) {
  const [q, Q] = useState(""),
    [cat, K] = useState("All");
  const cats = ["All", "Classic", "Chicken", "Spicy", "Veggie", "Special"];
  return (
    <section className="page">
      <span className="eyebrow">PIZZAVILLA COLLECTION</span>
      <h1>
        Our Pizza <em>Menu.</em>
      </h1>
      <div className="menu-controls">
        <div className="liquid-tabs">
          {cats.map((c) => (
            <button
              key={c}
              className={cat === c ? "active" : ""}
              onClick={() => K(c)}
            >
              {c}
            </button>
          ))}
        </div>
        <input
          aria-label="Search pizzas"
          placeholder="Search pizzas…"
          value={q}
          onChange={(e) => Q(e.target.value)}
        />
      </div>
      <div className="products">
        {pizzas.map(([name, price, category], i) =>
          (cat === "All" || category === cat) &&
          name.toLowerCase().includes(q.toLowerCase()) ? (
            <article className="product" key={name}>
              <Pic i={i} alt={name} />
              <h3>
                <Link to={`/menu/${i}`}>{name}</Link>
              </h3>
              <p>Oven-baked with fresh ingredients.</p>
              <Link className="detail-link" to={`/menu/${i}`}>
                View ingredients & details →
              </Link>
              <div className="product-bottom">
                <strong>LKR {price.toLocaleString()}</strong>
                <button className="round" onClick={() => add(i)}>
                  +
                </button>
              </div>
            </article>
          ) : null,
        )}
      </div>
    </section>
  );
}
const bases = [
    "Classic",
    "Thin Crust",
    "Thick Crust",
    "Cheese Stuffed",
    "Whole Wheat",
  ],
  sauces = ["Tomato", "BBQ", "Garlic", "Spicy Tomato", "White Sauce"],
  cheeses = [
    "Mozzarella",
    "Cheddar",
    "Parmesan",
    "Cheese Blend",
    "Vegan Cheese",
  ],
  veg = [
    "Onion",
    "Mushroom",
    "Bell Pepper",
    "Sweet Corn",
    "Tomato",
    "Olives",
    "Jalapeño",
  ];
function Pizza3D({
  base,
  sauce,
  cheese,
  vegetables,
  size,
}: {
  base: string;
  sauce: string;
  cheese: string;
  vegetables: string[];
  size: string;
}) {
  const host = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<{
    scene: THREE.Scene;
    group: THREE.Group;
    renderer: THREE.WebGLRenderer;
    camera: THREE.PerspectiveCamera;
    frame: number;
    dispose: () => void;
  } | null>(null);
  useEffect(() => {
    const node = host.current;
    if (!node) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: "low-power",
      });
    } catch {
      node.textContent = "3D preview unavailable on this device";
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.6));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    node.appendChild(renderer.domElement);
    const scene = new THREE.Scene(),
      camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    camera.position.set(0, 5.3, 7.5);
    camera.lookAt(0, 0, 0);
    scene.add(new THREE.HemisphereLight(0xfff0dc, 0x4b2614, 2.3));
    const light = new THREE.DirectionalLight(0xffd3a0, 3);
    light.position.set(3, 7, 4);
    scene.add(light);
    const group = new THREE.Group();
    scene.add(group);
    let dragging = false,
      lastX = 0,
      lastY = 0,
      raf = 0;
    const resize = () => {
      const w = node.clientWidth || 400,
        h = node.clientHeight || 360;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(node);
    const down = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      renderer.domElement.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (!dragging) return;
      group.rotation.y += (e.clientX - lastX) * 0.008;
      group.rotation.x = THREE.MathUtils.clamp(
        group.rotation.x + (e.clientY - lastY) * 0.005,
        -0.4,
        0.4,
      );
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const up = () => (dragging = false);
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      camera.position.z = THREE.MathUtils.clamp(
        camera.position.z + e.deltaY * 0.008,
        5,
        11,
      );
    };
    renderer.domElement.addEventListener("pointerdown", down);
    renderer.domElement.addEventListener("pointermove", move);
    renderer.domElement.addEventListener("pointerup", up);
    renderer.domElement.addEventListener("pointercancel", up);
    renderer.domElement.addEventListener("wheel", wheel, { passive: false });
    const animate = () => {
      raf = requestAnimationFrame(animate);
      if (
        !dragging &&
        !window.matchMedia("(prefers-reduced-motion: reduce)").matches
      )
        group.rotation.y += 0.0015;
      renderer.render(scene, camera);
    };
    animate();
    sceneRef.current = {
      scene,
      group,
      renderer,
      camera,
      frame: raf,
      dispose: () => {
        cancelAnimationFrame(raf);
        observer.disconnect();
        renderer.domElement.removeEventListener("pointerdown", down);
        renderer.domElement.removeEventListener("pointermove", move);
        renderer.domElement.removeEventListener("pointerup", up);
        renderer.domElement.removeEventListener("pointercancel", up);
        renderer.domElement.removeEventListener("wheel", wheel);
        group.traverse((obj) => {
          if (obj instanceof THREE.Mesh) {
            obj.geometry.dispose();
            const mats = Array.isArray(obj.material)
              ? obj.material
              : [obj.material];
            mats.forEach((m) => m.dispose());
          }
        });
        renderer.dispose();
        renderer.domElement.remove();
      },
    };
    return () => {
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
  }, []);
  useEffect(() => {
    const ctx = sceneRef.current;
    if (!ctx) return;
    const g = ctx.group;
    while (g.children.length) {
      const obj = g.children[0];
      g.remove(obj);
      obj.traverse((x) => {
        if (x instanceof THREE.Mesh) {
          x.geometry.dispose();
          (Array.isArray(x.material) ? x.material : [x.material]).forEach((m) =>
            m.dispose(),
          );
        }
      });
    }
    const mat = (color: number, roughness = 0.87) =>
      new THREE.MeshStandardMaterial({ color, roughness });
    const addDisk = (
      radius: number,
      height: number,
      color: number,
      y: number,
    ) => {
      const m = new THREE.Mesh(
        new THREE.CylinderGeometry(radius, radius, height, 72),
        mat(color),
      );
      m.position.y = y;
      g.add(m);
      return m;
    };
    const scale = size === "Large" ? 1.18 : size === "Small" ? 0.82 : 1;
    g.scale.setScalar(scale);
    addDisk(2, 0.24, base === "Whole Wheat" ? 0xa87a43 : 0xd6a05a, 0);
    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(1.89, 0.2, 14, 88),
      mat(base === "Cheese Stuffed" ? 0xf5bd65 : 0xc88942),
    );
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.16;
    g.add(rim);
    const sauceColors: { [key: string]: number } = {
      Tomato: 0xb82d1d,
      BBQ: 0x71301c,
      Garlic: 0xe9d4a4,
      "Spicy Tomato": 0xc31c12,
      "White Sauce": 0xf1e1c5,
    };
    addDisk(1.75, 0.045, sauceColors[sauce] || 0xb82d1d, 0.155);
    addDisk(
      1.69,
      0.06,
      cheese === "Cheddar"
        ? 0xf5a828
        : cheese === "Vegan Cheese"
          ? 0xe2c982
          : 0xffe6a1,
      0.205,
    );
    const toppingColors: { [key: string]: number } = {
      Onion: 0xb58abd,
      Mushroom: 0xb99b76,
      "Bell Pepper": 0x258a42,
      "Sweet Corn": 0xf8c931,
      Tomato: 0xd93120,
      Olives: 0x292d20,
      Jalapeño: 0x43872c,
    };
    vegetables.forEach((name, j) => {
      for (let k = 0; k < 9; k++) {
        const a = k * 2.399 + j * 0.67,
          r = 0.35 + Math.sqrt((k + 0.5) / 10) * 1.17;
        const shape =
          name === "Olives"
            ? new THREE.TorusGeometry(0.09, 0.037, 7, 12)
            : new THREE.SphereGeometry(
                name === "Sweet Corn" ? 0.07 : 0.11,
                10,
                7,
              );
        const m = new THREE.Mesh(shape, mat(toppingColors[name] || 0x478d31));
        m.position.set(
          Math.cos(a) * r,
          0.26 + ((k + j) % 3) * 0.013,
          Math.sin(a) * r,
        );
        if (name === "Olives") m.rotation.x = Math.PI / 2;
        else m.scale.y = 0.3;
        m.rotation.y = a;
        g.add(m);
      }
    });
  }, [base, sauce, cheese, vegetables.join("|"), size]);
  return (
    <div
      ref={host}
      className="pv-three-canvas"
      role="img"
      aria-label={`Interactive 3D ${size} pizza with ${base} base, ${sauce} sauce, ${cheese} cheese and ${vegetables.join(", ") || "no extra vegetables"}. Drag to rotate.`}
    />
  );
}
function Builder({
  add,
}: {
  add: (id: number, qty?: number, custom?: Item) => void;
}) {
  const [step, S] = useState(0),
    [base, A] = useState(0),
    [sauce, B] = useState(0),
    [cheese, C] = useState(0),
    [v, V] = useState<string[]>([]),
    [size, Z] = useState("Medium"),
    [notice, N] = useState("");
  const steps = [
    "Choose Base",
    "Choose Sauce",
    "Choose Cheese",
    "Add Vegetables",
    "Review & Add",
  ];
  const price =
    1290 +
    (base === 3 ? 350 : 0) +
    (cheese === 3 ? 200 : 0) +
    v.length * 90 +
    (size === "Large" ? 450 : size === "Small" ? -200 : 0);
  const save = () => {
    const custom: Item = {
      id: -Date.now(),
      name: "Your Custom Pizza",
      price,
      qty: 1,
      img: 4,
      customization: {
        size,
        base: bases[base],
        sauce: sauces[sauce],
        cheese: cheeses[cheese],
        vegetables: v,
      },
    };
    add(custom.id, 1, custom);
    N("Your custom pizza has been added to the cart.");
  };
  return (
    <section className="page">
      <span className="eyebrow">MADE FOR YOU · INTERACTIVE 3D</span>
      <h1>
        Build Your <em>Own Pizza.</em>
      </h1>
      <p>
        Choose your ingredients and watch your pizza update in real time. Drag
        the pizza to rotate it.
      </p>
      <div className="builder">
        <div className="builder-view pv-builder-three">
          <Pizza3D
            base={bases[base]}
            sauce={sauces[sauce]}
            cheese={cheeses[cheese]}
            vegetables={v}
            size={size}
          />
          <span className="sr-only">
            Interactive three-dimensional pizza preview with illustrative
            ingredients
          </span>
          <strong>LKR {price.toLocaleString()}</strong>
        </div>
        <div className="builder-controls">
          <div className="steps">
            {steps.map((s, i) => (
              <button
                key={s}
                className={i === step ? "selected" : ""}
                onClick={() => S(i)}
              >
                <span>{String(i + 1).padStart(2, "0")}</span>
                {s}
              </button>
            ))}
          </div>
          <h2>{steps[step]}</h2>
          {step === 0 && (
            <div className="choices">
              {bases.map((b, i) => (
                <button
                  className={base === i ? "selected" : ""}
                  onClick={() => A(i)}
                  key={b}
                >
                  {b}
                </button>
              ))}
            </div>
          )}
          {step === 1 && (
            <div className="choices">
              {sauces.map((b, i) => (
                <button
                  className={sauce === i ? "selected" : ""}
                  onClick={() => B(i)}
                  key={b}
                >
                  {b}
                </button>
              ))}
            </div>
          )}
          {step === 2 && (
            <div className="choices">
              {cheeses.map((b, i) => (
                <button
                  className={cheese === i ? "selected" : ""}
                  onClick={() => C(i)}
                  key={b}
                >
                  {b}
                </button>
              ))}
            </div>
          )}
          {step === 3 && (
            <div className="choices">
              {veg.map((b) => (
                <button
                  className={v.includes(b) ? "selected" : ""}
                  onClick={() =>
                    V((old) =>
                      old.includes(b)
                        ? old.filter((x) => x !== b)
                        : [...old, b],
                    )
                  }
                  key={b}
                >
                  {v.includes(b) ? "✓ " : ""}
                  {b}
                </button>
              ))}
            </div>
          )}
          {step === 4 && (
            <div className="review">
              <p>
                {bases[base]} · {sauces[sauce]} · {cheeses[cheese]}
              </p>
              <p>{v.length ? v.join(", ") : "No extra vegetables"}</p>
              <label>
                Size{" "}
                <select value={size} onChange={(e) => Z(e.target.value)}>
                  <option>Small</option>
                  <option>Medium</option>
                  <option>Large</option>
                </select>
              </label>
            </div>
          )}
          <div className="builder-bottom">
            <strong>LKR {price.toLocaleString()}</strong>
            {step < 4 ? (
              <button className="primary" onClick={() => S(step + 1)}>
                Next step →
              </button>
            ) : (
              <button className="primary" onClick={save}>
                Add custom pizza →
              </button>
            )}
          </div>
          {notice && (
            <p className="success" role="status">
              {notice}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
function Offers() {
  return (
    <section className="page">
      <span className="eyebrow">SPECIAL OCCASIONS</span>
      <h1>
        Offers worth <em>sharing.</em>
      </h1>
      <div className="offer-card">
        <Pic i={2} alt="Pizza promotion" />
        <div>
          <span className="eyebrow">DEMONSTRATION OFFER</span>
          <h2>
            Pizza night,
            <br />
            made better.
          </h2>
          <p>
            Example offer: free delivery on orders over LKR 5,000. Not valid for
            real orders.
          </p>
          <Link to="/menu" className="primary">
            Explore pizzas →
          </Link>
        </div>
      </div>
    </section>
  );
}
function Cart({
  cart,
  change,
  remove,
}: {
  cart: Item[];
  change: (id: number, d: number) => void;
  remove: (id: number) => void;
}) {
  const total = cart.reduce((s, x) => s + x.price * x.qty, 0);
  const [open, O] = useState(true);
  return (
    <section className="page">
      <span className="eyebrow">YOUR SELECTION</span>
      <h1>
        Your <em>Cart.</em>
      </h1>
      <div className="checkout-grid">
        <div className="panel">
          <button className="accordion" onClick={() => O(!open)}>
            Your cart ({cart.length} items)<span>{open ? "−" : "+"}</span>
          </button>
          {open &&
            (cart.length ? (
              cart.map((item) => (
                <CartRow
                  key={item.id}
                  item={item}
                  change={change}
                  remove={remove}
                />
              ))
            ) : (
              <p>
                Your cart is empty. <Link to="/menu">Explore the menu</Link>
              </p>
            ))}
        </div>
        <aside className="panel">
          <h2>Order summary</h2>
          <div className="line">
            <span>Subtotal</span>
            <strong>LKR {total.toLocaleString()}</strong>
          </div>
          <div className="line">
            <span>Demo delivery fee</span>
            <strong>LKR {cart.length ? 250 : 0}</strong>
          </div>
          <div className="line total">
            <span>Total</span>
            <strong>
              LKR {(total + (cart.length ? 250 : 0)).toLocaleString()}
            </strong>
          </div>
          <Link
            className="primary full"
            to={cart.length ? "/checkout" : "/menu"}
          >
            {cart.length ? "Continue to checkout" : "Explore pizzas"} →
          </Link>
        </aside>
      </div>
    </section>
  );
}
function CartRow({
  item,
  change,
  remove,
}: {
  item: Item;
  change: (id: number, d: number) => void;
  remove: (id: number) => void;
}) {
  const x = useRef(0);
  return (
    <div
      className="cart-row"
      onTouchStart={(e) => (x.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (x.current - e.changedTouches[0].clientX > 85) remove(item.id);
      }}
    >
      <img src={img(item.img, 250)} alt={item.name} />
      <div>
        <h3>{item.name}</h3>
        <small>LKR {item.price.toLocaleString()}</small>
        {item.customization && (
          <small className="pv-custom-description">
            {[
              item.customization.size,
              item.customization.base,
              item.customization.sauce,
              item.customization.cheese,
              ...item.customization.vegetables,
            ].join(" · ")}
          </small>
        )}
      </div>
      <div className="quantity">
        <button
          aria-label={`Decrease ${item.name} quantity`}
          onClick={() => change(item.id, -1)}
        >
          −
        </button>
        {item.qty}
        <button
          aria-label={`Increase ${item.name} quantity`}
          onClick={() => change(item.id, 1)}
        >
          +
        </button>
      </div>
      <button
        className="delete"
        onClick={() => remove(item.id)}
        aria-label={`Remove ${item.name}`}
      >
        ×
      </button>
    </div>
  );
}
function Checkout({ cart }: { cart: Item[] }) {
  const [method, M] = useState("cod"),
    [confirmed, F] = useState(false),
    [checkoutError, setCheckoutError] = useState(""),
    [details, D] = useState({
      name: "",
      phone: "",
      address: "",
      instructions: "",
    });
  const total = cart.reduce((s, x) => s + x.price * x.qty, 0) + 250;
  return (
    <section className="page checkout-page">
      <span className="eyebrow">FINAL STEP</span>
      <h1>
        Secure <em>Checkout.</em>
      </h1>
      <div className="checkout-grid">
        <div className="stack">
          <div className="panel">
            <h2>Delivery details</h2>
            {[
              ["name", "Full name"],
              ["phone", "Phone number"],
              ["address", "Delivery address"],
              ["instructions", "Delivery instructions (optional)"],
            ].map(([key, placeholder]) => (
              <input
                key={key}
                aria-label={placeholder}
                placeholder={placeholder}
                value={details[key as keyof typeof details]}
                onChange={(e) => D({ ...details, [key]: e.target.value })}
              />
            ))}
          </div>
          <div className="panel">
            <h2>Payment method</h2>
            <label className="payment">
              <input
                type="radio"
                checked={method === "cod"}
                onChange={() => M("cod")}
              />{" "}
              Cash on delivery
            </label>
            <label className="payment">
              <input
                type="radio"
                checked={method === "payhere"}
                onChange={() => M("payhere")}
              />{" "}
              PayHere Sandbox (coming in backend phase)
            </label>
          </div>
          <div className="panel">
            <h2>Promos & rewards</h2>
            <details>
              <summary>Have a promo code?</summary>
              <p>
                Promotion validation will be available after backend
                integration.
              </p>
              <input placeholder="Promo code" />
            </details>
          </div>
        </div>
        <aside className="panel">
          <h2>Checkout summary</h2>
          {cart.map((item) => (
            <div className="line" key={item.id}>
              <span>
                {item.qty} × {item.name}
              </span>
              <strong>LKR {(item.qty * item.price).toLocaleString()}</strong>
            </div>
          ))}
          <div className="line">
            <span>Delivery</span>
            <strong>LKR 250</strong>
          </div>
          <div className="line total">
            <span>Total</span>
            <strong>LKR {total.toLocaleString()}</strong>
          </div>
          <button
            type="button"
            className="slide-confirm pv-confirm-order"
            onClick={() => {
              if (!cart.length) {
                setCheckoutError(
                  "Your cart is empty. Add a pizza before confirming.",
                );
                return;
              }
              if (
                !details.name.trim() ||
                !details.phone.trim() ||
                !details.address.trim()
              ) {
                setCheckoutError(
                  "Please enter your name, phone number and delivery address.",
                );
                return;
              }
              if (method !== "cod") {
                setCheckoutError(
                  "PayHere is not active in this demo. Select Cash on delivery to confirm a demo order.",
                );
                return;
              }
              setCheckoutError("");
              F(true);
            }}
            disabled={confirmed}
          >
            <span>✓</span>{" "}
            {confirmed ? "Demo order confirmed" : "Confirm demo order"}
          </button>
          {checkoutError && (
            <p className="pv-checkout-error" role="alert">
              {checkoutError}
            </p>
          )}
          {confirmed && (
            <p className="success">
              Demo order confirmed locally. No real order was submitted.
            </p>
          )}
          <small>
            Payments and live order submission are not active in this frontend
            preview.
          </small>
        </aside>
      </div>
    </section>
  );
}
function Orders() {
  const [tab, T] = useState("All");
  return (
    <section className="page">
      <span className="eyebrow">YOUR ACCOUNT</span>
      <h1>
        My <em>Orders.</em>
      </h1>
      <div className="liquid-tabs">
        {["All", "Ongoing", "Completed", "Cancelled"].map((x) => (
          <button
            key={x}
            className={tab === x ? "active" : ""}
            onClick={() => T(x)}
          >
            {x}
          </button>
        ))}
      </div>
      <div className="panel empty">
        <h2>No {tab.toLowerCase()} orders yet</h2>
        <p>
          Order history will appear here after authentication and backend
          integration.
        </p>
        <Link to="/menu" className="primary">
          Browse pizzas →
        </Link>
      </div>
    </section>
  );
}
function Track() {
  return (
    <section className="page">
      <span className="eyebrow">STAY IN THE LOOP</span>
      <h1>
        Track your <em>Order.</em>
      </h1>
      <div className="panel track">
        <h2>Order tracking preview</h2>
        <div className="timeline">
          {[
            "Order Received",
            "In Kitchen",
            "Sent to Delivery",
            "Delivered",
          ].map((x, i) => (
            <div key={x}>
              <span className={i === 0 ? "done" : ""}>
                {i === 0 ? "✓" : i + 1}
              </span>
              <p>{x}</p>
            </div>
          ))}
        </div>
        <p>
          Real-time status updates will be connected to the backend. No live
          courier location is available.
        </p>
      </div>
    </section>
  );
}
function Login() {
  return (
    <section className="page">
      <div className="auth">
        <Pic i={6} alt="Freshly baked pizza" />
        <div className="panel">
          <img src="/brand.svg" alt="PizzaVilla" />
          <h1>
            Welcome <em>back.</em>
          </h1>
          <p>
            Customer login will be enabled when JWT authentication is
            integrated.
          </p>
          <form onSubmit={(e) => e.preventDefault()}>
            <label>
              Email address
              <input
                placeholder="you@example.com"
                type="email"
                required
                autoComplete="email"
              />
            </label>
            <label>
              Password
              <input
                placeholder="Password"
                type="password"
                required
                autoComplete="current-password"
              />
            </label>
            <button className="primary" disabled>
              Login – coming soon
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
function Contact() {
  const [ready, R] = useState(false);
  const [name, N] = useState(""),
    [email, E] = useState(""),
    [message, M] = useState("");
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(
        `PizzaVilla enquiry\nName: ${name}\nEmail: ${email}\nMessage: ${message}`,
      );
      R(true);
    } catch {
      R(false);
    }
  };
  return (
    <section className="page pv-contact">
      <div className="pv-contact-heading">
        <span className="eyebrow">LET'S TALK PIZZA</span>
        <h1>
          Say hello. <em>We're all ears.</em>
        </h1>
        <p>
          Have a question, an idea or a craving worth sharing? We'd love to hear
          what you have in mind.
        </p>
      </div>
      <div className="pv-contact-layout">
        <div className="pv-contact-story">
          <div className="pv-contact-photo">
            <img
              src="/cheesy-pizza.png"
              alt="Freshly baked cheesy pizza topped with tomatoes and basil"
              loading="lazy"
            />
          </div>
          <div className="pv-contact-story-copy">
            <span className="eyebrow">GOOD FOOD. GOOD CONVERSATIONS.</span>
            <h2>Every great pizza starts with a little inspiration.</h2>
            <p>
              Whether you're exploring our menu or dreaming up a new topping
              combination, your next favourite slice starts here.
            </p>
            <Link className="secondary" to="/build">
              Build your own pizza ↗
            </Link>
          </div>
        </div>
        <div className="panel pv-contact-form">
          <span className="eyebrow">DROP US A NOTE</span>
          <h2>What's on your mind?</h2>
          <p>
            Write your message below. You can copy it to send through your
            preferred channel.
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void copy();
            }}
          >
            <label htmlFor="pv-contact-name">Your name</label>
            <input
              id="pv-contact-name"
              placeholder="Your name"
              value={name}
              onChange={(e) => N(e.target.value)}
              required
            />
            <label htmlFor="pv-contact-email">Email address</label>
            <input
              id="pv-contact-email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => E(e.target.value)}
              required
            />
            <label htmlFor="pv-contact-message">Your message</label>
            <textarea
              id="pv-contact-message"
              placeholder="Tell us what you're thinking..."
              rows={5}
              value={message}
              onChange={(e) => M(e.target.value)}
              required
            />
            <label className="pv-contact-consent">
              <input type="checkbox" required />
              <span>
                I agree to the <Link to="/privacy">Privacy Policy</Link>.
              </span>
            </label>
            <button className="primary" type="submit">
              Copy my message ↗
            </button>
            {ready && (
              <p role="status" className="success">
                Message copied. Paste it into your preferred email or messaging
                app.
              </p>
            )}
          </form>
        </div>
      </div>
    </section>
  );
}
function PizzaDetail({ add }: { add: (id: number) => void }) {
  const id = Number(location.pathname.split("/").pop());
  const item = pizzas[id];
  if (!item)
    return (
      <section className="page">
        <h1>Pizza not found</h1>
        <Link to="/menu">Return to menu</Link>
      </section>
    );
  return (
    <section className="page">
      <Link to="/menu" className="detail-link">
        ← Back to menu
      </Link>
      <div className="detail-grid">
        <Pic i={id} alt={item[0]} />
        <div>
          <span className="eyebrow">PIZZAVILLA SIGNATURE</span>
          <h1>{item[0]}</h1>
          <p>
            Freshly prepared demonstration pizza. Exact ingredients and allergen
            information must be configured before accepting real orders.
          </p>
          <h2>LKR {item[1].toLocaleString()}</h2>
          <details open>
            <summary>Pizza description</summary>
            <p>
              A delicious oven-baked pizza with a golden crust and carefully
              selected toppings. Product details are illustrative.
            </p>
          </details>
          <details>
            <summary>Allergens and dietary information</summary>
            <p>
              May contain wheat and milk. This is a placeholder, not a verified
              allergen declaration.
            </p>
          </details>
          <button className="primary cheese-button" onClick={() => add(id)}>
            Add to cart +
          </button>
        </div>
      </div>
    </section>
  );
}
function ExplodedPizza() {
  const [open, O] = useState(false);
  return (
    <div className={"exploded " + (open ? "is-open" : "")}>
      <button
        type="button"
        className="exploded-toggle"
        aria-pressed={open}
        onClick={() => O(!open)}
      >
        {open ? "Close exploded view" : "Explore pizza layers"}
      </button>
      <div className="pizza-layers" aria-hidden="true">
        <div className="pizza-layer dough" />
        <div className="pizza-layer sauce" />
        <div className="pizza-layer cheese" />
        <div className="pizza-layer toppings">● ◉ ● ◉</div>
      </div>
      <small>Illustrative layers, not a 3D food model</small>
    </div>
  );
}
function Policy({
  type,
}: {
  type: "privacy" | "terms" | "refund" | "cookies";
}) {
  const info = {
    privacy: [
      "Privacy Policy",
      "This internship demonstration stores cart selections, theme preference and cookie choices locally in your browser. No live customer account, payment, or messaging backend is connected. Do not enter sensitive personal information. Before a real launch, publish the actual data controller, purposes, retention, service providers, rights and contact information.",
    ],
    terms: [
      "Terms of Service",
      "PizzaVilla is an internship demonstration. Product availability, prices, addresses and delivery estimates are illustrative. No real orders are fulfilled by this version. Live terms must identify the operating business and applicable consumer conditions before launch.",
    ],
    refund: [
      "Refund Policy",
      "This demonstration does not collect payments or fulfil real orders, so no real refund requests can be processed. Before launch, publish verified cancellation, refund, timing, payment reversal and support procedures consistent with your payment provider and applicable law.",
    ],
    cookies: [
      "Cookie Policy",
      "Essential local storage saves your cart, selected theme and consent preference. No optional analytics or advertising cookies are enabled in this demo. The consent banner allows you to choose optional consent, but this choice does not activate any tracking.",
    ],
  }[type];
  return (
    <section className="page policy">
      <span className="eyebrow">PIZZAVILLA · DEMO POLICY</span>
      <h1>{info[0]}</h1>
      <p>{info[1]}</p>
      <p>
        For questions: hello@pizzavilla.example (placeholder, not a monitored
        inbox).
      </p>
      <Link className="secondary" to="/contact">
        Contact page →
      </Link>
    </section>
  );
}
createRoot(document.getElementById("root")!).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>,
);
