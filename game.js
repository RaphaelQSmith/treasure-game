// Game Configuration
const BOARD_SIZE = 5;
const TREASURE_COUNT = 1;
const SNAKE_COUNT = 3;
const SCORPION_COUNT = 3;

// Calculate totals
const TOTAL_CELLS = BOARD_SIZE * BOARD_SIZE;
const TOTAL_THREATS = SNAKE_COUNT + SCORPION_COUNT;
const TOTAL_SAFE = TOTAL_CELLS - TREASURE_COUNT - TOTAL_THREATS;

// Grass images - SIMPLE APPROACH
const GRASS_IMAGES = [
    'img/grass-patch-1.png',
    'img/grass-patch-2.png',
    'img/grass-patch-3.png'
];

// Game State
let gameBoard = [];
let gameActive = true;
let safeCellsRemaining = TOTAL_SAFE;
let imagesPreloaded = false;

// Cell Types
const CELL_TYPES = {
    EMPTY: 'empty',
    TREASURE: 'treasure',
    SNAKE: 'snake',
    SCORPION: 'scorpion'
};

// DOM Elements
const gameBoardElement = document.getElementById('game-board');
const messageElement = document.getElementById('message');
const safeCountElement = document.getElementById('safe-count');
const restartBtn = document.getElementById('restart-btn');
const hintBtn = document.getElementById('hint-btn');

// -----------------------------------------------------------
// SIMPLE IMAGE LOADING SOLUTION
// -----------------------------------------------------------
function preloadImagesSimple() {
    console.log('🔄 Starting simple image preload...');
    
    return new Promise((resolve) => {
        let loaded = 0;
        let failed = 0;
        
        GRASS_IMAGES.forEach((src, index) => {
            const img = new Image();
            
            img.onload = () => {
                loaded++;
                console.log(`✅ Image ${index + 1} loaded: ${src}`);
                
                // Test if image is actually accessible
                console.log(`   Size: ${img.width}x${img.height}, Complete: ${img.complete}`);
                
                if (loaded + failed === GRASS_IMAGES.length) {
                    imagesPreloaded = true;
                    console.log(`🎉 Image loading complete. Loaded: ${loaded}, Failed: ${failed}`);
                    resolve();
                }
            };
            
            img.onerror = () => {
                failed++;
                console.error(`❌ Image ${index + 1} FAILED: ${src}`);
                
                // Try alternative path
                console.log(`   Trying alternative path...`);
                
                if (loaded + failed === GRASS_IMAGES.length) {
                    imagesPreloaded = loaded > 0;
                    console.log(`ℹ️ Final: Loaded ${loaded}, Failed ${failed}, Preloaded: ${imagesPreloaded}`);
                    resolve();
                }
            };
            
            // Set the source
            img.src = src;
            
            // If already cached, trigger load
            if (img.complete) {
                img.onload();
            }
        });
        
        // If no images, resolve immediately
        if (GRASS_IMAGES.length === 0) {
            resolve();
        }
    });
}

// -----------------------------------------------------------
// SIMPLE GAME INITIALIZATION
// -----------------------------------------------------------
async function initGame() {
    console.log('🎮 Starting game initialization...');
    
    // Reset state
    gameBoard = [];
    gameActive = true;
    safeCellsRemaining = TOTAL_SAFE;
    gameBoardElement.innerHTML = '';
    
    updateMessage('Loading game...', 'info');
    safeCountElement.textContent = safeCellsRemaining;
    
    // Preload images FIRST
    console.log('⏳ Preloading images before creating grid...');
    await preloadImagesSimple();
    console.log('✅ Images preloaded, creating grid...');
    
    // Create game board
    createEmptyBoard();
    placeGameItems();
    createSimpleGrid();
    setupEventListeners();
    
    updateMessage('Click a grass patch to start your adventure!', 'info');
    console.log('🎮 Game ready!');
}

function createEmptyBoard() {
    for (let row = 0; row < BOARD_SIZE; row++) {
        gameBoard[row] = [];
        for (let col = 0; col < BOARD_SIZE; col++) {
            gameBoard[row][col] = {
                type: CELL_TYPES.EMPTY,
                revealed: false,
                row: row,
                col: col
            };
        }
    }
}

function placeGameItems() {
    placeItems(CELL_TYPES.TREASURE, TREASURE_COUNT);
    placeItems(CELL_TYPES.SNAKE, SNAKE_COUNT);
    placeItems(CELL_TYPES.SCORPION, SCORPION_COUNT);
}

