// ─── DOM references ───────────────────────────────────────────────────────────
const qInput         = document.getElementById('q');
const categoryInput  = document.getElementById('category');
const minPriceInput  = document.getElementById('minPrice');
const maxPriceInput  = document.getElementById('maxPrice');
const errorMsg       = document.getElementById('errorMsg');
const resultsMeta    = document.getElementById('resultsMeta');
const resultsContainer = document.getElementById('resultsContainer');

// ─── Search function ──────────────────────────────────────────────────────────
async function doSearch() {
  hideError();

  const q        = qInput.value.trim();
  const category = categoryInput.value.trim();
  const minPrice = minPriceInput.value.trim();
  const maxPrice = maxPriceInput.value.trim();

  // Client-side price validation
  if (minPrice !== '' && maxPrice !== '' && Number(minPrice) > Number(maxPrice)) {
    showError('Invalid price range: Min Price cannot be greater than Max Price.');
    return;
  }

  // Build query string
  const params = new URLSearchParams();
  if (q)        params.append('q', q);
  if (category) params.append('category', category);
  if (minPrice) params.append('minPrice', minPrice);
  if (maxPrice) params.append('maxPrice', maxPrice);

  showLoading();

  try {
    const response = await fetch(`https://zeerostock-project.onrender.com/search?${params.toString()}`);

    // Handle server-side error (e.g. 400 Invalid price range)
    if (!response.ok) {
      const err = await response.json();
      showError(err.message || 'Something went wrong. Please try again.');
      clearResults();
      return;
    }

    const data = await response.json();
    renderResults(data);

  } catch (err) {
    showError('Could not reach the server. Make sure the backend is running.');
    clearResults();
  }
}

// ─── Reset function ───────────────────────────────────────────────────────────
function resetSearch() {
  qInput.value        = '';
  categoryInput.value = '';
  minPriceInput.value = '';
  maxPriceInput.value = '';
  hideError();
  clearResults();
  resultsMeta.style.display = 'none';
  resultsContainer.innerHTML = `
    <div class="empty-state initial">
      <div class="empty-icon">⌕</div>
      <p>Search surplus inventory above to get started.</p>
    </div>`;
}

// ─── Render results ───────────────────────────────────────────────────────────
function renderResults(items) {
  resultsMeta.style.display = 'block';

  if (items.length === 0) {
    resultsMeta.innerHTML = `<span>0</span> results found`;
    resultsContainer.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">✕</div>
        <p>No results found. Try adjusting your filters.</p>
      </div>`;
    return;
  }

  resultsMeta.innerHTML = `<span>${items.length}</span> result${items.length !== 1 ? 's' : ''} found`;

  const rows = items.map(item => `
    <tr>
      <td>${escapeHtml(item.productName)}</td>
      <td><span class="badge">${escapeHtml(item.category)}</span></td>
      <td class="price">${item.price.toFixed(2)}</td>
      <td>${escapeHtml(item.supplier)}</td>
    </tr>
  `).join('');

  resultsContainer.innerHTML = `
    <table class="results-table">
      <thead>
        <tr>
          <th>Product</th>
          <th>Category</th>
          <th>Price</th>
          <th>Supplier</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>`;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
function showLoading() {
  resultsMeta.style.display = 'none';
  resultsContainer.innerHTML = `<div class="loading">Searching…</div>`;
}

function clearResults() {
  resultsContainer.innerHTML = '';
}

function showError(msg) {
  errorMsg.textContent = msg;
  errorMsg.style.display = 'block';
}

function hideError() {
  errorMsg.textContent = '';
  errorMsg.style.display = 'none';
}

// Prevent XSS when rendering product names from API
function escapeHtml(str) {
  const div = document.createElement('div');
  div.appendChild(document.createTextNode(str));
  return div.innerHTML;
}

// ─── Allow pressing Enter to search ──────────────────────────────────────────
[qInput, minPriceInput, maxPriceInput].forEach(el => {
  el.addEventListener('keydown', e => { if (e.key === 'Enter') doSearch(); });
});
