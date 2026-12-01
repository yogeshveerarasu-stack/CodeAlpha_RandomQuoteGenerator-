const FAVORITES_KEY = "codealpha_favorite_quotes_v1";

const QUOTES = [
  {
    id: 1,
    text: "Programs must be written for people to read, and only incidentally for machines to execute.",
    author: "Harold Abelson",
    category: "Technology",
  },
  {
    id: 2,
    text: "Simplicity is the soul of efficiency.",
    author: "Austin Freeman",
    category: "Technology",
  },
  {
    id: 3,
    text: "First, solve the problem. Then, write the code.",
    author: "John Johnson",
    category: "Technology",
  },
  {
    id: 4,
    text: "Make it work, make it right, make it fast.",
    author: "Kent Beck",
    category: "Technology",
  },
  {
    id: 5,
    text: "Any fool can write code that a computer can understand. Good programmers write code that humans can understand.",
    author: "Martin Fowler",
    category: "Technology",
  },
  {
    id: 6,
    text: "Success is the sum of small efforts, repeated day in and day out.",
    author: "Robert Collier",
    category: "Motivation",
  },
  {
    id: 7,
    text: "Do not wait to strike till the iron is hot; make it hot by striking.",
    author: "William Butler Yeats",
    category: "Motivation",
  },
  {
    id: 8,
    text: "Action is the foundational key to all success.",
    author: "Pablo Picasso",
    category: "Motivation",
  },
  {
    id: 9,
    text: "The secret of getting ahead is getting started.",
    author: "Mark Twain",
    category: "Motivation",
  },
  {
    id: 10,
    text: "It always seems impossible until it is done.",
    author: "Nelson Mandela",
    category: "Motivation",
  },
  {
    id: 11,
    text: "What we do today echoes in who we become tomorrow.",
    author: "Unknown",
    category: "Motivation",
  },
  {
    id: 12,
    text: "Knowing yourself is the beginning of all wisdom.",
    author: "Aristotle",
    category: "Wisdom",
  },
  {
    id: 13,
    text: "The only true wisdom is in knowing you know nothing.",
    author: "Socrates",
    category: "Wisdom",
  },
  {
    id: 14,
    text: "Well begun is half done.",
    author: "Aristotle",
    category: "Wisdom",
  },
  {
    id: 15,
    text: "In the middle of difficulty lies opportunity.",
    author: "Albert Einstein",
    category: "Wisdom",
  },
  {
    id: 16,
    text: "We are what we repeatedly do. Excellence, then, is not an act, but a habit.",
    author: "Will Durant",
    category: "Wisdom",
  },
  {
    id: 17,
    text: "Quality is not an act, it is a habit of consistent attention to detail.",
    author: "Aristotle",
    category: "Wisdom",
  },
  {
    id: 18,
    text: "The best way to predict the future is to invent it.",
    author: "Alan Kay",
    category: "Technology",
  },
];

const state = {
  selectedCategory: "all",
  currentQuote: null,
  favorites: [],
  showFavorites: false,
};

const els = {
  quoteCard: document.querySelector(".quote-card"),
  quoteCategory: document.getElementById("quoteCategory"),
  quoteText: document.getElementById("quoteText"),
  quoteAuthor: document.getElementById("quoteAuthor"),
  newQuoteBtn: document.getElementById("newQuoteBtn"),
  copyBtn: document.getElementById("copyBtn"),
  favBtn: document.getElementById("favBtn"),
  filterPills: document.querySelectorAll(".pill"),
  favCount: document.getElementById("favCount"),
  toggleFavsBtn: document.getElementById("toggleFavsBtn"),
  favoritesList: document.getElementById("favoritesList"),
  toast: document.getElementById("toast"),
};

let toastTimer = null;

function showToast(message) {
  els.toast.textContent = message;
  els.toast.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    els.toast.classList.add("hidden");
  }, 2000);
}

