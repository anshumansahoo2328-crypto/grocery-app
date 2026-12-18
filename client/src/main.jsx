import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";

const API = "/api";

function App() {
  const [products, setProducts] = useState([]);
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");
  const [cart, setCart] = useState(() => JSON.parse(localStorage.getItem("freshbasket-cart") || "[]"));
  const [favorites, setFavorites] = useState(() => JSON.parse(localStorage.getItem("freshbasket-favorites") || "[]"));
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API}/products`)
      .then((res) => res.json())
      .then(setProducts)
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => localStorage.setItem("freshbasket-cart", JSON.stringify(cart)), [cart]);
  useEffect(() => localStorage.setItem("freshbasket-favorites", JSON.stringify(favorites)), [favorites]);

  const categories = ["All", "Fruits", "Vegetables", "Dairy", "Bakery", "Meat & Seafood"];
  const filtered = useMemo(() => products.filter((product) =>
    (category === "All" || product.category === category) &&
    (!query || `${product.name} ${product.category}`.toLowerCase().includes(query.toLowerCase()))
  ), [products, category, query]);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const delivery = subtotal >= 35 || subtotal === 0 ? 0 : 4.99;

  function addToCart(product) {
    setCart((items) => {
      const found = items.find((item) => item.id === product.id);
      return found
        ? items.map((item) => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item)
        : [...items, { ...product, quantity: 1 }];
    });
  }

  function changeQuantity(id, delta) {
    setCart((items) => items
      .map((item) => item.id === id ? { ...item, quantity: item.quantity + delta } : item)
      .filter((item) => item.quantity > 0));
  }

  function toggleFavorite(id) {
    setFavorites((ids) => ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id]);
  }

  async function placeOrder(event) {
    event.preventEvent?.();
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const customer = { name: form.get("name"), email: form.get("email"), address: form.get("address") };
    const response = await fetch(`${API}/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items: cart, customer })
    });
    if (!response.ok) return;
    setOrder(await response.json());
    setCart([]);
  }

  return (
    <div className="app">
      <header>
        <a className="brand" href="#" aria-label="FreshBasket home">
          <span className="brand-mark">F</span>
          <span>FreshBasket</span>
        </a>
        <label className="search">
          <span>⌕</span>
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search for groceries" />
        </label>
        <button className="icon-button" onClick={() => setCartOpen(true)} aria-label="Open cart">
          <span className="bag">🛍</span>
          {cartCount > 0 && <b>{cartCount}</b>}
        </button>
      </header>

      <main>
        <section className="hero">
          <div>
            <p className="eyebrow">FRESH FROM LOCAL FARMS</p>
            <h1>Good food.<br />Freshly delivered.</h1>
            <p className="hero-copy">Seasonal groceries picked for quality and delivered to your door.</p>
            <button className="primary" onClick={() => document.querySelector(".products")?.scrollIntoView({ behavior: "smooth" })}>
              Shop groceries
            </button>
          </div>
          <div className="hero-art" aria-hidden="true">
            <div className="sun">☀</div>
            <div className="produce">🥬  🍅  🥕</div>
            <div className="basket">🧺</div>
          </div>
        </section>

        <section className="categories" aria-label="Product categories">
          {categories.map((item) => (
            <button key={item} className={category === item ? "active" : ""} onClick={() => setCategory(item)}>{item}</button>
          ))}
        </section>

        <section className="products">
          <div className="section-heading">
            <div>
              <p className="eyebrow">HAND-PICKED DAILY</p>
              <h2>{category === "All" ? "Popular this week" : category}</h2>
            </div>
            <span>{filtered.length} items</span>
          </div>
          {loading ? <p className="loading">Loading fresh finds...</p> : (
            <div className="grid">
              {filtered.map((product) => (
                <article className="card" key={product.id}>
                  <button className={`favorite ${favorites.includes(product.id) ? "saved" : ""}`} onClick={() => toggleFavorite(product.id)} aria-label="Toggle favorite">
                    ♥
                  </button>
                  <div className="product-image" style={{ background: product.color }}>
                    <span>{product.emoji}</span>
                  </div>
                  <div className="card-body">
                    <p className="category">{product.category}</p>
                    <h3>{product.name}</h3>
                    <p className="rating"><span>★</span> {product.rating}</p>
                    <div className="price-row">
                      <p><strong>${product.price.toFixed(2)}</strong><small> / {product.unit}</small></p>
                      <button className="add" onClick={() => addToCart(product)} aria-label={`Add ${product.name} to cart`}>+</button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
          {!loading && filtered.length === 0 && <p className="empty">No groceries match your search.</p>}
        </section>
      </main>

      {cartOpen && (
        <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && setCartOpen(false)}>
          <aside className="cart-panel">
            <div className="panel-head">
              <div><p className="eyebrow">YOUR BASKET</p><h2>Cart</h2></div>
              <button onClick={() => setCartOpen(false)} aria-label="Close cart">×</button>
            </div>
            <div className="cart-items">
              {cart.length === 0 ? (
                <div className="cart-empty"><span>🧺</span><h3>Your basket is empty</h3><p>Add something fresh to get started.</p></div>
              ) : cart.map((item) => (
                <div className="cart-item" key={item.id}>
                  <div className="mini-image" style={{ background: item.color }}>{item.emoji}</div>
                  <div className="cart-copy"><strong>{item.name}</strong><span>${item.price.toFixed(2)} / {item.unit}</span></div>
                  <div className="quantity">
                    <button onClick={() => changeQuantity(item.id, -1)}>−</button><b>{item.quantity}</b><button onClick={() => changeQuantity(item.id, 1)}>+</button>
                  </div>
                </div>
              ))}
            </div>
            {cart.length > 0 && (
              <div className="summary">
                <p><span>Subtotal</span><strong>${subtotal.toFixed(2)}</strong></p>
                <p><span>Delivery</span><strong>{delivery === 0 ? "Free" : `$${delivery.toFixed(2)}`}</strong></p>
                <p className="total"><span>Total</span><strong>${(subtotal + delivery).toFixed(2)}</strong></p>
                {subtotal < 35 && <small>Add ${(35 - subtotal).toFixed(2)} for free delivery</small>}
                <button className="checkout" onClick={() => { setCartOpen(false); setCheckoutOpen(true); }}>Continue to checkout</button>
              </div>
            )}
          </aside>
        </div>
      )}

      {checkoutOpen && (
        <div className="overlay">
          <div className="checkout-modal">
            {order ? (
              <div className="success">
              <div>✓</div><p className="eyebrow">ORDER CONFIRMED</p><h2>Thank you for your order!</h2>
                <p>We’ll have it fresh and ready for delivery.</p><strong>{order.orderId}</strong>
                <button className="checkout" onClick={() => { setOrder(null); setCheckoutOpen(false); }}>Back to shopping</button>
              </div>
            ) : (
              <form onSubmit={placeOrder}>
                <div className="panel-head"><div><p className="eyebrow">SECURE CHECKOUT</p><h2>Delivery details</h2></div><button type="button" onClick={() => setCheckoutOpen(false)}>×</button></div>
                <label>Full name<input name="name" required placeholder="Alex Morgan" /></label>
                <label>Email<input name="email" type="email" required placeholder="alex@example.com" /></label>
                <label>Delivery address<textarea name="address" required placeholder="123 Garden Street" /></label>
                <div className="checkout-total"><span>Total</span><strong>${(subtotal + delivery).toFixed(2)}</strong></div>
                <button className="checkout" type="submit">Place order</button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

createRoot(document.getElementById("root")).render(<App />);
