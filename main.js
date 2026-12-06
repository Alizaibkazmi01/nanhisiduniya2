/* ===== HELPERS ===== */
const $ = (s) => document.querySelector(s);
const rupee = (n) => "₹" + Number(n).toLocaleString("en-IN");
const findProduct = (id) => PRODUCTS.find((p) => p.id === Number(id));

/* ===== CART (saved in the browser, survives refresh) ===== */
function getCart() {
  try { return (JSON.parse(localStorage.getItem("cart")) || []).filter((i) => findProduct(i.id)); }
  catch (e) { return []; }
}
function saveCart(cart) {
  try { localStorage.setItem("cart", JSON.stringify(cart)); } catch (e) {}
  updateBadge();
}
function updateBadge() {
  const b = $("#badge");
  if (b) b.textContent = getCart().reduce((sum, i) => sum + i.qty, 0);
}
function addToCart(id) {
  const cart = getCart();
  const item = cart.find((i) => i.id === id);
  item ? item.qty++ : cart.push({ id, qty: 1 });
  saveCart(cart);
  toast("Added to cart ✓");
}
function changeQty(id, step) {
  const cart = getCart();
  cart.find((i) => i.id === id).qty += step;
  saveCart(cart.filter((i) => i.qty > 0));
  renderCart();
}
function removeItem(id) {
  saveCart(getCart().filter((i) => i.id !== id));
  renderCart();
}
function toast(text) {
  const t = document.createElement("div");
  t.className = "toast";
  t.textContent = text;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 1500);
}

/* ===== HEADER, FOOTER, WHATSAPP BUTTON (same on every page) ===== */
function buildLayout() {
  const page = location.pathname.split("/").pop() || "index.html";
  const links = [["index.html", "Home"], ["shop.html", "Shop"], ["about.html", "About"], ["contact.html", "Contact"]];
  $("#site-header").innerHTML =
    `<div class="offer-bar">${SHOP.offer}</div>
     <div class="nav wrap">
       <a class="logo" href="index.html">🧸 ${SHOP.name}</a>
       <nav id="menu">${links.map(([h, t]) => `<a href="${h}" class="${h === page ? "active" : ""}">${t}</a>`).join("")}</nav>
       <a class="cart-link" href="cart.html" aria-label="Open cart">🛒<span id="badge">0</span></a>
       <button id="burger" aria-label="Open menu">☰</button>
     </div><div class="rainbow"></div>`;
  $("#site-footer").innerHTML =
    `<div class="wrap"><p><b>${SHOP.name}</b></p><p>${SHOP.address}</p>
     <p>Call: <a href="tel:${SHOP.phone.replace(/\s/g, "")}">${SHOP.phone}</a></p></div>`;
  document.body.insertAdjacentHTML("beforeend",
    `<a class="wa" href="https://wa.me/${SHOP.whatsapp}?text=${encodeURIComponent("Hello! I want to know about your products.")}" target="_blank" rel="noopener" aria-label="Chat on WhatsApp">💬</a>`);
  $("#burger").onclick = () => $("#menu").classList.toggle("open");
  document.querySelectorAll("[data-shop]").forEach((el) => (el.textContent = SHOP[el.dataset.shop]));
}

/* ===== PRODUCT CARD (used on home and shop) ===== */
const card = (p) =>
  `<article class="card"><a href="product.html?id=${p.id}">
     <img src="${p.image}" alt="${p.name}, ${p.category.toLowerCase()} for babies" loading="lazy"><h3>${p.name}</h3></a>
     <p class="price">${rupee(p.price)}</p>
     <button class="btn" onclick="addToCart(${p.id})">Add to Cart</button></article>`;

function renderHome() {
  const box = $("#featured");
  if (box) box.innerHTML = PRODUCTS.slice(0, 4).map(card).join("");
}

