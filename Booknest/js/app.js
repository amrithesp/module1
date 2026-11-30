
import { searchBooks, getBookDetails } from "./api.js";

import {
    escapeHTML,
    debounce,
    normalizeBook
} from "./utils.js";

import {
    getLibrary,
    addToLibrary,
    updateBookStatus,
    removeFromLibrary,
    getTheme,
    saveTheme
} from "./storage.js";

import {
    showState,
    renderBooks,
    renderDetails,
    renderLibrary,
    showNotification
} from "./ui.js";

import { showView } from "./router.js";


// ========================================
// APPLICATION STATE
// ========================================

const state = {
    query: "popular books",
    page: 1,
    total: 0,
    books: [],
    allLoadedBooks: [],
    category: "all",
    sort: "relevance",
    currentBook: null,
    libraryFilter: "all",
    requestNumber: 0
};


// ========================================
// ELEMENT REFERENCES
// ========================================

const searchForm = document.getElementById("search-form");
const searchInput = document.getElementById("book-search");
const retryButton = document.getElementById("retry-btn");
const loadMoreButton = document.getElementById("load-more-btn");
const clearSearchButton = document.getElementById("clear-search-btn");

const libraryFilter = document.getElementById("library-filter");

const dialog = document.getElementById("add-book-dialog");
const addBookForm = document.getElementById("add-book-form");


// ========================================
// BOOK LOADING
// ========================================

async function loadBooks(reset = true) {

    const currentRequest = ++state.requestNumber;

    if (reset) {
        state.page = 1;
        state.books = [];
        state.allLoadedBooks = [];
        loadMoreButton.hidden = true;
    }

    // Show loading state before starting the request.
    showState("loading");

    // Check whether the browser is offline.
    if (!navigator.onLine) {

        showState(
            "error",
            "You are offline. Please check your internet connection and try again."
        );

        return;
    }

    try {

        const result = await searchBooks(
            state.query,
            state.page
        );

        // Ignore outdated search responses.
        if (currentRequest !== state.requestNumber) return;

        const newBooks = result.books.map(normalizeBook);

        state.books = reset
            ? newBooks
            : [...state.books, ...newBooks];

        state.allLoadedBooks = state.books;
        state.total = result.total;

        renderCurrentBooks();

        loadMoreButton.hidden =
            state.books.length >= state.total ||
            newBooks.length === 0;

    } catch (error) {

        // Ignore outdated requests.
        if (currentRequest !== state.requestNumber) return;

        // Display a proper error message.
        const errorMessage = !navigator.onLine
            ? "You are offline. Please check your internet connection and try again."
            : error.message || "Something went wrong. Please try again.";

        showState("error", errorMessage);

    }
}


// ========================================
// SEARCH, FILTER AND SORT
// ========================================

function renderCurrentBooks() {

    let books = [...state.books];

    if (state.category !== "all") {
        books = books.filter(
            book => book.category === state.category
        );
    }

    if (state.sort === "title") {
        books.sort((a, b) =>
            a.title.localeCompare(b.title)
        );
    }

    if (state.sort === "year") {
        books.sort((a, b) =>
            Number(b.year) - Number(a.year)
        );
    }

    renderBooks(books, getLibrary());
}


searchForm.addEventListener("submit", event => {

    event.preventDefault();

    const query = searchInput.value.trim();

    if (!query) {
        showNotification("Please enter a book title or author.");
        searchInput.focus();
        return;
    }

    state.query = query;
    loadBooks(true);

});


const handleLiveSearch = debounce(() => {

    const query = searchInput.value.trim();

    if (!query) return;

    state.query = query;
    loadBooks(true);

}, 500);


searchInput.addEventListener("input", handleLiveSearch);


// Category filters
document.querySelectorAll(".filter-btn").forEach(button => {

    button.addEventListener("click", () => {

        state.category = button.dataset.category;

        document.querySelectorAll(".filter-btn").forEach(btn => {
            const active = btn === button;

            btn.classList.toggle("active", active);
            btn.setAttribute("aria-pressed", String(active));
        });

        renderCurrentBooks();

    });

});


// Sorting
document.getElementById("sort-books").addEventListener(
    "change",
    event => {
        state.sort = event.target.value;
        renderCurrentBooks();
    }
);


// ========================================
// BOOK CARD ACTIONS
// Event delegation
// ========================================

document.getElementById("book-grid").addEventListener(
    "click",
    async event => {

        const detailsButton = event.target.closest(".details-btn");
        const saveButton = event.target.closest(".save-btn");

        if (detailsButton) {

            const book = state.books.find(
                item => item.id === detailsButton.dataset.id
            );

            if (book) {
                await openBookDetails(book);
            }

        }

        if (saveButton) {

            const book = state.books.find(
                item => item.id === saveButton.dataset.id
            );

            if (book) {
                saveBook(book);
                renderCurrentBooks();
            }

        }

    }
);


// ========================================
// SAVE BOOK
// ========================================

function saveBook(book) {

    const saved = addToLibrary(book);

    if (saved) {
        showNotification("Book added to your library!");
        renderLibrary(getLibrary());
    } else {
        showNotification("This book is already in your library.");
    }

}


// ========================================
// BOOK DETAILS
// ========================================

