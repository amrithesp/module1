
# 📚 BookNest — Book Explorer & Reading Tracker

A responsive book discovery and personal reading tracker built with **HTML5, CSS3, and Vanilla JavaScript**. BookNest uses the Open Library API to help users discover books, explore details, and manage their personal reading lists.

## ✨ Features

- **Book Discovery:** Explore books using the Open Library Search API.
- **Search:** Find books by title or author.
- **Category Filters:** Filter books by category.
- **Sorting:** Sort books by title and publication year.
- **Book Details:** View additional information about selected books.
- **Personal Library:** Save books to a personal collection.
- **Reading Tracker:** Organize books into Want to Read, Currently Reading, and Completed.
- **Personal Books:** Add books manually to your library.
- **Persistent Storage:** Store library data using browser localStorage.
- **Dark Mode:** Switch between light and dark themes.
- **Responsive Design:** Optimized for mobile, tablet, and desktop screens.
- **API State Handling:** Loading, empty, error with retry, and success states.

## 🛠️ Technologies Used

- HTML5
- CSS3
- JavaScript (ES6 Modules)
- Open Library Search API
- Browser localStorage
- Git and GitHub

## 📁 Project Structure

```text
Booknest/
│
├── index.html
├── README.md
├── .gitignore
│
├── screenshots/
│   ├── 01-success.png
│   ├── 02-loading.png
│   ├── 03-empty.png
│   ├── 04-error.png
│   ├── 05-library.png
│   ├── 06-mobile-320.png
│   ├── 07-desktop-1440.png
│   └── 08-lighthouse.png
│
├── css/
│   ├── style.css
│   └── responsive.css
│
└── js/
    ├── api.js
    ├── app.js
    ├── router.js
    ├── storage.js
    ├── ui.js
    └── utils.js
```

## 🚀 Installation and Usage

1. Clone the Module 1 repository:

   ```bash
   git clone https://github.com/amrithesp/module1.git
   ```

2. Navigate to the BookNest project folder:

   ```bash
   cd module1/Booknest
   ```

3. Open the project folder in VS Code.

4. Install the **Live Server** extension if it is not already installed.

5. Right-click `index.html` and select **Open with Live Server**.

6. Make sure you have an internet connection to retrieve books from Open Library.

## 🌐 API Integration

BookNest uses the Open Library Search API to retrieve book information.

**API Endpoint:**

https://openlibrary.org/search.json

No API key is required for the search endpoint used by this project.

## 🧪 Testing

The following tests were performed:

- API loading, empty, error, and success states.
- Search by book title and author.
- Category filtering and sorting.
- Persistent library storage after browser refresh.
- Responsive layouts at 320px, 768px, 1024px, and 1440px.
- Landscape layout testing.
- Keyboard navigation.
- Lighthouse performance and quality audit.
- Offline error handling and retry functionality.

## 📊 Lighthouse Results

| Category | Score |
|---|---:|
| Performance | 99 |
| Accessibility | 100 |
| Best Practices | 96 |
| SEO | 100 |

**Overall Average: 98.75/100**

## 🖼️ Screenshots

Screenshots demonstrating the application's features, API states, and responsive layouts are available in the `screenshots/` folder.

## 🔮 Future Improvements

- Reading progress tracking.
- Bookmarks and reading history.
- More advanced book recommendations.
- Additional book information and reading links.

## 🙌 Credits

Book information is provided by the [Open Library API](https://openlibrary.org/developers/api).

---

**Developed as a frontend project using HTML, CSS, and JavaScript.**
