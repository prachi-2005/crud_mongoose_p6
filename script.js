let cart = {};

// hide brand products initially
document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll(".product-card:not(.latest)")
    .forEach(p => p.style.display = "none");
});

function toggleMenu() {
  const menu = document.getElementById("menu-content");
  menu.style.display = (menu.style.display === "block") ? "none" : "block";
}

function toggleMenuSection(header) {
  const items = header.nextElementSibling;
  items.style.display = (items.style.display === "block") ? "none" : "block";
}

function showBrand(brand) {
  // hide everything
  document.querySelectorAll(".product-card")
    .forEach(p => p.style.display = "none");

  // show selected brand
  document.querySelectorAll("." + brand)
    .forEach(p => p.style.display = "block");
}

function updateQty(btn, change) {
  const card = btn.closest(".product-card");
  const name = card.dataset.name;
  const price = Number(card.dataset.price);
  const qtySpan = btn.parentElement.querySelector("span");

  let qty = Number(qtySpan.innerText) + change;
  if (qty < 0) qty = 0;
  qtySpan.innerText = qty;

  if (qty === 0) delete cart[name];
  else cart[name] = { price, qty };

  updateCart();
}

function updateCart() {
  const cartItems = document.getElementById("cart-items");
  cartItems.innerHTML = "";
  let total = 0, count = 0;

  for (let item in cart) {
    const { price, qty } = cart[item];
    total += price * qty;
    count += qty;
    cartItems.innerHTML += `<p>${item} × ${qty} — ₹${price * qty}</p>`;
  }

  document.getElementById("total-price").innerText = total;
  document.getElementById("cart-count").innerText = count;
}

function clearCart() {
  // Reset cart object
  cart = {};

  // Reset quantities in UI
  document.querySelectorAll(".product-card .qty span").forEach(span => span.innerText = 0);

  // Update cart display
  updateCart();
}


function toggleCart() {
  document.getElementById("cart").classList.toggle("open");
}
