
const STORAGE_KEY = "booknest-library";
const THEME_KEY = "booknest-theme";

export function getLibrary() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        const library = saved ? JSON.parse(saved) : [];

        return Array.isArray(library) ? library : [];
    } catch {
        return [];
    }
}

export function saveLibrary(library) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(library));
        return true;
    } catch (error) {
        console.error("Could not save library:", error);
        return false;
    }
}

export function addToLibrary(book) {
    const library = getLibrary();

    if (library.some(item => item.id === book.id)) {
        return false;
    }

    library.push({
        ...book,
        status: "want-to-read",
        addedAt: new Date().toISOString()
    });

    return saveLibrary(library);
}

export function updateBookStatus(id, status) {
    const library = getLibrary();

    const updated = library.map(book =>
        book.id === id ? { ...book, status } : book
    );

    return saveLibrary(updated);
}

export function removeFromLibrary(id) {
    const library = getLibrary().filter(book => book.id !== id);
    return saveLibrary(library);
}

export function getTheme() {
    return localStorage.getItem(THEME_KEY) || "light";
}

export function saveTheme(theme) {
    try {
        localStorage.setItem(THEME_KEY, theme);
        return true;
    } catch {
        return false;
    }
}
