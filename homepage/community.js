console.log("🌟 JS loaded")


// === 1. Typewriter Effect ===
const text = "Join our cozy kitchen corner where every dish is a new adventure!\n";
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
const recipeForm = document.getElementById('recipeForm');
const recipeGallery = document.getElementById('recipeGallery');
const loadMoreBtn = document.getElementById('loadMoreBtn');
let allRecipes = [];
let currentIndex = 0;
const BATCH_SIZE = 3;

// Load initial recipes from localStorage or set default empty array
function loadSavedRecipes() {
    const savedRecipes = localStorage.getItem('communityRecipes');
    if (savedRecipes) {
        allRecipes = JSON.parse(savedRecipes);
    } else {
        // Default recipes when no saved recipes exist
        allRecipes = [
            {
                id: 1,
                title: "Classic Homemade Pizza",
                description: "A delicious homemade pizza with a crispy crust, fresh tomato sauce, and melted mozzarella. Perfect for family dinner or entertaining friends!",
                instructions: "1. Make the dough\n2. Prepare toppings\n3. Bake at 450°F",
                images: [
                    "https://images.unsplash.com/photo-1513104890138-7c749659a591?ixlib=rb-1.2.1&auto=format&fit=crop&w=1050&q=80",
                    "https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?ixlib=rb-1.2.1&auto=format&fit=crop&w=1050&q=80"
                ],
                date: "2024-03-15",
                author: "Chef Maria"
            },
            {
                id: 2,
                title: "Japanese Ramen Bowl",
                description: "Rich and flavorful ramen with tender chashu pork, soft-boiled egg, and fresh vegetables. A comforting bowl of happiness!",
                instructions: "1. Prepare broth\n2. Cook noodles\n3. Arrange toppings",
                images: [
                    "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?ixlib=rb-1.2.1&auto=format&fit=crop&w=1050&q=80"
                ],
                date: "2024-03-14",
                author: "Chef Tanaka"
            },
            {
                id: 3,
                title: "Mediterranean Salad",
                description: "Fresh and healthy Mediterranean salad with crisp vegetables, feta cheese, and homemade vinaigrette. Perfect for a light lunch!",
                instructions: "1. Chop vegetables\n2. Mix dressing\n3. Combine and serve",
                images: [
                    "https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?ixlib=rb-1.2.1&auto=format&fit=crop&w=1050&q=80",
                    "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?ixlib=rb-1.2.1&auto=format&fit=crop&w=1050&q=80"
                ],
                date: "2024-03-13",
                author: "Chef Elena"
            },
            {
                id: 4,
                title: "Chocolate Lava Cake",
                description: "Decadent chocolate lava cake with a gooey center. Serve warm with vanilla ice cream for the perfect dessert!",
                instructions: "1. Mix batter\n2. Fill ramekins\n3. Bake until edges are set",
                images: [
                    "https://images.unsplash.com/photo-1563805042-7684c019e1cb?ixlib=rb-1.2.1&auto=format&fit=crop&w=1050&q=80"
                ],
                date: "2024-03-12",
                author: "Chef Pierre"
            },
            {
                id: 5,
                title: "Thai Green Curry",
                description: "Aromatic and spicy Thai green curry with coconut milk, tender chicken, and fresh vegetables. A taste of Thailand at home!",
                instructions: "1. Make curry paste\n2. Cook chicken\n3. Simmer with coconut milk",
                images: [
                    "https://images.unsplash.com/photo-1455619452474-d2be8b1e70cd?ixlib=rb-1.2.1&auto=format&fit=crop&w=1050&q=80",
                    "https://images.unsplash.com/photo-1534939561126-855b8675edd7?ixlib=rb-1.2.1&auto=format&fit=crop&w=1050&q=80"
                ],
                date: "2024-03-11",
                author: "Chef Siri"
            }
        ];
        localStorage.setItem('communityRecipes', JSON.stringify(allRecipes));
    }
    renderRecipes();
}

