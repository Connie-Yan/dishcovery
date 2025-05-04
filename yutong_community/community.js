// community.js

// Ensure the script runs after DOM is fully loaded
document.addEventListener("DOMContentLoaded", function () {
    // === 1. Typewriter Effect ===
    const text = "Join our cozy kitchen corner. Your next delicious memory starts here.";
    const target = document.getElementById("typewriter");
    let i = 0;
    const speed = 50;

    function typeWriter() {
        if (i < text.length) {
            target.textContent += text.charAt(i);
            i++;
            setTimeout(typeWriter, speed);
        }
    }
    typeWriter();

    // === 2. Recipe Gallery Logic ===
    const form = document.getElementById('recipeForm');
    const addRecipeBtn = document.getElementById('addRecipeBtn');
    const gallery = document.getElementById('recipeGallery');
    const loadMoreBtn = document.getElementById('loadMoreBtn');
    let allRecipes = [];
    let currentIndex = 0;
    const BATCH_SIZE = 3;

    if (addRecipeBtn && form) {
        addRecipeBtn.addEventListener('click', () => {
            form.style.display = form.style.display === 'none' ? 'block' : 'none';
        });
    }

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const title = document.getElementById('recipeTitle').value.trim();
        const desc = document.getElementById('recipeDescription').value.trim();
        const files = document.getElementById('recipeImages').files;
        const imgs = [];

        for (let i = 0; i < Math.min(2, files.length); i++) {
            imgs.push(URL.createObjectURL(files[i]));
        }

        allRecipes.unshift({ title, desc, imgs });
        form.reset();
        form.style.display = 'none';
        currentIndex = 0;
        renderRecipes();
    });

    function renderRecipes() {
        gallery.innerHTML = '';
        const shown = allRecipes.slice(0, currentIndex + BATCH_SIZE);
        shown.forEach(r => {
            const card = document.createElement('div');
            card.className = 'col';
            card.innerHTML = `
                <div class="card h-100">
                    <div class="card-img-top d-flex">
                        ${r.imgs.map(img => `<img src="${img}" class="img-fluid w-50">`).join('')}
                    </div>
                    <div class="card-body">
                        <h5 class="card-title">${r.title}</h5>
                        <p class="card-text">${r.desc}</p>
                    </div>
                </div>
            `;
            gallery.appendChild(card);
        });
        currentIndex = shown.length;
        loadMoreBtn.style.display = currentIndex < allRecipes.length ? 'block' : 'none';
    }

    loadMoreBtn.addEventListener('click', renderRecipes);

    // === 3. Comments Section ===
    const commentForm = document.getElementById("commentForm");
    commentForm.addEventListener("submit", function(e) {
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
                    <strong>${c.name}</strong> <small class="text-muted">${c.time}</small>
                    <button class="btn btn-sm btn-danger float-end" onclick="deleteComment(${i})">Delete</button>
                    <p class="mt-2">${c.text}</p>
                </div>
            </div>
        `).join("");
    }

    window.deleteComment = function(index) {
        const comments = JSON.parse(localStorage.getItem("comments")) || [];
        comments.splice(index, 1);
        localStorage.setItem("comments", JSON.stringify(comments));
        displayComments();
    }

    displayComments();
});