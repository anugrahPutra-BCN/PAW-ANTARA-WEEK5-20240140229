// ==========================================================
// Tugas PAW Week 5 — Fetch API dengan JavaScript native
// Sumber data: https://dummyjson.com/products
// ==========================================================

const API_URL = "https://dummyjson.com/products?limit=30";

// Ambil semua elemen yang dibutuhkan
const loadingState = document.getElementById("loadingState");
const errorState = document.getElementById("errorState");
const emptyState = document.getElementById("emptyState");
const productGrid = document.getElementById("productGrid");
const errorMessage = document.getElementById("errorMessage");
const statusLine = document.getElementById("statusLine");
const searchInput = document.getElementById("searchInput");
const reloadBtn = document.getElementById("reloadBtn");
const retryBtn = document.getElementById("retryBtn");

// Menyimpan seluruh produk agar bisa difilter tanpa fetch ulang
let allProducts = [];

// Utility: tampilkan hanya satu "state" section, sembunyikan sisanya
function showState(state) {
  loadingState.hidden = state !== "loading";
  errorState.hidden = state !== "error";
  emptyState.hidden = state !== "empty";
  productGrid.hidden = state !== "success";
}

// Format angka menjadi format mata uang USD sederhana
function formatPrice(price) {
  return `$${Number(price).toFixed(2)}`;
}

// Membuat satu kartu produk (DOM element) dari data produk
function createProductCard(product) {
  const card = document.createElement("article");
  card.className = "product-card";

  card.innerHTML = `
    <img
      class="product-card__image"
      src="${product.thumbnail}"
      alt="${product.title}"
      loading="lazy"
      onerror="this.src='https://via.placeholder.com/200x170?text=No+Image'"
    >
    <div class="product-card__body">
      <span class="product-card__category">${product.category}</span>
      <h2 class="product-card__title">${product.title}</h2>
      <p class="product-card__desc">${product.description}</p>
      <div class="product-card__footer">
        <span class="product-card__price">${formatPrice(product.price)}</span>
        <span class="product-card__rating">⭐ ${product.rating}</span>
      </div>
    </div>
  `;

  return card;
}

// Render daftar produk ke dalam grid
function renderProducts(products) {
  productGrid.innerHTML = "";

  if (!products.length) {
    showState("empty");
    return;
  }

  const fragment = document.createDocumentFragment();
  products.forEach((product) => {
    fragment.appendChild(createProductCard(product));
  });
  productGrid.appendChild(fragment);

  showState("success");
}

// Fungsi utama: mengambil data dari API menggunakan fetch()
async function fetchProducts() {
  showState("loading");
  statusLine.textContent = "Menghubungi API…";

  try {
    const response = await fetch(API_URL);

    // Penanganan error jika response tidak berhasil (contoh: 404, 500)
    if (!response.ok) {
      throw new Error(`Server merespons dengan status ${response.status}`);
    }

    const data = await response.json();

    if (!data.products || !Array.isArray(data.products)) {
      throw new Error("Format data dari API tidak sesuai yang diharapkan.");
    }

    allProducts = data.products;
    statusLine.textContent = `Berhasil memuat ${allProducts.length} produk dari API.`;
    renderProducts(allProducts);

  } catch (error) {
    // Penanganan error jaringan (mis. tidak ada koneksi internet) juga masuk ke sini
    console.error("Gagal mengambil data produk:", error);
    errorMessage.textContent = error.message || "Terjadi kesalahan yang tidak diketahui.";
    statusLine.textContent = "Gagal memuat data.";
    showState("error");
  }
}

// Filter produk berdasarkan kata kunci pencarian (judul atau kategori)
function filterProducts(keyword) {
  const query = keyword.trim().toLowerCase();

  if (!query) {
    renderProducts(allProducts);
    return;
  }

  const filtered = allProducts.filter((product) =>
    product.title.toLowerCase().includes(query) ||
    product.category.toLowerCase().includes(query)
  );

  renderProducts(filtered);
}

// ---------- Event listeners ----------

searchInput.addEventListener("input", (e) => {
  filterProducts(e.target.value);
});

reloadBtn.addEventListener("click", fetchProducts);
retryBtn.addEventListener("click", fetchProducts);

// Jalankan fetch pertama kali saat halaman dimuat
fetchProducts();