// Handle recipe form submission
recipeForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const title = document.getElementById('recipeTitle').value.trim();
    const description = document.getElementById('recipeDescription').value.trim();
    const instructions = document.getElementById('recipeInstructions').value.trim();
    const imageFiles = document.getElementById('recipeImages').files;
    
    // Validate image count
    if (imageFiles.length > 2) {
        alert('Please select a maximum of 2 images.');
        return;
    }

    // Convert images to base64
    const images = [];
    for (let i = 0; i < imageFiles.length; i++) {
        const base64 = await convertToBase64(imageFiles[i]);
        images.push(base64);
    }

    // Create new recipe object
    const newRecipe = {
        id: Date.now(),
        title,
        description,
        instructions,
        images,
        date: new Date().toLocaleDateString(),
        author: 'Community Member' // You can add user authentication later
    };

    // Add to recipes array and save to localStorage
    allRecipes.unshift(newRecipe);
    localStorage.setItem('communityRecipes', JSON.stringify(allRecipes));
    
    // Reset form and close modal
    recipeForm.reset();
    bootstrap.Modal.getInstance(document.getElementById('recipeModal')).hide();
    
    // Re-render recipes
    currentIndex = 0;
    renderRecipes();

    // Show success message
    showToast('Recipe shared successfully!');
});

// Convert file to base64
function convertToBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result);
        reader.onerror = error => reject(error);
    });
}

// Render recipes in the gallery
function renderRecipes() {
    if (!recipeGallery) return; // If recipeGallery doesn't exist, exit early
    
    if (allRecipes.length === 0) {
        recipeGallery.innerHTML = '<p class="text-center text-muted">No recipes shared yet. Be the first to share!</p>';
        if (loadMoreBtn) loadMoreBtn.style.display = 'none';
        return;
    }

    const recipesToShow = allRecipes.slice(0, currentIndex + BATCH_SIZE);
    
    const newRecipes = recipesToShow.map(recipe => `
        <div class="recipe-card">
            <div class="recipe-images ${recipe.images.length === 1 ? 'single-image' : ''}">
                ${recipe.images.map(img => `<img src="${img}" alt="${recipe.title}">`).join('')}
            </div>
            <div class="recipe-content">
                <h3 class="recipe-title">${recipe.title}</h3>
                <p class="recipe-description">${recipe.description}</p>
                <div class="recipe-meta">
                    <span>By ${recipe.author}</span>
                    <span>${recipe.date}</span>
                </div>
            </div>
        </div>
    `).join('');

    // Append new recipes after the featured recipes
    const featuredRecipes = recipeGallery.querySelectorAll('.recipe-card');
    if (currentIndex === 0 && featuredRecipes.length === 3) {
        // If we're at the start and have featured recipes, append after them
        recipeGallery.insertAdjacentHTML('beforeend', newRecipes);
    } else {
        // Otherwise, add the new recipes
        recipeGallery.innerHTML = newRecipes;
    }

    // Show/hide load more button if it exists
    if (loadMoreBtn) {
        loadMoreBtn.style.display = currentIndex + BATCH_SIZE < allRecipes.length ? 'block' : 'none';
    }
}

// Load more recipes
if (loadMoreBtn) {
    loadMoreBtn.addEventListener('click', () => {
        currentIndex += BATCH_SIZE;
        renderRecipes();
    });
}

// Show toast message
function showToast(message) {
    const toastContainer = document.createElement('div');
    toastContainer.className = 'toast-container position-fixed bottom-0 end-0 p-3';
    toastContainer.innerHTML = `
        <div class="toast" role="alert" aria-live="assertive" aria-atomic="true">
            <div class="toast-header">
                <strong class="me-auto">Success</strong>
                <button type="button" class="btn-close" data-bs-dismiss="toast" aria-label="Close"></button>
            </div>
            <div class="toast-body">
                ${message}
            </div>
        </div>
    `;
    document.body.appendChild(toastContainer);
    
    const toast = new bootstrap.Toast(toastContainer.querySelector('.toast'));
    toast.show();
    
    // Remove toast container after it's hidden
    toastContainer.addEventListener('hidden.bs.toast', () => {
        document.body.removeChild(toastContainer);
    });
}

