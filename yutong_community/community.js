document.addEventListener("DOMContentLoaded", function () {
    // ===== 1. Typewriter Effect =====
    const text = "Join our cozy kitchen corner. Your next delicious memory starts here.";
    let i = 0;
    const speed = 50;
    const target = document.getElementById("typewriter");

    function typeWriter() {
        if (i < text.length) {
            target.textContent += text.charAt(i);
            i++;
            setTimeout(typeWriter, speed);
        }
    }

    window.addEventListener("DOMContentLoaded", typeWriter);

    // ===== 2. Load initial data =====
    if (typeof loadQuote === "function") loadQuote();
    displayComments();
    displayRecipes();

    // ===== 3. Bind comment form =====
    document.getElementById("commentForm").addEventListener("submit", function(e) {
        e.preventDefault();
        const name = document.getElementById("commentName").value.trim();
        const text = document.getElementById("commentText").value.trim();
        const comments = JSON.parse(localStorage.getItem("comments")) || [];
        comments.unshift({ name, text, time: new Date().toLocaleString() });
        localStorage.setItem("comments", JSON.stringify(comments));
        this.reset();
        displayComments();
    });

    // ===== 4. Bind recipe form =====
    document.getElementById("recipeForm").addEventListener("submit", function(e) {
        e.preventDefault();
        const name = document.getElementById("recipeName").value.trim();
        const instructions = document.getElementById("recipeInstructions").value.trim();
        const recipes = JSON.parse(localStorage.getItem("recipes")) || [];
        recipes.unshift({ name, instructions, time: new Date().toLocaleString() });
        localStorage.setItem("recipes", JSON.stringify(recipes));
        this.reset();
        displayRecipes();
    });
});

function displayComments() {
    const comments = JSON.parse(localStorage.getItem("comments")) || [];
    const board = document.getElementById("commentBoard");
    board.innerHTML = comments.map((c, i) => `
        <div class="card mb-2">
            <div class="card-body">
                <strong>${c.name}</strong> <small class="text-muted">${c.time}</small>
                <button class="btn btn-sm btn-danger float-end" onclick="deleteComment(${i})">Delete</button>
                <p class="mt-2">${c.text}</p>
            </div>
        </div>
    `).join("");
}

function deleteComment(index) {
    const comments = JSON.parse(localStorage.getItem("comments")) || [];
    comments.splice(index, 1);
    localStorage.setItem("comments", JSON.stringify(comments));
    displayComments();
}

function displayRecipes() {
    const recipes = JSON.parse(localStorage.getItem("recipes")) || [];
    const board = document.getElementById("recipeBoard");
    board.innerHTML = recipes.map((r, i) => `
        <div class="card mb-2">
            <div class="card-body">
                <strong>${r.name}</strong> <small class="text-muted">${r.time}</small>
                <button class="btn btn-sm btn-danger float-end" onclick="deleteRecipe(${i})">Delete</button>
                <p class="mt-2">${r.instructions}</p>
            </div>
        </div>
    `).join("");
}

function deleteRecipe(index) {
    const recipes = JSON.parse(localStorage.getItem("recipes")) || [];
    recipes.splice(index, 1);
    localStorage.setItem("recipes", JSON.stringify(recipes));
    displayRecipes();
}
