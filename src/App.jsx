
import { useEffect, useMemo, useState } from "react";
import {
  Search,
  ShoppingBag,
  Menu,
  X,
  Plus,
  Minus,
  Trash2,
  Store,
  ArrowRight,
  SlidersHorizontal,
  PackageCheck,
  ShieldCheck,
  Truck,
  Heart,
  ChevronDown
} from "lucide-react";
import "./App.css";

const initialProducts = [
  {
    id: 1,
    name: "Everyday Ceramic Mug",
    category: "Home",
    price: 349,
    oldPrice: 499,
    rating: 4.8,
    reviews: 124,
    tag: "Bestseller",
    color: "#e9ded0",
    emoji: "â˜•",
    description: "A comfortable everyday ceramic mug with a clean, timeless finish."
  },
  {
    id: 2,
    name: "Minimal Desk Lamp",
    category: "Home",
    price: 1299,
    oldPrice: 1599,
    rating: 4.7,
    reviews: 86,
    tag: "Popular",
    color: "#e6e8df",
    emoji: "ðŸ’¡",
    description: "A warm, minimal lamp to make your workspace feel calmer."
  },
  {
    id: 3,
    name: "Canvas Daily Tote",
    category: "Accessories",
    price: 599,
    oldPrice: 799,
    rating: 4.9,
    reviews: 203,
    tag: "Trending",
    color: "#e9e1d5",
    emoji: "ðŸ‘œ",
    description: "A reusable everyday tote with room for all your essentials."
  },
  {
    id: 4,
    name: "Classic Analog Watch",
    category: "Accessories",
    price: 1899,
    oldPrice: 2299,
    rating: 4.6,
    reviews: 67,
    tag: "New",
    color: "#e4e5e8",
    emoji: "âŒš",
    description: "A versatile watch designed for everyday wear."
  },
  {
    id: 5,
    name: "Botanical Skin-care Set",
    category: "Beauty",
    price: 899,
    oldPrice: 1099,
    rating: 4.8,
    reviews: 152,
    tag: "Bestseller",
    color: "#e2e9df",
    emoji: "ðŸŒ¿",
    description: "A simple self-care set for a refreshing daily routine."
  },
  {
    id: 6,
    name: "Soft Knit Cushion",
    category: "Home",
    price: 749,
    oldPrice: 999,
    rating: 4.5,
    reviews: 48,
    tag: "Limited",
    color: "#eee3df",
    emoji: "ðŸ›‹ï¸",
    description: "A soft-textured cushion that adds comfort to your space."
  },
  {
    id: 7,
    name: "Wireless Earbuds",
    category: "Tech",
    price: 2199,
    oldPrice: 2799,
    rating: 4.7,
    reviews: 311,
    tag: "Popular",
    color: "#e2e5ea",
    emoji: "ðŸŽ§",
    description: "Compact wireless audio for work, travel and everyday listening."
  },
  {
    id: 8,
    name: "Insulated Water Bottle",
    category: "Lifestyle",
    price: 699,
    oldPrice: 899,
    rating: 4.6,
    reviews: 98,
    tag: "Eco pick",
    color: "#dfe9e7",
    emoji: "ðŸ§´",
    description: "A reusable bottle to keep hydration close throughout the day."
  }
];

const money = (n) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(n);

