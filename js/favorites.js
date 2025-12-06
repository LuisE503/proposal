// favorites.js - handles saving and loading favorite recipes
// uses localstorage so it persists even after closing the browser

const Favorites = {
    STORAGE_KEY: 'recipe_explorer_favorites',

    // get all saved favorites from localstorage
    getFavorites: () => {
        const stored = localStorage.getItem(Favorites.STORAGE_KEY);
        return stored ? JSON.parse(stored) : [];
    },

    // check if a recipe is already in favorites
    isFavorite: (id) => {
        const favorites = Favorites.getFavorites();
        return favorites.some(recipe => recipe.idMeal === id);
    },

    // add a recipe to favorites
    // saves the whole recipe object so we dont have to fetch it again later
    addFavorite: (recipe) => {
        const favorites = Favorites.getFavorites();
        if (!Favorites.isFavorite(recipe.idMeal)) {
            favorites.push(recipe);
            localStorage.setItem(Favorites.STORAGE_KEY, JSON.stringify(favorites));
            Utils.showMessage('Recipe added to favorites!', 'success');
        }
    },

    // remove a recipe from favorites by id
    removeFavorite: (id) => {
        let favorites = Favorites.getFavorites();
        favorites = favorites.filter(recipe => recipe.idMeal !== id);
        localStorage.setItem(Favorites.STORAGE_KEY, JSON.stringify(favorites));
        Utils.showMessage('Recipe removed from favorites.', 'info');
    }
};