/* ===== SHOP PAGE: search, filters, sorting ===== */
function initShop() {
  if (!$("#grid")) return;
  const fill = (id, key) => [...new Set(PRODUCTS.map((p) => p[key]))].forEach((v) => $(id).add(new Option(v, v)));
  fill("#cat", "category");
  fill("#age", "age");
  ["q", "cat", "age", "sort"].forEach((id) => $("#" + id).addEventListener("input", renderShop));
  renderShop();
}
function renderShop() {
  const q = $("#q").value.toLowerCase(), cat = $("#cat").value, age = $("#age").value, sort = $("#sort").value;
  const list = PRODUCTS.filter((p) => (!cat || p.category === cat) && (!age || p.age === age) && p.name.toLowerCase().includes(q));
  if (sort === "low") list.sort((a, b) => a.price - b.price);
  if (sort === "high") list.sort((a, b) => b.price - a.price);
  $("#grid").innerHTML = list.map(card).join("") || "<p>No products found. Try another search.</p>";
}

/* ===== PRODUCT PAGE (product.html?id=1) ===== */
function renderProduct() {
  const box = $("#product");
  if (!box) return;
  const p = findProduct(new URLSearchParams(location.search).get("id"));
  if (!p) { box.innerHTML = `<p>Product not found. <a href="shop.html"><b>Back to shop</b></a></p>`; return; }
  document.title = `${p.name} | ${SHOP.name}`;
  $("meta[name=description]").content = p.desc;
  const sizes = p.category === "Clothes"
    ? `<h2>Size guide (approx.)</h2><table><tr><th>Age</th><th>Height</th></tr><tr><td>0-3 months</td><td>50-60 cm</td></tr><tr><td>3-6 months</td><td>60-67 cm</td></tr><tr><td>6-12 months</td><td>67-75 cm</td></tr><tr><td>1-2 years</td><td>75-90 cm</td></tr></table>`
    : p.category === "Shoes" ? `<p>Not sure about the size? Message us on WhatsApp with your baby's age.</p>` : "";
  box.innerHTML =
    `<img src="${p.image}" alt="${p.name}, ${p.category.toLowerCase()} for babies">
     <div><h1>${p.name}</h1><p>${p.category} · ${p.age}</p><p class="price">${rupee(p.price)}</p><p>${p.desc}</p>
     <button class="btn" onclick="addToCart(${p.id})">Add to Cart</button>${sizes}</div>`;
}

/* ===== CART PAGE AND CHECKOUT ===== */
function renderCart() {
  const box = $("#cart-items");
  if (!box) return;
  const cart = getCart();
  $("#checkout").hidden = !cart.length;
  if (!cart.length) { box.innerHTML = `<p>Your cart is empty. <a href="shop.html"><b>Start shopping</b></a></p>`; return; }
  let total = 0;
  box.innerHTML = cart.map((i) => {
    const p = findProduct(i.id);
    total += p.price * i.qty;
    return `<div class="row"><img src="${p.image}" alt="${p.name}">
      <div><h3>${p.name}</h3><p>${rupee(p.price)}</p></div>
      <div class="qty"><button onclick="changeQty(${p.id},-1)" aria-label="Less">−</button><span>${i.qty}</span><button onclick="changeQty(${p.id},1)" aria-label="More">+</button></div>
      <button class="rm" onclick="removeItem(${p.id})">Remove</button></div>`;
  }).join("") + `<p class="total">Total: ${rupee(total)}</p>`;
}
function initCheckout() {
  const form = $("#order-form");
  if (!form) return;
  $("#upi-id").textContent = SHOP.upiId;
  form.addEventListener("change", () => ($("#upi-box").hidden = form.elements.pay.value !== "UPI"));
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const f = form.elements;
    let total = 0;
    const lines = getCart().map((i) => {
      const p = findProduct(i.id);
      total += p.price * i.qty;
      return `• ${p.name} × ${i.qty} = ${rupee(p.price * i.qty)}`;
    });
    const msg = `*New order: ${SHOP.name}*\n\n${lines.join("\n")}\n\n*Total: ${rupee(total)}*\nPayment: ${f.pay.value === "UPI" ? "UPI (screenshot to follow)" : "Cash on Delivery"}\n\nName: ${f.cname.value}\nPhone: ${f.cphone.value}\nAddress: ${f.caddress.value}`;
    window.open(`https://wa.me/${SHOP.whatsapp}?text=${encodeURIComponent(msg)}`, "_blank");
  });
}

/* ===== START ===== */
buildLayout(); updateBadge(); renderHome(); initShop(); renderProduct(); renderCart(); initCheckout();
