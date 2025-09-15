/**
 * Clase para manejar el Algoritmo Genético de la IA
 */
class GeneticAlgorithm {
    constructor(populationSize = 50, mutationRate = 0.05) {
        this.population = [];
        this.populationSize = populationSize;
        this.generation = 1;
        this.mutationRate = mutationRate;
        this.currentFitness = 0.75;
        
        this.initializePopulation();
    }

    /**
     * Inicializa la población con individuos aleatorios
     */
    initializePopulation() {
        this.population = [];
        for (let i = 0; i < this.populationSize; i++) {
            // Cada individuo es una estrategia representada como pesos para diferentes movimientos
            const individual = {
                weights: Array(9).fill(0).map(() => Math.random()),
                winWeight: Math.random(),
                blockWeight: Math.random(),
                centerWeight: Math.random(),
                cornerWeight: Math.random(),
                fitness: 0,
                games: 0
            };
            this.population.push(individual);
        }
    }

    /**
     * Evalúa el tablero y determina el tipo de movimiento
     */
    evaluateBoard(board, player) {
        const opponent = player === 'X' ? 'O' : 'X';
        const winConditions = [
            [0, 1, 2], [3, 4, 5], [6, 7, 8], // filas
            [0, 3, 6], [1, 4, 7], [2, 5, 8], // columnas
            [0, 4, 8], [2, 4, 6] // diagonales
        ];

        // Verificar movimiento ganador inmediato
        for (let condition of winConditions) {
            const [a, b, c] = condition;
            const line = [board[a], board[b], board[c]];
            const playerCount = line.filter(cell => cell === player).length;
            const emptyCount = line.filter(cell => cell === '').length;
            
            if (playerCount === 2 && emptyCount === 1) {
                return { type: 'win', position: condition.find(pos => board[pos] === '') };
            }
        }

        // Verificar bloqueo del oponente
        for (let condition of winConditions) {
            const [a, b, c] = condition;
            const line = [board[a], board[b], board[c]];
            const opponentCount = line.filter(cell => cell === opponent).length;
            const emptyCount = line.filter(cell => cell === '').length;
            
            if (opponentCount === 2 && emptyCount === 1) {
                return { type: 'block', position: condition.find(pos => board[pos] === '') };
            }
        }

        return { type: 'normal', position: -1 };
    }

    /**
     * Obtiene el mejor movimiento basado en el individuo más apto
     */
    getBestMove(board) {
        // Usar el mejor individuo de la población actual
        const bestIndividual = this.population.reduce((best, current) => 
            current.fitness > best.fitness ? current : best
        );

        const evaluation = this.evaluateBoard(board, 'O');
        
        // Si hay un movimiento ganador o de bloqueo, priorizarlo
        if (evaluation.type === 'win') {
            return evaluation.position;
        }
        if (evaluation.type === 'block' && Math.random() < bestIndividual.blockWeight) {
            return evaluation.position;
        }

        // Calcular puntuaciones ponderadas para posiciones disponibles
        const availableMoves = [];
        for (let i = 0; i < 9; i++) {
            if (board[i] === '') {
                let score = bestIndividual.weights[i];
                
                // Bonus para el centro
                if (i === 4) score += bestIndividual.centerWeight;
                
                // Bonus para las esquinas
                if ([0, 2, 6, 8].includes(i)) score += bestIndividual.cornerWeight;
                
                availableMoves.push({ position: i, score });
            }
        }

        // Seleccionar movimiento basado en probabilidad ponderada
        availableMoves.sort((a, b) => b.score - a.score);
        
        // Agregar algo de aleatoriedad para hacer la IA menos predecible
        const randomFactor = Math.random();
        if (randomFactor < 0.1) {
            // 10% de posibilidad de movimiento aleatorio
            return availableMoves[Math.floor(Math.random() * availableMoves.length)].position;
        } else if (randomFactor < 0.3) {
            // 20% de posibilidad del segundo mejor movimiento
            return availableMoves.length > 1 ? availableMoves[1].position : availableMoves[0].position;
        } else {
            // 70% de posibilidad del mejor movimiento
            return availableMoves[0].position;
        }
    }

