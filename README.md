# Recipe Explorer

Recipe Explorer is a lightweight web application that helps users discover recipes, save favorites, and build simple shopping lists.

## Features

### 8 Major Functions
1. **Search Recipes by Ingredient or Name** - Find recipes using one or more ingredients or a recipe name
2. **View Recipe Details** - See ingredients, measurements, step-by-step instructions, and video tutorials
3. **Save Favorite Recipes** - Save recipes locally for quick access later (stored in localStorage)
4. **Build Shopping List** - Add ingredients from recipes to a consolidated shopping list with duplicate merging
5. **Random Recipe Suggestion** - Get inspired with one-click random recipe (with retry on failure)
6. **Filter and Sort Results** - Filter by category/area and sort alphabetically or by newest
7. **Export Shopping List** - Export as JSON or copy to clipboard
8. **Responsive UI and Accessibility** - Mobile-friendly layout, high contrast mode, and larger text options

## Project Structure

```
/proposal
├── index.html          # Landing page with hero, features, trending recipes
├── dashboard.html      # Search results with filters and sorting
├── recipe.html         # Recipe detail view with ingredients and instructions
├── favorites.html      # Saved recipes list
├── shopping.html       # Shopping list with export options
├── styles.css          # Global styles and responsive rules
├── toast.css           # Toast notification styles
├── data.json           # Sample data for offline testing
├── README.md           # This file
├── assets/             # Icons and placeholder images
└── js/
    ├── api.js          # TheMealDB API functions
    ├── app.js          # Main app initialization and routing
    ├── recipes.js      # Search logic and card rendering
    ├── favorites.js    # localStorage management for favorites
    ├── shopping.js     # Shopping list build, merge, export
    └── utils.js        # Helper functions (normalize, debounce, toast)
```

## How to Run Locally

1. Copy project folder to local machine
2. Serve files with a simple static server:
   - **VS Code**: Use "Live Server" extension
   - **Terminal**: `npx http-server` or `python -m http.server`
3. No API key required for TheMealDB public endpoints
4. Open `index.html` and test all features

## Technologies

- HTML5, CSS3 (Custom Properties, Flexbox, Grid)
- JavaScript (ES6+, async/await, Fetch API)
- TheMealDB API (free, no key required)
- LocalStorage for data persistence
- Font Awesome icons
- Google Fonts (Poppins, Open Sans)

## API Used

- **TheMealDB** - https://www.themealdb.com/api.php
  - Search by name: `/search.php?s={name}`
  - Filter by ingredient: `/filter.php?i={ingredient}`
  - Filter by category: `/filter.php?c={category}`
  - Filter by area: `/filter.php?a={area}`
  - Get by ID: `/lookup.php?i={id}`
  - Random recipe: `/random.php`
  - List categories: `/list.php?c=list`
  - List areas: `/list.php?a=list`

## Color Scheme

- **Primary**: #FF6B6B (warm coral)
- **Secondary**: #4ECDC4 (teal)
- **Background**: #FFFFFF (white)
- **Text**: #2D2D2D (dark gray)

## Credits

- Recipe data provided by [TheMealDB](https://www.themealdb.com/)
- Icons by [Font Awesome](https://fontawesome.com/)
- Fonts by [Google Fonts](https://fonts.google.com/)
