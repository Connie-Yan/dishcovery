// --- Utility Functions ---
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

function searchRecipe() {
    const searchInput = document.getElementById('searchInput');
    const query = searchInput.value.trim();
    if (!query) return;
    
    showSkeletonCards();
    fetch(`https://www.themealdb.com/api/json/v1/1/search.php?s=${query}`)
        .then(response => response.json())
        .then(data => displayRecipes(data.meals));
}

async function randomRecipe() {
    try {
        const response = await fetch('https://www.themealdb.com/api/json/v1/1/random.php');
        const data = await response.json();
        const meal = data.meals[0];
        
        // Scroll to recipe section using the existing function
        scrollToRecipes();
        
        // Display the random recipe
        const recipeList = document.getElementById('recipeList');
        recipeList.className = 'recipe-grid';
        recipeList.innerHTML = `
            <div class="card">
                <img src="${meal.strMealThumb}" class="card-img-top" alt="${meal.strMeal}">
                <div class="card-body">
                    <h3 class="card-title">${meal.strMeal}</h3>
                    <a href="${meal.strSource}" class="btn btn-outline-info" target="_blank">View Recipe</a>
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
    
    showSkeletonCards();
    fetch("https://www.themealdb.com/api/json/v1/1/list.php?a=list")
        .then(response => response.json())
        .then(data => displayListAsButtons(data.meals, "strArea", "loadAreaRecipes"));
}

function loadIngredients() {
    const recipeList = document.getElementById('recipeList');
    recipeList.innerHTML = '';
    recipeList.className = 'recipe-grid ingredient-grid';
    
    showSkeletonCards();
    fetch("https://www.themealdb.com/api/json/v1/1/list.php?i=list")
        .then(response => response.json())
        .then(data => displayListAsButtons(data.meals, "strIngredient", "loadIngredientRecipes"));
}

function loadAreaRecipes(area) {
    showSkeletonCards();
    fetch(`https://www.themealdb.com/api/json/v1/1/filter.php?a=${area}`)
        .then(response => response.json())
        .then(data => displayRecipes(data.meals));
}

function loadIngredientRecipes(ingredient) {
    showSkeletonCards();
    fetch(`https://www.themealdb.com/api/json/v1/1/filter.php?i=${ingredient}`)
        .then(response => response.json())
        .then(data => displayRecipes(data.meals));
}

// Load all recipes when page loads
document.addEventListener('DOMContentLoaded', () => {
    loadAllRecipes();
    
    // Add event listener for search input
    const searchInput = document.getElementById('searchInput');
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            searchRecipe();
        }
    });
});

