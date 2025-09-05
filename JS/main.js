

let cart = [];
let wishlist = [];
let orders = [];

try {
    cart = JSON.parse(localStorage.getItem("cart")) || [];
    wishlist = JSON.parse(localStorage.getItem("wishlist")) || [];
    orders = JSON.parse(localStorage.getItem("orders")) || [];
} catch (e) {
    // if storage is corrupted, reset
    cart = [];
    wishlist = [];
    orders = [];
    localStorage.removeItem("cart");
    localStorage.removeItem("wishlist");
    localStorage.removeItem("orders");
}


// Format number as Indian currency
function fmt(n) {
    return (n || 0).toLocaleString("en-IN");
}

// ---------------- LOAD PRODUCTS ----------------
function loadProductsJSON() {
    fetch("JSON/products.json")
        .then(res => res.json())
        .then(data => {
            PRODUCTS = data;
            populateFilters();
            if (document.getElementById("productList")) {
                renderProducts(PRODUCTS);
            }
        })
        .catch(err => console.error("Cannot load products.json", err));
}

function populateFilters() {
    const cats = [...new Set(PRODUCTS.map(p => p.category))];
    const fwear = [...new Set(PRODUCTS.map(p => p.footwear))];
    const colors = [...new Set(PRODUCTS.map(p => p.color))];
    const ages = [...new Set(PRODUCTS.map(p => p.age))];

    const catEl = document.getElementById("categoryFilter");
    const fwearEl = document.getElementById("footwearFilter");
    const colorEl = document.getElementById("colorFilter");
    const ageEl = document.getElementById("ageFilter");

    if (catEl) cats.forEach(c => catEl.append(new Option(c, c)));
    if (fwearEl) fwear.forEach(c => fwearEl.append(new Option(c, c)));
    if (colorEl) colors.forEach(c => colorEl.append(new Option(c, c)));
    if (ageEl) ages.forEach(a => ageEl.append(new Option(a, a)));
  
}


// ---------------- RENDER PRODUCTS ----------------
function renderProducts(list) {
    const wrap = document.getElementById("productList");
    if (!wrap) return;
    wrap.innerHTML = "";

    if (list.length === 0) {
        wrap.innerHTML = `<div class="col-12"><div class="alert alert-warning">No products found.</div></div>`;
        return;
    }

    list.forEach(p => {
        const col = document.createElement("div");
        col.className = "col-sm-6 col-md-4 col-lg-3";
        col.innerHTML = `
      <div class="card product-card h-100">
        <img src="${p.img}" class="card-img-top" style="height:300px;object-fit:cover">
        <div class="card-body d-flex flex-column">
          <h6 class="card-title">${p.name}</h6>
          <div class="small text-muted">${p.category} • ${p.color} • ${p.age} yrs</div>
          <div class="mt-2 mb-2">
            <span class="fw-bold">₹${fmt(p.price)}</span>
            ${p.mrp && p.mrp > p.price ? `<span class="text-muted text-decoration-line-through ms-2">₹${fmt(p.mrp)}</span>` : ""}
          </div>
          <div class="mt-auto d-flex gap-2">
            <button class="btn btn-primary btn-sm flex-grow-1" onclick="addToCart(${p.id})">Add to Cart</button>
            <button class="btn btn-outline-secondary btn-sm" onclick="toggleWishlist(${p.id})">
              <i class="fa fa-heart ${wishlist.includes(p.id) ? "text-danger" : ""}"></i>
            </button>
          </div>
        </div>
      </div>`;
        wrap.appendChild(col);
    });
}

// ---------------- FILTERS ----------------
function filterProducts() {
    const q = document.getElementById("searchInput")?.value?.toLowerCase() || "";
    const cat = document.getElementById("categoryFilter")?.value || "";
    const foot = document.getElementById("footwearFilter")?.value || "";
    const color = document.getElementById("colorFilter")?.value || "";
    const age = document.getElementById("ageFilter")?.value || "";
    const min = parseInt(document.getElementById("minPrice")?.value) || 0;
    const max = parseInt(document.getElementById("maxPrice")?.value) || 999999;

    const filtered = PRODUCTS.filter(p => {
        if (q && !p.name.toLowerCase().includes(q)) return false;
        if (cat && p.category !== cat) return false;
        if (foot && p.footwear !== foot) return false;
        if (color && p.color !== color) return false;
        if (age && p.age !== age) return false;
        if (p.price < min || p.price > max) return false;
        return true;
    });
 // ✅ if category is chosen, redirect to category.html
  if (cat) {
    window.location.href = `category.html?cat=${encodeURIComponent(cat)}`;
    return;
  }
  else {
    // All Categories → redirect without query param
    window.location.href = `category.html`;
  }
    renderProducts(filtered);
}



