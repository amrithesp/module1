
export function showView(viewName) {
    const views = {
        discover: document.getElementById("discover-view"),
        details: document.getElementById("details-view"),
        library: document.getElementById("library-view")
    };

    if (!views[viewName]) {
        viewName = "discover";
    }

    Object.entries(views).forEach(([name, element]) => {
        element.hidden = name !== viewName;
    });

    document.querySelectorAll(".nav-link").forEach(link => {
        const active = link.dataset.view === viewName;

        link.classList.toggle("active", active);

        if (active) {
            link.setAttribute("aria-current", "page");
        } else {
            link.removeAttribute("aria-current");
        }
    });

    return viewName;
}
