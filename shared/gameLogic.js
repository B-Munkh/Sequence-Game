const FREE_SPACE = 'FREE'; 
const WINNING_SEQUENCE_LENGTH = 5;

// 1. Validation and Move Types

function handleOneEyedJackValidation(boardSpot, playerTeam) {
    if (boardSpot.token === null) {
        return { valid: false, message: "One-Eyed Jack must target an opponent's token." };
    }
    
    // Checks if the target token belongs to the OPPOSITE team
    if (boardSpot.token !== playerTeam) {
        return { valid: true, jackType: 'one-eyed', action: 'remove' };
    }
    
    return { valid: false, message: "Cannot remove your own token with a Jack." };
}

export function validateMove(gameState, playerId, cardCode, x, y) {
    const boardSpot = gameState.board[x][y];
    const playerTeam = gameState.players.find(p => p.id === playerId).team;

    // Corner Check: Cards cannot be played on the fixed 'FREE' corner spots
    if (boardSpot.card === FREE_SPACE) {
        return { valid: false, message: "Cannot target a corner spot with a playing card. Corners are always free." };
    }

    // Jack Validation Logic
    if (cardCode.includes('J') && cardCode.length === 2) { 
        if (cardCode === 'JD' || cardCode === 'JC') { // One-Eyed Jack rules
             return handleOneEyedJackValidation(boardSpot, playerTeam);
        }
        
        if (cardCode === 'JH' || cardCode === 'JS') { // Two-Eyed Jack rules (Wildcard)
            if (boardSpot.token === null) {
                return { valid: true, jackType: 'two-eyed', action: 'place' };
            }
            return { valid: false, message: "Two-Eyed Jack must target an empty spot." };
        }
    }

    // Standard Card Checks
    if (boardSpot.token !== null) { // Spot must be empty
        return { valid: false, message: "This spot is already occupied." };
    }

    if (boardSpot.card === cardCode) { // Card must match the spot
        return { valid: true, action: 'place' };
    }

    return { valid: false, message: `Card ${cardCode} does not match board spot.` };
}


// 2. State Mutator Functions

/**
 * Mutates the gameState after a legal move is confirmed.
 */
export function processPlayerMove(gameState, playerId, cardId, x, y, action, playerTeam) {
    const boardSpot = gameState.board[x][y];
    
    // A. Apply Token Action
    if (action === 'place') {
        boardSpot.token = playerTeam;
    } else if (action === 'remove') {
        boardSpot.token = null; 
    }

    // B. Discard Card and Draw New Card
    const player = gameState.players.find(p => p.id === playerId);
    player.cards = player.cards.filter(card => card.id !== cardId);

    if (gameState.deck.length > 0) {
        const newCard = gameState.deck.pop();
        player.cards.push(newCard);
    }
}

export function advanceTurn(gameState, playerId) {
    const nextPlayer = gameState.players.find(p => p.id !== playerId);
    if (nextPlayer) {
        gameState.turn = nextPlayer.id;
    }
}


// 3. Win Condition (Sequence Check)
function checkLine(board, team, lastX, lastY, dx, dy) {
    let count = 0;
    
    // Checks a span of 9 spots centered on the played token
    for (let i = -4; i <= 4; i++) {
        const x = lastX + i * dx;
        const y = lastY + i * dy;

        if (x >= 0 && x < 10 && y >= 0 && y < 10) { // Check boundaries
            const spot = board[x][y];
            
            const isMyToken = spot.token === team;
            const isFreeSpace = spot.card === FREE_SPACE;
            
            if (isMyToken || isFreeSpace) {
                count++;
                if (count >= WINNING_SEQUENCE_LENGTH) return true; // Found 5 in a row
            } else {
                // Break sequence count if opponent's token or empty spot is hit
                count = 0;
            }
        }
    }
    return false;
}

export function checkForSequence(gameState, team, lastX, lastY) {
    const board = gameState.board;
    // Axes to check: Horizontal, Vertical, Diagonal TL-BR, Diagonal BL-TR
    const axes = [
        [0, 1], [1, 0], [1, 1], [1, -1] 
    ];
    let sequencesFound = 0;

    for (const [dx, dy] of axes) {
        if (checkLine(board, team, lastX, lastY, dx, dy)) {
            sequencesFound++;
        }
    }

    if (sequencesFound > 0) {
        gameState.sequences[team] += sequencesFound;

        // Win condition for 1v1 is typically 2 sequences
        if (gameState.sequences[team] >= 2) { 
            return true; 
        }
    }
    return false;
}