// Initialize recipe gallery
document.addEventListener('DOMContentLoaded', loadSavedRecipes);

// === 3. Comments Section ===
const posts = [
    {
        id: 1,
        title: "Best way to store fresh herbs?",
        body: "Mine always wilt after two days. Anyone have a trick for keeping them crisp longer?",
        comments: []
    },
    {
        id: 2,
        title: "Go-to lazy dinner ideas?",
        body: "What's your quick 'I don't want to cook but I have to eat' meal?",
        comments: []
    },
    {
        id: 3,
        title: "Spice swap tips?",
        body: "I'm out of cumin—any good alternatives for a chili recipe?",
        comments: []
    },
    {
        id: 4,
        title: "Weird food combo you secretly love?",
        body: "I put peanut butter on pickles. Judge me or join me 😂",
        comments: []
    },
    {
        id: 5,
        title: "Help with pancake texture!",
        body: "Mine are always too dense. How do you get them light and fluffy?",
        comments: []
    },
    {
        id: 6,
        title: "Kitchen gadgets you can't live without?",
        body: "Mine's a garlic press. Curious what your MVPs are!",
        comments: []
    },
    {
        id: 7,
        title: "My Worst Cooking Fail Ever",
        body: "Last weekend I tried to make a romantic pasta dinner for my partner… and somehow ended up setting the garlic bread on fire. Like, actual flames. The smoke alarm went off, the kitchen smelled like toast for hours, and we ended up ordering pizza in our PJs. Honestly though, it turned into a really fun night. Have you ever completely messed up a recipe but still laughed about it later?",
        comments: []
    },
    {
        id: 8,
        title: "The Recipe My Grandma Never Wrote Down",
        body: "Growing up, my grandma used to make this amazing lentil stew every winter. She never measured anything—just threw in 'a pinch of this' and 'a splash of that'. When she passed away, none of us had the recipe, but we all remembered the taste. Last year, I spent weeks experimenting, trying to recreate it from memory and scent. I think I finally got close, and every time I make it now, it feels like a hug from her. Do you have any dishes that hold special memories?",
        comments: []
    },
    {
        id: 9,
        title: "Do leftovers ever taste *better*?",
        body: "I swear my lasagna is twice as good the next day. Is it just me or do some foods actually improve overnight?",
        comments: []
    },
    {
        id: 10,
        title: "Anyone else talk to their food?",
        body: "Caught myself whispering 'you got this' to a soufflé. Please tell me I'm not alone in this.",
        comments: []
    },
    {
        id: 11,
        title: "Favorite rainy day comfort food?",
        body: "Today's weather screams for soup. What's your go-to cozy meal when it's pouring outside?",
        comments: []
    },
    {
        id: 12,
        title: "What's your 'I could eat this every day' meal?",
        body: "Mine's fried rice with whatever's left in the fridge. Never fails. What's yours?",
        comments: []
    },
    {
        id: 13,
        title: "What's your guilty pleasure snack?",
        body: "I once ate an entire jar of marshmallow fluff with a spoon. Regrets? None. Your turn.",
        comments: []
    },
    {
        id: 14,
        title: "Weirdest thing you've ever cooked (and actually liked)?",
        body: "One time I pan-fried watermelon slices. Shockingly delicious. Anyone else tried something totally odd that worked?",
        comments: []
    },
    {
        id: 15,
        title: "Food that instantly reminds you of home?",
        body: "For me, it's the smell of rice steaming and fish sauce frying. Instant teleport to my childhood kitchen.",
        comments: []
    }

];

// Initialize canvas and context once
const canvas = document.getElementById("universe");
const ctx = canvas.getContext("2d");

function resizeCanvas() {
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.scale(dpr, dpr);
}

const logoImg = new Image();
logoImg.src = 'dish.png';


function isOverlapping(p1, p2) {
    const width1 = getPostWidth(p1);
    const width2 = getPostWidth(p2);
    const height = 40; // 每个泡泡的高度近似值

    return !(
        p1.x + width1 < p2.x || // p1 在 p2 左边
        p1.x > p2.x + width2 || // p1 在 p2 右边
        p1.y + height < p2.y || // p1 在 p2 上面
        p1.y > p2.y + height    // p1 在 p2 下面
    );
}

