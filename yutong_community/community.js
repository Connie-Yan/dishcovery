// 1. Load Cooking Quote
function loadQuote() {
    fetch("https://api.quotable.io/random?tags=food|inspirational")
        .then(res => res.json())
        .then(data => {
            document.getElementById("quoteBlock").innerHTML = `
        <blockquote>"${data.content}"</blockquote>
        <p>– <em>${data.author}</em></p>
      `;
        });
}
document.addEventListener("DOMContentLoaded", loadQuote);

// 2. Comments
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

function displayComments() {
    const comments = JSON.parse(localStorage.getItem("comments")) || [];
    const board = document.getElementById("commentBoard");

    board.innerHTML = comments.map((c, i) => `
    <div class="card mb-2">
      <div class="card-body">
        <strong>${c.name}</strong> 
        <small class="text-muted">${c.time}</small>
        <button class="btn btn-sm btn-danger float-end" onclick="deleteComment(${i})">Delete</button>
        <p class="mt-2">${c.text}</p>
      </div>
    </div>
  `).join('');
}
document.addEventListener("DOMContentLoaded", displayComments);

// 3. Recipes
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

function displayRecipes() {
    const recipes = JSON.parse(localStorage.getItem("recipes")) || [];
    const board = document.getElementById("recipeBoard");
    board.innerHTML = recipes.map(r => `
    <div class="card mb-2">
      <div class="card-body">
        <strong>${r.name}</strong> <small class="text-muted">${r.time}</small>
        <p>${r.instructions}</p>
      </div>
    </div>
  `).join("");
}
document.addEventListener("DOMContentLoaded", displayRecipes);

function deleteComment(index) {
    const comments = JSON.parse(localStorage.getItem("comments")) || [];
    comments.splice(index, 1); // 删除指定索引的评论
    localStorage.setItem("comments", JSON.stringify(comments));
    displayComments(); // 重新渲染评论区
}

function deleteComment(index) {
    if (confirm("Are you sure you want to delete this comment?")) {
        const comments = JSON.parse(localStorage.getItem("comments")) || [];
        comments.splice(index, 1);
        localStorage.setItem("comments", JSON.stringify(comments));
        displayComments();
    }
}