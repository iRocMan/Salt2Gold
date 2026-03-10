document.addEventListener("DOMContentLoaded", () => {
    const inventoryGrid = document.getElementById("inventory-grid");
    const dropZone = document.getElementById("drop-zone");
    const craftBtn = document.getElementById("craft-btn");
    const hintBtn = document.getElementById("hint-btn");
    const clearBtn = document.getElementById("clear-btn");
    const alchComputerText = document.querySelector("#alchemical-computer .screen-text");
    const alchComputer = document.getElementById("alchemical-computer");
    const messageLog = document.getElementById("message-log");
    const timeDisplay = document.getElementById("time-display");
    const inventoryContainer = document.getElementById("inventory");
    const tutorialModal = document.getElementById("tutorial-modal");
    const closeTutorialBtn = document.getElementById("close-tutorial");

    const codexBtn = document.getElementById("codex-btn");
    const codexModal = document.getElementById("codex-modal");
    const closeCodexBtn = document.getElementById("close-codex");
    const codexList = document.getElementById("codex-list");

    const btnNormalMode = document.getElementById("btn-normal-mode");
    const btnScrambleMode = document.getElementById("btn-scramble-mode");

    let discoveredItems = [...window.INITIAL_ITEMS];
    let currentDropZoneItems = [];
    let timeLeft = 60 * 60; // 60 minutes
    let timerInterval = null;
    let currentFilter = "all";
    let hintUsed = false;
    let isCircleStable = true;
    let instabilityTimer = 0;

    let isScrambled = false;
    let scrambleMapping = null;

    // Load Game State
    function loadGame() {
        const savedData = localStorage.getItem("saltToGoldSave");
        if (savedData) {
            try {
                const parsed = JSON.parse(savedData);
                if (parsed.discoveredItems) discoveredItems = parsed.discoveredItems;
                if (parsed.timeLeft !== undefined) timeLeft = parsed.timeLeft;
                if (parsed.hintUsed !== undefined) hintUsed = parsed.hintUsed;

                if (parsed.isScrambled) {
                    isScrambled = true;
                    scrambleMapping = parsed.scrambleMapping;
                    applyScrambleMap();
                }

                if (hintUsed && hintBtn) {
                    hintBtn.textContent = "Hint used";
                    hintBtn.disabled = true;
                }
            } catch (e) {
                console.error("Failed to load save", e);
            }
        }
    }

    function saveGame() {
        const saveData = {
            discoveredItems: discoveredItems,
            timeLeft: timeLeft,
            hintUsed: hintUsed,
            isScrambled: isScrambled,
            scrambleMapping: scrambleMapping
        };
        localStorage.setItem("saltToGoldSave", JSON.stringify(saveData));
    }

    // --- AUDIO SYSTEM ---
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    let audioCtx = null;
    let audioInitialized = false;

    function initAudio() {
        if (!audioInitialized) {
            audioCtx = new AudioContext();
            audioInitialized = true;
        }
    }

    // Must be called on user interaction
    document.addEventListener('click', initAudio, { once: true });

    function playSound(type) {
        if (!audioCtx) return;

        const osc = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        osc.connect(gainNode);
        gainNode.connect(audioCtx.destination);

        const now = audioCtx.currentTime;

        if (type === 'beep') {
            osc.type = 'sine';
            osc.frequency.setValueAtTime(600, now);
            osc.frequency.exponentialRampToValueAtTime(800, now + 0.1);
            gainNode.gain.setValueAtTime(0.1, now);
            gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
            osc.start(now);
            osc.stop(now + 0.1);
        } else if (type === 'success') {
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(400, now);
            osc.frequency.exponentialRampToValueAtTime(800, now + 0.2);
            osc.frequency.exponentialRampToValueAtTime(1200, now + 0.4);
            gainNode.gain.setValueAtTime(0.1, now);
            gainNode.gain.linearRampToValueAtTime(0.2, now + 0.2);
            gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.5);
            osc.start(now);
            osc.stop(now + 0.5);
        } else if (type === 'fail') {
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(150, now);
            osc.frequency.exponentialRampToValueAtTime(100, now + 0.3);
            gainNode.gain.setValueAtTime(0.2, now);
            gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
            osc.start(now);
            osc.stop(now + 0.3);
        } else if (type === 'drop') {
            osc.type = 'sine';
            osc.frequency.setValueAtTime(300, now);
            gainNode.gain.setValueAtTime(0.1, now);
            gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.05);
            osc.start(now);
            osc.stop(now + 0.05);
        }
    }
    // --- END AUDIO ---

    // Setup Filter Controls
    const filterControls = document.createElement("div");
    filterControls.className = "filter-controls";
    filterControls.innerHTML = `
        <button data-filter="all" class="active">All</button>
        <button data-filter="element">Elements</button>
        <button data-filter="occult">Occult</button>
        <button data-filter="classroom">Classroom</button>
    `;
    inventoryContainer.insertBefore(filterControls, inventoryGrid);

    filterControls.addEventListener("click", (e) => {
        if (e.target.tagName === "BUTTON") {
            document.querySelectorAll(".filter-controls button").forEach(b => b.classList.remove("active"));
            e.target.classList.add("active");
            currentFilter = e.target.getAttribute("data-filter");
            renderInventory();
        }
    });

    function formatTime(seconds) {
        const m = Math.floor(seconds / 60).toString().padStart(2, '0');
        const s = (seconds % 60).toString().padStart(2, '0');
        return `${m}:${s}`;
    }

    function startTimer() {
        if (timerInterval) return;
        timerInterval = setInterval(() => {
            timeLeft--;
            if (timeLeft <= 0) {
                timeLeft = 0;
                clearInterval(timerInterval);
                triggerGameEnd(false);
            }
            timeDisplay.textContent = formatTime(timeLeft);

            // Auto save every 10 seconds
            if (timeLeft % 10 === 0) {
                saveGame();
            }

            // Random Events Logic (Instability periodically)
            if (isCircleStable) {
                // ~2% chance every second to become unstable
                if (Math.random() < 0.02 && timeLeft < 3500) {
                    isCircleStable = false;
                    instabilityTimer = 30; // Lasts 30 seconds
                    dropZone.classList.add("unstable");
                    showMessage("WARNING: The Transmutation Circle has become unstable!", "fail");
                    playSound('fail');
                }
            } else {
                instabilityTimer--;
                if (instabilityTimer <= 0) {
                    isCircleStable = true;
                    dropZone.classList.remove("unstable");
                    showMessage("The circle has stabilized.", "success");
                    playSound('success');
                }
            }
        }, 1000);
    }

    function showMessage(msg, type = "") {
        messageLog.textContent = msg;
        messageLog.style.color = type === "success" ? "#4cd137" : type === "fail" ? "#ff6b6b" : "#fff";
        setTimeout(() => {
            if (messageLog.textContent === msg) messageLog.textContent = "";
        }, 3000);
    }

    let draggedItemId = null;
    document.addEventListener("dragover", (e) => e.preventDefault());

    function createItemCard(item, isInDropZone = false, dropZoneIndex = -1) {
        const el = document.createElement("div");
        el.className = "item-card";
        el.setAttribute("data-type", item.type);
        el.setAttribute("data-id", item.id);
        el.innerHTML = `
            <span class="item-icon">${item.icon}</span>
            <span class="item-name">${item.name}</span>
        `;

        if (isInDropZone) {
            el.addEventListener("click", () => {
                removeFromDropZone(dropZoneIndex);
            });
        } else {
            el.draggable = true;
            el.addEventListener("dragstart", (e) => {
                draggedItemId = item.id;
                e.dataTransfer.setData("text/plain", item.id);
                setTimeout(() => el.classList.add("dragging"), 0);
            });
            el.addEventListener("dragend", () => {
                el.classList.remove("dragging");
                draggedItemId = null;
            });
            el.addEventListener("click", () => {
                addToDropZone(item.id);
            });
        }
        return el;
    }

    function renderInventory() {
        inventoryGrid.innerHTML = "";
        const itemsToDisplay = discoveredItems
            .map(id => window.GAME_ITEMS[id])
            .filter(item => currentFilter === "all" || item.type === currentFilter);

        itemsToDisplay.forEach(item => {
            inventoryGrid.appendChild(createItemCard(item));
        });
    }

    function renderDropZone() {
        dropZone.innerHTML = "";
        if (currentDropZoneItems.length === 0) {
            dropZone.innerHTML = '<div class="placeholder">Drop items here</div>';
            return;
        }

        currentDropZoneItems.forEach((itemId, index) => {
            const item = window.GAME_ITEMS[itemId];
            dropZone.appendChild(createItemCard(item, true, index));
        });
    }

    function addToDropZone(itemId) {
        if (currentDropZoneItems.length >= 5) {
            showMessage("The circle is too full!", "fail");
            playSound("fail");
            return;
        }

        // Instability penalty: Occasional rejected items
        if (!isCircleStable && Math.random() < 0.3) {
            showMessage("The unstable circle rejected the item!", "fail");
            playSound("fail");
            return;
        }

        currentDropZoneItems.push(itemId);
        playSound("drop");
        renderDropZone();
    }

    function removeFromDropZone(index) {
        currentDropZoneItems.splice(index, 1);
        renderDropZone();
    }

    dropZone.addEventListener("dragover", e => e.preventDefault());
    dropZone.addEventListener("drop", e => {
        e.preventDefault();
        const itemId = e.dataTransfer.getData("text/plain") || draggedItemId;
        if (itemId) addToDropZone(itemId);
    });

    if (hintBtn) {
        hintBtn.addEventListener("click", () => {
            if (hintUsed) return;

            const possibleRecipes = window.GAME_RECIPES.filter(r => {
                return !discoveredItems.includes(r.result) &&
                    r.ingredients.every(ing => discoveredItems.includes(ing));
            });

            if (possibleRecipes.length > 0) {
                const recipe = possibleRecipes[Math.floor(Math.random() * possibleRecipes.length)];

                const ingredientNames = recipe.ingredients.map(ing => window.GAME_ITEMS[ing].name);
                const hintText = ingredientNames.length > 2
                    ? ingredientNames.slice(0, -1).join(', ') + ', and ' + ingredientNames[ingredientNames.length - 1]
                    : ingredientNames.join(' and ');

                showMessage(`Hint: Try combining ${hintText}.`, "success");
                hintUsed = true;
                hintBtn.textContent = "Hint used";
                hintBtn.disabled = true;
            } else {
                showMessage("No hints available right now. Keep combining what you have!", "fail");
            }
        });
    }

    if (clearBtn) {
        clearBtn.addEventListener("click", () => {
            currentDropZoneItems = [];
            dropZone.classList.remove("craft-success", "craft-fail");
            renderDropZone();
        });
    }

    if (alchComputer) {
        alchComputer.addEventListener("click", () => {
            const possibleRecipes = window.GAME_RECIPES.filter(r => !discoveredItems.includes(r.result));

            if (possibleRecipes.length > 0) {
                // Find recipes where user has the most ingredients to act as a good hint
                const recipesWithMissingCount = possibleRecipes.map(r => {
                    const missingCount = r.ingredients.filter(ing => !discoveredItems.includes(ing)).length;
                    return { ...r, missingCount };
                });

                // Prioritize giving hints for things the user is close to crafting
                recipesWithMissingCount.sort((a, b) => a.missingCount - b.missingCount);

                // Pick randomly from the top 3 easiest to reach undiscovered recipes
                const topPicks = recipesWithMissingCount.slice(0, 3);
                const recipeToHint = topPicks[Math.floor(Math.random() * topPicks.length)];

                alchComputerText.textContent = `TIER ${recipeToHint.tier}: "${recipeToHint.hint}"`;
                // Add terminal typing effect by resetting animation (optional)
            } else {
                alchComputerText.textContent = "ALL KNOWLEDGE OBTAINED. TRANSMUTE GOLD.";
            }
        });
    }

    // Codex Logic
    function renderCodex() {
        codexList.innerHTML = "";

        window.GAME_RECIPES.forEach((recipe, index) => {
            const entry = document.createElement("div");
            entry.className = "codex-entry";

            if (discoveredItems.includes(recipe.result)) {
                let html = "";
                recipe.ingredients.forEach((ing, i) => {
                    const item = window.GAME_ITEMS[ing];
                    html += `
                        <div class="codex-item">
                            <span class="codex-icon">${item.icon}</span>
                            <span>${item.name}</span>
                        </div>
                    `;
                    if (i < recipe.ingredients.length - 1) html += `<span class="codex-math">+</span>`;
                });

                const resultItem = window.GAME_ITEMS[recipe.result];
                html += `
                    <span class="codex-math">=</span>
                    <div class="codex-item" style="background: rgba(255,215,0,0.2); border-radius: 4px; padding: 2px 5px;">
                        <span class="codex-icon">${resultItem.icon}</span>
                        <span style="font-weight: bold;">${resultItem.name}</span>
                    </div>
                `;
                entry.innerHTML = html;
            } else {
                entry.classList.add("undiscovered");
                entry.innerHTML = `Tier ${recipe.tier} Recipe - Undiscovered (??? + ??? = ???)`;
            }
            codexList.appendChild(entry);
        });
    }

    if (codexBtn && codexModal && closeCodexBtn) {
        codexBtn.addEventListener("click", () => {
            playSound("beep");
            renderCodex();
            codexModal.style.display = "flex";
        });

        closeCodexBtn.addEventListener("click", () => {
            playSound("beep");
            codexModal.style.display = "none";
        });
    }

    craftBtn.addEventListener("click", () => {
        if (currentDropZoneItems.length === 0) return;

        const currentIds = [...currentDropZoneItems].sort();
        let matchedRecipe = null;

        for (const recipe of window.GAME_RECIPES) {
            const recipeIds = [...recipe.ingredients].sort();
            if (currentIds.length === recipeIds.length && currentIds.every((id, i) => id === recipeIds[i])) {
                matchedRecipe = recipe;
                break;
            }
        }

        dropZone.classList.remove("craft-success", "craft-fail");
        void dropZone.offsetWidth; // trigger reflow

        if (matchedRecipe) {
            const resultItem = window.GAME_ITEMS[matchedRecipe.result];
            dropZone.classList.add("craft-success");
            createParticles();
            playSound("success");

            if (!discoveredItems.includes(resultItem.id)) {
                discoveredItems.push(resultItem.id);
                showMessage(`Discovered ${resultItem.name}!`, "success");
                renderInventory();
                saveGame();

                if (resultItem.id === "gold") {
                    triggerGameEnd(true);
                }
            } else {
                showMessage(`Crafted ${resultItem.name}.`, "success");
            }
        } else {
            playSound("fail");
            dropZone.classList.add("craft-fail");
            showMessage("The transmutation failed.", "fail");
        }

        currentDropZoneItems = [];
        renderDropZone();
    });

    function triggerGameEnd(win) {
        clearInterval(timerInterval);

        // Clear save file on end so they can restart fresh
        if (!win || win) {
            localStorage.removeItem("saltToGoldSave");
        }

        const overlay = document.createElement("div");
        overlay.className = "modal-overlay";
        if (win) {
            const modeText = isScrambled ? "<br><span style='color:#9c27b0; font-size: 0.9em;'>(Scrambled Mode Victory!)</span>" : "";
            overlay.innerHTML = `
                <div class="modal-content win">
                    <h2>Transmutation Successful!</h2>
                    <p>You have turned Salt into Gold and proven yourself as a Master Alchemist!${modeText}</p>
                    <p>Time remaining: ${formatTime(timeLeft)}</p>
                    <button id="restart-btn" style="margin-top:20px; padding:10px 20px; font-size:1.1rem; cursor:pointer;">Play Again</button>
                </div>
            `;
        } else {
            overlay.innerHTML = `
                <div class="modal-content lose">
                    <img src="src/data/angry_debt_collector.png" alt="Angry Debt Collector" style="width: 150px; height: 150px; object-fit: contain; margin-bottom: 10px; border-radius: 8px; border: 2px solid #c62828;">
                    <h2>Time's Up! Collect!</h2>
                    <p style="font-weight: bold; color: #4e342e;">"Your time is up alchemist! Where is my gold?! Take everything they own!"</p>
                    <p>The debt collectors have repossessed your laboratory.</p>
                    <button id="restart-btn" style="margin-top:20px; padding:10px 20px; font-size:1.1rem; cursor:pointer;">Plead for another chance</button>
                </div>
            `;
        }
        document.body.appendChild(overlay);


        document.getElementById("restart-btn").addEventListener("click", () => {
            location.reload();
        });
    }

    // Particle System
    function createParticles() {
        const colors = ["#ffd700", "#ffca28", "#4cd137", "#ffffff"];
        for (let i = 0; i < 15; i++) {
            const particle = document.createElement('div');
            particle.className = 'particle';

            // Random properties
            const tx = (Math.random() - 0.5) * 200; // -100px to 100px
            const ty = (Math.random() - 0.5) * 200;
            const size = Math.random() * 8 + 4; // 4px to 12px
            const color = colors[Math.floor(Math.random() * colors.length)];

            particle.style.cssText = `
                position: absolute;
                top: 50%; left: 50%;
                width: ${size}px; height: ${size}px;
                background: ${color};
                border-radius: 50%;
                pointer-events: none;
                box-shadow: 0 0 10px ${color};
                transform: translate(-50%, -50%);
                z-index: 100;
            `;

            // Setup animation variables
            particle.style.setProperty('--tx', `${tx}px`);
            particle.style.setProperty('--ty', `${ty}px`);

            dropZone.appendChild(particle);

            // Cleanup
            setTimeout(() => {
                if (particle.parentNode) particle.parentNode.removeChild(particle);
            }, 800);
        }
    }

    if (tutorialModal) {
        tutorialModal.style.display = "flex";
        const leftPage = document.querySelector(".left-page");
        const rightPage = document.querySelector(".right-page");

        if (leftPage && rightPage) {
            leftPage.innerHTML = `
                <h2>Welcome to Alchemy</h2>
                <p>Your ultimate objective is to transmute <strong>Salt</strong> into <strong>Gold</strong>.</p>
                <p>You have exactly 60 minutes to discover the secrets before your lab decays.</p>
            `;
            rightPage.innerHTML = `
                <h2>Instructions</h2>
                <ul>
                    <li><strong>Drag elements</strong> or click them to place them in the Transmutation Circle.</li>
                    <li><strong>Combine materials</strong> to discover higher-tier reagents.</li>
                    <li><strong>Click "Transmute"</strong> to attempt an alchemical fusion.</li>
                    <li><strong>Click items in the circle</strong> if you wish to remove them.</li>
                </ul>
            `;
        }

        if (closeTutorialBtn) closeTutorialBtn.style.display = 'none'; // Require mode choice

        if (btnNormalMode) {
            btnNormalMode.addEventListener("click", () => {
                tutorialModal.style.display = "none";
                playSound("beep");
                initAudio();
                startTimer();
            });
        }

        if (btnScrambleMode) {
            btnScrambleMode.addEventListener("click", () => {
                tutorialModal.style.display = "none";
                playSound("beep");
                initAudio();
                isScrambled = true;
                generateScrambleMap();
                applyScrambleMap();
                saveGame();
                startTimer();
            });
        }
    } else {
        startTimer();
    }

    // Scramble Logic
    function generateScrambleMap() {
        // Find all unique intermediate items (everything except initials and gold)
        const intermediateItems = [];
        for (const itemId in window.GAME_ITEMS) {
            if (!window.INITIAL_ITEMS.includes(itemId) && itemId !== "gold") {
                intermediateItems.push(itemId);
            }
        }

        // Shuffle the array (Fisher-Yates)
        const shuffled = [...intermediateItems];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }

        // Create 1-to-1 map
        scrambleMapping = {};
        for (let i = 0; i < intermediateItems.length; i++) {
            scrambleMapping[intermediateItems[i]] = shuffled[i];
        }
    }

    function applyScrambleMap() {
        if (!scrambleMapping) return;

        // Overwrite the recipe results based on the map
        window.GAME_RECIPES.forEach(recipe => {
            if (recipe.result !== "gold" && scrambleMapping[recipe.result]) {
                recipe.result = scrambleMapping[recipe.result];
            }
        });
    }

    loadGame(); // Initial Load

    // Check if tutorial should be hidden (already started game)
    if (timeLeft < 3600 && tutorialModal) {
        tutorialModal.style.display = "none"; // Hide tutorial if returning to game
        startTimer();
    }

    renderInventory();
    renderDropZone();
});
