const homeTab = document.getElementById("homeTab");
const historyTab = document.getElementById("historyTab");
const aboutTab = document.getElementById("aboutTab");

const homeSection = document.getElementById("homeSection");
const historySection = document.getElementById("historySection");
const aboutSection = document.getElementById("aboutSection");

const textInput = document.getElementById("textInput");
const stats = document.getElementById("stats");
const statusMsg = document.getElementById("statusMsg");
const historyList = document.getElementById("historyList");
const clearHistoryBtn = document.getElementById("clearHistoryBtn");

const STORAGE_KEY = "textUtilityHistory";
let historyItems = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");

function setActiveTab(tab) {
  homeSection.classList.toggle("hidden", tab !== "home");
  historySection.classList.toggle("hidden", tab !== "history");
  aboutSection.classList.toggle("hidden", tab !== "about");

  homeTab.classList.toggle("active", tab === "home");
  historyTab.classList.toggle("active", tab === "history");
  aboutTab.classList.toggle("active", tab === "about");

  if (tab === "history") {
    renderHistory();
  }
}

homeTab.addEventListener("click", () => setActiveTab("home"));
historyTab.addEventListener("click", () => setActiveTab("history"));
aboutTab.addEventListener("click", () => setActiveTab("about"));

function updateStats() {
  const content = textInput.value;
  const words = content.trim() ? content.trim().split(/\s+/).length : 0;
  const chars = content.length;
  const lines = content ? content.split(/\r\n|\r|\n/).length : 0;

  stats.textContent = `Words: ${words} | Characters: ${chars} | Lines: ${lines}`;
}

function showStatus(message) {
  statusMsg.textContent = message;
  setTimeout(() => {
    statusMsg.textContent = "";
  }, 2000);
}

function toTitleCase(text) {
  return text.toLowerCase().replace(/\b\w/g, (char) => char.toUpperCase());
}

function saveHistory(action, text) {
  if (!text.trim()) return;

  const entry = {
    id: Date.now(),
    action,
    text,
    time: new Date().toLocaleString(),
  };

  historyItems.unshift(entry);
  if (historyItems.length > 20) {
    historyItems = historyItems.slice(0, 20);
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(historyItems));
}

function renderHistory() {
  historyList.innerHTML = "";

  if (historyItems.length === 0) {
    const empty = document.createElement("li");
    empty.className = "history-empty";
    empty.textContent = "No history yet. Convert or copy some text on the Home tab.";
    historyList.appendChild(empty);
    return;
  }

  historyItems.forEach((item) => {
    const li = document.createElement("li");
    li.className = "history-item";

    const meta = document.createElement("div");
    meta.className = "history-meta";
    meta.innerHTML = `<strong>${item.action}</strong><span>${item.time}</span>`;

    const preview = document.createElement("div");
    preview.className = "history-text";
    preview.textContent = item.text;

    const actions = document.createElement("div");
    actions.className = "history-actions";

    const loadBtn = document.createElement("button");
    loadBtn.type = "button";
    loadBtn.textContent = "Load";
    loadBtn.addEventListener("click", () => {
      textInput.value = item.text;
      updateStats();
      setActiveTab("home");
      showStatus("Loaded from history.");
    });

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "secondary";
    delBtn.textContent = "Delete";
    delBtn.addEventListener("click", () => {
      historyItems = historyItems.filter((h) => h.id !== item.id);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(historyItems));
      renderHistory();
    });

    actions.append(loadBtn, delBtn);
    li.append(meta, preview, actions);
    historyList.appendChild(li);
  });
}

clearHistoryBtn.addEventListener("click", () => {
  historyItems = [];
  localStorage.removeItem(STORAGE_KEY);
  renderHistory();
});

textInput.addEventListener("input", updateStats);

document.getElementById("upperBtn").addEventListener("click", () => {
  if (!textInput.value) return;
  textInput.value = textInput.value.toUpperCase();
  updateStats();
  saveHistory("UPPER", textInput.value);
});

document.getElementById("lowerBtn").addEventListener("click", () => {
  if (!textInput.value) return;
  textInput.value = textInput.value.toLowerCase();
  updateStats();
  saveHistory("lower", textInput.value);
});

document.getElementById("titleBtn").addEventListener("click", () => {
  if (!textInput.value) return;
  textInput.value = toTitleCase(textInput.value);
  updateStats();
  saveHistory("Title Case", textInput.value);
});

document.getElementById("copyBtn").addEventListener("click", async () => {
  if (!textInput.value) {
    showStatus("Nothing to copy.");
    return;
  }
  await navigator.clipboard.writeText(textInput.value);
  saveHistory("Copied", textInput.value);
  showStatus("Copied to clipboard!");
});

document.getElementById("resetBtn").addEventListener("click", () => {
  textInput.value = "";
  updateStats();
  showStatus("Cleared.");
  textInput.focus();
});