function getBaseFontSize() {
    return window.innerWidth < 600 ? 10 : 18;
}
function getPostWidth(post) {
    const textCanvas = document.createElement("canvas");
    const textCtx = textCanvas.getContext("2d");
    const fontSize = getBaseFontSize();
    textCtx.font = `${fontSize}px sans-serif`;
    const textWidth = textCtx.measureText(post.title).width;
    return 35 + Math.max(120, textWidth + 10); // logo + 文本框宽度
}

function generateNonOverlappingPositions(posts, width, height) {
    const placed = [];

    posts.forEach(post => {
        let attempts = 0;
        let placedOK = false;

        while (attempts < 100 && !placedOK) {
            const x = Math.random() * (width - 200);
            const y = Math.random() * (height - 60);
            post.x = x;
            post.y = y;

            const overlaps = placed.some(p => isOverlapping(p, post));
            if (!overlaps) {
                post.scrollX = 0;
                placed.push(post);
                placedOK = true;
            }

            attempts++;
        }

        if (!placedOK) {
            // fallback
            post.x = Math.random() * (width - 200);
            post.y = Math.random() * (height - 60);
            post.scrollX = 0;
            placed.push(post);
        }
    });
}

// Initial setup
resizeCanvas();
generateNonOverlappingPositions(posts, canvas.width / (window.devicePixelRatio || 1), canvas.height / (window.devicePixelRatio || 1));
window.addEventListener("resize", () => {
    resizeCanvas();
    generateNonOverlappingPositions(posts, canvas.width / (window.devicePixelRatio || 1), canvas.height / (window.devicePixelRatio || 1));
});

function drawUniverse() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const fontSize = getBaseFontSize();
    ctx.font = `${fontSize}px sans-serif`;

    posts.forEach(post => {
        post.x += Math.sin(Date.now() / 600 + post.id) * 0.15;
        post.y += Math.cos(Date.now() / 700 + post.id) * 0.15;

        const bgWidth = getPostWidth(post) - 35; // 减去 logo 部分宽度

        // 边界限制也要同步
        const dpr = window.devicePixelRatio || 1;
        post.x = Math.max(10, Math.min(post.x, (canvas.width / dpr) - bgWidth - 35));
        post.y = Math.max(10, Math.min(post.y, (canvas.height / dpr) - 30));

        ctx.drawImage(logoImg, post.x, post.y, 30, 30);
        ctx.fillStyle = "#fff9e6";
        ctx.fillRect(post.x + 35, post.y, bgWidth, 30);
        ctx.fillStyle = "#000";
        ctx.fillText(post.title, post.x + 38, post.y + 18);
    });

    requestAnimationFrame(drawUniverse);
}

function handleCanvasTap(e) {
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    const clickX = clientX - rect.left;
    const clickY = clientY - rect.top;

    posts.forEach(post => {
        if (
            clickX >= post.x &&
            clickX <= post.x + 150 && // 放宽范围
            clickY >= post.y &&
            clickY <= post.y + 40
        ) {
            openModal(post);
        }
    });
}

function renderComments(post) {
    const container = document.getElementById("comments");
    container.innerHTML = "";

    if (post.comments.length === 0) {
        container.innerHTML = "<p class='text-muted'>(No comments yet. Be the first to share your thoughts!)</p>";
        return;
    }

    post.comments.forEach((comment, idx) => {
        const div = document.createElement("div");
        div.classList.add("mb-2");
        div.innerHTML = `
            <p><strong>${comment.author}</strong>: ${comment.text}</p>
            ${comment.author === "From me" ? `<button class="btn btn-sm btn-outline-danger" onclick="deleteComment(${idx})">Delete</button>` : ""}
        `;
        container.appendChild(div);
    });
}

// Event Listeners
canvas.addEventListener("click", handleCanvasTap);
canvas.addEventListener("touchstart", handleCanvasTap);

