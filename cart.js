// ---------- carrito · miranda art house ----------
// Guarda el carrito en localStorage, así se mantiene aunque la persona
// pase de una página a otra o cierre y vuelva a abrir el navegador.

const CART_KEY = "mah_cart_v1";
const OWNER_EMAIL = "mirandavirzipantano@gmail.com";

function getCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY)) || [];
  } catch (e) {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  renderCart();
}

function addToCart(name, price) {
  const cart = getCart();
  const existing = cart.find((item) => item.name === name);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ name, price, qty: 1 });
  }
  saveCart(cart);
  openCart();
}

function changeQty(name, delta) {
  const cart = getCart();
  const item = cart.find((i) => i.name === name);
  if (!item) return;
  item.qty += delta;
  const filtered = item.qty <= 0 ? cart.filter((i) => i.name !== name) : cart;
  saveCart(filtered);
}

function removeFromCart(name) {
  saveCart(getCart().filter((i) => i.name !== name));
}

function formatPrice(n) {
  return "$ " + n.toLocaleString("es-AR");
}

function cartTotal(cart) {
  return cart.reduce((sum, i) => sum + i.price * i.qty, 0);
}

function renderCart() {
  const cart = getCart();
  const countEl = document.getElementById("cart-count");
  const itemsEl = document.getElementById("cart-items");
  const totalEl = document.getElementById("cart-total");
  if (!countEl || !itemsEl || !totalEl) return;

  const totalQty = cart.reduce((sum, i) => sum + i.qty, 0);
  countEl.textContent = totalQty;
  countEl.style.display = totalQty > 0 ? "inline-flex" : "none";

  if (cart.length === 0) {
    itemsEl.innerHTML = '<p class="cart-empty">Tu carrito está vacío todavía.</p>';
  } else {
    itemsEl.innerHTML = cart
      .map(
        (item) => `
        <div class="cart-item">
          <div class="cart-item-info">
            <p class="cart-item-name">${item.name}</p>
            <p class="cart-item-price">${formatPrice(item.price)}</p>
          </div>
          <div class="cart-item-qty">
            <button class="qty-btn" data-action="dec" data-name="${item.name}">−</button>
            <span>${item.qty}</span>
            <button class="qty-btn" data-action="inc" data-name="${item.name}">+</button>
          </div>
          <button class="cart-item-remove" data-action="remove" data-name="${item.name}" aria-label="Quitar">✕</button>
        </div>`
      )
      .join("");
  }

  totalEl.textContent = formatPrice(cartTotal(cart));
}

function openCart() {
  document.getElementById("cart-drawer")?.classList.add("open");
  document.getElementById("cart-overlay")?.classList.add("open");
}

function closeCart() {
  document.getElementById("cart-drawer")?.classList.remove("open");
  document.getElementById("cart-overlay")?.classList.remove("open");
}

function checkout() {
  const cart = getCart();
  if (cart.length === 0) return;

  const lines = cart.map((i) => `• ${i.name} x${i.qty} — ${formatPrice(i.price * i.qty)}`).join("\n");
  const total = formatPrice(cartTotal(cart));
  const body = `Hola Miranda! Quiero encargar estos cuadros:\n\n${lines}\n\nTotal: ${total}\n\nMi nombre:\nMi teléfono:\nDirección de envío (si corresponde):`;
  const subject = "Pedido — miranda art house";

  window.location.href =
    `mailto:${OWNER_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

document.addEventListener("DOMContentLoaded", () => {
  renderCart();

  document.getElementById("cart-toggle")?.addEventListener("click", openCart);
  document.getElementById("cart-close")?.addEventListener("click", closeCart);
  document.getElementById("cart-overlay")?.addEventListener("click", closeCart);
  document.getElementById("cart-checkout")?.addEventListener("click", checkout);

  document.querySelectorAll(".add-to-cart").forEach((btn) => {
    btn.addEventListener("click", () => {
      const name = btn.dataset.name;
      const price = parseInt(btn.dataset.price, 10);
      addToCart(name, price);
    });
  });

  document.getElementById("cart-items")?.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-action]");
    if (!btn) return;
    const name = btn.dataset.name;
    if (btn.dataset.action === "inc") changeQty(name, 1);
    if (btn.dataset.action === "dec") changeQty(name, -1);
    if (btn.dataset.action === "remove") removeFromCart(name);
  });
});
