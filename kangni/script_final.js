// --- Utility Functions ---
function setActive(link) {
    document.querySelectorAll('.nav-link').forEach(el => el.classList.remove('active'));
    link.classList.add('active');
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
    if (!meals || meals.length === 0) {
        container.innerHTML = "<p class='text-center'>No recipes found.</p>";
        return;
    }
    container.innerHTML = meals.map(meal => createRecipeCard(meal)).join('');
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

function randomRecipe() {
    showSkeletonCards(1);
    fetch("https://www.themealdb.com/api/json/v1/1/random.php")
        .then(response => response.json())
        .then(data => displayRecipes([data.meals[0]]));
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
        });
    } else if (category === 'Vegan') {
        Promise.all([
            fetch("https://www.themealdb.com/api/json/v1/1/filter.php?c=Vegan").then(res => res.json()),
            fetch("https://www.themealdb.com/api/json/v1/1/filter.php?c=Vegetarian").then(res => res.json())
        ]).then(([vegan, vegetarian]) => {
            const allMeals = (vegan.meals || []).concat(vegetarian.meals || []);
            displayRecipes(allMeals);
        });
    } else if (category === 'Sweet Tooth') {
        fetch("https://www.themealdb.com/api/json/v1/1/filter.php?c=Dessert")
            .then(response => response.json())
            .then(data => displayRecipes(data.meals));
    }
}

function loadAreas() {
    showSkeletonCards();
    fetch("https://www.themealdb.com/api/json/v1/1/list.php?a=list")
        .then(response => response.json())
        .then(data => {
            const container = document.getElementById("recipeList");
            container.innerHTML = data.meals.map(area => `
                <div class="recipe-card">
                    <div class="recipe-card-content text-center">
                        <h3>${area.strArea}</h3>
                        <button class="btn btn-primary" onclick="loadAreaRecipes('${area.strArea}')">View Recipes</button>
                    </div>
                </div>
            `).join('');
        });
}

function loadIngredients() {
    showSkeletonCards();
    fetch("https://www.themealdb.com/api/json/v1/1/list.php?i=list")
        .then(response => response.json())
        .then(data => {
            const container = document.getElementById("recipeList");
            container.innerHTML = data.meals.map(ingredient => `
                <div class="recipe-card">
                    <div class="recipe-card-content text-center">
                        <h3>${ingredient.strIngredient}</h3>
                        <button class="btn btn-primary" onclick="loadIngredientRecipes('${ingredient.strIngredient}')">View Recipes</button>
                    </div>
                </div>
            `).join('');
        });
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

