const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const app = express();
const server = http.createServer(app);
require('dotenv').config(); 

const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173", 
    methods: ["GET", "POST"]
  }
});

const PORT = process.env.PORT || 3001;

// --- Imports (Assumes shared logic files are in the sibling 'shared' directory)
const { initializeBoard } = require('../shared/board');
const { createDeck, shuffleDeck, dealHands } = require('../shared/cards');
const { 
    validateMove, 
    processPlayerMove, 
    advanceTurn,
    checkForSequence
} = require('../shared/gameLogic');

// Game State Definition (Single Global Instance for 1v1)
const GAME_ID = 'Single_Game';
let gameState = {
    id: GAME_ID,
    players: [], 
    board: 'INITIAL_BOARD_STATE', 
    status: 'WAITING', 
    turn: null, 
    teams: { red: null, blue: null }, 
    deck: [],
    sequences: { red: 0, blue: 0 }
};

// Asset Preparation Logic
const prepareGameAssets = () => {
    const fullDeck = createDeck();
    let shuffledDeck = shuffleDeck(fullDeck);
    const { handRed, handBlue, remainingDeck } = dealHands(shuffledDeck);

    return {
        board: initializeBoard(),
        deck: remainingDeck,
        hands: { red: handRed, blue: handBlue },
        sequences: { red: 0, blue: 0 }
    };
};

// Player Assignment and Game Start Logic
const assignPlayerToSlot = (socketId) => {
    // Assign Red Player
    if (!gameState.teams.red){
        gameState.teams.red = socketId;
        gameState.players.push({id: socketId, team: 'red', cards: []});
        return 'red';
    } 
    // Assign Blue Player (Triggers Game Start)
    else if (!gameState.teams.blue){
        gameState.teams.blue = socketId;
        gameState.players.push({id: socketId, team: 'blue', cards: []});
        
        const gameAssets = prepareGameAssets();

        // Load the new assets into the global state
        gameState.board = gameAssets.board;
        gameState.deck = gameAssets.deck;
        gameState.sequences = gameAssets.sequences;

        // Distribute the starting hands
        gameState.players.find (p => p.team === 'red').cards = gameAssets.hands.red;
        gameState.players.find (p => p.team === 'blue').cards = gameAssets.hands.blue;

        // Set the final status and starting turn
        gameState.status = 'IN_PLAY';
        gameState.turn = gameState.teams.red; // Red starts
        return 'blue';
    }
    return null; // Game is full (spectator)
}


// --- Socket.io Connection Handler ---

io.on('connection', (socket) => {
    console.log(`User Connected: ${socket.id}`);

    // Handler 1: Client joins the game
    socket.on('join_game', () => {
        const teamAssigned = assignPlayerToSlot(socket.id);
        
        if (teamAssigned) {
            socket.emit('player_assigned', {team: teamAssigned, gameState: gameState});
            io.emit('game_state_update', gameState);
            console.log(`Player ${socket.id} assigned to team ${teamAssigned}. Status ${gameState.status}`);
        } else {
            socket.emit(`game_full`, `Game is currently full (2 Players).`)
        }
    });

    // Handler 2: Client attempts to place a token

    socket.on('place_token', (data) => {
        const { cardCode, x, y, cardId } = data;
        const playerId = socket.id;
        const playerTeam = gameState.players.find(p => p.id === playerId).team;

        // 1. Turn Check
        if (playerId !== gameState.turn) {
            socket.emit('move_error', 'It is not your turn.');
            return;
        }

        // 2. Full Validation via shared logic
        const validationResult = validateMove(gameState, playerId, cardCode, x, y);

        if (validationResult.valid) {
            // 3. Update the Game State
            processPlayerMove(gameState, playerId, cardId, x, y, validationResult.action, playerTeam);

            // 4. Check for Win
            const isGameOver = checkForSequence(gameState, playerTeam, x, y);

            if (isGameOver) {
                gameState.status = 'FINISHED';
                io.emit('game_over', { winner: playerId, gameState: gameState });
            } else {
                // 5. Advance the turn
                advanceTurn(gameState, playerId);
            }

            // Broadcast the new state
            io.emit('game_state_update', gameState);

        } else {
            socket.emit('move_error', validationResult.message);
        }
    });

    // Handler 3: Disconnection Logic

    socket.on('disconnect', () => {
        const team = gameState.teams.red === socket.id ? 'red':
                    gameState.teams.blue === socket.id ? 'blue':
                    null;
        if (team){
            gameState.teams[team] = null;
            gameState.players = gameState.players.filter(p => p.id !== socket.id);
            gameState.status = 'WAITING';
            gameState.turn = null;
            
            // Broadcast the reset state
            io.emit('game_state_update', gameState); 
            
            console.log (`Player ${socket.id} (${team}) disconnected. Game reset to WAITING.`);
        } else {
            console.log (`Spectator ${socket.id} disconnected.`);
        }
    });
});

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});