import React from 'react';
import { socket } from '../socket'; 
import '../Hand.css';

function Hand({ myTeam, myHand, currentTurnId, onSelectCard, selectedCard }) {
    
    // Logic to determine if the current user owns the turn, comparing local socket ID to server's turn ID.
    const isMyTurn = socket.id === currentTurnId;
    
    // Sets a CSS class based on turn status for visual highlighting.
    const handClass = isMyTurn ? 'player-hand active-turn' : 'player-hand';

    return (
        <div className={handClass}>
            <div className="card-container">
                {/* Maps through the player's current hand array */}
                {myHand.map((card) => (
                    <div 
                        key={card.id} 
                        // Highlights the card if its ID matches the currently selected card state in GameView.
                        className={`card-slot ${selectedCard && selectedCard.id === card.id ? 'selected' : ''}`}
                        onClick={() => {
                            // Only allow selection/deselection if it is the player's turn.
                            if (socket.id === currentTurnId) {
                                onSelectCard(card); // Updates GameView's local state
                            }
                        }}
                    >
                        {/* Renders the card code (e.g., 'AC') */}
                        <p>{card.rank}{card.suitCode}</p> 
                    </div>
                ))}
            </div>
            
            {/* Additional turn feedback elements */}
        </div>
    );
}

export default Hand;