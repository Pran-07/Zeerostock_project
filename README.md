# ZeeroStock — Inventory Search

A simple inventory search system that allows buyers to filter surplus products by name, category, and price range.

---

## Project Structure

```
inventory-search-project/
├── backend/
│   ├── data/
│   │   └── inventory.json     # 15 sample inventory records
│   ├── server.js              # Express server + /search API
│   └── package.json
├── frontend/
│   ├── index.html             # UI layout
│   ├── style.css              # Styling
│   └── script.js              # Fetch logic + result rendering
└── README.md
```

---

## Setup & Running

### Prerequisites
- Node.js 18+

### Steps

```bash
cd backend
npm install
npm start
```

Then open your browser at: **http://localhost:3000**

---

## API Reference

### `GET /search`

Supports the following optional query parameters:

| Parameter  | Type   | Description                          |
|------------|--------|--------------------------------------|
| `q`        | string | Partial, case-insensitive product name match |
| `category` | string | Exact category match (case-insensitive) |
| `minPrice` | number | Minimum price (inclusive)            |
| `maxPrice` | number | Maximum price (inclusive)            |

**Examples:**

```
GET /search                              → returns all 15 items
GET /search?q=chair                      → items containing "chair"
GET /search?category=Electronics         → all electronics
GET /search?minPrice=50&maxPrice=200     → items priced $50–$200
GET /search?q=desk&category=Furniture    → combined filters
```

**Error response (400):**
```json
{ "message": "Invalid price range: minPrice cannot be greater than maxPrice." }
```

---

## Search Logic Explanation

Filtering is applied **sequentially** on the in-memory inventory array:

1. **Name search (`q`):** Converts both the query and each `productName` to lowercase before calling `.includes()`. This ensures case-insensitive partial matching (e.g. `"CHAIR"` matches `"Office Chair"`).

2. **Category filter:** Lowercases both values and compares for equality. Ignored if the field is empty.

3. **Min price:** Keeps items where `item.price >= minPrice`. Ignored if not provided.

4. **Max price:** Keeps items where `item.price <= maxPrice`. Ignored if not provided.

5. **Empty query (`q`):** If `q` is blank or whitespace, the name filter is skipped — all items pass this step.

6. **Invalid price range:** If `minPrice > maxPrice`, the API returns a `400` error before any filtering runs.

7. **No matches:** Returns an empty array `[]`; the frontend shows a "No results found" message.

---

## Edge Cases Handled

| Edge Case              | Behaviour                                              |
|------------------------|--------------------------------------------------------|
| Empty `q`              | Ignored; no name filtering applied                     |
| `minPrice > maxPrice`  | Returns `400` with a descriptive error message         |
| No matches             | Returns `[]`; UI shows "No results found"              |
| Missing any parameter  | That filter is simply skipped                          |

---

## Performance Improvement (for large datasets)

**Current approach:** Linear scan of an in-memory array — O(n) per request. Fine for 10–15 records.

**For large datasets (thousands+ records), I would:**

> **Add a full-text search index using a tool like Elasticsearch or MeiliSearch.**
> These engines pre-index all product fields, enabling sub-millisecond partial-match queries regardless of dataset size, compared to scanning every record on each request.

Other incremental improvements:
- **Database indexes** on `category` and `price` columns (e.g. PostgreSQL B-tree index) to speed up filtered queries.
- **Pagination** (`limit` + `offset` params) to avoid returning thousands of rows at once.
- **Debounced search** on the frontend to reduce API calls while the user is typing.
