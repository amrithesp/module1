
const API_BASE_URL = "https://openlibrary.org";

// ========================================
// SEARCH BOOKS
// ========================================

export async function searchBooks(query = "popular books", page = 1) {

    const limit = 20;
    const offset = (page - 1) * limit;

    const params = new URLSearchParams({
        q: query,
        limit: String(limit),
        offset: String(offset),
        fields: "key,title,author_name,first_publish_year,cover_i,edition_count,subject"
    });

    const controller = new AbortController();

    const timeout = setTimeout(() => {
        controller.abort();
    }, 12000);

    try {

        const response = await fetch(
            `${API_BASE_URL}/search.json?${params}`,
            {
                signal: controller.signal
            }
        );

        if (!response.ok) {
            throw new Error(
                `API request failed: ${response.status}`
            );
        }

        const data = await response.json();

        // Validate the API response.
        if (!data || !Array.isArray(data.docs)) {
            throw new Error(
                "Invalid response from the book service. Please try again."
            );
        }

        return {
            books: data.docs,
            total: data.numFound || 0
        };

    } catch (error) {

        if (error.name === "AbortError") {
            throw new Error(
                "Request timed out. Please try again."
            );
        }

        if (
            error instanceof TypeError ||
            !navigator.onLine
        ) {
            throw new Error(
                "Unable to connect. Please check your internet connection and try again."
            );
        }

        throw error;

    } finally {

        clearTimeout(timeout);

    }
}


// ========================================
// GET BOOK COVER
// ========================================

export function getCoverUrl(coverId, size = "M") {

    if (!coverId) return null;

    return `https://covers.openlibrary.org/b/id/${coverId}-${size}.jpg`;

}


// ========================================
// GET BOOK DETAILS
// ========================================

export async function getBookDetails(bookKey) {

    const safeKey = String(bookKey || "");

    if (!/^\/works\/OL\d+W$/.test(safeKey)) {
        throw new Error("Invalid book identifier.");
    }

    const response = await fetch(
        `${API_BASE_URL}${safeKey}.json`
    );

    if (!response.ok) {
        throw new Error(
            "Unable to load book details."
        );
    }

    return response.json();

}