// ---------------- WISHLIST ----------------
function toggleWishlist(id) {
    id = Number(id);
  
    // toggle in-memory
    if (wishlist.includes(id)) {
      wishlist = wishlist.filter(x => x !== id);
    } else {
      wishlist.push(id);
    }
  
    // persist
    localStorage.setItem("wishlist", JSON.stringify(wishlist));
  
    // update navbar badge
    if (document.getElementById("wishlistCount")) {
      document.getElementById("wishlistCount").textContent = wishlist.length;
    }
  
    // update any product-card heart icons (buttons with data-wish-id)
    document.querySelectorAll(`button[data-wish-id]`).forEach(btn => {
      const bid = Number(btn.getAttribute("data-wish-id"));
      const icon = btn.querySelector("i.fa-heart");
      if (!icon) return;
      icon.classList.toggle("text-danger", wishlist.includes(bid));
    });
  
    // If wishlist modal is open, remove that row immediately
    const modalRow = document.querySelector(`#wishlistItems [data-wish-row="${id}"]`);
    if (modalRow) {
      // remove DOM row
      modalRow.remove();
  
      // if no rows left, show empty message
      const wrap = document.getElementById("wishlistItems");
      if (wrap && wrap.children.length === 0) {
        wrap.innerHTML = `<div class="text-muted">Wishlist is empty</div>`;
      }
    }
  
    console.log("Wishlist updated:", wishlist);
  }
  
  

  function openWishlist() {
    const wrap = document.getElementById("wishlistItems");
    if (!wrap) return alert("Wishlist not available here.");
  
    // normalize wishlist
    wishlist = Array.isArray(wishlist) ? wishlist.map(id => Number(id)) : [];
  
    if (wishlist.length === 0) {
      wrap.innerHTML = `<div class="text-muted">Wishlist is empty</div>`;
      new bootstrap.Modal("#wishlistModal").show();
      return;
    }
  
    wrap.innerHTML = "";
    wishlist.forEach(idRaw => {
      const id = Number(idRaw);
      const p = PRODUCTS.find(x => Number(x.id) === id || String(x.id) === String(id));
      if (!p) return;
  
      const row = document.createElement("div");
      row.className = "d-flex justify-content-between align-items-center mb-2";
      // mark the row so toggleWishlist can remove it immediately
      row.setAttribute("data-wish-row", id);
      row.innerHTML = `
        <div>
          <div class="fw-semibold">${p.name}</div>
          <div class="small text-muted">₹${fmt(p.price)}</div>
        </div>
        <div>
          <button class="btn btn-sm btn-primary me-2" onclick="addToCart(${p.id})">Add to Cart</button>
          <button class="btn btn-sm btn-danger" onclick="toggleWishlist(${p.id})">Remove</button>
        </div>`;
      wrap.appendChild(row);
    });
  
    new bootstrap.Modal("#wishlistModal").show();
  }
  

// ---------------- CART ----------------
function addToCart(id) {
    const p = PRODUCTS.find(x => x.id === id);
    if (!p) return;
    const item = cart.find(c => c.id === id);
    if (item) item.qty++;
    else cart.push({ ...p, qty: 1 });
    updateCart();
}

function increaseQty(id) {
    const it = cart.find(c => c.id === id);
    if (it) it.qty++;
    updateCart();
}
function decreaseQty(id) {
    const it = cart.find(c => c.id === id);
    if (!it) return;
    it.qty--;
    if (it.qty <= 0) cart = cart.filter(x => x.id !== id);
    updateCart();
}
function removeFromCart(id) {
    cart = cart.filter(c => c.id !== id);
    updateCart();
}
function clearCart(confirmNow = true) {
    if (confirmNow && !confirm("Clear entire cart?")) return;
    cart = [];
    updateCart();
}

// ---------------- UPDATE EVERYTHING ----------------
function updateCart() {
    localStorage.setItem("cart", JSON.stringify(cart));
    localStorage.setItem("wishlist", JSON.stringify(wishlist));

    // update navbar counts
    const cartCount = cart.reduce((s, i) => s + i.qty, 0);
    if (document.getElementById("cartCount")) {
        document.getElementById("cartCount").textContent = cartCount;
    }
    if (document.getElementById("wishlistCount")) {
        document.getElementById("wishlistCount").textContent = wishlist.length;
    }

    // update cart page if present
    if (document.getElementById("cartItems")) renderCart();
}



