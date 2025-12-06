// this is where i put all the api stuff to get recipes from themealdb
// i found this api online its free which is cool

const API = {
    BASE_URL: 'https://www.themealdb.com/api/json/v1/1',

    // search by name - pretty straightforward
    searchByName: async (name) => {
        try {
            const response = await fetch(`${API.BASE_URL}/search.php?s=${name}`);
            const data = await response.json();
            return data.meals || [];
        } catch (error) {
            console.error('Error searching by name:', error);
            return [];
        }
    },

    // search by ingredient - the api only does 1 ingredient at a time which is kinda annoying
    // so i handle multiple ingredients in recipes.js instead
    filterByIngredient: async (ingredient) => {
        try {
            const response = await fetch(`${API.BASE_URL}/filter.php?i=${ingredient}`);
            const data = await response.json();
            return data.meals || [];
        } catch (error) {
            console.error('Error filtering by ingredient:', error);
            return [];
        }
    },

    // get recipe by id - need this for the details page
    getRecipeById: async (id) => {
        try {
            const response = await fetch(`${API.BASE_URL}/lookup.php?i=${id}`);
            const data = await response.json();
            return data.meals ? data.meals[0] : null;
        } catch (error) {
            console.error('Error getting recipe details:', error);
            return null;
        }
    },

    // get random recipe - added retry bc sometimes the api fails idk why
    getRandomRecipe: async (retryCount = 0) => {
        try {
            const response = await fetch(`${API.BASE_URL}/random.php`);
            if (!response.ok) throw new Error('Network response was not ok');
            const data = await response.json();
            return data.meals ? data.meals[0] : null;
        } catch (error) {
            console.error(`Error getting random recipe (attempt ${retryCount + 1}):`, error);
            // try again if it fails the first time
            if (retryCount < 1) {
                return API.getRandomRecipe(retryCount + 1);
            }
            return null;
        }
    },

    // get all the categories for the filter dropdown
    getCategories: async () => {
        try {
            const response = await fetch(`${API.BASE_URL}/list.php?c=list`);
            const data = await response.json();
            return data.meals || [];
        } catch (error) {
            console.error('Error getting categories:', error);
            return [];
        }
    },

    // get all the areas/regions for filtering by cuisine
    getAreas: async () => {
        try {
            const response = await fetch(`${API.BASE_URL}/list.php?a=list`);
            const data = await response.json();
            return data.meals || [];
        } catch (error) {
            console.error('Error getting areas:', error);
            return [];
        }
    },
    
    // filter recipes by category like Breakfast, Dessert, etc
    filterByCategory: async (category) => {
        try {
            const response = await fetch(`${API.BASE_URL}/filter.php?c=${category}`);
            const data = await response.json();
            return data.meals || [];
        } catch (error) {
            console.error('Error filtering by category:', error);
            return [];
        }
    },

    // filter by area like Mexican, Italian, etc
    filterByArea: async (area) => {
        try {
            const response = await fetch(`${API.BASE_URL}/filter.php?a=${area}`);
            const data = await response.json();
            return data.meals || [];
        } catch (error) {
            console.error('Error filtering by area:', error);
            return [];
        }
    }
};
