// main app stuff - menu, accessibility, home page logic
// this file handles the general stuff thats used on all pages

document.addEventListener('DOMContentLoaded', () => {
    // set current year in footer
    const yearSpan = document.getElementById('current-year');
    if (yearSpan) {
        yearSpan.textContent = new Date().getFullYear();
    }

    // mobile menu - toggles between hamburger and X icon
    const menuToggle = document.querySelector('.menu-toggle');
    const nav = document.querySelector('nav');
    
    if (menuToggle && nav) {
        menuToggle.addEventListener('click', () => {
            nav.classList.toggle('active');
            const icon = menuToggle.querySelector('i');
            if (icon) {
                // switch the icon when menu opens/closes
                if (nav.classList.contains('active')) {
                    icon.classList.replace('fa-bars', 'fa-times');
                } else {
                    icon.classList.replace('fa-times', 'fa-bars');
                }
            }
        });
    }

    // high contrast mode for accessibility - saves preference to localstorage
    const toggleBtn = document.getElementById('accessibility-toggle');
    if (toggleBtn) {
        // check if user had it on before
        if (localStorage.getItem('high-contrast') === 'true') {
            document.body.classList.add('high-contrast');
        }

        toggleBtn.addEventListener('click', () => {
            document.body.classList.toggle('high-contrast');
            localStorage.setItem('high-contrast', document.body.classList.contains('high-contrast'));
        });
    }

    // bigger text toggle - same idea as high contrast
    const fontBtn = document.getElementById('fontsize-toggle');
    if (fontBtn) {
        if (localStorage.getItem('large-text') === 'true') {
            document.body.classList.add('large-text');
        }

        fontBtn.addEventListener('click', () => {
            document.body.classList.toggle('large-text');
            localStorage.setItem('large-text', document.body.classList.contains('large-text'));
        });
    }

    // home page stuff below
    const homeSearchBtn = document.getElementById('home-search-btn');
    const homeSearchInput = document.getElementById('home-search-input');
    const randomRecipeBtn = document.getElementById('random-recipe-btn');
    const trendingContainer = document.getElementById('trending-container');

    // load trending recipes (just 3 random ones lol)
    if (trendingContainer) {
        (async () => {
            try {
                // get 3 random recipes at the same time using Promise.all
                const promises = [
                    API.getRandomRecipe(),
                    API.getRandomRecipe(),
                    API.getRandomRecipe()
                ];
                const recipes = await Promise.all(promises);
                
                trendingContainer.innerHTML = '';
                recipes.forEach(recipe => {
                    if (!recipe) return;
                    const isFav = Favorites.isFavorite(recipe.idMeal);
                    const card = document.createElement('div');
                    card.className = 'recipe-card';
                    // using template literal to build the card html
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
                                <button class="btn-icon ${isFav ? 'active' : ''}" onclick="toggleFavoriteHome('${recipe.idMeal}', this)" title="${isFav ? 'Remove from Favorites' : 'Add to Favorites'}">
                                    <i class="${isFav ? 'fas' : 'far'} fa-heart"></i>
                                </button>
                            </div>
                        </div>
                    `;
                    trendingContainer.appendChild(card);
                });
            } catch (error) {
                console.error('Error loading trending recipes:', error);
                trendingContainer.innerHTML = '<p>Failed to load inspiration. Try refreshing!</p>';
            }
        })();
    }

    // this function toggles favorites from the home page cards
    // had to make it global with window. so the onclick can find it
    window.toggleFavoriteHome = async (id, btn) => {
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
    };

    // home search - redirects to dashboard with search query
    if (homeSearchBtn && homeSearchInput) {
        const goSearch = () => {
            const query = homeSearchInput.value.trim();
            if (query) {
                window.location.href = `dashboard.html?search=${encodeURIComponent(query)}`;
            }
        };

        homeSearchBtn.addEventListener('click', goSearch);
        // also trigger search on enter key
        homeSearchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') goSearch();
        });
    }

    // random recipe button on home - goes straight to a random recipe
    if (randomRecipeBtn) {
        randomRecipeBtn.addEventListener('click', async () => {
            // show loading state
            randomRecipeBtn.disabled = true;
            randomRecipeBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Loading...';
            
            const recipe = await API.getRandomRecipe();
            if (recipe) {
                window.location.href = `recipe.html?id=${recipe.idMeal}`;
            } else {
                // reset button if it fails
                randomRecipeBtn.disabled = false;
                randomRecipeBtn.innerHTML = '<i class="fas fa-dice"></i> Surprise Me';
                Utils.showMessage('Could not load random recipe. Try again!', 'error');
            }
        });
    }

    // category buttons - takes you to dashboard filtered by that category
    const catBtns = document.querySelectorAll('.category-btn');
    catBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // send to dashboard with category param so it auto filters
            window.location.href = `dashboard.html?category=${encodeURIComponent(btn.dataset.category)}`;
        });
    });
});
