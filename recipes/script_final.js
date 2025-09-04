// --- Our Website's Utility Functions ---
function setActive(link) {
    document.querySelectorAll('.nav-link').forEach(el => el.classList.remove('active'));
    link.classList.add('active');
}

function scrollToRecipes() {
    const recipeSection = document.getElementById('recipeSection');
    if (recipeSection) {
        recipeSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

function showSkeletonCards(count = 6) {
    const container = document.getElementById("recipeList");
    container.innerHTML = "";
    for (let i = 0; i < count; i++) {
        container.innerHTML += `
            <div class="recipe-card">
                <div class="skeleton-image"></div>
                <div class="recipe-card-content">
                    <div class="skeleton-title"></div>
                    <div class="skeleton-text"></div>
                    <div class="skeleton-badge"></div>
                </div>
            </div>
        `;
    }
}

function createRecipeCard(meal) {
    return `
        <div class="recipe-card">
            <img src="${meal.strMealThumb}" alt="${meal.strMeal}">
            <div class="recipe-card-content">
                <h3>${meal.strMeal}</h3>
                <p>${meal.strCategory || 'Delicious Recipe'}</p>
                <div class="recipe-meta">
                    <span class="badge bg-primary">${meal.strArea || 'International'}</span>
                </div>
                <a href="https://www.themealdb.com/meal/${meal.idMeal}" target="_blank" class="btn btn-primary mt-3">View Recipe</a>
            </div>
        </div>
    `;
}

function displayRecipes(meals) {
    const container = document.getElementById("recipeList");
    container.className = 'recipe-grid';  // Reset to default grid for recipes
    container.innerHTML = meals?.length ? meals.map(meal => `
        <div class="card">
            <img src="${meal.strMealThumb}" class="card-img-top" alt="${meal.strMeal}">
            <div class="card-body">
                <h5 class="card-title">${meal.strMeal}</h5>
                <a class="btn btn-info" href="https://www.themealdb.com/meal/${meal.idMeal}" target="_blank">View Recipe</a>
            </div>
        </div>
    `).join('') : "<p class='text-center'>No recipes found.</p>";
}

// --- Recipe Functions ---
function loadAllRecipes() {
    showSkeletonCards();
    fetch("https://www.themealdb.com/api/json/v1/1/search.php?s=")
        .then(response => response.json())
        .then(data => displayRecipes(data.meals));
}

// Modified search function with fixed selectors
function performSearch(e) {
    // Prevent default form submission behavior
    if (e) e.preventDefault();

    // Get the search input using ID selector
    const searchInput = document.getElementById('searchInputDirect');
    if (!searchInput) {
        console.error('Search input not found');
        return;
    }

    const query = searchInput.value.trim();
    if (!query) return;

    console.log('Searching for:', query);

    // Show loading state
    showSkeletonCards();

    // Make API request
    fetch(`https://www.themealdb.com/api/json/v1/1/search.php?s=${encodeURIComponent(query)}`)
        .then(response => {
            if (!response.ok) {
                throw new Error(`API responded with status ${response.status}`);
            }
            return response.json();
        })
        .then(data => {
            console.log('Search results:', data);
            // Display results
            document.querySelector('.recipe-section-title').textContent = `Search Results for "${query}"`;
            document.querySelector('.section-subtitle').textContent = data.meals && data.meals.length > 0
                ? `Found ${data.meals.length} recipes matching your search`
                : 'No recipes found matching your search. Try different keywords.';

            // Scroll to results area
            scrollToRecipes();

            // Display results
            displayRecipes(data.meals);
        })
        .catch(error => {
            console.error('Search error:', error);
            const container = document.getElementById("recipeList");
            container.innerHTML = `<p class='text-center'>Error searching recipes. Please try again.</p>`;
        });
}

async function randomRecipe() {
    try {
        const response = await fetch('https://www.themealdb.com/api/json/v1/1/random.php');
        const data = await response.json();
        const meal = data.meals[0];

        // Replace title content
        document.querySelector('.recipe-section-title').textContent = 'Your Lucky Pick 🎲';
        document.querySelector('.section-subtitle').textContent = "Here's what fate picked for you";

        // Scroll to display area
        scrollToRecipes();

        // Display single random recipe card
        const recipeList = document.getElementById('recipeList');
        recipeList.className = 'recipe-grid single-recipe-display';
        recipeList.innerHTML = `
            <div class="card">
                <img src="${meal.strMealThumb}" class="card-img-top" alt="${meal.strMeal}">
                <div class="card-body">
                    <h3 class="card-title">${meal.strMeal}</h3>
                    <a href="${meal.strSource || 'https://www.themealdb.com/meal/' + meal.idMeal}" class="btn btn-outline-info" target="_blank">View Recipe</a>
                </div>
            </div>
        `;
    } catch (error) {
        console.error('Error fetching random recipe:', error);
    }
}

function loadCategoryRecipes(category) {
    showSkeletonCards();
    if (category === 'Meat Lover') {
        const meats = ['beef', 'chicken', 'pork', 'lamb'];
        Promise.all(meats.map(meat =>
            fetch(`https://www.themealdb.com/api/json/v1/1/filter.php?i=${meat}`)
                .then(response => response.json())
        )).then(results => {
            const allMeals = results.flatMap(result => result.meals || []);
            displayRecipes(allMeals);
            document.getElementById('recipeSection').scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
    } else if (category === 'Vegan') {
        Promise.all([
            fetch("https://www.themealdb.com/api/json/v1/1/filter.php?c=Vegan").then(res => res.json()),
            fetch("https://www.themealdb.com/api/json/v1/1/filter.php?c=Vegetarian").then(res => res.json())
        ]).then(([vegan, vegetarian]) => {
            const allMeals = (vegan.meals || []).concat(vegetarian.meals || []);
            displayRecipes(allMeals);
            document.getElementById('recipeSection').scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
    } else if (category === 'Sweet Tooth') {
        fetch("https://www.themealdb.com/api/json/v1/1/filter.php?c=Dessert")
            .then(response => response.json())
            .then(data => {
                displayRecipes(data.meals);
                document.getElementById('recipeSection').scrollIntoView({ behavior: 'smooth', block: 'start' });
            });
    }
}

function displayListAsButtons(list, key, loaderFn) {
    const container = document.getElementById("recipeList");
    const isArea = container.classList.contains('area-grid');
    const cardClass = isArea ? 'area-card' : 'ingredient-card';

    container.innerHTML = list.map(item => `
        <div class="${cardClass}">
            <h3>${item[key]}</h3>
            <button class="btn btn-primary" onclick="${loaderFn}('${item[key]}')">View Recipes</button>
        </div>
    `).join('');
}

function loadAreas() {
    const recipeList = document.getElementById('recipeList');
    recipeList.innerHTML = '';
    recipeList.className = 'recipe-grid area-grid';

    // Reset page title, unrelated to search results
    document.querySelector('.recipe-section-title').textContent = 'Explore Cuisines';
    document.querySelector('.section-subtitle').textContent = 'Discover recipes from around the world';

    showSkeletonCards();
    fetch("https://www.themealdb.com/api/json/v1/1/list.php?a=list")
        .then(response => response.json())
        .then(data => displayListAsButtons(data.meals, "strArea", "loadAreaRecipes"));
}

function loadIngredients() {
    const recipeList = document.getElementById('recipeList');
    recipeList.innerHTML = '';
    recipeList.className = 'recipe-grid ingredient-grid';

    // Reset page title, unrelated to search results
    document.querySelector('.recipe-section-title').textContent = 'Browse By Ingredients';
    document.querySelector('.section-subtitle').textContent = 'Find recipes based on your favorite ingredients';

    showSkeletonCards();
    fetch("https://www.themealdb.com/api/json/v1/1/list.php?i=list")
        .then(response => response.json())
        .then(data => displayListAsButtons(data.meals, "strIngredient", "loadIngredientRecipes"));
}

function loadAreaRecipes(area) {
    showSkeletonCards();
    fetch(`https://www.themealdb.com/api/json/v1/1/filter.php?a=${area}`)
        .then(response => response.json())
        .then(data => {
            // Update title with area name
            document.querySelector('.recipe-section-title').textContent = `${area} Cuisine`;
            document.querySelector('.section-subtitle').textContent =
                data.meals && data.meals.length > 0
                    ? `Explore ${data.meals.length} recipes from ${area}`
                    : `No recipes found for ${area} cuisine`;

            displayRecipes(data.meals);
        });
}

function loadIngredientRecipes(ingredient) {
    showSkeletonCards();
    fetch(`https://www.themealdb.com/api/json/v1/1/filter.php?i=${ingredient}`)
        .then(response => response.json())
        .then(data => {
            // Update title with ingredient name
            document.querySelector('.recipe-section-title').textContent = `Recipes with ${ingredient}`;
            document.querySelector('.section-subtitle').textContent =
                data.meals && data.meals.length > 0
                    ? `Found ${data.meals.length} recipes containing ${ingredient}`
                    : `No recipes found with ${ingredient}`;

            displayRecipes(data.meals);
        });
}

// Load all recipes when page loads
document.addEventListener('DOMContentLoaded', () => {
    // Initialize and load all recipes
    loadAllRecipes();

    // Set title
    document.querySelector('.recipe-section-title').textContent = 'Explore Popular Recipes';
    document.querySelector('.section-subtitle').textContent = 'From comforting classics to bold global bites, dive in!';

    // Add event listener for search form
    const searchForm = document.getElementById('searchFormDirect');
    if (searchForm) {
        searchForm.addEventListener('submit', performSearch);
    }

    // Add Enter key event for search input
    const searchInput = document.getElementById('searchInputDirect');
    if (searchInput) {
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                performSearch();
            }
        });
    }

    // Add click event for search button
    const searchButton = document.getElementById('searchButtonDirect');
    if (searchButton) {
        searchButton.addEventListener('click', (e) => {
            e.preventDefault();
            performSearch();
        });
    }

    // Random recipe button
    const surpriseButton = document.querySelector('.surprise-button');
    if (surpriseButton) {
        surpriseButton.addEventListener('click', randomRecipe);
    }

    // Add single recipe style
    const style = document.createElement('style');
    style.textContent = `
        .recipe-grid.single-recipe-display {
            display: flex;
            justify-content: center;
            align-items: center;
        }
        
        .recipe-grid.single-recipe-display .card {
            max-width: 500px;
            margin: 0 auto;
        }
    `;
    document.head.appendChild(style);
});

// Listen for scroll event, add navbar style
window.addEventListener("scroll", function() {
    const header = document.querySelector(".tstbite-header");
    if (window.scrollY > 10) {
        header.classList.add("scrolled");
    } else {
        header.classList.remove("scrolled");
    }
});

// Fixed the clicking issue of the menu
document.addEventListener('DOMContentLoaded', function() {
    // check and add Bootstrap JS
    if (typeof bootstrap === 'undefined') {
        console.log('Bootstrap JS not loaded, adding it now...');
        loadBootstrapJS();
    } else {
        // Bootstrap has been loaded. Manually initialize the navigation bar folding function
        initializeNavbar();
    }

    // Add manual processing of the menu click event (as a backup)
    const navbarToggler = document.querySelector('.navbar-toggler');
    const navbarCollapse = document.querySelector('.navbar-collapse');

    if (navbarToggler && navbarCollapse) {
        navbarToggler.addEventListener('click', function() {
            console.log('Navbar toggler clicked');
            // Switch collapse class
            navbarCollapse.classList.toggle('show');

            // 切换aria-expanded属性
            const expanded = navbarToggler.getAttribute('aria-expanded') === 'true' || false;
            navbarToggler.setAttribute('aria-expanded', !expanded);
        });
    }
});

async function searchCocktail() {
    const query = document.getElementById('cocktail-input').value.trim();
    const resultContainer = document.getElementById('cocktail-result');

    if (!query) {
        resultContainer.innerHTML = '<p>Please enter a cocktail name.</p>';
        return;
    }

    const apiUrl = `https://www.thecocktaildb.com/api/json/v1/1/search.php?s=${encodeURIComponent(query)}`;

    try {
        const response = await fetch(apiUrl);
        const data = await response.json();

        if (!data.drinks) {
            resultContainer.innerHTML = `<p>No cocktail found matching "${query}".</p>`;
            return;
        }

        const drink = data.drinks[0];
        const name = drink.strDrink;
        const image = drink.strDrinkThumb;
        const instructions = drink.strInstructions;

        // Build ingredients list
        const ingredients = [];
        for (let i = 1; i <= 6; i++) {
            const ing = drink[`strIngredient${i}`];
            const meas = drink[`strMeasure${i}`];
            if (ing) ingredients.push(`${meas || ''} ${ing}`.trim());
        }

        resultContainer.innerHTML = `
        <img src="${image}" alt="${name}" class="product-image" style="max-width: 300px; margin-bottom: 1rem; border-radius: 12px;">
        <h3 class="luck-label">${name}</h3>
        <p><strong>Ingredients:</strong><br>${ingredients.join('<br>')}</p>
        <p><strong>Instructions:</strong><br>${instructions}</p>
      `;
    } catch (err) {
        console.error('Cocktail API error:', err);
        resultContainer.innerHTML = `<p>Failed to load cocktail data. Please try again later.</p>`;
    }
}


// Function: Loading Bootstrap JS
function loadBootstrapJS() {
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js';
    script.integrity = 'sha384-geWF76RCwLtnZ8qwWowPQNguL3RmwHVBC9FhGdlKrxdiJJigb/j/68SIy3Te4Bkz';
    script.crossOrigin = 'anonymous';
    script.onload = function() {
        console.log('Bootstrap JS loaded successfully');
        // Initialize the navigation bar
        initializeNavbar();
    };
    document.body.appendChild(script);
}

// Function: Initialize the navigation bar
function initializeNavbar() {
    // Try to initialize the navigation bar using the API of Bootstrap
    try {
        const dropdownElementList = document.querySelectorAll('.dropdown-toggle');
        if (dropdownElementList.length > 0) {
            const dropdownList = [...dropdownElementList].map(dropdownToggleEl => new bootstrap.Dropdown(dropdownToggleEl));
        }

        //Make sure the menu works properly
        const navbarToggler = document.querySelector('.navbar-toggler');
        if (navbarToggler) {
            new bootstrap.Collapse(document.querySelector('.navbar-collapse'), {
                toggle: false
            });
        }
    } catch (err) {
        console.error('Error initializing Bootstrap components:', err);
    }
}