export default function App() {
  const [products, setProducts] = useState(initialProducts);

  useEffect(() => {
    let active = true;

    fetch("https://fakestoreapi.com/products")
      .then((response) => {
        if (!response.ok) throw new Error("Could not load products");
        return response.json();
      })
      .then((data) => {
        const mapped = data.map((item) => {
          const categoryMap = {
            electronics: "Tech",
            jewelery: "Accessories",
            "men's clothing": "Men's Clothing",
            "women's clothing": "Women's Clothing"
          };

          return {
            id: item.id,
            name: item.title,
            category: categoryMap[item.category] || "Lifestyle",
            price: Math.round(item.price * 85),
            oldPrice: null,
            rating: item.rating?.rate || 0,
            reviews: item.rating?.count || 0,
            tag: "API product",
            color: "#e9e1d5",
            emoji: "🛍️",
            image: item.image,
            description: item.description
          };
        });

        if (active) setProducts(mapped);
      })
      .catch((error) => {
        console.error("Product API error:", error);
      });

    return () => {
      active = false;
    };
  }, []);

  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("storeease-cart") || "[]");
    } catch {
      return [];
    }
  });

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("featured");
  const [selected, setSelected] = useState(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [toast, setToast] = useState("");
  const [checkoutDone, setCheckoutDone] = useState(false);

  const categories = ["All", ...new Set(products.map((p) => p.category))];

  const filtered = useMemo(() => {
    let list = products.filter(
      (p) =>
        (category === "All" || p.category === category) &&
        p.name.toLowerCase().includes(query.toLowerCase())
    );

    if (sort === "low") {
      list = [...list].sort((a, b) => a.price - b.price);
    }

    if (sort === "high") {
      list = [...list].sort((a, b) => b.price - a.price);
    }

    if (sort === "rating") {
      list = [...list].sort((a, b) => b.rating - a.rating);
    }

    return list;
  }, [products, category, query, sort]);

  const count = cart.reduce((s, item) => s + item.qty, 0);
  const subtotal = cart.reduce(
    (s, item) => s + item.price * item.qty,
    0
  );

  function saveCart(next) {
    setCart(next);
    localStorage.setItem("storeease-cart", JSON.stringify(next));
  }

  function addToCart(product) {
    const exists = cart.find((i) => i.id === product.id);

    const next = exists
      ? cart.map((i) =>
          i.id === product.id ? { ...i, qty: i.qty + 1 } : i
        )
      : [...cart, { ...product, qty: 1 }];

    saveCart(next);
    setToast(`${product.name} added to bag`);
    setTimeout(() => setToast(""), 2200);
  }

  function changeQty(id, delta) {
    saveCart(
      cart
        .map((i) =>
          i.id === id ? { ...i, qty: i.qty + delta } : i
        )
        .filter((i) => i.qty > 0)
    );
  }

  function removeItem(id) {
    saveCart(cart.filter((i) => i.id !== id));
  }

  function checkout() {
    if (!cart.length) return;

    setCheckoutDone(true);
    saveCart([]);
  }

  function saveFavourite() {
    setToast("Saved to your favourites");
    setTimeout(() => setToast(""), 1800);
  }

  return (
    <div className="app-shell">
      <div className="announcement">
        Thoughtfully selected essentials Â· Independent stores, one simple experience
      </div>

      <header className="header">
        <button
          className="icon-btn mobile-only"
          onClick={() => setMobileMenu(!mobileMenu)}
          aria-label="Toggle menu"
        >
          {mobileMenu ? <X /> : <Menu />}
        </button>

        <a
          className="brand"
          href="#"
          onClick={(e) => {
            e.preventDefault();
            setCategory("All");
            setQuery("");
          }}
        >
          <span className="brand-mark">
            <Store size={19} />
          </span>
          <span>
            store<span className="brand-accent">ease</span>
            <small>SHOP WITH EASE</small>
          </span>
        </a>

        <nav className={mobileMenu ? "nav nav-open" : "nav"}>
          <a
            href="#shop"
            onClick={() => {
              setCategory("All");
              setMobileMenu(false);
            }}
          >
            Shop all
          </a>
          <a
            href="#shop"
            onClick={() => {
              setCategory("Home");
              setMobileMenu(false);
            }}
          >
            Home
          </a>
          <a
            href="#shop"
            onClick={() => {
              setCategory("Accessories");
              setMobileMenu(false);
            }}
          >
            Accessories
          </a>
          <a href="#about" onClick={() => setMobileMenu(false)}>
            Our promise
          </a>
        </nav>

        <div className="header-actions">
          <label className="search-box">
            <Search size={17} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search products..."
            />
          </label>

          <button
            className="bag-btn"
            onClick={() => {
              setCartOpen(true);
              setCheckoutDone(false);
            }}
            aria-label="Open shopping bag"
          >
            <ShoppingBag size={20} />
            <span>Bag</span>
            {count > 0 && <b>{count}</b>}
          </button>
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="hero-copy">
            <div className="eyebrow">
              <span></span> A BETTER WAY TO SHOP SMALL
            </div>

            <h1>
              Good finds.
              <br />
              <em>Made simple.</em>
            </h1>

            <p>
              Discover useful, thoughtfully chosen products from independent
              stores. A smoother shopping experience, from browsing to checkout.
            </p>

            <a className="primary-btn" href="#shop">
              Explore the collection <ArrowRight size={17} />
            </a>

            <div className="hero-proof">
              <span>â˜…â˜…â˜…â˜…â˜…</span> Loved for the little details
            </div>
          </div>

          <div className="hero-art">
            <div className="art-orbit orbit-one"></div>
            <div className="art-orbit orbit-two"></div>

            <div className="hero-card card-back">
              <span>THE EVERYDAY EDIT</span>
              <div>âœ³</div>
            </div>

            <div className="hero-product">
              <div className="hero-product-emoji">ðŸª´</div>
              <span>Small things. Better days.</span>
            </div>

            <div className="floating-note">
              <span>âœ¦</span> Curated with care
            </div>

            <div className="hero-sticker">
              SHOP
              <br />
              SMALL
            </div>
          </div>
        </section>

        <section className="trust-strip" id="about">
          <div>
            <PackageCheck />
            <span>
              <b>Thoughtful selection</b>
              <small>Useful everyday products</small>
            </span>
          </div>

          <div>
            <ShieldCheck />
            <span>
              <b>Clear information</b>
              <small>Know what you're buying</small>
            </span>
          </div>

          <div>
            <Truck />
            <span>
              <b>Simple ordering</b>
              <small>A smooth shopping flow</small>
            </span>
          </div>
        </section>

        <section className="shop-section" id="shop">
          <div className="section-heading">
            <div>
              <div className="eyebrow">THE STORE COLLECTION</div>
              <h2>
                Find your everyday <em>favourite.</em>
              </h2>
              <p>
                Explore the collection, picked to make daily life a little easier.
              </p>
            </div>

            <div className="result-count">{filtered.length} products</div>
          </div>

          <div className="toolbar">
            <div className="category-list">
              {categories.map((c) => (
                <button
                  key={c}
                  className={category === c ? "category active" : "category"}
                  onClick={() => setCategory(c)}
                >
                  {c}
                </button>
              ))}
            </div>

            <label className="sort-control">
              <SlidersHorizontal size={15} />
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
              >
                <option value="featured">Featured</option>
                <option value="low">Price: low to high</option>
                <option value="high">Price: high to low</option>
                <option value="rating">Top rated</option>
              </select>
              <ChevronDown size={14} />
            </label>
          </div>

          {filtered.length ? (
            <div className="product-grid">
              {filtered.map((p) => (
                <article className="product-card" key={p.id}>
                  <div className="product-visual-wrap">
                    <button
                      className="product-visual"
                      style={{ background: p.color }}
                      onClick={() => setSelected(p)}
                      aria-label={`View ${p.name}`}
                    >
                      <span className="product-tag">{p.tag}</span>
                      <span className="product-emoji">{p.image ? <img src={p.image} alt={p.name} style={{ width: "100%", height: "100%", objectFit: "contain" }} /> : p.emoji}</span>
                      <span className="quick-view">
                        Quick view <ArrowRight size={14} />
                      </span>
                    </button>

                    <button
                      className="heart-btn"
                      onClick={saveFavourite}
                      aria-label={`Save ${p.name} to favourites`}
                      type="button"
                    >
                      <Heart size={17} />
                    </button>
                  </div>

                  <div className="product-info">
                    <div className="product-category">{p.category}</div>

                    <button
                      className="product-name"
                      onClick={() => setSelected(p)}
                    >
                      {p.name}
                    </button>

                    <div className="rating">
                      â˜… <b>{p.rating}</b> <span>({p.reviews})</span>
                    </div>

                    <div className="product-bottom">
                      <div>
                        <b>{money(p.price)}</b>
                        {p.oldPrice && <del>{money(p.oldPrice)}</del>}
                      </div>

                      <button
                        className="add-btn"
                        onClick={() => addToCart(p)}
                        aria-label={`Add ${p.name} to bag`}
                      >
                        <Plus size={18} />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="empty-results">
              <Search size={28} />
              <h3>No products found</h3>
              <p>Try another search or choose a different category.</p>
              <button
                className="text-btn"
                onClick={() => {
                  setQuery("");
                  setCategory("All");
                }}
              >
                Clear filters
              </button>
            </div>
          )}
        </section>

        <section className="bottom-banner">
          <div>
            <div className="eyebrow">SHOPPING, SIMPLIFIED</div>
            <h2>
              Less scrolling.
              <br />
              <em>More finding.</em>
            </h2>
            <p>Discover your next everyday favourite with StoreEase.</p>
          </div>

          <div className="banner-symbol">âœ³</div>
        </section>
      </main>

      <footer>
        <a className="brand footer-brand" href="#">
          <span className="brand-mark">
            <Store size={18} />
          </span>
          <span>
            store<span className="brand-accent">ease</span>
            <small>SHOP WITH EASE</small>
          </span>
        </a>

        <span>Â© 2026 StoreEase. Demo storefront.</span>
        <span>Designed for simpler shopping.</span>
      </footer>

      {cartOpen && (
        <div
          className="overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setCartOpen(false);
          }}
        >
          <aside className="drawer">
            <div className="drawer-head">
              <div>
                <div className="eyebrow">YOUR SELECTION</div>
                <h2>
                  Your bag <span>({count})</span>
                </h2>
              </div>

              <button
                className="icon-btn"
                onClick={() => setCartOpen(false)}
                aria-label="Close bag"
              >
                <X />
              </button>
            </div>

            {checkoutDone ? (
              <div className="checkout-success">
                <div>âœ“</div>
                <h3>Order demo completed</h3>
                <p>
                  This is a frontend demonstration. No real order or payment
                  was created.
                </p>
                <button
                  className="primary-btn"
                  onClick={() => {
                    setCheckoutDone(false);
                    setCartOpen(false);
                  }}
                >
                  Continue shopping
                </button>
              </div>
            ) : cart.length ? (
              <>
                <div className="cart-items">
                  {cart.map((i) => (
                    <div className="cart-item" key={i.id}>
                      <div
                        className="cart-thumb"
                        style={{ background: i.color }}
                      >
                        {i.emoji}
                      </div>

                      <div className="cart-item-info">
                        <b>{i.name}</b>
                        <span>{money(i.price)}</span>

                        <div className="qty-control">
                          <button
                            onClick={() => changeQty(i.id, -1)}
                            aria-label="Decrease quantity"
                          >
                            <Minus size={13} />
                          </button>

                          <span>{i.qty}</span>

                          <button
                            onClick={() => changeQty(i.id, 1)}
                            aria-label="Increase quantity"
                          >
                            <Plus size={13} />
                          </button>
                        </div>
                      </div>

                      <button
                        className="remove-btn"
                        onClick={() => removeItem(i.id)}
                        aria-label="Remove item"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="cart-summary">
                  <div>
                    <span>Subtotal</span>
                    <b>{money(subtotal)}</b>
                  </div>

                  <small>
                    Shipping and taxes are calculated at checkout.
                  </small>

                  <button
                    className="primary-btn checkout-btn"
                    onClick={checkout}
                  >
                    Continue to checkout <ArrowRight size={17} />
                  </button>

                  <p className="demo-note">
                    Demo only Â· No payment will be collected
                  </p>
                </div>
              </>
            ) : (
              <div className="empty-cart">
                <ShoppingBag size={36} />
                <h3>Your bag is waiting</h3>
                <p>Add something you love and it will appear here.</p>
                <button
                  className="primary-btn"
                  onClick={() => setCartOpen(false)}
                >
                  Explore products
                </button>
              </div>
            )}
          </aside>
        </div>
      )}

      {selected && (
        <div
          className="overlay modal-overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setSelected(null);
          }}
        >
          <div className="product-modal">
            <button
              className="icon-btn modal-close"
              onClick={() => setSelected(null)}
              aria-label="Close details"
            >
              <X />
            </button>

            <div
              className="modal-art"
              style={{ background: selected.color }}
            >
              {selected.image ? <img src={selected.image} alt={selected.name} style={{ width: "100%", height: "100%", objectFit: "contain" }} /> : selected.emoji}
            </div>

            <div className="modal-info">
              <div className="eyebrow">
                {selected.category} Â· {selected.tag}
              </div>

              <h2>{selected.name}</h2>

              <div className="rating">
                â˜… <b>{selected.rating}</b>{" "}
                <span>({selected.reviews} reviews)</span>
              </div>

              <p>{selected.description}</p>

              <div className="modal-price">
                {money(selected.price)} {selected.oldPrice && <del>{money(selected.oldPrice)}</del>}
              </div>

              <button
                className="primary-btn"
                onClick={() => {
                  addToCart(selected);
                  setSelected(null);
                }}
              >
                Add to bag <ShoppingBag size={17} />
              </button>

              <small className="modal-footnote">
                Product information shown for demonstration.
              </small>
            </div>
          </div>
        </div>
      )}

      {toast && <div className="toast">âœ“ {toast}</div>}
    </div>
  );
}

