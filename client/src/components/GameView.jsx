import React, { useState } from 'react';
import Board from './Board'; 
import Hand from './Hand'; 
import { socket } from '../socket'; 

// Main container component that manages local UI state (selected card) and server interaction
function GameView({ gameState, myTeam, playerId, moveError }) { 
    // Local state to hold the card object the user has selected from their hand
    const [selectedCard, setSelectedCard] = useState(null); 

    // Derives the player's current hand array from the global gameState
    const myPlayerData = gameState.players.find(p => p.id === playerId);
    const myHand = myPlayerData ? myPlayerData.cards : [];

    // Derives turn status
    const currentTurnId = gameState.turn;
    const isMyTurn = currentTurnId === playerId;


    // Function executed when a BoardSquare is clicked
    const handleBoardClick = (x, y) => {
        // 1. Check if the move is allowed (Is it my turn AND have I selected a card?)
        if (isMyTurn && selectedCard) {
            
            // Constructs the standardized card code (e.g., 'AC')
            const cardCode = selectedCard.rank + selectedCard.suitCode; 

            // 2. Emits the move data to the server
            socket.emit('place_token', {
                cardCode: cardCode, 
                x: x,
                y: y,
                cardId: selectedCard.id // Used by server to discard the correct card
            });
            
            // 3. Resets local UI state after the move is sent
            setSelectedCard(null); 
        } else if (!selectedCard) {
            console.log("Move Blocked: Please select a card from your hand first.");
        } else {
            console.log("Move Blocked: It is not your turn.");
        }
    };

    return (
        <div className="game-container">
            {/* Header and Status Displays */}
            <h1 className="game-title">1v1 Sequence Game</h1>
            <h2>Room ID: {gameState.id} | Status: {gameState.status}</h2>
            <p>Your Team: {myTeam ? myTeam.toUpperCase() : 'Spectator'} | Turn: {isMyTurn ? 'YOUR TURN' : 'OPPONENT\'S TURN'}</p>
            
            {/* Displays error messages from the server */}
            {moveError && <p className="error-message">🛑 ERROR: {moveError}</p>}


            {/* 1. Main Board Rendering */}
            <Board 
                boardState={gameState.board} 
                onBoardClick={handleBoardClick} // Passes the interaction logic
                selectedCard={selectedCard}
            />

            {/* 2. Player Hand Rendering */}
            <Hand 
                myTeam={myTeam}
                myHand={myHand}
                currentTurnId={currentTurnId} 
                onSelectCard={setSelectedCard} // Passes function to update local state
                selectedCard={selectedCard}
            />
        </div>
    );
}

export default GameView;