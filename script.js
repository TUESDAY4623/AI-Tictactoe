// Game State
class TicTacToeGame {
    constructor() {
        this.board = Array(9).fill('');
        this.currentPlayer = 'X'; // Human player
        this.aiPlayer = 'O';
        this.gameActive = true;
        this.scores = { player: 0, ai: 0 };
        this.moveCount = 0;
        this.gamesPlayed = 0;
        this.difficulty = 'hard';
        this.soundEnabled = true;
        this.winningCombinations = [
            [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
            [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columns
            [0, 4, 8], [2, 4, 6] // Diagonals
        ];

        this.initializeGame();
    }

    initializeGame() {
        this.setupThemeAndSound();
        this.setupEventListeners();
        this.updateDisplay();
        this.addSoundEffects();
    }

    setupThemeAndSound() {
        const themeBtn = document.getElementById('theme-btn');
        const soundBtn = document.getElementById('sound-btn');

        // Load saved theme
        let currentTheme = localStorage.getItem('tictactoe_theme') || 'dark';
        document.documentElement.setAttribute('data-theme', currentTheme);

        themeBtn.addEventListener('click', () => {
            currentTheme = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
            document.documentElement.setAttribute('data-theme', currentTheme);
            localStorage.setItem('tictactoe_theme', currentTheme);
        });

        // Sound toggle
        soundBtn.addEventListener('click', () => {
            this.soundEnabled = !this.soundEnabled;
            const volUp = soundBtn.querySelector('.fa-volume-up');
            const volMute = soundBtn.querySelector('.fa-volume-mute');
            volUp.style.display = this.soundEnabled ? 'inline-block' : 'none';
            volMute.style.display = this.soundEnabled ? 'none' : 'inline-block';
            soundBtn.style.opacity = this.soundEnabled ? '1' : '0.5';
        });
    }

    setupEventListeners() {
        // Board cells
        const cells = document.querySelectorAll('.cell');
        cells.forEach(cell => {
            cell.addEventListener('click', (e) => {
                const index = parseInt(e.target.dataset.index);
                this.makeMove(index);
            });
        });

        // Buttons
        document.getElementById('new-game-btn').addEventListener('click', () => {
            this.newGame();
        });

        document.getElementById('reset-scores-btn').addEventListener('click', () => {
            this.resetScores();
        });

        document.getElementById('play-again-btn').addEventListener('click', () => {
            this.closeModal();
            this.newGame();
        });

        // Difficulty selector
        document.getElementById('difficulty').addEventListener('change', (e) => {
            this.difficulty = e.target.value;
            this.updateStatus();
        });

        // Modal close on outside click
        document.getElementById('victory-modal').addEventListener('click', (e) => {
            if (e.target.id === 'victory-modal') {
                this.closeModal();
            }
        });
    }

    makeMove(index) {
        if (!this.gameActive || this.board[index] !== '') return;

        // Human move
        this.board[index] = this.currentPlayer;
        this.moveCount++;
        this.updateCell(index, this.currentPlayer);
        this.playSound('move');

        if (this.checkWinner()) {
            this.handleGameEnd('player');
            return;
        }

        if (this.isBoardFull()) {
            this.handleGameEnd('draw');
            return;
        }

        // Switch to AI turn
        this.currentPlayer = this.aiPlayer;
        this.updateStatus();

        // Add delay for better UX
        setTimeout(() => {
            this.makeAIMove();
        }, 500);
    }

    makeAIMove() {
        if (!this.gameActive) return;

        let aiMove;

        switch (this.difficulty) {
            case 'easy':
                aiMove = this.getRandomMove();
                break;
            case 'medium':
                aiMove = Math.random() < 0.7 ? this.getBestMove() : this.getRandomMove();
                break;
            case 'hard':
            default:
                aiMove = this.getBestMove();
                break;
        }

        if (aiMove !== -1) {
            this.board[aiMove] = this.aiPlayer;
            this.moveCount++;
            this.updateCell(aiMove, this.aiPlayer);
            this.playSound('move');

            if (this.checkWinner()) {
                this.handleGameEnd('ai');
                return;
            }

            if (this.isBoardFull()) {
                this.handleGameEnd('draw');
                return;
            }

            // Switch back to human turn
            this.currentPlayer = 'X';
            this.updateStatus();
        }
    }

    getBestMove() {
        let bestScore = -Infinity;
        let bestMove = -1;
        const availableMoves = this.getAvailableMoves();

        for (let move of availableMoves) {
            this.board[move] = this.aiPlayer;
            const score = this.minimax(this.board, 0, false, -Infinity, Infinity);
            this.board[move] = '';

            if (score > bestScore) {
                bestScore = score;
                bestMove = move;
            }
        }

        return bestMove;
    }

    minimax(board, depth, isMaximizing, alpha, beta) {
        // Terminal conditions
        if (this.checkWinnerForAI(board, this.aiPlayer)) {
            return 10 - depth;
        }
        if (this.checkWinnerForAI(board, 'X')) {
            return depth - 10;
        }
        if (this.isBoardFullForAI(board)) {
            return 0;
        }

        const availableMoves = this.getAvailableMovesForAI(board);

        if (isMaximizing) {
            let maxScore = -Infinity;
            for (let move of availableMoves) {
                board[move] = this.aiPlayer;
                const score = this.minimax(board, depth + 1, false, alpha, beta);
                board[move] = '';
                maxScore = Math.max(maxScore, score);
                alpha = Math.max(alpha, score);
                if (beta <= alpha) break; // Alpha-Beta pruning
            }
            return maxScore;
        } else {
            let minScore = Infinity;
            for (let move of availableMoves) {
                board[move] = 'X';
                const score = this.minimax(board, depth + 1, true, alpha, beta);
                board[move] = '';
                minScore = Math.min(minScore, score);
                beta = Math.min(beta, score);
                if (beta <= alpha) break; // Alpha-Beta pruning
            }
            return minScore;
        }
    }

    getRandomMove() {
        const availableMoves = this.getAvailableMoves();
        return availableMoves.length > 0 ? availableMoves[Math.floor(Math.random() * availableMoves.length)] : -1;
    }

    getAvailableMoves() {
        return this.board.map((cell, index) => cell === '' ? index : -1).filter(index => index !== -1);
    }

    getAvailableMovesForAI(board) {
        return board.map((cell, index) => cell === '' ? index : -1).filter(index => index !== -1);
    }

    checkWinner() {
        for (let combination of this.winningCombinations) {
            const [a, b, c] = combination;
            if (this.board[a] && this.board[a] === this.board[b] && this.board[a] === this.board[c]) {
                this.highlightWinningCells(combination);
                return true;
            }
        }
        return false;
    }

    checkWinnerForAI(board, player) {
        for (let combination of this.winningCombinations) {
            const [a, b, c] = combination;
            if (board[a] === player && board[b] === player && board[c] === playe