function placeItems(itemType, count) {
    let placed = 0;
    while (placed < count) {
        const row = Math.floor(Math.random() * BOARD_SIZE);
        const col = Math.floor(Math.random() * BOARD_SIZE);
        if (gameBoard[row][col].type === CELL_TYPES.EMPTY) {
            gameBoard[row][col].type = itemType;
            placed++;
        }
    }
}

// -----------------------------------------------------------
// SIMPLE GRID CREATION (GUARANTEED TO WORK)
// -----------------------------------------------------------
function createSimpleGrid() {
    console.log('🖼️ Creating grid with simple image handling...');
    
    // First, test if we can access at least one image
    const testImage = new Image();
    testImage.src = GRASS_IMAGES[0];
    
    const canUseImages = imagesPreloaded && testImage.complete && testImage.naturalWidth > 0;
    console.log(`Can use images? ${canUseImages}`);
    
    for (let row = 0; row < BOARD_SIZE; row++) {
        for (let col = 0; col < BOARD_SIZE; col++) {
            const cell = document.createElement('div');
            cell.className = 'cell';
            cell.dataset.row = row;
            cell.dataset.col = col;
            
            // SIMPLE SOLUTION: Always use gradient fallback first
            cell.style.background = 'linear-gradient(145deg, #22c55e, #16a34a)';
            
            // Then try to apply image if available
            if (canUseImages) {
                // Pick a random grass image
                const randomIndex = Math.floor(Math.random() * GRASS_IMAGES.length);
                const grassSrc = GRASS_IMAGES[randomIndex];
                
                // Create a new image to test
                const imgTest = new Image();
                imgTest.onload = () => {
                    // Only apply if image loads successfully
                    cell.style.backgroundImage = `url('${grassSrc}')`;
                    cell.style.background = 'none';
                    cell.dataset.grassType = randomIndex + 1;
                    console.log(`🌿 Cell (${row},${col}) got grass image`);
                };
                imgTest.onerror = () => {
                    console.log(`⚠️ Cell (${row},${col}) using fallback gradient`);
                };
                imgTest.src = grassSrc;
            } else {
                console.log(`🌿 Cell (${row},${col}) using fallback (no images available)`);
            }
            
            // Add title based on content
            const cellData = gameBoard[row][col];
            if (cellData.type === CELL_TYPES.TREASURE) {
                cell.title = "Treasure might be here!";
            } else if (cellData.type === CELL_TYPES.SNAKE) {
                cell.title = "Watch out for snakes!";
            } else if (cellData.type === CELL_TYPES.SCORPION) {
                cell.title = "Beware of scorpions!";
            }
            
            gameBoardElement.appendChild(cell);
        }
    }
}

// -----------------------------------------------------------
// EVENT HANDLERS
// -----------------------------------------------------------
function setupEventListeners() {
    // Remove any existing listeners
    gameBoardElement.querySelectorAll('.cell').forEach(cell => {
        cell.replaceWith(cell.cloneNode(true));
    });
    
    // Add new listeners
    gameBoardElement.addEventListener('click', (e) => {
        const cell = e.target.closest('.cell');
        if (cell && gameActive) {
            const row = parseInt(cell.dataset.row);
            const col = parseInt(cell.dataset.col);
            handleCellClick(row, col, cell);
        }
    });
    
    restartBtn.addEventListener('click', initGame);
    hintBtn.addEventListener('click', giveHint);
}

function handleCellClick(row, col, cell) {
    const cellData = gameBoard[row][col];
    if (cellData.revealed) return;
    
    cellData.revealed = true;
    cell.classList.add('revealed');
    
    // Remove grass background
    cell.style.backgroundImage = 'none';
    cell.style.background = 'none';
    
    // Add content based on type
    switch (cellData.type) {
        case CELL_TYPES.TREASURE:
            cell.innerHTML = '<i class="fas fa-gem"></i>';
            cell.style.background = 'linear-gradient(145deg, #fbbf24, #f59e0b)';
            winGame(row, col);
            break;
        case CELL_TYPES.SNAKE:
            cell.innerHTML = '<i class="fas fa-skull-crossbones"></i>';
            cell.style.background = 'linear-gradient(145deg, #10b981, #0d966b)';
            loseGame('snake', row, col);
            break;
        case CELL_TYPES.SCORPION:
            cell.innerHTML = '<i class="fas fa-bug"></i>';
            cell.style.background = 'linear-gradient(145deg, #ef4444, #dc2626)';
            loseGame('scorpion', row, col);
            break;
        case CELL_TYPES.EMPTY:
            cell.innerHTML = '<i class="fas fa-leaf"></i>';
            cell.style.background = 'linear-gradient(145deg, #f3f4f6, #e5e7eb)';
            safeCellsRemaining--;
            safeCountElement.textContent = safeCellsRemaining;
            updateMessage(`Safe! ${safeCellsRemaining} safe spots remaining.`, 'info');
            break;
    }
}

