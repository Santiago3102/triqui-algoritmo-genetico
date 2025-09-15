/**
 * Clase principal para la lógica del juego Triqui
 */
class TicTacToeGame {
    constructor() {
        this.board = Array(9).fill('');
        this.currentPlayer = 'X'; // X = Humano, O = IA
        this.gameActive = true;
        this.stats = {
            humanWins: 0,
            humanLosses: 0,
            ties: 0,
            aiWins: 0,
            aiLosses: 0,
            aiTies: 0
        };
        
        // Inicializar algoritmo genético
        this.geneticAI = new GeneticAlgorithm();
        
        this.initializeEventListeners();
        this.loadStats();
        this.updateDisplay();
        this.updateGeneticDisplay();
    }

    /**
     * Inicializa los event listeners
     */
    initializeEventListeners() {
        const cells = document.querySelectorAll('.cell');
        cells.forEach((cell, index) => {
            cell.addEventListener('click', () => this.makeMove(index));
        });

        document.getElementById('newGameBtn').addEventListener('click', () => this.newGame());
        document.getElementById('resetStatsBtn').addEventListener('click', () => this.resetStats());
        document.getElementById('evolveBtn').addEventListener('click', () => this.evolveAI());
        document.getElementById('resetAIBtn').addEventListener('click', () => this.resetAI());
    }

    /**
     * Realiza un movimiento del jugador humano
     */
    makeMove(index) {
        if (!this.gameActive || this.board[index] !== '' || this.currentPlayer !== 'X') {
            return;
        }

        // Movimiento humano
        this.board[index] = 'X';
        this.updateDisplay();

        if (this.checkWinner()) {
            return;
        }

        if (this.checkTie()) {
            return;
        }

        // Cambiar a IA
        this.currentPlayer = 'O';
        document.getElementById('currentPlayerName').textContent = 'Computadora';

        // Movimiento de IA con ligero retraso para mejor UX
        setTimeout(() => {
            this.makeAIMove();
        }, 500);
    }

    /**
     * Realiza un movimiento de la IA
     */
    makeAIMove() {
        if (!this.gameActive || this.currentPlayer !== 'O') {
            return;
        }

        const move = this.geneticAI.getBestMove(this.board);
        if (move !== -1) {
            this.board[move] = 'O';
            this.updateDisplay();

            if (this.checkWinner()) {
                return;
            }

            if (this.checkTie()) {
                return;
            }

            // Cambiar de vuelta al humano
            this.currentPlayer = 'X';
            document.getElementById('currentPlayerName').textContent = 'CONTRE17';
        }
    }

    /**
     * Verifica si hay un ganador
     */
    checkWinner() {
        const winConditions = [
            [0, 1, 2], [3, 4, 5], [6, 7, 8], // filas
            [0, 3, 6], [1, 4, 7], [2, 5, 8], // columnas
            [0, 4, 8], [2, 4, 6] // diagonales
        ];

        for (let condition of winConditions) {
            const [a, b, c] = condition;
            if (this.board[a] && this.board[a] === this.board[b] && this.board[a] === this.board[c]) {
                this.gameActive = false;
                
                // Resaltar celdas ganadoras
                condition.forEach(index => {
                    document.querySelector(`[data-index="${index}"]`).classList.add('winner-cell');
                });

                if (this.board[a] === 'X') {
                    document.getElementById('gameStatus').textContent = '¡CONTRE17 Gana!';
                    document.getElementById('gameStatus').style.color = '#28a745';
                    this.stats.humanWins++;
                    this.stats.aiLosses++;
                    this.geneticAI.updateFitness('human-win');
                } else {
                    document.getElementById('gameStatus').textContent = '¡Computadora Gana!';
                    document.getElementById('gameStatus').style.color = '#dc3545';
                    this.stats.aiWins++;
                    this.stats.humanLosses++;
                    this.geneticAI.updateFitness('ai-win');
                }
                
                this.updateStats();
                this.updateGeneticDisplay();
                this.saveStats();
                return true;
            }
        }
        return false;
    }

    /**
     * Verifica si hay empate
     */
    checkTie() {
        if (this.board.every(cell => cell !== '')) {
            this.gameActive = false;
            document.getElementById('gameStatus').textContent = '¡Empate!';
            document.getElementById('gameStatus').style.color = '#ffc107';
            this.stats.ties++;
            this.stats.humanTies = this.stats.ties;
            this.stats.aiTies = this.stats.ties;
            this.geneticAI.updateFitness('tie');
            this.updateStats();
            this.updateGeneticDisplay();
            this.saveStats();
            return true;
        }
        return false;
    }

