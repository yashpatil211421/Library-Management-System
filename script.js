const STORAGE_KEY = "libra-library-books";

const starterBooks = [
  {
    id: 1,
    title: "The Alchemist",
    author: "Paulo Coelho",
    category: "Fiction",
    isbn: "9780061122415",
    issued: false
  },
  {
    id: 2,
    title: "Wings of Fire",
    author: "A. P. J. Abdul Kalam",
    category: "Biography",
    isbn: "9788173711466",
    issued: true
  },
  {
    id: 3,
    title: "Atomic Habits",
    author: "James Clear",
    category: "Self Help",
    isbn: "9780735211292",
    issued: false
  }
];

let books = loadBooks();

const form = document.getElementById("bookForm");
const titleInput = document.getElementById("bookTitle");
const authorInput = document.getElementById("bookAuthor");
const categoryInput = document.getElementById("bookCategory");
const isbnInput = document.getElementById("bookIsbn");
const tableBody = document.getElementById("bookTableBody");
const emptyState = document.getElementById("emptyState");

function loadBooks() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : starterBooks;
  } catch {
    return starterBooks;
  }
}

function saveBooks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(books));
}

function updateStats() {
  document.getElementById("totalBooks").textContent = books.length;

  document.getElementById("availableBooks").textContent =
    books.filter(book => !book.issued).length;

  document.getElementById("issuedBooks").textContent =
    books.filter(book => book.issued).length;
}

function renderBooks() {
  const query = document
    .getElementById("searchInput")
    .value.trim().toLowerCase();

  const filter = document.getElementById("filterSelect").value;

  const visibleBooks = books.filter(book => {
    const matchesText = [
      book.title,
      book.author,
      book.category,
      book.isbn
    ].some(value =>
      String(value || "").toLowerCase().includes(query)
    );

    const matchesStatus =
      filter === "all" ||
      (filter === "issued" ? book.issued : !book.issued);

    return matchesText && matchesStatus;
  });

  tableBody.innerHTML = visibleBooks.map(book => `
    <tr>
      <td>
        <div class="book-cell">
          <span class="book-cover">📕</span>
          <div class="book-meta">
            ${escapeHTML(book.title)}
            <small>by ${escapeHTML(book.author)}</small>
          </div>
        </div>
      </td>
      <td>${escapeHTML(book.category)}</td>
      <td>${escapeHTML(book.isbn || "—")}</td>
      <td>
        <span class="status ${book.issued ? "issued" : "available"}">
          ${book.issued ? "Issued" : "Available"}
        </span>
      </td>
      <td>
        <div class="action-group">
          <button class="action-btn ${book.issued ? "return" : ""}"
            data-action="toggle" data-id="${book.id}">
            ${book.issued ? "Return" : "Issue"}
          </button>

          <button class="action-btn delete"
            data-action="delete" data-id="${book.id}">
            Delete
          </button>
        </div>
      </td>
    </tr>
  `).join("");

  emptyState.style.display =
    visibleBooks.length ? "none" : "block";

  updateStats();
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

function openForm() {
  form.reset();
  form.classList.remove("hidden");
  titleInput.focus();
}

function closeForm() {
  form.reset();
  form.classList.add("hidden");
}

document.getElementById("showFormBtn")
  .addEventListener("click", openForm);

document.getElementById("cancelBtn")
  .addEventListener("click", closeForm);

document.getElementById("searchInput")
  .addEventListener("input", renderBooks);

document.getElementById("filterSelect")
  .addEventListener("change", renderBooks);

form.addEventListener("submit", event => {
  event.preventDefault();

  const bookData = {
    title: titleInput.value.trim(),
    author: authorInput.value.trim(),
    category: categoryInput.value.trim(),
    isbn: isbnInput.value.trim(),
    issued: false
  };

  books.unshift({
    id: Date.now(),
    ...bookData
  });

  saveBooks();
  renderBooks();
  closeForm();
});

tableBody.addEventListener("click", event => {
  const button = event.target.closest("button[data-action]");

  if (!button) return;

  const id = Number(button.dataset.id);
  const action = button.dataset.action;

  if (action === "toggle") {
    books = books.map(book =>
      book.id === id
        ? { ...book, issued: !book.issued }
        : book
    );
  }

  if (action === "delete") {
    const book = books.find(item => item.id === id);

    if (
      book &&
      confirm(`Delete "${book.title}" from the library?`)
    ) {
      books = books.filter(item => item.id !== id);
    } else {
      return;
    }
  }

  saveBooks();
  renderBooks();
});

renderBooks();