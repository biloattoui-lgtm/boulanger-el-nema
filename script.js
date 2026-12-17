const products = [
  { id: "baguette", name: "Baguette tradition", price: 1.20, desc: "Cuisson au four, croustillant." , emoji:"🥖"},
  { id: "pain_levain", name: "Pain au levain", price: 3.80, desc: "Fermentation naturelle.", emoji:"🍞"},
  { id: "pain_choco", name: "Pain au chocolat", price: 2.50, desc: "Pâte feuilletée + chocolat.", emoji:"🍫"},
  { id: "complet", name: "Pain complet", price: 3.20, desc: "Graines & céréales.", emoji:"🌾"}
];

let cart = {}; // {id: qty}

const els = {
  products: document.getElementById("products"),
  cartBtn: document.getElementById("cartBtn"),
  cartCount: document.getElementById("cartCount"),
  cartModal: document.getElementById("cartModal"),
  closeCart: document.getElementById("closeCart"),
  cartItems: document.getElementById("cartItems"),
  cartTotal: document.getElementById("cartTotal"),
  clearCart: document.getElementById("clearCart"),
  total: document.getElementById("total"),
  checkoutBtn: document.getElementById("checkoutBtn"),
  msg: document.getElementById("msg"),
};

function formatEUR(n){
  return (Math.round(n * 100) / 100).toFixed(2);
}

function cartTotal(){
  let total = 0;
  for (const [id, qty] of Object.entries(cart)) {
    const p = products.find(x => x.id === id);
    if (p) total += p.price * qty;
  }
  return total;
}

function updateCartUI(){
  const count = Object.values(cart).reduce((a,b)=>a+b,0);
  els.cartCount.textContent = count;
  els.cartTotal.textContent = formatEUR(cartTotal());
  els.total.textContent = formatEUR(cartTotal());
  renderCartItems();
}

function renderProducts(){
  els.products.innerHTML = "";
  products.forEach(p => {
    const card = document.createElement("div");
    card.className = "card";
    const qty = cart[p.id] || 0;

    card.innerHTML = `
      <div style="font-size:30px">${p.emoji}</div>
      <h4>${p.name}</h4>
      <div class="row">
        <div>
          <div class="price">${formatEUR(p.price)} €</div>
          <small>${p.desc}</small>
        </div>
      </div>
      <div class="row">
        <div class="stepper">
          <button aria-label="retirer" data-minus="${p.id}">−</button>
          <span id="qty-${p.id}">${qty}</span>
          <button aria-label="ajouter" data-plus="${p.id}">+</button>
        </div>
        <div style="color:var(--muted);font-size:13px">x${qty}</div>
      </div>
    `;

    els.products.appendChild(card);

    card.querySelector(`[data-minus="${p.id}"]`).addEventListener("click", () => changeQty(p.id, -1));
    card.querySelector(`[data-plus="${p.id}"]`).addEventListener("click", () => changeQty(p.id, +1));
  });
}

function changeQty(id, delta){
  cart[id] = (cart[id] || 0) + delta;
  if (cart[id] <= 0) delete cart[id];
  updateCartUI();
  // update displayed qty on product cards
  for (const p of products) {
    const span = document.getElementById(`qty-${p.id}`);
    if (span) span.textContent = cart[p.id] || 0;
  }
}

function renderCartItems(){
  els.cartItems.innerHTML = "";
  const entries = Object.entries(cart);
  if (entries.length === 0){
    els.cartItems.innerHTML = `<p class="muted" style="margin:0">Votre panier est vide.</p>`;
    return;
  }
  entries.forEach(([id, qty]) => {
    const p = products.find(x => x.id === id);
    const totalLine = p.price * qty;

    const row = document.createElement("div");
    row.className = "cart-item";
    row.innerHTML = `
      <div>
        <strong>${p.emoji} ${p.name}</strong>
        <div class="muted">Prix: ${formatEUR(p.price)} €</div>
      </div>
      <div class="cart-actions">
        <button aria-label="moins" data-min="${id}">−</button>
        <div style="min-width:28px;text-align:center;font-weight:800">${qty}</div>
        <button aria-label="plus" data-plus="${id}">+</button>
      </div>
      <div style="min-width:90px;text-align:right">
        <strong>${formatEUR(totalLine)} €</strong>
      </div>
    `;
    els.cartItems.appendChild(row);

    row.querySelector(`[data-min="${id}"]`).addEventListener("click", () => changeQty(id, -1));
    row.querySelector(`[data-plus="${id}"]`).addEventListener("click", () => changeQty(id, +1));
  });
}

function showCart(){
  els.cartModal.classList.add("show");
  els.cartModal.setAttribute("aria-hidden","false");
}

function hideCart(){
  els.cartModal.classList.remove("show");
  els.cartModal.setAttribute("aria-hidden","true");
}

els.cartBtn.addEventListener("click", () => showCart());
els.closeCart.addEventListener("click", hideCart);
els.cartModal.addEventListener("click", (e) => {
  if (e.target === els.cartModal) hideCart();
});
els.clearCart.addEventListener("click", () => {
  cart = {};
  updateCartUI();
  renderProducts();
});

els.checkoutBtn.addEventListener("click", () => {
  const name = document.getElementById("name").value.trim();
  const phone = document.getElementById("phone").value.trim();
  const address = document.getElementById("address").value.trim();
  const delivery = document.querySelector('input[name="delivery"]:checked')?.value;

  const total = cartTotal();
  if (total <= 0) {
    els.msg.textContent = "Ajoutez des produits au panier avant de valider.";
    return;
  }
  if (!name || !phone) {
    els.msg.textContent = "Veuillez saisir votre nom et téléphone.";
    return;
  }
  if (delivery === "livraison" && !address) {
    els.msg.textContent = "Pour la livraison, veuillez saisir votre adresse.";
    return;
  }

  const orderLines = Object.entries(cart)
    .map(([id, qty]) => {
      const p = products.find(x => x.id === id);
      return `- ${p.name} x${qty} (${formatEUR(p.price)} €)`;
    }).join("\n");

  const summary =
`Nouvelle commande
Nom: ${name}
Téléphone: ${phone}
Mode: ${delivery}
Adresse: ${delivery === "livraison" ? address : "(retrait boutique)"}
Total: ${formatEUR(total)} €
Articles:
${orderLines}
`;

  // Ici on ouvre un mail (à adapter)
  const mailto = `mailto:contact@votreboulangerie.com?subject=${encodeURIComponent("Commande pain")}&body=${encodeURIComponent(summary)}`;
  window.location.href = mailto;

  els.msg.textContent = "Commande prête ! Vérifiez votre email (contact@votreboulangerie.com).";
});

renderProducts();
updateCartUI();
