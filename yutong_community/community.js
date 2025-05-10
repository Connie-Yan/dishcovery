console.log("🌟 JS loaded")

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
    const posts = [
        {
            id: 1,
            title: "Pancakes",
            body: "Fluffy pancakes with maple syrup!",
            comments: []
        },
        {
            id: 2,
            title: "Sushi 🍣",
            body: "Homemade vegan sushi rolls",
            comments: []
        },
        {
            id: 3,
            title: "Tiramisu",
            body: "My go-to Italian dessert",
            comments: []
        }
    ];

    function drawUniverse() {
        const canvas = document.getElementById("universe");
        const ctx = canvas.getContext("2d");

        // ✅ 手动设置尺寸（防止 canvas 默认宽高为 0）
        canvas.width = 600;
        canvas.height = 300;

        const width = canvas.width;
        const height = canvas.height;

        // ✅ 清空画布
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        posts.forEach((post) => {
            const x = Math.random() * width;
            const y = Math.random() * height;
            post.x = x;
            post.y = y;

            // Emoji bubble
            ctx.font = "24px serif";
            ctx.fillText("🍲", x - 10, y + 10);

            // Label
            ctx.fillStyle = "black";
            ctx.font = "12px sans-serif";
            ctx.fillText(post.title, x - 20, y - 15);
        });

        canvas.addEventListener("click", (e) => {
            const rect = canvas.getBoundingClientRect();
            const clickX = e.clientX - rect.left;
            const clickY = e.clientY - rect.top;

            posts.forEach(post => {
                const dist = Math.hypot(clickX - post.x, clickY - post.y);
                if (dist < 20) {
                    openModal(post);
                }
            });
        });
    }

    function openModal(post) {
        document.getElementById("modal").classList.remove("hidden");
        document.getElementById("post-title").textContent = post.title;
        document.getElementById("post-body").textContent = post.body;
        renderComments(post);
        window.currentPost = post;
    }

    function renderComments(post) {
        const container = document.getElementById("comments");
        container.innerHTML = "";

        if (post.comments.length === 0) {
            container.innerHTML = "<p class='text-muted'>No comments yet. Be the first to share your thoughts!</p>";
            return;
        }

        post.comments.forEach((comment, idx) => {
            const div = document.createElement("div");
            div.classList.add("mb-2");
            div.innerHTML = `
      <p>🗨️ <strong>${comment.author}</strong>: ${comment.text}</p>
      ${comment.author === "me" ? `<button class="btn btn-sm btn-outline-danger" onclick="deleteComment(${idx})">Delete</button>` : ""}
    `;
            container.appendChild(div);
        });
    }

    window.addComment = function () {
        const input = document.getElementById("new-comment");
        const text = input.value.trim();
        if (text !== "") {
            window.currentPost.comments.push({ text, author: "me" }); // 👈 用对象记录
            renderComments(window.currentPost);
            input.value = "";
        }
    };

    window.closeModal = function () {
        document.getElementById("modal").classList.add("hidden");
    };

    window.deleteComment = function (index) {
        window.currentPost.comments.splice(index, 1);
        renderComments(window.currentPost);
    };
    document.getElementById("addPostBtn").addEventListener("click", function () {
        const title = prompt("Enter your post title:");
        const body = prompt("Enter your post content:");

        if (title && body) {
            posts.push({
                id: posts.length + 1,
                title,
                body,
                comments: []
            });
            drawUniverse();
        }
    });

    drawUniverse();
});