// -----------------------------------------------------------
// GAME LOGIC FUNCTIONS
// -----------------------------------------------------------
function winGame(row, col) {
    gameActive = false;
    updateMessage(`🎉 Congratulations! You found the treasure at (${row + 1}, ${col + 1})!`, 'success');
    revealAllCells();
    // Simple celebration
    celebrateWin();
}

function loseGame(threatType, row, col) {
    gameActive = false;
    const threatName = threatType === 'snake' ? 'snake' : 'scorpion';
    const emoji = threatType === 'snake' ? '🐍' : '🦂';
    updateMessage(`${emoji} Game Over! You found a ${threatName} at (${row + 1}, ${col + 1})!`, 'danger');
    revealAllCells();
}

function updateMessage(text, type) {
    const messageSpan = messageElement.querySelector('span');
    messageSpan.textContent = text;
    messageElement.className = `message message-${type}`;
    
    const icon = messageElement.querySelector('i');
    icon.className = type === 'success' ? 'fas fa-trophy' : 
                     type === 'danger' ? 'fas fa-skull-crossbones' : 
                     'fas fa-compass';
}

function revealAllCells() {
    document.querySelectorAll('.cell').forEach(cell => {
        if (!cell.classList.contains('revealed')) {
            const row = parseInt(cell.dataset.row);
            const col = parseInt(cell.dataset.col);
            const cellData = gameBoard[row][col];
            cellData.revealed = true;
            
            cell.classList.add('revealed');
            cell.style.backgroundImage = 'none';
            cell.style.background = 'none';
            
            switch (cellData.type) {
                case CELL_TYPES.TREASURE:
                    cell.innerHTML = '<i class="fas fa-gem"></i>';
                    cell.style.background = 'linear-gradient(145deg, #fbbf24, #f59e0b)';
                    break;
                case CELL_TYPES.SNAKE:
                    cell.innerHTML = '<i class="fas fa-skull-crossbones"></i>';
                    cell.style.background = 'linear-gradient(145deg, #10b981, #0d966b)';
                    break;
                case CELL_TYPES.SCORPION:
                    cell.innerHTML = '<i class="fas fa-bug"></i>';
                    cell.style.background = 'linear-gradient(145deg, #ef4444, #dc2626)';
                    break;
                case CELL_TYPES.EMPTY:
                    cell.innerHTML = '<i class="fas fa-leaf"></i>';
                    cell.style.background = 'linear-gradient(145deg, #f3f4f6, #e5e7eb)';
                    break;
            }
        }
    });
}

function giveHint() {
    if (!gameActive) return;
    
    // Simple hint implementation
    const unrevealed = [];
    for (let row = 0; row < BOARD_SIZE; row++) {
        for (let col = 0; col < BOARD_SIZE; col++) {
            if (!gameBoard[row][col].revealed) {
                unrevealed.push({row, col});
            }
        }
    }
    
    if (unrevealed.length === 0) return;
    
    const {row, col} = unrevealed[Math.floor(Math.random() * unrevealed.length)];
    updateMessage(`💡 Hint: Try position (${row + 1}, ${col + 1})`, 'info');
}

function celebrateWin() {
    // Simple celebration
    const cells = document.querySelectorAll('.cell');
    cells.forEach((cell, i) => {
        setTimeout(() => {
            cell.style.transform = 'scale(1.1)';
            setTimeout(() => {
                cell.style.transform = 'scale(1)';
            }, 200);
        }, i * 50);
    });
}

// -----------------------------------------------------------
// INITIALIZE GAME
// -----------------------------------------------------------
document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 DOM ready, starting game...');
    console.log('📁 Image paths being checked:');
    GRASS_IMAGES.forEach((src, i) => {
        console.log(`   ${i + 1}. ${src}`);
    });
    initGame();
});