// ---------------- RENDER CART PAGE ----------------
function renderCart() {
    const wrap = document.getElementById('cartItems');
    if (!wrap) return;

    wrap.innerHTML = '';
    if (cart.length === 0) {
        wrap.innerHTML = '<div class="alert alert-secondary">Cart is empty</div>';
        updateTotals();

        // hide both button & checkout area when empty
        if (document.getElementById('checkoutBtn')) {
            document.getElementById('checkoutBtn').style.display = 'none';
        }
        if (document.getElementById('checkoutArea')) {
            document.getElementById('checkoutArea').style.display = 'none';
        }
        if (document.getElementById('totalsArea')) {document.getElementById('totalsArea').style.display = 'none';}
        return;
    }

    cart.forEach(it => {
        const row = document.createElement('div');
        row.className = 'd-flex align-items-center justify-content-between mb-3 border-bottom pb-2';
        row.innerHTML = `
        <div class="d-flex align-items-center" style="gap:.75rem">
          <img src="${it.img}" style="width:80px;height:60px;object-fit:cover;border-radius:.35rem">
          <div>
            <div class="fw-semibold">${it.name}</div>
            <div class="small text-muted">₹${fmt(it.price)} each</div>
          </div>
        </div>
        <div class="d-flex align-items-center" style="gap:.5rem">
          <button class="btn btn-outline-secondary qty-btn" onclick="decreaseQty(${it.id})">−</button>
          <div>${it.qty}</div>
          <button class="btn btn-outline-secondary qty-btn" onclick="increaseQty(${it.id})">+</button>
        </div>
        <div class="text-end">
          <div>₹${fmt(it.price * it.qty)}</div>
          <div class="mt-2"><button class="btn btn-sm btn-danger" onclick="removeFromCart(${it.id})">Remove</button></div>
        </div>`;
        wrap.appendChild(row);
    });

    updateTotals();

    // ✅ show only the button when items exist
    // ✅ show button if cart has items
    const checkoutBtn = document.getElementById('checkoutBtn');
    const checkoutArea = document.getElementById('checkoutArea');
if (document.getElementById('checkoutBtn')) document.getElementById('checkoutBtn').style.display = "inline-block";
  if (document.getElementById('checkoutArea')) document.getElementById('checkoutArea').style.display = "none";
  if (document.getElementById('totalsArea')) document.getElementById('totalsArea').style.display = "block";
}
/* ===== Promo / Discount system ===== */
const PROMOS = {
    "SAVE40": { type: "percent", value: 40, minCart: 0 },
    "MEGA70": { type: "percent", value: 70, minCart: 0 },
    "TWENTY": { type: "percent", value: 20, minCart: 0 },
    "FLAT200": { type: "fixed", value: 200, minCart: 500 }
  };
  
  // persisted applied promo
  let APPLIED_PROMO = JSON.parse(localStorage.getItem("appliedPromo")) || null;
  
  // compute promo amount from subtotal
  function computePromoAmount(subtotal, promo) {
    if (!promo) return 0;
    if (promo.type === "percent") {
      return Number(((subtotal * promo.value) / 100).toFixed(2));
    }
    if (promo.type === "fixed") {
      return Math.min(Number(promo.value), subtotal);
    }
    return 0;
  }
  
  // Apply promo code (UI)
  function applyPromoCode() {
    const code = (document.getElementById("promoCode")?.value || "").trim().toUpperCase();
    const msgEl = document.getElementById("promoMessage");
    if (!code) { msgEl.textContent = "Enter a promo code."; msgEl.className = "small text-danger"; return; }
  
    const promo = PROMOS[code];
    if (!promo) { msgEl.textContent = "Invalid promo code."; msgEl.className = "small text-danger"; return; }
  
    // expiry/minCart checks (if set in promo)
    if (promo.expires) {
      const now = new Date();
      const exp = new Date(promo.expires + "T23:59:59");
      if (now > exp) { msgEl.textContent = "This promo code has expired."; msgEl.className = "small text-danger"; return; }
    }
  
    const subtotal = cart.reduce((s,i) => s + i.price * i.qty, 0);
    if (promo.minCart && subtotal < promo.minCart) {
      msgEl.textContent = `Minimum cart ₹${promo.minCart} required.`; msgEl.className = "small text-danger"; return;
    }
  
    APPLIED_PROMO = { code, ...promo };
    localStorage.setItem("appliedPromo", JSON.stringify(APPLIED_PROMO));
    msgEl.textContent = `Applied ${code} — ${promo.type === "percent" ? promo.value + "% off" : "₹" + promo.value + " off"}`;
    msgEl.className = "small text-success";
  
    document.getElementById("applyPromoBtn").style.display = "none";
    document.getElementById("removePromoBtn").style.display = "inline-block";
    updateTotals();
  }
  
  // Remove promo
  function removePromoCode() {
    APPLIED_PROMO = null;
    localStorage.removeItem("appliedPromo");
    const msgEl = document.getElementById("promoMessage");
    msgEl.textContent = "Promo removed."; msgEl.className = "small text-muted";
    document.getElementById("promoCode").value = "";
    document.getElementById("applyPromoBtn").style.display = "inline-block";
    document.getElementById("removePromoBtn").style.display = "none";
    updateTotals();
  }
  
  /* Replace your existing updateTotals() with this version (it includes promo) */
  function updateTotals() {
    const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  
    // other discount logic (your existing rule)
    const otherDiscount = subtotal >= 5000 ? +(subtotal * 0.1).toFixed(2) : 0;
  
    // promo discount
    const promoDiscount = computePromoAmount(subtotal, APPLIED_PROMO);
  
    // final total
    const finalTotal = +(subtotal - otherDiscount - promoDiscount).toFixed(2);
  
    // Update DOM
    if (document.getElementById("cartTotal")) document.getElementById("cartTotal").textContent = fmt(subtotal);
    if (document.getElementById("discount")) document.getElementById("discount").textContent = fmt(otherDiscount);
    if (document.getElementById("promoDiscount")) document.getElementById("promoDiscount").textContent = fmt(promoDiscount);
    if (document.getElementById("finalTotal")) document.getElementById("finalTotal").textContent = fmt(finalTotal);
  
    // toggle checkout button visibility
    if (document.getElementById('checkoutBtn')) {
      document.getElementById('checkoutBtn').style.display = cart.length > 0 ? 'inline-block' : 'none';
    }
  
    // persist applied promo (if any)
    if (APPLIED_PROMO) localStorage.setItem("appliedPromo", JSON.stringify(APPLIED_PROMO));
  }
  
  /* Replace or merge this into your completeCheckout() to persist promo details in the order */
  function completeCheckout() {
    if (cart.length === 0) return alert('Cart is empty.');
    const orderId = "ORD" + Date.now();
    const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
    const otherDiscount = subtotal >= 5000 ? +(subtotal * 0.1).toFixed(2) : 0;
    const promoDiscount = computePromoAmount(subtotal, APPLIED_PROMO);
    const finalTotal = +(subtotal - otherDiscount - promoDiscount).toFixed(2);
  
    const order = {
      id: orderId,
      date: new Date().toISOString(),
      items: cart,
      subtotal,
      otherDiscount,
      promo: APPLIED_PROMO ? { code: APPLIED_PROMO.code, ...APPLIED_PROMO } : null,
      promoDiscount,
      finalTotal,
      paymentMethod: document.getElementById("payMethod")?.value || "Demo"
    };
  
    orders.push(order);
    localStorage.setItem("orders", JSON.stringify(orders));
  
    generateOrderInvoice(order);
  
    // clear cart and promo
    cart = [];
    APPLIED_PROMO = null;
    localStorage.removeItem("cart");
    localStorage.removeItem("appliedPromo");
    updateCart();
    updateTotals();
  
    alert("Payment successful! Order ID: " + orderId);
  }
  
  /* Wire buttons and initial state on page load */
  document.addEventListener("DOMContentLoaded", () => {
    const applyBtn = document.getElementById("applyPromoBtn");
    const removeBtn = document.getElementById("removePromoBtn");
    if (applyBtn) applyBtn.addEventListener("click", applyPromoCode);
    if (removeBtn) removeBtn.addEventListener("click", removePromoCode);
  
    // restore persisted promo UI
    if (APPLIED_PROMO) {
      document.getElementById("promoCode").value = APPLIED_PROMO.code || "";
      document.getElementById("applyPromoBtn")?.style.setProperty("display","none");
      document.getElementById("removePromoBtn")?.style.setProperty("display","inline-block");
      document.getElementById("promoMessage").textContent = `Applied ${APPLIED_PROMO.code}`;
      document.getElementById("promoMessage").className = "small text-success";
    }
  
    // refresh totals at start
    updateTotals();
  });

