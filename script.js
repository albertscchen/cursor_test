class Game2048 {
    constructor() {
        this.grid = Array(4).fill().map(() => Array(4).fill(0));
        this.score = 0;
        this.bestScore = localStorage.getItem('2048-best-score') || 0;
        this.gameWon = false;
        this.gameOver = false;
        
        this.init();
    }
    
    init() {
        this.updateBestScore();
        this.addNewTile();
        this.addNewTile();
        this.updateDisplay();
        this.setupEventListeners();
    }
    
    setupEventListeners() {
        // Keyboard controls
        document.addEventListener('keydown', (e) => {
            if (this.gameOver) return;
            
            switch(e.key) {
                case 'ArrowUp':
                    e.preventDefault();
                    this.move('up');
                    break;
                case 'ArrowDown':
                    e.preventDefault();
                    this.move('down');
                    break;
                case 'ArrowLeft':
                    e.preventDefault();
                    this.move('left');
                    break;
                case 'ArrowRight':
                    e.preventDefault();
                    this.move('right');
                    break;
            }
        });
        
        // Touch/swipe controls
        let startX, startY, endX, endY;
        const gameContainer = document.querySelector('.game-container');
        
        gameContainer.addEventListener('touchstart', (e) => {
            startX = e.touches[0].clientX;
            startY = e.touches[0].clientY;
        });
        
        gameContainer.addEventListener('touchend', (e) => {
            if (this.gameOver) return;
            
            endX = e.changedTouches[0].clientX;
            endY = e.changedTouches[0].clientY;
            
            const deltaX = endX - startX;
            const deltaY = endY - startY;
            const minSwipeDistance = 30;
            
            if (Math.abs(deltaX) > Math.abs(deltaY)) {
                if (Math.abs(deltaX) > minSwipeDistance) {
                    if (deltaX > 0) {
                        this.move('right');
                    } else {
                        this.move('left');
                    }
                }
            } else {
                if (Math.abs(deltaY) > minSwipeDistance) {
                    if (deltaY > 0) {
                        this.move('down');
                    } else {
                        this.move('up');
                    }
                }
            }
        });
        
        // Button controls
        document.getElementById('new-game-btn').addEventListener('click', () => {
            this.newGame();
        });
        
        document.getElementById('try-again-btn').addEventListener('click', () => {
            this.hideGameOver();
            this.newGame();
        });
        
        document.getElementById('keep-playing-btn').addEventListener('click', () => {
            this.hideWin();
        });
        
        document.getElementById('new-game-win-btn').addEventListener('click', () => {
            this.hideWin();
            this.newGame();
        });
    }
    
    move(direction) {
        const oldGrid = JSON.stringify(this.grid);
        let moved = false;
        
        switch(direction) {
            case 'up':
                moved = this.moveUp();
                break;
            case 'down':
                moved = this.moveDown();
                break;
            case 'left':
                moved = this.moveLeft();
                break;
            case 'right':
                moved = this.moveRight();
                break;
        }
        
        if (moved) {
            this.addNewTile();
            this.updateDisplay();
            
            if (this.checkWin() && !this.gameWon) {
                this.showWin();
            }
            
            if (this.checkGameOver()) {
                this.showGameOver();
            }
        }
    }
    
    moveLeft() {
        let moved = false;
        for (let row = 0; row < 4; row++) {
            const newRow = this.grid[row].filter(cell => cell !== 0);
            for (let i = 0; i < newRow.length - 1; i++) {
                if (newRow[i] === newRow[i + 1]) {
                    newRow[i] *= 2;
                    this.score += newRow[i];
                    newRow.splice(i + 1, 1);
                    moved = true;
                }
            }
            while (newRow.length < 4) {
                newRow.push(0);
            }
            if (JSON.stringify(this.grid[row]) !== JSON.stringify(newRow)) {
                moved = true;
            }
            this.grid[row] = newRow;
        }
        return moved;
    }
    
    moveRight() {
        let moved = false;
        for (let row = 0; row < 4; row++) {
            const newRow = this.grid[row].filter(cell => cell !== 0);
            for (let i = newRow.length - 1; i > 0; i--) {
                if (newRow[i] === newRow[i - 1]) {
                    newRow[i] *= 2;
                    this.score += newRow[i];
                    newRow.splice(i - 1, 1);
                    moved = true;
                }
            }
            while (newRow.length < 4) {
                newRow.unshift(0);
            }
            if (JSON.stringify(this.grid[row]) !== JSON.stringify(newRow)) {
                moved = true;
            }
            this.grid[row] = newRow;
        }
        return moved;
    }
    
    moveUp() {
        let moved = false;
        for (let col = 0; col < 4; col++) {
            let newCol = [];
            for (let row = 0; row < 4; row++) {
                if (this.grid[row][col] !== 0) {
                    newCol.push(this.grid[row][col]);
                }
            }
            for (let i = 0; i < newCol.length - 1; i++) {
                if (newCol[i] === newCol[i + 1]) {
                    newCol[i] *= 2;
                    this.score += newCol[i];
                    newCol.splice(i + 1, 1);
                    moved = true;
                }
            }
            while (newCol.length < 4) {
                newCol.push(0);
            }
            for (let row = 0; row < 4; row++) {
                if (this.grid[row][col] !== newCol[row]) {
                    moved = true;
                }
                this.grid[row][col] = newCol[row];
            }
        }
        return moved;
    }
    
    moveDown() {
        let moved = false;
        for (let col = 0; col < 4; col++) {
            let newCol = [];
            for (let row = 0; row < 4; row++) {
                if (this.grid[row][col] !== 0) {
                    newCol.push(this.grid[row][col]);
                }
            }
            for (let i = newCol.length - 1; i > 0; i--) {
                if (newCol[i] === newCol[i - 1]) {
                    newCol[i] *= 2;
                    this.score += newCol[i];
                    newCol.splice(i - 1, 1);
                    moved = true;
                }
            }
            while (newCol.length < 4) {
                newCol.unshift(0);
            }
            for (let row = 0; row < 4; row++) {
                if (this.grid[row][col] !== newCol[row]) {
                    moved = true;
                }
                this.grid[row][col] = newCol[row];
            }
        }
        return moved;
    }
    
    addNewTile() {
        const emptyCells = [];
        for (let row = 0; row < 4; row++) {
            for (let col = 0; col < 4; col++) {
                if (this.grid[row][col] === 0) {
                    emptyCells.push({row, col});
                }
            }
        }
        
        if (emptyCells.length > 0) {
            const randomCell = emptyCells[Math.floor(Math.random() * emptyCells.length)];
            this.grid[randomCell.row][randomCell.col] = Math.random() < 0.9 ? 2 : 4;
        }
    }
    
    updateDisplay() {
        // Clear existing tiles
        document.querySelectorAll('.tile').forEach(tile => tile.remove());
        
        // Update score
        document.getElementById('score').textContent = this.score;
        
        // Update best score if needed
        if (this.score > this.bestScore) {
            this.bestScore = this.score;
            localStorage.setItem('2048-best-score', this.bestScore);
            this.updateBestScore();
        }
        
        // Create tiles for each cell
        for (let row = 0; row < 4; row++) {
            for (let col = 0; col < 4; col++) {
                const value = this.grid[row][col];
                if (value !== 0) {
                    const cell = document.querySelector(`[data-row="${row}"][data-col="${col}"]`);
                    const tile = document.createElement('div');
                    tile.className = `tile tile-${value}`;
                    tile.textContent = value;
                    cell.appendChild(tile);
                }
            }
        }
    }
    
    updateBestScore() {
        document.getElementById('best-score').textContent = this.bestScore;
    }
    
    checkWin() {
        for (let row = 0; row < 4; row++) {
            for (let col = 0; col < 4; col++) {
                if (this.grid[row][col] === 2048) {
                    return true;
                }
            }
        }
        return false;
    }
    
    checkGameOver() {
        // Check if there are empty cells
        for (let row = 0; row < 4; row++) {
            for (let col = 0; col < 4; col++) {
                if (this.grid[row][col] === 0) {
                    return false;
                }
            }
        }
        
        // Check if any merges are possible
        for (let row = 0; row < 4; row++) {
            for (let col = 0; col < 4; col++) {
                const current = this.grid[row][col];
                if (col < 3 && this.grid[row][col + 1] === current) return false;
                if (row < 3 && this.grid[row + 1][col] === current) return false;
            }
        }
        
        return true;
    }
    
    showWin() {
        this.gameWon = true;
        document.getElementById('win').classList.remove('hidden');
    }
    
    hideWin() {
        document.getElementById('win').classList.add('hidden');
    }
    
    showGameOver() {
        this.gameOver = true;
        document.getElementById('final-score').textContent = this.score;
        document.getElementById('game-over').classList.remove('hidden');
    }
    
    hideGameOver() {
        document.getElementById('game-over').classList.add('hidden');
    }
    
    newGame() {
        this.grid = Array(4).fill().map(() => Array(4).fill(0));
        this.score = 0;
        this.gameWon = false;
        this.gameOver = false;
        this.addNewTile();
        this.addNewTile();
        this.updateDisplay();
        this.hideGameOver();
        this.hideWin();
    }
}

// Initialize the game when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new Game2048();
});