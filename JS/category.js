let CATEGORY = "";        // empty means "All"
let CATEGORY_RAW = "All"; // for title
let PRODUCTS = [];

function getCategoryFromURL() {
  const params = new URLSearchParams(window.location.search);
  const raw = (params.get("category") || "All").trim();
  CATEGORY_RAW = raw;
  CATEGORY = raw.toLowerCase() === "all" ? "" : raw;
  document.getElementById("categoryTitle").textContent = CATEGORY ? CATEGORY_RAW : "All Products";

  // ✅ Show category bar only when "All"
  const bar = document.getElementById("categorybar");
  if (!CATEGORY){
    bar.innerHTML = `
  <a href="category.html?category=Boys Fashion">Boys Fashion</a>
  <a href="category.html?category=Girls Fashion">Girls Fashion</a>
  <a href="category.html?category=Footwear">Footwear</a>
  <a href="category.html?category=Toys">Toys</a>
  <a href="category.html?category=Diapering">Diapering</a>
  <a href="category.html?category=Bath">Bath</a>
`;
    bar.style.display = "flex";
  } else {
    bar.style.display = "none";
  }
  if (CATEGORY){
    bar.innerHTML = `
  <a href="category.html?category=Boys Fashion">Boys Fashion</a>
  <a href="category.html?category=Girls Fashion">Girls Fashion</a>
  <a href="category.html?category=Footwear">Footwear</a>
  <a href="category.html?category=Toys">Toys</a>
  <a href="category.html?category=Diapering">Diapering</a>
  <a href="category.html?category=Bath">Bath</a>
`;
    bar.style.display = "flex";
  } else {
    bar.style.display = "none";
  }
}


function matchesCategory(p, cat) {
  // supports category as string or array
  if (!cat) return true; // All
  const val = p.category;
  if (Array.isArray(val)) return val.some(c => (c || "").toLowerCase() === cat.toLowerCase());
  return ((val || "").toLowerCase() === cat.toLowerCase());
}

function renderProducts(list) {
  const container = document.getElementById("productsContainer");
  if (!list.length) {
    container.innerHTML = `<div class="alert alert-warning">No products found.</div>`;
    return;
  }
  container.innerHTML = list.map(p => `
<div class="col-6 col-md-4 mb-4">
  <div class="card h-100">
    <img src="${p.img}" class="card-img-top" alt="${p.name}">
    <div class="card-body">
      <h6 class="mb-1">${p.name}</h6>
      <p class="mb-2">
        ₹${p.price}
        ${p.mrp && p.mrp > p.price ? `<del class="text-muted ms-1">₹${p.mrp}</del>` : ""}
      </p>
      <button class="btn btn-sm btn-primary" onclick="addToCart(${p.id})">Add to Cart</button>

      <!-- ✅ Use toggleWishlist instead of addToWishlist -->
      <button class="btn btn-sm btn-outline-secondary" data-wish-id="${p.id}" onclick="toggleWishlist(${p.id})">
        <i class="fa fa-heart ${wishlist.includes(p.id) ? "text-danger" : ""}"></i>
      </button>
    </div>
  </div>
</div>
`).join("");
}
function clearFilters() {
  // 1) Clear standard inputs (keeps same list you had)
  ["searchInput", "categoryFilter", "footwearFilter", "colorFilter", "ageFilter", "minPrice", "maxPrice"].forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    // if it's a select or input, reset value
    el.value = "";
    // if it's a select with options, select first option (defensive)
    if (el.tagName === "SELECT") el.selectedIndex = 0;
  });

  // 2) If you have custom checkbox filters (generated lists), uncheck them too
  document.querySelectorAll(".filter-checkbox").forEach(cb => {
    cb.checked = false;
  });


  let listToRender = PRODUCTS || [];

  if (typeof CATEGORY !== "undefined" && CATEGORY) {
    // if there's a helper function, prefer it
    if (typeof matchesCategory === "function") {
      listToRender = (PRODUCTS || []).filter(p => matchesCategory(p, CATEGORY));
    } else {
      const catLower = String(CATEGORY).toLowerCase();
      listToRender = (PRODUCTS || []).filter(p => {
        const val = p.category;
        if (Array.isArray(val)) return val.some(v => String(v).toLowerCase() === catLower);
        return String(val || "").toLowerCase() === catLower;
      });
    }
  } else {
    // no category context → all products
    listToRender = PRODUCTS || [];
  }

  // 4) Recompute filter counts (if you have that function) and render
  if (typeof updateFilterCounts === "function") updateFilterCounts(listToRender);
  if (typeof refreshActiveChips === "function") refreshActiveChips();

  // finally render the right list
  if (typeof renderProducts === "function") renderProducts(listToRender);
}