// ---------------- CHECKOUT ----------------
function proceedToCheckout() {
    if (cart.length === 0) return alert('Cart is empty.');
    const area = document.getElementById('checkoutArea');
    if (area) area.style.display = 'block';
    // optionally scroll down
    window.scrollTo(0, document.body.scrollHeight);
}

// ---------------- INVOICE ----------------
function generateOrderInvoice(order) {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    let y = 20;
  
    // ✅ Get logged-in username from localStorage (fallback: Guest)
    const user = JSON.parse(localStorage.getItem("loggedInUser")) || { username: "Guest" };
  
    // ✅ Add logo centered
    const imgWidth = 50;
    const imgHeight = 20;
    const imgX = (pageWidth - imgWidth) / 2; // center horizontally
    doc.addImage("Images/VTS kids logo.png", "PNG", imgX, y, imgWidth, imgHeight);
    y += imgHeight + 10;
  
    // ✅ Add Title centered
    doc.setFontSize(16);
    doc.text("Vetri Kids Store - Invoice", pageWidth / 2, y, { align: "center" });
    y += 12;
  
    // ✅ User details
    doc.setFontSize(11);
    doc.text(`Customer: ${user.username}`, 20, y); 
    y += 8;
  
    // ✅ Order details
    doc.text("Order ID: " + order.id, 20, y); y += 6;
    doc.text("Date: " + new Date(order.date).toLocaleString(), 20, y); y += 8;
  
    doc.text("-----------------------------", 20, y); y += 6;
  
    // ✅ Items
    order.items.forEach((it, idx) => {
      doc.text(`${idx + 1}. ${it.name} x${it.qty} = Rs ${fmt(it.price * it.qty)}`, 20, y);
      y += 6;
    });
  
    doc.text("-----------------------------", 20, y); y += 6;
  
    // ✅ Totals
    doc.text(`Subtotal: Rs ${fmt(order.subtotal)}`, 20, y); y += 6;
    doc.text(`Discount: Rs ${fmt(order.discount)}`, 20, y); y += 6;
    doc.setFontSize(12).text(`Final Total: Rs ${fmt(order.finalTotal)}`, 20, y);
    y += 12;
  
    // ✅ Thank you note (centered)
    doc.setFontSize(11);
    doc.text("Thank you for shopping with Vetri Kids Store!", pageWidth / 2, y, { align: "center" });
  
    // ✅ Save
    doc.save(`${order.id}_invoice.pdf`);
  }
  

