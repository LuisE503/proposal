// recipes.js - handles all the search/filter stuff on the dashboard page
// also renders the recipe cards and sorting

const Recipes = {
    currentRecipes: [], // keep track of current results so we can sort them

    // creates the recipe cards and puts them in the container
    renderCards: (recipes, containerId) => {
        Recipes.currentRecipes = recipes || [];
        const container = document.getElementById(containerId);
        container.innerHTML = '';

        if (!recipes || recipes.length === 0) {
            container.innerHTML = `
                <div style="grid-column: 1/-1; text-align: center; padding: 2rem;">
                    <i class="fas fa-search" style="font-size: 2rem; color: #ddd; margin-bottom: 1rem; display: block;"></i>
                    <p>No recipes found. Try a different search term or filter.</p>
                </div>
            `;
            return;
        }

        // loop through recipes and create a card for each
        recipes.forEach(recipe => {
            const isFav = Favorites.isFavorite(recipe.idMeal);
            const card = document.createElement('div');
            card.className = 'recipe-card';
            card.innerHTML = `
                <img src="${recipe.strMealThumb}" alt="${recipe.strMeal}" loading="lazy" onerror="this.src='https://via.placeholder.com/300x200?text=No+Image'">
                <div class="recipe-card-content">
                    <h3>${recipe.strMeal}</h3>
                    <div class="recipe-tags">
                        ${recipe.strCategory ? `<span>${recipe.strCategory}</span>` : ''}
                        ${recipe.strArea ? ` • <span>${recipe.strArea}</span>` : ''}
                    </div>
                    <div class="card-actions">
                        <a href="recipe.html?id=${recipe.idMeal}" class="btn btn-primary">View Details</a>
                        <button class="btn-icon ${isFav ? 'active' : ''}" onclick="Recipes.toggleFavorite('${recipe.idMeal}', this)" title="${isFav ? 'Remove from Favorites' : 'Add to Favorites'}">
                            <i class="${isFav ? 'fas' : 'far'} fa-heart"></i>
                        </button>
                    </div>
                </div>
            `;
            container.appendChild(card);
        });
    },

    // sort the current recipes by name or id
    sortRecipes: (criteria) => {
        let sorted = [...Recipes.currentRecipes];
        if (criteria === 'asc') {
            sorted.sort((a, b) => a.strMeal.localeCompare(b.strMeal));
        } else if (criteria === 'desc') {
            sorted.sort((a, b) => b.strMeal.localeCompare(a.strMeal));
        } else if (criteria === 'newest') {
            // higher id = newer recipe (i think)
            sorted.sort((a, b) => parseInt(b.idMeal) - parseInt(a.idMeal));
        }
        // re-render the cards with sorted order
        const container = document.getElementById('results-container');
        container.innerHTML = '';
        sorted.forEach(recipe => {
            const isFav = Favorites.isFavorite(recipe.idMeal);
            const card = document.createElement('div');
            card.className = 'recipe-card';
            card.innerHTML = `
                <img src="${recipe.strMealThumb}" alt="${recipe.strMeal}" loading="lazy" onerror="this.src='https://via.placeholder.com/300x200?text=No+Image'">
                <div class="recipe-card-content">
                    <h3>${recipe.strMeal}</h3>
                    <div class="recipe-tags">
                        ${recipe.strCategory ? `<span>${recipe.strCategory}</span>` : ''}
                        ${recipe.strArea ? ` • <span>${recipe.strArea}</span>` : ''}
                    </div>
                    <div class="card-actions">
                        <a href="recipe.html?id=${recipe.idMeal}" class="btn btn-primary">View Details</a>
                        <button class="btn-icon ${isFav ? 'active' : ''}" onclick="Recipes.toggleFavorite('${recipe.idMeal}', this)" title="${isFav ? 'Remove from Favorites' : 'Add to Favorites'}">
                            <i class="${isFav ? 'fas' : 'far'} fa-heart"></i>
                        </button>
                    </div>
                </div>
            `;
            container.appendChild(card);
        });
    },

    // toggle favorite from the card button
    toggleFavorite: async (id, btn) => {
        try {
            const recipe = await API.getRecipeById(id);
            if (Favorites.isFavorite(id)) {
                Favorites.removeFavorite(id);
                btn.classList.remove('active');
                btn.querySelector('i').classList.replace('fas', 'far');
            } else {
                Favorites.addFavorite(recipe);
                btn.classList.add('active');
                btn.querySelector('i').classList.replace('far', 'fas');
            }
        } catch (e) {
            console.error('Error toggling favorite', e);
        }
    },

    // sets up all the dashboard stuff - filters, search, etc
    initDashboard: async () => {
        const searchInput = document.getElementById('search-input');
        const searchBtn = document.getElementById('search-btn');
        const categoryFilter = document.getElementById('category-filter');
        const areaFilter = document.getElementById('area-filter');
        const sortFilter = document.getElementById('sort-filter');
        const randomBtn = document.getElementById('random-btn-dashboard');

        // load categories into dropdown
        const categories = await API.getCategories();
        categories.forEach(c => {
            const option = document.createElement('option');
            option.value = c.strCategory;
            option.textContent = c.strCategory;
            categoryFilter.appendChild(option);
        });

        // load areas into dropdown
        const areas = await API.getAreas();
        areas.forEach(a => {
            const option = document.createElement('option');
            option.value = a.strArea;
            option.textContent = a.strArea;
            areaFilter.appendChild(option);
        });

        // main search function
        const handleSearch = async () => {
            const query = searchInput.value.trim();
            if (!query) return;
            
            document.getElementById('results-container').innerHTML = '<div style="grid-column: 1/-1; text-align: center; padding: 2rem;"><i class="fas fa-spinner fa-spin" style="font-size: 2rem; color: var(--secondary-color);"></i><p style="margin-top: 1rem;">Searching recipes...</p></div>';
            
            // check if user is searching multiple ingredients (comma separated)
            if (query.includes(',')) {
                const ingredients = query.split(',').map(i => i.trim()).filter(i => i);
                
                if (ingredients.length > 0) {
                    try {
                        // search each ingredient at the same time
                        const promises = ingredients.map(ing => API.filterByIngredient(ing));
                        const resultsArray = await Promise.all(promises);
                        
                        // find recipes that have ALL the ingredients (intersection)
                        let commonMeals = resultsArray[0] || [];
                        
                        for (let i = 1; i < resultsArray.length; i++) {
                            const currentSet = resultsArray[i] || [];
                            const currentIds = new Set(currentSet.map(m => m.idMeal));
                            commonMeals = commonMeals.filter(meal => currentIds.has(meal.idMeal));
                        }
                        
                        Recipes.renderCards(commonMeals, 'results-container');
                    } catch (error) {
                        console.error('Error searching multiple ingredients:', error);
                        document.getElementById('results-container').innerHTML = '<div style="grid-column: 1/-1; text-align: center; padding: 2rem;"><i class="fas fa-exclamation-triangle" style="font-size: 2rem; color: var(--primary-color);"></i><p style="margin-top: 1rem;">Error searching. Please try again.</p></div>';
                    }
                }
            } else {
                // single search - try name first, then ingredient
                let results = await API.searchByName(query);
                if (!results || results.length === 0) {
                    results = await API.filterByIngredient(query);
                }
                Recipes.renderCards(results, 'results-container');
            }
        };

        searchBtn.addEventListener('click', handleSearch);
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') handleSearch();
        });

        // filter by category when dropdown changes
        categoryFilter.addEventListener('change', async () => {
            const cat = categoryFilter.value;
            if (cat) {
                document.getElementById('results-container').innerHTML = '<div style="grid-column: 1/-1; text-align: center; padding: 2rem;"><i class="fas fa-spinner fa-spin" style="font-size: 2rem; color: var(--secondary-color);"></i></div>';
                const results = await API.filterByCategory(cat);
                Recipes.renderCards(results, 'results-container');
            }
        });

        // filter by area/cuisine
        areaFilter.addEventListener('change', async () => {
            const area = areaFilter.value;
            if (area) {
                document.getElementById('results-container').innerHTML = '<div style="grid-column: 1/-1; text-align: center; padding: 2rem;"><i class="fas fa-spinner fa-spin" style="font-size: 2rem; color: var(--secondary-color);"></i></div>';
                const results = await API.filterByArea(area);
                Recipes.renderCards(results, 'results-container');
            }
        });

        // sort dropdown
        if (sortFilter) {
            sortFilter.addEventListener('change', () => {
                Recipes.sortRecipes(sortFilter.value);
            });
        }

        // random recipe button
        randomBtn.addEventListener('click', async () => {
            // show loading
            randomBtn.disabled = true;
            const originalText = randomBtn.innerHTML;
            randomBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Loading...';
            
            const recipe = await API.getRandomRecipe();
            if (recipe) {
                window.location.href = `recipe.html?id=${recipe.idMeal}`;
            } else {
                randomBtn.disabled = false;
                randomBtn.innerHTML = originalText;
                Utils.showMessage('Could not load random recipe. Try again!', 'error');
            }
        });
        
        // check if we came here from home page with a search or category
        const urlParams = new URLSearchParams(window.location.search);
        const searchParam = urlParams.get('search');
        const categoryParam = urlParams.get('category');
        
        if (searchParam) {
            // auto search if there was a search param
            searchInput.value = searchParam;
            handleSearch();
        } else if (categoryParam) {
            // auto filter if category was passed
            categoryFilter.value = categoryParam;
            const results = await API.filterByCategory(categoryParam);
            Recipes.renderCards(results, 'results-container');
        }
    }
};

// start dashboard if were on that page
if (document.getElementById('results-container')) {
    document.addEventListener('DOMContentLoaded', Recipes.initDashboard);
}
