        let board = ['', '', '', '', '', '', '', '', ''];
        let currentPlayer = 'X';
        let gameMode = 'player'; // 'player' or 'computer'
        let gameActive = true;
        let difficulty = 'medium';
        
        // Score tracking
        let scores = {
            X: 0,
            O: 0,
            draw: 0
        };

        const winningConditions = [
            [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
            [0, 3, 6], [1, 4, 7], [2, 5, 8], // columns
            [0, 4, 8], [2, 4, 6] // diagonals
        ];

        // Initialize game
        document.addEventListener('DOMContentLoaded', function() {
            const cells = document.querySelectorAll('.cell');
            const modeButtons = document.querySelectorAll('.mode-btn');
            const difficultySelect = document.getElementById('difficulty');
            
            cells.forEach(cell => {
                cell.addEventListener('click', handleCellClick);
            });
            
            modeButtons.forEach(btn => {
                btn.addEventListener('click', handleModeChange);
            });
            
            difficultySelect.addEventListener('change', function() {
                difficulty = this.value;
            });
        });

        function handleCellClick(e) {
            const index = parseInt(e.target.getAttribute('data-index'));
            
            if (board[index] !== '' || !gameActive) return;
            
            makeMove(index, currentPlayer);
            
            if (gameMode === 'computer' && gameActive && currentPlayer === 'O') {
                setTimeout(makeComputerMove, 500);
            }
        }

        function makeMove(index, player) {
            board[index] = player;
            const cell = document.querySelector(`[data-index="${index}"]`);
            cell.textContent = player;
            cell.classList.add('taken', player.toLowerCase());
            
            if (checkWinner()) {
                gameActive = false;
                highlightWinningCells();
                updateStatus(`Player ${player} wins! 🎉`);
                updateScore(player);
            } else if (board.every(cell => cell !== '')) {
                gameActive = false;
                updateStatus("It's a draw! 🤝");
                updateScore('draw');
            } else {
                currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
                updateStatus(`Player ${currentPlayer}'s turn`);
            }
        }

        function makeComputerMove() {
            if (!gameActive) return;
            
            let move;
            switch(difficulty) {
                case 'easy':
                    move = getRandomMove();
                    break;
                case 'medium':
                    move = Math.random() < 0.7 ? getBestMove() : getRandomMove();
                    break;
                case 'hard':
                    move = getBestMove();
                    break;
            }
            
            if (move !== -1) {
                makeMove(move, 'O');
            }
        }

        function getRandomMove() {
            const availableMoves = board.map((cell, index) => cell === '' ? index : null)
                                      .filter(val => val !== null);
            return availableMoves.length > 0 ? 
                   availableMoves[Math.floor(Math.random() * availableMoves.length)] : -1;
        }

        function getBestMove() {
            // First, try to win
            for (let i = 0; i < 9; i++) {
                if (board[i] === '') {
                    board[i] = 'O';
                    if (checkWinnerForPlayer('O')) {
                        board[i] = '';
                        return i;
                    }
                    board[i] = '';
                }
            }
            
            // Second, try to block player from winning
            for (let i = 0; i < 9; i++) {
                if (board[i] === '') {
                    board[i] = 'X';
                    if (checkWinnerForPlayer('X')) {
                        board[i] = '';
                        return i;
                    }
                    board[i] = '';
                }
            }
            
            // Third, take center if available
            if (board[4] === '') return 4;
            
            // Fourth, take corners
            const corners = [0, 2, 6, 8];
            const availableCorners = corners.filter(i => board[i] === '');
            if (availableCorners.length > 0) {
                return availableCorners[Math.floor(Math.random() * availableCorners.length)];
            }
            
            // Finally, take any available space
            return getRandomMove();
        }

        function checkWinner() {
            return winningConditions.some(condition => {
                const [a, b, c] = condition;
                return board[a] && board[a] === board[b] && board[a] === board[c];
            });
        }

        function checkWinnerForPlayer(player) {
            return winningConditions.some(condition => {
                const [a, b, c] = condition;
                return board[a] === player && board[b] === player && board[c] === player;
            });
        }

        function highlightWinningCells() {
            winningConditions.forEach(condition => {
                const [a, b, c] = condition;
                if (board[a] && board[a] === board[b] && board[a] === board[c]) {
                    document.querySelector(`[data-index="${a}"]`).classList.add('winning');
                    document.querySelector(`[data-index="${b}"]`).classList.add('winning');
                    document.querySelector(`[data-index="${c}"]`).classList.add('winning');
                }
            });
        }

        function updateStatus(message) {
            document.getElementById('status').textContent = message;
        }

        function updateScore(winner) {
            if (winner === 'draw') {
                scores.draw++;
                document.getElementById('scoreDraw').textContent = scores.draw;
            } else {
                scores[winner]++;
                document.getElementById(`score${winner}`).textContent = scores[winner];
            }
        }

        function handleModeChange(e) {
            // Update active button
            document.querySelectorAll('.mode-btn').forEach(btn => btn.classList.remove('active'));
            e.target.classList.add('active');
            
            // Update game mode
            gameMode = e.target.getAttribute('data-mode');
            
            // Show/hide difficulty select
            const difficultySelect = document.getElementById('difficulty');
            if (gameMode === 'computer') {
                difficultySelect.classList.add('show');
            } else {
                difficultySelect.classList.remove('show');
            }
            
            // Update labels
            const playerOLabel = document.getElementById('playerOLabel');
            playerOLabel.textContent = gameMode === 'computer' ? 'Computer' : 'Player O';
            
            // Reset game
            resetGame();
        }

        function resetGame() {
            board = ['', '', '', '', '', '', '', '', ''];
            currentPlayer = 'X';
            gameActive = true;
            
            const cells = document.querySelectorAll('.cell');
            cells.forEach(cell => {
                cell.textContent = '';
                cell.classList.remove('taken', 'x', 'o', 'winning');
            });
            
            updateStatus("Player X's turn");
        }

        // Add some visual flair on load
        window.addEventListener('load', function() {
            document.querySelector('.game-container').style.opacity = '0';
            document.querySelector('.game-container').style.transform = 'translateY(20px)';
            
            setTimeout(() => {
                document.querySelector('.game-container').style.transition = 'all 0.5s ease';
                document.querySelector('.game-container').style.opacity = '1';
                document.querySelector('.game-container').style.transform = 'translateY(0)';
            }, 100);
        });
    