    /**
     * Actualiza el fitness del mejor individuo basado en el resultado
     */
    updateFitness(result) {
        const bestIndividual = this.population.reduce((best, current) => 
            current.fitness > best.fitness ? current : best
        );

        bestIndividual.games++;
        
        if (result === 'ai-win') {
            bestIndividual.fitness = (bestIndividual.fitness * (bestIndividual.games - 1) + 1.0) / bestIndividual.games;
        } else if (result === 'tie') {
            bestIndividual.fitness = (bestIndividual.fitness * (bestIndividual.games - 1) + 0.5) / bestIndividual.games;
        } else {
            bestIndividual.fitness = (bestIndividual.fitness * (bestIndividual.games - 1) + 0.0) / bestIndividual.games;
        }

        this.currentFitness = bestIndividual.fitness;
    }

    /**
     * Evoluciona la población a la siguiente generación
     */
    evolvePopulation() {
        // Ordenar población por fitness
        this.population.sort((a, b) => b.fitness - a.fitness);
        
        // Mantener el 25% superior como padres
        const parents = this.population.slice(0, Math.floor(this.populationSize * 0.25));
        const newPopulation = [...parents];

        // Crear descendencia a través de crossover y mutación
        while (newPopulation.length < this.populationSize) {
            const parent1 = parents[Math.floor(Math.random() * parents.length)];
            const parent2 = parents[Math.floor(Math.random() * parents.length)];
            
            const child = this.crossover(parent1, parent2);
            this.mutate(child);
            newPopulation.push(child);
        }

        this.population = newPopulation;
        this.generation++;
    }

    /**
     * Realiza crossover entre dos padres para crear un hijo
     */
    crossover(parent1, parent2) {
        const child = {
            weights: [],
            winWeight: 0,
            blockWeight: 0,
            centerWeight: 0,
            cornerWeight: 0,
            fitness: 0,
            games: 0
        };

        // Crossover de punto único para los pesos
        const crossoverPoint = Math.floor(Math.random() * 9);
        for (let i = 0; i < 9; i++) {
            child.weights[i] = i < crossoverPoint ? parent1.weights[i] : parent2.weights[i];
        }

        // Promedio de otras propiedades
        child.winWeight = (parent1.winWeight + parent2.winWeight) / 2;
        child.blockWeight = (parent1.blockWeight + parent2.blockWeight) / 2;
        child.centerWeight = (parent1.centerWeight + parent2.centerWeight) / 2;
        child.cornerWeight = (parent1.cornerWeight + parent2.cornerWeight) / 2;

        return child;
    }

    /**
     * Aplica mutación a un individuo
     */
    mutate(individual) {
        // Mutar pesos
        for (let i = 0; i < individual.weights.length; i++) {
            if (Math.random() < this.mutationRate) {
                individual.weights[i] += (Math.random() - 0.5) * 0.2;
                individual.weights[i] = Math.max(0, Math.min(1, individual.weights[i]));
            }
        }

        // Mutar otras propiedades
        if (Math.random() < this.mutationRate) {
            individual.winWeight += (Math.random() - 0.5) * 0.2;
            individual.winWeight = Math.max(0, Math.min(1, individual.winWeight));
        }

        if (Math.random() < this.mutationRate) {
            individual.blockWeight += (Math.random() - 0.5) * 0.2;
            individual.blockWeight = Math.max(0, Math.min(1, individual.blockWeight));
        }

        if (Math.random() < this.mutationRate) {
            individual.centerWeight += (Math.random() - 0.5) * 0.2;
            individual.centerWeight = Math.max(0, Math.min(1, individual.centerWeight));
        }

        if (Math.random() < this.mutationRate) {
            individual.cornerWeight += (Math.random() - 0.5) * 0.2;
            individual.cornerWeight = Math.max(0, Math.min(1, individual.cornerWeight));
        }
    }

    /**
     * Reinicia el algoritmo genético
     */
    reset() {
        this.initializePopulation();
        this.generation = 1;
        this.currentFitness = 0.75;
    }

    /**
     * Obtiene las estadísticas actuales del algoritmo genético
     */
    getStats() {
        return {
            generation: this.generation,
            population: this.populationSize,
            fitness: this.currentFitness,
            mutation: this.mutationRate
        };
    }
}