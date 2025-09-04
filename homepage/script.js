
document.addEventListener('DOMContentLoaded', function() {
    setupBotSpeech();
    // Loading status processing
    setTimeout(() => {
        document.body.classList.add('loaded');
        document.body.classList.remove('loading');
    }, 500);


    // === 2. Back to the top button ===
    const backToTopButton = document.getElementById('back-to-top');

    if (backToTopButton) {
        // Listen for the scrolling display/hide button
        window.addEventListener('scroll', function() {
            if (window.scrollY > 300) {
                backToTopButton.classList.add('visible');
            } else {
                backToTopButton.classList.remove('visible');
            }
        });

        // Click to return to the top
        backToTopButton.addEventListener('click', function() {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }

    // === 3. Cross-viewer animation ===
    if ('IntersectionObserver' in window) {
        const sections = document.querySelectorAll('.section-fade-in');

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                    observer.unobserve(entry.target);
                }
            });
        }, {
            root: null,
            rootMargin: '0px',
            threshold: 0.1
        });

        sections.forEach(section => {
            observer.observe(section);
        });
    }

    // === 4. Improve responsiveness ===
    const heroButtons = document.querySelectorAll('.hero-button');
    heroButtons.forEach(button => {
        button.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-3px)';
            this.style.boxShadow = '0 6px 15px rgba(0, 0, 0, 0.15)';
        });

        button.addEventListener('mouseleave', function() {
            this.style.transform = '';
            this.style.boxShadow = '';
        });
    });

    //
    setupTypewriterEffect();
    loadSavedRecipes();
    setupEventCardExpansion();
});

// === Typewriter Effect ===
function setupTypewriterEffect() {
    const text = "Join our cozy kitchen corner where every dish is a new adventure!\n";
    const target = document.getElementById("typewriter");
    if (!target) return;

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
}

// === 2. Recipe Gallery Logic ===
const recipeForm = document.getElementById('recipeForm');
const recipeGallery = document.getElementById('recipeGallery');
const loadMoreBtn = document.getElementById('loadMoreBtn');
let allRecipes = [];
let currentIndex = 0;
const BATCH_SIZE = 3;

// Load initial recipes from localStorage or set default empty array
function loadSavedRecipes() {
    if (!recipeGallery) return; // If recipeGallery does not exist，drop out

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

// Convert file to base64 with compression
function convertToBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => {
            // Compress the image
            const img = new Image();
            img.src = reader.result;
            img.onload = () => {
                const canvas = document.createElement('canvas');
                const MAX_WIDTH = 800;
                const MAX_HEIGHT = 600;
                let width = img.width;
                let height = img.height;

                if (width > height) {
                    if (width > MAX_WIDTH) {
                        height *= MAX_WIDTH / width;
                        width = MAX_WIDTH;
                    }
                } else {
                    if (height > MAX_HEIGHT) {
                        width *= MAX_HEIGHT / height;
                        height = MAX_HEIGHT;
                    }
                }

                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, width, height);

                // Use lower image quality
                resolve(canvas.toDataURL('image/jpeg', 0.6));
            };
            img.onerror = reject;
        };
        reader.onerror = reject;
    });
}

// Clean up old recipe data
function cleanupOldRecipes() {
    try {
        const savedRecipes = localStorage.getItem('communityRecipes');
        if (savedRecipes) {
            const recipes = JSON.parse(savedRecipes);
            // Only keep the 10 most recent recipes
            if (recipes.length > 10) {
                const recentRecipes = recipes.slice(0, 10);
                localStorage.setItem('communityRecipes', JSON.stringify(recentRecipes));
                return recentRecipes;
            }
        }
    } catch (error) {
        console.error('Error cleaning up recipes:', error);
        // If there's an error, clear all recipes
        localStorage.removeItem('communityRecipes');
        return [];
    }
    return [];
}

