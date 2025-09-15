/**
 * Archivo principal de inicialización del juego
 * Inicializa el juego cuando la página se carga completamente
 */

let game;

/**
 * Inicializa el juego cuando el DOM está listo
 */
document.addEventListener('DOMContentLoaded', function() {
    try {
        // Crear instancia del juego
        game = new TicTacToeGame();
        
        console.log('🎮 Juego de Triqui con Algoritmo Genético iniciado');
        console.log('👨‍💻 Desarrollado por Contre17');
        console.log('🧬 IA con Algoritmo Genético activa');
        
        // Agregar evento para prevenir la selección de texto en toda la aplicación
        document.onselectstart = function() {
            return false;
        };
        
        document.onmousedown = function() {
            return false;
        };
        
        // Prevenir el menú contextual del click derecho en las celdas
        const cells = document.querySelectorAll('.cell');
        cells.forEach(cell => {
            cell.addEventListener('contextmenu', function(e) {
                e.preventDefault();
                return false;
            });
        });
        
    } catch (error) {
        console.error('❌ Error al inicializar el juego:', error);
        
        // Mostrar error en la interfaz
        const gameStatus = document.getElementById('gameStatus');
        if (gameStatus) {
            gameStatus.textContent = 'Error al cargar el juego';
            gameStatus.style.color = '#dc3545';
        }
    }
});

/**
 * Manejo de errores globales
 */
window.addEventListener('error', function(e) {
    console.error('❌ Error global:', e.error);
});

/**
 * Funciones de utilidad para desarrollo y debugging
 */
const GameUtils = {
    /**
     * Obtiene el estado actual del juego
     */
    getGameState: function() {
        if (!game) return null;
        
        return {
            board: game.board,
            currentPlayer: game.currentPlayer,
            gameActive: game.gameActive,
            stats: game.stats,
            geneticStats: game.geneticAI.getStats()
        };
    },
    
    /**
     * Muestra información del algoritmo genético
     */
    showGeneticInfo: function() {
        if (!game) return;
        
        const stats = game.geneticAI.getStats();
        console.log('🧬 Información del Algoritmo Genético:');
        console.log(`   📊 Generación: ${stats.generation}`);
        console.log(`   👥 Población: ${stats.population}`);
        console.log(`   💪 Fitness: ${stats.fitness.toFixed(3)}`);
        console.log(`   🧬 Tasa de Mutación: ${(stats.mutation * 100).toFixed(1)}%`);
    },
    
    /**
     * Simula múltiples juegos para entrenar la IA
     */
    trainAI: function(games = 10) {
        if (!game) return;
        
        console.log(`🏋️ Iniciando entrenamiento de IA (${games} juegos)...`);
        
        for (let i = 0; i < games; i++) {
            // Simular juego rápido
            game.newGame();
            
            // Jugar hasta que termine el juego
            while (game.gameActive) {
                const availableMoves = game.board
                    .map((cell, index) => cell === '' ? index : null)
                    .filter(index => index !== null);
                
                if (availableMoves.length === 0) break;
                
                if (game.currentPlayer === 'X') {
                    // Movimiento humano aleatorio para entrenamiento
                    const randomMove = availableMoves[Math.floor(Math.random() * availableMoves.length)];
                    game.board[randomMove] = 'X';
                } else {
                    // Movimiento de IA
                    const aiMove = game.geneticAI.getBestMove(game.board);
                    if (aiMove !== -1) {
                        game.board[aiMove] = 'O';
                    }
                }
                
                game.currentPlayer = game.currentPlayer === 'X' ? 'O' : 'X';
                
                // Verificar ganador o empate
                if (!game.checkWinner() && !game.checkTie()) {
                    continue;
                } else {
                    break;
                }
            }
            
            // Evolucionar cada cierto número de juegos
            if ((i + 1) % 5 === 0) {
                game.geneticAI.evolvePopulation();
            }
        }
        
        game.newGame();
        game.updateDisplay();
        game.updateGeneticDisplay();
        
        console.log('✅ Entrenamiento completado');
        this.showGeneticInfo();
    }
};

// Hacer GameUtils disponible globalmente para debugging
window.GameUtils = GameUtils;