function applyFilters() {
  const color = document.getElementById("colorFilter").value;
  const age = document.getElementById("ageFilter").value;
  const min = parseInt(document.getElementById("minPrice").value) || 0;
  const max = parseInt(document.getElementById("maxPrice").value) || 999999;

  let result = PRODUCTS.filter(p => matchesCategory(p, CATEGORY));

  if (color) result = result.filter(p => p.color === color);
  if (age) result = result.filter(p => p.age === age);
  result = result.filter(p => p.price >= min && p.price <= max);

  renderProducts(result);
}

function populateFilters() {
  const colorEl = document.getElementById("colorFilter");
  const ageEl = document.getElementById("ageFilter");

  colorEl.innerHTML = `<option value="">All</option>`;
  ageEl.innerHTML = `<option value="">All</option>`;

  const baseList = PRODUCTS.filter(p => matchesCategory(p, CATEGORY));

  const colors = [...new Set(baseList.map(p => p.color).filter(Boolean))];
  const ages = [...new Set(baseList.map(p => p.age).filter(Boolean))];

  colors.forEach(c => colorEl.append(new Option(c, c)));
  ages.forEach(a => ageEl.append(new Option(a, a)));

  // ✅ Hide color filter only for Diapering & Bath
  if (["diapering", "bath"].includes(CATEGORY.toLowerCase())) {
    const colorGroup = document.getElementById("colorFilterGroup");
    if (colorGroup) colorGroup.style.display = "none";
  } else {
    const colorGroup = document.getElementById("colorFilterGroup");
    if (colorGroup) colorGroup.style.display = "block";
    if (colorEl) {
      colorEl.innerHTML = `<option value="">All</option>`;
      colors.forEach(c => colorEl.append(new Option(c, c)));
    }
  }

}
function applySorting() {
  const sortValue = document.getElementById("sortBy").value;

  // take current filtered list
  let result = PRODUCTS.filter(p => matchesCategory(p, CATEGORY));

  // apply other filters (color, age, price)
  const color = document.getElementById("colorFilter").value;
  const age   = document.getElementById("ageFilter").value;
  const min   = parseInt(document.getElementById("minPrice").value) || 0;
  const max   = parseInt(document.getElementById("maxPrice").value) || 999999;

  if (color) result = result.filter(p => p.color === color);
  if (age) result = result.filter(p => p.age === age);
  result = result.filter(p => p.price >= min && p.price <= max);

  // ✅ Apply sorting
  if (sortValue === "brand") {
    result.sort((a, b) => (a.brand || "").localeCompare(b.brand || ""));
  } else if (sortValue === "priceLow") {
    result.sort((a, b) => a.price - b.price);
  } else if (sortValue === "priceHigh") {
    result.sort((a, b) => b.price - a.price);
  } else if (sortValue === "newest") {
    result.sort((a, b) => new Date(b.dateAdded || 0) - new Date(a.dateAdded || 0));
  }

  // re-render
  renderProducts(result);
}


document.addEventListener("DOMContentLoaded", () => {
  getCategoryFromURL();
  fetch("JSON/products.json")
    .then(r => r.json())
    .then(data => {
      PRODUCTS = data;
      populateFilters();
      applyFilters(); // shows All or the chosen category immediately
    })
    .catch(e => console.error("Error loading products.json", e));
});