// Handle recipe form submission
if (recipeForm) {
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

        try {
            // Convert images to base64 with compression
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
                author: 'Community Member'
            };

            // Clean up old data and add new recipe
            allRecipes = cleanupOldRecipes();
            allRecipes.unshift(newRecipe);

            try {
                localStorage.setItem('communityRecipes', JSON.stringify(allRecipes));
            } catch (storageError) {
                console.error('Storage error:', storageError);
                // If storage fails, try to clean up more data
                allRecipes = allRecipes.slice(0, 5); // Keep only the latest 5
                localStorage.setItem('communityRecipes', JSON.stringify(allRecipes));
            }

            // Reset form and close modal
            recipeForm.reset();
            const recipeModal = document.getElementById('recipeModal');
            if (recipeModal) {
                const modal = bootstrap.Modal.getInstance(recipeModal);
                if (modal) {
                    modal.hide();
                } else {
                    recipeModal.style.display = 'none';
                    recipeModal.classList.remove('show');
                    document.body.classList.remove('modal-open');
                    const modalBackdrop = document.querySelector('.modal-backdrop');
                    if (modalBackdrop) {
                        modalBackdrop.remove();
                    }
                }
            }

            // Re-render recipes
            currentIndex = 0;
            renderRecipes();

            // Show success message
            showToast('Recipe shared successfully!');
        } catch (error) {
            console.error('Error sharing recipe:', error);
            alert('There was an error sharing your recipe. Please try again with smaller images.');
        }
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
        <article class="recipe-card" data-recipe-id="${recipe.id}">
            <div class="recipe-images ${recipe.images.length === 1 ? 'single-image' : ''}">
                ${recipe.images.map(img => `<img src="${img}" alt="${recipe.title}" loading="lazy" width="400" height="300">`).join('')}
            </div>
            <div class="recipe-content">
                <h3 class="recipe-title">${recipe.title}</h3>
                <p class="recipe-description">${recipe.description}</p>
                <div class="recipe-meta">
                    <span>By ${recipe.author}</span>
                    <span>${recipe.date}</span>
                </div>
            </div>
        </article>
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

    // Add hover effects to recipe cards
    setTimeout(() => {
        document.querySelectorAll('.recipe-card').forEach(card => {
            card.addEventListener('mouseenter', function() {
                this.style.transform = 'translateY(-5px)';
                this.style.boxShadow = '0 8px 25px rgba(0, 0, 0, 0.15)';
            });

            card.addEventListener('mouseleave', function() {
                this.style.transform = '';
                this.style.boxShadow = '';
            });
        });
    }, 100);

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

// Show toast message with improved visual design
function showToast(message) {
    const toastContainer = document.createElement('div');
    toastContainer.className = 'toast-container position-fixed bottom-0 end-0 p-3';
    toastContainer.style.zIndex = '1050';

    toastContainer.innerHTML = `
        <div class="toast show" role="alert" aria-live="assertive" aria-atomic="true">
            <div class="toast-header">
                <div class="rounded me-2" style="width: 20px; height: 20px; background-color: #4CAF50;"></div>
                <strong class="me-auto">Success</strong>
                <button type="button" class="btn-close" data-bs-dismiss="toast" aria-label="Close"></button>
            </div>
            <div class="toast-body">
                ${message}
            </div>
        </div>
    `;
    document.body.appendChild(toastContainer);

    // Auto hide toast after 3 seconds
    setTimeout(() => {
        const toast = toastContainer.querySelector('.toast');
        toast.classList.remove('show');

        // Remove toast container after animation completes
        setTimeout(() => {
            document.body.removeChild(toastContainer);
        }, 500);
    }, 3000);
}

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
let ctx;

if (canvas) {
    ctx = canvas.getContext("2d");
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);
}

function resizeCanvas() {
    if (!canvas) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.scale(dpr, dpr);

    // Re-position posts after resize
    generateNonOverlappingPositions(posts, rect.width, rect.height);
}

const logoImg = new Image();
logoImg.src = 'dish.png';