function loadFavorites() {
  try {
    const raw = localStorage.getItem(FAVORITES_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveFavorites() {
  localStorage.setItem(FAVORITES_KEY, JSON.stringify(state.favorites));
}

function getPool() {
  if (state.selectedCategory === "all") return QUOTES;
  return QUOTES.filter((q) => q.category === state.selectedCategory);
}

function pickRandomQuote() {
  const pool = getPool();
  if (pool.length === 0) return null;
  if (pool.length === 1) return pool[0];

  const candidates = state.currentQuote
    ? pool.filter((q) => q.id !== state.currentQuote.id)
    : pool;
  const idx = Math.floor(Math.random() * candidates.length);
  return candidates[idx];
}

function isFavorite(id) {
  return state.favorites.includes(id);
}

function renderQuote(animate = false) {
  if (!state.currentQuote) return;

  const updateContent = () => {
    const q = state.currentQuote;
    els.quoteCategory.textContent = q.category;
    els.quoteText.textContent = q.text;
    els.quoteAuthor.textContent = q.author;

    const saved = isFavorite(q.id);
    els.favBtn.textContent = saved ? "♥" : "♡";
    els.favBtn.classList.toggle("is-saved", saved);
    els.favBtn.setAttribute(
      "aria-label",
      saved ? "Remove from favorites" : "Save to favorites"
    );
  };

  if (!animate) {
    updateContent();
    return;
  }

  els.quoteCard.classList.add("is-transitioning");
  setTimeout(() => {
    updateContent();
    els.quoteCard.classList.remove("is-transitioning");
  }, 160);
}

function renderFavorites() {
  const favQuotes = QUOTES.filter((q) => state.favorites.includes(q.id));
  els.favCount.textContent = String(favQuotes.length);
  els.favoritesList.innerHTML = "";

  if (!state.showFavorites) {
    els.favoritesList.classList.add("hidden");
    els.toggleFavsBtn.textContent = "Show";
    return;
  }

  els.favoritesList.classList.remove("hidden");
  els.toggleFavsBtn.textContent = "Hide";

  if (favQuotes.length === 0) {
    const empty = document.createElement("li");
    empty.className = "fav-author";
    empty.textContent = "No saved quotes yet. Click the heart icon on any quote to save it.";
    els.favoritesList.appendChild(empty);
    return;
  }

  favQuotes.forEach((q) => {
    const li = document.createElement("li");
    li.className = "fav-item";

    const content = document.createElement("div");
    const quoteP = document.createElement("p");
    quoteP.className = "fav-quote";
    quoteP.textContent = `"${q.text}"`;

    const authorP = document.createElement("p");
    authorP.className = "fav-author";
    authorP.textContent = `— ${q.author}`;
    content.append(quoteP, authorP);

    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.className = "fav-remove";
    removeBtn.textContent = "✕";
    removeBtn.setAttribute("aria-label", "Remove favorite");
    removeBtn.addEventListener("click", () => {
      state.favorites = state.favorites.filter((id) => id !== q.id);
      saveFavorites();
      renderQuote(false);
      renderFavorites();
    });

    li.append(content, removeBtn);
    els.favoritesList.appendChild(li);
  });
}

function bindEvents() {
  els.newQuoteBtn.addEventListener("click", () => {
    state.currentQuote = pickRandomQuote();
    renderQuote(true);
  });

  els.copyBtn.addEventListener("click", async () => {
    if (!state.currentQuote) return;
    const formatted = `"${state.currentQuote.text}" — ${state.currentQuote.author}`;
    try {
      await navigator.clipboard.writeText(formatted);
      showToast("Quote copied to clipboard");
    } catch {
      showToast("Copy unavailable in this browser context");
    }
  });

  els.favBtn.addEventListener("click", () => {
    if (!state.currentQuote) return;
    const id = state.currentQuote.id;
    if (isFavorite(id)) {
      state.favorites = state.favorites.filter((item) => item !== id);
      showToast("Removed from favorites");
    } else {
      state.favorites.push(id);
      showToast("Saved to favorites");
    }
    saveFavorites();
    renderQuote(false);
    renderFavorites();
  });

  els.toggleFavsBtn.addEventListener("click", () => {
    state.showFavorites = !state.showFavorites;
    renderFavorites();
  });

  els.filterPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      els.filterPills.forEach((p) => p.classList.remove("is-active"));
      pill.classList.add("is-active");
      state.selectedCategory = pill.dataset.category;
      state.currentQuote = pickRandomQuote();
      renderQuote(true);
    });
  });
}

function init() {
  state.favorites = loadFavorites();
  state.currentQuote = pickRandomQuote();
  renderQuote(false);
  renderFavorites();
  bindEvents();
}

init();