async function openBookDetails(book) {

    state.currentBook = book;

    showView("details");

    document.getElementById("details-view").scrollIntoView();

    renderDetails(book, "Loading book description...");

    try {

        const details = await getBookDetails(book.id);

        const description = details.description || "";

        renderDetails(book, description);

    } catch {

        renderDetails(
            book,
            "Additional description is currently unavailable."
        );

    }

}


document.getElementById("back-to-discover").addEventListener(
    "click",
    () => {
        showView("discover");
    }
);


document.getElementById("book-details-content").addEventListener(
    "click",
    event => {

        if (event.target.id === "details-save-btn") {

            if (state.currentBook) {
                saveBook(state.currentBook);
            }

        }

    }
);


// ========================================
// LIBRARY
// ========================================

function renderFilteredLibrary() {

    const library = getLibrary();

    const filtered = state.libraryFilter === "all"
        ? library
        : library.filter(
            book => book.status === state.libraryFilter
        );

    renderLibrary(filtered);

}


function openLibrary() {

    state.libraryFilter = libraryFilter.value;

    renderFilteredLibrary();

    showView("library");

}


libraryFilter.addEventListener("change", event => {

    state.libraryFilter = event.target.value;
    renderFilteredLibrary();

});


document.getElementById("library-grid").addEventListener(
    "change",
    event => {

        if (event.target.matches(".book-status")) {

            const id = event.target.dataset.id;
            const status = event.target.value;

            updateBookStatus(id, status);

            renderFilteredLibrary();

            showNotification("Reading status updated.");

        }

    }
);


document.getElementById("library-grid").addEventListener(
    "click",
    event => {

        const button = event.target.closest(".remove-btn");

        if (!button) return;

        removeFromLibrary(button.dataset.id);

        renderFilteredLibrary();

        renderCurrentBooks();

        showNotification("Book removed from your library.");

    }
);


// ========================================
// ADD PERSONAL BOOK
// ========================================

function openAddBookDialog() {

    if (typeof dialog.showModal === "function") {
        dialog.showModal();
    }

}


document.getElementById("add-book-btn").addEventListener(
    "click",
    openAddBookDialog
);


document.getElementById("close-dialog-btn").addEventListener(
    "click",
    () => dialog.close()
);


document.getElementById("cancel-dialog-btn").addEventListener(
    "click",
    () => dialog.close()
);


addBookForm.addEventListener("submit", event => {

    event.preventDefault();

    const formData = new FormData(addBookForm);

    const title = formData.get("title").trim();
    const author = formData.get("author").trim();
    const status = formData.get("status");

    if (!title || !author) return;

    const book = {
        id: `local-${crypto.randomUUID()}`,
        title,
        author,
        year: "Personal book",
        coverId: null,
        subjects: [],
        category: "fiction",
        status
    };

    const saved = addToLibrary(book);

    if (saved) {

        if (status !== "want-to-read") {
            updateBookStatus(book.id, status);
        }

        renderFilteredLibrary();

        dialog.close();
        addBookForm.reset();

        showNotification("Your personal book was added!");

    } else {

        showNotification("Unable to save this book.");

    }

});


// ========================================
// EMPTY AND RETRY ACTIONS
// ========================================

retryButton.addEventListener("click", () => {
    loadBooks(true);
});


clearSearchButton.addEventListener("click", () => {

    searchInput.value = "";
    state.query = "popular books";
    state.category = "all";

    document.querySelector('[data-category="all"]').click();

    loadBooks(true);

});


loadMoreButton.addEventListener("click", async () => {

    state.page += 1;

    loadMoreButton.disabled = true;
    loadMoreButton.textContent = "Loading...";

    await loadBooks(false);

    loadMoreButton.disabled = false;
    loadMoreButton.textContent = "Load More Books";

});


// ========================================
// THEME
// ========================================

function applyTheme(theme) {

    document.documentElement.dataset.theme = theme;

    const button = document.getElementById("theme-toggle");

    const dark = theme === "dark";

    button.textContent = dark ? "☀" : "☾";

    button.setAttribute(
        "aria-label",
        dark ? "Switch to light mode" : "Switch to dark mode"
    );

}


applyTheme(getTheme());


document.getElementById("theme-toggle").addEventListener(
    "click",
    () => {

        const nextTheme = getTheme() === "dark" ? "light" : "dark";

        saveTheme(nextTheme);

        applyTheme(nextTheme);

    }
);


// ========================================
// MOBILE NAVIGATION
// ========================================

const menuButton = document.getElementById("menu-toggle");
const navigation = document.querySelector(".main-navigation");

menuButton.addEventListener("click", () => {

    const isOpen = navigation.classList.toggle("open");

    menuButton.setAttribute("aria-expanded", String(isOpen));

    menuButton.setAttribute(
        "aria-label",
        isOpen ? "Close navigation menu" : "Open navigation menu"
    );

});


document.querySelectorAll(".nav-link").forEach(link => {

    link.addEventListener("click", event => {

        event.preventDefault();

        const view = link.dataset.view;

        if (view === "library") {
            openLibrary();
        } else {
            showView("discover");
        }

        navigation.classList.remove("open");
        menuButton.setAttribute("aria-expanded", "false");

    });

});


document.getElementById("explore-books-btn").addEventListener(
    "click",
    () => showView("discover")
);


// ========================================
// INITIALIZE APPLICATION
// ========================================

showView("discover");

renderLibrary(getLibrary());

loadBooks(true);

console.log("BookNest application initialized.");