function isOverlapping(p1, p2) {
    const width1 = getPostWidth(p1);
    const width2 = getPostWidth(p2);
    const height = 40; // Approximate height of each bubble

    return !(
        p1.x + width1 < p2.x || // p1 is to the left of p2
        p1.x > p2.x + width2 || // p1 is to the right of p2
        p1.y + height < p2.y || // p1 is above p2
        p1.y > p2.y + height    // p1 is below p2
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
    if (!width || !height) return;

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

function initializeCanvas() {
    resizeCanvas();
    generateNonOverlappingPositions(posts, canvas.width / (window.devicePixelRatio || 1), canvas.height / (window.devicePixelRatio || 1));
    drawUniverse();

    // Add interactive events
    canvas.addEventListener("click", handleCanvasTap);
    canvas.addEventListener("touchstart", handleCanvasTap);
}

//Initialize the canvas and event bindings
if (canvas && ctx) {
    // If the logo image has been loaded
    if (logoImg.complete) {
        initializeCanvas();
    } else {
        logoImg.onload = initializeCanvas;
    }
}

// 添加帖子按钮事件处理
document.addEventListener('DOMContentLoaded', function() {
    const addPostBtn = document.getElementById("addPostBtn");
    if (addPostBtn) {
        addPostBtn.addEventListener("click", function() {
            const title = prompt("Enter your post title:");
            if (!title) return; // If the user cancels, exit

            const body = prompt("Enter your post content:");
            if (!body) return; //same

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

            if (canvas) {
                const rect = canvas.getBoundingClientRect();
                generateNonOverlappingPositions([newPost], rect.width, rect.height);
            }

            // Display the success message
            alert("Your post has been added successfully!");
        });
    }
});

function drawUniverse() {
    if (!canvas || !ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const fontSize = getBaseFontSize();
    ctx.font = `${fontSize}px sans-serif`;

    posts.forEach(post => {
        post.x += Math.sin(Date.now() / 600 + post.id) * 0.15;
        post.y += Math.cos(Date.now() / 700 + post.id) * 0.15;

        const bgWidth = getPostWidth(post) - 35;

        // Boundary restrictions should also be synchronized
        const dpr = window.devicePixelRatio || 1;
        post.x = Math.max(10, Math.min(post.x, (canvas.width / dpr) - bgWidth - 35));
        post.y = Math.max(10, Math.min(post.y, (canvas.height / dpr) - 30));

        ctx.drawImage(logoImg, post.x, post.y, 30, 30);

        // Draw the bottom frame with a shadow effect
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.1)';
        ctx.shadowBlur = 5;
        ctx.shadowOffsetX = 2;
        ctx.shadowOffsetY = 2;
        ctx.fillStyle = "#fff9e6";
        ctx.fillRect(post.x + 35, post.y, bgWidth, 30);
        ctx.restore();

        ctx.fillStyle = "#000";
        ctx.fillText(post.title, post.x + 38, post.y + 18);
    });

    requestAnimationFrame(drawUniverse);
}

function handleCanvasTap(e) {
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    const clickX = clientX - rect.left;
    const clickY = clientY - rect.top;

    posts.forEach(post => {
        if (
            clickX >= post.x &&
            clickX <= post.x + 150 &&
            clickY >= post.y &&
            clickY <= post.y + 40
        ) {
            openModal(post);
        }
    });
}

function renderComments(post) {
    const container = document.getElementById("comments");
    if (!container) return;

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

// Modal functions
function openModal(post) {
    console.log("Opening modal for post:", post.title); // 添加调试日志

    const modal = document.getElementById("modal");
    if (!modal) {
        console.error("Modal element not found!");
        return;
    }

    modal.style.display = "block";
    modal.style.opacity = "1";
    modal.style.transform = "translate(-50%, -50%)";
    modal.classList.remove("hidden");

    // Set the content of the modal box
    const titleEl = document.getElementById("post-title");
    const bodyEl = document.getElementById("post-body");

    if (titleEl) titleEl.textContent = post.title;
    if (bodyEl) bodyEl.textContent = post.body;

    // Render comments
    if (typeof renderComments === 'function') {
        renderComments(post);
    } else {
        const commentsEl = document.getElementById("comments");
        if (commentsEl) {
            commentsEl.innerHTML = "<p>(No comments yet. Be the first to share your thoughts!)</p>";
        }
    }

    // Store the current post
    window.currentPost = post;

    // Ensure that the modal box is visible
    modal.style.display = "block";
    modal.classList.remove("hidden");

    // Adjust the viewport position
    setTimeout(() => {
        const modalRect = modal.getBoundingClientRect();
        const viewportHeight = window.innerHeight;

        if (modalRect.height > viewportHeight * 0.8) {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        }
    }, 100);
}

window.addComment = function() {
    const input = document.getElementById("new-comment");
    if (!input) return;

    const text = input.value.trim();
    if (text !== "") {
        window.currentPost.comments.push({ text, author: "From me" });
        renderComments(window.currentPost);
        input.value = "";

        // Display a success prompt
        const commentForm = input.closest('.comment-form');
        const successMsg = document.createElement('div');
        successMsg.className = 'text-success mb-2';
        successMsg.textContent = 'Comment added successfully!';
        commentForm.insertBefore(successMsg, input);

        setTimeout(() => {
            successMsg.remove();
        }, 2000);
    }

    ensureModalVisibility(modal);
};


function ensureModalVisibility(modal) {
    setTimeout(() => {
        const modalRect = modal.getBoundingClientRect();
        const viewportHeight = window.innerHeight;

        // Check whether the modal box is out of the viewport
        if (modalRect.height > viewportHeight) {
            // If the height of the modal box exceeds the viewport, adjust the maximum height
            modal.style.maxHeight = (viewportHeight * 0.85) + "px";
            modal.style.overflowY = "auto";
        }

        // Make sure the modal box is centered
        modal.style.top = "50%";
        modal.style.left = "50%";
        modal.style.transform = "translate(-50%, -50%)";
    }, 50);
}

window.closeModal = function() {
    const modal = document.getElementById("modal");
    if (!modal) return;

    // add hidden class
    modal.classList.add("hidden");

    // Then reset the style
    setTimeout(() => {
        modal.style.opacity = "1"; // Reset the transparency
        modal.style.transform = "translate(-50%, 0)"; // reset location
        modal.style.display = "none"; // Make sure to hide completely
    }, 300);
};


window.deleteComment = function(index) {
    if (!window.currentPost) return;

    window.currentPost.comments.splice(index, 1);
    renderComments(window.currentPost);
};

//Set the activity card expansion function
function setupEventCardExpansion() {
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
                    btn.setAttribute('aria-expanded', 'false');
                }
            });

            // Switch the current card
            card.classList.toggle('expanded');
            this.textContent = isExpanded ? 'READ MORE »' : 'BACK';
            this.setAttribute('aria-expanded', !isExpanded);

            // Scroll smoothly to the card
            if (!isExpanded) {
                const cardRect = card.getBoundingClientRect();
                const isFullyVisible = (cardRect.top >= 0) && (cardRect.bottom <= window.innerHeight);

                if (!isFullyVisible) {
                    card.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }
            }
        });
    });
}

