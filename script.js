let transactions = JSON.parse(localStorage.getItem("transactions")) || [];

let chart, pieChart;
let currentRole = null;

/* LOGIN */
function login() {
  const role = document.getElementById("loginRole").value;
  if (!role) return alert("Select role");

  currentRole = role;

  document.getElementById("loginScreen").style.display = "none";
  document.getElementById("app").style.display = "flex";

  document.getElementById("adminSection").style.display =
    role === "admin" ? "block" : "none";

  updateUI();
}

function logout() {
  location.reload();
}

/* UI */
function updateUI() {
  const list = document.getElementById("transactionList");
  list.innerHTML = "";

  let income = 0, expense = 0;

  transactions.forEach(tx => {
    const li = document.createElement("li");

    li.innerHTML = `
      ${tx.title} - ₹${tx.amount}
      ${currentRole === "admin" ? `<button onclick="deleteTx(${tx.id})">❌</button>` : ""}
    `;

    list.appendChild(li);

    if (tx.type === "income") income += tx.amount;
    else expense += tx.amount;
  });

  document.getElementById("balance").textContent = income - expense;
  document.getElementById("income").textContent = income;
  document.getElementById("expense").textContent = expense;

  document.getElementById("emptyState").style.display =
    transactions.length === 0 ? "block" : "none";

  drawChart();
  drawPieChart();
  generateInsights();

  localStorage.setItem("transactions", JSON.stringify(transactions));
}

/* ADD */
function addTransaction() {
  const title = document.getElementById("title").value;
  const amount = +document.getElementById("amount").value;
  const type = document.getElementById("type").value;
  const category = document.getElementById("category").value;

  if (!title || !amount) return alert("Fill fields");

  transactions.push({
    id: Date.now(),
    title,
    amount,
    type,
    category,
    date: new Date().toISOString().split("T")[0]
  });

  updateUI();
}

/* DELETE */
function deleteTx(id) {
  transactions = transactions.filter(t => t.id !== id);
  updateUI();
}

/* FILTER */
document.getElementById("search").addEventListener("input", filterData);
document.getElementById("filter").addEventListener("change", filterData);
document.getElementById("monthFilter").addEventListener("change", filterData);

function filterData() {
  const search = document.getElementById("search").value.toLowerCase();
  const filter = document.getElementById("filter").value;
  const month = document.getElementById("monthFilter").value;

  const list = document.getElementById("transactionList");
  list.innerHTML = "";

  const filtered = transactions.filter(tx =>
    tx.title.toLowerCase().includes(search) &&
    (filter === "all" || tx.type === filter) &&
    (!month || tx.date.startsWith(month))
  );

  filtered.forEach(tx => {
    const li = document.createElement("li");
    li.textContent = `${tx.title} - ₹${tx.amount}`;
    list.appendChild(li);
  });
}

/* CHART */
function drawChart() {
  const ctx = document.getElementById("lineChart");

  let balance = 0;
  let data = transactions.map(tx => {
    balance += tx.type === "income" ? tx.amount : -tx.amount;
    return balance;
  });

  if (chart) chart.destroy();

  chart = new Chart(ctx, {
    type: "line",
    data: {
      labels: transactions.map(tx => tx.date),
      datasets: [{ label: "Balance", data }]
    }
  });
}

/* PIE */
function drawPieChart() {
  const ctx = document.getElementById("pieChart");

  let categories = {};

  transactions.forEach(tx => {
    if (tx.type === "expense") {
      categories[tx.category] = (categories[tx.category] || 0) + tx.amount;
    }
  });

  if (pieChart) pieChart.destroy();

  pieChart = new Chart(ctx, {
    type: "pie",
    data: {
      labels: Object.keys(categories),
      datasets: [{ data: Object.values(categories) }]
    }
  });
}

/* INSIGHTS */
function generateInsights() {
  let max = 0, cat = "";

  transactions.forEach(tx => {
    if (tx.type === "expense" && tx.amount > max) {
      max = tx.amount;
      cat = tx.category;
    }
  });

  document.getElementById("insightText").textContent =
    cat ? `You spend most on ${cat}` : "No data";
}

/* SCROLL */
function scrollToSection(id) {
  document.getElementById(id).scrollIntoView({ behavior: "smooth" });
}

/* DARK MODE */
function toggleDarkMode() {
  document.body.classList.toggle("dark");
}

/* CSV */
function exportCSV() {
  let csv = "Title,Amount,Type,Category,Date\n";

  transactions.forEach(tx => {
    csv += `${tx.title},${tx.amount},${tx.type},${tx.category},${tx.date}\n`;
  });

  const blob = new Blob([csv]);
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "data.csv";
  a.click();
}