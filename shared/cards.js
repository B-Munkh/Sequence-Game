const SUITS = [
    { name: 'hearts', code: 'H' }, 
    { name: 'diamonds', code: 'D' }, 
    { name: 'clubs', code: 'C' }, 
    { name: 'spades', code: 'S' }
];
const RANKS = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];

export function createDeck() {
    let deck = []
    for (let i = 0; i < 2; i++) { // Loop twice for two decks
        for (const suit of SUITS) {
            for (const rank of RANKS) {
                deck.push({
                    id: `${rank}-${suit.name}-${i}`, // Unique ID for React keys and tracking discards
                    rank: rank,
                    suitCode: suit.code, // Single-letter code (H, D, C, S) for board comparison
                    isJack: rank === 'J'
                });
            }
        }
    }
    return deck;
}

export function shuffleDeck(deck) {
    let currentIndex = deck.length, randomIndex;
    while (currentIndex != 0) {
        randomIndex = Math.floor(Math.random() * currentIndex);
        currentIndex--;
        // Swap elements
        [deck[currentIndex], deck[randomIndex]] = [deck[randomIndex], deck[currentIndex]];
    }
    return deck;
}

export function dealHands(deck) {
    const handSize = 7;
    const handRed = deck.splice(0, handSize);
    const handBlue = deck.splice(0, handSize);

    // Returns the two hands and the remaining portion of the original deck array.
    return { handRed, handBlue, remainingDeck: deck }; 
}