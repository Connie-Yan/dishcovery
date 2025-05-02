// --- Utility Functions ---
function setActive(link) {
    document.querySelectorAll('.nav-link').forEach(el => el.classList.remove('active'));
    link.classList.add('active');
}

function showSkeletonCards(count = 6) {
    const container = document.getElementById("recipeList");
    container.innerHTML = "";
    for (let i = 0; i < count; i++) {
        container.innerHTML += `<div class="card skeleton-card"></div>`;
    }
}

function displayRecipes(meals) {
    const container = document.getElementById("recipeList");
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
    let query = document.getElementById("searchInput").value.trim();
    if (!query) return;
    showSkeletonCards();
    fetch(`https://www.themealdb.com/api/json/v1/1/search.php?s=${query}`)
        .then(response => response.json())
        .then(data => displayRecipes(data.meals));
}

function randomRecipe() {
    showSkeletonCards();
    fetch("https://www.themealdb.com/api/json/v1/1/random.php")
        .then(response => response.json())
        .then(data => displayRecipes([data.meals[0]]));
}

function loadCategoryRecipes(category) {
    if (category === 'Meat Lover') loadMeatLoverRecipes();
    else if (category === 'Vegan') loadVeganRecipes();
    else if (category === 'Sweet Tooth') loadSweetToothRecipes();
}

function loadMeatLoverRecipes() {
    const meats = ['beef', 'chicken', 'pork', 'lamb', 'fish', 'turkey', 'seafood', 'goat'];
    let allMeals = [];
    showSkeletonCards();
    Promise.all(meats.map(meat =>
        fetch(`https://www.themealdb.com/api/json/v1/1/filter.php?i=${meat}`)
            .then(response => response.json())
    )).then(results => {
        results.forEach(result => {
            if (result.meals) allMeals = allMeals.concat(result.meals);
        });
        displayRecipes(allMeals);
    });
}

function loadVeganRecipes() {
    showSkeletonCards();
    Promise.all([
        fetch("https://www.themealdb.com/api/json/v1/1/filter.php?c=Vegan").then(res => res.json()),
        fetch("https://www.themealdb.com/api/json/v1/1/filter.php?c=Vegetarian").then(res => res.json())
    ]).then(([vegan, vegetarian]) => {
        const all = (vegan.meals || []).concat(vegetarian.meals || []);
        displayRecipes(all);
    });
}

function loadSweetToothRecipes() {
    showSkeletonCards();
    fetch("https://www.themealdb.com/api/json/v1/1/filter.php?c=Dessert")
        .then(response => response.json())
        .then(data => displayRecipes(data.meals));
}

function loadAreas() {
    showSkeletonCards();
    fetch("https://www.themealdb.com/api/json/v1/1/list.php?a=list")
        .then(response => response.json())
        .then(data => displayList(data.meals, "strArea", "loadAreaRecipes"));
}

function loadIngredients() {
    showSkeletonCards();
    fetch("https://www.themealdb.com/api/json/v1/1/list.php?i=list")
        .then(response => response.json())
        .then(data => displayList(data.meals, "strIngredient", "loadIngredientRecipes"));
}

function displayList(list, key, loaderFn) {
    const container = document.getElementById("recipeList");
    container.innerHTML = list.map(item => `
    <div class="card text-center">
      <div class="card-body">
        <h5 class="card-title">${item[key]}</h5>
        <button class="btn btn-outline-info" onclick="${loaderFn}('${item[key]}')">View Recipes</button>
      </div>
    </div>
  `).join('');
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

// Auto load recipes
document.addEventListener('DOMContentLoaded', loadAllRecipes);

