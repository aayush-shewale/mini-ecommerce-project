// Product information lives in JavaScript objects.
// The page creates each product card from this array.
const products = [
  { id: 1, name: "Studio Notebook", category: "Desk essentials", price: 349, emoji: "📓", color: "#e9d9c2", description: "A calm space for big ideas." },
  { id: 2, name: "Cloud Mug", category: "Daily rituals", price: 499, emoji: "☕", color: "#e8d9d1", description: "Your favourite little coffee break." },
  { id: 3, name: "Focus Headphones", category: "Tech accessories", price: 1299, emoji: "🎧", color: "#dce2d2", description: "A little quiet in a busy day." },
  { id: 4, name: "Pocket Plant", category: "Room accents", price: 279, emoji: "🪴", color: "#e8dfbd", description: "A fresh touch for your desk." },
  { id: 5, name: "Warm Desk Lamp", category: "Desk essentials", price: 899, emoji: "💡", color: "#f0dfb9", description: "A softer glow for late ideas." },
  { id: 6, name: "Everyday Tote", category: "Carry goods", price: 599, emoji: "👜", color: "#e8d4c4", description: "Room for all your daily things." },
  { id: 7, name: "Mini Speaker", category: "Tech accessories", price: 1099, emoji: "🔊", color: "#d9dfdc", description: "Small speaker, good atmosphere." },
  { id: 8, name: "Creative Markers", category: "Desk essentials", price: 229, emoji: "🖍️", color: "#ead8d7", description: "Add a little colour to the page." }
];

const productGrid = document.querySelector("#product-grid");
const cartButton = document.querySelector("#cart-button");
const cartPanel = document.querySelector("#cart-panel");
const closeCartButton = document.querySelector("#close-cart");
const scrim = document.querySelector("#scrim");
const cartItemsContainer = document.querySelector("#cart-items");
const cartCount = document.querySelector("#cart-count");
const cartHeadingCount = document.querySelector("#cart-heading-count");
const cartTotal = document.querySelector("#cart-total");
const checkoutButton = document.querySelector("#checkout-button");
const checkoutModal = document.querySelector("#checkout-modal");
const modalClose = document.querySelector("#modal-close");
const modalDone = document.querySelector("#modal-done");
const modalSummary = document.querySelector("#modal-summary");
const modalTotal = document.querySelector("#modal-total");

// Each cart entry stores a product ID and its quantity.
let cart = [];

const formatPrice = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(amount);

function renderProducts() {
  productGrid.innerHTML = products.map((product) => `
    <article class="product-card">
      <div class="product-art" style="background:${product.color}">
        <span class="product-emoji" aria-hidden="true">${product.emoji}</span>
      </div>
      <div class="product-info">
        <p class="product-category">${product.category}</p>
        <h3>${product.name}</h3>
        <div class="product-bottom">
          <span class="product-price">${formatPrice(product.price)}</span>
          <button class="add-button" type="button" data-add="${product.id}">+ Add to bag</button>
        </div>
      </div>
    </article>
  `).join("");
}

function getCartCount() {
  return cart.reduce((total, item) => total + item.quantity, 0);
}

function getCartTotal() {
  return cart.reduce((total, item) => {
    const product = products.find((entry) => entry.id === item.id);
    return total + product.price * item.quantity;
  }, 0);
}

function addToCart(productId) {
  const existingItem = cart.find((item) => item.id === productId);
  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({ id: productId, quantity: 1 });
  }
  renderCart();
}

function changeQuantity(productId, amount) {
  const item = cart.find((entry) => entry.id === productId);
  if (!item) return;

  item.quantity += amount;
  if (item.quantity <= 0) {
    cart = cart.filter((entry) => entry.id !== productId);
  }
  renderCart();
}

function removeFromCart(productId) {
  cart = cart.filter((item) => item.id !== productId);
  renderCart();
}

function renderCart() {
  const itemCount = getCartCount();
  const total = getCartTotal();

  cartCount.textContent = itemCount;
  cartHeadingCount.textContent = `(${itemCount})`;
  cartTotal.textContent = formatPrice(total);
  checkoutButton.disabled = cart.length === 0;

  if (cart.length === 0) {
    cartItemsContainer.innerHTML = '<p class="empty-cart">Your bag is waiting for something lovely.</p>';
    return;
  }

  cartItemsContainer.innerHTML = cart.map((item) => {
    const product = products.find((entry) => entry.id === item.id);
    return `
      <article class="cart-item">
        <div class="cart-item-art" style="background:${product.color}">${product.emoji}</div>
        <div>
          <p class="cart-item-name">${product.name}</p>
          <span class="cart-item-price">${formatPrice(product.price)} each</span>
          <div class="quantity-controls">
            <button type="button" data-decrease="${product.id}" aria-label="Decrease ${product.name} quantity">−</button>
            <span>${item.quantity}</span>
            <button type="button" data-increase="${product.id}" aria-label="Increase ${product.name} quantity">+</button>
          </div>
        </div>
        <button class="remove-button" type="button" data-remove="${product.id}">Remove</button>
      </article>
    `;
  }).join("");
}

function openCart() {
  cartPanel.classList.add("open");
  scrim.classList.add("visible");
}

function closeCart() {
  cartPanel.classList.remove("open");
  scrim.classList.remove("visible");
}

function openCheckoutPreview() {
  if (cart.length === 0) return;

  modalSummary.innerHTML = cart.map((item) => {
    const product = products.find((entry) => entry.id === item.id);
    return `<div class="modal-line"><span>${product.name} × ${item.quantity}</span><strong>${formatPrice(product.price * item.quantity)}</strong></div>`;
  }).join("");

  modalTotal.textContent = formatPrice(getCartTotal());
  closeCart();
  checkoutModal.classList.add("open");
}

function closeCheckoutPreview() {
  checkoutModal.classList.remove("open");
}

// Event delegation: one listener handles all product Add buttons.
productGrid.addEventListener("click", (event) => {
  const addButton = event.target.closest("[data-add]");
  if (!addButton) return;

  addToCart(Number(addButton.dataset.add));
  addButton.textContent = "✓ Added";
  window.setTimeout(() => {
    if (addButton.isConnected) addButton.textContent = "+ Add to bag";
  }, 900);
});

// One listener handles quantity changes and removal inside the cart.
cartItemsContainer.addEventListener("click", (event) => {
  const decreaseButton = event.target.closest("[data-decrease]");
  const increaseButton = event.target.closest("[data-increase]");
  const removeButton = event.target.closest("[data-remove]");

  if (decreaseButton) changeQuantity(Number(decreaseButton.dataset.decrease), -1);
  if (increaseButton) changeQuantity(Number(increaseButton.dataset.increase), 1);
  if (removeButton) removeFromCart(Number(removeButton.dataset.remove));
});

cartButton.addEventListener("click", openCart);
closeCartButton.addEventListener("click", closeCart);
scrim.addEventListener("click", closeCart);
checkoutButton.addEventListener("click", openCheckoutPreview);
modalClose.addEventListener("click", closeCheckoutPreview);
modalDone.addEventListener("click", closeCheckoutPreview);

// Close the open layer with Escape.
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeCart();
    closeCheckoutPreview();
  }
});

// Initial page render.
renderProducts();
renderCart();
