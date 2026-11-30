
export function escapeHTML(value = "") {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

export function debounce(callback, delay = 400) {
    let timer;

    return (...args) => {
        clearTimeout(timer);
        timer = setTimeout(() => callback(...args), delay);
    };
}

export function getBookCategory(book) {
    const subjects = (book.subject || []).join(" ").toLowerCase();

    if (/science|physics|biology|chemistry/.test(subjects)) {
        return "science";
    }

    if (/history|historical/.test(subjects)) {
        return "history";
    }

    if (/fantasy|magic/.test(subjects)) {
        return "fantasy";
    }

    return "fiction";
}

export function normalizeBook(book) {
    return {
        id: book.key,
        title: book.title || "Untitled",
        author: book.author_name?.[0] || "Unknown Author",
        year: book.first_publish_year || "Unknown",
        coverId: book.cover_i || null,
        subjects: book.subject || [],
        category: getBookCategory(book)
    };
}