    /**
     * Actualiza la visualización del tablero
     */
    updateDisplay() {
        const cells = document.querySelectorAll('.cell');
        cells.forEach((cell, index) => {
            cell.innerHTML = '';
            cell.classList.remove('winner-cell');
            
            if (this.board[index] === 'X') {
                cell.innerHTML = '<span class="x-symbol">×</span>';
            } else if (this.board[index] === 'O') {
                cell.innerHTML = '<span class="o-symbol">○</span>';
            }
        });

        if (this.gameActive) {
            document.getElementById('gameStatus').textContent = 
                this.currentPlayer === 'X' ? '¡Haz tu jugada!' : 'Computadora pensando...';
            document.getElementById('gameStatus').style.color = '#333';
        }
    }

    /**
     * Actualiza las estadísticas en pantalla
     */
    updateStats() {
        document.getElementById('humanWins').textContent = this.stats.humanWins;
        document.getElementById('humanTies').textContent = this.stats.ties;
        document.getElementById('humanLosses').textContent = this.stats.humanLosses;
        document.getElementById('aiWins').textContent = this.stats.aiWins;
        document.getElementById('aiTies').textContent = this.stats.ties;
        document.getElementById('aiLosses').textContent = this.stats.aiLosses;
    }

    /**
     * Actualiza la información del algoritmo genético en pantalla
     */
    updateGeneticDisplay() {
        const stats = this.geneticAI.getStats();
        document.getElementById('generation').textContent = stats.generation;
        document.getElementById('population').textContent = stats.population;
        document.getElementById('fitness').textContent = stats.fitness.toFixed(3);
        document.getElementById('mutation').textContent = Math.round(stats.mutation * 100) + '%';
    }

    /**
     * Inicia un nuevo juego
     */
    newGame() {
        this.board = Array(9).fill('');
        this.currentPlayer = 'X';
        this.gameActive = true;
        document.getElementById('currentPlayerName').textContent = 'CONTRE17';
        document.getElementById('gameStatus').textContent = '¡Haz tu jugada!';
        document.getElementById('gameStatus').style.color = '#333';
        this.updateDisplay();
    }

    /**
     * Reinicia las estadísticas
     */
    resetStats() {
        this.stats = {
            humanWins: 0,
            humanLosses: 0,
            ties: 0,
            aiWins: 0,
            aiLosses: 0,
            aiTies: 0
        };
        this.updateStats();
        this.saveStats();
    }

    /**
     * Evoluciona la IA
     */
    evolveAI() {
        this.geneticAI.evolvePopulation();
        this.updateGeneticDisplay();
        
        // Mostrar mensaje temporal
        const originalText = document.getElementById('gameStatus').textContent;
        const originalColor = document.getElementById('gameStatus').style.color;
        document.getElementById('gameStatus').textContent = '¡IA Evolucionada!';
        document.getElementById('gameStatus').style.color = '#28a745';
        
        setTimeout(() => {
            document.getElementById('gameStatus').textContent = originalText;
            document.getElementById('gameStatus').style.color = originalColor;
        }, 2000);
    }

    /**
     * Reinicia la IA
     */
    resetAI() {
        this.geneticAI.reset();
        this.updateGeneticDisplay();
        
        // Mostrar mensaje temporal
        const originalText = document.getElementById('gameStatus').textContent;
        const originalColor = document.getElementById('gameStatus').style.color;
        document.getElementById('gameStatus').textContent = 'IA Reiniciada';
        document.getElementById('gameStatus').style.color = '#007bff';
        
        setTimeout(() => {
            document.getElementById('gameStatus').textContent = originalText;
            document.getElementById('gameStatus').style.color = originalColor;
        }, 2000);
    }

    /**
     * Guarda las estadísticas
     * En una aplicación real, esto guardaría en localStorage
     */
    saveStats() {
        // En una aplicación real, esto guardaría en localStorage
        // Pero evitamos localStorage en artifacts
        console.log('Estadísticas actualizadas:', this.stats);
    }

    /**
     * Carga las estadísticas
     * En una aplicación real, esto cargaría desde localStorage
     */
    loadStats() {
        // En una aplicación real, esto cargaría desde localStorage
        // Por ahora, comenzamos con estadísticas por defecto
        this.updateStats();
    }
}