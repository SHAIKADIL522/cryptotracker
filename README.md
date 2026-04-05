# CryptoTracker

> Live top-10 crypto market data built with vanilla HTML/CSS/JS.

## Folder Structure

```text
cryptotracker/
|-- index.html          <- Main page (table, controls, layout)
|-- css/
|   `-- style.css       <- All styles + animations
|-- js/
|   `-- app.js          <- API fetch (.then + async/await), search, sort
`-- README.md
```

---

## Plan of Action

### Step 1 - Setup Folder
```bash
mkdir cryptotracker
cd cryptotracker
mkdir css js
touch index.html css/style.css js/app.js README.md
```

### Step 2 - Build `index.html`
- Semantic structure: `<header>`, `<main>`, `<footer>`
- Table with 7 columns: #, Coin, Symbol, Price, 24h Change, Market Cap, Volume
- Search `<input>` wired to JS listener
- Two sort `<button>` elements (Market Cap / 24h Change)
- Skeleton loader + empty state + error state divs

### Step 3 - Build `css/style.css`
- CSS variables for theme consistency
- Animated grid background, glow blobs
- Sticky header with glassmorphism
- Skeleton shimmer animation
- Row stagger animation on load
- Responsive breakpoints at 900px + 640px
- Hover microinteractions on coin image + rows

### Step 4 - Build `js/app.js`
- `fetchWithThen()` - uses `.then` chain (initial load)
- `fetchWithAsync()` - uses `async/await` (auto-refresh)
- `handleData()` - parses all 6 required fields
- `filterAndRender()` - live search filter (case-insensitive)
- `handleSort()` - toggles sort direction on key
- `renderTable()` - builds HTML string, injects into `<tbody>`
- `startAutoRefresh()` - refreshes every 60 seconds

### Step 5 - Test Locally
```bash
# Option A: Python
python3 -m http.server 5500

# Option B: VS Code Live Server
# Right-click index.html -> Open with Live Server
```

Open http://localhost:5500

### Step 6 - Deploy to GitHub Pages

```bash
# 1. Initialise git
cd cryptotracker
git init
git add .
git commit -m "feat: initial CryptoTracker build"

# 2. Create repo on GitHub (via website or CLI)
gh repo create cryptotracker --public --source=. --remote=origin

# OR manually:
git remote add origin https://github.com/YOUR_USERNAME/cryptotracker.git
git branch -M main
git push -u origin main

# 3. Enable GitHub Pages
# GitHub -> Repo -> Settings -> Pages -> Source: Deploy from branch -> main -> / (root)
# Wait 1-2 minutes -> Live at: https://YOUR_USERNAME.github.io/cryptotracker/
```

---

## Marking Scheme Coverage

| Requirement | Implementation |
|---|---|
| Fetch with `.then` | `fetchWithThen()` - initial page load |
| Fetch with `async/await` | `fetchWithAsync()` - auto-refresh every 60s |
| Correct API endpoint + params | `vs_currency=usd&order=market_cap_desc&per_page=10&page=1` |
| Parse name, id, image, symbol, current_price, total_volume | `handleData()` maps all 6 fields |
| Render in HTML table | `renderTable()` with 7-column layout |
| Table headers | `<thead>` with labels |
| Dynamic rows | `Array.map()` -> `tableBody.innerHTML` |
| Handle promises `.then` | See `fetchWithThen()` |
| Handle promises `async/await` | See `fetchWithAsync()` |
| Search / filter | `filterAndRender()` on `input` event - case-insensitive |
| Sort by market cap | `handleSort("market_cap")` |
| Sort by 24h % change | `handleSort("price_change_percentage_24h")` |
| Deployment | GitHub Pages (see Step 6) |

---

## Features
- **Live auto-refresh** every 60 seconds
- **Case-insensitive search** by coin name OR symbol
- **Toggle sort direction** (asc/desc) with arrow indicator
- **Skeleton loader** while fetching
- **Error state** with retry button
- **Empty state** when no search results
- **Responsive** - works on mobile, tablet, desktop
- **Formatted numbers** - $1.23T, $456.78B, etc.
