// Game Variables
const cells = document.querySelectorAll('.cell');
const statusMessage = document.getElementById('statusMessage');
const resetBtn = document.getElementById('resetBtn');
const clearScoresBtn = document.getElementById('clearScoresBtn');
const modeToggle = document.getElementById('modeToggle');
const playerScoreDisplay = document.getElementById('playerScore');
const drawScoreDisplay = document.getElementById('drawScore');
const aiScoreDisplay = document.getElementById('aiScore');

let gameBoard = ['', '', '', '', '', '', '', '', ''];
let currentPlayer = 'X';
let gameActive = true;
let playerScore = localStorage.getItem('playerScore') || 0;
let aiScore = localStorage.getItem('aiScore') || 0;
let drawScore = localStorage.getItem('drawScore') || 0;
let difficulty = 'hard';

// Winning Combinations
const winningCombinations = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6]
];

// Initialize Game
function initGame() {
    updateScoreDisplay();
    renderBoard();
    cells.forEach(cell => cell.addEventListener('click', handleCellClick));
    resetBtn.addEventListener('click', resetGame);
    clearScoresBtn.addEventListener('click', clearScores);
    modeToggle.addEventListener('change', (e) => {
        difficulty = e.target.value;
    });
}

// Render Board
function renderBoard() {
    cells.forEach((cell, index) => {
        cell.textContent = gameBoard[index];
        cell.className = 'cell';
        if (gameBoard[index] === 'X') {
            cell.classList.add('x');
        } else if (gameBoard[index] === 'O') {
            cell.classList.add('o');
        }
        cell.disabled = gameBoard[index] !== '' || !gameActive;
    });
}

// Handle Cell Click
function handleCellClick(e) {
    const index = parseInt(e.target.dataset.index);

    if (gameBoard[index] !== '' || !gameActive) {
        return;
    }

    gameBoard[index] = 'X';
    renderBoard();

    if (checkWinner('X')) {
        statusMessage.textContent = '🎉 You Won!';
        gameActive = false;
        playerScore++;
        updateScoreDisplay();
        return;
    }

    if (checkDraw()) {
        statusMessage.textContent = "It's a Draw! Starting new game...";
        gameActive = false;
        drawScore++;
        updateScoreDisplay();
        setTimeout(resetGame, 2000);
        return;
    }

    currentPlayer = 'O';
    statusMessage.textContent = 'AI is thinking...';
    setTimeout(aiMove, 600);
}

// AI Move
function aiMove() {
    if (!gameActive) return;

    let bestMove;

    if (difficulty === 'easy') {
        bestMove = getRandomMove();
    } else {
        bestMove = getBestMove();
    }

    if (bestMove !== -1) {
        gameBoard[bestMove] = 'O';
        renderBoard();

        if (checkWinner('O')) {
            statusMessage.textContent = '🤖 AI Won!';
            gameActive = false;
            aiScore++;
            updateScoreDisplay();
            return;
        }

        if (checkDraw()) {
            statusMessage.textContent = "It's a Draw! Starting new game...";
            gameActive = false;
            drawScore++;
            updateScoreDisplay();
            setTimeout(resetGame, 2000);
            return;
        }
    }

    currentPlayer = 'X';
    statusMessage.textContent = 'Your Turn';
}

// Get Random Move (Easy Mode)
function getRandomMove() {
    const emptyMoves = gameBoard
        .map((cell, index) => (cell === '' ? index : null))
        .filter(val => val !== null);
    return emptyMoves[Math.floor(Math.random() * emptyMoves.length)];
}

// Get Best Move (Hard Mode - Minimax Algorithm)
function getBestMove() {
    let bestScore = -Infinity;
    let bestMove = -1;

    for (let i = 0; i < gameBoard.length; i++) {
        if (gameBoard[i] === '') {
            gameBoard[i] = 'O';
            let score = minimax(gameBoard, 0, false);
            gameBoard[i] = '';

            if (score > bestScore) {
                bestScore = score;
                bestMove = i;
            }
        }
    }

    return bestMove;
}

// Minimax Algorithm
function minimax(board, depth, isMaximizing) {
    const winner = checkWinnerForMinimax(board);

    if (winner === 'O') {
        return 10 - depth;
    } else if (winner === 'X') {
        return depth - 10;
    } else if (isBoardFull(board)) {
        return 0;
    }

    if (isMaximizing) {
        let bestScore = -Infinity;
        for (let i = 0; i < board.length; i++) {
            if (board[i] === '') {
                board[i] = 'O';
                let score = minimax(board, depth + 1, false);
                board[i] = '';
                bestScore = Math.max(score, bestScore);
            }
        }
        return bestScore;
    } else {
        let bestScore = Infinity;
        for (let i = 0; i < board.length; i++) {
            if (board[i] === '') {
                board[i] = 'X';
                let score = minimax(board, depth + 1, true);
                board[i] = '';
                bestScore = Math.min(score, bestScore);
            }
        }
        return bestScore;
    }
}

// Check Winner
function checkWinner(player) {
    return winningCombinations.some(combination =>
        combination.every(index => gameBoard[index] === player)
    );
}

// Check Winner for Minimax
function checkWinnerForMinimax(board) {
    for (let combination of winningCombinations) {
        if (
            board[combination[0]] === board[combination[1]] &&
            board[combination[1]] === board[combination[2]] &&
            board[combination[0]] !== ''
        ) {
            return board[combination[0]];
        }
    }
    return null;
}

// Check Draw
function checkDraw() {
    return gameBoard.every(cell => cell !== '');
}

// Check if Board is Full
function isBoardFull(board) {
    return board.every(cell => cell !== '');
}

// Update Score Display
function updateScoreDisplay() {
    playerScoreDisplay.textContent = playerScore;
    drawScoreDisplay.textContent = drawScore;
    aiScoreDisplay.textContent = aiScore;
    localStorage.setItem('playerScore', playerScore);
    localStorage.setItem('aiScore', aiScore);
    localStorage.setItem('drawScore', drawScore);
}

// Reset Game
function resetGame() {
    gameBoard = ['', '', '', '', '', '', '', '', ''];
    currentPlayer = 'X';
    gameActive = true;
    statusMessage.textContent = 'Your Turn';
    renderBoard();
}

// Clear Scores
function clearScores() {
    if (confirm('Are you sure you want to clear all scores?')) {
        playerScore = 0;
        aiScore = 0;
        drawScore = 0;
        localStorage.removeItem('playerScore');
        localStorage.removeItem('aiScore');
        localStorage.removeItem('drawScore');
        updateScoreDisplay();
        resetGame();
    }
}

// Start the Game
initGame();