// Challenge button functionality
window.toggleChallengeStatus = function(button) {
    button.classList.add('accepted');
    button.setAttribute('aria-pressed', 'true');
    const btnText = button.querySelector('.btn-text') || button;
    btnText.textContent = 'Challenge Accepted!';

    // Display the confirmation message
    const toast = document.createElement('div');
    toast.className = 'challenge-toast';
    toast.innerHTML = `
        <div class="toast-content">
            <span class="toast-icon">🎉</span>
            <span class="toast-message">You're in! Check your email for challenge details.</span>
        </div>
    `;
    document.body.appendChild(toast);

    //Remove the prompt after 3 seconds
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transition = 'opacity 0.3s ease';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
};

// Check whether the challenge has been accepted
document.addEventListener('DOMContentLoaded', function() {
    setupBotSpeech();
});

// Throttling rolling events
function throttle(func, delay) {
    let lastCall = 0;
    return function(...args) {
        const now = new Date().getTime();
        if (now - lastCall < delay) {
            return;
        }
        lastCall = now;
        return func(...args);
    }
}

// rolling listening
window.addEventListener('scroll', throttle(function() {
    // Go back to the top button to show/hide
    const backToTopButton = document.getElementById('back-to-top');
    if (backToTopButton) {
        if (window.scrollY > 300) {
            backToTopButton.classList.add('visible');
        } else {
            backToTopButton.classList.remove('visible');
        }
    }

    // Lazy loading of images
    document.querySelectorAll('img[loading="lazy"]').forEach(img => {
        const rect = img.getBoundingClientRect();
        if (rect.top < window.innerHeight + 500) {
            img.setAttribute('loading', 'eager');
        }
    });
}, 100));

// console output
console.log("🌟 Dishcovery | Better Cooking, One Dish at a Time");

// === Dish Bot Talking Lines ===
function setupBotSpeech() {
    const catLines = [
        "Meow there, hungry human! 🐾",
        "Tap a convo bubble to sneak a peek 👀",
        "Whiskers tingling... smells like curry! 🍛",
        "Join us, let's stir some trouble! 🐱‍👩‍🍳"
    ];

    const speech = document.querySelector(".bot-speech");
    if (!speech) return;

    setInterval(() => {
        const line = catLines[Math.floor(Math.random() * catLines.length)];
        speech.innerHTML = `<p>${line}</p>`;
    }, 7000);
}

document.addEventListener('DOMContentLoaded', function() {
    // Find the menu button and the navigation link container
    const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
    const navLinks = document.querySelector('.nav-links');

    // Check whether the element exists
    if (mobileMenuBtn && navLinks) {
        // Add click event handling
        mobileMenuBtn.addEventListener('click', function() {
            // switch to active
            mobileMenuBtn.classList.toggle('active');
            navLinks.classList.toggle('active');

            // 更新无障碍属性
            const expanded = mobileMenuBtn.getAttribute('aria-expanded') === 'true' || false;
            mobileMenuBtn.setAttribute('aria-expanded', !expanded);
        });

        // Add click events to all navigation links to close the menu after clicking the links
        const links = navLinks.querySelectorAll('.nav-link');
        links.forEach(link => {
            link.addEventListener('click', () => {
                mobileMenuBtn.classList.remove('active');
                navLinks.classList.remove('active');
                mobileMenuBtn.setAttribute('aria-expanded', 'false');
            });
        });
    }

    // Check if Bootstrap is loaded
    if (typeof bootstrap === 'undefined') {
        console.log('Bootstrap JS not loaded, adding it now...');
        loadBootstrapJS();
    }
});

// Bootstrap JS
function loadBootstrapJS() {
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js';
    script.integrity = 'sha384-geWF76RCwLtnZ8qwWowPQNguL3RmwHVBC9FhGdlKrxdiJJigb/j/68SIy3Te4Bkz';
    script.crossOrigin = 'anonymous';
    script.onload = function() {
        console.log('Bootstrap JS loaded successfully');
    };
    document.body.appendChild(script);
}