// ---------------- TRACK ORDER ----------------
function checkOrder() {
    const id = document.getElementById("trackInput")?.value?.trim();
    const resWrap = document.getElementById("trackResult");
    if (!id) {
        resWrap.innerHTML = "<div class='text-danger'>Enter order id</div>";
        return;
    }

    const ord = orders.find(o => o.id === id);
    if (!ord) {
        resWrap.innerHTML = "<div class='text-warning'>Order not found</div>";
        return;
    }

    resWrap.innerHTML = `<div><strong>Order ${ord.id}</strong><br/>Date: ${new Date(ord.date).toLocaleString()}<br/>Items: ${ord.items.length}<br/>Total: ₹${fmt(ord.finalTotal)}</div>`;
}

// ---------------- INIT ----------------
document.addEventListener("DOMContentLoaded", () => {
    loadProductsJSON();
    updateCart();
});

  // current year
  document.getElementById('year').textContent = new Date().getFullYear();

  // back to top behaviour
  const btt = document.getElementById('backToTop');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 300) btt.style.display = 'block';
    else btt.style.display = 'none';
  });
  btt.addEventListener('click', () => window.scrollTo({ top:0, behavior: 'smooth' }));

// hide search icon while typing and perform search on Enter
document.addEventListener("DOMContentLoaded", () => {
    const searchInput = document.getElementById("searchInput");
    const searchIcon = document.querySelector(".search-icon"); // your <i class="fa fa-search search-icon">
    const searchBtn = document.querySelector("button[onclick='filterProducts()'], button[onclick='applyFilters()'], button[onclick='searchProducts()']");
  
    if (searchInput) {
      // hide icon when user types; show when empty
      searchInput.addEventListener("input", (e) => {
        if (!searchIcon) return;
        searchIcon.style.display = (e.target.value && e.target.value.trim().length > 0) ? "none" : "inline-block";
      });
  
      // trigger filter on Enter key
      searchInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          // prefer applyFilters (category page) else fallback to filterProducts
          if (typeof applyFilters === "function") applyFilters();
          else if (typeof filterProducts === "function") filterProducts();
          else if (searchBtn) searchBtn.click();
        }
      });
    }
  
    // initial icon visibility (in case value is pre-filled)
    if (searchInput && searchIcon) {
      searchIcon.style.display = (searchInput.value && searchInput.value.trim().length > 0) ? "none" : "inline-block";
    }
  });
  