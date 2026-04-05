const API_URL =
  "https://api.coingecko.com/api/v3/coins/markets" +
  "?vs_currency=usd&order=market_cap_desc&per_page=10&page=1&sparkline=false";

let allCoins = [];
let filteredCoins = [];
let sortKey = "market_cap";
let sortAsc = false;
let autoRefreshId = null;

const tableBody = document.getElementById("tableBody");
const skeletonWrap = document.getElementById("skeletonWrap");
const emptyState = document.getElementById("emptyState");
const errorState = document.getElementById("errorState");
const errorMsg = document.getElementById("errorMsg");
const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");
const clearBtn = document.getElementById("clearBtn");
const statusText = document.getElementById("statusText");
const lastUpdated = document.getElementById("lastUpdated");

function fetchWithThen() {
  showSkeleton();
  fetch(API_URL)
    .then(function (response) {
      if (!response.ok) {
        throw new Error("Network response was not OK - status " + response.status);
      }
      return response.json();
    })
    .then(function (data) {
      handleData(data);
    })
    .catch(function (err) {
      showError(err.message);
    });
}

async function fetchWithAsync() {
  showSkeleton();
  try {
    const response = await fetch(API_URL);
    if (!response.ok) {
      throw new Error("Network response was not OK - status " + response.status);
    }
    const data = await response.json();
    handleData(data);
  } catch (err) {
    showError(err.message);
  }
}

function handleData(data) {
  allCoins = data.map(function (coin) {
    return {
      id: coin.id,
      name: coin.name,
      image: coin.image,
      symbol: coin.symbol,
      current_price: coin.current_price,
      total_volume: coin.total_volume,
      market_cap: coin.market_cap,
      price_change_percentage_24h: coin.price_change_percentage_24h,
    };
  });

  filterAndRender();
  updateTimestamp();
  showStatus("Live data loaded - " + allCoins.length + " coins");
}

function filterAndRender() {
  const query = searchInput.value.trim().toLowerCase();

  if (query.length > 0) {
    clearBtn.classList.add("visible");
  } else {
    clearBtn.classList.remove("visible");
  }

  if (query === "") {
    filteredCoins = allCoins.slice();
  } else {
    filteredCoins = allCoins.filter(function (coin) {
      return (
        coin.name.toLowerCase().includes(query) ||
        coin.symbol.toLowerCase().includes(query)
      );
    });
  }

  sortCoins();
  renderTable();
}

function sortCoins() {
  filteredCoins.sort(function (a, b) {
    const valA = a[sortKey] || 0;
    const valB = b[sortKey] || 0;
    return sortAsc ? valA - valB : valB - valA;
  });
}

function handleSort(key) {
  if (sortKey === key) {
    sortAsc = !sortAsc;
  } else {
    sortKey = key;
    sortAsc = false;
  }
  updateSortUI();
  sortCoins();
  renderTable();
}

function updateSortUI() {
  const btnMC = document.getElementById("sortMarketCap");
  const btnPC = document.getElementById("sortPriceChange");
  const arrMC = document.getElementById("arrowMarketCap");
  const arrPC = document.getElementById("arrowPriceChange");

  [btnMC, btnPC].forEach(function (button) {
    button.classList.remove("active");
  });
  [arrMC, arrPC].forEach(function (arrow) {
    arrow.classList.remove("asc");
  });

  if (sortKey === "market_cap") {
    btnMC.classList.add("active");
    if (sortAsc) arrMC.classList.add("asc");
  } else {
    btnPC.classList.add("active");
    if (sortAsc) arrPC.classList.add("asc");
  }
}

function renderTable() {
  hideSkeleton();
  emptyState.classList.remove("show");
  errorState.classList.remove("show");

  if (filteredCoins.length === 0) {
    tableBody.innerHTML = "";
    emptyState.classList.add("show");
    return;
  }

  tableBody.innerHTML = filteredCoins
    .map(function (coin, index) {
      const changeVal = Number(coin.price_change_percentage_24h) || 0;
      const changeSign = changeVal >= 0 ? "+" : "";
      const changeClass = changeVal >= 0 ? "positive" : "negative";
      const changeArrow = changeVal >= 0 ? "▲" : "▼";

      return (
        '<tr>' +
          '<td class="rank-cell">' + (index + 1) + '</td>' +
          '<td>' +
            '<div class="coin-cell">' +
              '<img class="coin-img" src="' + coin.image + '" alt="' + coin.name + '" loading="lazy" />' +
              '<div>' +
                '<div class="coin-name">' + coin.name + '</div>' +
                '<div class="coin-id">' + coin.id + '</div>' +
              '</div>' +
            '</div>' +
          '</td>' +
          '<td><span class="symbol-badge">' + coin.symbol.toUpperCase() + '</span></td>' +
          '<td class="price-cell">' + formatPrice(coin.current_price) + '</td>' +
          '<td class="change-cell">' +
            '<span class="change-pill ' + changeClass + '">' +
              changeArrow + ' ' + changeSign + changeVal.toFixed(2) + '%' +
            '</span>' +
          '</td>' +
          '<td class="cap-cell">' + formatLarge(coin.market_cap) + '</td>' +
          '<td class="vol-cell">' + formatLarge(coin.total_volume) + '</td>' +
        '</tr>'
      );
    })
    .join("");
}

function formatPrice(value) {
  if (value === null || value === undefined) return "N/A";
  if (value >= 1) {
    return "$" + value.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }
  return "$" + value.toFixed(6);
}

function formatLarge(value) {
  if (value === null || value === undefined) return "N/A";
  if (value >= 1e12) return "$" + (value / 1e12).toFixed(2) + "T";
  if (value >= 1e9) return "$" + (value / 1e9).toFixed(2) + "B";
  if (value >= 1e6) return "$" + (value / 1e6).toFixed(2) + "M";
  return "$" + value.toLocaleString("en-US");
}

function showSkeleton() {
  skeletonWrap.style.display = "block";
  tableBody.innerHTML = "";
  emptyState.classList.remove("show");
  errorState.classList.remove("show");
}

function hideSkeleton() {
  skeletonWrap.style.display = "none";
}

function showError(msg) {
  hideSkeleton();
  tableBody.innerHTML = "";
  errorMsg.textContent = "Error: " + (msg || "Failed to fetch data.");
  errorState.classList.add("show");
  showStatus("Failed to load data");
}

function showStatus(msg) {
  statusText.textContent = msg;
}

function updateTimestamp() {
  const now = new Date();
  lastUpdated.textContent =
    "Updated " +
    now.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
}

searchInput.addEventListener("input", function () {
  filterAndRender();
});

searchInput.addEventListener("keydown", function (event) {
  if (event.key === "Enter") {
    filterAndRender();
  }
});

searchBtn.addEventListener("click", function () {
  filterAndRender();
});

clearBtn.addEventListener("click", function () {
  searchInput.value = "";
  filterAndRender();
  searchInput.focus();
});

document.getElementById("sortMarketCap").addEventListener("click", function () {
  handleSort("market_cap");
});

document.getElementById("sortPriceChange").addEventListener("click", function () {
  handleSort("price_change_percentage_24h");
});

function startAutoRefresh() {
  if (autoRefreshId) clearInterval(autoRefreshId);
  autoRefreshId = setInterval(function () {
    fetchWithAsync();
  }, 60000);
}

fetchWithThen();
startAutoRefresh();