document.getElementById("addPostBtn").addEventListener("click", function () {
    const title = prompt("Enter your post title:");
    const body = prompt("Enter your post content:");
    if (title && body) {
        const newPost = {
            id: posts.length + 1,
            title,
            body,
            comments: [],
            x: 0,
            y: 0,
            scrollX: 0
        };
        posts.push(newPost);
        generateNonOverlappingPositions([newPost], canvas.width / (window.devicePixelRatio || 1), canvas.height / (window.devicePixelRatio || 1));
    }
});

// Start animation when image is loaded
if (logoImg.complete) {
    drawUniverse();
} else {
    logoImg.onload = drawUniverse;
}

// Modal functions
function openModal(post) {
    document.getElementById("modal").classList.remove("hidden");
    document.getElementById("post-title").textContent = post.title;
    document.getElementById("post-body").textContent = post.body;
    renderComments(post);
    window.currentPost = post;
}

window.addComment = function () {
    const input = document.getElementById("new-comment");
    const text = input.value.trim();
    if (text !== "") {
        window.currentPost.comments.push({ text, author: "From me" });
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

// Event card expansion functionality
document.addEventListener('DOMContentLoaded', function() {
    const readMoreButtons = document.querySelectorAll('.read-more');
    
    readMoreButtons.forEach(button => {
        button.addEventListener('click', function() {
            const card = this.closest('.event-card');
            const isExpanded = card.classList.contains('expanded');
            
            // Close all other expanded cards
            document.querySelectorAll('.event-card.expanded').forEach(expandedCard => {
                if (expandedCard !== card) {
                    expandedCard.classList.remove('expanded');
                    const btn = expandedCard.querySelector('.read-more');
                    btn.textContent = 'READ MORE »';
                }
            });
            
            // Toggle current card
            card.classList.toggle('expanded');
            this.textContent = isExpanded ? 'READ MORE »' : 'BACK';
            
            // Smooth scroll to card if it's not fully visible
            if (!isExpanded) {
                const cardRect = card.getBoundingClientRect();
                const isFullyVisible = (cardRect.top >= 0) && (cardRect.bottom <= window.innerHeight);
                
                if (!isFullyVisible) {
                    card.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }
            }
        });
    });
});

// Challenge button functionality
window.toggleChallengeStatus = function(button) {
    button.classList.add('accepted');
    const btnText = button.querySelector('.btn-text') || button;
    btnText.textContent = 'Challenge Accepted!';
    
    // Show a confirmation message
    const toast = document.createElement('div');
    toast.className = 'challenge-toast';
    toast.innerHTML = `
        <div class="toast-content">
            <span class="toast-icon">🎉</span>
            <span class="toast-message">You're in! Check your email for challenge details.</span>
        </div>
    `;
    document.body.appendChild(toast);
    
    // Remove toast after 3 seconds
    setTimeout(() => {
        toast.style.opacity = '0';
        setTimeout(() => toast.remove(), 300);
    }, 3000);

    // Store the challenge status
    localStorage.setItem('challengeStatus', 'accepted');
};

// Check if challenge was previously accepted
document.addEventListener('DOMContentLoaded', function() {
    const challengeStatus = localStorage.getItem('challengeStatus');
    const challengeButton = document.querySelector('.join-challenge-btn');
    
    if (challengeStatus === 'accepted' && challengeButton) {
        challengeButton.classList.add('accepted');
        challengeButton.querySelector('.btn-text').textContent = 'Challenge Accepted!';
    }
});

// Add toast styles
const style = document.createElement('style');
style.textContent = `
    .challenge-toast {
        position: fixed;
        bottom: 20px;
        left: 50%;
        transform: translateX(-50%);
        background: rgba(46, 204, 113, 0.95);
        color: white;
        padding: 15px 25px;
        border-radius: 50px;
        box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
        z-index: 1000;
        transition: opacity 0.3s ease;
        font-family: 'Quicksand', sans-serif;
    }
    
    .toast-content {
        display: flex;
        align-items: center;
        gap: 10px;
    }
    
    .toast-icon {
        font-size: 1.2rem;
    }
    
    .toast-message {
        font-size: 1rem;
        font-weight: 500;
    }
`;
document.head.appendChild(style);

