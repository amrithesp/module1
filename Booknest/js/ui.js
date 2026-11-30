
import { getCoverUrl } from "./api.js";
import { escapeHTML } from "./utils.js";

const elements = {
    grid: document.getElementById("book-grid"),
    loading: document.getElementById("loading-state"),
    empty: document.getElementById("empty-state"),
    error: document.getElementById("error-state"),
    errorMessage: document.getElementById("error-message"),
    count: document.getElementById("results-count"),
    retry: document.getElementById("retry-btn"),
    loadMore: document.getElementById("load-more-btn"),
    details: document.getElementById("book-details-content"),
    library: document.getElementById("library-grid"),
    libraryEmpty: document.getElementById("library-empty"),
    total: document.getElementById("total-books"),
    reading: document.getElementById("reading-books"),
    completed: document.getElementById("completed-books")
};

export function showState(state, message = "") {
    elements.loading.hidden = state !== "loading";
    elements.empty.hidden = state !== "empty";
    elements.error.hidden = state !== "error";
    elements.grid.hidden = state !== "success";

    if (state === "loading") {
        elements.count.textContent = "Loading books...";
    }

    if (state === "empty") {
        elements.count.textContent = "No books found";
    }

    if (state === "error") {
        elements.errorMessage.textContent = message;
        elements.count.textContent = "Unable to load books";
    }
}

export function renderBooks(books, library = []) {
    elements.grid.replaceChildren();

    if (!books.length) {
        showState("empty");
        return;
    }

    showState("success");

    elements.count.textContent =
        `Showing ${books.length} books`;

    const fragment = document.createDocumentFragment();

    books.forEach(book => {
        const card = document.createElement("article");
        card.className = "book-card";

        const cover = book.coverId
            ? `<img class="book-cover"
                    src="${getCoverUrl(book.coverId)}"
                    alt="Cover of ${escapeHTML(book.title)}"
                    width="128" height="192"
                    loading="lazy"
                    decoding="async">`
            : `<div class="book-cover-placeholder"
                    role="img"
                    aria-label="No cover available for ${escapeHTML(book.title)}">
                    ${escapeHTML(book.title)}
               </div>`;

        const isSaved = library.some(item => item.id === book.id);

        card.innerHTML = `
            <div class="book-cover-container">
                ${cover}
            </div>

            <div class="book-info">
                <h3>${escapeHTML(book.title)}</h3>

                <p class="book-author">
                    ${escapeHTML(book.author)}
                </p>

                <p class="book-year">
                    ${escapeHTML(book.year)}
                </p>

                <div class="book-card-actions">

                    <button type="button"
                            class="details-btn"
                            data-id="${escapeHTML(book.id)}">
                        Details
                    </button>

                    <button type="button"
                            class="save-btn"
                            data-id="${escapeHTML(book.id)}"
                            aria-pressed="${isSaved}">
                        ${isSaved ? "Saved ✓" : "♡ Save"}
                    </button>

                </div>
            </div>
        `;

        fragment.appendChild(card);
    });

    elements.grid.appendChild(fragment);
}

export function renderDetails(book, description = "") {
    const cover = book.coverId
        ? `<img class="details-cover"
                src="${getCoverUrl(book.coverId, "L")}"
                alt="Cover of ${escapeHTML(book.title)}">`
        : `<div class="book-cover-placeholder">
                ${escapeHTML(book.title)}
           </div>`;

    elements.details.innerHTML = `
        <div>${cover}</div>

        <div class="details-info">

            <span class="eyebrow">BOOK DETAILS</span>

            <h1 id="details-title">
                ${escapeHTML(book.title)}
            </h1>

            <p>By ${escapeHTML(book.author)}</p>

            <p>First published: ${escapeHTML(book.year)}</p>

            <p>
                ${escapeHTML(
                    typeof description === "string"
                        ? description
                        : description?.value || "No description available."
                )}
            </p>

            <button type="button"
                    class="primary-btn"
                    id="details-save-btn"
                    data-id="${escapeHTML(book.id)}">
                Add to My Library
            </button>

        </div>
    `;
}

export function renderLibrary(library) {
    elements.library.replaceChildren();

    const total = library.length;
    const reading = library.filter(
        book => book.status === "reading"
    ).length;

    const completed = library.filter(
        book => book.status === "completed"
    ).length;

    elements.total.textContent = total;
    elements.reading.textContent = reading;
    elements.completed.textContent = completed;

    elements.libraryEmpty.hidden = total !== 0;

    library.forEach(book => {
        const card = document.createElement("article");
        card.className = "book-card";

        const cover = book.coverId
            ? `<img class="book-cover"
                    src="${getCoverUrl(book.coverId)}"
                    alt="Cover of ${escapeHTML(book.title)}"
                    width="128" height="192"
                    loading="lazy">`
            : `<div class="book-cover-placeholder">
                    ${escapeHTML(book.title)}
               </div>`;

        card.innerHTML = `
            <div class="book-cover-container">
                ${cover}
            </div>

            <div class="book-info">

                <h3>${escapeHTML(book.title)}</h3>

                <p class="book-author">
                    ${escapeHTML(book.author)}
                </p>

                <label for="status-${escapeHTML(book.id)}">
                    Reading status
                </label>

                <select class="book-status"
                        id="status-${escapeHTML(book.id)}"
                        data-id="${escapeHTML(book.id)}">

                    <option value="want-to-read"
                        ${book.status === "want-to-read" ? "selected" : ""}>
                        Want to Read
                    </option>

                    <option value="reading"
                        ${book.status === "reading" ? "selected" : ""}>
                        Currently Reading
                    </option>

                    <option value="completed"
                        ${book.status === "completed" ? "selected" : ""}>
                        Completed
                    </option>

                </select>

                <div class="book-card-actions">
                    <button type="button"
                            class="remove-btn"
                            data-id="${escapeHTML(book.id)}">
                        Remove
                    </button>
                </div>

            </div>
        `;

        elements.library.appendChild(card);
    });
}

export function showNotification(message) {
    const notification = document.getElementById("notification");

    notification.textContent = message;

    notification.classList.add("visible");

    // Clear the notification after a short delay.
    setTimeout(() => {
        notification.textContent = "";
        notification.classList.remove("visible");
    }, 3000);
}
